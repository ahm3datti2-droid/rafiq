"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Host, PetType } from "@/lib/types";
import { COMMISSION_RATE, daysBetween, formatDate } from "@/lib/data";
import { addBookingAsync, newId } from "@/lib/store";

export default function BookingForm({ host }: { host: Host }) {
  const router = useRouter();
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [petName, setPetName] = useState("");
  const [petType, setPetType] = useState<PetType>("cat");
  const [from, setFrom] = useState(host.availableFrom);
  const [to, setTo] = useState(host.availableTo);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const days = useMemo(() => daysBetween(from, to), [from, to]);
  const subtotal = days * host.pricePerDay;
  const commission = Math.round(subtotal * COMMISSION_RATE);
  const total = subtotal + commission;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ownerName.trim() || !ownerPhone.trim() || !petName.trim()) {
      setError("من فضلك املأ الاسم ورقم الموبايل واسم الحيوان.");
      return;
    }
    if (days <= 0) {
      setError("تاريخ النهاية لازم يكون بعد تاريخ البداية.");
      return;
    }
    await addBookingAsync({
      id: newId("b"),
      hostId: host.id,
      hostName: host.name,
      petName: petName.trim(),
      petType,
      ownerName: ownerName.trim(),
      ownerPhone: ownerPhone.trim(),
      from,
      to,
      days,
      pricePerDay: host.pricePerDay,
      subtotal,
      commission,
      total,
      notes: notes.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-2xl bg-emerald-50 p-6 text-center ring-1 ring-emerald-200">
        <p className="text-2xl">✓</p>
        <h3 className="mt-2 text-lg font-extrabold text-emerald-900">تم إرسال طلب الحجز!</h3>
        <p className="mt-1 text-sm leading-relaxed text-emerald-800">
          طلبك عند {host.name} من {formatDate(from)} إلى {formatDate(to)} — الإجمالي {total} ج.م
          (شامل عمولة رفيق 10%). الفلوس بتتحجز عندنا ومبتوصلش للمضيف غير بعد ما الاستضافة تخلص سليمة.
        </p>
        <button
          onClick={() => router.push("/bookings")}
          className="mt-4 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          شوف حجوزاتي
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h3 className="text-lg font-extrabold text-slate-900">اطلب استضافة عند {host.name}</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold text-slate-700">اسمك *</span>
          <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="اسم صاحب الحيوان" />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-slate-700">رقم الموبايل *</span>
          <input value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} inputMode="tel" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="01xxxxxxxxx" />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-slate-700">اسم الحيوان *</span>
          <input value={petName} onChange={(e) => setPetName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="مثال: لولو" />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-slate-700">نوع الحيوان</span>
          <select value={petType} onChange={(e) => setPetType(e.target.value as PetType)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white">
            <option value="cat">قطة</option>
            <option value="dog">كلب</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-slate-700">من تاريخ</span>
          <input type="date" value={from} min={host.availableFrom} max={host.availableTo} onChange={(e) => setFrom(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-slate-700">إلى تاريخ</span>
          <input type="date" value={to} min={host.availableFrom} max={host.availableTo} onChange={(e) => setTo(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
        </label>
      </div>
      <label className="mt-3 block">
        <span className="text-sm font-bold text-slate-700">ملاحظات للمضيف (أكل، أدوية، عادات)</span>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="اكتب أي تفاصيل مهمة عن حيوانك" />
      </label>

      <div className="mt-4 rounded-xl bg-teal-50 p-4 text-sm leading-loose ring-1 ring-teal-100">
        <div className="flex justify-between"><span>عدد الأيام</span><b>{days} يوم</b></div>
        <div className="flex justify-between"><span>سعر اليوم × {days}</span><b>{subtotal} ج.م</b></div>
        <div className="flex justify-between"><span>عمولة رفيق (10%)</span><b>{commission} ج.م</b></div>
        <div className="mt-1 flex justify-between border-t border-teal-200 pt-2 text-base"><span>الإجمالي</span><b>{total} ج.م</b></div>
        <p className="mt-2 text-xs text-teal-800">الدفع آمن: المبلغ بيتحجز لحد نهاية الاستضافة، وبيوصل للمضيف بعد ما تتأكد إن حيوانك بخير.</p>
      </div>

      {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
      <button type="submit" className="mt-4 w-full rounded-full bg-teal-700 px-5 py-3 text-base font-extrabold text-white hover:bg-teal-800">
        أرسل طلب الحجز
      </button>
      <p className="mt-2 text-center text-xs text-slate-500">
        بإرسالك الطلب أنت موافق على عقد الاستضافة وشروط الضمان في رفيق.
      </p>
    </form>
  );
}
