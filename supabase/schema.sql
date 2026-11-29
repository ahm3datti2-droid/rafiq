-- رفيق — مخطط Supabase (Postgres)
-- المشروع: https://gonwnriwcnequxsppskl.supabase.co (ref gonwnriwcnequxsppskl)
-- فرانكفورت eu-central-1، خطة Free — يُطبَّق كاملاً من Supabase Dashboard:
--   SQL Editor → New query → الصق هذا الملف كاملاً → Run
-- بعدها ضع في Vercel (مشروع rafiq):
--   NEXT_PUBLIC_SUPABASE_URL=https://gonwnriwcnequxsppskl.supabase.co
--   NEXT_PUBLIC_SUPABASE_ANON_KEY=<مفتاح anon من Settings → API — لا يُكتب هنا أبداً>
-- ملحوظة: مخطط Cloudflare D1 القديم في db/schema.sql (SQLite) ملغى بقرار
-- أحمد 2026-11-29، ولا يعمل على Postgres — هذا الملف هو المعتمد.

create extension if not exists pgcrypto;

create table if not exists public.hosts (
  id uuid primary key default gen_random_uuid(),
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
  available_from date not null,
  available_to date not null,
  demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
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
  status text not null default 'open',
  demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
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

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.hosts(id),
  booking_id uuid references public.bookings(id),
  author text not null,
  rating integer not null check (rating between 1 and 5),
  text text,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_updates (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  photo_url text,
  video_url text,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_hosts_governorate on public.hosts(governorate);
create index if not exists idx_pets_governorate on public.pets(governorate);
create index if not exists idx_pets_status on public.pets(status);
create index if not exists idx_bookings_host on public.bookings(host_id);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_reviews_host on public.reviews(host_id);
create index if not exists idx_daily_updates_booking on public.daily_updates(booking_id);


-- Row Level Security: القوائم عامة للقراءة، والإضافة مفتوحة للمجهول (anon)
-- لأن الموقع بلا تسجيل دخول في النسخة الأولى — نفس سلوك النماذج الحالية.
-- الحجوزات تُقرأ أيضاً للعرض في صفحة «حجوزاتي» المحلية؛ التعديل والحذف
-- ممنوعان على anon تماماً (لا توجد سياسات update/delete).
alter table public.hosts enable row level security;
alter table public.pets enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.daily_updates enable row level security;

drop policy if exists "hosts_read" on public.hosts;
create policy "hosts_read" on public.hosts for select to anon, authenticated using (true);
drop policy if exists "hosts_insert" on public.hosts;
create policy "hosts_insert" on public.hosts for insert to anon, authenticated with check (true);

drop policy if exists "pets_read" on public.pets;
create policy "pets_read" on public.pets for select to anon, authenticated using (true);
drop policy if exists "pets_insert" on public.pets;
create policy "pets_insert" on public.pets for insert to anon, authenticated with check (true);

drop policy if exists "bookings_read" on public.bookings;
create policy "bookings_read" on public.bookings for select to anon, authenticated using (true);
drop policy if exists "bookings_insert" on public.bookings;
create policy "bookings_insert" on public.bookings for insert to anon, authenticated with check (true);

drop policy if exists "reviews_read" on public.reviews;
create policy "reviews_read" on public.reviews for select to anon, authenticated using (true);
drop policy if exists "reviews_insert" on public.reviews;
create policy "reviews_insert" on public.reviews for insert to anon, authenticated with check (true);

drop policy if exists "daily_updates_read" on public.daily_updates;
create policy "daily_updates_read" on public.daily_updates for select to anon, authenticated using (true);
drop policy if exists "daily_updates_insert" on public.daily_updates;
create policy "daily_updates_insert" on public.daily_updates for insert to anon, authenticated with check (true);


-- بيانات تجريبية (نفس بيانات العرض في الموقع، معلَّمة demo=true) --

insert into public.hosts (name, phone, governorate, city, area, price_per_day, rating, reviews_count, accepts, experience_years, has_other_pets, has_kids, home_type, about, photo_url, home_photo_url, id_verified, address_verified, available_from, available_to, demo) values ('أميرة حسن', '01000000001', 'القاهرة', 'مدينة نصر', 'الحي الثامن', 150, 4.9, 34, ARRAY['cat','dog'], 5, true, false, 'شقة واسعة ببلكونة آمنة', 'بربّي قطط من 5 سنين، وبيتي هادي ونضيف، وببعت صور وفيديو كل يوم لصاحب الحيوان.', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80', 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80', true, true, '2026-12-01', '2027-02-28', true) on conflict do nothing;
insert into public.hosts (name, phone, governorate, city, area, price_per_day, rating, reviews_count, accepts, experience_years, has_other_pets, has_kids, home_type, about, photo_url, home_photo_url, id_verified, address_verified, available_from, available_to, demo) values ('كريم سامي', '01000000002', 'الجيزة', 'الشيخ زايد', 'الحي الأول', 200, 4.8, 27, ARRAY['dog'], 4, false, true, 'فيلا بحديقة مسوّرة', 'عندي حديقة كبيرة آمنة للكلاب، وبخرّج الكلب مرتين في اليوم.', 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&q=80', 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80', true, true, '2026-12-01', '2027-03-31', true) on conflict do nothing;
insert into public.hosts (name, phone, governorate, city, area, price_per_day, rating, reviews_count, accepts, experience_years, has_other_pets, has_kids, home_type, about, photo_url, home_photo_url, id_verified, address_verified, available_from, available_to, demo) values ('منى عبد الله', '01000000003', 'الإسكندرية', 'سموحة', 'شارع فوزي معاذ', 120, 5, 41, ARRAY['cat'], 7, true, false, 'شقة هادية بإطلالة', 'متخصصة في القطط بس، وعندي خبرة مع القطط الخجولة وكبار السن.', 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=800&q=80', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80', true, true, '2026-12-05', '2027-02-15', true) on conflict do nothing;
insert into public.hosts (name, phone, governorate, city, area, price_per_day, rating, reviews_count, accepts, experience_years, has_other_pets, has_kids, home_type, about, photo_url, home_photo_url, id_verified, address_verified, available_from, available_to, demo) values ('يوسف علي', '01000000004', 'الإسماعيلية', 'الإسماعيلية', 'حي السلام', 100, 4.7, 18, ARRAY['cat','dog'], 3, false, false, 'بيت دورين بسطح آمن', 'بحب الحيوانات ووقتي فاضي أغلب اليوم، فحيوانك هياخد كل الاهتمام.', 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&q=80', 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80', true, true, '2026-12-01', '2027-01-31', true) on conflict do nothing;
insert into public.hosts (name, phone, governorate, city, area, price_per_day, rating, reviews_count, accepts, experience_years, has_other_pets, has_kids, home_type, about, photo_url, home_photo_url, id_verified, address_verified, available_from, available_to, demo) values ('هبة محمود', '01000000005', 'الدقهلية', 'المنصورة', 'حي الجامعة', 130, 4.9, 22, ARRAY['cat','dog'], 6, true, true, 'شقة عائلية واسعة', 'أولادي بيحبوا الحيوانات ومتعوّدين عليها، والبيت كله بيهتم بالضيف.', 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=800&q=80', 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80', true, true, '2026-12-10', '2027-03-01', true) on conflict do nothing;
insert into public.hosts (name, phone, governorate, city, area, price_per_day, rating, reviews_count, accepts, experience_years, has_other_pets, has_kids, home_type, about, photo_url, home_photo_url, id_verified, address_verified, available_from, available_to, demo) values ('عمر فاروق', '01000000006', 'الغربية', 'طنطا', 'شارع البحر', 110, 4.6, 12, ARRAY['dog'], 2, false, false, 'شقة أرضي بحديقة صغيرة', 'بخرّج الكلاب 3 مرات في اليوم وبدرّبهم على الطاعة الأساسية.', 'https://images.unsplash.com/photo-1477884213360-7e9d7dcc1e48?w=800&q=80', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80', true, false, '2026-12-01', '2027-02-28', true) on conflict do nothing;
insert into public.hosts (name, phone, governorate, city, area, price_per_day, rating, reviews_count, accepts, experience_years, has_other_pets, has_kids, home_type, about, photo_url, home_photo_url, id_verified, address_verified, available_from, available_to, demo) values ('ليلى أحمد', '01000000007', 'الأقصر', 'الأقصر', 'وسط البلد', 140, 4.8, 15, ARRAY['cat'], 4, true, false, 'شقة هادية ومشمسة', 'بربّي قطط شيرازي، وبعرف أتعامل مع القطط الحساسة.', 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800&q=80', 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80', true, true, '2026-12-15', '2027-04-30', true) on conflict do nothing;
insert into public.hosts (name, phone, governorate, city, area, price_per_day, rating, reviews_count, accepts, experience_years, has_other_pets, has_kids, home_type, about, photo_url, home_photo_url, id_verified, address_verified, available_from, available_to, demo) values ('أحمد الشريف', '01000000008', 'البحر الأحمر', 'الغردقة', 'الدهار', 180, 4.9, 29, ARRAY['cat','dog'], 5, false, true, 'شقة قريبة من البحر', 'بستضيف حيوانات السياح والمقيمين، ومتاح طول السنة.', 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&q=80', 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80', true, true, '2026-12-01', '2027-06-30', true) on conflict do nothing;
insert into public.pets (name, type, breed, age, gender, owner_name, governorate, city, date_from, date_to, daily_budget, vaccinations, food, habits, meds, vet_phone, about, photo_url, status, demo) values ('لولو', 'cat', 'شيرازي', 'سنتين', 'أنثى', 'سلمى', 'القاهرة', 'المعادي', '2026-12-20', '2027-01-05', 150, 'مطعّمة بالكامل — آخر تطعيم نوفمبر 2026', 'دراي فود رويال كانين + أكل رطب مرة يومياً', 'هادية وبتحب النوم في الشمس، وبتخاف من الأصوات العالية', 'لا يوجد أدوية', '01200000001', 'مسافرة أجازة 16 يوم ومحتاجة بيت هادي وآمن للولو.', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80', 'open', true) on conflict do nothing;
insert into public.pets (name, type, breed, age, gender, owner_name, governorate, city, date_from, date_to, daily_budget, vaccinations, food, habits, meds, vet_phone, about, photo_url, status, demo) values ('روكي', 'dog', 'جولدن ريتريفر', '3 سنين', 'ذكر', 'طارق', 'الجيزة', '6 أكتوبر', '2026-12-15', '2026-12-30', 250, 'مطعّم بالكامل + تطعيم السعار ساري', 'دراي فود + فراخ مسلوقة', 'نشيط جداً، بيحتاج تمشية مرتين يومياً، وبيحب اللعب', 'لا يوجد أدوية', '01200000002', 'عندي سفر شغل أسبوعين، وروكي محتاج حد نشيط يخرّجه كل يوم.', 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&q=80', 'open', true) on conflict do nothing;
insert into public.pets (name, type, breed, age, gender, owner_name, governorate, city, date_from, date_to, daily_budget, vaccinations, food, habits, meds, vet_phone, about, photo_url, status, demo) values ('مشميش', 'cat', 'بلدي', '8 شهور', 'ذكر', 'نور', 'الإسكندرية', 'ميامي', '2026-12-25', '2027-01-10', 120, 'التطعيمات الأساسية كاملة', 'دراي فود للقطط الصغيرة', 'شقي وبيحب اللعب، وبيتعود بسرعة على الناس', 'لا يوجد أدوية', '01200000003', 'مسافرة عند أهلي في الأجازة ومش هقدر آخده معايا.', 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=800&q=80', 'open', true) on conflict do nothing;
insert into public.pets (name, type, breed, age, gender, owner_name, governorate, city, date_from, date_to, daily_budget, vaccinations, food, habits, meds, vet_phone, about, photo_url, status, demo) values ('بيلا', 'dog', 'هاسكي', 'سنة ونص', 'أنثى', 'مريم', 'الإسماعيلية', 'الإسماعيلية', '2027-01-02', '2027-01-20', 200, 'مطعّمة بالكامل', 'دراي فود + خضار مسلوق', 'بتحب الجري والبرد، وبتحتاج مكان واسع', 'لا يوجد أدوية', '01200000004', 'عندي امتحانات ومش هقدر أهتم بيها الفترة دي.', 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80', 'open', true) on conflict do nothing;
insert into public.pets (name, type, breed, age, gender, owner_name, governorate, city, date_from, date_to, daily_budget, vaccinations, food, habits, meds, vet_phone, about, photo_url, status, demo) values ('سيمبا', 'cat', 'سيامي', '4 سنين', 'ذكر', 'حسن', 'بورسعيد', 'بورفؤاد', '2026-12-18', '2027-01-02', 130, 'مطعّم بالكامل', 'دراي فود سيامي', 'هادي وبيحب يقعد جنب صاحبه، وبيخاف من الكلاب', 'قطرة عين يومياً', '01200000005', 'مسافر شغل بره مصر 15 يوم، ومحتاج مضيف قطط بس من غير كلاب.', 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=800&q=80', 'open', true) on conflict do nothing;
insert into public.pets (name, type, breed, age, gender, owner_name, governorate, city, date_from, date_to, daily_budget, vaccinations, food, habits, meds, vet_phone, about, photo_url, status, demo) values ('ماكس', 'dog', 'جيرمن شيبرد', '5 سنين', 'ذكر', 'إسلام', 'السويس', 'السويس', '2026-12-22', '2027-01-06', 220, 'مطعّم بالكامل + السعار', 'دراي فود للكلاب الكبيرة + لحمة مسلوقة', 'وفيّ وحارس، وبيحتاج تدريب وتمشية يومية', 'لا يوجد أدوية', '01200000006', 'عندي مهمة شغل بره المحافظة، وماكس محتاج حد خبير مع الكلاب الكبيرة.', 'https://images.unsplash.com/photo-1477884213360-7e9d7dcc1e48?w=800&q=80', 'open', true) on conflict do nothing;
insert into public.pets (name, type, breed, age, gender, owner_name, governorate, city, date_from, date_to, daily_budget, vaccinations, food, habits, meds, vet_phone, about, photo_url, status, demo) values ('كوكو', 'cat', 'برشن', 'سنة', 'أنثى', 'آية', 'الشرقية', 'الزقازيق', '2026-12-28', '2027-01-12', 140, 'التطعيمات الأساسية كاملة', 'أكل رطب + دراي فود', 'دلوعة وبتحب تتلعب معاها كتير', 'لا يوجد أدوية', '01200000007', 'مسافرة أجازة رأس السنة ومحتاجة حد يهتم بكوكو.', 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800&q=80', 'open', true) on conflict do nothing;
insert into public.pets (name, type, breed, age, gender, owner_name, governorate, city, date_from, date_to, daily_budget, vaccinations, food, habits, meds, vet_phone, about, photo_url, status, demo) values ('تشانس', 'dog', 'بيجل', 'سنتين', 'ذكر', 'عمر', 'أسيوط', 'أسيوط', '2027-01-05', '2027-01-25', 180, 'مطعّم بالكامل', 'دراي فود + رز وفراخ', 'فضولي وبيحب يشم كل حاجة، وبيحتاج تمشية طويلة', 'لا يوجد أدوية', '01200000008', 'عندي دراسة بره المحافظة 20 يوم، وتشانس محتاج بيت فيه حديقة.', 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&q=80', 'open', true) on conflict do nothing;

-- تقييمات المضيفين التجريبية (مربوطة بالاسم، لأن الـ id يتولد تلقائياً) --
insert into public.reviews (host_id, author, rating, text, created_at) select id, 'محمد ع.', 5, 'قطتي رجعت مبسوطة ونضيفة، والصور كانت بتوصل كل يوم.', '2026-11-10'::timestamptz from public.hosts where name = 'أميرة حسن' and demo = true;
insert into public.reviews (host_id, author, rating, text, created_at) select id, 'سارة م.', 5, 'أمينة جداً وملتزمة بمواعيد الأكل والأدوية.', '2026-10-22'::timestamptz from public.hosts where name = 'أميرة حسن' and demo = true;
insert into public.reviews (host_id, author, rating, text, created_at) select id, 'أحمد خ.', 5, 'كلبي اتفسّح كل يوم ورجع نشيط. تجربة ممتازة.', '2026-11-05'::timestamptz from public.hosts where name = 'كريم سامي' and demo = true;
insert into public.reviews (host_id, author, rating, text, created_at) select id, 'نورهان س.', 5, 'أفضل مضيفة قطط جرّبتها، قطتي حسّت إنها في بيتها.', '2026-11-18'::timestamptz from public.hosts where name = 'منى عبد الله' and demo = true;
insert into public.reviews (host_id, author, rating, text, created_at) select id, 'خالد م.', 5, 'استضافة نضيفة وسعر مناسب جداً.', '2026-10-30'::timestamptz from public.hosts where name = 'يوسف علي' and demo = true;
insert into public.reviews (host_id, author, rating, text, created_at) select id, 'إيمان ع.', 5, 'قطي اتعود على البيت من أول يوم.', '2026-11-12'::timestamptz from public.hosts where name = 'هبة محمود' and demo = true;
insert into public.reviews (host_id, author, rating, text, created_at) select id, 'مصطفى ر.', 4, 'تجربة كويسة والكلب كان مبسوط.', '2026-11-02'::timestamptz from public.hosts where name = 'عمر فاروق' and demo = true;
insert into public.reviews (host_id, author, rating, text, created_at) select id, 'دينا ح.', 5, 'مضيفة راقية ومهتمة بالتفاصيل.', '2026-11-20'::timestamptz from public.hosts where name = 'ليلى أحمد' and demo = true;
insert into public.reviews (host_id, author, rating, text, created_at) select id, 'جون س.', 5, 'My dog was very happy and safe. Daily photos every day.', '2026-11-15'::timestamptz from public.hosts where name = 'أحمد الشريف' and demo = true;
