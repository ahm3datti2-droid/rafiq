// رفع صورة من جهاز المستخدم إلى باكت pet-photos في Supabase Storage،
// مع إمكانية لصق رابط صورة كبديل. يرجع رابط الصورة العام عبر onChange.
"use client";

import { useRef, useState } from "react";
import { uploadPetPhoto } from "@/lib/supabase";

const inputCls = "mt-1 w-full rounded-xl border border-ice-200 bg-white px-3 py-2.5 text-base text-ink";

export default function PhotoUpload({
  label,
  folder,
  value,
  onChange,
}: {
  label: string;
  folder: "pets" | "hosts";
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("اختار ملف صورة (JPG أو PNG).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("حجم الصورة أكبر من 5 ميجا — اختار صورة أصغر.");
      return;
    }
    setError("");
    setUploading(true);
    const url = await uploadPetPhoto(file, folder);
    setUploading(false);
    if (!url) {
      setError("تعذّر رفع الصورة — اتأكد من اتصالك، أو الصق رابط صورة بدلها.");
      return;
    }
    onChange(url);
  }

  return (
    <div>
      <span className="text-sm font-bold text-muted">{label}</span>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="معاينة الصورة" className="mt-2 h-40 w-full rounded-2xl object-cover ring-1 ring-ice-200" />
      ) : null}
      <div className="mt-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="rounded-full bg-ice-100 px-5 py-2.5 text-base font-semibold text-ink hover:bg-ice-200 disabled:opacity-60"
        >
          {uploading ? "جارٍ رفع الصورة..." : "ارفع صورة من جهازك"}
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
      </div>
      <input
        dir="ltr"
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="أو الصق رابط صورة https://..."
        className={inputCls}
      />
      {error && <p className="mt-2 rounded-xl bg-red-50 px-4 py-3 text-base font-bold text-red-700 ring-1 ring-red-200">{error}</p>}
    </div>
  );
}
