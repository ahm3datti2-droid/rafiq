"use client";

import { useEffect, useMemo, useState } from "react";
import type { Booking, Customer, Host, Pet } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/data";
import {
  deleteRecordFromSupabase,
  fetchBookingsFromSupabase,
  fetchCustomerByAuthId,
  fetchCustomersFromSupabase,
  fetchHostsFromSupabase,
  fetchPetsFromSupabase,
  fetchReviewsFromSupabase,
  isSupabaseConfigured,
  updateRecordInSupabase,
} from "@/lib/supabase";
import { getAuthUser, signInWithAccount, signOutAccount } from "@/lib/auth";

// دخول الأدمن الآن بحساب Supabase Auth (بريد + كلمة سر) وليس بكلمة سر
// متغير بيئة: الجلسة الموثقة هي التي تفتح البيانات، لأن سياسات RLS
// تمنح الصلاحيات الكاملة فقط لصف عميل معلَّم is_admin=true.
// إنشاء حساب الأدمن: سجّل من /register ببريد الأدمن، ثم شغّل جملة UPDATE
// الأخيرة في supabase/auth-migration.sql لتعليمه أدمن.

type Tab = "overview" | "customers" | "hosts" | "pets" | "bookings" | "reviews";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "نظرة عامة" },
  { id: "customers", label: "العملاء" },
  { id: "hosts", label: "المضيفون" },
  { id: "pets", label: "الحيوانات" },
  { id: "bookings", label: "الحجوزات" },
  { id: "reviews", label: "التقييمات" },
];

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ice-200">
      <p className="text-sm font-bold text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold text-blue-700">{value}</p>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
  );
}

function TableShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ice-200">
      <h3 className="border-b border-ice-100 px-5 py-4 font-display font-bold text-ink">{title}</h3>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

const thCls = "whitespace-nowrap px-4 py-3 text-right text-sm font-semibold text-muted";
const tdCls = "whitespace-nowrap px-4 py-3 text-base text-ink";
const btnCls = "rounded-full px-3 py-1.5 text-sm font-semibold ring-1";

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [hosts, setHosts] = useState<Host[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<( { id: string; hostId: string; author: string; rating: number; text: string; date: string } )[]>([]);
  const [notice, setNotice] = useState("");

  async function loadAll() {
    const [c, h, p, b, r] = await Promise.all([
      fetchCustomersFromSupabase(),
      fetchHostsFromSupabase(),
      fetchPetsFromSupabase(),
      fetchBookingsFromSupabase(),
      fetchReviewsFromSupabase(),
    ]);
    setCustomers(c || []);
    setHosts(h || []);
    setPets(p || []);
    setBookings(b || []);
    setReviews(r || []);
    setLoaded(true);
  }

  // استعادة جلسة الأدمن: إن كان هناك مستخدم Supabase مسجّل دخوله
  // وحسابه معلَّم أدمن، ادخل اللوحة مباشرة.
  useEffect(() => {
    (async () => {
      try {
        const user = await getAuthUser();
        if (user) {
          const c = await fetchCustomerByAuthId(user.id);
          if (c?.isAdmin) {
            setAuthed(true);
            loadAll();
          }
        }
      } catch {
        // تجاهل — يُعرض نموذج الدخول
      }
      setChecking(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await signInWithAccount(email, password);
    if ("error" in res) {
      setLoginError(res.error);
      return;
    }
    if (!res.customer.isAdmin) {
      await signOutAccount();
      setLoginError("هذا الحساب ليس حساب أدمن — دخول اللوحة للأدمن فقط.");
      return;
    }
    setAuthed(true);
    setLoginError("");
    loadAll();
  }

  async function logout() {
    await signOutAccount();
    setAuthed(false);
    setEmail("");
    setPassword("");
  }

  async function act(table: string, id: string, patch: Record<string, unknown> | null, label: string) {
    const ok = patch ? await updateRecordInSupabase(table, id, patch) : await deleteRecordFromSupabase(table, id);
    setNotice(ok ? `تم: ${label}` : "تعذّر تنفيذ الإجراء — اتأكد من اتصال Supabase وسياسات RLS.");
    if (ok) loadAll();
  }

  const revenue = useMemo(
    () => bookings.filter((b) => b.status === "completed").reduce((s, b) => s + b.commission, 0),
    [bookings],
  );

  const q = search.trim();
  const match = (text: string) => !q || text.includes(q);
  const filteredCustomers = customers.filter((c) => match(`${c.fullName} ${c.phone} ${c.governorate} ${c.city} ${c.email}`));
  const filteredHosts = hosts.filter((h) => match(`${h.name} ${h.phone} ${h.governorate} ${h.city}`));
  const filteredPets = pets.filter((p) => match(`${p.name} ${p.ownerName} ${p.governorate} ${p.city} ${p.breed}`));
  const filteredBookings = bookings.filter((b) => match(`${b.petName} ${b.ownerName} ${b.ownerPhone} ${b.hostName}`));

  if (!authed) {
    if (checking) {
      return <p className="py-10 text-center text-muted">جارٍ التحقق من الجلسة...</p>;
    }
    return (
      <div className="mx-auto max-w-md">
        <h1 className="font-display text-3xl font-bold text-ink">لوحة أدمن رفيق</h1>
        <p className="mt-1 text-base text-muted">دخول الأدمن ببريد وكلمة سر حساب الأدمن في رفيق — للإدارة فقط.</p>
        <form onSubmit={login} className="mt-6 space-y-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ice-200">
          <label className="block">
            <span className="text-sm font-bold text-muted">بريد الأدمن</span>
            <input dir="ltr" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink" />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-muted">كلمة السر</span>
            <input dir="ltr" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink" />
          </label>
          {loginError && <p className="rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{loginError}</p>}
          <button className="w-full rounded-full bg-blue-600 py-3 text-base font-semibold text-white hover:bg-blue-700">دخول اللوحة</button>
        </form>
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-ice-200">
        <h1 className="font-display text-3xl font-bold text-ink">لوحة الأدمن — قاعدة البيانات غير مربوطة</h1>
        <p className="mt-2 text-base leading-relaxed text-muted">
          اللوحة تقرأ من Supabase مباشرة. ضع NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY
          في متغيرات بيئة Vercel وأعد النشر، وبعدها هتظهر هنا كل البيانات الحقيقية.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">لوحة أدمن رفيق</h1>
          <p className="mt-1 text-base text-muted">كل البيانات من Supabase مباشرة — لا توجد بيانات تجريبية.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadAll} className="rounded-full bg-blue-600 px-5 py-2.5 text-base font-semibold text-white hover:bg-blue-700">تحديث البيانات</button>
          <button onClick={logout} className="rounded-full bg-white px-5 py-2.5 text-base font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50">تسجيل الخروج</button>
        </div>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`shrink-0 rounded-full px-4 py-2 text-base font-semibold ${tab === t.id ? "bg-blue-600 text-white" : "bg-white text-ink ring-1 ring-ice-200"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {notice && <p className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-base font-bold text-blue-700 ring-1 ring-blue-100">{notice}</p>}

      <div className="mt-4 max-w-sm">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالاسم أو الموبايل أو المحافظة..." className="w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink" />
      </div>

      {!loaded ? (
        <p className="py-10 text-center text-muted">جارٍ تحميل بيانات Supabase...</p>
      ) : tab === "overview" ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="العملاء" value={String(customers.length)} sub="مسجّلون في قاعدة البيانات" />
          <Stat label="المضيفون" value={String(hosts.length)} sub={`${hosts.filter((h) => h.status === "pending").length} بانتظار الاعتماد`} />
          <Stat label="الحيوانات" value={String(pets.length)} sub={`${pets.filter((p) => p.status === "open" || p.status === "approved").length} معروضة`} />
          <Stat label="الحجوزات" value={String(bookings.length)} sub={`${bookings.filter((b) => b.status === "pending").length} بانتظار التأكيد`} />
          <Stat label="إيراد العمولة (10%)" value={formatMoney(revenue)} sub="من الحجوزات المكتملة" />
        </div>
      ) : tab === "customers" ? (
        <TableShell title={`العملاء (${filteredCustomers.length})`}>
          {filteredCustomers.length === 0 ? (
            <p className="p-8 text-center text-base text-muted">لسه مفيش عملاء مسجّلين — القائمة هتتملي أول ما يسجّل أول عميل حقيقي.</p>
          ) : (
            <table className="w-full">
              <thead><tr className="bg-ice-50"><th className={thCls}>الاسم</th><th className={thCls}>الموبايل</th><th className={thCls}>المحافظة</th><th className={thCls}>نوع الحساب</th><th className={thCls}>توثيق البطاقة</th><th className={thCls}>إجراءات</th></tr></thead>
              <tbody>
                {filteredCustomers.map((c) => (
                  <tr key={c.id} className="border-t border-ice-100">
                    <td className={tdCls}><b>{c.fullName}</b><br /><span className="text-sm text-muted" dir="ltr">{c.email}</span></td>
                    <td className={tdCls} dir="ltr">{c.phone}</td>
                    <td className={tdCls}>{c.governorate} — {c.city}</td>
                    <td className={tdCls}>{c.userType === "host" ? "مضيف" : c.userType === "both" ? "صاحب حيوان ومضيف" : "صاحب حيوان"}</td>
                    <td className={tdCls}>{c.verificationStatus === "verified" ? "موثّق ✓" : c.verificationStatus === "rejected" ? "مرفوض" : "بانتظار"}</td>
                    <td className={tdCls}>
                      <span className="flex gap-1.5">
                        <button onClick={() => act("customers", c.id, { id_verified: true, verification_status: "verified" }, `توثيق بطاقة ${c.fullName}`)} className={`${btnCls} bg-sky-50 text-sky-700 ring-sky-200`}>توثيق</button>
                        <button onClick={() => act("customers", c.id, { verification_status: "rejected" }, `رفض توثيق ${c.fullName}`)} className={`${btnCls} bg-sky-100 text-sky-700 ring-sky-200`}>رفض</button>
                        <button onClick={() => { if (confirm(`حذف العميل ${c.fullName} نهائياً؟`)) act("customers", c.id, null, `حذف العميل ${c.fullName}`); }} className={`${btnCls} bg-red-50 text-red-700 ring-red-200`}>حذف</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableShell>
      ) : tab === "hosts" ? (
        <TableShell title={`المضيفون (${filteredHosts.length})`}>
          {filteredHosts.length === 0 ? (
            <p className="p-8 text-center text-base text-muted">لسه مفيش مضيفين مسجّلين.</p>
          ) : (
            <table className="w-full">
              <thead><tr className="bg-ice-50"><th className={thCls}>المضيف</th><th className={thCls}>المحافظة</th><th className={thCls}>السعر / اليوم</th><th className={thCls}>الحالة</th><th className={thCls}>توثيق البطاقة</th><th className={thCls}>إجراءات</th></tr></thead>
              <tbody>
                {filteredHosts.map((h) => (
                  <tr key={h.id} className="border-t border-ice-100">
                    <td className={tdCls}><b>{h.name}</b><br /><span className="text-sm text-muted" dir="ltr">{h.phone}</span></td>
                    <td className={tdCls}>{h.governorate} — {h.city}</td>
                    <td className={tdCls}>{h.pricePerDay} ج.م</td>
                    <td className={tdCls}>{h.status === "approved" ? "معتمد ✓" : h.status === "rejected" ? "مرفوض" : "بانتظار"}</td>
                    <td className={tdCls}>{h.idVerified ? "موثّق ✓" : "بانتظار"}</td>
                    <td className={tdCls}>
                      <span className="flex gap-1.5">
                        <button onClick={() => act("hosts", h.id, { status: "approved" }, `اعتماد المضيف ${h.name}`)} className={`${btnCls} bg-sky-50 text-sky-700 ring-sky-200`}>اعتماد</button>
                        <button onClick={() => act("hosts", h.id, { status: "rejected" }, `رفض المضيف ${h.name}`)} className={`${btnCls} bg-sky-100 text-sky-700 ring-sky-200`}>رفض</button>
                        <button onClick={() => act("hosts", h.id, { id_verified: !h.idVerified }, `تغيير توثيق بطاقة ${h.name}`)} className={`${btnCls} bg-blue-50 text-blue-700 ring-blue-100`}>توثيق البطاقة</button>
                        <button onClick={() => { if (confirm(`حذف المضيف ${h.name} نهائياً؟`)) act("hosts", h.id, null, `حذف المضيف ${h.name}`); }} className={`${btnCls} bg-red-50 text-red-700 ring-red-200`}>حذف</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableShell>
      ) : tab === "pets" ? (
        <TableShell title={`الحيوانات (${filteredPets.length})`}>
          {filteredPets.length === 0 ? (
            <p className="p-8 text-center text-base text-muted">لسه مفيش حيوانات معروضة للاستضافة.</p>
          ) : (
            <table className="w-full">
              <thead><tr className="bg-ice-50"><th className={thCls}>الحيوان</th><th className={thCls}>النوع / السلالة</th><th className={thCls}>صاحبه</th><th className={thCls}>المحافظة</th><th className={thCls}>الفترة</th><th className={thCls}>الحالة</th><th className={thCls}>إجراءات</th></tr></thead>
              <tbody>
                {filteredPets.map((p) => (
                  <tr key={p.id} className="border-t border-ice-100">
                    <td className={tdCls}><b>{p.name}</b></td>
                    <td className={tdCls}>{p.type === "cat" ? "قطة" : "كلب"} — {p.breed}</td>
                    <td className={tdCls}>{p.ownerName}<br /><span className="text-sm text-muted" dir="ltr">{p.ownerPhone}</span></td>
                    <td className={tdCls}>{p.governorate} — {p.city}</td>
                    <td className={tdCls}>{formatDate(p.from)} → {formatDate(p.to)}</td>
                    <td className={tdCls}>{p.status === "open" || p.status === "approved" ? "معروض" : p.status === "rejected" ? "مرفوض" : p.status === "closed" ? "مغلق" : "بانتظار"}</td>
                    <td className={tdCls}>
                      <span className="flex gap-1.5">
                        <button onClick={() => act("pets", p.id, { status: "open" }, `اعتماد عرض ${p.name}`)} className={`${btnCls} bg-sky-50 text-sky-700 ring-sky-200`}>اعتماد</button>
                        <button onClick={() => act("pets", p.id, { status: "rejected" }, `رفض عرض ${p.name}`)} className={`${btnCls} bg-sky-100 text-sky-700 ring-sky-200`}>رفض</button>
                        <button onClick={() => { if (confirm(`حذف عرض ${p.name} نهائياً؟`)) act("pets", p.id, null, `حذف عرض ${p.name}`); }} className={`${btnCls} bg-red-50 text-red-700 ring-red-200`}>حذف</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableShell>
      ) : tab === "bookings" ? (
        <TableShell title={`الحجوزات (${filteredBookings.length})`}>
          {filteredBookings.length === 0 ? (
            <p className="p-8 text-center text-base text-muted">لسه مفيش حجوزات.</p>
          ) : (
            <table className="w-full">
              <thead><tr className="bg-ice-50"><th className={thCls}>الحيوان</th><th className={thCls}>المضيف</th><th className={thCls}>صاحبه</th><th className={thCls}>الفترة</th><th className={thCls}>الإجمالي</th><th className={thCls}>الحالة</th><th className={thCls}>إجراءات</th></tr></thead>
              <tbody>
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="border-t border-ice-100">
                    <td className={tdCls}><b>{b.petName}</b></td>
                    <td className={tdCls}>{b.hostName}</td>
                    <td className={tdCls}>{b.ownerName}<br /><span className="text-sm text-muted" dir="ltr">{b.ownerPhone}</span></td>
                    <td className={tdCls}>{formatDate(b.from)} → {formatDate(b.to)}</td>
                    <td className={tdCls}>{b.total} ج.م<br /><span className="text-sm text-muted">عمولة {b.commission} ج.م</span></td>
                    <td className={tdCls}>{b.status === "pending" ? "بانتظار" : b.status === "confirmed" ? "مؤكدة" : b.status === "completed" ? "مكتملة" : "ملغاة"}</td>
                    <td className={tdCls}>
                      <span className="flex gap-1.5">
                        <button onClick={() => act("bookings", b.id, { status: "confirmed" }, `تأكيد حجز ${b.petName}`)} className={`${btnCls} bg-sky-50 text-sky-700 ring-sky-200`}>تأكيد</button>
                        <button onClick={() => act("bookings", b.id, { status: "completed" }, `إتمام حجز ${b.petName}`)} className={`${btnCls} bg-blue-50 text-blue-700 ring-blue-100`}>إتمام</button>
                        <button onClick={() => { if (confirm(`حذف حجز ${b.petName} نهائياً؟`)) act("bookings", b.id, null, `حذف حجز ${b.petName}`); }} className={`${btnCls} bg-red-50 text-red-700 ring-red-200`}>حذف</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableShell>
      ) : (
        <TableShell title={`التقييمات (${reviews.length})`}>
          {reviews.length === 0 ? (
            <p className="p-8 text-center text-base text-muted">لسه مفيش تقييمات — التقييمات بتظهر بعد أول استضافة مكتملة.</p>
          ) : (
            <table className="w-full">
              <thead><tr className="bg-ice-50"><th className={thCls}>الكاتب</th><th className={thCls}>التقييم</th><th className={thCls}>النص</th><th className={thCls}>التاريخ</th><th className={thCls}>إجراءات</th></tr></thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id} className="border-t border-ice-100">
                    <td className={tdCls}><b>{r.author}</b></td>
                    <td className={tdCls}>★ {r.rating}</td>
                    <td className={tdCls} style={{ whiteSpace: "normal" }}>{r.text}</td>
                    <td className={tdCls}>{r.date}</td>
                    <td className={tdCls}>
                      <button onClick={() => { if (confirm("حذف هذا التقييم نهائياً؟")) act("reviews", r.id, null, "حذف تقييم"); }} className={`${btnCls} bg-red-50 text-red-700 ring-red-200`}>حذف</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableShell>
      )}
    </div>
  );
}
