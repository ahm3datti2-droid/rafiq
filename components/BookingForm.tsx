"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Host } from "@/lib/types";
import { addBookingAsync, getLocalCustomer } from "@/lib/store";
import { newId } from "@/lib/store";

const inputCls = "mt-1 w-full rounded-xl border border-cream-200 bg-white px-3 py-2.5 text-base text-ink";

export default function BookingForm({ host }: { host: Host }) {
  const [from, setFrom] = useState(host.availableFrom || "");
  const [to, setTo] = useState(host.availableTo || "");
  const [petName, setPetName] = useState("");
  const [petType, setPetType] = useState<"cat" | "dog">("cat");
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const calc = useMemo(() => {
    if (!from || !to) return null;
    const days = Math.max(1, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86400000) + 1);
    const subtotal = days * host.pricePerDay;
    const commission = Math.round(subtotal * 0.1);
    return { days, subtotal, commission, total: subtotal + commission };
  }, [from, to, host.pricePerDay]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!calc) return;
    setBusy(true);
    const customer = getLocalCustomer();
    const saved = await addBookingAsync({
      id: newId("booking"),
      customerId: customer?.id,
      hostId: host.id,
      hostName: host.name,
      petName,
      petType,
      ownerName,
      ownerPhone,
      from,
      to,
      days: calc.days,
      pricePerDay: host.pricePerDay,
      subtotal: calc.subtotal,
      commission: calc.commission,
      total: calc.total,
      notes,
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    setBusy(false);
    if (!saved) {
      setError("تعذّر إرسال طلب الحجز — قاعدة البيانات لسه بتتفعل، جرّب تاني بعد دقائق.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-cream-200">
        <h2 className="font-display text-xl font-black text-ink">طلبك اتبعت للمضيف</h2>
        <p className="mt-2 text-base leading-relaxed text-muted">
          طلب استضافة {petName} عند {host.name} بانتظار تأكيد المضيف.
          الفلوس بتتحجز عند رفيق ومبتوصلش للمضيف غير بعد انتهاء الاستضافة سليمة.
        </p>
        <Link href="/bookings" className="mt-4 inline-block rounded-full bg-coral-500 px-5 py-2.5 text-base font-extrabold text-white">تابع حجوزاتي</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-cream-200">
      <h2 className="font-display text-xl font-black text-ink">اطلب استضافة</h2>
      <p className="mt-1 text-base text-muted">
        {host.pricePerDay} ج.م / اليوم • عمولة رفيق 10% • الدفع بيتحجز لحد نهاية الاستضافة.
      </p>
      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-bold text-muted">من تاريخ *</span>
            <input required type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-muted">إلى تاريخ *</span>
            <input required type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
          </label>
        </div>
        <label className="block">
          <span className="text-sm font-bold text-muted">اسم الحيوان *</span>
          <input required value={petName} onChange={(e) => setPetName(e.target.value)} placeholder="اسم حيوانك" className={inputCls} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-muted">نوع الحيوان *</span>
          <select value={petType} onChange={(e) => setPetType(e.target.value as "cat" | "dog")} className={inputCls}>
            <option value="cat">قطة</option>
            <option value="dog">كلب</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-muted">اسمك *</span>
          <input required value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="اسم صاحب الحيوان" className={inputCls} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-muted">رقم موبايلك *</span>
          <input required dir="ltr" type="tel" value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} placeholder="01xxxxxxxxx" className={inputCls} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-muted">ملاحظات للمضيف</span>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="الأكل، الأدوية، العادات..." className={inputCls} />
        </label>
      </div>
      {calc && (
        <div className="mt-4 rounded-2xl bg-cream-50 p-4 text-base">
          <p className="flex justify-between"><span className="text-muted">{calc.days} يوم × {host.pricePerDay} ج.م</span><b>{calc.subtotal} ج.م</b></p>
          <p className="mt-1 flex justify-between"><span className="text-muted">عمولة رفيق (10%)</span><b>{calc.commission} ج.م</b></p>
          <p className="mt-2 flex justify-between border-t border-cream-200 pt-2 font-display text-base font-bold"><span>الإجمالي</span><span>{calc.total} ج.م</span></p>
        </div>
      )}
      {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
      <button disabled={busy || !calc} className="mt-4 w-full rounded-full bg-coral-500 py-3 text-base font-extrabold text-white shadow hover:bg-coral-600 disabled:opacity-60">
        {busy ? "جارٍ الإرسال..." : "ابعت طلب الحجز"}
      </button>
      <p className="mt-2 text-center text-sm text-muted">لو مش مسجّل كعميل، سجّل من <Link href="/register" className="font-bold text-coral-600 underline">هنا</Link> الأول عشان طلبك يتربط بحسابك.</p>
    </form>
  );
}
