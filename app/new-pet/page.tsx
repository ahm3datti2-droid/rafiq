"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CustomerFields, { emptyCustomer, type CustomerFormState } from "@/components/CustomerFields";
import { addPetAsync, getLocalCustomer, registerCustomerAsync } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase";
import { newId } from "@/lib/store";
import type { Pet, PetType } from "@/lib/types";

const inputCls = "mt-1 w-full rounded-xl border border-cream-200 bg-white px-3 py-2.5 text-base text-ink";

export default function NewPetPage() {
  const [customer, setCustomer] = useState<CustomerFormState>({ ...emptyCustomer, userType: "owner" });
  const [name, setName] = useState("");
  const [type, setType] = useState<PetType>("cat");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("أنثى");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [budget, setBudget] = useState("");
  const [vaccinations, setVaccinations] = useState("");
  const [food, setFood] = useState("");
  const [habits, setHabits] = useState("");
  const [meds, setMeds] = useState("");
  const [vetPhone, setVetPhone] = useState("");
  const [about, setAbout] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = getLocalCustomer();
    if (c) {
      setCustomer({
        fullName: c.fullName, phone: c.phone, email: c.email,
        userType: "owner", governorate: c.governorate, city: c.city,
        address: c.address, idLast4: c.idLast4,
      });
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const savedCustomer = await registerCustomerAsync(customer);
    if (!savedCustomer && isSupabaseConfigured) {
      setBusy(false);
      setError("تعذّر حفظ بيانات العميل — اتأكد من رقم الموبايل وحاول تاني.");
      return;
    }
    const pet: Pet = {
      id: newId("pet"),
      customerId: savedCustomer?.id,
      name,
      type,
      breed,
      age,
      gender,
      ownerName: customer.fullName,
      ownerPhone: customer.phone,
      governorate: customer.governorate,
      city: customer.city,
      from,
      to,
      dailyBudget: Number(budget),
      vaccinations,
      food,
      habits,
      meds,
      vetPhone,
      about,
      photo: photoUrl,
      status: "pending",
    };
    const saved = await addPetAsync(pet);
    setBusy(false);
    if (!saved) {
      setError("تعذّر حفظ عرض الحيوان — قاعدة البيانات لسه بتتفعل، جرّب تاني بعد دقائق.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] bg-white p-8 text-center shadow-sm ring-1 ring-cream-200">
        <h1 className="font-display text-2xl font-black text-ink">حيوانك اتعرض بنجاح</h1>
        <p className="mt-2 text-base leading-relaxed text-muted">
          عرض {name} اتبعت للمراجعة، وأول ما يتعتمد هيظهر للمضيفين في {customer.governorate}.
          المضيفون هيتواصلوا معاك على رقمك بعد تأكيد الحجز.
        </p>
        <Link href="/pets" className="mt-5 inline-block rounded-full bg-coral-500 px-5 py-3 text-base font-extrabold text-white">شوف الحيوانات المعروضة</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-black text-ink">اعرض حيوانك للاستضافة</h1>
      <p className="mt-1 text-base leading-relaxed text-muted">
        سجّل بياناتك كعميل الأول، وبعدها بيانات حيوانك — العرض بيروح للمراجعة قبل ما يظهر للمضيفين.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-5 rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-cream-200">
        <div>
          <h2 className="font-display font-black text-coral-700">بياناتك كعميل</h2>
          <div className="mt-3"><CustomerFields value={customer} onChange={(p) => setCustomer({ ...customer, ...p })} showUserType={false} /></div>
        </div>
        <div>
          <h2 className="font-display font-black text-coral-700">بيانات الحيوان</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-bold text-muted">اسم الحيوان *</span>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم حيوانك" className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">النوع *</span>
              <select value={type} onChange={(e) => setType(e.target.value as PetType)} className={inputCls}>
                <option value="cat">قطة</option>
                <option value="dog">كلب</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">السلالة *</span>
              <input required value={breed} onChange={(e) => setBreed(e.target.value)} placeholder="مثال: شيرازي" className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">العمر *</span>
              <input required value={age} onChange={(e) => setAge(e.target.value)} placeholder="مثال: سنتين" className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">الجنس</span>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className={inputCls}>
                <option>أنثى</option><option>ذكر</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">ميزانيتك في اليوم (ج.م) *</span>
              <input required type="number" min={1} value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="مثال: 150" className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">من تاريخ *</span>
              <input required type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">إلى تاريخ *</span>
              <input required type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
            </label>
            <label className="col-span-2 block">
              <span className="text-sm font-bold text-muted">التطعيمات *</span>
              <input required value={vaccinations} onChange={(e) => setVaccinations(e.target.value)} placeholder="مثال: مطعّم بالكامل — آخر تطعيم..." className={inputCls} />
            </label>
            <label className="col-span-2 block">
              <span className="text-sm font-bold text-muted">الأكل *</span>
              <input required value={food} onChange={(e) => setFood(e.target.value)} placeholder="نوع الأكل ومواعيده" className={inputCls} />
            </label>
            <label className="col-span-2 block">
              <span className="text-sm font-bold text-muted">العادات</span>
              <input value={habits} onChange={(e) => setHabits(e.target.value)} placeholder="هادي؟ نشيط؟ بيخاف من إيه؟" className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">الأدوية</span>
              <input value={meds} onChange={(e) => setMeds(e.target.value)} placeholder="لا يوجد أدوية" className={inputCls} />
            </label>
            <label className="block">
              <span className="text-sm font-bold text-muted">رقم الدكتور البيطري *</span>
              <input required dir="ltr" type="tel" value={vetPhone} onChange={(e) => setVetPhone(e.target.value)} placeholder="01xxxxxxxxx" className={inputCls} />
            </label>
            <label className="col-span-2 block">
              <span className="text-sm font-bold text-muted">رابط صورة الحيوان (اختياري)</span>
              <input dir="ltr" type="url" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            </label>
            <label className="col-span-2 block">
              <span className="text-sm font-bold text-muted">عن الحيوان *</span>
              <textarea required rows={3} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="اكتب قصة سفرك واحتياج حيوانك..." className={inputCls} />
            </label>
          </div>
        </div>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-coral-500 py-3.5 text-base font-extrabold text-white shadow hover:bg-coral-600 disabled:opacity-60">
          {busy ? "جارٍ الحفظ..." : "اعرض حيواني للمراجعة"}
        </button>
      </form>
    </div>
  );
}
