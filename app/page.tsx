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

const STEPS = [
  { n: "1", t: "سجّل واعرض حيوانك", d: "صوره، واكتب نوعه وعمره وتطعيماته وأكله ومواعيد السفر." },
  { n: "2", t: "اختار مضيف موثّق", d: "قارن بين المضيفين في محافظتك: السعر والتقييم والبطاقة والعنوان الموثّقين." },
  { n: "3", t: "سافر وانت مطمّن", d: "زيارة تعارف، عقد استضافة، دفع آمن، وصور وفيديو كل يوم." },
];

const GUARANTEES = [
  { t: "تحقق بالبطاقة", d: "الطرفين موثّقين بالبطاقة قبل أي حجز." },
  { t: "العنوان لحد البيت", d: "عنوان المضيف موثّق وبيتوصل لحد البيت." },
  { t: "عقد استضافة", d: "عقد إلكتروني بيحفظ حق الطرفين قبل الاستلام." },
  { t: "دفع آمن", d: "الفلوس بتتحجز عند رفيق ومبتوصلش للمضيف غير بعد انتهاء الاستضافة سليمة." },
  { t: "تحديث يومي", d: "صورة وفيديو للحيوان كل يوم، إجباري على المضيف." },
  { t: "طوارئ بيطري", d: "رقم دكتور بيطري متاح، وخطة طوارئ في العقد." },
];

const CHIPS = [
  { label: "قطط", href: "/pets?type=cat" },
  { label: "كلاب", href: "/pets?type=dog" },
  { label: "مضيف موثّق", href: "/hosts" },
  { label: "استضافة اليوم", href: "/hosts" },
];

export default function HomePage() {
  const router = useRouter();
  const [gov, setGov] = useState("");
  const [type, setType] = useState("");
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
    const base = tab === "hosts" ? "/hosts" : "/pets";
    const qs = q.toString();
    router.push(qs ? `${base}?${qs}` : base);
  }

  const stats = [
    { n: "27", t: "محافظة" },
    { n: "10%", t: "عمولة المنصة" },
    { n: "100%", t: "تحقق بالبطاقة" },
    { n: String(hosts.length), t: "مضيف موثّق" },
    { n: String(pets.length), t: "حيوان محتاج استضافة" },
  ];

  return (
    <div>
      {/* ===== الهيرو — أخضر زمردي غامق بنقاط، على طريقة خدمات التل الكبير ===== */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-emerald-600 via-emerald-700 to-emerald-800 text-white shadow-xl">
        <div
          aria-hidden
          className="absolute inset-0 opacity-100"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.16) 1.5px, transparent 1.5px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="relative px-6 py-10 sm:px-10 sm:py-14">
          <h1 className="font-display text-4xl font-black leading-[1.25] text-white! sm:text-5xl sm:leading-[1.25]">
            سافر وانت مطمّن،
            <br />
            أليفك مع <span className="text-emerald-300!">رفيق</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base font-bold leading-relaxed text-white">
            قطط وكلاب تستضاف في بيوت مضيفين موثّقين في كل مصر — بالبطاقة والعنوان والعقد والدفع الآمن.
          </p>

          {/* شريط بحث أبيض */}
          <form onSubmit={search} className="mt-8">
            <div className="mb-3 flex gap-2">
              <button type="button" onClick={() => setTab("hosts")} className={`flex-1 rounded-full py-2.5 text-base font-extrabold sm:flex-none sm:px-6 ${tab === "hosts" ? "bg-white text-emerald-700" : "bg-white/25 text-white! ring-1 ring-white/50"}`}>
                أدوّر على مضيف
              </button>
              <button type="button" onClick={() => setTab("pets")} className={`flex-1 rounded-full py-2.5 text-base font-extrabold sm:flex-none sm:px-6 ${tab === "pets" ? "bg-white text-emerald-700" : "bg-white/25 text-white! ring-1 ring-white/50"}`}>
                أدوّر على حيوان أستضيفه
              </button>
            </div>
            <div className="flex flex-col gap-2 rounded-3xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center sm:rounded-full">
              <label className="flex-1">
                <span className="sr-only">المحافظة</span>
                <select value={gov} onChange={(e) => setGov(e.target.value)} className="w-full rounded-full bg-white px-4 py-3 text-base font-bold text-ink outline-none">
                  <option value="">كل المحافظات</option>
                  {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </label>
              <label className="flex-1">
                <span className="sr-only">نوع الحيوان</span>
                <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-full bg-white px-4 py-3 text-base font-bold text-ink outline-none">
                  <option value="">قطط وكلاب</option>
                  <option value="cat">قطط</option>
                  <option value="dog">كلاب</option>
                </select>
              </label>
              <button type="submit" className="rounded-full bg-emerald-600 px-8 py-3 text-base font-extrabold text-white! shadow hover:bg-emerald-700">
                ابحث
              </button>
            </div>
          </form>

          {/* اختصارات سريعة */}
          <div className="mt-4 flex flex-wrap gap-2">
            {CHIPS.map((c) => (
              <Link key={c.label} href={c.href} className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-base font-extrabold text-white hover:bg-white/20">
                {c.label}
              </Link>
            ))}
          </div>

          {/* أزرار رئيسية */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/new-pet" className="rounded-full bg-sunny-500 px-7 py-3.5 text-base font-black text-ink shadow-lg hover:bg-sunny-200">
              اعرض حيوانك
            </Link>
            <Link href="/become-host" className="rounded-full border-2 border-white/70 px-7 py-3.5 text-base font-black text-white hover:bg-white/10">
              ابقى مضيف ببلاش
            </Link>
          </div>

          {/* إحصائيات — أرقام حقيقية فقط */}
          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/20 pt-6 text-center sm:grid-cols-5">
            {stats.map((s) => (
              <div key={s.t}>
                <p className="font-display text-2xl font-black text-white sm:text-3xl">{s.n}</p>
                <p className="mt-0.5 text-sm font-bold text-white">{s.t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== دلوقتي في رفيق — بطاقة حية ===== */}
      <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-cream-200 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-black text-ink sm:text-xl">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint-500 opacity-60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-mint-500" />
            </span>
            دلوقتي في رفيق
          </h2>
          <span className="text-sm font-bold text-muted">{loaded ? "محدّث الآن" : "جارٍ التحميل..."}</span>
        </div>
        <p className="mt-3 text-base leading-relaxed text-muted">
          {loaded
            ? `${hosts.length} مضيف موثّق • ${pets.length} حيوان محتاج استضافة • 27 محافظة في كل مصر — سجّل وكن أول من يبدأ.`
            : "جارٍ تحميل أرقام المنصة..."}
        </p>
      </section>

      {/* ===== (أ) مضيفون موثّقون ===== */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-black text-ink sm:text-3xl">مضيفون موثّقون</h2>
          <Link href="/hosts" className="text-base font-bold text-emerald-600 hover:underline">شوف كل المضيفين ←</Link>
        </div>
        <div className="mt-5">
          {!loaded ? (
            <p className="py-8 text-center font-bold text-muted">جارٍ تحميل المضيفين...</p>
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

      {/* ===== (ب) حيوانات محتاجة استضافة ===== */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-black text-ink sm:text-3xl">حيوانات محتاجة استضافة</h2>
          <Link href="/pets" className="text-base font-bold text-emerald-600 hover:underline">شوف كل الحيوانات ←</Link>
        </div>
        <div className="mt-5">
          {!loaded ? (
            <p className="py-8 text-center font-bold text-muted">جارٍ تحميل الحيوانات...</p>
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

      {/* ===== (ج) إزاي تشتغل؟ — 3 خطوات مرقّمة ===== */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-black text-ink sm:text-3xl">إزاي رفيق بيشتغل؟</h2>
        <p className="mt-1 text-base font-bold text-muted">ثلاث خطوات بس، وتبدأ.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-cream-200">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 font-display text-lg font-black text-white">{s.n}</span>
              <p className="mt-4 font-display text-lg font-black text-ink">{s.t}</p>
              <p className="mt-1 text-base leading-relaxed text-muted">{s.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-mint-50 p-5 ring-1 ring-mint-100">
          <p className="font-extrabold text-ink">بتحب الحيوانات وعايز تكسب من الاستضافة من غير التزام دائم؟</p>
          <Link href="/become-host" className="rounded-full bg-emerald-600 px-6 py-3 text-base font-extrabold text-white hover:bg-emerald-700">
            ابقى مضيف
          </Link>
        </div>
      </section>

      {/* ===== (د) ضمانات رفيق ===== */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-black text-ink sm:text-3xl">الضمانات — أساس رفيق</h2>
          <Link href="/guarantees" className="text-base font-bold text-emerald-600 hover:underline">اعرف التفاصيل ←</Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUARANTEES.map((g) => (
            <div key={g.t} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-cream-200">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-100 font-display text-base font-black text-emerald-700">✓</span>
              <p className="mt-3 font-display font-black text-ink">{g.t}</p>
              <p className="mt-1 text-base leading-relaxed text-muted">{g.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== (هـ) دعوة أخيرة ===== */}
      <section className="mt-12 overflow-hidden rounded-[2rem] bg-gradient-to-b from-emerald-600 to-emerald-800 px-6 py-10 text-center text-white shadow-xl sm:px-10">
        <h2 className="font-display text-2xl font-black text-white! sm:text-3xl">حيوانك يستاهل بيت تاني آمن وانت مسافر</h2>
        <p className="mx-auto mt-2 max-w-xl text-base font-bold leading-relaxed text-white">
          سجّل كعميل في دقيقة، وبعدها اعرض حيوانك أو ابقى مضيف — كل حجز محمي بالبطاقة والعنوان والعقد والدفع الآمن.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/register" className="rounded-full bg-sunny-500 px-7 py-3 text-base font-black text-ink shadow-lg hover:bg-sunny-200">سجّل كعميل</Link>
          <Link href="/guarantees" className="rounded-full border-2 border-white/70 px-7 py-3 text-base font-black text-white hover:bg-white/10">اقرأ الضمانات</Link>
        </div>
      </section>
    </div>
  );
}
