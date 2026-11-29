"use client";

import { useEffect, useMemo, useState } from "react";
import PetCard from "@/components/PetCard";
import EmptyState from "@/components/EmptyState";
import type { Pet, PetType } from "@/lib/types";
import { GOVERNORATES } from "@/lib/data";
import { getPetsAsync } from "@/lib/store";
import { PHOTOS } from "@/lib/photos";

const inputCls = "mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink";

export default function PetsPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [gov, setGov] = useState("");
  const [type, setType] = useState<"" | PetType>("");
  const [maxBudget, setMaxBudget] = useState("");

  useEffect(() => {
    let alive = true;
    getPetsAsync().then((list) => {
      if (alive) {
        setPets(list);
        setLoaded(true);
      }
    });
    const q = new URLSearchParams(window.location.search);
    if (q.get("gov")) setGov(q.get("gov") || "");
    if (q.get("type") === "cat" || q.get("type") === "dog") setType(q.get("type") as PetType);
  }, []);

  const filtered = useMemo(() => {
    return pets.filter((p) => {
      if (gov && p.governorate !== gov) return false;
      if (type && p.type !== type) return false;
      if (maxBudget && p.dailyBudget > Number(maxBudget)) return false;
      return true;
    });
  }, [pets, gov, type, maxBudget]);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-ink">حيوانات محتاجة استضافة</h1>
      <p className="mt-1 text-base text-muted">
        أصحابها مسافرين أو مشغولين فترة محددة، ومحتاجين بيت آمن يهتم بيهم لحد ما يرجعوا.
      </p>

      <div className="mt-5 grid gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ice-200 sm:grid-cols-3">
        <label className="block">
          <span className="text-sm font-bold text-muted">المحافظة</span>
          <select value={gov} onChange={(e) => setGov(e.target.value)} className={inputCls}>
            <option value="">كل المحافظات</option>
            {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-muted">نوع الحيوان</span>
          <select value={type} onChange={(e) => setType(e.target.value as "" | PetType)} className={inputCls}>
            <option value="">قطط وكلاب</option>
            <option value="cat">قطط</option>
            <option value="dog">كلاب</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-muted">أقصى ميزانية في اليوم (ج.م)</span>
          <input type="number" min={0} value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)} placeholder="مثال: 150" className={inputCls} />
        </label>
      </div>

      <p className="mt-4 text-base font-bold text-muted">{loaded ? `${filtered.length} حيوان محتاج استضافة` : "جارٍ التحميل..."}</p>
      {loaded && filtered.length === 0 && (
        <div className="mt-4">
          <EmptyState
            title="لسه مفيش حيوانات محتاجة استضافة"
            text="لسه مفيش أصحاب حيوانات عرضوا حيواناتهم للاستضافة. لو مسافر أو مشغول، اعرض حيوانك الأول."
            ctaLabel="اعرض حيوانك"
            ctaHref="/new-pet"
            image={PHOTOS.heroCat}
            imagePosition="object-[50%_25%]"
          />
        </div>
      )}
      {filtered.length > 0 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => <PetCard key={p.id} pet={p} />)}
        </div>
      )}
    </div>
  );
}
