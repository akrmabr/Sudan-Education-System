import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function LearnerLiveSessions() {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  const { data: enrollments } = await db
    .from("enrollments")
    .select("course_id")
    .eq("learner_id", user.id)
    .in("status", ["active", "completed"]);

  const courseIds = [...new Set((enrollments ?? []).map((item) => item.course_id))];
  const { data: courses } = courseIds.length
    ? await db.from("courses").select("id,title").in("id", courseIds)
    : { data: [] };

  const { data: sessions, error } = courseIds.length
    ? await db
        .from("live_sessions")
        .select("id,course_id,title,description,starts_at,ends_at,meeting_url,status")
        .in("course_id", courseIds)
        .eq("status", "scheduled")
        .gte("ends_at", new Date().toISOString())
        .order("starts_at")
        .limit(100)
    : { data: [], error: null };

  return (
    <main dir="rtl" className="mx-auto max-w-5xl p-6">
      <header className="flex items-center justify-between">
        <Link href="/dashboard" className="font-bold text-forest">لوحة المتعلم</Link>
        <Link href="/courses" className="text-sm">الدورات</Link>
      </header>
      <h1 className="mt-8 text-3xl font-black">حصصي الافتراضية</h1>
      <p className="mt-2 text-slate-500">المواعيد وروابط الاجتماعات الخاصة بالدورات المسجل فيها.</p>
      {error ? (
        <p className="mt-5 text-red-600">تعذر تحميل الحصص.</p>
      ) : !sessions?.length ? (
        <p className="mt-5 rounded-2xl border border-dashed p-10 text-center text-slate-500">لا توجد حصص قادمة لدوراتك حالياً.</p>
      ) : (
        <div className="mt-6 space-y-3">
          {sessions.map((session) => (
            <article key={session.id} className="rounded-2xl border bg-white p-5">
              <h2 className="font-black">{session.title}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {courses?.find((course) => course.id === session.course_id)?.title}
              </p>
              <p className="mt-3 text-sm font-semibold">
                {new Date(session.starts_at).toLocaleString("ar-SD", { dateStyle: "full", timeStyle: "short" })}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                تنتهي: {new Date(session.ends_at).toLocaleTimeString("ar-SD", { hour: "2-digit", minute: "2-digit" })}
              </p>
              {session.description && <p className="mt-3 text-sm text-slate-600">{session.description}</p>}
              <a href={session.meeting_url} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-xl bg-forest px-5 py-3 font-bold text-white">
                الانضمام للاجتماع
              </a>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
