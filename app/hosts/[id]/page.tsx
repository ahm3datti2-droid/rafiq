"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import BookingForm from "@/components/BookingForm";
import { VerifiedBadge } from "@/components/HostCard";
import type { Host } from "@/lib/types";
import { getHostByIdAsync } from "@/lib/store";
import { photoForHome } from "@/lib/photos";
import { PHOTOS } from "@/lib/photos";

export default function HostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [host, setHost] = useState<Host | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    getHostByIdAsync(id).then((h) => {
      if (alive) {
        setHost(h);
        setLoaded(true);
      }
    });
    return () => {
      alive = false;
    };
  }, [id]);

  if (!loaded) return <p className="py-10 text-center text-muted">جارٍ تحميل ملف المضيف...</p>;
  if (!host) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-cream-200">
        <p className="text-lg font-extrabold text-ink">المضيف غير موجود</p>
        <p className="mt-1 text-base text-muted">ممكن يكون اتحذف أو الرابط غلط.</p>
        <Link href="/hosts" className="mt-4 inline-block rounded-full bg-coral-500 px-5 py-2.5 text-base font-bold text-white">تصفّح المضيفين</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoForHome(host.id, host.homePhoto)} alt={`بيت ${host.name}`} className="h-72 w-full rounded-[2rem] object-cover shadow" />
        <div className="mt-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-cream-200">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-black text-ink">{host.name}</h1>
              <p className="mt-1 text-base text-muted">{host.governorate} — {host.city}، {host.area} • {host.homeType}</p>
            </div>
            <span className="rounded-full bg-cream-100 px-3 py-1.5 font-display text-lg font-black text-coral-600 ring-1 ring-cream-200">
              ★ {host.rating.toFixed(1)} ({host.reviewsCount} تقييم)
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {host.idVerified && <VerifiedBadge label="بطاقة موثّقة" />}
            {host.addressVerified ? <VerifiedBadge label="عنوان موثّق" /> : <span className="rounded-full bg-sunny-100 px-2 py-0.5 text-xs font-bold text-sunny-700 ring-1 ring-sunny-200">العنوان قيد التوثيق</span>}
            {host.accepts.map((t) => (
              <span key={t} className="rounded-full bg-coral-50 px-2.5 py-1 text-xs font-bold text-coral-700 ring-1 ring-coral-100">يقبل: {t === "cat" ? "قطط" : "كلاب"}</span>
            ))}
          </div>
          <p className="mt-4 leading-relaxed text-ink/90">{host.about}</p>
          <dl className="mt-5 grid grid-cols-2 gap-3 text-base sm:grid-cols-4">
            <div className="rounded-2xl bg-cream-50 p-3"><dt className="text-sm font-bold text-muted">السعر / اليوم</dt><dd className="font-extrabold text-ink">{host.pricePerDay} ج.م</dd></div>
            <div className="rounded-2xl bg-cream-50 p-3"><dt className="text-sm font-bold text-muted">الخبرة</dt><dd className="font-extrabold text-ink">{host.experienceYears} سنوات</dd></div>
            <div className="rounded-2xl bg-cream-50 p-3"><dt className="text-sm font-bold text-muted">حيوانات أخرى</dt><dd className="font-extrabold text-ink">{host.hasOtherPets ? "يوجد" : "لا يوجد"}</dd></div>
            <div className="rounded-2xl bg-cream-50 p-3"><dt className="text-sm font-bold text-muted">أطفال في البيت</dt><dd className="font-extrabold text-ink">{host.hasKids ? "يوجد" : "لا يوجد"}</dd></div>
          </dl>
        </div>

        <div className="mt-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-cream-200">
          <h2 className="font-display text-xl font-black text-ink">تقييمات المضيف</h2>
          {host.reviews.length === 0 ? (
            <p className="mt-3 text-base text-muted">لسه مفيش تقييمات لهذا المضيف — التقييمات بتظهر بعد أول استضافة مكتملة.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {host.reviews.map((r) => (
                <li key={r.id} className="rounded-2xl bg-cream-50 p-4">
                  <p className="text-base font-extrabold text-ink">{r.author} <span className="text-coral-600">★ {r.rating}</span></p>
                  <p className="mt-1 text-base text-muted">{r.text}</p>
                  <p className="mt-1 text-sm text-muted">{r.date}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div>
        <BookingForm host={host} />
        <div className="mt-4 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-cream-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.dogPark} alt="كلب يلعب مع مضيفه" className="h-40 w-full object-cover" loading="lazy" />
          <p className="p-4 text-base leading-relaxed text-muted">
            كل حجز محمي: عقد استضافة، دفع آمن يُحجز لحد نهاية الاستضافة، وتحديث يومي بالصور والفيديو.
          </p>
        </div>
      </div>
    </div>
  );
}
