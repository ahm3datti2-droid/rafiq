import Link from "next/link";
import type { Pet } from "@/lib/types";
import { formatDate, typeLabel } from "@/lib/data";
import { photoForPet } from "@/lib/photos";

export default function PetCard({ pet }: { pet: Pet }) {
  const img = photoForPet(pet.type, pet.id, pet.photo);
  return (
    <Link
      href={`/pets/${pet.id}`}
      className="block overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-cream-200 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-coral-500/40"
    >
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={pet.name} className="h-48 w-full object-cover" loading="lazy" />
        <span className="absolute right-3 top-3 rounded-full bg-pink-100 px-3 py-1 text-base font-extrabold text-ink shadow ring-1 ring-pink-500/40">
          {typeLabel(pet.type)} — {pet.breed}
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-ink">{pet.name}</h3>
            <p className="text-base text-muted">
              {pet.governorate} — {pet.city} • {pet.age} • {pet.gender}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-coral-50 px-2 py-1 text-base font-extrabold text-coral-700 ring-1 ring-coral-100">
            {pet.dailyBudget} ج.م / اليوم
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-base leading-relaxed text-muted">{pet.about}</p>
        <p className="mt-3 text-base font-bold text-ink">
          من {formatDate(pet.from)} إلى {formatDate(pet.to)}
        </p>
        <p className="mt-2 text-sm font-bold text-muted">صاحب الحيوان: {pet.ownerName}</p>
      </div>
    </Link>
  );
}
