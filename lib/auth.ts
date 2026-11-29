// طبقة الحسابات — Supabase Auth (بريد + كلمة سر) مربوط بصف customers.
// الجلسة تتحفظ تلقائياً في localStorage بواسطة supabase-js، فالدخول يبقى
// شغالاً بعد تحديث الصفحة. تأكيد البريد مغلق في المشروع، فالتسجيل ينشئ
// الجلسة فوراً ثم يُنشئ صف العميل المربوط بـ auth_user_id.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { fetchCustomerByAuthId, insertCustomerToSupabase, supabase, getLastSupabaseError } from "./supabase";
import { saveLocalCustomer } from "./store";
import type { Customer } from "./types";
import type { CustomerFormState } from "@/components/CustomerFields";

let authUserInFlight: Promise<User | null> | null = null;

export async function getAuthUser(): Promise<User | null> {
  if (!supabase) return null;
  // طلب واحد مشترك للنداءات المتزامنة (الهيدر والفوتر والقائمة
  // والصفحة تناديه معاً عند كل تحميل).
  if (authUserInFlight) return authUserInFlight;
  const client = supabase;
  authUserInFlight = (async (): Promise<User | null> => {
    try {
      const { data } = await client.auth.getUser();
      return data.user ?? null;
    } catch {
      return null;
    } finally {
      authUserInFlight = null;
    }
  })();
  return authUserInFlight;
}

export async function getCurrentCustomer(): Promise<Customer | null> {
  const user = await getAuthUser();
  if (!user) return null;
  return fetchCustomerByAuthId(user.id);
}

// هوك واحد لكل الصفحات: يرجع المستخدم + صف العميل + حالة التحميل،
// ويشترك في تغييرات الجلسة (دخول/خروج) فيتحدّث الواجهة تلقائياً.
export function useCurrentCustomer() {
  const [user, setUser] = useState<User | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    async function load(u: User | null, validated: boolean) {
      if (!supabase) return;
      if (!u) {
        if (alive) {
          setUser(null);
          setCustomer(null);
          setLoading(false);
        }
        return;
      }
      // تحقق من الجلسة لدى الخادم — فقط عندما لم تُتحقق بعد: الجلسة
      // المحلية لحساب محذوف (أو رمز منتهٍ غير قابل للتجديد) تبدو مسجّلة
      // محلياً لكن getUser يرفضها. بدون هذا التحقق يبقى المستخدم عالقاً:
      // صفحتا الدخول والتسجيل تحوّلانه للرئيسية بينما الهيدر يراه ضيفاً.
      // مسار getUser الأولي يمرّر validated=true فلا يتكرر الفحص.
      if (!validated) {
        const { data: checked } = await supabase.auth.getUser();
        if (!checked.user || checked.user.id !== u.id) {
          await supabase.auth.signOut();
          if (alive) {
            setUser(null);
            setCustomer(null);
            setLoading(false);
          }
          return;
        }
      }
      const c = await fetchCustomerByAuthId(u.id);
      if (!alive) return;
      setUser(u);
      setCustomer(c);
      setLoading(false);
    }
    if (!supabase) {
      setLoading(false);
      return;
    }
    supabase.auth.getUser().then(({ data }) => load(data.user ?? null, true));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      // الحالة الأولية يغطيها getUser أعلاه — لا نعيد فحصها هنا.
      if (event === "INITIAL_SESSION") return;
      load(session?.user ?? null, false);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { user, customer, loading };
}

// هوك للصفحات المحمية: إن لم يكن هناك مستخدم مسجّل دخوله، يحوّل
// إلى /login مع ?next= ليرجع للصفحة نفسها بعد الدخول.
export function useRequireLogin(next: string) {
  const router = useRouter();
  const state = useCurrentCustomer();
  useEffect(() => {
    if (!state.loading && !state.user) {
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [state.loading, state.user, next, router]);
  return state;
}

function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("already registered") || m.includes("already exists")) return "البريد الإلكتروني ده مسجل قبل كده — سجّل دخولك بدل التسجيل.";
  if (m.includes("email not confirmed")) return "الحساب ده لسه ما اتأكدش — افتح بريدك واضغط رابط التأكيد.";
  if (m.includes("invalid login credentials")) return "البريد أو كلمة السر غير صحيحة.";
  if (m.includes("password") && m.includes("6")) return "كلمة السر لازم تكون 6 حروف أو أكثر.";
  if (m.includes("invalid email")) return "صيغة البريد الإلكتروني غير صحيحة.";
  return "حصل خطأ — حاول تاني بعد دقائق.";
}

export type SignUpData = CustomerFormState & { password: string };

// إنشاء حساب Supabase Auth ثم صف العميل المربوط به.
// يرجع العميل عند النجاح، أو رسالة خطأ عربية عند الفشل.
export async function signUpWithAccount(data: SignUpData): Promise<{ customer: Customer } | { error: string }> {
  if (!supabase) return { error: "قاعدة البيانات لسه بتتفعل — جرّب تاني بعد دقائق." };
  const { data: auth, error } = await supabase.auth.signUp({ email: data.email.trim(), password: data.password });
  if (error || !auth.user) {
    return { error: friendlyAuthError(error?.message || "signup failed") };
  }
  // بلا جلسة يعني المشروع يطلب تأكيد البريد: الإدخال بعدها سيُرفض من RLS
  // (سياسات customers للمستخدمين المسجّلين فقط)، فلا نكمل بإدخال سيفشل حتماً.
  if (!auth.session) {
    return { error: "الحساب اتعمل، بس محتاج تأكيد البريد — افتح بريدك واضغط رابط التأكيد، وبعدها سجّل دخولك." };
  }
  const customer = await insertCustomerToSupabase(
    {
      fullName: data.fullName,
      phone: data.phone,
      email: data.email.trim(),
      userType: data.userType,
      governorate: data.governorate,
      city: data.city,
      address: data.address,
      idLast4: data.idLast4,
    },
    auth.user.id,
  );
  if (!customer) {
    const detail = getLastSupabaseError();
    return { error: `الحساب اتعمل بس تعذّر حفظ بيانات العميل${detail ? ` (${detail})` : ""} — ممكن رقم الموبايل ده مسجل قبل كده. جرّب تسجيل الدخول.` };
  }
  saveLocalCustomer(customer);
  return { customer };
}

// دخول بالبريد وكلمة السر، ثم جلب صف العميل المربوط.
export async function signInWithAccount(email: string, password: string): Promise<{ customer: Customer } | { error: string }> {
  if (!supabase) return { error: "قاعدة البيانات لسه بتتفعل — جرّب تاني بعد دقائق." };
  const { data: auth, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error || !auth.user) {
    return { error: friendlyAuthError(error?.message || "signin failed") };
  }
  const customer = await fetchCustomerByAuthId(auth.user.id);
  if (!customer) {
    await supabase.auth.signOut();
    return { error: "الحساب ده موجود بس مفيش بيانات عميل مربوطة بيه — سجّل كعميل الأول من صفحة التسجيل." };
  }
  saveLocalCustomer(customer);
  return { customer };
}

export async function signOutAccount(): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // تجاهل — الجلسة منتهية أصلاً
  }
  try {
    window.localStorage.removeItem("rafiq_customer_v1");
  } catch {
    // تجاهل — التخزين المحلي غير متاح
  }
}
