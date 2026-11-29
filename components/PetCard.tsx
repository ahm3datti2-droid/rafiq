import Link from "next/link";
import type { Pet } from "@/lib/types";
import { formatDate, typeLabel } from "@/lib/data";

export default function PetCard({ pet }: { pet: Pet }) {
  return (
    <Link
      href={`/pets/${pet.id}`}
      className="block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-md hover:ring-teal-300"
    >
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pet.photo} alt={pet.name} className="h-44 w-full object-cover" />
        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-teal-800 shadow">
          {typeLabel(pet.type)} — {pet.breed}
        </span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">{pet.name}</h3>
            <p className="text-sm text-slate-500">
              {pet.governorate} — {pet.city} • {pet.age} • {pet.gender}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-teal-50 px-2 py-1 text-sm font-bold text-teal-800 ring-1 ring-teal-200">
            {pet.dailyBudget} ج.م / اليوم
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{pet.about}</p>
        <p className="mt-3 text-sm font-bold text-slate-700">
          من {formatDate(pet.from)} إلى {formatDate(pet.to)}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
            صاحبها: {pet.ownerName}
          </span>
          {pet.demo && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">
              مثال تجريبي
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
