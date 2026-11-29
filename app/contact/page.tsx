"use client";

import { useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const inputCls = "mt-1 w-full rounded-xl border border-cream-200 bg-white px-3 py-2.5 text-base text-ink";

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-black text-ink">تواصل معنا</h1>
      <p className="mt-1 text-base leading-relaxed text-muted">
        عندك سؤال عن حجز، أو شكوى عن استضافة، أو اقتراح لتحسين رفيق؟ ابعت رسالتك،
        وفريق رفيق هيرد عليك على رقمك.
      </p>
      {done ? (
        <div className="mt-6 rounded-[2rem] bg-white p-8 text-center shadow-sm ring-1 ring-cream-200">
          <h2 className="font-display text-xl font-black text-ink">رسالتك اتبعتت، {name}</h2>
          <p className="mt-2 text-base text-muted">هنرد عليك على رقم {phone} في أقرب وقت.</p>
          <Link href="/" className="mt-4 inline-block rounded-full bg-coral-500 px-5 py-3 text-base font-extrabold text-white">رجوع للرئيسية</Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setDone(true);
          }}
          className="mt-6 space-y-3 rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-cream-200"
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
          <button className="w-full rounded-full bg-coral-500 py-3.5 text-base font-extrabold text-white shadow hover:bg-coral-600">
            ابعت الرسالة
          </button>
        </form>
      )}
      <div className="mt-6 rounded-3xl bg-coral-600 p-6 text-white shadow-xl">
        <h2 className="font-display text-lg font-black text-white!">طوارئ أثناء استضافة؟</h2>
        <p className="mt-1 text-base leading-relaxed text-white">
          لو حيوانك في استضافة حالياً وحصل طارئ، تواصل مع المضيف مباشرة من صفحة الحجز،
          ومع الدكتور البيطري المسجّل في العقد فوراً.
        </p>
      </div>
    </div>
  );
}
