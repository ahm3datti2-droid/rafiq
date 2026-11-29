import Link from "next/link";
import type { Host } from "@/lib/types";
import { typeLabel } from "@/lib/data";

export function VerifiedBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
      ✓ {label}
    </span>
  );
}

export default function HostCard({ host }: { host: Host }) {
  return (
    <Link
      href={`/hosts/${host.id}`}
      className="block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-md hover:ring-teal-300"
    >
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={host.homePhoto} alt={`بيت ${host.name}`} className="h-44 w-full object-cover" />
        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-teal-800 shadow">
          {host.pricePerDay} ج.م / اليوم
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">{host.name}</h3>
            <p className="text-sm text-slate-500">
              {host.governorate} — {host.city}، {host.area}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-amber-50 px-2 py-1 text-sm font-bold text-amber-700 ring-1 ring-amber-200">
            ★ {host.rating.toFixed(1)} ({host.reviewsCount})
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{host.about}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {host.accepts.map((t) => (
            <span key={t} className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800 ring-1 ring-teal-200">
              يقبل: {typeLabel(t) === "قطة" ? "قطط" : "كلاب"}
            </span>
          ))}
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
            خبرة {host.experienceYears} سنوات
          </span>
          {host.demo && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">
              مثال تجريبي
            </span>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {host.idVerified && <VerifiedBadge label="بطاقة موثّقة" />}
          {host.addressVerified ? (
            <VerifiedBadge label="عنوان موثّق" />
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200">
              العنوان قيد التوثيق
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
