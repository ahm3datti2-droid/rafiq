export type PetType = "cat" | "dog";

export type UserType = "owner" | "host" | "both";

export type VerificationStatus = "pending" | "verified" | "rejected";

export interface Customer {
  id: string;
  authUserId?: string;
  isAdmin?: boolean;
  fullName: string;
  phone: string;
  email: string;
  userType: UserType;
  governorate: string;
  city: string;
  address: string;
  idLast4: string;
  idVerified: boolean;
  verificationStatus: VerificationStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface Host {
  id: string;
  customerId?: string;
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
  status: "pending" | "approved" | "rejected";
  availableFrom: string;
  availableTo: string;
  reviews: Review[];
}

export interface Pet {
  id: string;
  customerId?: string;
  name: string;
  type: PetType;
  breed: string;
  age: string;
  gender: string;
  ownerName: string;
  ownerPhone: string;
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
  status: "open" | "pending" | "approved" | "rejected" | "closed";
}

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Booking {
  id: string;
  customerId?: string;
  hostId: string;
  hostName: string;
  petId?: string;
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
