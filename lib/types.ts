export type PetType = "cat" | "dog";

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface Host {
  id: string;
  name: string;
  governorate: string;
  city: string;
  area: string;
  phone: string;
  pricePerDay: number;
  rating: number;
  reviewsCount: number;
  accepts: PetType[];
  experienceYears: number;
  hasOtherPets: boolean;
  hasKids: boolean;
  homeType: string;
  about: string;
  photo: string;
  homePhoto: string;
  idVerified: boolean;
  addressVerified: boolean;
  availableFrom: string;
  availableTo: string;
  reviews: Review[];
  demo?: boolean;
}

export interface Pet {
  id: string;
  name: string;
  type: PetType;
  breed: string;
  age: string;
  gender: string;
  ownerName: string;
  governorate: string;
  city: string;
  from: string;
  to: string;
  dailyBudget: number;
  vaccinations: string;
  food: string;
  habits: string;
  meds: string;
  vetPhone: string;
  about: string;
  photo: string;
  demo?: boolean;
}

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Booking {
  id: string;
  hostId: string;
  hostName: string;
  petName: string;
  petType: PetType;
  ownerName: string;
  ownerPhone: string;
  from: string;
  to: string;
  days: number;
  pricePerDay: number;
  subtotal: number;
  commission: number;
  total: number;
  notes: string;
  status: BookingStatus;
  createdAt: string;
}
