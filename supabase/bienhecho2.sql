-- ===== Bien Hecho v2: comisión %, confirmación del vecino, reseñas que se publican al pagar =====
alter table public.cm_config add column if not exists comision_pct numeric(5,2) not null default 8;
alter table public.cm_config add column if not exists primer_gratis boolean not null default true;
alter table public.cm_config add column if not exists dias_confirmacion int not null default 3;
alter table public.cm_trabajos add column if not exists monto_final numeric(12,2);
alter table public.cm_trabajos add column if not exists origen text not null default 'app';
alter table public.cm_trabajos add column if not exists recordado_at timestamptz;
alter table public.cm_trabajos add column if not exists disputa boolean not null default false;
alter table public.cm_trabajos add column if not exists disputa_motivo text not null default '';
alter table public.cm_trabajos add column if not exists comision_pagada_at timestamptz;
alter table public.cm_trabajos drop constraint if exists cm_trabajos_estado_check;
alter table public.cm_trabajos add constraint cm_trabajos_estado_check check (estado in
  ('solicitado','presupuestado','aceptado','terminado','confirmado','rechazado','descartado','cancelado','no_contratado','anulado'));
update public.cm_trabajos set monto_final = monto where estado = 'confirmado' and monto_final is null;

-- Comisión: % del monto final; primer trabajo gratis (configurable); Premium paga la mitad
create or replace function public.cm_calcular_comision(pid uuid, monto numeric, excluir bigint)
returns numeric language plpgsql stable security definer set search_path = public as $$
declare c record; previos int; r numeric;
begin
  select * into c from public.cm_config where id = 1;
  select count(*) into previos from public.cm_trabajos where profesional_id = pid and estado = 'confirmado' and id is distinct from excluir;
  if c.primer_gratis and previos = 0 then return 0; end if;
  r := round(coalesce(monto, 0) * c.comision_pct / 100);
  if public.cm_es_premium(pid) then r := round(r / 2); end if;
  return r;
end $$;
revoke execute on function public.cm_calcular_comision(uuid, numeric, bigint) from public, anon, authenticated;

create or replace function public.cm_actualizar_trabajo()
returns trigger language plpgsql security definer set search_path = public as $$
declare es_cliente boolean; es_pro boolean;
begin
  if public.cm_es_seed() or coalesce(current_setting('cm.interno', true), '') = 'on' then return new; end if;
  if public.cm_is_admin() and auth.uid() is distinct from old.cliente_id and auth.uid() is distinct from old.profesional_id then
    if new.comision_pagada and not old.comision_pagada then new.comision_pagada_at := now(); end if;
    return new;
  end if;
  es_cliente := auth.uid() = old.cliente_id;
  es_pro := auth.uid() = old.profesional_id;
  if not (es_cliente or es_pro) then raise exception 'Sin permiso'; end if;

  new.grupo := old.grupo; new.cliente_id := old.cliente_id; new.profesional_id := old.profesional_id;
  new.rubro := old.rubro; new.barrio_id := old.barrio_id; new.descripcion := old.descripcion;
  new.fecha_deseada := old.fecha_deseada; new.franja := old.franja; new.created_at := old.created_at;
  new.comision := old.comision; new.comision_pagada := old.comision_pagada; new.comision_pagada_at := old.comision_pagada_at;
  new.confirmado_at := old.confirmado_at; new.origen := old.origen; new.recordado_at := old.recordado_at;

  if not (es_pro and old.estado in ('solicitado','presupuestado')) then new.monto := old.monto; new.mensaje := old.mensaje; end if;
  -- disputa: solo el profesional, sobre un trabajo confirmado
  if not (es_pro and old.estado = 'confirmado') then new.disputa := old.disputa; new.disputa_motivo := old.disputa_motivo; end if;
  if es_pro and old.estado = 'confirmado' and old.disputa then new.disputa := true; new.disputa_motivo := old.disputa_motivo; end if;
  -- calificación: el cliente, al confirmar o después si todavía no calificó
  if not (es_cliente and (new.estado = 'confirmado') and old.calificacion is null) then
    new.calificacion := old.calificacion; new.resena := old.resena;
  end if;

  if new.estado = old.estado then
    if old.estado <> 'confirmado' or not es_cliente then new.monto_final := old.monto_final; new.pago := old.pago; end if;
    if old.estado = 'confirmado' then new.monto_final := old.monto_final; new.pago := old.pago; end if;
    return new;
  end if;

  if es_pro and old.estado = 'solicitado' and new.estado in ('presupuestado','rechazado') then
    if new.estado = 'presupuestado' and coalesce(new.monto, 0) <= 0 then raise exception 'Indicá el precio'; end if;
    new.monto_final := old.monto_final; new.pago := old.pago;
  elsif es_pro and old.estado in ('solicitado','presupuestado','aceptado') and new.estado = 'terminado' then
    if coalesce(new.monto_final, 0) <= 0 then raise exception 'Indicá cuánto cobraste por el trabajo'; end if;
    new.pago := old.pago;
    update public.cm_trabajos set estado = 'descartado'
      where grupo = old.grupo and id <> old.id and cliente_id = old.cliente_id and estado in ('solicitado','presupuestado');
  elsif es_cliente and old.estado = 'presupuestado' and new.estado = 'aceptado' then
    new.monto_final := old.monto_final; new.pago := old.pago;
    update public.cm_trabajos set estado = 'descartado'
      where grupo = old.grupo and id <> old.id and cliente_id = old.cliente_id and estado in ('solicitado','presupuestado');
  elsif es_cliente and old.estado in ('solicitado','presupuestado') and new.estado in ('cancelado','descartado') then
    null;
  elsif es_cliente and old.estado in ('solicitado','presupuestado','aceptado','terminado') and new.estado = 'no_contratado' then
    null;
  elsif es_cliente and old.estado in ('solicitado','presupuestado','aceptado','terminado') and new.estado = 'confirmado' then
    if new.pago is null then raise exception 'Indicá cómo le pagaste'; end if;
    if coalesce(new.monto_final, 0) <= 0 then raise exception 'Indicá cuánto le pagaste'; end if;
    if new.calificacion is null then raise exception 'Calificá el trabajo'; end if;
    new.confirmado_at := now();
    new.comision := public.cm_calcular_comision(old.profesional_id, new.monto_final, old.id);
    new.comision_pagada := (new.pago = 'app' or new.comision = 0);
    if new.comision_pagada then new.comision_pagada_at := now(); end if;
    update public.cm_trabajos set estado = 'descartado'
      where grupo = old.grupo and id <> old.id and cliente_id = old.cliente_id and estado in ('solicitado','presupuestado');
  else
    raise exception 'Cambio de estado no permitido';
  end if;
  return new;
end $$;

-- El vecino registra un trabajo que arregló por afuera
create or replace function public.cm_registrar_trabajo(pid uuid, descripcion text, monto numeric, pago text, calificacion int, resena text)
returns bigint language plpgsql security definer set search_path = public as $$
declare r bigint; com numeric; rub text;
begin
  if auth.uid() is null or not exists (select 1 from public.cm_profiles where id = auth.uid()) then raise exception 'Ingresá primero'; end if;
  if pid = auth.uid() then raise exception 'No podés calificarte a vos mismo'; end if;
  select rubro into rub from public.cm_profesionales where id = pid;
  if rub is null then raise exception 'El profesional no existe'; end if;
  if coalesce(monto, 0) <= 0 then raise exception 'Indicá cuánto le pagaste'; end if;
  if calificacion not between 1 and 5 then raise exception 'Calificá de 1 a 5 estrellas'; end if;
  if exists (select 1 from public.cm_trabajos where cliente_id = auth.uid() and profesional_id = pid and origen = 'registro' and created_at > now() - interval '7 days') then
    raise exception 'Ya registraste un trabajo con este profesional esta semana';
  end if;
  com := public.cm_calcular_comision(pid, monto, null);
  perform set_config('cm.interno', 'on', true);
  insert into public.cm_trabajos (grupo, cliente_id, profesional_id, rubro, barrio_id, descripcion, fecha_deseada, franja, monto, monto_final, estado, pago,
    comision, comision_pagada, comision_pagada_at, calificacion, resena, origen, confirmado_at)
  values ((extract(epoch from now()) * 1000)::bigint, auth.uid(), pid, rub, (select barrio_id from public.cm_profiles where id = auth.uid()),
    left(coalesce(nullif(trim(descripcion), ''), 'Trabajo registrado por el vecino'), 500), current_date, 'cualquiera', monto, monto, 'confirmado',
    case when pago = 'app' then 'app' else 'mano' end, com, com = 0, case when com = 0 then now() end, calificacion, left(coalesce(resena, ''), 300), 'registro', now())
  returning id into r;
  return r;
end $$;
revoke execute on function public.cm_registrar_trabajo(uuid, text, numeric, text, int, text) from public, anon;
grant execute on function public.cm_registrar_trabajo(uuid, text, numeric, text, int, text) to authenticated;

-- preparar_trabajo: permitir inserción interna (registro)
create or replace function public.cm_preparar_trabajo()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.cm_es_seed() or coalesce(current_setting('cm.interno', true), '') = 'on' then return new; end if;
  if new.profesional_id = auth.uid() then raise exception 'No podés pedirte un presupuesto a vos mismo'; end if;
  if not exists (select 1 from public.cm_profesionales where id = new.profesional_id and activo) then
    raise exception 'El profesional no está disponible';
  end if;
  new.cliente_id := auth.uid();
  select barrio_id into new.barrio_id from public.cm_profiles where id = auth.uid();
  new.estado := 'solicitado'; new.monto := null; new.monto_final := null; new.mensaje := '';
  new.pago := null; new.comision := 0; new.comision_pagada := false; new.comision_pagada_at := null; new.origen := 'app';
  new.calificacion := null; new.resena := ''; new.confirmado_at := null; new.disputa := false; new.disputa_motivo := '';
  return new;
end $$;

-- Estadísticas: solo cuentan los trabajos con la comisión al día (reseña publicada)
drop function if exists public.cm_stats_profesionales();
create function public.cm_stats_profesionales()
returns table (profesional_id uuid, trabajos int, promedio numeric, calificaciones int, barrios jsonb, deuda numeric, pausado boolean, pedidos int, esperando int)
language sql stable security definer set search_path = public as $$
  with pub as (select * from public.cm_trabajos where estado = 'confirmado' and not disputa and (comision_pagada or comision = 0)),
  b as (select profesional_id, jsonb_object_agg(barrio_id::text, n) barrios
        from (select profesional_id, barrio_id, count(distinct cliente_id) n from pub group by 1, 2) x group by 1),
  tod as (select profesional_id,
            count(*) filter (where origen = 'app' and estado not in ('cancelado'))::int pedidos,
            count(*) filter (where estado = 'confirmado' and not comision_pagada and comision > 0 and calificacion is not null)::int esperando,
            coalesce(sum(comision) filter (where estado = 'confirmado' and not comision_pagada and not disputa), 0) deuda,
            bool_or(estado = 'confirmado' and not comision_pagada and not disputa and comision > 0 and confirmado_at < now() - make_interval(days => (select dias_gracia from public.cm_config where id = 1)))
              filter (where true) pausado
          from public.cm_trabajos group by profesional_id),
  agg as (select profesional_id, count(*)::int trabajos, round(avg(calificacion)::numeric, 2) promedio, count(calificacion)::int calificaciones from pub group by 1)
  select tod.profesional_id, coalesce(agg.trabajos, 0), coalesce(agg.promedio, 0), coalesce(agg.calificaciones, 0), coalesce(b.barrios, '{}'::jsonb),
         tod.deuda, coalesce(tod.pausado, false), tod.pedidos, tod.esperando
  from tod left join agg using (profesional_id) left join b using (profesional_id);
$$;
grant execute on function public.cm_stats_profesionales() to anon, authenticated;

create or replace function public.cm_resenas_profesional(pid uuid)
returns table (calificacion int, resena text, autor text, barrio_id bigint)
language sql stable security definer set search_path = public as $$
  select t.calificacion, t.resena, split_part(p.nombre, ' ', 1), t.barrio_id
  from public.cm_trabajos t join public.cm_profiles p on p.id = t.cliente_id
  where t.profesional_id = pid and t.calificacion is not null and t.estado = 'confirmado' and not t.disputa and (t.comision_pagada or t.comision = 0)
  order by t.confirmado_at desc nulls last limit 4;
$$;

-- El vecino ve si su reseña ya se publicó; el profesional NO ve el texto hasta pagar
create or replace function public.cm_mis_calificaciones_pendientes()
returns table (id bigint, estrellas int, comision numeric, confirmado_at timestamptz, cliente text)
language sql stable security definer set search_path = public as $$
  select t.id, t.calificacion, t.comision, t.confirmado_at, split_part(p.nombre, ' ', 1)
  from public.cm_trabajos t join public.cm_profiles p on p.id = t.cliente_id
  where t.profesional_id = auth.uid() and t.estado = 'confirmado' and not t.comision_pagada and t.comision > 0;
$$;
grant execute on function public.cm_mis_calificaciones_pendientes() to authenticated;
