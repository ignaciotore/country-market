-- =====================================================================
-- COUNTRY MARKET (Market + Bien Hecho) · Esquema de base de datos para Supabase
-- Tablas con prefijo cm_ para convivir con otras apps del mismo proyecto.
-- =====================================================================

-- ---------- Tablas ----------------------------------------------------

create table if not exists public.cm_barrios (
  id          bigint generated always as identity primary key,
  nombre      text not null unique,
  zona        text not null,               -- Tigre, Pilar, Escobar...
  activo      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.cm_profiles (
  id             uuid primary key default gen_random_uuid(),   -- = auth.users.id (los perfiles de ejemplo no tienen usuario)
  nombre         text not null default '',
  barrio_id      bigint references public.cm_barrios(id),
  lote           text default '',
  whatsapp       text default '',
  tipo           text not null default 'vecino' check (tipo in ('vecino','emprendedor')),
  fundador_hasta date,                        -- sin comisión hasta esta fecha
  is_admin       boolean not null default false,
  avatar_url     text,
  terminos_version text,
  terminos_at    timestamptz,
  es_demo        boolean not null default false,
  created_at     timestamptz not null default now()
);

create table if not exists public.cm_productos (
  id              bigint generated always as identity primary key,
  vendedor_id     uuid not null references public.cm_profiles(id) on delete cascade,
  tipo_item       text not null default 'producto' check (tipo_item in ('producto','servicio')),
  unidad          text not null default '',
  titulo          text not null check (char_length(titulo) between 3 and 80),
  descripcion     text default '',
  precio          numeric(12,2) not null check (precio >= 0),
  categoria       text not null default 'otros',
  barrio_id       bigint references public.cm_barrios(id),
  foto_url        text,
  fotos           text[] not null default '{}',
  es_demo         boolean not null default false,
  estado          text not null default 'activo' check (estado in ('activo','pausado')),
  destacado_hasta timestamptz,
  created_at      timestamptz not null default now()
);

create table if not exists public.cm_pedidos (
  id               bigint generated always as identity primary key,
  producto_id      bigint references public.cm_productos(id) on delete set null,
  titulo           text not null default '',
  comprador_id     uuid not null references public.cm_profiles(id) on delete cascade,
  vendedor_id      uuid not null references public.cm_profiles(id) on delete cascade,
  precio           numeric(12,2) not null default 0,
  cantidad         int not null default 1 check (cantidad between 1 and 99),
  nota             text default '',
  tipo_item        text not null default 'producto',
  fecha_turno      timestamptz,
  pago             text not null default 'al_entregar' check (pago in ('al_entregar','mercadopago')),
  pagado           boolean not null default false,
  calificacion     int check (calificacion between 1 and 5),
  resena           text default '',
  estado           text not null default 'pendiente'
                   check (estado in ('pendiente','confirmado','entregado','cancelado')),
  comision         numeric(12,2) not null default 0,
  comision_pagada  boolean not null default false,
  entregado_at     timestamptz,
  created_at       timestamptz not null default now()
);

create table if not exists public.cm_config (
  id        int primary key default 1 check (id = 1),
  comision  numeric(5,4) not null default 0,
  tramos jsonb not null default '[{"hasta":50000,"fee":1500},{"hasta":200000,"fee":4000},{"hasta":null,"fee":8000}]',
  dias_gracia int not null default 7
);
-- El Market es gratis por ahora (comisión 0). Bien Hecho usa los tramos de abajo.
insert into public.cm_config (id, comision) values (1, 0) on conflict (id) do nothing;

create index if not exists cm_productos_estado_idx on public.cm_productos (estado, created_at desc);
create index if not exists cm_productos_barrio_idx on public.cm_productos (barrio_id);
create index if not exists cm_pedidos_vendedor_idx on public.cm_pedidos (vendedor_id, created_at desc);
create index if not exists cm_pedidos_comprador_idx on public.cm_pedidos (comprador_id, created_at desc);

-- ---------- Funciones auxiliares -------------------------------------

create or replace function public.cm_is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.cm_profiles where id = auth.uid()), false);
$$;

-- Seed: los datos de ejemplo se cargan sin usuario; esto deja pasar los triggers solo en ese caso
create or replace function public.cm_es_seed()
returns boolean language sql stable as $$
  select auth.uid() is null and coalesce(current_setting('cm.seed', true), '') = 'on';
$$;

-- Crea o actualiza tu perfil de Country Market (no toca otras apps del mismo proyecto)
create or replace function public.cm_registrar_perfil(d jsonb)
returns public.cm_profiles language plpgsql security definer set search_path = public as $$
declare r public.cm_profiles; mail text;
begin
  if auth.uid() is null then raise exception 'Ingresá primero'; end if;
  select email into mail from auth.users where id = auth.uid();
  insert into public.cm_profiles (id, nombre, barrio_id, lote, whatsapp, tipo, avatar_url, terminos_version, terminos_at, is_admin)
  values (auth.uid(), coalesce(d->>'nombre',''), nullif(d->>'barrio_id','')::bigint, coalesce(d->>'lote',''),
          coalesce(d->>'whatsapp',''), case when d->>'tipo' = 'emprendedor' then 'emprendedor' else 'vecino' end,
          d->>'avatar_url', d->>'terminos_version', case when d ? 'terminos_version' then now() end,
          lower(mail) = 'ignacio.tore.deymonnaz@gmail.com')
  on conflict (id) do update set
    nombre = excluded.nombre, barrio_id = excluded.barrio_id, lote = excluded.lote,
    whatsapp = excluded.whatsapp, tipo = excluded.tipo,
    avatar_url = coalesce(excluded.avatar_url, public.cm_profiles.avatar_url),
    terminos_version = coalesce(excluded.terminos_version, public.cm_profiles.terminos_version),
    terminos_at = coalesce(excluded.terminos_at, public.cm_profiles.terminos_at)
  returning * into r;
  return r;
end $$;
revoke execute on function public.cm_registrar_perfil(jsonb) from anon, public;
grant execute on function public.cm_registrar_perfil(jsonb) to authenticated;

-- Un usuario común no puede darse permisos de admin ni hacerse "fundador"
create or replace function public.cm_guard_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.cm_is_admin() then
    new.is_admin := old.is_admin;
    new.fundador_hasta := old.fundador_hasta;
  end if;
  return new;
end $$;
drop trigger if exists cm_guard_profile on public.cm_profiles;
create trigger cm_guard_profile before update on public.cm_profiles
  for each row execute function public.cm_guard_profile();

-- Solo el admin puede destacar publicaciones; el barrio sale del perfil
create or replace function public.cm_guard_producto()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.cm_es_seed() then return new; end if;
  if tg_op = 'INSERT' then
    if not public.cm_is_admin() then
      new.vendedor_id := auth.uid();
      new.destacado_hasta := null;
    end if;
    if new.barrio_id is null then
      select barrio_id into new.barrio_id from public.cm_profiles where id = new.vendedor_id;
    end if;
  else
    if not public.cm_is_admin() then
      new.destacado_hasta := old.destacado_hasta;
      new.vendedor_id := old.vendedor_id;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists cm_guard_producto on public.cm_productos;
create trigger cm_guard_producto before insert or update on public.cm_productos
  for each row execute function public.cm_guard_producto();

-- Al crear un pedido: precio, vendedor y título salen del producto
create or replace function public.cm_preparar_pedido()
returns trigger language plpgsql security definer set search_path = public as $$
declare p record;
begin
  if public.cm_es_seed() then return new; end if;
  select * into p from public.cm_productos where id = new.producto_id and estado = 'activo';
  if not found then raise exception 'La publicación no está disponible'; end if;
  if p.vendedor_id = auth.uid() then raise exception 'No podés comprar tu propia publicación'; end if;
  new.comprador_id := auth.uid();
  new.vendedor_id := p.vendedor_id;
  new.precio := p.precio;
  new.titulo := p.titulo;
  new.tipo_item := p.tipo_item;
  new.pago := coalesce(new.pago, 'al_entregar');
  new.pagado := false;
  new.calificacion := null;
  new.estado := 'pendiente';
  new.comision := 0;
  new.comision_pagada := false;
  new.entregado_at := null;
  return new;
end $$;
drop trigger if exists cm_preparar_pedido on public.cm_pedidos;
create trigger cm_preparar_pedido before insert on public.cm_pedidos
  for each row execute function public.cm_preparar_pedido();

-- Cambios de estado y cálculo de comisión
create or replace function public.cm_actualizar_pedido()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v record;
  tasa numeric;
begin
  if public.cm_es_seed() then return new; end if;
  if not public.cm_is_admin() then
    -- Nadie (salvo el admin) toca montos ni partes del pedido
    new.precio := old.precio; new.cantidad := old.cantidad;
    new.comprador_id := old.comprador_id; new.vendedor_id := old.vendedor_id;
    new.producto_id := old.producto_id; new.titulo := old.titulo;
    new.comision := old.comision; new.comision_pagada := old.comision_pagada;
    new.tipo_item := old.tipo_item; new.fecha_turno := old.fecha_turno;

    -- Pago: el comprador paga online (modo prueba) y el vendedor marca cobrado
    if new.pagado is distinct from old.pagado or new.pago is distinct from old.pago then
      if not (new.pagado = true and auth.uid() in (old.comprador_id, old.vendedor_id)) then
        new.pagado := old.pagado; new.pago := old.pago;
      end if;
      if auth.uid() = old.vendedor_id then new.pago := old.pago; end if;
    end if;

    -- Calificación: solo el comprador, una vez, cuando ya se entregó
    if new.calificacion is distinct from old.calificacion or new.resena is distinct from old.resena then
      if not (auth.uid() = old.comprador_id and old.estado = 'entregado' and old.calificacion is null) then
        new.calificacion := old.calificacion; new.resena := old.resena;
      end if;
    end if;

    if new.estado <> old.estado then
      if auth.uid() = old.vendedor_id then
        if old.estado in ('entregado','cancelado') then
          raise exception 'El pedido ya está cerrado';
        end if;
      elsif auth.uid() = old.comprador_id then
        if not (old.estado = 'pendiente' and new.estado = 'cancelado') then
          raise exception 'Solo podés cancelar un pedido pendiente';
        end if;
      else
        raise exception 'Sin permiso';
      end if;
    end if;
  end if;

  if new.estado = 'entregado' and old.estado <> 'entregado' then
    new.entregado_at := now();
    new.pagado := true;
    new.comision := 0;  -- el Market es gratis
  end if;
  return new;
end $$;
drop trigger if exists cm_actualizar_pedido on public.cm_pedidos;
create trigger cm_actualizar_pedido before update on public.cm_pedidos
  for each row execute function public.cm_actualizar_pedido();

-- Calificaciones públicas (promedio por vendedor y últimas reseñas)
create or replace function public.cm_ratings_vendedores()
returns table (vendedor_id uuid, promedio numeric, cantidad int)
language sql stable security definer set search_path = public as $$
  select vendedor_id, round(avg(calificacion)::numeric, 2), count(*)::int
  from public.cm_pedidos where calificacion is not null group by vendedor_id;
$$;
create or replace function public.cm_resenas_vendedor(vid uuid)
returns table (calificacion int, resena text, titulo text, comprador text)
language sql stable security definer set search_path = public as $$
  select p.calificacion, p.resena, p.titulo, split_part(pr.nombre, ' ', 1)
  from public.cm_pedidos p join public.cm_profiles pr on pr.id = p.comprador_id
  where p.vendedor_id = vid and p.calificacion is not null
  order by p.entregado_at desc nulls last limit 3;
$$;
grant execute on function public.cm_ratings_vendedores() to anon, authenticated;
grant execute on function public.cm_resenas_vendedor(uuid) to anon, authenticated;

-- ---------- Seguridad (Row Level Security) ---------------------------

alter table public.cm_barrios   enable row level security;
alter table public.cm_profiles  enable row level security;
alter table public.cm_productos enable row level security;
alter table public.cm_pedidos   enable row level security;
alter table public.cm_config    enable row level security;

drop policy if exists "cm barrios: todos leen" on public.cm_barrios;
create policy "cm barrios: todos leen" on public.cm_barrios for select using (true);
drop policy if exists "cm barrios: admin edita" on public.cm_barrios;
create policy "cm barrios: admin edita" on public.cm_barrios for all using (public.cm_is_admin()) with check (public.cm_is_admin());

drop policy if exists "cm config: todos leen" on public.cm_config;
create policy "cm config: todos leen" on public.cm_config for select using (true);
drop policy if exists "cm config: admin edita" on public.cm_config;
create policy "cm config: admin edita" on public.cm_config for update using (public.cm_is_admin());

drop policy if exists "cm profiles: todos leen" on public.cm_profiles;
create policy "cm profiles: todos leen" on public.cm_profiles for select using (true);
drop policy if exists "cm profiles: cada uno edita el suyo" on public.cm_profiles;
create policy "cm profiles: cada uno edita el suyo" on public.cm_profiles for update
  using (id = auth.uid() or public.cm_is_admin()) with check (id = auth.uid() or public.cm_is_admin());

-- Los visitantes sin cuenta solo ven nombre, barrio y tipo (no WhatsApp ni lote)
revoke select on public.cm_profiles from anon;
grant select (id, nombre, barrio_id, tipo, fundador_hasta, avatar_url, es_demo, created_at) on public.cm_profiles to anon;
-- los usuarios con cuenta crean su perfil solo por cm_registrar_perfil()
revoke insert on public.cm_profiles from anon, authenticated;

drop policy if exists "cm productos: ver activos o propios" on public.cm_productos;
create policy "cm productos: ver activos o propios" on public.cm_productos for select
  using (estado = 'activo' or vendedor_id = auth.uid() or public.cm_is_admin());
drop policy if exists "cm productos: publicar" on public.cm_productos;
create policy "cm productos: publicar" on public.cm_productos for insert to authenticated
  with check (vendedor_id = auth.uid() or public.cm_is_admin());
drop policy if exists "cm productos: editar propios" on public.cm_productos;
create policy "cm productos: editar propios" on public.cm_productos for update
  using (vendedor_id = auth.uid() or public.cm_is_admin());
drop policy if exists "cm productos: borrar propios" on public.cm_productos;
create policy "cm productos: borrar propios" on public.cm_productos for delete
  using (vendedor_id = auth.uid() or public.cm_is_admin());

drop policy if exists "cm pedidos: ver los propios" on public.cm_pedidos;
create policy "cm pedidos: ver los propios" on public.cm_pedidos for select
  using (comprador_id = auth.uid() or vendedor_id = auth.uid() or public.cm_is_admin());
drop policy if exists "cm pedidos: crear" on public.cm_pedidos;
create policy "cm pedidos: crear" on public.cm_pedidos for insert to authenticated
  with check (true);  -- el trigger fija comprador, vendedor y precio
drop policy if exists "cm pedidos: actualizar" on public.cm_pedidos;
create policy "cm pedidos: actualizar" on public.cm_pedidos for update
  using (comprador_id = auth.uid() or vendedor_id = auth.uid() or public.cm_is_admin());

-- ---------- Fotos (Storage) -------------------------------------------

insert into storage.buckets (id, name, public) values ('cm-fotos', 'cm-fotos', true)
  on conflict (id) do nothing;

drop policy if exists "cm fotos: todos ven" on storage.objects;
create policy "cm fotos: todos ven" on storage.objects for select using (bucket_id = 'cm-fotos');
drop policy if exists "cm fotos: subir a tu carpeta" on storage.objects;
create policy "cm fotos: subir a tu carpeta" on storage.objects for insert to authenticated
  with check (bucket_id = 'cm-fotos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "cm fotos: borrar las tuyas" on storage.objects;
create policy "cm fotos: borrar las tuyas" on storage.objects for delete to authenticated
  using (bucket_id = 'cm-fotos' and (storage.foldername(name))[1] = auth.uid()::text);

-- =====================================================================
--  BIEN HECHO · Profesionales y trabajos
-- =====================================================================

create table if not exists public.cm_profesionales (
  id            uuid primary key references public.cm_profiles(id) on delete cascade,
  rubro         text not null,
  titulo        text not null default '',
  descripcion   text not null default '',
  zonas         bigint[] not null default '{}',   -- barrios donde trabaja
  precio_desde  numeric(12,2) not null default 0,
  foto_url      text,
  dni           text not null default '',          -- privado: solo ficha de guardia
  patente       text not null default '',
  vehiculo      text not null default '',
  verificado    boolean not null default false,
  activo        boolean not null default true,
  fotos         text[] not null default '{}',
  es_demo       boolean not null default false,
  created_at    timestamptz not null default now()
);

create table if not exists public.cm_trabajos (
  id              bigint generated always as identity primary key,
  grupo           bigint not null,                 -- mismo pedido enviado a varios profesionales
  cliente_id      uuid not null references public.cm_profiles(id) on delete cascade,
  profesional_id  uuid not null references public.cm_profesionales(id) on delete cascade,
  rubro           text not null,
  barrio_id       bigint references public.cm_barrios(id),
  descripcion     text not null check (char_length(descripcion) between 3 and 500),
  fecha_deseada   date,
  franja          text not null default 'cualquiera',
  monto           numeric(12,2),
  mensaje         text not null default '',
  estado          text not null default 'solicitado' check (estado in
                  ('solicitado','presupuestado','aceptado','terminado','confirmado','rechazado','descartado','cancelado')),
  pago            text check (pago in ('app','mano')),
  comision        numeric(12,2) not null default 0,
  comision_pagada boolean not null default false,
  calificacion    int check (calificacion between 1 and 5),
  resena          text not null default '',
  fotos           text[] not null default '{}',
  es_demo         boolean not null default false,
  created_at      timestamptz not null default now(),
  confirmado_at   timestamptz
);
create index if not exists cm_trabajos_cliente_idx on public.cm_trabajos (cliente_id, created_at desc);
create index if not exists cm_trabajos_pro_idx on public.cm_trabajos (profesional_id, created_at desc);

-- Comisión según tramos
create or replace function public.cm_comision_tramo(monto numeric)
returns numeric language sql stable security definer set search_path = public as $$
  select (t->>'fee')::numeric
  from public.cm_config c, jsonb_array_elements(c.tramos) t
  where c.id = 1 and (t->>'hasta' is null or monto <= (t->>'hasta')::numeric)
  order by coalesce((t->>'hasta')::numeric, 1e15) limit 1;
$$;

-- Solo el admin verifica profesionales
create or replace function public.cm_guard_profesional()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.cm_es_seed() then return new; end if;
  if not public.cm_is_admin() then
    if tg_op = 'INSERT' then new.id := auth.uid(); new.verificado := false;
    else new.verificado := old.verificado; new.id := old.id; end if;
  end if;
  return new;
end $$;
drop trigger if exists cm_guard_profesional on public.cm_profesionales;
create trigger cm_guard_profesional before insert or update on public.cm_profesionales
  for each row execute function public.cm_guard_profesional();

-- Al pedir presupuesto: cliente y barrio salen del usuario
create or replace function public.cm_preparar_trabajo()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.cm_es_seed() then return new; end if;
  if new.profesional_id = auth.uid() then raise exception 'No podés pedirte un presupuesto a vos mismo'; end if;
  if not exists (select 1 from public.cm_profesionales where id = new.profesional_id and activo) then
    raise exception 'El profesional no está disponible';
  end if;
  new.cliente_id := auth.uid();
  select barrio_id into new.barrio_id from public.cm_profiles where id = auth.uid();
  new.estado := 'solicitado'; new.monto := null; new.mensaje := '';
  new.pago := null; new.comision := 0; new.comision_pagada := false;
  new.calificacion := null; new.resena := ''; new.confirmado_at := null;
  return new;
end $$;
drop trigger if exists cm_preparar_trabajo on public.cm_trabajos;
create trigger cm_preparar_trabajo before insert on public.cm_trabajos
  for each row execute function public.cm_preparar_trabajo();

-- Flujo del trabajo y cálculo de comisión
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
      -- Pago por la app: la comisión la descuenta Mercado Pago (split). En modo real esto lo confirma el webhook de Mercado Pago.
      new.comision_pagada := (new.pago = 'app' or new.comision = 0);
    else
      raise exception 'Cambio de estado no permitido';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists cm_actualizar_trabajo on public.cm_trabajos;
create trigger cm_actualizar_trabajo before update on public.cm_trabajos
  for each row execute function public.cm_actualizar_trabajo();

-- Estadísticas públicas: trabajos, opiniones, casas por barrio, deuda y pausa
create or replace function public.cm_stats_profesionales()
returns table (profesional_id uuid, trabajos int, promedio numeric, calificaciones int, barrios jsonb, deuda numeric, pausado boolean)
language sql stable security definer set search_path = public as $$
  with c as (select * from public.cm_trabajos where estado = 'confirmado'),
  b as (select profesional_id, jsonb_object_agg(barrio_id::text, n) barrios
        from (select profesional_id, barrio_id, count(distinct cliente_id) n from c group by 1, 2) x group by 1)
  select c.profesional_id, count(*)::int, round(avg(c.calificacion)::numeric, 2), count(c.calificacion)::int,
         coalesce(b.barrios, '{}'::jsonb),
         coalesce(sum(c.comision) filter (where not c.comision_pagada), 0),
         bool_or(not c.comision_pagada and c.comision > 0 and c.confirmado_at < now() - make_interval(days => (select dias_gracia from public.cm_config where id = 1)))
  from c left join b using (profesional_id) group by c.profesional_id, b.barrios;
$$;
create or replace function public.cm_resenas_profesional(pid uuid)
returns table (calificacion int, resena text, autor text, barrio_id bigint)
language sql stable security definer set search_path = public as $$
  select t.calificacion, t.resena, split_part(p.nombre, ' ', 1), t.barrio_id
  from public.cm_trabajos t join public.cm_profiles p on p.id = t.cliente_id
  where t.profesional_id = pid and t.calificacion is not null
  order by t.confirmado_at desc nulls last limit 4;
$$;
-- Ficha para la guardia: solo para el cliente con el trabajo aceptado (o el propio profesional / admin)
create or replace function public.cm_ficha_guardia(tid bigint)
returns table (nombre text, dni text, patente text, vehiculo text, rubro text, titulo text)
language sql stable security definer set search_path = public as $$
  select pr.nombre, f.dni, f.patente, f.vehiculo, f.rubro, f.titulo
  from public.cm_trabajos t join public.cm_profesionales f on f.id = t.profesional_id join public.cm_profiles pr on pr.id = f.id
  where t.id = tid and (
    (t.cliente_id = auth.uid() and t.estado in ('aceptado','terminado','confirmado'))
    or t.profesional_id = auth.uid() or public.cm_is_admin());
$$;
create or replace function public.cm_mi_ficha_profesional()
returns table (dni text, patente text, vehiculo text)
language sql stable security definer set search_path = public as $$
  select dni, patente, vehiculo from public.cm_profesionales where id = auth.uid();
$$;
grant execute on function public.cm_stats_profesionales() to anon, authenticated;
grant execute on function public.cm_resenas_profesional(uuid) to anon, authenticated;
grant execute on function public.cm_ficha_guardia(bigint) to authenticated;
grant execute on function public.cm_mi_ficha_profesional() to authenticated;

alter table public.cm_profesionales enable row level security;
alter table public.cm_trabajos enable row level security;

drop policy if exists "cm profesionales: todos leen" on public.cm_profesionales;
create policy "cm profesionales: todos leen" on public.cm_profesionales for select using (true);
drop policy if exists "cm profesionales: alta propia" on public.cm_profesionales;
create policy "cm profesionales: alta propia" on public.cm_profesionales for insert to authenticated with check (id = auth.uid() or public.cm_is_admin());
drop policy if exists "cm profesionales: edita el suyo" on public.cm_profesionales;
create policy "cm profesionales: edita el suyo" on public.cm_profesionales for update using (id = auth.uid() or public.cm_is_admin());

-- DNI, patente y vehículo no se leen directo: solo por ficha_guardia()
revoke select on public.cm_profesionales from anon, authenticated;
grant select (id, rubro, titulo, descripcion, zonas, precio_desde, foto_url, fotos, verificado, activo, es_demo, created_at) on public.cm_profesionales to anon, authenticated;
grant insert, update on public.cm_profesionales to authenticated;

drop policy if exists "cm trabajos: ver los propios" on public.cm_trabajos;
create policy "cm trabajos: ver los propios" on public.cm_trabajos for select
  using (cliente_id = auth.uid() or profesional_id = auth.uid() or public.cm_is_admin());
drop policy if exists "cm trabajos: pedir" on public.cm_trabajos;
create policy "cm trabajos: pedir" on public.cm_trabajos for insert to authenticated with check (true);
drop policy if exists "cm trabajos: actualizar" on public.cm_trabajos;
create policy "cm trabajos: actualizar" on public.cm_trabajos for update
  using (cliente_id = auth.uid() or profesional_id = auth.uid() or public.cm_is_admin());

-- ---------- Barrios iniciales (editá o agregá los tuyos) --------------

insert into public.cm_barrios (nombre, zona) values
  ('Nordelta', 'Tigre'),
  ('Villanueva', 'Tigre'),
  ('Santa Bárbara', 'Tigre'),
  ('Pilar del Este', 'Pilar'),
  ('Estancias del Pilar', 'Pilar'),
  ('Highland Park', 'Pilar'),
  ('Ayres del Pilar', 'Pilar'),
  ('Puertos', 'Escobar'),
  ('El Cantón', 'Escobar'),
  ('Haras Santa María', 'Escobar')
on conflict (nombre) do nothing;

-- Borrar todos los datos de ejemplo antes del lanzamiento (solo admin)
create or replace function public.cm_borrar_demo()
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.cm_is_admin() then raise exception 'Solo el administrador'; end if;
  delete from public.cm_profiles where es_demo;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.cm_borrar_demo() from anon, public;
grant execute on function public.cm_borrar_demo() to authenticated;
