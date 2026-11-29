import Link from "next/link";
import { PHOTOS } from "@/lib/photos";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={PHOTOS.heroCat} alt="قطة مرتاحة في بيت مضيف" className="h-72 w-full rounded-[2rem] object-cover shadow" />
      <h1 className="mt-6 font-display text-3xl font-black text-ink">عن رفيق</h1>
      <div className="mt-4 space-y-4 leading-relaxed text-muted">
        <p>
          رفيق بدأ من مشكلة حقيقية بتحصل كل يوم في مصر: حد مسافر أو مشغول فترة محددة،
          ومش لاقي مكان آمن يسيب فيه قطته أو كلبه. وفي نفس الوقت، ناس كتير بتحب القطط والكلاب
          ونفسها تعيش التجربة، بس خايفة من مسؤولية تربية حيوان طول العمر.
        </p>
        <p>
          رفيق هو الحل للطرفين: استضافة مؤقتة في بيت حقيقي، مش في قفص ومش في محل.
          صاحب الحيوان يسافر وهو مطمّن، والمضيف يعيش تجربة الحيوان من غير التزام دائم،
          ويكسب من بيته في نفس الوقت.
        </p>
        <p>
          اللي بيميز رفيق إن الضمانات هي أساس الفكرة مش إضافة: تحقق بالبطاقة، عنوان موثّق
          لحد البيت، عقد استضافة، دفع آمن يُحجز لحد نهاية الاستضافة، تحديث يومي بالصور والفيديو،
          وطوارئ بيطري. من غير الضمانات دي، مفيش حجز أصلاً.
        </p>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { t: "بيت مش قفص", d: "الحيوان بيعيش في بيت مضيف حقيقي، مش في مكان حجز." },
          { t: "كل مصر", d: "مضيفون في كل محافظات مصر، من القاهرة لأسوان." },
          { t: "عمولة عادلة", d: "10% بس من سعر الاستضافة، والباقي للمضيف." },
        ].map((c) => (
          <div key={c.t} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-cream-200">
            <p className="font-display font-black text-coral-700">{c.t}</p>
            <p className="mt-1 text-base leading-relaxed text-muted">{c.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/register" className="rounded-full bg-coral-500 px-5 py-3 text-base font-extrabold text-white">سجّل كعميل</Link>
        <Link href="/guarantees" className="rounded-full bg-coral-500 px-5 py-3 text-base font-extrabold text-white">اقرأ الضمانات</Link>
      </div>
    </div>
  );
}
