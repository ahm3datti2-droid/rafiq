"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Booking, BookingStatus } from "@/lib/types";
import { formatDate, typeLabel } from "@/lib/data";
import { getBookings, setBookingStatus } from "@/lib/store";

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "بانتظار تأكيد المضيف",
  confirmed: "مؤكدة",
  completed: "مكتملة",
  cancelled: "ملغاة",
};

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-teal-50 text-teal-700 ring-teal-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setBookings(getBookings());
    setLoaded(true);
  }, []);

  function change(id: string, status: BookingStatus) {
    setBookingStatus(id, status);
    setBookings(getBookings());
  }

  if (!loaded) return <p className="py-10 text-center text-slate-500">جارٍ التحميل...</p>;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-slate-900">حجوزاتي</h1>
      <p className="mt-1 text-sm text-slate-600">
        كل طلبات الاستضافة اللي بعتّها من جهازك. الفلوس بتتحجز عند رفيق ومبتوصلش للمضيف غير بعد انتهاء الاستضافة سليمة.
      </p>
      {bookings.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-lg font-extrabold text-slate-900">لسه مفيش حجوزات</p>
          <p className="mt-1 text-sm text-slate-600">اختار مضيف موثّق واطلب استضافة لحيوانك.</p>
          <Link href="/hosts" className="mt-4 inline-block rounded-full bg-teal-700 px-5 py-2.5 text-sm font-bold text-white">
            تصفّح المضيفين
          </Link>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {b.petName} ({typeLabel(b.petType)}) عند {b.hostName}
                  </h2>
                  <p className="text-sm text-slate-500">
                    من {formatDate(b.from)} إلى {formatDate(b.to)} • {b.days} يوم • {b.pricePerDay} ج.م / اليوم
                  </p>
                  <p className="mt-1 text-sm text-slate-600">صاحب الحيوان: {b.ownerName} • <span dir="ltr">{b.ownerPhone}</span></p>
                  {b.notes && <p className="mt-1 text-sm text-slate-600">ملاحظات: {b.notes}</p>}
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-extrabold ring-1 ${STATUS_STYLE[b.status]}`}>
                  {STATUS_LABEL[b.status]}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <p className="text-sm">
                  الإجمالي: <b>{b.total} ج.م</b> <span className="text-slate-500">(شامل عمولة رفيق {b.commission} ج.م)</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {b.status === "pending" && (
                    <>
                      <button onClick={() => change(b.id, "confirmed")} className="rounded-full bg-teal-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-teal-800">تأكيد الحجز</button>
                      <button onClick={() => change(b.id, "cancelled")} className="rounded-full bg-red-50 px-4 py-2 text-xs font-extrabold text-red-700 ring-1 ring-red-200 hover:bg-red-100">إلغاء</button>
                    </>
                  )}
                  {b.status === "confirmed" && (
                    <button onClick={() => change(b.id, "completed")} className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800">
                      الاستضافة خلصت — الحيوان بخير
                    </button>
                  )}
                  <Link href={`/hosts/${b.hostId}`} className="rounded-full bg-slate-100 px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-200">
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
