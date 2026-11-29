"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import type { Host, Pet } from "@/lib/types";
import { formatDate, SEED_PETS, typeLabel } from "@/lib/data";
import { getHostsAsync, getPetByIdAsync } from "@/lib/store";

export default function PetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [pet, setPet] = useState<Pet | null>(
    () => SEED_PETS.find((p) => p.id === id) || null,
  );
  const [loaded, setLoaded] = useState(false);
  const [allHosts, setAllHosts] = useState<Host[]>([]);

  useEffect(() => {
    let alive = true;
    getPetByIdAsync(id).then((p) => {
      if (!alive) return;
      setPet(p);
      setLoaded(true);
    });
    getHostsAsync().then((list) => {
      if (alive) setAllHosts(list);
    });
    return () => {
      alive = false;
    };
  }, [id]);

  if (!pet && !loaded) return <p className="py-10 text-center text-slate-500">جارٍ التحميل...</p>;
  if (!pet) {
    return (
      <div className="py-10 text-center">
        <p className="text-lg font-extrabold text-slate-900">الحيوان مش موجود</p>
        <Link href="/pets" className="mt-3 inline-block rounded-full bg-teal-700 px-5 py-2.5 text-sm font-bold text-white">رجوع للحيوانات</Link>
      </div>
    );
  }

  const matchingHosts = allHosts.filter(
    (h) => h.governorate === pet.governorate && h.accepts.includes(pet.type),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pet.photo} alt={pet.name} className="h-72 w-full rounded-3xl object-cover" />
        <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{pet.name}</h1>
              <p className="text-slate-500">
                {typeLabel(pet.type)} {pet.breed} • {pet.age} • {pet.gender} • {pet.governorate} — {pet.city}
              </p>
            </div>
            <span className="rounded-full bg-teal-50 px-3 py-1.5 font-extrabold text-teal-800 ring-1 ring-teal-200">
              {pet.dailyBudget} ج.م / اليوم
            </span>
          </div>
          {pet.demo && (
            <span className="mt-3 inline-block rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">مثال تجريبي</span>
          )}
          <p className="mt-4 leading-relaxed text-slate-700">{pet.about}</p>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <p><b>صاحب الحيوان:</b> {pet.ownerName}</p>
            <p><b>الفترة:</b> من {formatDate(pet.from)} إلى {formatDate(pet.to)}</p>
            <p><b>التطعيمات:</b> {pet.vaccinations}</p>
            <p><b>الأكل:</b> {pet.food}</p>
            <p><b>العادات:</b> {pet.habits}</p>
            <p><b>الأدوية:</b> {pet.meds}</p>
            <p><b>الدكتور البيطري:</b> <span dir="ltr">{pet.vetPhone}</span></p>
          </div>
        </div>
      </div>

      <div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-extrabold text-slate-900">أنا مضيف — عايز أستضيف {pet.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            لو انت مضيف موثّق في {pet.governorate} وبتقبل {typeLabel(pet.type) === "قطة" ? "القطط" : "الكلاب"}، ابعت طلب استضافة من صفحة المضيف أو سجّل كمضيف جديد.
          </p>
          <Link href="/become-host" className="mt-4 block rounded-full bg-amber-500 px-5 py-3 text-center text-sm font-extrabold text-white hover:bg-amber-600">
            سجّل كمضيف
          </Link>
          <Link href={`/hosts?gov=${encodeURIComponent(pet.governorate)}&type=${pet.type}`} className="mt-2 block rounded-full bg-teal-700 px-5 py-3 text-center text-sm font-extrabold text-white hover:bg-teal-800">
            شوف مضيفين في {pet.governorate}
          </Link>
        </div>
        {matchingHosts.length > 0 && (
          <div className="mt-4 rounded-2xl bg-teal-50 p-4 ring-1 ring-teal-100">
            <p className="font-extrabold text-teal-900">مضيفون مناسبون في نفس المحافظة</p>
            <ul className="mt-2 space-y-2 text-sm">
              {matchingHosts.slice(0, 3).map((h) => (
                <li key={h.id}>
                  <Link href={`/hosts/${h.id}`} className="font-bold text-teal-800 hover:underline">
                    {h.name} — {h.city} • {h.pricePerDay} ج.م/اليوم ★ {h.rating.toFixed(1)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
