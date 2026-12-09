-- ============================================================================
-- PawStay Pet Hotel — Complete Supabase PostgreSQL Schema
-- Stack: React (TypeScript) + Supabase (PostgreSQL/Auth/RLS) + Cloudflare R2 + LINE
-- ============================================================================

-- Enable extensions for UUID generation and date-range exclusion constraints
create extension if not exists pgcrypto;
create extension if not exists btree_gist;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Linked 1:1 with Supabase auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  line_user_id text unique,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper function to check admin role safely inside RLS policies
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Trigger: auto-create profile row when a user signs up via Email or Custom OIDC (LINE)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_line_id text;
  v_avatar text;
begin
  v_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(coalesce(new.email, ''), '@', 1),
    'สมาชิกใหม่'
  );
  v_line_id := new.raw_user_meta_data ->> 'sub';
  v_avatar := coalesce(
    new.raw_user_meta_data ->> 'avatar_url',
    new.raw_user_meta_data ->> 'picture'
  );

  insert into public.profiles (id, full_name, phone, role, line_user_id, avatar_url)
  values (
    new.id,
    v_name,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    'customer',
    case when new.raw_app_meta_data ->> 'provider' = 'custom:line' then v_line_id else null end,
    v_avatar
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. PETS (Customer Pet Profiles with Soft Delete)
-- ----------------------------------------------------------------------------
create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  species text not null check (species in ('dog', 'cat')),
  breed text not null default '',
  weight_kg numeric(5, 2) check (weight_kg is null or weight_kg > 0),
  food_note text not null default '',
  medicine_note text not null default '',
  special_note text not null default '',
  vaccine_expire_date date,
  emergency_phone text not null default '',
  photo_url text,
  vaccine_doc_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pets_owner_active on public.pets (owner_id) where is_active = true;

-- ----------------------------------------------------------------------------
-- 3. ROOM TYPES & PHYSICAL ROOMS (Soft Delete supported)
-- ----------------------------------------------------------------------------
create table if not exists public.room_types (
  id text primary key,
  name text not null,
  species text not null check (species in ('dog', 'cat')),
  species_label text not null,
  price_per_night integer not null check (price_per_night > 0),
  max_pets integer not null default 1 check (max_pets >= 1),
  weight_limit text not null default '',
  size_label text not null default '',
  cooling_label text not null default '',
  badge text not null default '',
  zone_note text not null default '',
  description text not null default '',
  full_description text not null default '',
  image_url text not null default '',
  features jsonb not null default '[]'::jsonb,
  included_services jsonb not null default '[]'::jsonb,
  daily_schedule jsonb not null default '[]'::jsonb,
  preparation_notes jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  room_type_id text not null references public.room_types (id) on delete restrict,
  room_number text not null unique,
  status text not null default 'active' check (status in ('active', 'maintenance', 'inactive')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_rooms_type_status on public.rooms (room_type_id, status);

-- ----------------------------------------------------------------------------
-- 4. ADD-ON SERVICES
-- ----------------------------------------------------------------------------
create table if not exists public.addon_services (
  id text primary key,
  name text not null,
  dog_name text,
  cat_name text,
  description text not null default '',
  price integer not null check (price >= 0),
  pricing_type text not null check (pricing_type in ('perStay', 'perNight', 'perPetStay', 'perPetNight')),
  unit_label text not null default '',
  is_active boolean not null default true
);

-- ----------------------------------------------------------------------------
-- 5. BOOKINGS (With Database-Level Double-Booking Prevention!)
-- ----------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  customer_id uuid references public.profiles (id) on delete set null,
  room_type_id text not null references public.room_types (id) on delete restrict,
  room_id uuid not null references public.rooms (id) on delete restrict,
  pet_id uuid references public.pets (id) on delete set null,

  -- Snapshot fields so later edits to profile/pet/room price never corrupt past receipts
  owner_name text not null,
  owner_phone text not null,
  pet_name text not null,
  breed_weight text not null default '',
  pet_count integer not null default 1 check (pet_count >= 1),
  vaccine_expire_date date not null,
  food_note text not null default '',
  med_note text not null default '',
  vaccine_doc_url text,

  check_in_date date not null,
  check_out_date date not null,
  stay_range daterange generated always as (daterange(check_in_date, check_out_date, '[)')) stored,
  nights integer generated always as (check_out_date - check_in_date) stored,

  nightly_rate integer not null check (nightly_rate > 0),
  room_subtotal integer not null check (room_subtotal >= 0),
  addons_subtotal integer not null default 0 check (addons_subtotal >= 0),
  extra_charges integer not null default 0 check (extra_charges >= 0),
  total_price integer not null check (total_price >= 0),

  status text not null default 'pending'
    check (status in ('pending', 'approved', 'checked_in', 'checked_out', 'cancelled', 'no_show')),
  cancel_reason text not null default '',
  checked_in_at timestamptz,
  checked_out_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint chk_booking_dates check (check_out_date > check_in_date),
  -- Hard engine-level guarantee: same physical room can NEVER overlap for active bookings!
  constraint no_overlapping_active_room_bookings
    exclude using gist (
      room_id with =,
      stay_range with &&
    ) where (status in ('pending', 'approved', 'checked_in'))
);

create index if not exists idx_bookings_customer on public.bookings (customer_id, created_at desc);
create index if not exists idx_bookings_status_dates on public.bookings (status, check_in_date, check_out_date);

create table if not exists public.booking_addons (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  addon_id text not null references public.addon_services (id) on delete restrict,
  addon_name text not null,
  unit_price integer not null check (unit_price >= 0),
  line_total integer not null check (line_total >= 0)
);

-- ----------------------------------------------------------------------------
-- 6. DAILY CARE LOGS (Updates & Photos stored on Cloudflare R2 -> sent via LINE)
-- ----------------------------------------------------------------------------
create table if not exists public.care_logs (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  logged_by uuid references public.profiles (id) on delete set null,
  slot_label text not null default 'รอบบ่าย',
  meal_status text not null default 'ทานหมดชาม',
  activity_note text not null,
  photo_url text,
  sent_to_line boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_care_logs_booking on public.care_logs (booking_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 7. PAYMENTS & RECEIPTS (Counter Payment + Sequential Receipt Number)
-- ----------------------------------------------------------------------------
create sequence if not exists public.receipt_seq start 1;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  receipt_no text not null unique,
  booking_id uuid not null unique references public.bookings (id) on delete restrict,
  amount integer not null check (amount >= 0),
  extra_charge_amount integer not null default 0 check (extra_charge_amount >= 0),
  extra_charge_note text not null default '',
  method text not null check (method in ('cash', 'transfer_qr')),
  recorded_by uuid references public.profiles (id) on delete set null,
  paid_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. ATOMIC RPC FUNCTIONS (Server-Side Pricing & Concurrency-Safe Booking)
-- ----------------------------------------------------------------------------

-- 8.1 Check real date-range availability per room_type
create or replace function public.get_room_type_availability(
  p_check_in date,
  p_check_out date
)
returns table (
  room_type_id text,
  total_active_rooms bigint,
  available_rooms bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    rt.id as room_type_id,
    count(r.id) as total_active_rooms,
    count(r.id) filter (
      where not exists (
        select 1
        from public.bookings b
        where b.room_id = r.id
          and b.status in ('pending', 'approved', 'checked_in')
          and b.check_in_date < p_check_out
          and b.check_out_date > p_check_in
      )
    ) as available_rooms
  from public.room_types rt
  left join public.rooms r
    on r.room_type_id = rt.id
   and r.status = 'active'
  where rt.is_active = true
  group by rt.id;
$$;

-- 8.2 Atomic, tamper-proof booking creation (locks room + computes price on server)
create or replace function public.create_booking_atomic(
  p_room_type_id text,
  p_check_in date,
  p_check_out date,
  p_owner_name text,
  p_owner_phone text,
  p_pet_name text,
  p_breed_weight text,
  p_pet_count integer,
  p_vaccine_expire_date date,
  p_food_note text default '',
  p_med_note text default '',
  p_pet_id uuid default null,
  p_vaccine_doc_url text default null,
  p_addon_ids text[] default '{}'
)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room_type public.room_types%rowtype;
  v_room_id uuid;
  v_nights integer;
  v_room_subtotal integer;
  v_addons_subtotal integer := 0;
  v_total integer;
  v_code text;
  v_booking public.bookings%rowtype;
  v_addon public.addon_services%rowtype;
  v_addon_line integer;
begin
  if p_check_out <= p_check_in then
    raise exception 'วันเช็กเอาท์ต้องอยู่หลังวันเช็กอินอย่างน้อย 1 คืน';
  end if;

  if p_check_in < current_date then
    raise exception 'ไม่สามารถเลือกวันเช็กอินย้อนหลังได้';
  end if;

  if p_vaccine_expire_date < p_check_out then
    raise exception 'วันหมดอายุวัคซีนต้องไม่หมดก่อนวันรับกลับ';
  end if;

  select * into v_room_type
  from public.room_types
  where id = p_room_type_id and is_active = true;

  if not found then
    raise exception 'ไม่พบประเภทห้องพักที่เลือก';
  end if;

  if p_pet_count < 1 or p_pet_count > v_room_type.max_pets then
    raise exception 'จำนวนสัตว์เลี้ยงเกินความจุสูงสุดของห้อง (% ตัว)', v_room_type.max_pets;
  end if;

  -- Pick and lock 1 available physical room atomically
  select r.id into v_room_id
  from public.rooms r
  where r.room_type_id = p_room_type_id
    and r.status = 'active'
    and not exists (
      select 1
      from public.bookings b
      where b.room_id = r.id
        and b.status in ('pending', 'approved', 'checked_in')
        and b.check_in_date < p_check_out
        and b.check_out_date > p_check_in
    )
  order by r.room_number
  for update skip locked
  limit 1;

  if v_room_id is null then
    raise exception 'ห้องพักประเภทนี้เต็มแล้วในช่วงวันที่ที่เลือก';
  end if;

  v_nights := p_check_out - p_check_in;
  v_room_subtotal := v_room_type.price_per_night * v_nights;

  -- Compute add-on subtotal server-side
  if array_length(p_addon_ids, 1) is not null then
    for v_addon in
      select * from public.addon_services
      where id = any(p_addon_ids) and is_active = true
    loop
      v_addon_line := case v_addon.pricing_type
        when 'perPetNight' then v_addon.price * v_nights * p_pet_count
        when 'perPetStay' then v_addon.price * p_pet_count
        when 'perNight' then v_addon.price * v_nights
        else v_addon.price
      end;
      v_addons_subtotal := v_addons_subtotal + v_addon_line;
    end loop;
  end if;

  v_total := v_room_subtotal + v_addons_subtotal;
  v_code := 'PS-' || lpad((floor(random() * 9000) + 1000)::int::text, 4, '0');

  insert into public.bookings (
    booking_code, customer_id, room_type_id, room_id, pet_id,
    owner_name, owner_phone, pet_name, breed_weight, pet_count,
    vaccine_expire_date, food_note, med_note, vaccine_doc_url,
    check_in_date, check_out_date,
    nightly_rate, room_subtotal, addons_subtotal, total_price, status
  ) values (
    v_code, auth.uid(), p_room_type_id, v_room_id, p_pet_id,
    trim(p_owner_name), trim(p_owner_phone), trim(p_pet_name), trim(p_breed_weight), p_pet_count,
    p_vaccine_expire_date, coalesce(trim(p_food_note), ''), coalesce(trim(p_med_note), ''), p_vaccine_doc_url,
    p_check_in, p_check_out,
    v_room_type.price_per_night, v_room_subtotal, v_addons_subtotal, v_total, 'pending'
  )
  returning * into v_booking;

  -- Save booking add-on snapshots
  if array_length(p_addon_ids, 1) is not null then
    for v_addon in
      select * from public.addon_services
      where id = any(p_addon_ids) and is_active = true
    loop
      v_addon_line := case v_addon.pricing_type
        when 'perPetNight' then v_addon.price * v_nights * p_pet_count
        when 'perPetStay' then v_addon.price * p_pet_count
        when 'perNight' then v_addon.price * v_nights
        else v_addon.price
      end;

      insert into public.booking_addons (booking_id, addon_id, addon_name, unit_price, line_total)
      values (
        v_booking.id,
        v_addon.id,
        case when v_room_type.species = 'cat' then coalesce(v_addon.cat_name, v_addon.name)
             else coalesce(v_addon.dog_name, v_addon.name) end,
        v_addon.price,
        v_addon_line
      );
    end loop;
  end if;

  return v_booking;
end;
$$;

-- 8.3 Admin payment & sequential receipt issuing
create or replace function public.record_payment_and_receipt(
  p_booking_id uuid,
  p_method text,
  p_extra_charge integer default 0,
  p_extra_note text default ''
)
returns public.payments
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking public.bookings%rowtype;
  v_receipt_no text;
  v_final_amount integer;
  v_payment public.payments%rowtype;
begin
  if not public.is_admin() then
    raise exception 'เฉพาะผู้ดูแลร้านเท่านั้นที่สามารถบันทึกการชำระเงินได้';
  end if;

  select * into v_booking from public.bookings where id = p_booking_id for update;
  if not found then
    raise exception 'ไม่พบรายการจองที่ระบุ';
  end if;

  v_final_amount := v_booking.room_subtotal + v_booking.addons_subtotal + greatest(0, p_extra_charge);
  v_receipt_no := 'RC-' || to_char(now(), 'YYYYMM') || '-' || lpad(nextval('public.receipt_seq')::text, 4, '0');

  update public.bookings
  set extra_charges = greatest(0, p_extra_charge),
      total_price = v_final_amount,
      updated_at = now()
  where id = p_booking_id;

  insert into public.payments (
    receipt_no, booking_id, amount, extra_charge_amount, extra_charge_note, method, recorded_by
  ) values (
    v_receipt_no, p_booking_id, v_final_amount, greatest(0, p_extra_charge), coalesce(p_extra_note, ''), p_method, auth.uid()
  )
  returning * into v_payment;

  return v_payment;
end;
$$;

-- ----------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY (RLS) POLICIES — STRICT PROTECTION
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.pets enable row level security;
alter table public.room_types enable row level security;
alter table public.rooms enable row level security;
alter table public.addon_services enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_addons enable row level security;
alter table public.care_logs enable row level security;
alter table public.payments enable row level security;

-- PROFILES: User sees/updates own profile (cannot escalate role to admin); Admin sees all
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own_safe" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()))
  );

-- PETS: Customer manages own pets only; Admin can read all pets
create policy "pets_select_own_or_admin" on public.pets
  for select using (owner_id = auth.uid() or public.is_admin());

create policy "pets_insert_own" on public.pets
  for insert with check (owner_id = auth.uid());

create policy "pets_update_own_or_admin" on public.pets
  for update using (owner_id = auth.uid() or public.is_admin());

-- ROOM TYPES / ROOMS / ADDONS: Public readable; Admin writes
create policy "room_types_public_read" on public.room_types
  for select using (is_active = true or public.is_admin());

create policy "room_types_admin_all" on public.room_types
  for all using (public.is_admin()) with check (public.is_admin());

create policy "rooms_public_read" on public.rooms
  for select using (status = 'active' or public.is_admin());

create policy "rooms_admin_all" on public.rooms
  for all using (public.is_admin()) with check (public.is_admin());

create policy "addons_public_read" on public.addon_services
  for select using (is_active = true or public.is_admin());

create policy "addons_admin_all" on public.addon_services
  for all using (public.is_admin()) with check (public.is_admin());

-- BOOKINGS: Customer sees own bookings and may cancel pending bookings only; mutations go via RPC/Admin
create policy "bookings_select_own_or_admin" on public.bookings
  for select using (customer_id = auth.uid() or public.is_admin());

create policy "bookings_customer_cancel_pending" on public.bookings
  for update using (customer_id = auth.uid() and status = 'pending')
  with check (customer_id = auth.uid() and status = 'cancelled');

create policy "bookings_admin_all" on public.bookings
  for all using (public.is_admin()) with check (public.is_admin());

-- BOOKING ADDONS & CARE LOGS & PAYMENTS: Owner reads own; Admin full access
create policy "booking_addons_select_own_or_admin" on public.booking_addons
  for select using (
    public.is_admin()
    or exists (select 1 from public.bookings b where b.id = booking_id and b.customer_id = auth.uid())
  );

create policy "care_logs_select_own_or_admin" on public.care_logs
  for select using (
    public.is_admin()
    or exists (select 1 from public.bookings b where b.id = booking_id and b.customer_id = auth.uid())
  );

create policy "care_logs_admin_write" on public.care_logs
  for all using (public.is_admin()) with check (public.is_admin());

create policy "payments_select_own_or_admin" on public.payments
  for select using (
    public.is_admin()
    or exists (select 1 from public.bookings b where b.id = booking_id and b.customer_id = auth.uid())
  );

create policy "payments_admin_write" on public.payments
  for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. SEED DATA (4 Room Types, Physical Rooms, 4 Add-ons)
-- ----------------------------------------------------------------------------
insert into public.room_types (
  id, name, species, species_label, price_per_night, max_pets, weight_limit,
  size_label, cooling_label, badge, zone_note, description, image_url
) values
  ('cat-condo-glass', 'คอนโดแมวกระจกใส 3 ชั้น', 'cat', 'เฉพาะน้องแมว', 450, 2, 'เหมาะกับน้องแมวทุกสายพันธุ์', '120 × 150 ซม.', 'แอร์แยกโซน 24 ชม.', 'โซนแมวเงียบสงบ', 'อาคารโซนแมวโดยเฉพาะ ปราศจากเสียงเห่าและกลิ่นสุนัข 100%', 'ห้องกระจกนิรภัยโปร่งโล่ง แยกอาคารจากโซนสุนัข 100% ลดความเครียดพร้อมแท่นชมวิวและกระบะทรายส่วนตัว', '/images/rooms/cat-sky-condo.webp'),
  ('dog-cozy-suite', 'ห้องแอร์ส่วนตัวสุนัขเล็ก–กลาง', 'dog', 'สุนัข (ไม่เกิน 15 กก.)', 550, 1, 'น้ำหนักไม่เกิน 15 กก.', '150 × 200 ซม.', 'แอร์ + เครื่องฟอกอากาศ', 'ยอดนิยม', 'อาคารโซนสุนัขพื้นกันลื่นมาตรฐาน ปลอดภัยต่อข้อสะโพกและอุ้งเท้า', 'ห้องกั้นเป็นสัดส่วนไม่ขังกรง พื้นกันลื่นปลอดภัยต่อข้อสะโพก พร้อมพี่เลี้ยงดูแลเวลาให้อาหารและป้อนยา', '/images/rooms/dog-cozy-suite.webp'),
  ('dog-family-villa', 'ห้องวิลล่าครอบครัวสุนัขใหญ่', 'dog', 'สุนัขใหญ่ หรือ พักคู่ 2 ตัว', 850, 2, 'รองรับสุนัขใหญ่ทุกขนาด', '220 × 260 ซม.', 'แอร์คู่ + ระบายอากาศ', 'สุนัขใหญ่ / พักคู่', 'ห้องขนาดใหญ่พิเศษเชื่อมต่อลานวิ่งเล่นส่วนตัว เหมาะสำหรับพันธุ์ใหญ่หรือพี่น้องบ้านเดียวกัน', 'พื้นที่กว้างพิเศษสำหรับสุนัขพันธุ์ใหญ่ หรือครอบครัวที่มีน้องหมา 2 ตัวที่อยากให้นอนด้วยกันไม่แยกห้อง', '/images/rooms/dog-family-villa.webp'),
  ('cat-vip-lounge', 'ห้องสูทแมวส่วนตัว', 'cat', 'เฉพาะน้องแมว (สูงสุด 3 ตัว)', 750, 3, 'เหมาะสำหรับแมว 1–3 ตัวจากบ้านเดียวกัน', '180 × 220 ซม.', 'แอร์ + เครื่องฟอกอากาศ', 'ห้องสูทชมสวน', 'ห้องสูทมุมสงบพร้อมหน้าต่างชมสวนรับแสงแดดธรรมชาติยามเช้า', 'ห้องพักส่วนตัวขนาดใหญ่สำหรับแมวหลายตัวในบ้านเดียวกัน หรือน้องแมวที่ต้องการความสงบและการดูแลเป็นพิเศษ', '/images/rooms/cat-vip-lounge.webp')
on conflict (id) do nothing;

insert into public.rooms (room_type_id, room_number, status) values
  ('cat-condo-glass', 'C-101', 'active'),
  ('cat-condo-glass', 'C-102', 'active'),
  ('cat-condo-glass', 'C-103', 'active'),
  ('dog-cozy-suite', 'D-101', 'active'),
  ('dog-cozy-suite', 'D-102', 'active'),
  ('dog-cozy-suite', 'D-103', 'active'),
  ('dog-cozy-suite', 'D-104', 'active'),
  ('dog-family-villa', 'V-201', 'active'),
  ('dog-family-villa', 'V-202', 'active'),
  ('cat-vip-lounge', 'S-301', 'active')
on conflict (room_number) do nothing;

insert into public.addon_services (id, name, dog_name, cat_name, description, price, pricing_type, unit_label) values
  ('bath-groom', 'อาบน้ำ-เป่าขนก่อนรับกลับ', null, null, 'แชมพูสูตรอ่อนโยน ตัดเล็บ เช็ดหู หอมสะอาดพร้อมกลับบ้าน', 250, 'perPetStay', 'ต่อตัว / ครั้ง'),
  ('extra-play', 'เพิ่มรอบกิจกรรมส่วนตัว', 'เพิ่มรอบพาเดินเล่นส่วนตัว', 'เพิ่มรอบเล่นไม้ตกแมวส่วนตัว', 'เพิ่มเวลาทำกิจกรรมกับพี่เลี้ยงส่วนตัว + คลิปสั้นส่งทาง LINE', 120, 'perNight', 'ต่อห้อง / คืน'),
  ('wet-food', 'อาหารเปียกเกรดพรีเมียมเสริมมื้อ', null, null, 'เลือกสูตรเนื้อไก่/แซลมอน เสิร์ฟคู่กับมื้ออาหารหลัก', 80, 'perPetNight', 'ต่อตัว / คืน'),
  ('late-checkout', 'เช็กเอาท์สายได้ถึง 19:00 น.', null, null, 'ขยายเวลารับน้องกลับจาก 18:00 น. เป็น 19:00 น.', 150, 'perStay', 'ต่อห้อง / ครั้ง')
on conflict (id) do nothing;

