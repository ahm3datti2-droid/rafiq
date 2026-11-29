"use client";

import { useEffect, useMemo, useState } from "react";
import HostCard from "@/components/HostCard";
import EmptyState from "@/components/EmptyState";
import type { Host, PetType } from "@/lib/types";
import { GOVERNORATES } from "@/lib/data";
import { getHostsAsync } from "@/lib/store";
import { PHOTOS } from "@/lib/photos";

const inputCls = "mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink";

export default function HostsPage() {
  const [hosts, setHosts] = useState<Host[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [gov, setGov] = useState("");
  const [type, setType] = useState<"" | PetType>("");
  const [maxPrice, setMaxPrice] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [todayOnly, setTodayOnly] = useState(false);

  useEffect(() => {
    let alive = true;
    getHostsAsync().then((list) => {
      if (alive) {
        setHosts(list);
        setLoaded(true);
      }
    });
    const q = new URLSearchParams(window.location.search);
    if (q.get("gov")) setGov(q.get("gov") || "");
    if (q.get("type") === "cat" || q.get("type") === "dog") setType(q.get("type") as PetType);
    if (q.get("verified") === "1") setVerifiedOnly(true);
    if (q.get("today") === "1") setTodayOnly(true);
  }, []);

  const filtered = useMemo(() => {
    // تاريخ اليوم بصيغة YYYY-MM-DD حسب توقيت جهاز المستخدم
    const today = new Date().toLocaleDateString("en-CA");
    return hosts.filter((h) => {
      if (gov && h.governorate !== gov) return false;
      if (type && !h.accepts.includes(type)) return false;
      if (maxPrice && h.pricePerDay > Number(maxPrice)) return false;
      if (verifiedOnly && !(h.idVerified && h.addressVerified)) return false;
      if (todayOnly && !(h.availableFrom <= today && today <= h.availableTo)) return false;
      return true;
    });
  }, [hosts, gov, type, maxPrice, verifiedOnly, todayOnly]);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-ink">{todayOnly ? "مضيفون متاحون اليوم" : "المضيفون الموثّقون"}</h1>
      <p className="mt-1 text-base text-muted">
        مضيفون في كل محافظات مصر، موثّقين بالبطاقة والعنوان. اختار الأقرب ليك والأنسب لحيوانك.
      </p>

      <div className="mt-5 grid gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ice-200 sm:grid-cols-2 lg:grid-cols-4">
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
          <span className="text-sm font-bold text-muted">أقصى سعر في اليوم (ج.م)</span>
          <input type="number" min={0} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="مثال: 150" className={inputCls} />
        </label>
        <label className="mt-5 flex cursor-pointer items-center gap-2 text-base font-bold text-ink">
          <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="h-4 w-4 accent-[#0A5CB8]" />
          موثّق بطاقة وعنوان فقط
        </label>
      </div>

      <p className="mt-4 text-base font-bold text-muted">{loaded ? `${filtered.length} مضيف متاح` : "جارٍ التحميل..."}</p>
      {todayOnly && (
        <p className="mt-2 inline-block rounded-full bg-blue-50 px-4 py-1.5 text-sm font-bold text-blue-700 ring-1 ring-blue-100">
          يعرض المضيفين المتاحين اليوم فقط — <button type="button" onClick={() => setTodayOnly(false)} className="underline">عرض الكل</button>
        </p>
      )}
      {loaded && filtered.length === 0 && (
        <div className="mt-4">
          <EmptyState
            title="لسه مفيش مضيفين"
            text="لسه مفيش مضيفين مسجّلين في رفيق — لا هنا ولا في أي محافظة. كن أول مضيف وسجّل بيتك، أو جرّب توسّع الفلترة."
            ctaLabel="ابقى أول مضيف"
            ctaHref="/become-host"
            image={PHOTOS.dogHome}
            imagePosition="object-[50%_35%]"
          />
        </div>
      )}
      {filtered.length > 0 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((h) => <HostCard key={h.id} host={h} />)}
        </div>
      )}
    </div>
  );
}
