// طبقة البيانات — Supabase هو مصدر الحقيقة الوحيد.
// لا توجد أي بيانات تجريبية: القوائم فاضية لحد ما يسجّل عملاء حقيقيون.
// عند غياب متغيرات البيئة تظهر القوائم فاضية، والنماذج تعرض رسالة واضحة.
// النسخة المحلية (localStorage) تُستخدم فقط لتسجيلات هذا المتصفح نفسه
// كنسخة احتياطية مؤقتة لطلباته هو، ولا تظهر لأي زائر آخر.
import type { Booking, BookingStatus, Customer, Host, Pet } from "./types";
import {
  fetchBookingsFromSupabase,
  fetchHostByIdFromSupabase,
  fetchHostsFromSupabase,
  fetchPetByIdFromSupabase,
  fetchPetsFromSupabase,
  insertBookingToSupabase,
  insertCustomerToSupabase,
  insertHostToSupabase,
  insertPetToSupabase,
  isSupabaseConfigured,
} from "./supabase";

const HOSTS_KEY = "rafiq_hosts_v2";
const PETS_KEY = "rafiq_pets_v2";
const BOOKINGS_KEY = "rafiq_bookings_v2";
const CUSTOMER_KEY = "rafiq_customer_v1";

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // التخزين ممتلئ أو غير متاح — تجاهل بهدوء
  }
}

export function getLocalCustomer(): Customer | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CUSTOMER_KEY);
    return raw ? (JSON.parse(raw) as Customer) : null;
  } catch {
    return null;
  }
}

export function saveLocalCustomer(c: Customer): void {
  try {
    window.localStorage.setItem(CUSTOMER_KEY, JSON.stringify(c));
  } catch {
    // تجاهل
  }
}

export function getBookings(): Booking[] {
  return read<Booking>(BOOKINGS_KEY);
}

export function addBooking(booking: Booking): void {
  write(BOOKINGS_KEY, [booking, ...read<Booking>(BOOKINGS_KEY)]);
}

export function setBookingStatus(id: string, status: BookingStatus): void {
  const list = read<Booking>(BOOKINGS_KEY).map((b) => (b.id === id ? { ...b, status } : b));
  write(BOOKINGS_KEY, list);
}

export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

// ---------- Supabase مع بديل محلي لطلبات هذا المتصفح فقط ----------

function mergeLocal<T extends { id: string }>(remote: T[], local: T[]): T[] {
  const ids = new Set(remote.map((r) => r.id));
  return [...local.filter((l) => !ids.has(l.id)), ...remote];
}

export async function getHostsAsync(): Promise<Host[]> {
  const local = read<Host>(HOSTS_KEY);
  if (isSupabaseConfigured) {
    const remote = await fetchHostsFromSupabase();
    if (remote !== null) return mergeLocal(remote, local);
  }
  return local;
}

export async function getPetsAsync(): Promise<Pet[]> {
  const local = read<Pet>(PETS_KEY);
  if (isSupabaseConfigured) {
    const remote = await fetchPetsFromSupabase();
    if (remote !== null) return mergeLocal(remote, local);
  }
  return local;
}

export async function getBookingsAsync(): Promise<Booking[]> {
  const local = read<Booking>(BOOKINGS_KEY);
  if (isSupabaseConfigured) {
    const remote = await fetchBookingsFromSupabase();
    if (remote !== null) return mergeLocal(remote, local);
  }
  return local;
}

export async function getHostByIdAsync(id: string): Promise<Host | null> {
  if (isSupabaseConfigured) {
    const remote = await fetchHostByIdFromSupabase(id);
    if (remote) return remote;
  }
  return [...read<Host>(HOSTS_KEY)].find((h) => h.id === id) || null;
}

export async function getPetByIdAsync(id: string): Promise<Pet | null> {
  if (isSupabaseConfigured) {
    const remote = await fetchPetByIdFromSupabase(id);
    if (remote) return remote;
  }
  return [...read<Pet>(PETS_KEY)].find((p) => p.id === id) || null;
}

export async function registerCustomerAsync(
  c: Omit<Customer, "id" | "createdAt" | "idVerified" | "verificationStatus" | "authUserId" | "isAdmin">,
  authUserId: string,
): Promise<Customer | null> {
  const saved = await insertCustomerToSupabase(c, authUserId);
  if (saved) {
    saveLocalCustomer(saved);
    return saved;
  }
  return null;
}

export async function addHostAsync(host: Host): Promise<Host | null> {
  if (isSupabaseConfigured) {
    const saved = await insertHostToSupabase(host);
    if (saved) return saved;
    return null;
  }
  write(HOSTS_KEY, [host, ...read<Host>(HOSTS_KEY)]);
  return host;
}

export async function addPetAsync(pet: Pet): Promise<Pet | null> {
  if (isSupabaseConfigured) {
    const saved = await insertPetToSupabase(pet);
    if (saved) return saved;
    return null;
  }
  write(PETS_KEY, [pet, ...read<Pet>(PETS_KEY)]);
  return pet;
}

export async function addBookingAsync(booking: Booking): Promise<Booking | null> {
  if (isSupabaseConfigured) {
    const remoteId = await insertBookingToSupabase(booking);
    if (remoteId) {
      const saved = { ...booking, id: remoteId };
      addBooking(saved);
      return saved;
    }
    return null;
  }
  addBooking(booking);
  return booking;
}
