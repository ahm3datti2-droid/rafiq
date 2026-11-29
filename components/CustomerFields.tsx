import { GOVERNORATES } from "@/lib/data";
import type { UserType } from "@/lib/types";

export interface CustomerFormState {
  fullName: string;
  phone: string;
  email: string;
  userType: UserType;
  governorate: string;
  city: string;
  address: string;
  idLast4: string;
}

export const emptyCustomer: CustomerFormState = {
  fullName: "",
  phone: "",
  email: "",
  userType: "owner",
  governorate: "",
  city: "",
  address: "",
  idLast4: "",
};

const inputCls = "mt-1 w-full rounded-xl border border-cream-200 bg-white px-3 py-2.5 text-sm text-ink";

export default function CustomerFields({
  value,
  onChange,
  showUserType = true,
}: {
  value: CustomerFormState;
  onChange: (patch: Partial<CustomerFormState>) => void;
  showUserType?: boolean;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block sm:col-span-2">
        <span className="text-xs font-bold text-muted">الاسم بالكامل *</span>
        <input required value={value.fullName} onChange={(e) => onChange({ fullName: e.target.value })} placeholder="الاسم الثلاثي" className={inputCls} />
      </label>
      <label className="block">
        <span className="text-xs font-bold text-muted">رقم الموبايل *</span>
        <input required dir="ltr" type="tel" pattern="[0-9+ ]{11,15}" value={value.phone} onChange={(e) => onChange({ phone: e.target.value })} placeholder="01xxxxxxxxx" className={inputCls} />
      </label>
      <label className="block">
        <span className="text-xs font-bold text-muted">البريد الإلكتروني</span>
        <input dir="ltr" type="email" value={value.email} onChange={(e) => onChange({ email: e.target.value })} placeholder="name@email.com" className={inputCls} />
      </label>
      {showUserType && (
        <label className="block">
          <span className="text-xs font-bold text-muted">نوع الحساب *</span>
          <select value={value.userType} onChange={(e) => onChange({ userType: e.target.value as UserType })} className={inputCls}>
            <option value="owner">صاحب حيوان</option>
            <option value="host">مضيف</option>
            <option value="both">صاحب حيوان ومضيف</option>
          </select>
        </label>
      )}
      <label className="block">
        <span className="text-xs font-bold text-muted">المحافظة *</span>
        <select required value={value.governorate} onChange={(e) => onChange({ governorate: e.target.value })} className={inputCls}>
          <option value="">اختار المحافظة</option>
          {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="text-xs font-bold text-muted">المدينة / المنطقة *</span>
        <input required value={value.city} onChange={(e) => onChange({ city: e.target.value })} placeholder="مثال: مدينة نصر" className={inputCls} />
      </label>
      <label className="block">
        <span className="text-xs font-bold text-muted">العنوان بالتفصيل</span>
        <input value={value.address} onChange={(e) => onChange({ address: e.target.value })} placeholder="الشارع، رقم العمارة، الدور" className={inputCls} />
      </label>
      <label className="block sm:col-span-2">
        <span className="text-xs font-bold text-muted">آخر 4 أرقام من البطاقة (للتوثيق) *</span>
        <input required dir="ltr" pattern="[0-9]{4}" maxLength={4} value={value.idLast4} onChange={(e) => onChange({ idLast4: e.target.value.replace(/\D/g, "") })} placeholder="مثال: 1234" className={inputCls} />
        <span className="mt-1 block text-[11px] text-muted">بنطلب آخر 4 أرقام بس في التسجيل، وصورة البطاقة الكاملة بتتطلب عند التوثيق قبل أول حجز.</span>
      </label>
    </div>
  );
}
