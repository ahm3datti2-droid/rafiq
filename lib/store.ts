// طبقة البيانات — Supabase أولاً عند توفر متغيرات البيئة، والبديل الدائم:
// بيانات أولية + حفظ محلي في المتصفح (localStorage).
// ربط Supabase: شغّل supabase/schema.sql في SQL Editor بمشروع رفيق، ثم ضع
// NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY في Vercel.
// بدون المتغيرات يعمل الموقع كاملاً بالبديل المحلي، ولا يتعطل أبداً.
// مخطط Cloudflare D1 القديم في db/schema.sql (ملغى بقرار أحمد 2026-11-29).
import type { Booking, BookingStatus, Host, Pet } from "./types";
import { SEED_HOSTS, SEED_PETS } from "./data";
import {
  fetchHostByIdFromSupabase,
  fetchHostsFromSupabase,
  fetchPetByIdFromSupabase,
  fetchPetsFromSupabase,
  insertBookingToSupabase,
  insertHostToSupabase,
  insertPetToSupabase,
  isSupabaseConfigured,
} from "./supabase";

const HOSTS_KEY = "rafiq_hosts_v1";
const PETS_KEY = "rafiq_pets_v1";
const BOOKINGS_KEY = "rafiq_bookings_v1";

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

export function getHosts(): Host[] {
  return [...read<Host>(HOSTS_KEY), ...SEED_HOSTS];
}

export function getPets(): Pet[] {
  return [...read<Pet>(PETS_KEY), ...SEED_PETS];
}

export function getBookings(): Booking[] {
  return read<Booking>(BOOKINGS_KEY);
}

export function addHost(host: Host): void {
  write(HOSTS_KEY, [host, ...read<Host>(HOSTS_KEY)]);
}

export function addPet(pet: Pet): void {
  write(PETS_KEY, [pet, ...read<Pet>(PETS_KEY)]);
}

export function addBooking(booking: Booking): void {
  write(BOOKINGS_KEY, [booking, ...read<Booking>(BOOKINGS_KEY)]);
}

export function setBookingStatus(id: string, status: BookingStatus): void {
  const list = read<Booking>(BOOKINGS_KEY).map((b) =>
    b.id === id ? { ...b, status } : b,
  );
  write(BOOKINGS_KEY, list);
}

export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

// ---------- نسخ Supabase مع بديل محلي ----------
// كل دالة تحاول Supabase أولاً، وعند أي فشل (أو غياب المتغيرات) ترجع
// للبيانات المحلية — فالموقع يشتغل قبل الربط وبعده بنفس الواجهة.

export async function getHostsAsync(): Promise<Host[]> {
  if (isSupabaseConfigured) {
    const remote = await fetchHostsFromSupabase();
    if (remote && remote.length > 0) {
      const local = read<Host>(HOSTS_KEY);
      return [...local, ...remote];
    }
  }
  return getHosts();
}

export async function getPetsAsync(): Promise<Pet[]> {
  if (isSupabaseConfigured) {
    const remote = await fetchPetsFromSupabase();
    if (remote && remote.length > 0) {
      const local = read<Pet>(PETS_KEY);
      return [...local, ...remote];
    }
  }
  return getPets();
}

export async function getHostByIdAsync(id: string): Promise<Host | null> {
  if (isSupabaseConfigured) {
    const remote = await fetchHostByIdFromSupabase(id);
    if (remote) return remote;
  }
  return getHosts().find((h) => h.id === id) || null;
}

export async function getPetByIdAsync(id: string): Promise<Pet | null> {
  if (isSupabaseConfigured) {
    const remote = await fetchPetByIdFromSupabase(id);
    if (remote) return remote;
  }
  return getPets().find((p) => p.id === id) || null;
}

// تُحفظ محلياً دائماً (فورياً في الواجهة)، وتُرسل لـ Supabase عند توفره.
// ترجع النسخة التي تُعرض (من Supabase إن نجح، وإلا المحلية).
export async function addHostAsync(host: Host): Promise<Host> {
  addHost(host);
  if (isSupabaseConfigured) {
    const saved = await insertHostToSupabase(host);
    if (saved) return saved;
  }
  return host;
}

export async function addPetAsync(pet: Pet): Promise<Pet> {
  addPet(pet);
  if (isSupabaseConfigured) {
    const saved = await insertPetToSupabase(pet);
    if (saved) return saved;
  }
  return pet;
}

export async function addBookingAsync(booking: Booking): Promise<Booking> {
  addBooking(booking);
  if (isSupabaseConfigured) {
    const remoteId = await insertBookingToSupabase(booking);
    if (remoteId) return { ...booking, id: remoteId };
  }
  return booking;
}
