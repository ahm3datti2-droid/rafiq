"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCurrentCustomer } from "@/lib/auth";

const ITEMS = [
  { href: "/", label: "الرئيسية", icon: "home" },
  { href: "/hosts", label: "المضيفون", icon: "grid" },
  { href: "/pets", label: "الحيوانات", icon: "paw" },
] as const;

function Icon({ name, className }: { name: string; className?: string }) {
  if (name === "home")
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
        <path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" />
      </svg>
    );
  if (name === "grid")
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className={className} aria-hidden>
        <rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" />
      </svg>
    );
  if (name === "paw")
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
        <path d="M12 13.5c-2.6 0-5.5 1.1-5.5 3.2 0 1.5 1.2 2.3 2.7 2.3 1 0 1.7-.4 2.8-.4s1.8.4 2.8.4c1.5 0 2.7-.8 2.7-2.3 0-2.1-2.9-3.2-5.5-3.2ZM6.5 8.5c1.2 0 2.2-1.3 2.2-2.8S7.7 3 6.5 3 4.3 4.2 4.3 5.7s1 2.8 2.2 2.8Zm11 0c1.2 0 2.2-1.3 2.2-2.8S18.7 3 17.5 3s-2.2 1.2-2.2 2.7 1 2.8 2.2 2.8ZM12 12.2c1.5 0 2.7-1.5 2.7-3.3S13.5 5.5 12 5.5 9.3 7 9.3 8.9s1.2 3.3 2.7 3.3Z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className={className} aria-hidden>
      <circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
    </svg>
  );
}

export default function BottomNav() {
  const pathname = usePathname();
  const { customer } = useCurrentCustomer();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  // «حسابي»: الضيف يروح لصفحة الدخول، والمسجّل يروح لحجوزاته.
  const accountHref = customer ? "/bookings" : "/login";

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-ice-200 bg-white shadow-[0_-4px_24px_rgba(15,42,68,0.10)] lg:hidden" aria-label="التنقل السفلي">
      <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-2 pb-2 pt-1">
        <Link href={ITEMS[0].href} className={`flex flex-col items-center gap-0.5 py-1 text-sm font-semibold ${isActive(ITEMS[0].href) ? "text-blue-600" : "text-muted"}`}>
          <Icon name={ITEMS[0].icon} className="h-6 w-6" />
          {ITEMS[0].label}
        </Link>
        <Link href={ITEMS[1].href} className={`flex flex-col items-center gap-0.5 py-1 text-sm font-semibold ${isActive(ITEMS[1].href) ? "text-blue-600" : "text-muted"}`}>
          <Icon name={ITEMS[1].icon} className="h-6 w-6" />
          {ITEMS[1].label}
        </Link>
        {/* زر البحث الدائري في المنتصف — على طريقة التل الكبير */}
        <Link href="/hosts" aria-label="بحث" className="flex flex-col items-center">
          <span className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg ring-4 ring-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-7 w-7" aria-hidden>
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <span className="mt-0.5 text-sm font-semibold text-ink">بحث</span>
        </Link>
        <Link href={ITEMS[2].href} className={`flex flex-col items-center gap-0.5 py-1 text-sm font-semibold ${isActive(ITEMS[2].href) ? "text-blue-600" : "text-muted"}`}>
          <Icon name={ITEMS[2].icon} className="h-6 w-6" />
          {ITEMS[2].label}
        </Link>
        <Link href={accountHref} className={`flex flex-col items-center gap-0.5 py-1 text-sm font-semibold ${isActive(accountHref) ? "text-blue-600" : "text-muted"}`}>
          <Icon name="user" className="h-6 w-6" />
          حسابي
        </Link>
      </div>
    </nav>
  );
}
