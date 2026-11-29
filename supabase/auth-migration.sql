-- رفيق — ترحيل الحسابات والأمان (Supabase Auth + RLS مشددة + تخزين صور)
-- يُشغَّل من Supabase Dashboard: SQL Editor → New query → الصق هذا الملف كاملاً → Run
-- المشروع: https://gonwnriwcnequxsppskl.supabase.co (ref gonwnriwcnequxsppskl)
--
-- ماذا يفعل:
--   1) يضيف عمودين على customers: auth_user_id (ربط بصف المستخدم في Supabase Auth)
--      و is_admin (علامة الأدمن).
--   2) ينشئ دالتين SECURITY DEFINER: public.is_admin() و public.my_customer_id().
--   3) يحذف كل سياسات RLS المفتوحة (using (true)) ويستبدلها بسياسات ملكية:
--      - القراءة العامة تبقى مفتوحة للـدليل فقط (hosts/pets/reviews/daily_updates).
--      - customers: كل مستخدم يرى/يعدّل صفه هو فقط؛ الأدمن يرى/يعدّل الكل.
--      - hosts/pets: الإضافة والتعديل والحذف لصاحب الصف أو الأدمن فقط.
--      - bookings: كل طرف (صاحب الحيوان أو المضيف) يرى حجوزاته هو فقط؛ الأدمن يرى الكل.
--      - daily_updates: الإضافة لطرفي الحجز فقط.
--   4) ينشئ باكت التخزين العام pet-photos (قراءة عامة، رفع صور فقط).
--   5) يعيد منح GRANTs اللازمة (جداول + storage).
--   6) يعلّم صف الأدمن (بريد ahm3d.atti2@gmail.com) بـ is_admin=true — إن وُجد.
--
-- آمن للتكرار: كل CREATE/DROP يستخدم IF EXISTS، وكل عمود يُضاف بشرط عدم وجوده.
-- ترتيب التشغيل (مهم): هذا الملف يُشغَّل بعد نشر الكود الجديد، وبعد إنشاء حساب
-- الأدمن من صفحة /register. إن كان صف الأدمن غير موجود وقت التشغيل، أعد تشغيل
-- جملة UPDATE الأخيرة وحدها بعد إنشاء الحساب — ستعلّمه أدمن دون أي خطأ.
-- لا توجد أي INSERTs لبيانات تجريبية في هذا الملف.

create extension if not exists pgcrypto;

-- ---------- 1) أعمدة جديدة على customers ----------

do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'customers' and column_name = 'auth_user_id') then
    alter table public.customers add column auth_user_id uuid unique references auth.users(id) on delete cascade;
  end if;
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'customers' and column_name = 'is_admin') then
    alter table public.customers add column is_admin boolean not null default false;
  end if;
end $$;

create index if not exists idx_customers_auth_user on public.customers(auth_user_id);

-- ---------- 2) دوال مساعدة (SECURITY DEFINER تتجاوز RLS) ----------
-- ملحوظة: الدوال SECURITY DEFINER تقرأ customers مباشرة دون تطبيق RLS،
-- فلا يحدث استدعاء متكرر (recursion) عندما تناديها السياسات.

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

-- ---------- 3) حذف السياسات المفتوحة القديمة ----------

drop policy if exists "customers_read" on public.customers;
drop policy if exists "customers_insert" on public.customers;
drop policy if exists "customers_update" on public.customers;
drop policy if exists "customers_delete" on public.customers;
drop policy if exists "hosts_read" on public.hosts;
drop policy if exists "hosts_insert" on public.hosts;
drop policy if exists "hosts_update" on public.hosts;
drop policy if exists "hosts_delete" on public.hosts;
drop policy if exists "pets_read" on public.pets;
drop policy if exists "pets_insert" on public.pets;
drop policy if exists "pets_update" on public.pets;
drop policy if exists "pets_delete" on public.pets;
drop policy if exists "bookings_read" on public.bookings;
drop policy if exists "bookings_insert" on public.bookings;
drop policy if exists "bookings_update" on public.bookings;
drop policy if exists "bookings_delete" on public.bookings;
drop policy if exists "reviews_read" on public.reviews;
drop policy if exists "reviews_insert" on public.reviews;
drop policy if exists "reviews_update" on public.reviews;
drop policy if exists "reviews_delete" on public.reviews;
drop policy if exists "daily_updates_read" on public.daily_updates;
drop policy if exists "daily_updates_insert" on public.daily_updates;
drop policy if exists "daily_updates_delete" on public.daily_updates;

-- ---------- 3أ) سياسات customers ----------
-- العميل يرى صفه فقط؛ الأدمن يرى الكل. الإضافة للمستخدم المسجّل دخوله فقط
-- وبشرط أن الصف مربوط بحسابه هو. التعديل: المستخدم يعدّل صفه مع منع تغيير
-- is_admin أو auth_user_id (with check)، والأدمن يعدّل أي صف.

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

-- ---------- 3ب) سياسات hosts (القراءة عامة — الدليل يبقى مفتوحاً) ----------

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

-- ---------- 3ج) سياسات pets (القراءة عامة — الدليل يبقى مفتوحاً) ----------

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

-- ---------- 3د) سياسات bookings (كل طرف يرى حجوزاته فقط) ----------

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

-- ---------- 3هـ) سياسات reviews (القراءة عامة) ----------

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

-- ---------- 3و) سياسات daily_updates (القراءة عامة، الإضافة لطرفي الحجز) ----------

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

-- ---------- 4) باكت تخزين صور الحيوانات والمضيفين ----------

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

-- ---------- 5) صلاحيات PostgREST (GRANTs) ----------
-- RLS وحدها لا تكفي: PostgREST يحتاج GRANT صريحاً على الجداول والتخزين.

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

-- ---------- 6) تعليم صف الأدمن ----------
-- يطابق البريد بصيغتيه (بنقطة وبدون نقطة — جوجل يعتبرهما نفس البريد).
-- إن لم يوجد صف بهذا البريد بعد: 0 صفوف تتأثر ولا خطأ — أعد تشغيل هذه
-- الجملة وحدها بعد إنشاء حساب الأدمن من صفحة /register.

update public.customers set is_admin = true
where lower(email) in ('ahm3d.atti2@gmail.com', 'ahm3datti2@gmail.com');
