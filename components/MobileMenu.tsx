"use client";

import { useState } from "react";
import Link from "next/link";

export default function MobileMenu({
  nav,
}: {
  nav: { href: string; label: string; login?: boolean }[];
}) {
  const [open, setOpen] = useState(false);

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
        </nav>
      )}
    </div>
  );
}
