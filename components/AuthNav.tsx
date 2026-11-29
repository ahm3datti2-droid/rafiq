// عناصر واجهة تعتمد على حالة الدخول — تُستخدم في الهيدر والفوتر.
// الضيف يرى «تسجيل الدخول»، والمسجّل يرى اسمه وزر «تسجيل الخروج».
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOutAccount, useCurrentCustomer } from "@/lib/auth";

export default function AuthNav({ place }: { place: "header" | "footer" }) {
  const router = useRouter();
  const { customer, loading } = useCurrentCustomer();

  if (loading) return null;

  if (!customer) {
    if (place === "header") {
      return (
        <Link href="/login" className="rounded-full bg-blue-600 px-4 py-2 text-base font-bold text-white hover:bg-blue-700">
          تسجيل الدخول
        </Link>
      );
    }
    return (
      <li>
        <Link href="/login" className="hover:text-blue-600">
          تسجيل الدخول
        </Link>
      </li>
    );
  }

  const firstName = customer.fullName.split(" ")[0] || customer.fullName;

  async function logout() {
    await signOutAccount();
    router.refresh();
  }

  if (place === "header") {
    return (
      <>
        <span className="rounded-full bg-ice-100 px-4 py-2 text-base font-bold text-ink">أهلاً، {firstName}</span>
        <button onClick={logout} className="rounded-full bg-white px-4 py-2 text-base font-bold text-red-700 ring-1 ring-red-200 hover:bg-red-50">
          تسجيل الخروج
        </button>
      </>
    );
  }

  return (
    <>
      <li className="font-bold text-ink">أهلاً، {firstName}</li>
      <li>
        <button onClick={logout} className="font-bold text-red-700 hover:underline">
          تسجيل الخروج
        </button>
      </li>
    </>
  );
}
