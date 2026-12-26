import { createClient } from "@/lib/supabase/server";
import { deleteLiveSession, saveLiveSession } from "../actions";

type P = { searchParams: Promise<{ saved?: string; deleted?: string; error?: string }> };

export default async function Sessions({ searchParams }: P) {
  const p = await searchParams;
  const db = await createClient();
  const [{ data: courses }, { data: sessions }] = await Promise.all([
    db.from("courses").select("id,title").order("title"),
    db.from("live_sessions").select("id,course_id,title,starts_at,ends_at,status,meeting_url").order("starts_at", { ascending: false }).limit(100),
  ]);

  return (
    <>
      <h1 className="text-3xl font-black">الفصول المباشرة</h1>
      <p className="mt-2 text-sm text-slate-500">جدولة لقاءات مباشرة وربطها بالدورات.</p>
      {(p.saved || p.deleted) && <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-emerald-800">تم تنفيذ العملية.</p>}
      {p.error && <p className="mt-3 text-red-600">تعذر حفظ الفصل. تحقق من الرابط والتواريخ.</p>}
      <form action={saveLiveSession} className="mt-6 grid gap-3 rounded-2xl border bg-white p-5 md:grid-cols-2">
        <h2 className="font-black md:col-span-2">جدولة فصل جديد</h2>
        <select required name="course_id" className="rounded-xl border p-3">
          <option value="">اختر الدورة</option>
          {courses?.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
        <input required name="title" placeholder="عنوان الفصل" className="rounded-xl border p-3" />
        <input required type="datetime-local" name="starts_at" className="rounded-xl border p-3" />
        <input required type="datetime-local" name="ends_at" className="rounded-xl border p-3" />
        <input required type="url" name="meeting_url" placeholder="رابط الاجتماع https://" className="rounded-xl border p-3 md:col-span-2" />
        <textarea name="description" placeholder="تفاصيل اللقاء" className="rounded-xl border p-3 md:col-span-2" />
        <button className="rounded-xl bg-[#11645a] p-3 font-bold text-white md:col-span-2">جدولة الفصل</button>
      </form>
      <div className="mt-5 space-y-3">
        {sessions?.map((session) => (
          <article key={session.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4">
            <div>
              <b>{session.title}</b>
              <p className="text-sm text-slate-500">{courses?.find((course) => course.id === session.course_id)?.title ?? "دورة غير محددة"}</p>
              <p className="text-xs text-slate-400">{new Date(session.starts_at).toLocaleString("ar-SD")} · {session.status}</p>
              <a href={session.meeting_url} target="_blank" rel="noreferrer" className="text-xs text-emerald-800 underline">رابط اللقاء</a>
            </div>
            <form action={deleteLiveSession}>
              <input type="hidden" name="id" value={session.id} />
              <button className="text-sm text-red-600">حذف</button>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
