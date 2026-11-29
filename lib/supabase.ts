// عميل Supabase — يقرأ الإعداد من متغيرات البيئة فقط، ولا يوجد أي مفتاح
// مكتوب في الكود. عند غياب المتغيرات يرجع null، والقوائم تظهر فاضية
// (لا توجد بيانات تجريبية في أي مكان).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Booking, Customer, Host, Pet, PetType, Review, UserType, VerificationStatus } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null;

// ---------- تحويل صفوف Supabase (snake_case) إلى أنواع الواجهة ----------

type CustomerRow = {
  id: string;
  auth_user_id: string | null;
  is_admin: boolean;
  full_name: string;
  phone: string;
  email: string | null;
  user_type: string;
  governorate: string;
  city: string | null;
  address: string | null;
  id_last4: string | null;
  id_verified: boolean;
  verification_status: string | null;
  created_at: string;
};

export function customerRowToCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    authUserId: row.auth_user_id || undefined,
    isAdmin: Boolean(row.is_admin),
    fullName: row.full_name,
    phone: row.phone,
    email: row.email || "",
    userType: (row.user_type === "host" ? "host" : row.user_type === "both" ? "both" : "owner") as UserType,
    governorate: row.governorate,
    city: row.city || "",
    address: row.address || "",
    idLast4: row.id_last4 || "",
    idVerified: Boolean(row.id_verified),
    verificationStatus: (row.verification_status || "pending") as VerificationStatus,
    createdAt: row.created_at,
  };
}

type HostRow = {
  id: string;
  customer_id: string | null;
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
  status: string | null;
  available_from: string;
  available_to: string;
};

type PetRow = {
  id: string;
  customer_id: string | null;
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
  status: string | null;
};

type BookingRow = {
  id: string;
  customer_id: string | null;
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
    customerId: row.customer_id || undefined,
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
    status: (row.status === "approved" ? "approved" : row.status === "rejected" ? "rejected" : "pending") as Host["status"],
    availableFrom: row.available_from,
    availableTo: row.available_to,
    reviews,
  };
}

export function petRowToPet(row: PetRow): Pet {
  return {
    id: row.id,
    customerId: row.customer_id || undefined,
    name: row.name,
    type: (row.type === "dog" ? "dog" : "cat") as PetType,
    breed: row.breed || "بلدي",
    age: row.age || "—",
    gender: row.gender || "أنثى",
    ownerName: row.owner_name,
    ownerPhone: row.owner_phone || "",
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
    status: (row.status === "open" || row.status === "pending" || row.status === "approved" || row.status === "rejected" || row.status === "closed"
      ? row.status
      : "open") as Pet["status"],
  };
}

export function bookingRowToBooking(row: BookingRow, hostName: string): Booking {
  return {
    id: row.id,
    customerId: row.customer_id || undefined,
    hostId: row.host_id || "",
    hostName,
    petId: row.pet_id || undefined,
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

// آخر خطأ إدخال/قراءة من Supabase (الكود فقط، لعرضه في رسالة الخطأ
// عند فشل الحفظ — بدونها يبقى سبب الفشل مجهولاً).
let lastSupabaseError = "";
export function getLastSupabaseError(): string {
  return lastSupabaseError;
}

export async function fetchCustomersFromSupabase(): Promise<Customer[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from("customers").select("*").order("created_at", { ascending: false });
    if (error || !data) return null;
    return (data as CustomerRow[]).map(customerRowToCustomer);
  } catch {
    return null;
  }
}

export async function findCustomerByAuthId(authUserId: string): Promise<Customer | null> {
  return fetchCustomerByAuthId(authUserId);
}

// طلبات جارية لجلب صف عميل — تُدمج حتى لا تتكرر عند تحميل الصفحة.
const customerFetchInFlight = new Map<string, Promise<Customer | null>>();

export async function fetchCustomerByAuthId(authUserId: string): Promise<Customer | null> {
  const client = supabase;
  if (!client) return null;
  // طلب واحد مشترك لكل النداءات المتزامنة: الهيدر والفوتر والقائمة
  // والصفحة كلها تنادي هذا الهوك معاً، فبدون الدمج يصل 4 طلبات مكررة
  // لنفس الصف عند كل تحميل — من أسباب البطء الملحوظ.
  const pending = customerFetchInFlight.get(authUserId);
  if (pending) return pending;
  const p = (async (): Promise<Customer | null> => {
    try {
      const { data, error } = await client.from("customers").select("*").eq("auth_user_id", authUserId).maybeSingle();
      if (error || !data) return null;
      return customerRowToCustomer(data as CustomerRow);
    } catch {
      return null;
    } finally {
      customerFetchInFlight.delete(authUserId);
    }
  })();
  customerFetchInFlight.set(authUserId, p);
  return p;
}

export async function insertCustomerToSupabase(
  c: Omit<Customer, "id" | "createdAt" | "idVerified" | "verificationStatus" | "authUserId" | "isAdmin">,
  authUserId: string,
): Promise<Customer | null> {
  if (!supabase) return null;
  // إن كان له صف مربوط بحسابه أصلاً (إعادة تسجيل)، أرجعه بدل إنشاء مكرر.
  const existing = await fetchCustomerByAuthId(authUserId);
  if (existing) return existing;
  try {
    const { data, error } = await supabase
      .from("customers")
      .insert({
        auth_user_id: authUserId,
        full_name: c.fullName,
        phone: c.phone.trim(),
        email: c.email || null,
        user_type: c.userType,
        governorate: c.governorate,
        city: c.city || null,
        address: c.address || null,
        id_last4: c.idLast4 || null,
        id_verified: false,
        verification_status: "pending",
      })
      .select()
      .single();
    if (error || !data) {
      if (error) {
        lastSupabaseError = `${error.code || ""}: ${error.message}`.trim();
        console.error("[supabase] insert customers failed:", error.message, "code:", error.code, error.details ?? "");
      }
      return null;
    }
    return customerRowToCustomer(data as CustomerRow);
  } catch (e) {
    console.error("[supabase] insert customers threw:", e);
    return null;
  }
}

// ---------- قراءة ----------

export async function fetchHostsFromSupabase(): Promise<Host[] | null> {
  if (!supabase) return null;
  try {
    const { data: hosts, error } = await supabase.from("hosts").select("*").order("created_at", { ascending: false });
    if (error || !hosts) return null;
    const { data: reviews } = await supabase.from("reviews").select("*");
    const byHost = new Map<string, Review[]>();
    for (const r of (reviews || []) as { id: string; host_id: string; author: string; rating: number; text: string | null; created_at: string }[]) {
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
    const { data, error } = await supabase.from("pets").select("*").order("created_at", { ascending: false });
    if (error || !data) return null;
    return (data as PetRow[]).map(petRowToPet);
  } catch {
    return null;
  }
}

export async function fetchBookingsFromSupabase(): Promise<Booking[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from("bookings").select("*").order("created_at", { ascending: false });
    if (error || !data) return null;
    const hosts = await fetchHostsFromSupabase();
    const names = new Map((hosts || []).map((h) => [h.id, h.name]));
    return (data as BookingRow[]).map((b) => bookingRowToBooking(b, names.get(b.host_id || "") || ""));
  } catch {
    return null;
  }
}

// حجوزات عميل واحد فقط — تُستخدم في صفحة «حجوزاتي» بعد الدخول.
// سياسات RLS تفرض نفس القيد على الخادم، فلا يرى المستخدم حجوزات غيره
// حتى لو نادى الـ API مباشرة.
export async function fetchMyBookingsFromSupabase(customerId: string): Promise<Booking[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });
    if (error || !data) return null;
    const names = await fetchHostNamesFromSupabase();
    return (data as BookingRow[]).map((b) => bookingRowToBooking(b, names.get(b.host_id || "") || ""));
  } catch {
    return null;
  }
}

// أسماء المضيفين فقط (id + name) — أخف بكثير من جلب كل المضيفين
// وتقييماتهم، وتكفي لعرض اسم المضيف في قوائم الحجوزات.
export async function fetchHostNamesFromSupabase(): Promise<Map<string, string>> {
  const names = new Map<string, string>();
  if (!supabase) return names;
  try {
    const { data, error } = await supabase.from("hosts").select("id,name");
    if (error || !data) return names;
    for (const h of data as { id: string; name: string }[]) names.set(h.id, h.name);
  } catch {
    // تجاهل — الأسماء تظهر فارغة بدل فشل القائمة كلها
  }
  return names;
}

// حجوزات جاية على مضيفين يملكهم هذا العميل (كدوره كمضيف، لا كصاحب
// حيوان). سياسة RLS تسمح للمضيف برؤية هذه الحجوزات وتأكيدها.
export async function fetchBookingsForHostFromSupabase(customerId: string): Promise<Booking[] | null> {
  if (!supabase) return null;
  try {
    const { data: hosts, error: hErr } = await supabase.from("hosts").select("id,name").eq("customer_id", customerId);
    if (hErr || !hosts || hosts.length === 0) return [];
    const ids = (hosts as { id: string }[]).map((h) => h.id);
    const names = new Map((hosts as { id: string; name: string }[]).map((h) => [h.id, h.name]));
    const { data, error } = await supabase.from("bookings").select("*").in("host_id", ids).order("created_at", { ascending: false });
    if (error || !data) return null;
    return (data as BookingRow[]).map((b) => bookingRowToBooking(b, names.get(b.host_id || "") || ""));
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
    const list: Review[] = ((reviews || []) as { id: string; author: string; rating: number; text: string | null; created_at: string }[]).map((r) => ({
      id: r.id, author: r.author, rating: r.rating, text: r.text || "", date: r.created_at.slice(0, 10),
    }));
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

export async function fetchReviewsFromSupabase(): Promise<(Review & { hostId: string })[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
    if (error || !data) return null;
    return (data as { id: string; host_id: string; author: string; rating: number; text: string | null; created_at: string }[]).map((r) => ({
      id: r.id, hostId: r.host_id, author: r.author, rating: r.rating, text: r.text || "", date: r.created_at.slice(0, 10),
    }));
  } catch {
    return null;
  }
}

// ---------- كتابة ----------

export async function insertHostToSupabase(host: Host): Promise<Host | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("hosts")
      .insert({
        customer_id: host.customerId || null,
        name: host.name,
        phone: host.phone,
        governorate: host.governorate,
        city: host.city,
        area: host.area,
        price_per_day: host.pricePerDay,
        rating: 5,
        reviews_count: 0,
        accepts: host.accepts,
        experience_years: host.experienceYears,
        has_other_pets: host.hasOtherPets,
        has_kids: host.hasKids,
        home_type: host.homeType,
        about: host.about,
        photo_url: host.photo || null,
        home_photo_url: host.homePhoto || null,
        id_verified: false,
        address_verified: false,
        status: "pending",
        available_from: host.availableFrom,
        available_to: host.availableTo,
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
        customer_id: pet.customerId || null,
        name: pet.name,
        type: pet.type,
        breed: pet.breed,
        age: pet.age,
        gender: pet.gender,
        owner_name: pet.ownerName,
        owner_phone: pet.ownerPhone || null,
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
        photo_url: pet.photo || null,
        status: "pending",
      })
      .select()
      .single();
    if (error || !data) return null;
    return petRowToPet(data as PetRow);
  } catch {
    return null;
  }
}

export async function insertBookingToSupabase(booking: Omit<Booking, "id" | "createdAt">): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("bookings")
      .insert({
        customer_id: booking.customerId || null,
        host_id: booking.hostId || null,
        pet_id: booking.petId || null,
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

// ---------- إدارة (لوحة الأدمن — Supabase مباشرة) ----------

// رفع صورة إلى باكت pet-photos العام، ويرجع رابطها العام.
// يحتاج باكت pet-photos وسياسات التخزين من supabase/auth-migration.sql.
export async function uploadPetPhoto(file: File, folder: "pets" | "hosts"): Promise<string | null> {
  if (!supabase) return null;
  try {
    const rawExt = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const ext = ["jpg", "jpeg", "png", "webp", "gif"].includes(rawExt) ? rawExt : "jpg";
    const path = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("pet-photos").upload(path, file, { cacheControl: "3600", upsert: false });
    if (error) {
      console.error("[supabase] upload pet-photos failed:", error.message);
      return null;
    }
    const { data } = supabase.storage.from("pet-photos").getPublicUrl(path);
    return data.publicUrl;
  } catch (e) {
    console.error("[supabase] upload pet-photos threw:", e);
    return null;
  }
}

export async function deleteRecordFromSupabase(table: string, id: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from(table).delete().eq("id", id);
    return !error;
  } catch {
    return false;
  }
}

export async function updateRecordInSupabase(table: string, id: string, patch: Record<string, unknown>): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from(table).update(patch).eq("id", id);
    return !error;
  } catch {
    return false;
  }
}
