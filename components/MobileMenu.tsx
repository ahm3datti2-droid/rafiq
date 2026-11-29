// قائمة الموبايل — تُظهر حالة الدخول: الضيف يرى «تسجيل الدخول»،
// والمسجّل يرى اسمه وزر «تسجيل الخروج»، وتتقفل تلقائياً عند الضغط على أي رابط.
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOutAccount, useCurrentCustomer } from "@/lib/auth";

export default function MobileMenu({
  nav,
}: {
  nav: { href: string; label: string; login?: boolean }[];
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { customer } = useCurrentCustomer();

  async function logout() {
    setOpen(false);
    await signOutAccount();
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="القائمة"
        aria-expanded={open}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-ice-100 text-ink hover:bg-ice-200"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-5 w-5" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open && (
        <nav className="absolute left-0 top-12 w-64 rounded-3xl bg-white p-2 shadow-xl ring-1 ring-ice-200">
          {customer && (
            <p className="border-b border-ice-100 px-4 py-3 text-base font-bold text-ink">
              أهلاً، {customer.fullName.split(" ")[0] || customer.fullName}
            </p>
          )}
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={
                item.login
                  ? "mt-1 block rounded-2xl bg-blue-600 px-4 py-3 text-center text-base font-semibold text-white hover:bg-blue-700"
                  : "block rounded-2xl px-4 py-3 text-base font-semibold text-ink hover:bg-ice-100"
              }
            >
              {item.label}
            </Link>
          ))}
          {customer ? (
            <button
              onClick={logout}
              className="mt-1 block w-full rounded-2xl bg-red-50 px-4 py-3 text-center text-base font-semibold text-red-700 hover:bg-red-100"
            >
              تسجيل الخروج
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-1 block rounded-2xl bg-blue-600 px-4 py-3 text-center text-base font-semibold text-white hover:bg-blue-700"
            >
              تسجيل الدخول
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
