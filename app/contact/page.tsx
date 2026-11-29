"use client";

import { useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const inputCls = "mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink";

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-bold text-ink">تواصل معنا</h1>
      <p className="mt-1 text-base leading-relaxed text-muted">
        عندك سؤال عن حجز، أو شكوى عن استضافة، أو اقتراح لتحسين رفيق؟ ابعت رسالتك،
        وفريق رفيق هيرد عليك على رقمك.
      </p>
      <a
        href="https://wa.me/201211604735"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex items-center gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ice-200 hover:ring-blue-300"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden>
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </span>
        <span>
          <span className="block font-display text-lg font-bold text-ink">تواصل واتساب</span>
          <span className="block text-base text-muted" dir="ltr">01211604735</span>
        </span>
      </a>
      <a
        href="https://web.facebook.com/rafiiqqq"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex items-center gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ice-200 hover:ring-blue-300"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1877F2] text-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden>
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
          </svg>
        </span>
        <span>
          <span className="block font-display text-lg font-bold text-ink">صفحتنا على فيسبوك</span>
          <span className="block text-base text-muted">ابعت لنا رسالة على فيسبوك — facebook.com/rafiiqqq</span>
        </span>
      </a>
      {done ? (
        <div className="mt-6 rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-ice-200">
          <h2 className="font-display text-xl font-bold text-ink">رسالتك اتبعتت، {name}</h2>
          <p className="mt-2 text-base text-muted">هنرد عليك على رقم {phone} في أقرب وقت.</p>
          <Link href="/" className="mt-4 inline-block rounded-full bg-blue-600 px-5 py-3 text-base font-semibold text-white">رجوع للرئيسية</Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
          }}
          className="mt-6 space-y-3 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ice-200"
        >
          <label className="block">
            <span className="text-sm font-bold text-muted">الاسم *</span>
            <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-muted">رقم الموبايل *</span>
            <input required dir="ltr" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
          </label>
          <label className="block">
            <span className="text-sm font-bold text-muted">رسالتك *</span>
            <textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="اكتب سؤالك أو شكواك..." className={inputCls} />
          </label>
          <button className="w-full rounded-full bg-blue-600 py-3.5 text-base font-semibold text-white shadow hover:bg-blue-700">
            ابعت الرسالة
          </button>
        </form>
      )}
      <div className="mt-6 rounded-3xl bg-blue-600 p-6 text-white shadow-xl">
        <h2 className="font-display text-lg font-bold text-white!">طوارئ أثناء استضافة؟</h2>
        <p className="mt-1 text-base leading-relaxed text-white">
          لو حيوانك في استضافة حالياً وحصل طارئ، تواصل مع المضيف مباشرة من صفحة الحجز،
          ومع الدكتور البيطري المسجّل في العقد فوراً.
        </p>
      </div>
    </div>
  );
}
