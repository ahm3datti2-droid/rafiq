// التسجيل كمضيف — يتطلب تسجيل الدخول، وبيانات العميل تتاخد من الحساب.
// لو كان نوع الحساب «صاحب حيوان» فقط، يتحول إلى «صاحب حيوان ومضيف» تلقائياً.
"use client";

import { useState } from "react";
import Link from "next/link";
import PhotoUpload from "@/components/PhotoUpload";
import { addHostAsync, newId } from "@/lib/store";
import { useRequireLogin } from "@/lib/auth";
import { isSupabaseConfigured, updateRecordInSupabase } from "@/lib/supabase";
import { formatDate } from "@/lib/data";
import type { Host } from "@/lib/types";

const inputCls = "mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink";

export default function BecomeHostPage() {
  const { customer, loading } = useRequireLogin("/become-host");
  const [price, setPrice] = useState("");
  const [area, setArea] = useState("");
  const [homeType, setHomeType] = useState("شقة");
  const [experience, setExperience] = useState("");
  const [acceptsCats, setAcceptsCats] = useState(true);
  const [acceptsDogs, setAcceptsDogs] = useState(true);
  const [hasOtherPets, setHasOtherPets] = useState(false);
  const [hasKids, setHasKids] = useState(false);
  const [about, setAbout] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [homePhotoUrl, setHomePhotoUrl] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;
    setError("");
    setBusy(true);
    const host: Host = {
      id: newId("host"),
      customerId: customer.id,
      name: customer.fullName,
      governorate: customer.governorate,
      city: customer.city,
      area,
      phone: customer.phone,
      pricePerDay: Number(price),
      rating: 5,
      reviewsCount: 0,
      accepts: [...(acceptsCats ? ["cat" as const] : []), ...(acceptsDogs ? ["dog" as const] : [])],
      experienceYears: Number(experience),
      hasOtherPets,
      hasKids,
      homeType,
      about,
      photo: photoUrl,
      homePhoto: homePhotoUrl,
      idVerified: false,
      addressVerified: false,
      status: "pending",
      availableFrom: from,
      availableTo: to,
      reviews: [],
    };
    const saved = await addHostAsync(host);
    setBusy(false);
    if (!saved) {
      setError(
        isSupabaseConfigured
          ? "تعذّر حفظ ملف المضيف — حاول تاني بعد دقائق."
          : "قاعدة البيانات لسه بتتفعل — جرّب تاني بعد دقائق.",
      );
      return;
    }
    // صاحب الحيوان الذي يبقى مضيفاً يتحول نوع حسابه إلى «الاثنان».
    if (customer.userType === "owner") {
      await updateRecordInSupabase("customers", customer.id, { user_type: "both" });
    }
    setDone(true);
  }

  if (loading) return <p className="py-10 text-center text-muted">جارٍ التحميل...</p>;
  if (!customer) return <p className="py-10 text-center text-muted">جارٍ تحويلك لصفحة الدخول...</p>;

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-ice-200">
        <h1 className="font-display text-3xl font-bold text-ink">طلبك اتبعت للمراجعة</h1>
        <p className="mt-2 text-base leading-relaxed text-muted">
          ملف المضيف بتاعك قيد المراجعة والتوثيق بالبطاقة والعنوان. أول ما الإدارة تعتمده،
          هيظهر في قائمة المضيفين ويبدأ يوصلك طلبات استضافة.
        </p>
        <Link href="/hosts" className="mt-5 inline-block rounded-full bg-blue-600 px-5 py-3 text-base font-semibold text-white">شوف المضيفين</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-bold text-ink">ابقى مضيف في رفيق</h1>
      <p className="mt-1 text-base leading-relaxed text-muted">
        سجّل بياناتك كمضيف — ملف المضيف بيروح للمراجعة والتوثيق بالبطاقة والعنوان قبل ما يظهر
        لصاحب الحيوان. بياناتك (الاسم والموبايل والمحافظة) متاخدة من حسابك {customer.fullName}.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ice-200">
        <div>
          <h2 className="font-display font-bold text-blue-700">ملف المضيف</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-bold text-muted">سعر اليوم (ج.م) *</span>
              <input required type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="مثال: 150" className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">الحي / المنطقة *</span>
              <input required value={area} onChange={(e) => setArea(e.target.value)} placeholder="مثال: الحي الثامن" className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">نوع البيت *</span>
              <select value={homeType} onChange={(e) => setHomeType(e.target.value)} className={inputCls}>
                <option>شقة</option><option>فيلا</option><option>بيت دورين</option><option>شقة أرضي بحديقة</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">سنوات الخبرة مع الحيوانات *</span>
              <input required type="number" min={0} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="مثال: 5" className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">متاح من تاريخ *</span>
              <input required type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
              {from && <span className="mt-1 block text-sm text-muted">{formatDate(from)}</span>}
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">متاح إلى تاريخ *</span>
              <input required type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
              {to && <span className="mt-1 block text-sm text-muted">{formatDate(to)}</span>}
            </label>
            <div className="col-span-2">
              <PhotoUpload label="صورة شخصية (اختياري)" folder="hosts" value={photoUrl} onChange={setPhotoUrl} />
            </div>
            <div className="col-span-2">
              <PhotoUpload label="صورة البيت (اختياري)" folder="hosts" value={homePhotoUrl} onChange={setHomePhotoUrl} />
            </div>
            <label className="col-span-2 flex items-center gap-2 text-base font-bold text-ink">
              <input type="checkbox" checked={acceptsCats} onChange={(e) => setAcceptsCats(e.target.checked)} className="h-4 w-4 accent-[#0A5CB8]" /> أقبل القطط
            </label>
            <label className="col-span-2 flex items-center gap-2 text-base font-bold text-ink">
              <input type="checkbox" checked={acceptsDogs} onChange={(e) => setAcceptsDogs(e.target.checked)} className="h-4 w-4 accent-[#0A5CB8]" /> أقبل الكلاب
            </label>
            <label className="col-span-2 flex items-center gap-2 text-base font-bold text-ink">
              <input type="checkbox" checked={hasOtherPets} onChange={(e) => setHasOtherPets(e.target.checked)} className="h-4 w-4 accent-[#0A5CB8]" /> عندي حيوانات أخرى في البيت
            </label>
            <label className="col-span-2 flex items-center gap-2 text-base font-bold text-ink">
              <input type="checkbox" checked={hasKids} onChange={(e) => setHasKids(e.target.checked)} className="h-4 w-4 accent-[#0A5CB8]" /> عندي أطفال في البيت
            </label>
            <label className="col-span-2 block">
              <span className="text-sm font-bold text-muted">عنك وعن بيتك *</span>
              <textarea required rows={3} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="اكتب خبرتك مع الحيوانات، ووصف بيتك..." className={inputCls} />
            </label>
          </div>
        </div>
        <label className="flex items-start gap-2 text-base leading-relaxed text-muted">
          <input required type="checkbox" className="mt-1 h-4 w-4 accent-[#0A5CB8]" />
          أوافق على التوثيق بالبطاقة والعنوان لحد البيت، والتحديث اليومي بالصور والفيديو، وشروط الاستضافة.
        </label>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-blue-600 py-3.5 text-base font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60">
          {busy ? "جارٍ الحفظ..." : "ابعت طلب المضيف للمراجعة"}
        </button>
      </form>
    </div>
  );
}
