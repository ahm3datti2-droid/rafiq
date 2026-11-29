import type { Metadata } from "next";
import Link from "next/link";
import { Readex_Pro, Tajawal } from "next/font/google";
import "./globals.css";

const readex = Readex_Pro({ subsets: ["arabic", "latin"], weight: ["500", "600", "700"], variable: "--font-readex", display: "swap" });
const tajawal = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "500", "700", "800"], variable: "--font-tajawal", display: "swap" });

export const metadata: Metadata = {
  title: "رفيق — استضافة مؤقتة للقطط والكلاب في كل مصر",
  description:
    "سافر وانت مطمّن، أليفك مع رفيق. استضافة مؤقتة للقطط والكلاب في بيت مضيف موثّق بالبطاقة والعنوان، بعقد استضافة ودفع آمن وتحديث يومي بالصور والفيديو.",
  icons: { icon: "/favicon.svg" },
};

const NAV = [
  { href: "/hosts", label: "المضيفون" },
  { href: "/pets", label: "حيوانات محتاجة استضافة" },
  { href: "/register", label: "سجّل كعميل" },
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
      <body className={`${readex.variable} ${tajawal.variable} min-h-screen font-sans antialiased`}>
        <header className="sticky top-0 z-40 border-b border-sand-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-petrol-800 text-white shadow">
                <PawMark className="h-6 w-6" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-2xl font-bold text-petrol-900">رفيق</span>
                <span className="block text-[11px] font-bold text-amber-deep">سافر وانت مطمّن، أليفك مع رفيق</span>
              </span>
            </Link>
            <nav className="hidden items-center gap-1 lg:flex">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="rounded-full px-3 py-2 text-sm font-bold text-ink/80 hover:bg-petrol-50 hover:text-petrol-800">
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <Link href="/register" className="hidden rounded-full bg-petrol-800 px-4 py-2 text-sm font-extrabold text-white shadow hover:bg-petrol-900 sm:inline-block">
                سجّل كعميل
              </Link>
              <Link href="/new-pet" className="rounded-full bg-amber-brand px-4 py-2 text-sm font-extrabold text-white shadow hover:bg-amber-deep">
                اعرض حيوانك
              </Link>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-sand-100 px-4 py-2 lg:hidden">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="shrink-0 rounded-full bg-sand-100 px-3 py-1.5 text-xs font-bold text-ink/80">
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-6">{children}</main>

        <footer className="mt-12 bg-petrol-950 text-white">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-4">
            <div>
              <p className="flex items-center gap-2 font-display text-xl font-bold">
                <PawMark className="h-6 w-6 text-amber-brand" /> رفيق
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                استضافة مؤقتة للقطط والكلاب في بيت مضيف موثّق، في كل محافظات مصر.
              </p>
            </div>
            <div>
              <p className="font-display font-bold">المنصة</p>
              <ul className="mt-2 space-y-1.5 text-sm text-white/70">
                <li><Link href="/hosts" className="hover:text-white">تصفّح المضيفين</Link></li>
                <li><Link href="/pets" className="hover:text-white">حيوانات محتاجة استضافة</Link></li>
                <li><Link href="/register" className="hover:text-white">سجّل كعميل</Link></li>
                <li><Link href="/bookings" className="hover:text-white">حجوزاتي</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-display font-bold">الثقة والأمان</p>
              <ul className="mt-2 space-y-1.5 text-sm text-white/70">
                <li><Link href="/guarantees" className="hover:text-white">الضمانات الثمانية</Link></li>
                <li><Link href="/about" className="hover:text-white">عن رفيق</Link></li>
                <li><Link href="/faq" className="hover:text-white">الأسئلة الشائعة</Link></li>
                <li><Link href="/contact" className="hover:text-white">تواصل معنا</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-display font-bold">الضمانات</p>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                تحقق بالبطاقة والعنوان لحد البيت • عقد استضافة • دفع آمن يُحجز لحد نهاية الاستضافة • تحديث يومي بالصور والفيديو • طوارئ بيطري.
              </p>
            </div>
          </div>
          <p className="border-t border-white/10 py-4 text-center text-xs text-white/50">
            رفيق © 2026 — عمولة المنصة 10% من سعر الاستضافة • جميع الحقوق محفوظة
          </p>
        </footer>
      </body>
    </html>
  );
}
