"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HostCard from "@/components/HostCard";
import PetCard from "@/components/PetCard";
import type { Host, Pet } from "@/lib/types";
import { GOVERNORATES, SEED_HOSTS, SEED_PETS } from "@/lib/data";
import { getHostsAsync, getPetsAsync } from "@/lib/store";

const STEPS_OWNER = [
  { n: "1", t: "اعرض حيوانك", d: "صوره، واكتب نوعه وعمره وتطعيماته وأكله ومواعيد السفر." },
  { n: "2", t: "اختار مضيف موثّق", d: "قارن بين المضيفين في محافظتك: السعر والتقييم والبطاقة والعنوان الموثّقين." },
  { n: "3", t: "سافر وانت مطمّن", d: "زيارة تعارف، عقد استضافة، دفع آمن، وصور وفيديو كل يوم." },
];

const STEPS_HOST = [
  { n: "1", t: "سجّل كمضيف", d: "بطاقتك وعنوانك وصور بيتك، وحدد الأيام المتاحة وسعر اليوم." },
  { n: "2", t: "استقبل الطلبات", d: "اختار الحيوان المناسب لبيتك، واعمل زيارة تعارف قبل الاستلام." },
  { n: "3", t: "استضيف واكسب", d: "اهتم بالحيوان، ابعت تحديث يومي، واستلم فلوسك بعد انتهاء الاستضافة." },
];

const GUARANTEES = [
  { t: "تحقق بالبطاقة", d: "الطرفين موثّقين بالبطاقة قبل أي حجز." },
  { t: "العنوان لحد البيت", d: "عنوان المضيف موثّق وبيتوصل لحد البيت." },
  { t: "عقد استضافة", d: "عقد إلكتروني بيحفظ حق الطرفين قبل الاستلام." },
  { t: "دفع آمن", d: "الفلوس بتتحجز عند رفيق ومبتوصلش للمضيف غير بعد انتهاء الاستضافة سليمة." },
  { t: "تحديث يومي", d: "صورة وفيديو للحيوان كل يوم، إجباري على المضيف." },
  { t: "طوارئ بيطري", d: "رقم دكتور بيطري متاح، وخطة طوارئ في العقد." },
];

export default function HomePage() {
  const router = useRouter();
  const [gov, setGov] = useState("");
  const [type, setType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [tab, setTab] = useState<"hosts" | "pets">("hosts");
  const [hosts, setHosts] = useState<Host[]>(SEED_HOSTS);
  const [pets, setPets] = useState<Pet[]>(SEED_PETS);

  useEffect(() => {
    let alive = true;
    getHostsAsync().then((list) => {
      if (alive && list.length > 0) setHosts(list);
    });
    getPetsAsync().then((list) => {
      if (alive && list.length > 0) setPets(list);
    });
    return () => {
      alive = false;
    };
  }, []);

  function search(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (gov) q.set("gov", gov);
    if (type) q.set("type", type);
    if (from) q.set("from", from);
    if (to) q.set("to", to);
    const base = tab === "hosts" ? "/hosts" : "/pets";
    const qs = q.toString();
    router.push(qs ? `${base}?${qs}` : base);
  }

  return (
    <div>
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-teal-800 px-6 py-10 text-white sm:px-10">
        <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold">استضافة مؤقتة للقطط والكلاب • كل محافظات مصر</p>
        <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-snug sm:text-4xl">
          سافر وانت مطمّن، أليفك مع رفيق
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-teal-100">
          مسافر أو مشغول فترة؟ اعرض حيوانك، ومضيف موثّق يستضيفه في بيته لحد ما ترجع.
          وبتحب الحيوانات بس خايف من التزام العمر كله؟ استضيف فترة محددة واكسب من غير التزام دائم.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/new-pet" className="rounded-full bg-amber-500 px-5 py-3 text-sm font-extrabold text-white hover:bg-amber-600">
            🐾 اعرض حيوانك
          </Link>
          <Link href="/become-host" className="rounded-full bg-white px-5 py-3 text-sm font-extrabold text-teal-800 hover:bg-teal-50">
            🏠 ابقى مضيف
          </Link>
        </div>

        {/* Search */}
        <form onSubmit={search} className="mt-8 rounded-2xl bg-white p-4 text-slate-900 shadow-lg">
          <div className="flex gap-2">
            <button type="button" onClick={() => setTab("hosts")} className={`flex-1 rounded-full py-2 text-sm font-extrabold ${tab === "hosts" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600"}`}>
              أدوّر على مضيف
            </button>
            <button type="button" onClick={() => setTab("pets")} className={`flex-1 rounded-full py-2 text-sm font-extrabold ${tab === "pets" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600"}`}>
              أدوّر على حيوان أستضيفه
            </button>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="block">
              <span className="text-xs font-bold text-slate-500">المحافظة</span>
              <select value={gov} onChange={(e) => setGov(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white">
                <option value="">كل المحافظات</option>
                {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-500">نوع الحيوان</span>
              <select value={type} onChange={(e) => setType(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white">
                <option value="">قطط وكلاب</option>
                <option value="cat">قطط</option>
                <option value="dog">كلاب</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-500">من تاريخ</span>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-slate-500">إلى تاريخ</span>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
            </label>
            <button type="submit" className="self-end rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-teal-800">
              ابحث
            </button>
          </div>
        </form>
      </section>

      {/* Stats */}
      <section className="mt-6 grid grid-cols-3 gap-3 text-center">
        {[
          { n: "27", t: "محافظة" },
          { n: "10%", t: "عمولة المنصة فقط" },
          { n: "100%", t: "تحقق بالبطاقة" },
        ].map((s) => (
          <div key={s.t} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <p className="text-2xl font-extrabold text-teal-800">{s.n}</p>
            <p className="text-xs font-bold text-slate-500">{s.t}</p>
          </div>
        ))}
      </section>

      {/* How it works */}
      <section className="mt-10">
        <h2 className="text-2xl font-extrabold text-slate-900">ازاي رفيق بيشتغل؟</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-extrabold text-teal-800">لو انت صاحب حيوان</h3>
            <div className="mt-3 space-y-3">
              {STEPS_OWNER.map((s) => (
                <div key={s.n} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-extrabold text-white">{s.n}</span>
                  <div><p className="font-extrabold text-slate-900">{s.t}</p><p className="text-sm text-slate-600">{s.d}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-extrabold text-amber-700">لو انت مضيف</h3>
            <div className="mt-3 space-y-3">
              {STEPS_HOST.map((s) => (
                <div key={s.n} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500 text-sm font-extrabold text-white">{s.n}</span>
                  <div><p className="font-extrabold text-slate-900">{s.t}</p><p className="text-sm text-slate-600">{s.d}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Guarantees */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-2xl font-extrabold text-slate-900">الضمانات — أساس رفيق</h2>
          <Link href="/guarantees" className="text-sm font-bold text-teal-700 hover:underline">اعرف التفاصيل ←</Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GUARANTEES.map((g) => (
            <div key={g.t} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <p className="font-extrabold text-slate-900">✓ {g.t}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{g.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured hosts */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-2xl font-extrabold text-slate-900">مضيفون موثّقون</h2>
          <Link href="/hosts" className="text-sm font-bold text-teal-700 hover:underline">شوف كل المضيفين ←</Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hosts.slice(0, 4).map((h) => <HostCard key={h.id} host={h} />)}
        </div>
      </section>

      {/* Pets needing hosting */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-2xl font-extrabold text-slate-900">حيوانات محتاجة استضافة</h2>
          <Link href="/pets" className="text-sm font-bold text-teal-700 hover:underline">شوف كل الحيوانات ←</Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pets.slice(0, 4).map((p) => <PetCard key={p.id} pet={p} />)}
        </div>
        <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800 ring-1 ring-amber-200">
          ملحوظة: المضيفون والحيوانات المعروضون حالياً بيانات تجريبية للعرض والتجربة، ومعلَّم كل واحد فيهم بـ «مثال تجريبي». أي مضيف أو حيوان تضيفه من النماذج بيظهر فوراً في القوائم وبيتحفظ على جهازك.
        </p>
      </section>
    </div>
  );
}
