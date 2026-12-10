-- ============================================================================
-- Christ Lucy Madayag De Guzman — Eighteenth Debut RSVP (Supabase Setup)
-- Paste and run this entire script once in your Supabase SQL Editor.
-- ============================================================================

create table if not exists public.debut_guests (
  id text primary key,
  row_no integer not null,
  guest text not null,
  reserved_seats integer not null check (reserved_seats >= 1 and reserved_seats <= 30),
  group_name text not null default 'GUEST',
  hide_companions boolean not null default false,
  invitation_sent boolean not null default false,
  rsvp_status text not null default 'Pending' check (rsvp_status in ('Pending', 'Confirmed', 'Declined')),
  companions jsonb not null default '[]'::jsonb,
  attending_seats integer not null default 0 check (attending_seats >= 0 and attending_seats <= reserved_seats),
  table_no text not null default '',
  remarks text not null default '',
  updated_at timestamptz
);

create table if not exists public.debut_settings (
  key text primary key,
  value text not null
);

insert into public.debut_settings (key, value)
values ('host_passcode', 'lucy2027')
on conflict (key) do nothing;

-- Enable Row Level Security
alter table public.debut_guests enable row level security;
alter table public.debut_settings enable row level security;

drop policy if exists "Public read debut_guests" on public.debut_guests;
create policy "Public read debut_guests"
  on public.debut_guests
  for select
  to anon, authenticated
  using (true);

-- Seed all 77 guest entries (156 total reserved seats)
insert into public.debut_guests (id, row_no, guest, reserved_seats, group_name, hide_companions)
values
  ('guest-1', 1, 'Arnel De Guzman and Family', 3, 'GUEST', false),
  ('guest-4', 4, 'Masao De Guzman', 2, 'GUEST', false),
  ('guest-6', 6, 'Arlene Cunanan and Family', 4, 'GUEST', false),
  ('guest-10', 10, 'Arcelyn Balverde and Family', 4, 'GUEST', false),
  ('guest-14', 14, 'Arnold De Guzman and Family', 4, 'GUEST', false),
  ('guest-18', 18, 'Arnold De Guzman Jr.', 1, 'GUEST', false),
  ('guest-19', 19, 'Jose Madayag Jr. and Family', 3, 'GUEST', false),
  ('guest-22', 22, 'Raul Cortez and Family', 8, 'GUEST', false),
  ('guest-30', 30, 'Ramir Madayag and Family', 5, 'GUEST', false),
  ('guest-35', 35, 'Edwin Madayag and Family', 9, 'GUEST', false),
  ('guest-45', 44, 'Ricky Madayag and Family', 4, 'GUEST', false),
  ('guest-50', 48, 'Lou Laquian and Family', 11, 'GUEST', false),
  ('guest-61', 59, 'Chin De Guzman', 2, 'GUEST', false),
  ('guest-63', 61, 'Merly Mayuyu', 1, 'GUEST', false),
  ('guest-64', 62, 'Sean Gabriel Saenz and Family', 3, 'GUEST', false),
  ('guest-68', 65, 'Cooney Talavera', 1, 'GUEST', false),
  ('guest-69', 66, 'Emar Mejia', 1, 'GUEST', false),
  ('guest-70', 67, 'Jun Paragas', 1, 'GUEST', false),
  ('guest-71', 68, 'Ricky Barayoga', 1, 'GUEST', false),
  ('guest-72', 69, 'Romel Vergara', 1, 'GUEST', false),
  ('guest-73', 70, 'Jay Nidea', 1, 'GUEST', false),
  ('guest-74', 71, 'Charles Corpuz', 1, 'GUEST', false),
  ('guest-75', 72, 'Roseller Justo Romero', 1, 'GUEST', false),
  ('guest-76', 73, 'Jose Sanggalang', 2, 'GUEST', false),
  ('guest-78', 75, 'Mr. And Mrs. Ton Dungca', 2, 'GUEST', true),
  ('guest-80', 77, 'Tope Galang', 2, 'GUEST', false),
  ('guest-82', 79, 'Irene Lingat', 2, 'GUEST', false),
  ('guest-84', 81, 'Joan Atienza', 2, 'GUEST', false),
  ('guest-86', 83, 'Robina Atienza', 2, 'GUEST', false),
  ('guest-88', 85, 'Mr. and Mrs. David Poklay', 2, 'GUEST', true),
  ('guest-90', 87, 'Girlie Talavera', 2, 'GUEST', false),
  ('guest-92', 89, 'Roverlyn Lumio', 3, 'GUEST', false),
  ('guest-95', 92, 'Myk Tayag', 2, 'GUEST', false),
  ('guest-97', 94, 'Albert Tranquilino', 2, 'GUEST', false),
  ('guest-99', 96, 'Joel Aberas', 2, 'GUEST', false),
  ('guest-101', 98, 'Mylyn Medina', 2, 'GUEST', false),
  ('guest-103', 100, 'Dheyen Rendora', 1, 'GUEST', false),
  ('guest-104', 101, 'Dolly Hurgo', 2, 'GUEST', false),
  ('guest-106', 103, 'Cora Beltran', 2, 'GUEST', false),
  ('guest-108', 105, 'Andrea Velasco', 2, 'GUEST', false),
  ('guest-110', 107, 'Alvin Mallari', 2, 'GUEST', false),
  ('guest-112', 109, 'Rommel Reamico', 2, 'GUEST', false),
  ('guest-114', 111, 'Mr. And Mrs. Nicanor Bartolome', 2, 'GUEST', true),
  ('guest-116', 113, 'Ronald Umipig', 2, 'GUEST', false),
  ('guest-118', 115, 'Marckly Dare and Jhoan Altre', 2, 'GUEST', true),
  ('guest-121', 117, 'Alvin Sy', 2, 'GUEST', false),
  ('guest-123', 119, 'Harvy King', 2, 'GUEST', false),
  ('guest-125', 121, 'Reynaldo Terrado', 2, 'GUEST', false),
  ('guest-127', 123, 'Soc Alingcumot', 1, 'GUEST', false),
  ('guest-128', 124, 'Miriam Magno', 2, 'GUEST', false),
  ('guest-130', 126, 'Flor Galang', 1, 'GUEST', false),
  ('guest-131', 127, 'Maricel Macasiub', 1, 'GUEST', false),
  ('guest-132', 128, 'Violeta Javier', 1, 'GUEST', false),
  ('guest-133', 129, 'Anatalia Sy', 1, 'GUEST', false),
  ('guest-134', 130, 'Teresita Dumlao', 1, 'GUEST', false),
  ('guest-135', 131, 'Ana Cacal', 1, 'GUEST', false),
  ('guest-136', 132, 'Narcisa Figuerres', 1, 'GUEST', false),
  ('guest-137', 133, 'Amelia Cecilia Reyes', 1, 'GUEST', false),
  ('guest-138', 134, 'Carlota Aquino', 1, 'GUEST', false),
  ('guest-139', 135, 'Imelda Soriano', 1, 'GUEST', false),
  ('guest-140', 136, 'Rayne Zoie Alzadon', 1, 'GUEST', false),
  ('guest-141', 137, 'Karl Mathew Galang', 1, 'GUEST', false),
  ('guest-142', 138, 'Mark Joseph Laxa', 1, 'GUEST', false),
  ('guest-143', 139, 'Ben Benedict Buendia', 1, 'GUEST', false),
  ('guest-144', 140, 'Joshua Datu', 1, 'GUEST', false),
  ('guest-145', 141, 'Alex Carilyle Zamuco', 1, 'GUEST', false),
  ('guest-146', 142, 'Kristine Iya Arcena', 3, 'GUEST', false),
  ('guest-149', 145, 'Frenchess Jollah Aborde', 1, 'GUEST', false),
  ('guest-150', 146, 'Antonia Valen Fulla', 1, 'GUEST', false),
  ('guest-151', 147, 'Sofia Jane Torreja', 2, 'GUEST', false),
  ('guest-153', 149, 'Jerus Ordiz', 1, 'GUEST', false),
  ('guest-154', 150, 'Khrystan Miranda', 1, 'GUEST', false),
  ('guest-155', 151, 'Karl Louis Dantes', 1, 'GUEST', false),
  ('guest-156', 152, 'Rain Justine Estrella', 1, 'GUEST', false),
  ('guest-157', 153, 'Michael Cedrick Valencia', 1, 'GUEST', false),
  ('guest-158', 154, 'Christian Jayhe Angeles', 1, 'GUEST', false),
  ('guest-159', 155, 'Elizabeth Joven', 2, 'GUEST', false)
on conflict (id) do update set
  row_no = excluded.row_no,
  guest = excluded.guest,
  reserved_seats = excluded.reserved_seats,
  group_name = excluded.group_name,
  hide_companions = excluded.hide_companions;

-- Public RSVP submission RPC (enforces seat limitations server-side in Postgres)
create or replace function public.submit_debut_rsvp(
  p_id text,
  p_status text,
  p_attending_seats integer,
  p_companions jsonb default '[]'::jsonb,
  p_remarks text default ''
)
returns public.debut_guests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.debut_guests;
  v_clean_companions jsonb := '[]'::jsonb;
begin
  if p_status not in ('Confirmed', 'Declined') then
    raise exception 'Invalid RSVP status.';
  end if;

  select * into v_row from public.debut_guests where id = p_id;
  if not found then
    raise exception 'Guest invitation not found.';
  end if;

  if p_status = 'Confirmed' then
    if p_attending_seats is null or p_attending_seats < 1 or p_attending_seats > v_row.reserved_seats then
      raise exception 'Seat limit exceeded: "%" is strictly reserved for 1 to % seat(s).', v_row.guest, v_row.reserved_seats;
    end if;

    if not v_row.hide_companions and p_attending_seats > 1 and jsonb_typeof(p_companions) = 'array' then
      select coalesce(jsonb_agg(to_jsonb(btrim(elem))), '[]'::jsonb)
      into v_clean_companions
      from (
        select value::text as elem
        from jsonb_array_elements_text(p_companions)
        where btrim(value) <> ''
        limit greatest(0, p_attending_seats - 1)
      ) sub;
    end if;

    update public.debut_guests
    set
      rsvp_status = 'Confirmed',
      attending_seats = p_attending_seats,
      companions = v_clean_companions,
      remarks = left(coalesce(btrim(p_remarks), ''), 300),
      updated_at = now()
    where id = p_id
    returning * into v_row;
  else
    update public.debut_guests
    set
      rsvp_status = 'Declined',
      attending_seats = 0,
      companions = '[]'::jsonb,
      remarks = left(coalesce(btrim(p_remarks), ''), 300),
      updated_at = now()
    where id = p_id
    returning * into v_row;
  end if;

  return v_row;
end;
$$;

create or replace function public.verify_debut_host(p_passcode text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.debut_settings
    where key = 'host_passcode' and value = coalesce(p_passcode, '')
  );
$$;

create or replace function public.admin_upsert_debut_guest(
  p_passcode text,
  p_id text default null,
  p_guest text default null,
  p_reserved_seats integer default null,
  p_group_name text default null,
  p_invitation_sent boolean default null,
  p_rsvp_status text default null,
  p_attending_seats integer default null,
  p_table_no text default null,
  p_remarks text default null
)
returns public.debut_guests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.debut_guests;
  v_next_row integer;
  v_new_id text;
  v_seats integer;
  v_status text;
  v_attending integer;
begin
  if not public.verify_debut_host(p_passcode) then
    raise exception 'Host authorization required.';
  end if;

  if p_id is not null and btrim(p_id) <> '' then
    select * into v_row from public.debut_guests where id = p_id;
    if not found then
      raise exception 'Guest not found.';
    end if;

    v_seats := coalesce(p_reserved_seats, v_row.reserved_seats);
    if v_seats < 1 or v_seats > 30 then
      raise exception 'Reserved seats must be between 1 and 30.';
    end if;

    v_status := coalesce(p_rsvp_status, v_row.rsvp_status);
    if v_status not in ('Pending', 'Confirmed', 'Declined') then
      raise exception 'Invalid status.';
    end if;

    if v_status in ('Pending', 'Declined') then
      v_attending := 0;
    else
      v_attending := least(greatest(coalesce(p_attending_seats, nullif(v_row.attending_seats, 0), v_seats), 1), v_seats);
    end if;

    update public.debut_guests
    set
      guest = coalesce(nullif(btrim(p_guest), ''), v_row.guest),
      reserved_seats = v_seats,
      group_name = coalesce(nullif(btrim(p_group_name), ''), v_row.group_name),
      invitation_sent = coalesce(p_invitation_sent, v_row.invitation_sent),
      rsvp_status = v_status,
      attending_seats = v_attending,
      companions = case when v_status in ('Pending', 'Declined') then '[]'::jsonb else v_row.companions end,
      table_no = coalesce(p_table_no, v_row.table_no),
      remarks = coalesce(p_remarks, v_row.remarks),
      updated_at = now()
    where id = p_id
    returning * into v_row;

    return v_row;
  else
    if p_guest is null or btrim(p_guest) = '' then
      raise exception 'Guest name is required.';
    end if;

    v_seats := coalesce(p_reserved_seats, 1);
    if v_seats < 1 or v_seats > 30 then
      raise exception 'Reserved seats must be between 1 and 30.';
    end if;

    select coalesce(max(row_no + reserved_seats), 1) into v_next_row from public.debut_guests;
    v_new_id := 'guest-' || extract(epoch from clock_timestamp())::bigint::text;

    insert into public.debut_guests (
      id, row_no, guest, reserved_seats, group_name, table_no, remarks, updated_at
    )
    values (
      v_new_id,
      v_next_row,
      left(btrim(p_guest), 120),
      v_seats,
      case when p_group_name = 'FAMILY' then 'FAMILY' else 'GUEST' end,
      left(coalesce(btrim(p_table_no), ''), 30),
      left(coalesce(btrim(p_remarks), ''), 300),
      now()
    )
    returning * into v_row;

    return v_row;
  end if;
end;
$$;

create or replace function public.admin_delete_debut_guest(
  p_passcode text,
  p_id text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.verify_debut_host(p_passcode) then
    raise exception 'Host authorization required.';
  end if;

  delete from public.debut_guests where id = p_id;
  return found;
end;
$$;

grant execute on function public.submit_debut_rsvp(text, text, integer, jsonb, text) to anon, authenticated;
grant execute on function public.verify_debut_host(text) to anon, authenticated;
grant execute on function public.admin_upsert_debut_guest(text, text, text, integer, text, boolean, text, integer, text, text) to anon, authenticated;
grant execute on function public.admin_delete_debut_guest(text, text) to anon, authenticated;
