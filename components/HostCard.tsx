import Link from "next/link";
import type { Host } from "@/lib/types";
import { photoForHome } from "@/lib/photos";

export function VerifiedBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
      ✓ {label}
    </span>
  );
}

export default function HostCard({ host }: { host: Host }) {
  const img = photoForHome(host.id, host.homePhoto);
  return (
    <Link
      href={`/hosts/${host.id}`}
      className="block overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-sand-200 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-petrol-600/40"
    >
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={`بيت ${host.name}`} className="h-48 w-full object-cover" loading="lazy" />
        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-sm font-extrabold text-petrol-800 shadow">
          {host.pricePerDay} ج.م / اليوم
        </span>
        {host.status === "pending" && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-white shadow">
            قيد المراجعة
          </span>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-ink">{host.name}</h3>
            <p className="text-sm text-muted">
              {host.governorate} — {host.city}، {host.area}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-sand-100 px-2 py-1 text-sm font-extrabold text-amber-deep ring-1 ring-sand-200">
            ★ {host.rating.toFixed(1)} ({host.reviewsCount})
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{host.about}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {host.accepts.map((t) => (
            <span key={t} className="rounded-full bg-petrol-50 px-2.5 py-1 text-xs font-bold text-petrol-800 ring-1 ring-petrol-100">
              يقبل: {t === "cat" ? "قطط" : "كلاب"}
            </span>
          ))}
          <span className="rounded-full bg-sand-100 px-2.5 py-1 text-xs font-bold text-muted">
            خبرة {host.experienceYears} سنوات
          </span>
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
