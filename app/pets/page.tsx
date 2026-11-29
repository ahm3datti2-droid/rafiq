"use client";

import { useEffect, useMemo, useState } from "react";
import PetCard from "@/components/PetCard";
import type { Pet, PetType } from "@/lib/types";
import { GOVERNORATES, SEED_PETS } from "@/lib/data";
import { getPetsAsync } from "@/lib/store";

export default function PetsPage() {
  const [pets, setPets] = useState<Pet[]>(SEED_PETS);
  const [gov, setGov] = useState("");
  const [type, setType] = useState<"" | PetType>("");
  const [maxBudget, setMaxBudget] = useState("");

  useEffect(() => {
    let alive = true;
    getPetsAsync().then((list) => {
      if (alive) setPets(list);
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
      <h1 className="text-2xl font-extrabold text-slate-900">حيوانات محتاجة استضافة</h1>
      <p className="mt-1 text-sm text-slate-600">
        أصحابها مسافرين أو مشغولين فترة محددة، ومحتاجين بيت آمن يهتم بيهم لحد ما يرجعوا.
      </p>

      <div className="mt-5 grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-3">
        <label className="block">
          <span className="text-xs font-bold text-slate-500">المحافظة</span>
          <select value={gov} onChange={(e) => setGov(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white">
            <option value="">كل المحافظات</option>
            {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-500">نوع الحيوان</span>
          <select value={type} onChange={(e) => setType(e.target.value as "" | PetType)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white">
            <option value="">قطط وكلاب</option>
            <option value="cat">قطط</option>
            <option value="dog">كلاب</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-500">أقصى ميزانية في اليوم (ج.م)</span>
          <input type="number" min={0} value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)} placeholder="مثال: 150" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
        </label>
      </div>

      <p className="mt-4 text-sm font-bold text-slate-600">{filtered.length} حيوان محتاج استضافة</p>
      {filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-6 text-center text-slate-600 ring-1 ring-slate-200">
          مفيش حيوانات مطابقة للفلترة دي حالياً — جرّب توسّع البحث.
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => <PetCard key={p.id} pet={p} />)}
        </div>
      )}
    </div>
  );
}
