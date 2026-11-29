// طبقة البيانات — النسخة الحالية: بيانات أولية + حفظ محلي في المتصفح (localStorage).
// مخطط Cloudflare D1 جاهز في db/schema.sql، والتوصيل بـ D1 يتم بعد تجديد توكن
// Cloudflare المنتهي (2026-11-26) — انظر README.md.
import type { Booking, BookingStatus, Host, Pet } from "./types";
import { SEED_HOSTS, SEED_PETS } from "./data";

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
