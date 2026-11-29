// حجوزاتي — تتطلب تسجيل الدخول، وتعرض حجوزات الحساب المسجّل فقط.
// لا يوجد بحث برقم موبايل: سياسات RLS تمنع رؤية حجوزات أي حساب آخر.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import type { Booking, BookingStatus } from "@/lib/types";
import { formatDate, typeLabel } from "@/lib/data";
import { useRequireLogin } from "@/lib/auth";
import { fetchBookingsForHostFromSupabase, fetchMyBookingsFromSupabase, updateRecordInSupabase } from "@/lib/supabase";
import { PHOTOS } from "@/lib/photos";

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "بانتظار تأكيد المضيف",
  confirmed: "مؤكدة",
  completed: "مكتملة",
  cancelled: "ملغاة",
};

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: "bg-sky-100 text-sky-700 ring-sky-200",
  confirmed: "bg-blue-50 text-blue-600 ring-blue-100",
  completed: "bg-sky-50 text-sky-700 ring-sky-200",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
};

export default function BookingsPage() {
  const { customer, loading } = useRequireLogin("/bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [hostBookings, setHostBookings] = useState<Booking[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!customer) return;
    Promise.all([
      fetchMyBookingsFromSupabase(customer.id),
      fetchBookingsForHostFromSupabase(customer.id),
    ]).then(([mine, incoming]) => {
      setBookings(mine || []);
      setHostBookings(incoming || []);
      setLoaded(true);
    });
  }, [customer]);

  async function change(id: string, status: BookingStatus) {
    const ok = await updateRecordInSupabase("bookings", id, { status });
    if (!ok) {
      setError("تعذّر تحديث حالة الحجز — حاول تاني.");
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    setHostBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  }

  if (loading) return <p className="py-10 text-center text-muted">جارٍ تحميل الحجوزات...</p>;
  // مسجّل دخول بلا صف عميل (مثلاً فشل حفظ البيانات): لا تعليق أبدي
  // على شاشة التحميل — وضّح المشكلة ووجّهه للتسجيل.
  if (!customer)
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-ice-200">
        <h1 className="font-display text-2xl font-bold text-ink">حسابك موجود بس بيانات العميل مش مربوطة</h1>
        <p className="mt-2 text-base leading-relaxed text-muted">
          سجّل دخولك تم، لكن مفيش بيانات عميل مربوطة بالحساب ده. كمّل التسجيل كعميل من صفحة التسجيل.
        </p>
        <Link href="/register" className="mt-4 inline-block rounded-full bg-blue-600 px-5 py-3 text-base font-semibold text-white">
          كمّل التسجيل كعميل
        </Link>
      </div>
    );
  if (!loaded) return <p className="py-10 text-center text-muted">جارٍ تحميل الحجوزات...</p>;

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-ink">حجوزاتي</h1>
      <p className="mt-1 text-base text-muted">
        طلبات الاستضافة الخاصة بحسابك ({customer.fullName}). الفلوس بتتحجز عند رفيق ومبتوصلش للمضيف غير بعد انتهاء الاستضافة سليمة.
      </p>
      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
      {bookings.length === 0 && hostBookings.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="لسه مفيش حجوزات"
            text="لسه مبعتّش أي طلب استضافة. اختار مضيف موثّق واطلب استضافة لحيوانك."
            ctaLabel="تصفّح المضيفين"
            ctaHref="/hosts"
            image={PHOTOS.dogPark}
            imagePosition="object-[50%_35%]"
          />
        </div>
      ) : (
        <>
          {bookings.length > 0 && (
            <section className="mt-6">
              <h2 className="font-display text-xl font-bold text-ink">حجوزاتي كصاحب حيوان</h2>
              <div className="mt-3 space-y-4">
                {bookings.map((b) => (
                  <BookingCard key={b.id} b={b} asHost={false} onChange={change} />
                ))}
              </div>
            </section>
          )}
          {hostBookings.length > 0 && (
            <section className="mt-8">
              <h2 className="font-display text-xl font-bold text-ink">طلبات استضافة جاية عليّ</h2>
              <p className="mt-1 text-base text-muted">حيوانات أصحابها طلبوا تستضيفها عندك — أكّد الطلب أو الغيه من هنا.</p>
              <div className="mt-3 space-y-4">
                {hostBookings.map((b) => (
                  <BookingCard key={b.id} b={b} asHost onChange={change} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function BookingCard({ b, asHost, onChange }: { b: Booking; asHost: boolean; onChange: (id: string, status: BookingStatus) => void }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ice-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            {asHost
              ? `${b.petName} (${typeLabel(b.petType)}) — طلب من ${b.ownerName}`
              : `${b.petName} (${typeLabel(b.petType)}) عند ${b.hostName}`}
          </h2>
          <p className="text-base text-muted">
            من {formatDate(b.from)} إلى {formatDate(b.to)} • {b.days} يوم • {b.pricePerDay} ج.م / اليوم
          </p>
          <p className="mt-1 text-base text-muted">صاحب الحيوان: {b.ownerName} • <span dir="ltr">{b.ownerPhone}</span></p>
          {b.notes && <p className="mt-1 text-base text-muted">ملاحظات: {b.notes}</p>}
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${STATUS_STYLE[b.status]}`}>
          {STATUS_LABEL[b.status]}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ice-100 pt-3">
        <p className="text-base">
          الإجمالي: <b>{b.total} ج.م</b> <span className="text-muted">(شامل عمولة رفيق {b.commission} ج.م)</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {b.status === "pending" && (
            <>
              <button onClick={() => onChange(b.id, "confirmed")} className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">تأكيد الحجز</button>
              <button onClick={() => onChange(b.id, "cancelled")} className="rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-100">إلغاء</button>
            </>
          )}
          {b.status === "confirmed" && (
            <button onClick={() => onChange(b.id, "completed")} className="rounded-full bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">
              الاستضافة خلصت — الحيوان بخير
            </button>
          )}
          <Link href={`/hosts/${b.hostId}`} className="rounded-full bg-ice-100 px-4 py-2 text-sm font-semibold text-ink hover:bg-ice-200">
            صفحة المضيف
          </Link>
        </div>
      </div>
    </div>
  );
}
