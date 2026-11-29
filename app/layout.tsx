import type { Metadata } from "next";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import "./globals.css";

// الخط: Scheherazade New — مستضاف محلياً عبر @font-face في app/globals.css؛ Cairo بديل فقط

export const metadata: Metadata = {
  title: "رفيق — استضافة مؤقتة للقطط والكلاب في كل مصر",
  description:
    "سافر وانت مطمّن، أليفك مع رفيق. استضافة مؤقتة للقطط والكلاب في بيت مضيف موثّق بالبطاقة والعنوان، بعقد استضافة ودفع آمن وتحديث يومي بالصور والفيديو.",
  icons: { icon: "/favicon.svg" },
};

const NAV: { href: string; label: string; login?: boolean }[] = [
  { href: "/hosts", label: "المضيفون" },
  { href: "/pets", label: "حيوانات محتاجة استضافة" },
  { href: "/register", label: "سجّل كعميل" },
  { href: "/admin", label: "تسجيل الدخول", login: true },
  { href: "/new-pet", label: "اعرض حيوانك" },
  { href: "/become-host", label: "ابقى مضيف" },
  { href: "/bookings", label: "حجوزاتي" },
  { href: "/guarantees", label: "الضمانات" },
];

function PawMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 13.5c-2.6 0-5.5 1.1-5.5 3.2 0 1.5 1.2 2.3 2.7 2.3 1 0 1.7-.4 2.8-.4s1.8.4 2.8.4c1.5 0 2.7-.8 2.7-2.3 0-2.1-2.9-3.2-5.5-3.2ZM6.5 8.5c1.2 0 2.2-1.3 2.2-2.8S7.7 3 6.5 3 4.3 4.2 4.3 5.7s1 2.8 2.2 2.8Zm11 0c1.2 0 2.2-1.3 2.2-2.8S18.7 3 17.5 3s-2.2 1.2-2.2 2.7 1 2.8 2.2 2.8ZM12 12.2c1.5 0 2.7-1.5 2.7-3.3S13.5 5.5 12 5.5 9.3 7 9.3 8.9s1.2 3.3 2.7 3.3Z" />
    </svg>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen font-sans antialiased">
        {/* شريط علوي أبيض — على طريقة خدمات التل الكبير: يمين الشعار، شمال أيقونات */}
        <header className="sticky top-0 z-40 border-b border-ice-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow">
                <PawMark className="h-6 w-6" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-2xl font-bold text-ink">رفيق</span>
                <span className="block text-base font-bold text-muted">استضافة مؤقتة للقطط والكلاب</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <Link href="/hosts" aria-label="بحث" className="flex h-11 w-11 items-center justify-center rounded-full bg-ice-100 text-ink hover:bg-ice-200">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-5 w-5" aria-hidden>
                  <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
                </svg>
              </Link>
              <Link href="/register" aria-label="حسابي" className="flex h-11 w-11 items-center justify-center rounded-full bg-ice-100 text-ink hover:bg-ice-200">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="h-5 w-5" aria-hidden>
                  <circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" />
                </svg>
              </Link>
              <details className="relative">
                <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full bg-ice-100 text-ink hover:bg-ice-200 [&::-webkit-details-marker]:hidden" aria-label="القائمة">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-5 w-5" aria-hidden>
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                </summary>
                <nav className="absolute left-0 top-12 w-64 rounded-3xl bg-white p-2 shadow-xl ring-1 ring-ice-200">
                  {NAV.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={
                        item.login
                          ? "mt-1 block rounded-2xl bg-blue-600 px-4 py-3 text-center text-base font-semibold text-white hover:bg-blue-700"
                          : "block rounded-2xl px-4 py-3 text-base font-semibold text-ink hover:bg-ice-100"
                      }
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </details>
            </div>
          </div>
          <nav className="mx-auto hidden max-w-6xl items-center gap-1 px-4 pb-2 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  item.login
                    ? "rounded-full bg-blue-600 px-4 py-2 text-base font-bold text-white hover:bg-blue-700"
                    : "rounded-full px-3 py-2 text-base font-bold text-ink hover:bg-ice-100 hover:text-blue-700"
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-6">{children}</main>

        <BottomNav />

        <footer className="mt-12 border-t border-ice-200 bg-white pb-24 text-ink lg:pb-0">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-4">
            <div>
              <p className="flex items-center gap-2 font-display text-xl font-bold">
                <PawMark className="h-6 w-6 text-blue-700" /> رفيق
              </p>
              <p className="mt-2 text-base leading-relaxed text-muted">
                استضافة مؤقتة للقطط والكلاب في بيت مضيف موثّق، في كل محافظات مصر.
              </p>
            </div>
            <div>
              <p className="font-display font-bold">المنصة</p>
              <ul className="mt-2 space-y-1.5 text-base text-muted">
                <li><Link href="/hosts" className="hover:text-blue-600">تصفّح المضيفين</Link></li>
                <li><Link href="/pets" className="hover:text-blue-600">حيوانات محتاجة استضافة</Link></li>
                <li><Link href="/register" className="hover:text-blue-600">سجّل كعميل</Link></li>
                <li><Link href="/admin" className="font-bold text-blue-700 hover:text-blue-600">تسجيل الدخول</Link></li>
                <li><Link href="/bookings" className="hover:text-blue-600">حجوزاتي</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-display font-bold">الثقة والأمان</p>
              <ul className="mt-2 space-y-1.5 text-base text-muted">
                <li><Link href="/guarantees" className="hover:text-blue-600">الضمانات</Link></li>
                <li><Link href="/about" className="hover:text-blue-600">عن رفيق</Link></li>
                <li><Link href="/faq" className="hover:text-blue-600">الأسئلة الشائعة</Link></li>
                <li><Link href="/contact" className="hover:text-blue-600">تواصل معنا</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-display font-bold">الضمانات</p>
              <p className="mt-2 text-base leading-relaxed text-muted">
                تحقق بالبطاقة والعنوان لحد البيت • عقد استضافة • دفع آمن يُحجز لحد نهاية الاستضافة • تحديث يومي بالصور والفيديو • طوارئ بيطري.
              </p>
            </div>
          </div>
          <p className="border-t border-ice-200 py-4 text-center text-sm text-muted">
            رفيق © 2026 — عمولة المنصة 10% من سعر الاستضافة • جميع الحقوق محفوظة
          </p>
        </footer>
      </body>
    </html>
  );
}
