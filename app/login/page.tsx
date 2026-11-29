// صفحة دخول المستخدمين (عملاء ومضيفون) — بريد + كلمة سر عبر Supabase Auth.
// بعد الدخول يرجع المستخدم إلى ?next= إن وُجد، وإلا إلى الرئيسية.
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithAccount, useCurrentCustomer } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase";

const inputCls = "mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const { user, loading } = useCurrentCustomer();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // من سجّل دخوله أصلاً لا يحتاج هذه الصفحة.
  useEffect(() => {
    if (!loading && user) router.replace(next.startsWith("/") ? next : "/");
  }, [loading, user, next, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await signInWithAccount(email, password);
    setBusy(false);
    if ("error" in res) {
      setError(res.error);
      return;
    }
    router.replace(next.startsWith("/") ? next : "/");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-display text-3xl font-bold text-ink">تسجيل الدخول</h1>
      <p className="mt-1 text-base text-muted">
        ادخل ببريدك وكلمة السر عشان تعرض حيوانك، أو تبقى مضيف، أو تتابع حجوزاتك.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ice-200">
        <label className="block">
          <span className="text-sm font-bold text-muted">البريد الإلكتروني *</span>
          <input dir="ltr" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@email.com" className={inputCls} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-muted">كلمة السر *</span>
          <input dir="ltr" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة السر" className={inputCls} />
        </label>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
        <button disabled={busy || !isSupabaseConfigured} className="w-full rounded-full bg-blue-600 py-3.5 text-base font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60">
          {busy ? "جارٍ الدخول..." : "دخول"}
        </button>
        <p className="text-center text-base text-muted">
          مش عندك حساب؟{" "}
          <Link href="/register" className="font-bold text-blue-600 underline">
            سجّل كعميل
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="py-10 text-center text-muted">جارٍ التحميل...</p>}>
      <LoginForm />
    </Suspense>
  );
}
