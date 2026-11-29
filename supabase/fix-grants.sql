-- رفيق — إصلاح صلاحيات PostgREST (GRANTs) — يُشغَّل وحده من Supabase Dashboard:
--   SQL Editor → New query → الصق هذا الملف كاملاً → Run
-- المشروع: https://gonwnriwcnequxsppskl.supabase.co (ref gonwnriwcnequxsppskl)
--
-- السبب: ملف supabase/schema.sql كان فيه سياسات RLS فقط، بدون أي GRANT.
-- RLS وحدها لا تكفي: PostgREST (واجهة الـ API التي يناديها الموقع بمفتاح anon)
-- يحتاج GRANT صريحاً على الجداول حتى يصل إليها أصلاً. بدونها كل قراءة/كتابة
-- من الموقع تفشل بصمت (خطأ 42501 permission denied) حتى لو السياسات تسمح —
-- وهذا كان سبب فشل التسجيل الحي 2026-11-29 («تعذّر حفظ التسجيل — اتأكد من
-- رقم الموبايل وحاول تاني») رغم أن فحص SQL Editor أظهر الجداول فاضية وسليمة،
-- لأن SQL Editor يعمل كمستخدم postgres فيتجاوز RLS والصلاحيات.
-- بعد تشغيل هذا الملف: جرّب التسجيل من https://rafiq-eg.vercel.app/register
-- مرة تانية — لازم ينجح وتظهر رسالة «أهلاً بيك في رفيق».
-- آمن للتكرار: GRANT يعيد منح نفس الصلاحية دون ضرر.
-- نفس هذه الأوامر موجودة أيضاً في آخر supabase/schema.sql.

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.customers to anon, authenticated;
grant select, insert, update, delete on public.hosts to anon, authenticated;
grant select, insert, update, delete on public.pets to anon, authenticated;
grant select, insert, update, delete on public.bookings to anon, authenticated;
grant select, insert, update, delete on public.reviews to anon, authenticated;
grant select, insert, update, delete on public.daily_updates to anon, authenticated;
