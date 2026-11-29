import Link from "next/link";
import { PHOTOS } from "@/lib/photos";

const ITEMS = [
  { t: "1 — التحقق بالبطاقة", d: "قبل أي حجز، الطرفين (صاحب الحيوان والمضيف) بيقدّموا صورة البطاقة، وبيتم التحقق منها. حساب من غير بطاقة موثّقة مبيقدرش يحجز ولا يستضيف." },
  { t: "2 — العنوان لحد البيت", d: "عنوان المضيف بيتوثّق وبيتوصل لحد البيت، وبيتأكد إن البيت مناسب لاستضافة حيوان: آمن، نضيف، ومفيش حاجة تضرّه. أي عنوان مش موثّق بيظهر بوضوح «قيد التوثيق» في ملف المضيف." },
  { t: "3 — عقد استضافة إلكتروني", d: "قبل الاستلام، الطرفين بيوافقوا على عقد استضافة بيحدد: الفترة، السعر، الأكل والأدوية، مواعيد التحديث اليومي، ومسؤولية كل طرف لو حصل أي طارئ." },
  { t: "4 — دفع آمن (Escrow)", d: "صاحب الحيوان بيدفع مقدماً، والفلوس بتتحجز عند رفيق. المضيف مبيستلمش فلوسه غير بعد ما الاستضافة تخلص وصاحب الحيوان يأكد إن حيوانه بخير. عمولة رفيق 10% من سعر الاستضافة." },
  { t: "5 — تحديث يومي إجباري", d: "المضيف ملتزم يبعت صورة وفيديو للحيوان كل يوم لصاحبه. لو التحديث اتأخر، فريق رفيق بيتدخل وبيتواصل مع المضيف فوراً." },
  { t: "6 — طوارئ بيطري", d: "كل حجز لازم يكون فيه رقم الدكتور البيطري بتاع الحيوان، وخطة طوارئ في العقد: لو الحيوان تعب، المضيف بيوصله لأقرب دكتور فوراً وبيبلّغ صاحبه في نفس اللحظة." },
  { t: "7 — تقييمات بعد كل استضافة", d: "بعد كل استضافة، الطرفين بيقيّموا بعض. المضيف اللي تقييمه وحش أو تكررت منه شكاوى بيخرج من المنصة. التقييمات ظاهرة للكل قبل الحجز." },
  { t: "8 — زيارة تعارف قبل الاستلام", d: "بننصح دايماً بزيارة تعارف قصيرة قبل الاستضافة: الحيوان والمضيف يتعرفوا على بعض، وصاحب الحيوان يشوف البيت بنفسه." },
];

export default function GuaranteesPage() {
  return (
    <div className="mx-auto max-w-3xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={PHOTOS.catKitten} alt="قطة مستريحة على كنبة في بيت آمن" className="mx-auto aspect-[3/2] w-full max-w-2xl rounded-3xl object-cover shadow" />
      <h1 className="font-display text-3xl font-bold text-ink">الضمانات والأمان</h1>
      <p className="mt-1 text-base leading-relaxed text-muted">
        الضمانات مش ميزة إضافية في رفيق — هي أساس الفكرة. صاحب الحيوان بيسيب أليفه عند حد غريب،
        فلازم كل خطوة تكون موثّقة ومحمية. دي الضمانات الثمانية اللي بيشتغل بيها رفيق:
      </p>
      <div className="mt-6 space-y-4">
        {ITEMS.map((item) => (
          <div key={item.t} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ice-200">
            <h2 className="font-display text-lg font-bold text-blue-700">{item.t}</h2>
            <p className="mt-1 text-base leading-relaxed text-muted">{item.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/hosts" className="rounded-full bg-blue-600 px-5 py-3 text-base font-semibold text-white hover:bg-blue-700">
          تصفّح مضيفين موثّقين
        </Link>
        <Link href="/new-pet" className="rounded-full bg-blue-600 px-5 py-3 text-base font-semibold text-white hover:bg-blue-700">
          اعرض حيوانك
        </Link>
      </div>
    </div>
  );
}
