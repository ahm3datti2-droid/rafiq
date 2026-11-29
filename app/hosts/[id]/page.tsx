"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import BookingForm from "@/components/BookingForm";
import { VerifiedBadge } from "@/components/HostCard";
import type { Host } from "@/lib/types";
import { formatDate, SEED_HOSTS, typeLabel } from "@/lib/data";
import { getHostByIdAsync } from "@/lib/store";

export default function HostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [host, setHost] = useState<Host | null>(
    () => SEED_HOSTS.find((h) => h.id === id) || null,
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    getHostByIdAsync(id).then((h) => {
      if (!alive) return;
      setHost(h);
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [id]);

  if (!host && !loaded) return <p className="py-10 text-center text-slate-500">جارٍ التحميل...</p>;
  if (!host) {
    return (
      <div className="py-10 text-center">
        <p className="text-lg font-extrabold text-slate-900">المضيف مش موجود</p>
        <Link href="/hosts" className="mt-3 inline-block rounded-full bg-teal-700 px-5 py-2.5 text-sm font-bold text-white">رجوع للمضيفين</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={host.homePhoto} alt={`بيت ${host.name}`} className="h-72 w-full rounded-3xl object-cover" />
        <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{host.name}</h1>
              <p className="text-slate-500">{host.governorate} — {host.city}، {host.area}</p>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1.5 font-extrabold text-amber-700 ring-1 ring-amber-200">
              ★ {host.rating.toFixed(1)} ({host.reviewsCount} تقييم)
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {host.idVerified && <VerifiedBadge label="بطاقة موثّقة" />}
            {host.addressVerified && <VerifiedBadge label="عنوان موثّق" />}
            {!host.addressVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200">العنوان قيد التوثيق</span>
            )}
            {host.demo && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">مثال تجريبي</span>}
          </div>
          <p className="mt-4 leading-relaxed text-slate-700">{host.about}</p>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <p><b>نوع السكن:</b> {host.homeType}</p>
            <p><b>الخبرة:</b> {host.experienceYears} سنوات</p>
            <p><b>يقبل:</b> {host.accepts.map((t) => (t === "cat" ? "قطط" : "كلاب")).join(" و ")}</p>
            <p><b>حيوانات تانية في البيت:</b> {host.hasOtherPets ? "أيوه" : "لأ"}</p>
            <p><b>أطفال في البيت:</b> {host.hasKids ? "أيوه" : "لأ"}</p>
            <p><b>السعر:</b> {host.pricePerDay} ج.م / اليوم</p>
            <p><b>متاح من:</b> {formatDate(host.availableFrom)} إلى {formatDate(host.availableTo)}</p>
            <p><b>الموبايل:</b> <span dir="ltr">{host.phone}</span></p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-extrabold text-slate-900">تقييمات المضيف</h2>
          {host.reviews.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">لسه مفيش تقييمات.</p>
          ) : (
            <div className="mt-3 space-y-3">
              {host.reviews.map((r) => (
                <div key={r.id} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
                  <p className="text-sm font-extrabold text-slate-900">{r.author} <span className="text-amber-600">{"★".repeat(r.rating)}</span></p>
                  <p className="mt-1 text-sm text-slate-600">{r.text}</p>
                  <p className="mt-1 text-xs text-slate-400">{r.date}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <BookingForm host={host} />
        <div className="mt-4 rounded-2xl bg-teal-50 p-4 text-sm leading-relaxed text-teal-900 ring-1 ring-teal-100">
          <p className="font-extrabold">ضمانات رفيق مع هذا الحجز</p>
          <ul className="mt-2 list-disc space-y-1 pr-4">
            <li>عقد استضافة قبل الاستلام</li>
            <li>الدفع يُحجز لحد نهاية الاستضافة</li>
            <li>تحديث يومي بالصور والفيديو</li>
            <li>طوارئ بيطري متاحة</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
