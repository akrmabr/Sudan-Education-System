import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { enrollInCourse, requestCoursePayment } from "../actions";

type Props = { params: Promise<{ courseId: string }>; searchParams: Promise<{ payment?: string; enrolled?: string; enrollment?: string }> };

export default async function CourseDetails({ params, searchParams }: Props) {
  const { courseId } = await params;
  const query = await searchParams;
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  const { data: course } = await db.from("courses")
    .select("id,title,subtitle,description,level,price,currency,estimated_minutes,instructor_id")
    .eq("id", courseId).eq("status", "published").maybeSingle();

  if (!course) notFound();

  const { data: sections } = await db.from("course_sections")
    .select("id,title,description,sort_order,lessons(id,title,summary,duration_seconds,sort_order,is_preview,is_published)")
    .eq("course_id", courseId).order("sort_order");

  const { data: enrollment } = user
    ? await db.from("enrollments").select("id,status")
        .eq("course_id", courseId).eq("learner_id", user.id).maybeSingle()
    : { data: null };

  const { data: assessments } = user && enrollment
    ? await db.from("assessments").select("id,title,passing_score").eq("course_id", courseId).eq("is_published", true).order("created_at")
    : { data: [] };

  const lessonIds = (sections || []).flatMap(section =>
    (section.lessons || []).filter(lesson => lesson.is_published).map(lesson => lesson.id)
  );
  const { data: progress } = user && enrollment && lessonIds.length
    ? await db.from("lesson_progress").select("lesson_id,completed")
        .eq("learner_id", user.id).in("lesson_id", lessonIds)
    : { data: [] };
  const completed = new Set((progress || []).filter(x => x.completed).map(x => x.lesson_id));

  return <main dir="rtl" className="mx-auto max-w-5xl p-6">
    <Link href="/courses" className="font-bold text-forest">← جميع الدورات</Link>
    <section className="mt-8 rounded-3xl bg-ink p-8 text-white">
      <p className="text-sm text-emerald-200">دورة تعليمية · {course.level}</p>
      <h1 className="mt-3 text-3xl font-black">{course.title}</h1>
      {course.subtitle && <p className="mt-3 text-emerald-100">{course.subtitle}</p>}
      {course.description && <p className="mt-5 leading-8 text-slate-200">{course.description}</p>}
      <div className="mt-6 flex flex-wrap gap-4 text-sm text-emerald-100">
        <span>{course.estimated_minutes} دقيقة تعليمية</span>
        <span>{Number(course.price) === 0 ? "مجانية" : `${course.price} ${course.currency}`}</span>
      </div>
      {user && <div className="mt-4 space-y-2 text-sm">
        {course.price > 0 && <p className="text-amber-200">الدورة مدفوعة. لن يتم فتح المحتوى قبل تأكيد الدفع.</p>}
      </div>}
      {!user ? <Link href="/login" className="mt-7 inline-block rounded-xl bg-white px-6 py-3 font-bold text-ink">سجّل الدخول للالتحاق</Link>
        : enrollment ? <p className="mt-7 inline-block rounded-xl bg-emerald-900 px-6 py-3 font-bold">أنت مسجل في هذه الدورة</p>
        : Number(course.price) > 0 ? <form action={requestCoursePayment} className="mt-7 grid max-w-xl gap-3">
            <input type="hidden" name="courseId" value={course.id}/>
            <label className="grid gap-2 text-sm font-bold text-white">رقم مرجع التحويل أو ملاحظة الدفع (اختياري)
              <input name="paymentNote" maxLength={240} placeholder="أدخل رقم العملية أو اسم المحوّل" className="rounded-xl border border-white/30 bg-white p-3 text-ink"/>
            </label>
            <button className="w-fit rounded-xl bg-white px-6 py-3 font-bold text-ink">إرسال طلب الدفع للمراجعة</button>
          </form> : <form action={enrollInCourse} className="mt-7">
            <input type="hidden" name="courseId" value={course.id}/>
            <button className="rounded-xl bg-white px-6 py-3 font-bold text-ink">التحق بالدورة الآن</button>
          </form>}
    </section>
    {query.payment === "pending" && <p className="mt-4 rounded-xl bg-amber-50 p-4 text-amber-800">تم تسجيل طلب الدفع. راجع إدارة المنصة لاعتماد التحويل بعد التحقق منه.</p>}
    {query.payment === "required" && <p className="mt-4 rounded-xl bg-amber-50 p-4 text-amber-800">هذه الدورة مدفوعة؛ أرسل طلب الدفع أولاً.</p>}
    {query.payment === "error" && <p className="mt-4 rounded-xl bg-red-50 p-4 text-red-700">تعذر إنشاء طلب الدفع. ربما لديك طلب سابق أو أنك مسجل بالفعل.</p>}
    {query.enrolled === "1" && <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-emerald-800">تم تسجيلك في الدورة بنجاح.</p>}
    {query.enrollment === "error" && <p className="mt-4 rounded-xl bg-red-50 p-4 text-red-700">تعذر إكمال التسجيل. حاول مرة أخرى.</p>}
    <div className="mt-9 flex items-center justify-between">
      <h2 className="text-2xl font-black">محتوى الدورة</h2>
      <span className="text-sm text-slate-500">{completed.size} درس مكتمل</span>
    </div>
    {!sections?.length ? <p className="mt-4 rounded-2xl border border-dashed bg-white p-8 text-slate-500">سيتم إضافة الدروس قريباً.</p>
      : <div className="mt-5 space-y-4">{sections.map((section, index) =>
        <section key={section.id} className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-black">{index + 1}. {section.title}</h3>
          {section.description && <p className="mt-1 text-sm text-slate-500">{section.description}</p>}
          <div className="mt-4 space-y-2">{(section.lessons || []).filter(lesson => lesson.is_published).map(lesson => {
            const accessible = Boolean(enrollment) || lesson.is_preview;
            return <div key={lesson.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
              <div><p className="font-semibold">{lesson.title}</p><p className="mt-1 text-xs text-slate-500">{Math.ceil(lesson.duration_seconds / 60)} دقيقة {lesson.is_preview ? "· معاينة مجانية" : ""}</p></div>
              {completed.has(lesson.id) && <span className="text-xs font-bold text-emerald-700">مكتمل ✓</span>}
              {accessible ? <Link className="shrink-0 rounded-lg bg-forest px-3 py-2 text-sm font-bold text-white" href={`/learn/${course.id}/${lesson.id}`}>فتح الدرس</Link>
                : <span className="text-xs text-slate-400">يتطلب التسجيل</span>}
            </div>;
          })}</div>
        </section>
      )}</div>}
    {enrollment && <section className="mt-10"><div className="flex items-center justify-between gap-3"><h2 className="text-2xl font-black">الاختبارات والتقييمات</h2><Link href="/certificates" className="font-bold text-forest underline">شهاداتي</Link></div>{!assessments?.length ? <p className="mt-4 rounded-2xl border border-dashed p-5 text-slate-500">لا توجد اختبارات منشورة حالياً.</p> : <div className="mt-4 space-y-3">{assessments.map(a => <Link key={a.id} href={`/assessments/${a.id}`} className="flex items-center justify-between rounded-xl border bg-white p-4"><b>{a.title}</b><span className="text-sm text-slate-500">درجة النجاح {a.passing_score}% · بدء الاختبار ←</span></Link>)}</div>}</section>}
  </main>;
}
