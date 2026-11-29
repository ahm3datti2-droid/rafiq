-- رفيق — تنظيف البيانات التجريبية القديمة (يُشغَّل مرة واحدة فقط)
-- Supabase Dashboard → SQL Editor → New query → الصق هذا الملف كاملاً → Run
-- يحذف كل الصفوف التجريبية من الجداول (المضيفون والحيوانات والحجوزات
-- والتقييمات والتحديثات اليومية)، سواء كانت بيانات الملف القديم
-- أو أي صفوف أُضيفت أثناء التجربة.
-- الترتيب مهم: التقييمات والتحديثات أولاً لأنها تشير لجداول أخرى.
-- جدول العملاء (customers) فاضي أصلاً — لا يوجد فيه بيانات تجريبية.
-- بعد التنظيف، شغّل supabase/schema.sql (آمن فوق الجداول الموجودة)
-- ثم ضع متغيرات البيئة في Vercel وأعد النشر.

delete from public.reviews;
delete from public.daily_updates;
delete from public.bookings;
delete from public.pets;
delete from public.hosts;
delete from public.customers;
