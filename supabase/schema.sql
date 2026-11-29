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
--   (دخول الأدمن الآن بحساب Supabase Auth معلَّم is_admin — كلمة سر
--   NEXT_PUBLIC_ADMIN_PASSWORD القديمة لم تعد مستخدمة.)
-- ملحوظة: مخطط Cloudflare D1 القديم في db/schema.sql (SQLite) ملغى بقرار
-- أحمد 2026-11-29، ولا يعمل على Postgres — هذا الملف هو المعتمد.

create extension if not exists pgcrypto;

-- ---------- العملاء (الجدول الأساسي) ----------

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  is_admin boolean not null default false,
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
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'customers' and column_name = 'auth_user_id') then
    alter table public.customers add column auth_user_id uuid unique references auth.users(id) on delete cascade;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'customers' and column_name = 'is_admin') then
    alter table public.customers add column is_admin boolean not null default false;
  end if;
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
create index if not exists idx_customers_auth_user on public.customers(auth_user_id);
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

-- ---------- Row Level Security (حسابات Supabase Auth — 2026-11-29) ----------
-- الدخول بحساب (بريد + كلمة سر) عبر Supabase Auth؛ تأكيد البريد مغلق.
-- القراءة العامة تبقى مفتوحة للدليل فقط (hosts/pets/reviews/daily_updates).
-- customers: كل مستخدم يرى/يعدّل صفه هو فقط (مع منع تغيير is_admin و
-- auth_user_id من سياسة التعديل الخاصة به)؛ الأدمن يرى/يعدّل الكل.
-- hosts/pets: الكتابة لصاحب الصف أو الأدمن فقط. bookings: كل طرف
-- (صاحب الحيوان أو المضيف) يرى حجوزاته هو فقط. daily_updates: الإضافة
-- لطرفي الحجز فقط. الحذف للأدمن فقط (عدا hosts/pets: صاحبهما أيضاً).
-- ملحوظة: كلمة سر الأدمن القديمة (NEXT_PUBLIC_ADMIN_PASSWORD) لم تعد
-- مستخدمة — دخول /admin الآن بحساب Supabase Auth معلَّم is_admin.
alter table public.customers enable row level security;
alter table public.hosts enable row level security;
alter table public.pets enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.daily_updates enable row level security;

-- دوال مساعدة SECURITY DEFINER (تتجاوز RLS فلا يحدث استدعاء متكرر)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.customers
    where auth_user_id = auth.uid() and is_admin = true
  );
$$;

create or replace function public.my_customer_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.customers where auth_user_id = auth.uid() limit 1;
$$;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.my_customer_id() to anon, authenticated;

-- customers
drop policy if exists "customers_select_own" on public.customers;
create policy "customers_select_own" on public.customers for select to authenticated
  using (auth.uid() = auth_user_id or public.is_admin());
drop policy if exists "customers_insert_self" on public.customers;
create policy "customers_insert_self" on public.customers for insert to authenticated
  with check (auth_user_id = auth.uid());
drop policy if exists "customers_update_own" on public.customers;
create policy "customers_update_own" on public.customers for update to authenticated
  using (auth.uid() = auth_user_id)
  with check (auth_user_id = auth.uid() and is_admin = false);
drop policy if exists "customers_update_admin" on public.customers;
create policy "customers_update_admin" on public.customers for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
drop policy if exists "customers_delete_admin" on public.customers;
create policy "customers_delete_admin" on public.customers for delete to authenticated
  using (public.is_admin());

-- hosts (القراءة عامة)
drop policy if exists "hosts_select_public" on public.hosts;
create policy "hosts_select_public" on public.hosts for select to anon, authenticated using (true);
drop policy if exists "hosts_insert_own" on public.hosts;
create policy "hosts_insert_own" on public.hosts for insert to authenticated
  with check (customer_id = public.my_customer_id() or public.is_admin());
drop policy if exists "hosts_update_own" on public.hosts;
create policy "hosts_update_own" on public.hosts for update to authenticated
  using (customer_id = public.my_customer_id() or public.is_admin())
  with check (customer_id = public.my_customer_id() or public.is_admin());
drop policy if exists "hosts_delete_own" on public.hosts;
create policy "hosts_delete_own" on public.hosts for delete to authenticated
  using (customer_id = public.my_customer_id() or public.is_admin());

-- pets (القراءة عامة)
drop policy if exists "pets_select_public" on public.pets;
create policy "pets_select_public" on public.pets for select to anon, authenticated using (true);
drop policy if exists "pets_insert_own" on public.pets;
create policy "pets_insert_own" on public.pets for insert to authenticated
  with check (customer_id = public.my_customer_id() or public.is_admin());
drop policy if exists "pets_update_own" on public.pets;
create policy "pets_update_own" on public.pets for update to authenticated
  using (customer_id = public.my_customer_id() or public.is_admin())
  with check (customer_id = public.my_customer_id() or public.is_admin());
drop policy if exists "pets_delete_own" on public.pets;
create policy "pets_delete_own" on public.pets for delete to authenticated
  using (customer_id = public.my_customer_id() or public.is_admin());

-- bookings (كل طرف يرى حجوزاته فقط)
drop policy if exists "bookings_select_own" on public.bookings;
create policy "bookings_select_own" on public.bookings for select to authenticated
  using (
    customer_id = public.my_customer_id()
    or public.is_admin()
    or exists (
      select 1 from public.hosts h
      where h.id = bookings.host_id and h.customer_id = public.my_customer_id()
    )
  );
drop policy if exists "bookings_insert_own" on public.bookings;
create policy "bookings_insert_own" on public.bookings for insert to authenticated
  with check (customer_id = public.my_customer_id());
drop policy if exists "bookings_update_party" on public.bookings;
create policy "bookings_update_party" on public.bookings for update to authenticated
  using (
    customer_id = public.my_customer_id()
    or public.is_admin()
    or exists (
      select 1 from public.hosts h
      where h.id = bookings.host_id and h.customer_id = public.my_customer_id()
    )
  )
  with check (
    customer_id = public.my_customer_id()
    or public.is_admin()
    or exists (
      select 1 from public.hosts h
      where h.id = bookings.host_id and h.customer_id = public.my_customer_id()
    )
  );
drop policy if exists "bookings_delete_admin" on public.bookings;
create policy "bookings_delete_admin" on public.bookings for delete to authenticated
  using (public.is_admin());

-- reviews (القراءة عامة)
drop policy if exists "reviews_select_public" on public.reviews;
create policy "reviews_select_public" on public.reviews for select to anon, authenticated using (true);
drop policy if exists "reviews_insert_auth" on public.reviews;
create policy "reviews_insert_auth" on public.reviews for insert to authenticated with check (true);
drop policy if exists "reviews_update_admin" on public.reviews;
create policy "reviews_update_admin" on public.reviews for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reviews_delete_admin" on public.reviews;
create policy "reviews_delete_admin" on public.reviews for delete to authenticated
  using (public.is_admin());

-- daily_updates (القراءة عامة، الإضافة لطرفي الحجز)
drop policy if exists "daily_updates_select_public" on public.daily_updates;
create policy "daily_updates_select_public" on public.daily_updates for select to anon, authenticated using (true);
drop policy if exists "daily_updates_insert_party" on public.daily_updates;
create policy "daily_updates_insert_party" on public.daily_updates for insert to authenticated
  with check (
    public.is_admin()
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id
      and (
        b.customer_id = public.my_customer_id()
        or exists (
          select 1 from public.hosts h
          where h.id = b.host_id and h.customer_id = public.my_customer_id()
        )
      )
    )
  );
drop policy if exists "daily_updates_update_admin" on public.daily_updates;
create policy "daily_updates_update_admin" on public.daily_updates for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "daily_updates_delete_admin" on public.daily_updates;
create policy "daily_updates_delete_admin" on public.daily_updates for delete to authenticated
  using (public.is_admin());

-- باكت تخزين صور الحيوانات والمضيفين (قراءة عامة، رفع صور فقط)
insert into storage.buckets (id, name, public)
values ('pet-photos', 'pet-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "pet_photos_read" on storage.objects;
create policy "pet_photos_read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'pet-photos');
drop policy if exists "pet_photos_upload" on storage.objects;
create policy "pet_photos_upload" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'pet-photos' and name ~* '\.(jpg|jpeg|png|webp|gif)$');
drop policy if exists "pet_photos_admin_delete" on storage.objects;
create policy "pet_photos_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'pet-photos' and public.is_admin());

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

grant usage on schema storage to anon, authenticated;
grant select, insert, update, delete on storage.objects to anon, authenticated;
grant select on storage.buckets to anon, authenticated;

-- تعليم صف الأدمن (بريد ahm3d.atti2@gmail.com بصيغتيه) — 0 صفوف إن لم يوجد بعد،
-- أعد تشغيل هذه الجملة وحدها بعد إنشاء حساب الأدمن من /register.
update public.customers set is_admin = true
where lower(email) in ('ahm3d.atti2@gmail.com', 'ahm3datti2@gmail.com');
