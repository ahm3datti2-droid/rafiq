import type { Metadata } from "next";
import Link from "next/link";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export const metadata: Metadata = {
  title: "رفيق — استضافة مؤقتة للقطط والكلاب في كل مصر",
  description:
    "سافر وانت مطمّن، أليفك مع رفيق. استضافة مؤقتة للقطط والكلاب في بيت مضيف موثّق بالبطاقة والعنوان، بعقد استضافة ودفع آمن وتحديث يومي بالصور والفيديو.",
  icons: { icon: "/favicon.svg" },
};

const NAV = [
  { href: "/hosts", label: "المضيفون" },
  { href: "/pets", label: "حيوانات محتاجة استضافة" },
  { href: "/new-pet", label: "اعرض حيوانك" },
  { href: "/become-host", label: "ابقى مضيف" },
  { href: "/bookings", label: "حجوزاتي" },
  { href: "/guarantees", label: "الضمانات" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.variable} min-h-screen font-sans antialiased`}>
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 text-xl text-white">🐾</span>
              <span className="leading-tight">
                <span className="block text-xl font-extrabold text-teal-800">رفيق</span>
                <span className="block text-[11px] font-bold text-amber-600">سافر وانت مطمّن، أليفك مع رفيق</span>
              </span>
            </Link>
            <nav className="hidden items-center gap-1 lg:flex">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="rounded-full px-3 py-2 text-sm font-bold text-slate-700 hover:bg-teal-50 hover:text-teal-800">
                  {item.label}
                </Link>
              ))}
            </nav>
            <Link href="/new-pet" className="rounded-full bg-amber-500 px-4 py-2 text-sm font-extrabold text-white shadow hover:bg-amber-600">
              اعرض حيوانك
            </Link>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 lg:hidden">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-6">{children}</main>

        <footer className="mt-10 border-t border-slate-200 bg-white">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3">
            <div>
              <p className="text-lg font-extrabold text-teal-800">🐾 رفيق</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                استضافة مؤقتة للقطط والكلاب في بيت مضيف موثّق، في كل محافظات مصر.
              </p>
            </div>
            <div>
              <p className="font-extrabold text-slate-900">روابط سريعة</p>
              <ul className="mt-2 space-y-1 text-sm text-slate-600">
                <li><Link href="/hosts" className="hover:text-teal-700">تصفّح المضيفين</Link></li>
                <li><Link href="/pets" className="hover:text-teal-700">حيوانات محتاجة استضافة</Link></li>
                <li><Link href="/guarantees" className="hover:text-teal-700">الضمانات والأمان</Link></li>
                <li><Link href="/bookings" className="hover:text-teal-700">حجوزاتي</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-extrabold text-slate-900">الضمانات</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                تحقق بالبطاقة والعنوان لحد البيت • عقد استضافة • دفع آمن يُحجز لحد نهاية الاستضافة • تحديث يومي بالصور والفيديو • طوارئ بيطري.
              </p>
            </div>
          </div>
          <p className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
            رفيق © 2026 — عمولة المنصة 10% من سعر الاستضافة.
          </p>
        </footer>
      </body>
    </html>
  );
}
