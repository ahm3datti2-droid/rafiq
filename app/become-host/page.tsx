"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CustomerFields, { emptyCustomer, type CustomerFormState } from "@/components/CustomerFields";
import { addHostAsync, getLocalCustomer, registerCustomerAsync } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase";
import { newId } from "@/lib/store";
import type { Host } from "@/lib/types";

const inputCls = "mt-1 w-full rounded-xl border border-cream-200 bg-white px-3 py-2.5 text-base text-ink";

export default function BecomeHostPage() {
  const [customer, setCustomer] = useState<CustomerFormState>({ ...emptyCustomer, userType: "host" });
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

  useEffect(() => {
    const c = getLocalCustomer();
    if (c) {
      setCustomer({
        fullName: c.fullName, phone: c.phone, email: c.email,
        userType: "host", governorate: c.governorate, city: c.city,
        address: c.address, idLast4: c.idLast4,
      });
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const savedCustomer = await registerCustomerAsync({ ...customer, userType: customer.userType === "owner" ? "both" : customer.userType });
    if (!savedCustomer && isSupabaseConfigured) {
      setBusy(false);
      setError("تعذّر حفظ بيانات العميل — اتأكد من رقم الموبايل وحاول تاني.");
      return;
    }
    const host: Host = {
      id: newId("host"),
      customerId: savedCustomer?.id,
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
      setError("تعذّر حفظ ملف المضيف — قاعدة البيانات لسه بتتفعل، جرّب تاني بعد دقائق.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] bg-white p-8 text-center shadow-sm ring-1 ring-cream-200">
        <h1 className="font-display text-2xl font-black text-ink">طلبك اتبعت للمراجعة</h1>
        <p className="mt-2 text-base leading-relaxed text-muted">
          ملف المضيف بتاعك قيد المراجعة والتوثيق بالبطاقة والعنوان. أول ما الإدارة تعتمده،
          هيظهر في قائمة المضيفين ويبدأ يوصلك طلبات استضافة.
        </p>
        <Link href="/hosts" className="mt-5 inline-block rounded-full bg-coral-500 px-5 py-3 text-base font-extrabold text-white">شوف المضيفين</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-black text-ink">ابقى مضيف في رفيق</h1>
      <p className="mt-1 text-base leading-relaxed text-muted">
        سجّل بياناتك كمضيف — بياناتك بتتحفظ كعميل أولاً، وبعدها ملف المضيف بيروح للمراجعة
        والتوثيق بالبطاقة والعنوان قبل ما يظهر لصاحب الحيوان.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-5 rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-cream-200">
        <div>
          <h2 className="font-display font-black text-coral-700">بياناتك كعميل</h2>
          <div className="mt-3"><CustomerFields value={customer} onChange={(p) => setCustomer({ ...customer, ...p })} showUserType={false} /></div>
        </div>
        <div>
          <h2 className="font-display font-black text-coral-700">ملف المضيف</h2>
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
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">متاح إلى تاريخ *</span>
              <input required type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">رابط صورة شخصية (اختياري)</span>
              <input dir="ltr" type="url" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">رابط صورة البيت (اختياري)</span>
              <input dir="ltr" type="url" value={homePhotoUrl} onChange={(e) => setHomePhotoUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            </label>
            <label className="col-span-2 flex items-center gap-2 text-base font-bold text-ink">
              <input type="checkbox" checked={acceptsCats} onChange={(e) => setAcceptsCats(e.target.checked)} className="h-4 w-4 accent-[#FF7A59]" /> أقبل القطط
            </label>
            <label className="col-span-2 flex items-center gap-2 text-base font-bold text-ink">
              <input type="checkbox" checked={acceptsDogs} onChange={(e) => setAcceptsDogs(e.target.checked)} className="h-4 w-4 accent-[#FF7A59]" /> أقبل الكلاب
            </label>
            <label className="col-span-2 flex items-center gap-2 text-base font-bold text-ink">
              <input type="checkbox" checked={hasOtherPets} onChange={(e) => setHasOtherPets(e.target.checked)} className="h-4 w-4 accent-[#FF7A59]" /> عندي حيوانات أخرى في البيت
            </label>
            <label className="col-span-2 flex items-center gap-2 text-base font-bold text-ink">
              <input type="checkbox" checked={hasKids} onChange={(e) => setHasKids(e.target.checked)} className="h-4 w-4 accent-[#FF7A59]" /> عندي أطفال في البيت
            </label>
            <label className="col-span-2 block">
              <span className="text-sm font-bold text-muted">عنك وعن بيتك *</span>
              <textarea required rows={3} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="اكتب خبرتك مع الحيوانات، ووصف بيتك..." className={inputCls} />
            </label>
          </div>
        </div>
        <label className="flex items-start gap-2 text-base leading-relaxed text-muted">
          <input required type="checkbox" className="mt-1 h-4 w-4 accent-[#FF7A59]" />
          أوافق على التوثيق بالبطاقة والعنوان لحد البيت، والتحديث اليومي بالصور والفيديو، وشروط الاستضافة.
        </label>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-coral-500 py-3.5 text-base font-extrabold text-white shadow hover:bg-coral-600 disabled:opacity-60">
          {busy ? "جارٍ الحفظ..." : "ابعت طلب المضيف للمراجعة"}
        </button>
      </form>
    </div>
  );
}
