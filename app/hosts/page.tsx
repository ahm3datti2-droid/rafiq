"use client";

import { useEffect, useMemo, useState } from "react";
import HostCard from "@/components/HostCard";
import type { Host, PetType } from "@/lib/types";
import { GOVERNORATES, SEED_HOSTS } from "@/lib/data";
import { getHostsAsync } from "@/lib/store";

export default function HostsPage() {
  const [hosts, setHosts] = useState<Host[]>(SEED_HOSTS);
  const [gov, setGov] = useState("");
  const [type, setType] = useState<"" | PetType>("");
  const [maxPrice, setMaxPrice] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    let alive = true;
    getHostsAsync().then((list) => {
      if (alive) setHosts(list);
    });
    const q = new URLSearchParams(window.location.search);
    if (q.get("gov")) setGov(q.get("gov") || "");
    if (q.get("type") === "cat" || q.get("type") === "dog") setType(q.get("type") as PetType);
  }, []);

  const filtered = useMemo(() => {
    return hosts.filter((h) => {
      if (gov && h.governorate !== gov) return false;
      if (type && !h.accepts.includes(type)) return false;
      if (maxPrice && h.pricePerDay > Number(maxPrice)) return false;
      if (verifiedOnly && !(h.idVerified && h.addressVerified)) return false;
      return true;
    });
  }, [hosts, gov, type, maxPrice, verifiedOnly]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-900">المضيفون الموثّقون</h1>
      <p className="mt-1 text-sm text-slate-600">
        مضيفون في كل محافظات مصر، موثّقين بالبطاقة والعنوان. اختار الأقرب ليك والأنسب لحيوانك.
      </p>

      <div className="mt-5 grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-4">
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
          <span className="text-xs font-bold text-slate-500">أقصى سعر في اليوم (ج.م)</span>
          <input type="number" min={0} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="مثال: 150" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
        </label>
        <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm font-bold text-slate-700">
          <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="h-4 w-4 accent-teal-700" />
          موثّق بطاقة وعنوان فقط
        </label>
      </div>

      <p className="mt-4 text-sm font-bold text-slate-600">{filtered.length} مضيف متاح</p>
      {filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-6 text-center text-slate-600 ring-1 ring-slate-200">
          مفيش مضيفين مطابقين للفلترة دي حالياً — جرّب توسّع البحث أو سجّل كمضيف.
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((h) => <HostCard key={h.id} host={h} />)}
        </div>
      )}
    </div>
  );
}
