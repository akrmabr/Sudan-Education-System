import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { completeLesson } from "@/app/courses/actions";

type Props = { params: Promise<{ courseId: string; lessonId: string }> };

export default async function LessonViewer({ params, searchParams }: Props & { searchParams: Promise<{ saved?: string }> }) {
  const { courseId, lessonId } = await params;
  const query = await searchParams;
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  const { data: lesson } = await db.from("lessons")
    .select("id,title,summary,content,media_url,duration_seconds,is_preview,section_id,course_sections!inner(course_id,title)")
    .eq("id", lessonId).eq("is_published", true).maybeSingle();
  const section = Array.isArray(lesson?.course_sections) ? lesson.course_sections[0] : lesson?.course_sections;
  if (!lesson || section?.course_id !== courseId) notFound();

  const { data: enrollment } = await db.from("enrollments").select("id")
    .eq("course_id", courseId).eq("learner_id", user.id).maybeSingle();
  if (!enrollment && !lesson.is_preview) redirect(`/courses/${courseId}`);

  const { data: progress } = await db.from("lesson_progress").select("completed")
    .eq("learner_id", user.id).eq("lesson_id", lessonId).maybeSingle();

  return <main dir="rtl" className="mx-auto max-w-4xl p-6">
    <Link href={`/courses/${courseId}`} className="font-bold text-forest">← العودة إلى محتوى الدورة</Link>
    <p className="mt-8 text-sm text-slate-500">{section?.title}</p>
    <h1 className="mt-2 text-3xl font-black">{lesson.title}</h1>
    {lesson.summary && <p className="mt-3 leading-8 text-slate-600">{lesson.summary}</p>}
    {lesson.media_url && <div className="mt-7 overflow-hidden rounded-2xl bg-black">
      <video controls playsInline preload="metadata" className="aspect-video w-full" src={lesson.media_url}>
        عذراً، متصفحك لا يدعم تشغيل الفيديو.
      </video>
    </div>}
    {lesson.content && <article className="mt-7 whitespace-pre-wrap rounded-2xl bg-white p-6 leading-9 shadow-sm">{lesson.content}</article>}
    {!lesson.media_url && !lesson.content && <p className="mt-7 rounded-2xl border border-dashed p-8 text-slate-500">محتوى هذا الدرس لم يُرفع بعد.</p>}
    {query.saved === "1" && <p className="mt-5 text-sm font-bold text-emerald-700">تم حفظ تقدمك في هذا الدرس.</p>}
    {query.saved === "0" && <p className="mt-5 text-sm font-bold text-red-600">تعذر حفظ التقدم. حاول مرة أخرى.</p>}
    <form action={completeLesson} className="mt-7">
      <input type="hidden" name="courseId" value={courseId}/>
      <input type="hidden" name="lessonId" value={lessonId}/>
      <button className="rounded-xl bg-forest px-6 py-3 font-bold text-white">{progress?.completed ? "تم إكمال الدرس ✓" : "وضع علامة: أكملت الدرس"}</button>
    </form>
  </main>;
}
