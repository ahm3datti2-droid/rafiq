"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HostCard from "@/components/HostCard";
import PetCard from "@/components/PetCard";
import EmptyState from "@/components/EmptyState";
import type { Host, Pet } from "@/lib/types";
import { GOVERNORATES } from "@/lib/data";
import { getHostsAsync, getPetsAsync } from "@/lib/store";
import { PHOTOS } from "@/lib/photos";

const STEPS_OWNER = [
  { n: "1", t: "سجّل واعرض حيوانك", d: "صوره، واكتب نوعه وعمره وتطعيماته وأكله ومواعيد السفر." },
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
  const [hosts, setHosts] = useState<Host[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([getHostsAsync(), getPetsAsync()]).then(([h, p]) => {
      if (!alive) return;
      setHosts(h);
      setPets(p);
      setLoaded(true);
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

  const inputCls = "mt-1 w-full rounded-xl border border-sand-200 bg-white px-3 py-2.5 text-sm text-ink";

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2rem] bg-petrol-900 text-white shadow-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.heroDog} alt="كلب سعيد في بيت مضيف" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-l from-petrol-950/90 via-petrol-900/70 to-petrol-900/20" />
        <div className="relative px-6 py-12 sm:px-10 sm:py-16">
          <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">استضافة مؤقتة للقطط والكلاب • كل محافظات مصر</p>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-bold leading-snug sm:text-5xl">
            سافر وانت مطمّن، أليفك مع رفيق
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/85">
            مسافر أو مشغول فترة؟ اعرض حيوانك، ومضيف موثّق يستضيفه في بيته لحد ما ترجع.
            وبتحب الحيوانات بس خايف من التزام العمر كله؟ استضيف فترة محددة واكسب من غير التزام دائم.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/new-pet" className="rounded-full bg-amber-brand px-6 py-3 text-sm font-extrabold text-white shadow-lg hover:bg-amber-deep">
              اعرض حيوانك
            </Link>
            <Link href="/become-host" className="rounded-full bg-white px-6 py-3 text-sm font-extrabold text-petrol-900 hover:bg-sand-100">
              ابقى مضيف
            </Link>
            <Link href="/register" className="rounded-full border border-white/40 px-6 py-3 text-sm font-extrabold text-white hover:bg-white/10">
              سجّل كعميل
            </Link>
          </div>

          <form onSubmit={search} className="mt-9 rounded-3xl bg-white p-4 text-ink shadow-2xl">
            <div className="flex gap-2">
              <button type="button" onClick={() => setTab("hosts")} className={`flex-1 rounded-full py-2.5 text-sm font-extrabold ${tab === "hosts" ? "bg-petrol-800 text-white" : "bg-sand-100 text-muted"}`}>
                أدوّر على مضيف
              </button>
              <button type="button" onClick={() => setTab("pets")} className={`flex-1 rounded-full py-2.5 text-sm font-extrabold ${tab === "pets" ? "bg-petrol-800 text-white" : "bg-sand-100 text-muted"}`}>
                أدوّر على حيوان أستضيفه
              </button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <label className="block">
                <span className="text-xs font-bold text-muted">المحافظة</span>
                <select value={gov} onChange={(e) => setGov(e.target.value)} className={inputCls}>
                  <option value="">كل المحافظات</option>
                  {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-bold text-muted">نوع الحيوان</span>
                <select value={type} onChange={(e) => setType(e.target.value)} className={inputCls}>
                  <option value="">قطط وكلاب</option>
                  <option value="cat">قطط</option>
                  <option value="dog">كلاب</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-bold text-muted">من تاريخ</span>
                <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-muted">إلى تاريخ</span>
                <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
              </label>
              <button type="submit" className="self-end rounded-xl bg-petrol-800 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-petrol-900">
                ابحث
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Stats */}
      <section className="mt-6 grid grid-cols-3 gap-3 text-center">
        {[
          { n: "27", t: "محافظة في كل مصر" },
          { n: "10%", t: "عمولة المنصة فقط" },
          { n: "100%", t: "تحقق بالبطاقة" },
        ].map((s) => (
          <div key={s.t} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-sand-200">
            <p className="font-display text-2xl font-bold text-petrol-800 sm:text-3xl">{s.n}</p>
            <p className="text-xs font-bold text-muted">{s.t}</p>
          </div>
        ))}
      </section>

      {/* Photo strip */}
      <section className="mt-8 grid grid-cols-3 gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.dogPark} alt="كلب يلعب في الحديقة مع مضيفه" className="h-40 w-full rounded-3xl object-cover shadow-sm sm:h-56" loading="lazy" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.catSofa} alt="قطة نايمة مرتاحة على كنبة في بيت" className="h-40 w-full rounded-3xl object-cover shadow-sm sm:h-56" loading="lazy" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.livingRoom} alt="بيت دافئ ومريح لاستضافة الحيوانات" className="h-40 w-full rounded-3xl object-cover shadow-sm sm:h-56" loading="lazy" />
      </section>

      {/* How it works */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">ازاي رفيق بيشتغل؟</h2>
        <p className="mt-1 text-sm text-muted">ثلاث خطوات بس، لصاحب الحيوان وللمضيف.</p>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-sand-200">
            <h3 className="font-display text-lg font-bold text-petrol-800">لو انت صاحب حيوان</h3>
            <div className="mt-4 space-y-4">
              {STEPS_OWNER.map((s) => (
                <div key={s.n} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-petrol-800 font-display text-sm font-bold text-white">{s.n}</span>
                  <div><p className="font-extrabold text-ink">{s.t}</p><p className="text-sm text-muted">{s.d}</p></div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-sand-200">
            <h3 className="font-display text-lg font-bold text-amber-deep">لو انت مضيف</h3>
            <div className="mt-4 space-y-4">
              {STEPS_HOST.map((s) => (
                <div key={s.n} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-brand font-display text-sm font-bold text-white">{s.n}</span>
                  <div><p className="font-extrabold text-ink">{s.t}</p><p className="text-sm text-muted">{s.d}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Guarantees */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">الضمانات — أساس رفيق</h2>
          <Link href="/guarantees" className="text-sm font-bold text-petrol-700 hover:underline">اعرف التفاصيل ←</Link>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GUARANTEES.map((g) => (
            <div key={g.t} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-200">
              <p className="font-display font-bold text-ink">✓ {g.t}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{g.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured hosts */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">مضيفون موثّقون</h2>
          <Link href="/hosts" className="text-sm font-bold text-petrol-700 hover:underline">شوف كل المضيفين ←</Link>
        </div>
        <div className="mt-5">
          {!loaded ? (
            <p className="py-8 text-center text-muted">جارٍ تحميل المضيفين...</p>
          ) : hosts.length === 0 ? (
            <EmptyState
              title="لسه مفيش مضيفين"
              text="رفيق لسه بيبدأ، ولسه مفيش مضيفين مسجّلين. كن أول مضيف، وسجّل بيتك واستقبل أول حيوان."
              ctaLabel="ابقى أول مضيف"
              ctaHref="/become-host"
              image={PHOTOS.dogHome}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {hosts.slice(0, 4).map((h) => <HostCard key={h.id} host={h} />)}
            </div>
          )}
        </div>
      </section>

      {/* Pets needing hosting */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">حيوانات محتاجة استضافة</h2>
          <Link href="/pets" className="text-sm font-bold text-petrol-700 hover:underline">شوف كل الحيوانات ←</Link>
        </div>
        <div className="mt-5">
          {!loaded ? (
            <p className="py-8 text-center text-muted">جارٍ تحميل الحيوانات...</p>
          ) : pets.length === 0 ? (
            <EmptyState
              title="لسه مفيش حيوانات محتاجة استضافة"
              text="لسه مفيش أصحاب حيوانات عرضوا حيواناتهم. لو مسافر أو مشغول، اعرض حيوانك الأول."
              ctaLabel="اعرض حيوانك"
              ctaHref="/new-pet"
              image={PHOTOS.heroCat}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pets.slice(0, 4).map((p) => <PetCard key={p.id} pet={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-12 overflow-hidden rounded-[2rem] bg-petrol-900 px-6 py-10 text-center text-white shadow-xl sm:px-10">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">حيوانك يستاهل بيت تاني آمن وانت مسافر</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-white/80">
          سجّل كعميل في دقيقة، وبعدها اعرض حيوانك أو ابقى مضيف — كل حجز محمي بالبطاقة والعنوان والعقد والدفع الآمن.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/register" className="rounded-full bg-amber-brand px-6 py-3 text-sm font-extrabold text-white hover:bg-amber-deep">سجّل كعميل</Link>
          <Link href="/guarantees" className="rounded-full border border-white/40 px-6 py-3 text-sm font-extrabold text-white hover:bg-white/10">اقرأ الضمانات</Link>
        </div>
      </section>
    </div>
  );
}
