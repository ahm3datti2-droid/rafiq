"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PetType } from "@/lib/types";
import { GOVERNORATES } from "@/lib/data";
import { addPetAsync, newId } from "@/lib/store";

export default function NewPetPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [type, setType] = useState<PetType>("cat");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("أنثى");
  const [ownerName, setOwnerName] = useState("");
  const [gov, setGov] = useState("القاهرة");
  const [city, setCity] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [budget, setBudget] = useState("");
  const [vaccinations, setVaccinations] = useState("");
  const [food, setFood] = useState("");
  const [habits, setHabits] = useState("");
  const [meds, setMeds] = useState("لا يوجد أدوية");
  const [vetPhone, setVetPhone] = useState("");
  const [about, setAbout] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !ownerName.trim() || !city.trim() || !from || !to || !budget) {
      setError("من فضلك املأ كل الحقول المطلوبة (*).");
      return;
    }
    if (to <= from) {
      setError("تاريخ النهاية لازم يكون بعد تاريخ البداية.");
      return;
    }
    const photo =
      type === "cat"
        ? "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80"
        : "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&q=80";
    await addPetAsync({
      id: newId("p"),
      name: name.trim(),
      type,
      breed: breed.trim() || (type === "cat" ? "بلدي" : "بلدي"),
      age: age.trim() || "—",
      gender,
      ownerName: ownerName.trim(),
      governorate: gov,
      city: city.trim(),
      from,
      to,
      dailyBudget: Number(budget),
      vaccinations: vaccinations.trim() || "—",
      food: food.trim() || "—",
      habits: habits.trim() || "—",
      meds: meds.trim() || "لا يوجد أدوية",
      vetPhone: vetPhone.trim() || "—",
      about: about.trim() || "محتاج بيت آمن وهادي الفترة دي.",
      photo,
    });
    router.push("/pets");
  }

  const input = "mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm";
  const label = "text-sm font-bold text-slate-700";

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-extrabold text-slate-900">اعرض حيوانك للاستضافة</h1>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">
        املأ بيانات حيوانك، وهنعرضه على مضيفين موثّقين في محافظتك. كل البيانات دي بتظهر للمضيفين عشان يختاروا المناسب ليهم.
      </p>
      <form onSubmit={submit} className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className={label}>اسم الحيوان *</span><input value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="مثال: لولو" /></label>
          <label className="block"><span className={label}>اسمك (صاحب الحيوان) *</span><input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className={input} placeholder="اسمك" /></label>
          <label className="block"><span className={label}>نوع الحيوان *</span>
            <select value={type} onChange={(e) => setType(e.target.value as PetType)} className={`${input} bg-white`}>
              <option value="cat">قطة</option><option value="dog">كلب</option>
            </select>
          </label>
          <label className="block"><span className={label}>السلالة</span><input value={breed} onChange={(e) => setBreed(e.target.value)} className={input} placeholder="مثال: شيرازي" /></label>
          <label className="block"><span className={label}>العمر</span><input value={age} onChange={(e) => setAge(e.target.value)} className={input} placeholder="مثال: سنتين" /></label>
          <label className="block"><span className={label}>النوع</span>
            <select value={gender} onChange={(e) => setGender(e.target.value)} className={`${input} bg-white`}>
              <option>أنثى</option><option>ذكر</option>
            </select>
          </label>
          <label className="block"><span className={label}>المحافظة *</span>
            <select value={gov} onChange={(e) => setGov(e.target.value)} className={`${input} bg-white`}>
              {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
          <label className="block"><span className={label}>المدينة / المنطقة *</span><input value={city} onChange={(e) => setCity(e.target.value)} className={input} placeholder="مثال: مدينة نصر" /></label>
          <label className="block"><span className={label}>من تاريخ *</span><input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={input} /></label>
          <label className="block"><span className={label}>إلى تاريخ *</span><input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={input} /></label>
          <label className="block"><span className={label}>ميزانيتك في اليوم (ج.م) *</span><input type="number" min={0} value={budget} onChange={(e) => setBudget(e.target.value)} className={input} placeholder="مثال: 150" /></label>
          <label className="block"><span className={label}>رقم الدكتور البيطري</span><input value={vetPhone} onChange={(e) => setVetPhone(e.target.value)} inputMode="tel" className={input} placeholder="01xxxxxxxxx" /></label>
        </div>
        <label className="mt-4 block"><span className={label}>التطعيمات</span><input value={vaccinations} onChange={(e) => setVaccinations(e.target.value)} className={input} placeholder="مثال: مطعّم بالكامل" /></label>
        <label className="mt-4 block"><span className={label}>الأكل</span><input value={food} onChange={(e) => setFood(e.target.value)} className={input} placeholder="نوع الأكل ومواعيده" /></label>
        <label className="mt-4 block"><span className={label}>العادات</span><input value={habits} onChange={(e) => setHabits(e.target.value)} className={input} placeholder="هادي؟ نشيط؟ بيخاف من إيه؟" /></label>
        <label className="mt-4 block"><span className={label}>الأدوية</span><input value={meds} onChange={(e) => setMeds(e.target.value)} className={input} /></label>
        <label className="mt-4 block"><span className={label}>وصف إضافي</span><textarea value={about} onChange={(e) => setAbout(e.target.value)} rows={3} className={input} placeholder="ليه محتاج استضافة؟ وأي تفاصيل تانية" /></label>
        {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
        <button type="submit" className="mt-5 w-full rounded-full bg-teal-700 px-5 py-3 text-base font-extrabold text-white hover:bg-teal-800">
          انشر طلب الاستضافة
        </button>
      </form>
    </div>
  );
}
