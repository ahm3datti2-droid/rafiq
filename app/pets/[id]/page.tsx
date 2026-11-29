"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import type { Pet } from "@/lib/types";
import { formatDate, typeLabel } from "@/lib/data";
import { getPetByIdAsync } from "@/lib/store";
import { photoForPet } from "@/lib/photos";

export default function PetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [pet, setPet] = useState<Pet | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    getPetByIdAsync(id).then((p) => {
      if (alive) {
        setPet(p);
        setLoaded(true);
      }
    });
    return () => {
      alive = false;
    };
  }, [id]);

  if (!loaded) return <p className="py-10 text-center text-muted">جارٍ تحميل ملف الحيوان...</p>;
  if (!pet) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-cream-200">
        <p className="text-lg font-extrabold text-ink">الحيوان غير موجود</p>
        <p className="mt-1 text-base text-muted">ممكن يكون اتحذف أو الرابط غلط.</p>
        <Link href="/pets" className="mt-4 inline-block rounded-full bg-coral-500 px-5 py-2.5 text-base font-bold text-white">تصفّح الحيوانات</Link>
      </div>
    );
  }

  const rows: [string, string][] = [
    ["النوع", `${typeLabel(pet.type)} — ${pet.breed}`],
    ["العمر", pet.age],
    ["الجنس", pet.gender],
    ["التطعيمات", pet.vaccinations],
    ["الأكل", pet.food],
    ["العادات", pet.habits],
    ["الأدوية", pet.meds],
    ["الدكتور البيطري", pet.vetPhone],
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoForPet(pet.type, pet.id, pet.photo)} alt={pet.name} className="h-80 w-full rounded-[2rem] object-cover shadow" />
        <div className="mt-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-cream-200">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-black text-ink">{pet.name}</h1>
              <p className="mt-1 text-base text-muted">{pet.governorate} — {pet.city} • صاحب الحيوان: {pet.ownerName}</p>
            </div>
            <span className="rounded-full bg-coral-50 px-3 py-1.5 font-display text-lg font-black text-coral-700 ring-1 ring-coral-100">
              {pet.dailyBudget} ج.م / اليوم
            </span>
          </div>
          <p className="mt-4 leading-relaxed text-ink/90">{pet.about}</p>
          <dl className="mt-5 space-y-3">
            {rows.map(([k, v]) => (
              <div key={k} className="flex gap-3 border-b border-cream-100 pb-3 text-base last:border-0">
                <dt className="w-28 shrink-0 font-extrabold text-muted">{k}</dt>
                <dd className="font-bold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div>
        <div className="rounded-3xl bg-coral-600 p-6 text-white shadow-xl">
          <h2 className="font-display text-xl font-black text-white!">عايز تستضيف {pet.name}؟</h2>
          <p className="mt-2 text-base leading-relaxed text-white">
            الفترة: من {formatDate(pet.from)} إلى {formatDate(pet.to)}.
            سجّل كمضيف الأول، وبعدها تواصل مع صاحب الحيوان واعمل زيارة تعارف قبل الاستلام.
          </p>
          <Link href="/become-host" className="mt-4 block rounded-full bg-coral-500 px-5 py-3 text-center text-base font-extrabold text-white hover:bg-coral-600">
            ابقى مضيف واستضيفه
          </Link>
          <Link href="/hosts" className="mt-2 block rounded-full border border-white/40 px-5 py-3 text-center text-base font-extrabold text-white hover:bg-white/10">
            شوف مضيفين تانيين
          </Link>
        </div>
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-cream-200">
          <h3 className="font-display font-black text-ink">قبل ما تستضيف</h3>
          <ul className="mt-2 list-disc space-y-1.5 pr-5 text-base leading-relaxed text-muted">
            <li>اتأكد إن التطعيمات سارية واطلب صورة دفتر التطعيمات.</li>
            <li>اعمل زيارة تعارف قصيرة قبل الاستلام.</li>
            <li>اتفق على الأكل والأدوية ومواعيد التحديث اليومي في العقد.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
