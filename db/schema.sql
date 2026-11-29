-- رفيق — مخطط Cloudflare D1
-- يُطبَّق بعد تجديد توكن Cloudflare (المنتهي 2026-11-26) عبر:
--   wrangler d1 execute rafiq-db --file=db/schema.sql
-- ملحوظة: النسخة الحالية من الموقع تعمل ببيانات أولية + حفظ محلي في المتصفح
-- (lib/store.ts) لحين توصيل D1 — انظر README.md.

CREATE TABLE IF NOT EXISTS hosts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  governorate TEXT NOT NULL,
  city TEXT NOT NULL,
  area TEXT,
  price_per_day INTEGER NOT NULL,
  rating REAL NOT NULL DEFAULT 5,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  accepts TEXT NOT NULL DEFAULT 'cat,dog',
  experience_years INTEGER NOT NULL DEFAULT 0,
  has_other_pets INTEGER NOT NULL DEFAULT 0,
  has_kids INTEGER NOT NULL DEFAULT 0,
  home_type TEXT,
  about TEXT,
  photo_url TEXT,
  home_photo_url TEXT,
  id_verified INTEGER NOT NULL DEFAULT 0,
  address_verified INTEGER NOT NULL DEFAULT 0,
  available_from TEXT NOT NULL,
  available_to TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('cat', 'dog')),
  breed TEXT,
  age TEXT,
  gender TEXT,
  owner_name TEXT NOT NULL,
  owner_phone TEXT,
  governorate TEXT NOT NULL,
  city TEXT NOT NULL,
  date_from TEXT NOT NULL,
  date_to TEXT NOT NULL,
  daily_budget INTEGER NOT NULL,
  vaccinations TEXT,
  food TEXT,
  habits TEXT,
  meds TEXT,
  vet_phone TEXT,
  about TEXT,
  photo_url TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  host_id TEXT NOT NULL REFERENCES hosts(id),
  pet_id TEXT REFERENCES pets(id),
  pet_name TEXT NOT NULL,
  pet_type TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  owner_phone TEXT NOT NULL,
  date_from TEXT NOT NULL,
  date_to TEXT NOT NULL,
  days INTEGER NOT NULL,
  price_per_day INTEGER NOT NULL,
  subtotal INTEGER NOT NULL,
  commission INTEGER NOT NULL,
  total INTEGER NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  host_id TEXT NOT NULL REFERENCES hosts(id),
  booking_id TEXT REFERENCES bookings(id),
  author TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS daily_updates (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL REFERENCES bookings(id),
  photo_url TEXT,
  video_url TEXT,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_hosts_governorate ON hosts(governorate);
CREATE INDEX IF NOT EXISTS idx_pets_governorate ON pets(governorate);
CREATE INDEX IF NOT EXISTS idx_pets_status ON pets(status);
CREATE INDEX IF NOT EXISTS idx_bookings_host ON bookings(host_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
