import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createLiveSession, updateLiveSessionStatus } from "./actions";

export default async function LiveSessions({searchParams}:{searchParams:Promise<{error?:string;created?:string;updated?:string}>}) {
 const params=await searchParams;
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 if(!user) redirect("/login");
 const [{data:courses},{data:sessions,error}]=await Promise.all([
  db.from("courses").select("id,title").eq("instructor_id",user.id).order("created_at",{ascending:false}),
  db.from("live_sessions").select("id,course_id,title,description,starts_at,ends_at,meeting_url,status,courses(title)").eq("instructor_id",user.id).order("starts_at",{ascending:false}).limit(100)
 ]);
 return <main dir="rtl" className="mx-auto max-w-5xl p-6">
  <header className="flex items-center justify-between"><Link href="/instructor" className="font-bold text-forest">لوحة المحاضر</Link><Link href="/dashboard" className="text-sm">لوحة التحكم</Link></header>
  <h1 className="mt-8 text-3xl font-black">الفصول الافتراضية</h1>
  <p className="mt-2 text-slate-500">أنشئ موعد الحصة وأرفق رابط الاجتماع من خدمة الفيديو التي تستخدمها.</p>
  {params.error&&<p className="mt-4 rounded-xl bg-red-50 p-3 text-red-700">تعذر تنفيذ العملية. راجع البيانات وتأكد من ملكيتك للدورة.</p>}
  {params.created&&<p className="mt-4 rounded-xl bg-emerald-50 p-3 text-emerald-800">تمت جدولة الحصة بنجاح.</p>}
  {params.updated&&<p className="mt-4 rounded-xl bg-emerald-50 p-3 text-emerald-800">تم تحديث حالة الحصة.</p>}
  <section className="mt-6 rounded-2xl border bg-white p-6">
   <h2 className="text-xl font-black">جدولة حصة جديدة</h2>
   {!courses?.length?<p className="mt-3 text-slate-500">أنشئ دورة أولاً حتى تتمكن من جدولة حصة.</p>:
   <form action={createLiveSession} className="mt-5 grid gap-4 md:grid-cols-2">
    <label className="grid gap-2 text-sm font-bold md:col-span-2">الدورة<select required name="courseId" className="rounded-xl border p-3">{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
    <label className="grid gap-2 text-sm font-bold md:col-span-2">عنوان الحصة<input required minLength={3} maxLength={180} name="title" className="rounded-xl border p-3"/></label>
    <label className="grid gap-2 text-sm font-bold">بداية الحصة (توقيت السودان UTC+2)<input required type="datetime-local" name="startsAt" className="rounded-xl border p-3"/></label>
    <label className="grid gap-2 text-sm font-bold">نهاية الحصة<input required type="datetime-local" name="endsAt" className="rounded-xl border p-3"/></label>
    <label className="grid gap-2 text-sm font-bold md:col-span-2">رابط الاجتماع HTTPS<input required type="url" name="meetingUrl" placeholder="https://..." className="rounded-xl border p-3"/></label>
    <label className="grid gap-2 text-sm font-bold md:col-span-2">وصف (اختياري)<textarea name="description" rows={2} maxLength={2000} className="rounded-xl border p-3"/></label>
    <button className="rounded-xl bg-forest px-5 py-3 font-bold text-white md:col-span-2">جدولة الحصة</button>
   </form>}
  </section>
  <section className="mt-9"><h2 className="text-xl font-black">الحصص المجدولة</h2>
   {error?<p className="mt-4 text-red-600">تعذر تحميل الحصص.</p>:!sessions?.length?<p className="mt-4 rounded-2xl border border-dashed p-8 text-slate-500">لا توجد حصص حتى الآن.</p>:
   <div className="mt-4 space-y-3">{sessions.map(s=><article key={s.id} className="rounded-2xl border bg-white p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-black">{s.title}</h3><p className="mt-1 text-sm text-slate-500">{Array.isArray(s.courses)?s.courses[0]?.title:s.courses?.title}</p><p className="mt-2 text-sm">{new Date(s.starts_at).toLocaleString("ar-SD")} – {new Date(s.ends_at).toLocaleTimeString("ar-SD",{hour:"2-digit",minute:"2-digit"})}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{s.status==="scheduled"?"مجدولة":s.status==="cancelled"?"ملغاة":"مكتملة"}</span></div>
    {s.description&&<p className="mt-3 text-sm text-slate-500">{s.description}</p>}
    <div className="mt-4 flex flex-wrap gap-2"><a href={s.meeting_url} target="_blank" rel="noreferrer" className="rounded-lg bg-forest px-4 py-2 text-sm font-bold text-white">فتح رابط الاجتماع</a>
    {s.status==="scheduled"&&<><form action={updateLiveSessionStatus}><input type="hidden" name="sessionId" value={s.id}/><input type="hidden" name="status" value="completed"/><button className="rounded-lg border px-4 py-2 text-sm font-bold">تحديد كمكتملة</button></form><form action={updateLiveSessionStatus}><input type="hidden" name="sessionId" value={s.id}/><input type="hidden" name="status" value="cancelled"/><button className="rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-700">إلغاء</button></form></>}
    </div>
   </article>)}</div>}
  </section>
 </main>;
}
