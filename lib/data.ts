// بيانات ثابتة فقط — لا توجد أي بيانات تجريبية في هذا الملف.
// القوائم تبدأ فاضية وتتملي من عملاء حقيقيين مسجّلين في Supabase فقط.

export const GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "الإسماعيلية",
  "بورسعيد",
  "السويس",
  "الدقهلية",
  "الشرقية",
  "الغربية",
  "المنوفية",
  "القليوبية",
  "البحيرة",
  "كفر الشيخ",
  "دمياط",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "الوادي الجديد",
  "مطروح",
  "شمال سيناء",
  "جنوب سيناء",
];

export function typeLabel(t: "cat" | "dog"): string {
  return t === "cat" ? "قطة" : "كلب";
}

export function formatDate(d: string): string {
  if (!d) return "—";
  try {
    return new Date(d + "T00:00:00").toLocaleDateString("ar-EG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return d;
  }
}

export function formatMoney(n: number): string {
  return `${Number(n || 0).toLocaleString("ar-EG")} ج.م`;
}
