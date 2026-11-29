// نموذج طلب استضافة من صفحة المضيف — يتطلب تسجيل الدخول.
// الاسم والموبايل متاخدان من الحساب المسجّل دخوله، وطلب الحجز يتربط بيه.
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Host } from "@/lib/types";
import { addBookingAsync, newId } from "@/lib/store";
import { useCurrentCustomer } from "@/lib/auth";
import { formatDate } from "@/lib/data";

const inputCls = "mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink";

export default function BookingForm({ host }: { host: Host }) {
  const { customer, loading } = useCurrentCustomer();
  const [from, setFrom] = useState(host.availableFrom || "");
  const [to, setTo] = useState(host.availableTo || "");
  const [petName, setPetName] = useState("");
  const [petType, setPetType] = useState<"cat" | "dog">("cat");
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
    if (!calc || !customer) return;
    setBusy(true);
    const saved = await addBookingAsync({
      id: newId("booking"),
      customerId: customer.id,
      hostId: host.id,
      hostName: host.name,
      petName,
      petType,
      ownerName: customer.fullName,
      ownerPhone: customer.phone,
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
      setError("تعذّر إرسال طلب الحجز — حاول تاني بعد دقائق.");
      return;
    }
    setDone(true);
  }

  if (loading) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-ice-200">
        <p className="text-base text-muted">جارٍ التحميل...</p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-ice-200">
        <h2 className="font-display text-xl font-bold text-ink">سجّل دخولك الأول</h2>
        <p className="mt-2 text-base leading-relaxed text-muted">
          عشان تبعت طلب استضافة عند {host.name}، لازم يكون عندك حساب في رفيق —
          الطلب بيتربط بحسابك وبيظهر في «حجوزاتي».
        </p>
        <Link href={`/login?next=/hosts/${host.id}`} className="mt-4 inline-block rounded-full bg-blue-600 px-5 py-2.5 text-base font-semibold text-white">تسجيل الدخول</Link>
        <p className="mt-3 text-base text-muted">
          مش عندك حساب؟{" "}
          <Link href="/register" className="font-bold text-blue-600 underline">سجّل كعميل</Link>
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-ice-200">
        <h2 className="font-display text-xl font-bold text-ink">طلبك اتبعت للمضيف</h2>
        <p className="mt-2 text-base leading-relaxed text-muted">
          طلب استضافة {petName} عند {host.name} بانتظار تأكيد المضيف.
          الفلوس بتتحجز عند رفيق ومبتوصلش للمضيف غير بعد انتهاء الاستضافة سليمة.
        </p>
        <Link href="/bookings" className="mt-4 inline-block rounded-full bg-blue-600 px-5 py-2.5 text-base font-semibold text-white">تابع حجوزاتي</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ice-200">
      <h2 className="font-display text-xl font-bold text-ink">اطلب استضافة</h2>
      <p className="mt-1 text-base text-muted">
        {host.pricePerDay} ج.م / اليوم • عمولة رفيق 10% • الدفع بيتحجز لحد نهاية الاستضافة.
      </p>
      <p className="mt-2 rounded-2xl bg-ice-50 px-4 py-3 text-base text-ink">
        الطلب باسم <b>{customer.fullName}</b> • <span dir="ltr">{customer.phone}</span>
      </p>
      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-bold text-muted">من تاريخ *</span>
            <input required type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
            {from && <span className="mt-1 block text-sm text-muted">{formatDate(from)}</span>}
          </label>
          <label className="block">
            <span className="text-sm font-bold text-muted">إلى تاريخ *</span>
            <input required type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
            {to && <span className="mt-1 block text-sm text-muted">{formatDate(to)}</span>}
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
          <span className="text-sm font-bold text-muted">ملاحظات للمضيف</span>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="الأكل، الأدوية، العادات..." className={inputCls} />
        </label>
      </div>
      {calc && (
        <div className="mt-4 rounded-2xl bg-ice-50 p-4 text-base">
          <p className="flex justify-between"><span className="text-muted">{calc.days} يوم × {host.pricePerDay} ج.م</span><b>{calc.subtotal} ج.م</b></p>
          <p className="mt-1 flex justify-between"><span className="text-muted">عمولة رفيق (10%)</span><b>{calc.commission} ج.م</b></p>
          <p className="mt-2 flex justify-between border-t border-ice-200 pt-2 font-display text-base font-bold"><span>الإجمالي</span><span>{calc.total} ج.م</span></p>
        </div>
      )}
      {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
      <button disabled={busy || !calc} className="mt-4 w-full rounded-full bg-blue-600 py-3 text-base font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60">
        {busy ? "جارٍ الإرسال..." : "ابعت طلب الحجز"}
      </button>
    </form>
  );
}
