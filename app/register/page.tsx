"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CustomerFields, { emptyCustomer, type CustomerFormState } from "@/components/CustomerFields";
import { signUpWithAccount, useCurrentCustomer } from "@/lib/auth";
import { insertCustomerToSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { PHOTOS } from "@/lib/photos";

const inputCls = "mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink";

export default function RegisterPage() {
  const router = useRouter();
  const { user, customer, loading } = useCurrentCustomer();
  const [form, setForm] = useState<CustomerFormState>(emptyCustomer);
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // منع التحويل التلقائي أثناء إرسال النموذج: الجلسة تُنشأ فور signUp
  // قبل اكتمال حفظ صف العميل، فالتحويل الفوري كان يغادر الصفحة
  // قبل انتهاء الإدخال فيفشل حفظ البيانات بصمت.
  const [submitted, setSubmitted] = useState(false);

  // من سجّل دخوله أصلاً وعنده صف عميل لا يحتاج التسجيل من جديد —
  // ما لم يكن هو من أرسل النموذج للتو (عندها يبقى ليرى شاشة النجاح).
  // مسجّل دخول بلا صف عميل (مثلاً فشل حفظ سابق) يبقى في النموذج
  // ليكمل بياناته بدل أن يُحوَّل للرئيسية ويعلق بلا زر خروج.
  useEffect(() => {
    if (!loading && user && customer && !submitted) router.replace("/");
  }, [loading, user, customer, submitted, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.email.trim()) {
      setError("البريد الإلكتروني مطلوب — بيه هتدخل حسابك بعد كده.");
      return;
    }
    if (password.length < 6) {
      setError("كلمة السر لازم تكون 6 حروف أو أكثر.");
      return;
    }
    if (password !== password2) {
      setError("كلمتا السر مش متطابقتين.");
      return;
    }
    setBusy(true);
    setSubmitted(true);
    // مسجّل دخول أصلاً بلا صف عميل: لا ننشئ حساباً جديداً (البريد
    // مسجل) بل نحفظ بيانات العميل على الحساب الحالي مباشرة.
    if (user) {
      const c = await insertCustomerToSupabase({ ...form }, user.id);
      setBusy(false);
      if (!c) {
        setError("تعذّر حفظ بيانات العميل — حاول تاني.");
        return;
      }
      setDone(true);
      return;
    }
    const res = await signUpWithAccount({ ...form, password });
    setBusy(false);
    if ("error" in res) {
      setError(
        isSupabaseConfigured
          ? res.error
          : "قاعدة البيانات لسه بتتفعل — جرّب تاني بعد دقائق، أو تواصل معنا.",
      );
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl overflow-hidden rounded-3xl bg-white text-center shadow-sm ring-1 ring-ice-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PHOTOS.dogCatTogether} alt="كلب وقطة معاً في بيت" className="h-56 w-full object-cover" />
        <div className="p-8">
          <h1 className="font-display text-3xl font-bold text-ink">أهلاً بيك في رفيق، {form.fullName}!</h1>
          <p className="mt-2 text-base leading-relaxed text-muted">
            حسابك اتسجّل بنجاح، وحالة التوثيق بالبطاقة «بانتظار» لحد ما تراجعها الإدارة.
            دلوقتي تقدر تعرض حيوانك أو تسجّل كمضيف — وانت مسجّل دخولك أصلاً.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/new-pet" className="rounded-full bg-blue-600 px-5 py-3 text-base font-semibold text-white">اعرض حيوانك</Link>
            <Link href="/become-host" className="rounded-full bg-blue-600 px-5 py-3 text-base font-semibold text-white">ابقى مضيف</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-bold text-ink">سجّل كعميل في رفيق</h1>
      <p className="mt-1 text-base leading-relaxed text-muted">
        التسجيل مرة واحدة، وبعدها تقدر تعرض حيوانك أو تستضيف. بياناتك بتتحفظ في قاعدة بيانات رفيق،
        والتوثيق بالبطاقة بيتم قبل أول حجز. البريد وكلمة السر هما اللي هتدخل بيهم حسابك بعد كده.
      </p>
      <form onSubmit={submit} className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ice-200">
        <CustomerFields value={form} onChange={(p) => setForm({ ...form, ...p })} />
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-bold text-muted">كلمة السر *</span>
            <input dir="ltr" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6 حروف أو أكثر" className={inputCls} />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-muted">تأكيد كلمة السر *</span>
            <input dir="ltr" type="password" required value={password2} onChange={(e) => setPassword2(e.target.value)} placeholder="اكتبها تاني" className={inputCls} />
          </label>
        </div>
        <p className="mt-2 text-sm text-muted">البريد الإلكتروني مطلوب لإنشاء الحساب — هتدخل بيه بعد كده من صفحة «تسجيل الدخول».</p>
        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
        <button disabled={busy} className="mt-5 w-full rounded-full bg-blue-600 py-3.5 text-base font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60">
          {busy ? "جارٍ الحفظ..." : "سجّل حسابي"}
        </button>
        <p className="mt-3 text-center text-sm text-muted">
          بالتسجيل بتوافق على شروط الاستخدام وعقد الاستضافة. رقم موبايلك مش بيظهر لأي حد قبل تأكيد الحجز.
        </p>
        <p className="mt-2 text-center text-base text-muted">
          عندك حساب أصلاً؟{" "}
          <Link href="/login" className="font-bold text-blue-600 underline">
            سجّل دخولك
          </Link>
        </p>
      </form>
    </div>
  );
}
