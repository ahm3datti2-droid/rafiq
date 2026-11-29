"use client";

import { useState } from "react";
import Link from "next/link";
import CustomerFields, { emptyCustomer, type CustomerFormState } from "@/components/CustomerFields";
import { registerCustomerAsync } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase";
import { PHOTOS } from "@/lib/photos";

export default function RegisterPage() {
  const [form, setForm] = useState<CustomerFormState>(emptyCustomer);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const saved = await registerCustomerAsync(form);
    setBusy(false);
    if (!saved) {
      setError(
        isSupabaseConfigured
          ? "تعذّر حفظ التسجيل — اتأكد من رقم الموبايل وحاول تاني."
          : "قاعدة البيانات لسه بتتفعل — جرّب تاني بعد دقائق، أو تواصل معنا.",
      );
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl overflow-hidden rounded-[2rem] bg-white text-center shadow-sm ring-1 ring-cream-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.dogCatTogether} alt="كلب وقطة معاً في بيت" className="h-56 w-full object-cover" />
        <div className="p-8">
          <h1 className="font-display text-2xl font-black text-ink">أهلاً بيك في رفيق، {form.fullName}!</h1>
          <p className="mt-2 text-base leading-relaxed text-muted">
            حسابك اتسجّل بنجاح، وحالة التوثيق بالبطاقة «بانتظار» لحد ما تراجعها الإدارة.
            دلوقتي تقدر تعرض حيوانك أو تسجّل كمضيف.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/new-pet" className="rounded-full bg-coral-500 px-5 py-3 text-base font-extrabold text-white">اعرض حيوانك</Link>
            <Link href="/become-host" className="rounded-full bg-coral-500 px-5 py-3 text-base font-extrabold text-white">ابقى مضيف</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-black text-ink">سجّل كعميل في رفيق</h1>
      <p className="mt-1 text-base leading-relaxed text-muted">
        التسجيل مرة واحدة، وبعدها تقدر تعرض حيوانك أو تستضيف. بياناتك بتتحفظ في قاعدة بيانات رفيق،
        والتوثيق بالبطاقة بيتم قبل أول حجز.
      </p>
      <form onSubmit={submit} className="mt-6 rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-cream-200">
        <CustomerFields value={form} onChange={(p) => setForm({ ...form, ...p })} />
        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
        <button disabled={busy} className="mt-5 w-full rounded-full bg-coral-500 py-3.5 text-base font-extrabold text-white shadow hover:bg-coral-600 disabled:opacity-60">
          {busy ? "جارٍ الحفظ..." : "سجّل حسابي"}
        </button>
        <p className="mt-3 text-center text-sm text-muted">
          بالتسجيل بتوافق على شروط الاستخدام وعقد الاستضافة. رقم موبايلك مش بيظهر لأي حد قبل تأكيد الحجز.
        </p>
      </form>
    </div>
  );
}
