-- ===== Country Market Premium =====
alter table public.cm_profiles add column if not exists premium_hasta timestamptz;
alter table public.cm_productos add column if not exists vence_at timestamptz;
alter table public.cm_productos add column if not exists subido_at timestamptz not null default now();
alter table public.cm_productos add column if not exists vistas int not null default 0;
alter table public.cm_productos add column if not exists contactos int not null default 0;
alter table public.cm_profesionales add column if not exists vistas int not null default 0;
update public.cm_productos set vence_at = created_at + interval '30 days' where vence_at is null;
alter table public.cm_config add column if not exists limite_gratis int not null default 5;
alter table public.cm_config add column if not exists dias_vigencia int not null default 30;
alter table public.cm_config add column if not exists max_destacadas int not null default 2;
grant select (premium_hasta) on public.cm_profiles to anon;

create or replace function public.cm_es_premium(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select premium_hasta > now() from public.cm_profiles where id = uid), false);
$$;
grant execute on function public.cm_es_premium(uuid) to anon, authenticated;

-- Perfil: solo el admin cambia premium
create or replace function public.cm_guard_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;  -- cambios hechos desde el servidor (SQL o funciones internas)
  if not public.cm_is_admin() then
    new.is_admin := old.is_admin;
    new.fundador_hasta := old.fundador_hasta;
    new.premium_hasta := old.premium_hasta;
  end if;
  return new;
end $$;

-- Publicaciones: límite gratis, vigencia, fotos y destacadas de Premium
create or replace function public.cm_guard_producto()
returns trigger language plpgsql security definer set search_path = public as $$
declare prem boolean; c record; n int;
begin
  if public.cm_es_seed() or coalesce(current_setting('cm.interno', true), '') = 'on' then return new; end if;
  select * into c from public.cm_config where id = 1;
  if public.cm_is_admin() and (tg_op = 'UPDATE' or new.vendedor_id is distinct from auth.uid()) then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.vendedor_id := auth.uid();
    prem := public.cm_es_premium(new.vendedor_id);
    if not prem then
      select count(*) into n from public.cm_productos where vendedor_id = new.vendedor_id and estado = 'activo' and vence_at > now();
      if n >= c.limite_gratis then
        raise exception 'Llegaste al límite de % publicaciones activas del plan gratis. Pasate a Premium para publicar sin límite.', c.limite_gratis;
      end if;
      if coalesce(array_length(new.fotos, 1), 0) > 3 then raise exception 'El plan gratis permite 3 fotos por publicación'; end if;
    end if;
    new.vence_at := now() + make_interval(days => c.dias_vigencia);
    new.subido_at := now(); new.vistas := 0; new.contactos := 0;
    if new.barrio_id is null then select barrio_id into new.barrio_id from public.cm_profiles where id = new.vendedor_id; end if;
  else
    new.vendedor_id := old.vendedor_id; new.vistas := old.vistas; new.contactos := old.contactos;
    new.vence_at := old.vence_at; new.subido_at := old.subido_at; new.created_at := old.created_at;
    prem := public.cm_es_premium(old.vendedor_id);
    if not prem and coalesce(array_length(new.fotos, 1), 0) > greatest(3, coalesce(array_length(old.fotos, 1), 0)) then
      raise exception 'El plan gratis permite 3 fotos por publicación';
    end if;
    -- reactivar una publicación pausada cuenta para el límite gratis
    if not prem and new.estado = 'activo' and old.estado <> 'activo' then
      select count(*) into n from public.cm_productos where vendedor_id = old.vendedor_id and estado = 'activo' and vence_at > now() and id <> old.id;
      if n >= c.limite_gratis then raise exception 'Llegaste al límite de % publicaciones activas del plan gratis.', c.limite_gratis; end if;
    end if;
  end if;
  -- destacar: solo Premium, hasta max_destacadas a la vez, mientras dure el Premium
  if new.destacado_hasta is distinct from (case when tg_op = 'UPDATE' then old.destacado_hasta end) then
    if new.destacado_hasta is not null then
      if not prem then raise exception 'Destacar publicaciones es un beneficio de Premium'; end if;
      select count(*) into n from public.cm_productos where vendedor_id = new.vendedor_id and destacado_hasta > now() and id is distinct from new.id;
      if n >= c.max_destacadas then raise exception 'Con Premium podés tener hasta % publicaciones destacadas a la vez', c.max_destacadas; end if;
      new.destacado_hasta := (select premium_hasta from public.cm_profiles where id = new.vendedor_id);
    end if;
  end if;
  return new;
end $$;

-- Renovar una publicación vencida (30 días más)
create or replace function public.cm_renovar(pid bigint)
returns void language plpgsql security definer set search_path = public as $$
declare p record; c record; n int;
begin
  select * into p from public.cm_productos where id = pid and vendedor_id = auth.uid();
  if not found then raise exception 'Sin permiso'; end if;
  select * into c from public.cm_config where id = 1;
  if not public.cm_es_premium(auth.uid()) then
    select count(*) into n from public.cm_productos where vendedor_id = auth.uid() and estado = 'activo' and vence_at > now() and id <> pid;
    if n >= c.limite_gratis then raise exception 'Llegaste al límite de % publicaciones activas del plan gratis. Pasate a Premium para publicar sin límite.', c.limite_gratis; end if;
  end if;
  perform set_config('cm.interno', 'on', true);
  update public.cm_productos set estado = 'activo', vence_at = now() + make_interval(days => c.dias_vigencia), subido_at = now() where id = pid;
end $$;

-- Subir al inicio (Premium, una vez por día por publicación)
create or replace function public.cm_subir(pid bigint)
returns void language plpgsql security definer set search_path = public as $$
declare p record;
begin
  select * into p from public.cm_productos where id = pid and vendedor_id = auth.uid();
  if not found then raise exception 'Sin permiso'; end if;
  if not public.cm_es_premium(auth.uid()) then raise exception 'Subir al inicio es un beneficio de Premium'; end if;
  if p.subido_at > now() - interval '24 hours' then raise exception 'Ya la subiste hoy. Podés volver a subirla en 24 horas.'; end if;
  perform set_config('cm.interno', 'on', true);
  update public.cm_productos set subido_at = now() where id = pid;
end $$;

-- Contadores (vistas y contactos por WhatsApp)
create or replace function public.cm_contar(pid bigint, tipo text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform set_config('cm.interno', 'on', true);
  if tipo = 'vista' then update public.cm_productos set vistas = vistas + 1 where id = pid and vendedor_id is distinct from auth.uid();
  elsif tipo = 'contacto' then update public.cm_productos set contactos = contactos + 1 where id = pid and vendedor_id is distinct from auth.uid();
  end if;
end $$;
create or replace function public.cm_contar_pro(pid uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform set_config('cm.interno', 'on', true);
  update public.cm_profesionales set vistas = vistas + 1 where id = pid and id is distinct from auth.uid();
end $$;
grant execute on function public.cm_renovar(bigint), public.cm_subir(bigint) to authenticated;
grant execute on function public.cm_contar(bigint, text), public.cm_contar_pro(uuid) to anon, authenticated;
revoke execute on function public.cm_renovar(bigint), public.cm_subir(bigint) from anon, public;

-- Admin: activar o quitar Premium
create or replace function public.cm_activar_premium(uid uuid, dias int)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare r timestamptz;
begin
  if not public.cm_is_admin() then raise exception 'Solo el administrador'; end if;
  update public.cm_profiles set premium_hasta = case when dias <= 0 then null else greatest(now(), coalesce(premium_hasta, now())) + make_interval(days => dias) end
    where id = uid returning premium_hasta into r;
  if dias <= 0 then update public.cm_productos set destacado_hasta = null where vendedor_id = uid; end if;
  return r;
end $$;
revoke execute on function public.cm_activar_premium(uuid, int) from anon, public;
grant execute on function public.cm_activar_premium(uuid, int) to authenticated;

-- Profesionales: fotos (1 gratis, 8 Premium) y vistas protegidas
create or replace function public.cm_guard_profesional()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.cm_es_seed() then return new; end if;
  if coalesce(current_setting('cm.interno', true), '') = 'on' then return new; end if;
  if not public.cm_is_admin() then
    if tg_op = 'INSERT' then new.id := auth.uid(); new.verificado := false; new.vistas := 0;
    else new.verificado := old.verificado; new.id := old.id; new.vistas := old.vistas; end if;
    if coalesce(array_length(new.fotos, 1), 0) > (case when public.cm_es_premium(new.id) then 8 else 1 end) then
      raise exception 'El plan gratis permite 1 foto de perfil. Con Premium sumás hasta 8 fotos de tus trabajos.';
    end if;
  end if;
  return new;
end $$;

-- Bien Hecho: comisión a mitad de precio para profesionales Premium
create or replace function public.cm_comision_tramo(monto numeric)
returns numeric language sql stable security definer set search_path = public as $$
  select (t->>'fee')::numeric
  from public.cm_config c, jsonb_array_elements(c.tramos) t
  where c.id = 1 and (t->>'hasta' is null or monto <= (t->>'hasta')::numeric)
  order by coalesce((t->>'hasta')::numeric, 1e15) limit 1;
$$;

create or replace function public.cm_actualizar_trabajo()
returns trigger language plpgsql security definer set search_path = public as $$
declare es_cliente boolean; es_pro boolean; previos int;
begin
  if public.cm_es_seed() or (public.cm_is_admin() and auth.uid() is distinct from old.cliente_id and auth.uid() is distinct from old.profesional_id) then
    return new;  -- el admin puede corregir cualquier dato (por ejemplo, marcar comisiones pagadas)
  end if;
  es_cliente := auth.uid() = old.cliente_id;
  es_pro := auth.uid() = old.profesional_id;
  if not (es_cliente or es_pro) then raise exception 'Sin permiso'; end if;

  -- Campos que nadie cambia salvo el admin
  new.grupo := old.grupo; new.cliente_id := old.cliente_id; new.profesional_id := old.profesional_id;
  new.rubro := old.rubro; new.barrio_id := old.barrio_id; new.descripcion := old.descripcion;
  new.fecha_deseada := old.fecha_deseada; new.franja := old.franja; new.created_at := old.created_at;
  new.comision := old.comision; new.comision_pagada := old.comision_pagada; new.confirmado_at := old.confirmado_at;

  -- Precio y mensaje: solo el profesional, mientras no esté aceptado
  if not (es_pro and old.estado in ('solicitado','presupuestado')) then
    new.monto := old.monto; new.mensaje := old.mensaje;
  end if;
  -- Calificación: solo el cliente, una vez, con el trabajo confirmado
  if not (es_cliente and old.estado = 'confirmado' and old.calificacion is null) then
    new.calificacion := old.calificacion; new.resena := old.resena;
  end if;
  if not (es_cliente and new.estado = 'confirmado' and old.estado in ('aceptado','terminado')) then
    new.pago := old.pago;
  end if;

  if new.estado <> old.estado then
    if es_pro and old.estado = 'solicitado' and new.estado in ('presupuestado','rechazado') then
      if new.estado = 'presupuestado' and coalesce(new.monto, 0) <= 0 then raise exception 'Indicá el precio'; end if;
    elsif es_pro and old.estado = 'aceptado' and new.estado = 'terminado' then
      null;
    elsif es_cliente and old.estado = 'presupuestado' and new.estado = 'aceptado' then
      update public.cm_trabajos set estado = 'descartado'
        where grupo = old.grupo and id <> old.id and cliente_id = old.cliente_id and estado in ('solicitado','presupuestado');
    elsif es_cliente and old.estado in ('solicitado','presupuestado') and new.estado in ('cancelado','descartado') then
      null;
    elsif es_cliente and old.estado in ('aceptado','terminado') and new.estado = 'confirmado' then
      if new.pago is null then raise exception 'Indicá cómo pagaste'; end if;
      select count(*) into previos from public.cm_trabajos where profesional_id = old.profesional_id and estado = 'confirmado';
      new.confirmado_at := now();
      new.comision := case when previos = 0 then 0 else public.cm_comision_tramo(old.monto) end;
      if public.cm_es_premium(old.profesional_id) then new.comision := round(new.comision / 2); end if;
      -- Pago por la app: la comisión la descuenta Mercado Pago (split). En modo real esto lo confirma el webhook de Mercado Pago.
      new.comision_pagada := (new.pago = 'app' or new.comision = 0);
    else
      raise exception 'Cambio de estado no permitido';
    end if;
  end if;
  return new;
end $$;

drop policy if exists "cm productos: ver activos o propios" on public.cm_productos;
create policy "cm productos: ver activos o propios" on public.cm_productos for select
  using ((estado = 'activo' and (vence_at > now() or public.cm_es_premium(vendedor_id))) or vendedor_id = auth.uid() or public.cm_is_admin());
create index if not exists cm_productos_vendedor_idx on public.cm_productos (vendedor_id, estado, vence_at);
