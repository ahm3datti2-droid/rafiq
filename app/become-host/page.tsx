"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PetType } from "@/lib/types";
import { GOVERNORATES } from "@/lib/data";
import { addHostAsync, newId } from "@/lib/store";

export default function BecomeHostPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [gov, setGov] = useState("القاهرة");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [price, setPrice] = useState("");
  const [experience, setExperience] = useState("");
  const [acceptsCats, setAcceptsCats] = useState(true);
  const [acceptsDogs, setAcceptsDogs] = useState(true);
  const [hasOtherPets, setHasOtherPets] = useState(false);
  const [hasKids, setHasKids] = useState(false);
  const [homeType, setHomeType] = useState("");
  const [about, setAbout] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !city.trim() || !price || !from || !to) {
      setError("من فضلك املأ كل الحقول المطلوبة (*).");
      return;
    }
    if (!acceptsCats && !acceptsDogs) {
      setError("اختار نوع حيوان واحد على الأقل بتقبل تستضيفه.");
      return;
    }
    if (!agree) {
      setError("لازم توافق على شروط التوثيق والضمان (بطاقة + عنوان + تحديث يومي) قبل التسجيل.");
      return;
    }
    const accepts: PetType[] = [];
    if (acceptsCats) accepts.push("cat");
    if (acceptsDogs) accepts.push("dog");
    await addHostAsync({
      id: newId("h"),
      name: name.trim(),
      governorate: gov,
      city: city.trim(),
      area: area.trim() || city.trim(),
      phone: phone.trim(),
      pricePerDay: Number(price),
      rating: 5,
      reviewsCount: 0,
      accepts,
      experienceYears: Number(experience) || 0,
      hasOtherPets,
      hasKids,
      homeType: homeType.trim() || "شقة",
      about: about.trim() || "مضيف جديد بيحب الحيوانات ومستعد يهتم بضيفه.",
      photo: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80",
      homePhoto: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
      idVerified: false,
      addressVerified: false,
      availableFrom: from,
      availableTo: to,
      reviews: [],
    });
    router.push("/hosts");
  }

  const input = "mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm";
  const label = "text-sm font-bold text-slate-700";

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-extrabold text-slate-900">ابقى مضيف في رفيق</h1>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">
        بتحب القطط والكلاب بس مش عايز التزام العمر كله؟ استضيف حيوان فترة محددة في بيتك واكسب بسعر اليوم.
        التسجيل هنا بيظهرك في قائمة المضيفين فوراً، والتوثيق بالبطاقة والعنوان بيتم بعدها من فريق رفيق.
      </p>
      <form onSubmit={submit} className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className={label}>اسمك *</span><input value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="اسمك الكامل" /></label>
          <label className="block"><span className={label}>رقم الموبايل *</span><input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className={input} placeholder="01xxxxxxxxx" /></label>
          <label className="block"><span className={label}>المحافظة *</span>
            <select value={gov} onChange={(e) => setGov(e.target.value)} className={`${input} bg-white`}>
              {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
          <label className="block"><span className={label}>المدينة *</span><input value={city} onChange={(e) => setCity(e.target.value)} className={input} placeholder="مثال: المنصورة" /></label>
          <label className="block"><span className={label}>المنطقة / الحي</span><input value={area} onChange={(e) => setArea(e.target.value)} className={input} placeholder="مثال: حي الجامعة" /></label>
          <label className="block"><span className={label}>سعر اليوم (ج.م) *</span><input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className={input} placeholder="مثال: 150" /></label>
          <label className="block"><span className={label}>سنوات الخبرة مع الحيوانات</span><input type="number" min={0} value={experience} onChange={(e) => setExperience(e.target.value)} className={input} placeholder="مثال: 3" /></label>
          <label className="block"><span className={label}>نوع السكن</span><input value={homeType} onChange={(e) => setHomeType(e.target.value)} className={input} placeholder="مثال: شقة واسعة ببلكونة آمنة" /></label>
          <label className="block"><span className={label}>متاح من تاريخ *</span><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={input} /></label>
          <label className="block"><span className={label}>متاح إلى تاريخ *</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={input} /></label>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold">
            <input type="checkbox" checked={acceptsCats} onChange={(e) => setAcceptsCats(e.target.checked)} className="h-4 w-4 accent-teal-700" /> أقبل القطط
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold">
            <input type="checkbox" checked={acceptsDogs} onChange={(e) => setAcceptsDogs(e.target.checked)} className="h-4 w-4 accent-teal-700" /> أقبل الكلاب
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold">
            <input type="checkbox" checked={hasOtherPets} onChange={(e) => setHasOtherPets(e.target.checked)} className="h-4 w-4 accent-teal-700" /> عندي حيوانات تانية في البيت
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold">
            <input type="checkbox" checked={hasKids} onChange={(e) => setHasKids(e.target.checked)} className="h-4 w-4 accent-teal-700" /> عندي أطفال في البيت
          </label>
        </div>
        <label className="mt-4 block"><span className={label}>عرّف نفسك للمضيفين (خبرتك، بيتك، أسلوبك)</span><textarea value={about} onChange={(e) => setAbout(e.target.value)} rows={3} className={input} placeholder="اكتب نبذة قصيرة عنك وعن بيتك" /></label>
        <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-xl bg-teal-50 p-3 text-sm leading-relaxed text-teal-900 ring-1 ring-teal-100">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-teal-700" />
          أوافق على التوثيق بالبطاقة والعنوان لحد البيت، وعلى عقد الاستضافة، وعلى إرسال تحديث يومي (صورة وفيديو) لصاحب الحيوان طول فترة الاستضافة.
        </label>
        {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
        <button type="submit" className="mt-5 w-full rounded-full bg-amber-500 px-5 py-3 text-base font-extrabold text-white hover:bg-amber-600">
          سجّلني كمضيف
        </button>
      </form>
    </div>
  );
}
