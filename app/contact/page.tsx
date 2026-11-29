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
