import Link from "next/link";

export default function EmptyState({
  title,
  text,
  ctaLabel,
  ctaHref,
  image,
  imagePosition = "object-center",
}: {
  title: string;
  text: string;
  ctaLabel?: string;
  ctaHref?: string;
  image?: string;
  // موضع الصورة داخل البانر — مهم عشان راس الحيوان متتقصّش في العرض العريض
  imagePosition?: string;
}) {
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ice-200">
      {image && (
        <div className="px-6 pt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className={`mx-auto h-60 w-full max-w-lg rounded-3xl object-cover ${imagePosition}`} />
        </div>
      )}
      <div className="px-6 py-10 text-center">
        <p className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl text-blue-600">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7" aria-hidden>
            <path d="M12 13.5c-2.6 0-5.5 1.1-5.5 3.2 0 1.5 1.2 2.3 2.7 2.3 1 0 1.7-.4 2.8-.4s1.8.4 2.8.4c1.5 0 2.7-.8 2.7-2.3 0-2.1-2.9-3.2-5.5-3.2ZM6.5 8.5c1.2 0 2.2-1.3 2.2-2.8S7.7 3 6.5 3 4.3 4.2 4.3 5.7s1 2.8 2.2 2.8Zm11 0c1.2 0 2.2-1.3 2.2-2.8S18.7 3 17.5 3s-2.2 1.2-2.2 2.7 1 2.8 2.2 2.8ZM12 12.2c1.5 0 2.7-1.5 2.7-3.3S13.5 5.5 12 5.5 9.3 7 9.3 8.9s1.2 3.3 2.7 3.3Z" />
          </svg>
        </p>
        <h3 className="mt-4 text-xl font-semibold text-ink">{title}</h3>
        <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-muted">{text}</p>
        {ctaLabel && ctaHref && (
          <Link
            href={ctaHref}
            className="mt-5 inline-block rounded-full bg-blue-600 px-7 py-3.5 text-base font-semibold text-white shadow hover:bg-blue-700"
          >
            {ctaLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
