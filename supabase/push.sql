-- Country Market: notificaciones push (solo objetos cm_)
create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.cm_push_subs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.cm_profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create index if not exists cm_push_subs_user on public.cm_push_subs(user_id);
alter table public.cm_push_subs enable row level security;
drop policy if exists cm_push_subs_own on public.cm_push_subs;
create policy cm_push_subs_own on public.cm_push_subs for select using (user_id = auth.uid());

create or replace function public.cm_guardar_push(sub jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not exists (select 1 from public.cm_profiles where id = auth.uid()) then raise exception 'Ingresá primero'; end if;
  if coalesce(sub->>'endpoint', '') !~ '^https://' then raise exception 'Suscripción inválida'; end if;
  insert into public.cm_push_subs (user_id, endpoint, p256dh, auth)
  values (auth.uid(), sub->>'endpoint', sub#>>'{keys,p256dh}', sub#>>'{keys,auth}')
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end $$;
revoke execute on function public.cm_guardar_push(jsonb) from public, anon;
grant execute on function public.cm_guardar_push(jsonb) to authenticated;

create or replace function public.cm_borrar_push(ep text)
returns void language sql security definer set search_path = public as $$
  delete from public.cm_push_subs where endpoint = ep and user_id = auth.uid();
$$;
revoke execute on function public.cm_borrar_push(text) from public, anon;
grant execute on function public.cm_borrar_push(text) to authenticated;

-- Claves para la función cm-push (solo service_role)
create or replace function public.cm_push_conf()
returns table (pub text, priv text, token text) language sql stable security definer set search_path = public as $$
  select (select decrypted_secret from vault.decrypted_secrets where name = 'cm_vapid_pub'),
         (select decrypted_secret from vault.decrypted_secrets where name = 'cm_vapid_priv'),
         (select decrypted_secret from vault.decrypted_secrets where name = 'cm_push_token');
$$;
revoke execute on function public.cm_push_conf() from public, anon, authenticated;
grant execute on function public.cm_push_conf() to service_role;

create or replace function public.cm_notificar(uid uuid, titulo text, cuerpo text, url text default '/')
returns void language plpgsql security definer set search_path = public as $$
declare tk text;
begin
  if uid is null or not exists (select 1 from public.cm_push_subs where user_id = uid) then return; end if;
  select decrypted_secret into tk from vault.decrypted_secrets where name = 'cm_push_token';
  if tk is null then return; end if;
  perform net.http_post(
    url := 'https://bhgmcqpjrlbsuaptfois.supabase.co/functions/v1/cm-push',
    body := jsonb_build_object('user_id', uid, 'title', titulo, 'body', cuerpo, 'url', url),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cm-token', tk));
exception when others then
  raise warning 'cm_notificar: %', sqlerrm;
end $$;
revoke execute on function public.cm_notificar(uuid, text, text, text) from public, anon, authenticated;

create or replace function public.cm_nombre(uid uuid) returns text language sql stable security definer set search_path = public as $$
  select coalesce(nullif(split_part(nombre, ' ', 1), ''), 'Un vecino') from public.cm_profiles where id = uid;
$$;
revoke execute on function public.cm_nombre(uuid) from public, anon, authenticated;

create or replace function public.cm_push_trabajos()
returns trigger language plpgsql security definer set search_path = public as $$
declare cli text; pro text; m text;
begin
  cli := public.cm_nombre(new.cliente_id);
  pro := public.cm_nombre(new.profesional_id);
  if tg_op = 'INSERT' then
    if new.origen = 'registro' then
      perform public.cm_notificar(new.profesional_id, cli || ' registró un trabajo con vos',
        'Te dejó ' || coalesce(new.calificacion, 0) || ' estrellas. Entrá para ver tu calificación.', '/#panel:negocio');
    else
      perform public.cm_notificar(new.profesional_id, 'Nuevo pedido de ' || new.rubro,
        cli || ' necesita: ' || left(new.descripcion, 90), '/#panel:negocio');
    end if;
    return null;
  end if;
  if new.estado is distinct from old.estado then
    if new.estado = 'presupuestado' then
      perform public.cm_notificar(new.cliente_id, pro || ' te mandó un presupuesto',
        '$' || replace(to_char(coalesce(new.monto, 0), 'FM999,999,999'), ',', '.') || ' — entrá para verlo y aceptarlo.', '/#panel:pedidos-bh');
    elsif new.estado = 'aceptado' then
      perform public.cm_notificar(new.profesional_id, cli || ' aceptó tu presupuesto', 'Coordiná la visita por WhatsApp.', '/#panel:negocio');
    elsif new.estado = 'terminado' then
      perform public.cm_notificar(new.cliente_id, '¿Cómo te fue con ' || pro || '?', 'Confirmá el trabajo y calificalo: ayudás a tus vecinos.', '/#panel:pedidos-bh');
    elsif new.estado = 'confirmado' then
      if new.comision_pagada or new.comision = 0 then
        m := 'Ya está publicada en tu perfil.';
      else
        m := 'Pagá la comisión para publicarla en tu perfil.';
      end if;
      perform public.cm_notificar(new.profesional_id, cli || ' te calificó con ' || coalesce(new.calificacion, 0) || ' estrellas', m, '/#panel:negocio');
    end if;
  elsif new.comision_pagada and not old.comision_pagada and new.estado = 'confirmado' then
    perform public.cm_notificar(new.profesional_id, '¡Calificación publicada!', 'La reseña de ' || cli || ' ya se ve en tu perfil.', '/#panel:negocio');
  end if;
  return null;
end $$;
revoke execute on function public.cm_push_trabajos() from public, anon, authenticated;
drop trigger if exists cm_trabajos_push on public.cm_trabajos;
create trigger cm_trabajos_push after insert or update on public.cm_trabajos for each row execute function public.cm_push_trabajos();

create or replace function public.cm_push_pedidos()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    perform public.cm_notificar(new.vendedor_id, '¡Te compraron! ' || left(new.titulo, 60),
      public.cm_nombre(new.comprador_id) || ' quiere ' || new.cantidad || ' unidad(es). Confirmale por WhatsApp.', '/#panel:ventas');
  elsif new.estado is distinct from old.estado and new.estado = 'confirmado' then
    perform public.cm_notificar(new.comprador_id, 'Tu compra fue confirmada', left(new.titulo, 60) || ' — coordiná la entrega con el vendedor.', '/#panel:compras');
  end if;
  return null;
end $$;
revoke execute on function public.cm_push_pedidos() from public, anon, authenticated;
drop trigger if exists cm_pedidos_push on public.cm_pedidos;
create trigger cm_pedidos_push after insert or update on public.cm_pedidos for each row execute function public.cm_push_pedidos();

create or replace function public.cm_push_premium()
returns trigger language plpgsql security definer set search_path = public as $$
declare a uuid;
begin
  for a in select id from public.cm_profiles where is_admin loop
    perform public.cm_notificar(a, 'Nueva solicitud Premium', public.cm_nombre(new.user_id) || ' quiere pasarse a Premium.', '/#admin');
  end loop;
  return null;
end $$;
revoke execute on function public.cm_push_premium() from public, anon, authenticated;
drop trigger if exists cm_solicitudes_premium_push on public.cm_solicitudes_premium;
create trigger cm_solicitudes_premium_push after insert on public.cm_solicitudes_premium for each row execute function public.cm_push_premium();

-- Recordatorio diario: "¿Contrataste a X?"
create or replace function public.cm_recordatorios()
returns int language plpgsql security definer set search_path = public as $$
declare t record; n int := 0; d int;
begin
  select dias_confirmacion into d from public.cm_config where id = 1;
  for t in select * from public.cm_trabajos
           where origen = 'app' and recordado_at is null and estado in ('presupuestado','aceptado','terminado')
             and created_at < now() - make_interval(days => coalesce(d, 3)) loop
    perform public.cm_notificar(t.cliente_id, '¿Contrataste a ' || public.cm_nombre(t.profesional_id) || '?',
      'Contanos cómo te fue con el trabajo de ' || t.rubro || '. Tu calificación ayuda a todo el barrio.', '/#panel:pedidos-bh');
    perform set_config('cm.interno', 'on', true);
    update public.cm_trabajos set recordado_at = now() where id = t.id;
    n := n + 1;
  end loop;
  perform set_config('cm.interno', 'off', true);
  return n;
end $$;
revoke execute on function public.cm_recordatorios() from public, anon, authenticated;

do $$ begin
  if exists (select 1 from cron.job where jobname = 'cm-recordatorios') then perform cron.unschedule('cm-recordatorios'); end if;
  perform cron.schedule('cm-recordatorios', '0 13 * * *', 'select public.cm_recordatorios()');
end $$;
