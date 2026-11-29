"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import type { Booking, BookingStatus } from "@/lib/types";
import { formatDate, typeLabel } from "@/lib/data";
import { getBookingsAsync, setBookingStatus } from "@/lib/store";
import { PHOTOS } from "@/lib/photos";

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "بانتظار تأكيد المضيف",
  confirmed: "مؤكدة",
  completed: "مكتملة",
  cancelled: "ملغاة",
};

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-petrol-50 text-petrol-700 ring-petrol-100",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [phone, setPhone] = useState("");

  useEffect(() => {
    getBookingsAsync().then((list) => {
      setBookings(list);
      setLoaded(true);
    });
  }, []);

  function change(id: string, status: BookingStatus) {
    setBookingStatus(id, status);
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  }

  const visible = phone.trim()
    ? bookings.filter((b) => b.ownerPhone.replace(/\s/g, "") === phone.trim().replace(/\s/g, ""))
    : bookings;

  if (!loaded) return <p className="py-10 text-center text-muted">جارٍ تحميل الحجوزات...</p>;

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-ink">حجوزاتي</h1>
      <p className="mt-1 text-sm text-muted">
        طلبات الاستضافة الخاصة بيك. الفلوس بتتحجز عند رفيق ومبتوصلش للمضيف غير بعد انتهاء الاستضافة سليمة.
      </p>
      <div className="mt-4 max-w-sm">
        <label className="block">
          <span className="text-xs font-bold text-muted">اعرض حجوزات رقم موبايل معين (اختياري)</span>
          <input dir="ltr" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" className="mt-1 w-full rounded-xl border border-sand-200 bg-white px-3 py-2.5 text-sm text-ink" />
        </label>
      </div>
      {visible.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="لسه مفيش حجوزات"
            text="لسه مبعتّش أي طلب استضافة. اختار مضيف موثّق واطلب استضافة لحيوانك."
            ctaLabel="تصفّح المضيفين"
            ctaHref="/hosts"
            image={PHOTOS.dogPark}
          />
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {visible.map((b) => (
            <div key={b.id} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-200">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-ink">
                    {b.petName} ({typeLabel(b.petType)}) عند {b.hostName}
                  </h2>
                  <p className="text-sm text-muted">
                    من {formatDate(b.from)} إلى {formatDate(b.to)} • {b.days} يوم • {b.pricePerDay} ج.م / اليوم
                  </p>
                  <p className="mt-1 text-sm text-muted">صاحب الحيوان: {b.ownerName} • <span dir="ltr">{b.ownerPhone}</span></p>
                  {b.notes && <p className="mt-1 text-sm text-muted">ملاحظات: {b.notes}</p>}
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-extrabold ring-1 ${STATUS_STYLE[b.status]}`}>
                  {STATUS_LABEL[b.status]}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-sand-100 pt-3">
                <p className="text-sm">
                  الإجمالي: <b>{b.total} ج.م</b> <span className="text-muted">(شامل عمولة رفيق {b.commission} ج.م)</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {b.status === "pending" && (
                    <>
                      <button onClick={() => change(b.id, "confirmed")} className="rounded-full bg-petrol-800 px-4 py-2 text-xs font-extrabold text-white hover:bg-petrol-900">تأكيد الحجز</button>
                      <button onClick={() => change(b.id, "cancelled")} className="rounded-full bg-red-50 px-4 py-2 text-xs font-extrabold text-red-700 ring-1 ring-red-200 hover:bg-red-100">إلغاء</button>
                    </>
                  )}
                  {b.status === "confirmed" && (
                    <button onClick={() => change(b.id, "completed")} className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800">
                      الاستضافة خلصت — الحيوان بخير
                    </button>
                  )}
                  <Link href={`/hosts/${b.hostId}`} className="rounded-full bg-sand-100 px-4 py-2 text-xs font-extrabold text-ink hover:bg-sand-200">
                    صفحة المضيف
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
