-- رفيق — مخطط Supabase (Postgres) — نسخة 2026-11-29 بدون أي بيانات تجريبية
-- المشروع: https://gonwnriwcnequxsppskl.supabase.co (ref gonwnriwcnequxsppskl)
-- فرانكفورت eu-central-1، خطة Free — يُطبَّق كاملاً من Supabase Dashboard:
--   SQL Editor → New query → الصق هذا الملف كاملاً → Run
-- الملف آمن للتشغيل فوق الجداول الموجودة: كل CREATE يستخدم IF NOT EXISTS،
-- وكل عمود جديد يُضاف بكتلة DO، والسياسات تُعاد إنشاؤها بـ DROP + CREATE.
-- لا توجد أي INSERTs في هذا الملف — قاعدة البيانات تبدأ فاضية وتتملي بالعملاء الحقيقيين فقط.
-- لتنظيف البيانات التجريبية القديمة قبل/بعد هذا الملف: شغّل supabase/cleanup-seed.sql مرة واحدة.
-- بعدها ضع في Vercel (مشروع rafiq):
--   NEXT_PUBLIC_SUPABASE_URL=https://gonwnriwcnequxsppskl.supabase.co
--   NEXT_PUBLIC_SUPABASE_ANON_KEY=<مفتاح anon من Settings → API — لا يُكتب هنا أبداً>
--   NEXT_PUBLIC_ADMIN_PASSWORD=<كلمة سر لوحة الأدمن — لا تُكتب هنا أبداً>
-- ملحوظة: مخطط Cloudflare D1 القديم في db/schema.sql (SQLite) ملغى بقرار
-- أحمد 2026-11-29، ولا يعمل على Postgres — هذا الملف هو المعتمد.

create extension if not exists pgcrypto;

-- ---------- العملاء (الجدول الأساسي) ----------

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null unique,
  email text,
  user_type text not null default 'owner' check (user_type in ('owner', 'host', 'both')),
  governorate text not null,
  city text,
  address text,
  id_last4 text,
  id_verified boolean not null default false,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

-- ---------- المضيفون ----------

create table if not exists public.hosts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id),
  name text not null,
  phone text not null,
  governorate text not null,
  city text not null,
  area text,
  price_per_day integer not null,
  rating numeric not null default 5,
  reviews_count integer not null default 0,
  accepts text[] not null default '{cat,dog}',
  experience_years integer not null default 0,
  has_other_pets boolean not null default false,
  has_kids boolean not null default false,
  home_type text,
  about text,
  photo_url text,
  home_photo_url text,
  id_verified boolean not null default false,
  address_verified boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  available_from date not null,
  available_to date not null,
  created_at timestamptz not null default now()
);

-- ---------- الحيوانات ----------

create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id),
  name text not null,
  type text not null check (type in ('cat', 'dog')),
  breed text,
  age text,
  gender text,
  owner_name text not null,
  owner_phone text,
  governorate text not null,
  city text not null,
  date_from date not null,
  date_to date not null,
  daily_budget integer not null,
  vaccinations text,
  food text,
  habits text,
  meds text,
  vet_phone text,
  about text,
  photo_url text,
  status text not null default 'pending' check (status in ('open', 'pending', 'approved', 'rejected', 'closed')),
  created_at timestamptz not null default now()
);

-- ---------- الحجوزات ----------

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id),
  host_id uuid references public.hosts(id),
  pet_id uuid references public.pets(id),
  pet_name text not null,
  pet_type text not null,
  owner_name text not null,
  owner_phone text not null,
  date_from date not null,
  date_to date not null,
  days integer not null,
  price_per_day integer not null,
  subtotal integer not null,
  commission integer not null,
  total integer not null,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- ---------- التقييمات ----------

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.hosts(id),
  booking_id uuid references public.bookings(id),
  author text not null,
  rating integer not null check (rating between 1 and 5),
  text text,
  created_at timestamptz not null default now()
);

-- ---------- التحديثات اليومية ----------

create table if not exists public.daily_updates (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  photo_url text,
  video_url text,
  note text,
  created_at timestamptz not null default now()
);

-- ---------- أعمدة جديدة على جداول قديمة (آمنة للتكرار) ----------

do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'hosts' and column_name = 'customer_id') then
    alter table public.hosts add column customer_id uuid references public.customers(id);
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'hosts' and column_name = 'status') then
    alter table public.hosts add column status text not null default 'pending' check (status in ('pending', 'approved', 'rejected'));
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'pets' and column_name = 'customer_id') then
    alter table public.pets add column customer_id uuid references public.customers(id);
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'bookings' and column_name = 'customer_id') then
    alter table public.bookings add column customer_id uuid references public.customers(id);
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'bookings' and column_name = 'pet_id') then
    alter table public.bookings add column pet_id uuid references public.pets(id);
  end if;
end $$;

-- ---------- الفهارس ----------

create index if not exists idx_customers_phone on public.customers(phone);
create index if not exists idx_customers_governorate on public.customers(governorate);
create index if not exists idx_hosts_governorate on public.hosts(governorate);
create index if not exists idx_hosts_status on public.hosts(status);
create index if not exists idx_hosts_customer on public.hosts(customer_id);
create index if not exists idx_pets_governorate on public.pets(governorate);
create index if not exists idx_pets_status on public.pets(status);
create index if not exists idx_pets_customer on public.pets(customer_id);
create index if not exists idx_bookings_host on public.bookings(host_id);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_bookings_customer on public.bookings(customer_id);
create index if not exists idx_reviews_host on public.reviews(host_id);
create index if not exists idx_daily_updates_booking on public.daily_updates(booking_id);

-- ---------- Row Level Security ----------
-- القراءة عامة للقوائم، والإضافة مفتوحة للمجهول (anon) لأن الموقع بلا تسجيل دخول
-- بحساب في النسخة الأولى — نفس سلوك النماذج الحالية.
-- سياسات update/delete موجودة لأن لوحة الأدمن (/admin) تعمل بمفتاح anon نفسه
-- بعد بوابة دخول بالبريد وكلمة السر: بدونها الأدمن مش هيقدر يعتمد أو يحذف.
-- مقايضة أمنية معروفة: أي حد معاه مفتاح anon يقدر تقنياً ينادي update/delete
-- مباشرة — الحل النهائي (في مرحلة لاحقة) هو Supabase Auth + service_role
-- على خادم، أو نقل إدارة الأدمن لخادم API. لحد ما يحصل ده، لا تنشر مفتاح anon
-- في أي مكان غير الكود العام للموقع.
alter table public.customers enable row level security;
alter table public.hosts enable row level security;
alter table public.pets enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.daily_updates enable row level security;

drop policy if exists "customers_read" on public.customers;
create policy "customers_read" on public.customers for select to anon, authenticated using (true);
drop policy if exists "customers_insert" on public.customers;
create policy "customers_insert" on public.customers for insert to anon, authenticated with check (true);
drop policy if exists "customers_update" on public.customers;
create policy "customers_update" on public.customers for update to anon, authenticated using (true) with check (true);
drop policy if exists "customers_delete" on public.customers;
create policy "customers_delete" on public.customers for delete to anon, authenticated using (true);

drop policy if exists "hosts_read" on public.hosts;
create policy "hosts_read" on public.hosts for select to anon, authenticated using (true);
drop policy if exists "hosts_insert" on public.hosts;
create policy "hosts_insert" on public.hosts for insert to anon, authenticated with check (true);
drop policy if exists "hosts_update" on public.hosts;
create policy "hosts_update" on public.hosts for update to anon, authenticated using (true) with check (true);
drop policy if exists "hosts_delete" on public.hosts;
create policy "hosts_delete" on public.hosts for delete to anon, authenticated using (true);

drop policy if exists "pets_read" on public.pets;
create policy "pets_read" on public.pets for select to anon, authenticated using (true);
drop policy if exists "pets_insert" on public.pets;
create policy "pets_insert" on public.pets for insert to anon, authenticated with check (true);
drop policy if exists "pets_update" on public.pets;
create policy "pets_update" on public.pets for update to anon, authenticated using (true) with check (true);
drop policy if exists "pets_delete" on public.pets;
create policy "pets_delete" on public.pets for delete to anon, authenticated using (true);

drop policy if exists "bookings_read" on public.bookings;
create policy "bookings_read" on public.bookings for select to anon, authenticated using (true);
drop policy if exists "bookings_insert" on public.bookings;
create policy "bookings_insert" on public.bookings for insert to anon, authenticated with check (true);
drop policy if exists "bookings_update" on public.bookings;
create policy "bookings_update" on public.bookings for update to anon, authenticated using (true) with check (true);
drop policy if exists "bookings_delete" on public.bookings;
create policy "bookings_delete" on public.bookings for delete to anon, authenticated using (true);

drop policy if exists "reviews_read" on public.reviews;
create policy "reviews_read" on public.reviews for select to anon, authenticated using (true);
drop policy if exists "reviews_insert" on public.reviews;
create policy "reviews_insert" on public.reviews for insert to anon, authenticated with check (true);
drop policy if exists "reviews_update" on public.reviews;
create policy "reviews_update" on public.reviews for update to anon, authenticated using (true) with check (true);
drop policy if exists "reviews_delete" on public.reviews;
create policy "reviews_delete" on public.reviews for delete to anon, authenticated using (true);

drop policy if exists "daily_updates_read" on public.daily_updates;
create policy "daily_updates_read" on public.daily_updates for select to anon, authenticated using (true);
drop policy if exists "daily_updates_insert" on public.daily_updates;
create policy "daily_updates_insert" on public.daily_updates for insert to anon, authenticated with check (true);
drop policy if exists "daily_updates_delete" on public.daily_updates;
create policy "daily_updates_delete" on public.daily_updates for delete to anon, authenticated using (true);

-- لا توجد أي بيانات تجريبية في هذا الملف — عمداً.

-- ---------- صلاحيات PostgREST (GRANTs) ----------
-- RLS وحدها لا تكفي: PostgREST (واجهة الـ API التي يناديها الموقع بمفتاح anon)
-- يحتاج GRANT صريحاً على الجداول حتى يصل إليها أصلاً. بدون هذه الصلاحيات
-- كل قراءة/كتابة من الموقع تفشل بصمت (خطأ 42501 permission denied) حتى لو
-- سياسات RLS تسمح — وهذا كان سبب فشل التسجيل الحي 2026-11-29
-- («تعذّر حفظ التسجيل») رغم أن فحص SQL Editor أظهر الجداول فاضية وسليمة،
-- لأن SQL Editor يعمل كمستخدم postgres فيتجاوز RLS والصلاحيات.
-- هذا الملف آمن للتكرار: GRANT يعيد منح نفس الصلاحية دون ضرر.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.customers to anon, authenticated;
grant select, insert, update, delete on public.hosts to anon, authenticated;
grant select, insert, update, delete on public.pets to anon, authenticated;
grant select, insert, update, delete on public.bookings to anon, authenticated;
grant select, insert, update, delete on public.reviews to anon, authenticated;
grant select, insert, update, delete on public.daily_updates to anon, authenticated;
