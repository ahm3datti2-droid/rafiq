// عميل Supabase — يقرأ الإعداد من متغيرات البيئة فقط، ولا يوجد أي مفتاح
// مكتوب في الكود. عند غياب المتغيرات يرجع null ويعتمد الموقع على البيانات
// الأولية + localStorage (lib/store.ts)، فلا يتعطل الموقع أبداً قبل الربط.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Booking, Host, Pet, PetType, Review } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null;

// ---------- تحويل صفوف Supabase (snake_case) إلى أنواع الواجهة ----------

type HostRow = {
  id: string;
  name: string;
  phone: string;
  governorate: string;
  city: string;
  area: string | null;
  price_per_day: number;
  rating: number;
  reviews_count: number;
  accepts: string[] | string | null;
  experience_years: number;
  has_other_pets: boolean;
  has_kids: boolean;
  home_type: string | null;
  about: string | null;
  photo_url: string | null;
  home_photo_url: string | null;
  id_verified: boolean;
  address_verified: boolean;
  available_from: string;
  available_to: string;
  demo: boolean | null;
};

type PetRow = {
  id: string;
  name: string;
  type: string;
  breed: string | null;
  age: string | null;
  gender: string | null;
  owner_name: string;
  owner_phone: string | null;
  governorate: string;
  city: string;
  date_from: string;
  date_to: string;
  daily_budget: number;
  vaccinations: string | null;
  food: string | null;
  habits: string | null;
  meds: string | null;
  vet_phone: string | null;
  about: string | null;
  photo_url: string | null;
  demo: boolean | null;
};

type BookingRow = {
  id: string;
  host_id: string | null;
  pet_id: string | null;
  pet_name: string;
  pet_type: string;
  owner_name: string;
  owner_phone: string;
  date_from: string;
  date_to: string;
  days: number;
  price_per_day: number;
  subtotal: number;
  commission: number;
  total: number;
  notes: string | null;
  status: string;
  created_at: string;
};

export function hostRowToHost(row: HostRow, reviews: Review[] = []): Host {
  const acceptsRaw = row.accepts;
  const accepts: PetType[] = Array.isArray(acceptsRaw)
    ? (acceptsRaw.filter((t) => t === "cat" || t === "dog") as PetType[])
    : typeof acceptsRaw === "string"
      ? (acceptsRaw.split(",").map((t) => t.trim()).filter((t) => t === "cat" || t === "dog") as PetType[])
      : ["cat", "dog"];
  return {
    id: row.id,
    name: row.name,
    governorate: row.governorate,
    city: row.city,
    area: row.area || row.city,
    phone: row.phone,
    pricePerDay: row.price_per_day,
    rating: Number(row.rating ?? 5),
    reviewsCount: row.reviews_count ?? reviews.length,
    accepts,
    experienceYears: row.experience_years ?? 0,
    hasOtherPets: Boolean(row.has_other_pets),
    hasKids: Boolean(row.has_kids),
    homeType: row.home_type || "شقة",
    about: row.about || "",
    photo: row.photo_url || "",
    homePhoto: row.home_photo_url || "",
    idVerified: Boolean(row.id_verified),
    addressVerified: Boolean(row.address_verified),
    availableFrom: row.available_from,
    availableTo: row.available_to,
    reviews,
    demo: Boolean(row.demo),
  };
}

export function petRowToPet(row: PetRow): Pet {
  return {
    id: row.id,
    name: row.name,
    type: (row.type === "dog" ? "dog" : "cat") as PetType,
    breed: row.breed || "بلدي",
    age: row.age || "—",
    gender: row.gender || "أنثى",
    ownerName: row.owner_name,
    governorate: row.governorate,
    city: row.city,
    from: row.date_from,
    to: row.date_to,
    dailyBudget: row.daily_budget,
    vaccinations: row.vaccinations || "—",
    food: row.food || "—",
    habits: row.habits || "—",
    meds: row.meds || "لا يوجد أدوية",
    vetPhone: row.vet_phone || "—",
    about: row.about || "",
    photo: row.photo_url || "",
    demo: Boolean(row.demo),
  };
}

export function bookingRowToBooking(row: BookingRow, hostName: string): Booking {
  return {
    id: row.id,
    hostId: row.host_id || "",
    hostName,
    petName: row.pet_name,
    petType: (row.pet_type === "dog" ? "dog" : "cat") as PetType,
    ownerName: row.owner_name,
    ownerPhone: row.owner_phone,
    from: row.date_from,
    to: row.date_to,
    days: row.days,
    pricePerDay: row.price_per_day,
    subtotal: row.subtotal,
    commission: row.commission,
    total: row.total,
    notes: row.notes || "",
    status: (row.status || "pending") as Booking["status"],
    createdAt: row.created_at,
  };
}

// ---------- قراءة ----------

export async function fetchHostsFromSupabase(): Promise<Host[] | null> {
  if (!supabase) return null;
  try {
    const { data: hosts, error } = await supabase
      .from("hosts")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !hosts) return null;
    const { data: reviews } = await supabase.from("reviews").select("*");
    const byHost = new Map<string, Review[]>();
    for (const r of (reviews || []) as {
      id: string; host_id: string; author: string; rating: number; text: string | null; created_at: string;
    }[]) {
      const list = byHost.get(r.host_id) || [];
      list.push({ id: r.id, author: r.author, rating: r.rating, text: r.text || "", date: r.created_at.slice(0, 10) });
      byHost.set(r.host_id, list);
    }
    return (hosts as HostRow[]).map((h) => hostRowToHost(h, byHost.get(h.id) || []));
  } catch {
    return null;
  }
}

export async function fetchPetsFromSupabase(): Promise<Pet[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("pets")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return null;
    return (data as PetRow[]).map(petRowToPet);
  } catch {
    return null;
  }
}

export async function fetchHostByIdFromSupabase(id: string): Promise<Host | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from("hosts").select("*").eq("id", id).single();
    if (error || !data) return null;
    const { data: reviews } = await supabase.from("reviews").select("*").eq("host_id", id);
    const list: Review[] = ((reviews || []) as {
      id: string; author: string; rating: number; text: string | null; created_at: string;
    }[]).map((r) => ({ id: r.id, author: r.author, rating: r.rating, text: r.text || "", date: r.created_at.slice(0, 10) }));
    return hostRowToHost(data as HostRow, list);
  } catch {
    return null;
  }
}

export async function fetchPetByIdFromSupabase(id: string): Promise<Pet | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from("pets").select("*").eq("id", id).single();
    if (error || !data) return null;
    return petRowToPet(data as PetRow);
  } catch {
    return null;
  }
}

// ---------- كتابة (تُستخدم مع localStorage كنسخة احتياطية دائماً) ----------

export async function insertHostToSupabase(host: Host): Promise<Host | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("hosts")
      .insert({
        name: host.name,
        phone: host.phone,
        governorate: host.governorate,
        city: host.city,
        area: host.area,
        price_per_day: host.pricePerDay,
        rating: host.rating,
        reviews_count: host.reviewsCount,
        accepts: host.accepts,
        experience_years: host.experienceYears,
        has_other_pets: host.hasOtherPets,
        has_kids: host.hasKids,
        home_type: host.homeType,
        about: host.about,
        photo_url: host.photo,
        home_photo_url: host.homePhoto,
        id_verified: host.idVerified,
        address_verified: host.addressVerified,
        available_from: host.availableFrom,
        available_to: host.availableTo,
        demo: false,
      })
      .select()
      .single();
    if (error || !data) return null;
    return hostRowToHost(data as HostRow, []);
  } catch {
    return null;
  }
}

export async function insertPetToSupabase(pet: Pet): Promise<Pet | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("pets")
      .insert({
        name: pet.name,
        type: pet.type,
        breed: pet.breed,
        age: pet.age,
        gender: pet.gender,
        owner_name: pet.ownerName,
        governorate: pet.governorate,
        city: pet.city,
        date_from: pet.from,
        date_to: pet.to,
        daily_budget: pet.dailyBudget,
        vaccinations: pet.vaccinations,
        food: pet.food,
        habits: pet.habits,
        meds: pet.meds,
        vet_phone: pet.vetPhone,
        about: pet.about,
        photo_url: pet.photo,
        status: "open",
        demo: false,
      })
      .select()
      .single();
    if (error || !data) return null;
    return petRowToPet(data as PetRow);
  } catch {
    return null;
  }
}

export async function insertBookingToSupabase(
  booking: Omit<Booking, "id" | "createdAt">,
): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        host_id: booking.hostId || null,
        pet_name: booking.petName,
        pet_type: booking.petType,
        owner_name: booking.ownerName,
        owner_phone: booking.ownerPhone,
        date_from: booking.from,
        date_to: booking.to,
        days: booking.days,
        price_per_day: booking.pricePerDay,
        subtotal: booking.subtotal,
        commission: booking.commission,
        total: booking.total,
        notes: booking.notes,
        status: booking.status,
      })
      .select("id")
      .single();
    if (error || !data) return null;
    return (data as { id: string }).id;
  } catch {
    return null;
  }
}
