import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addLesson, addSection } from "../../actions";

type Props = { params: Promise<{ courseId: string }>; searchParams: Promise<{ created?: string; section?: string; lesson?: string; error?: string }> };

export default async function ManageCourse({ params, searchParams }: Props) {
  const { courseId } = await params;
  const query = await searchParams;
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: role }, { data: membership }] = await Promise.all([
    db.from("user_roles").select("role").eq("user_id", user.id)
      .in("role", ["instructor", "organization_admin", "platform_admin"]).limit(1).maybeSingle(),
    db.from("organization_members").select("organization_id")
      .eq("user_id", user.id).in("member_role", ["owner", "admin", "instructor"]).limit(1).maybeSingle(),
  ]);
  if (!role && !membership) redirect("/dashboard");
  const { data: course } = await db.from("courses").select("id,title,status")
    .eq("id", courseId).eq("instructor_id", user.id).maybeSingle();
  if (!course) notFound();
  const { data: sections } = await db.from("course_sections")
    .select("id,title,sort_order,lessons(id,title,lesson_type,is_published,sort_order)")
    .eq("course_id", courseId).order("sort_order");

  return <main dir="rtl" className="mx-auto max-w-5xl p-6">
    <Link href="/instructor" className="font-bold text-forest">← لوحة المحاضر</Link>
    <section className="mt-7 rounded-3xl bg-ink p-7 text-white">
      <p className="text-sm text-emerald-200">إدارة الدورة · {course.status}</p>
      <h1 className="mt-2 text-3xl font-black">{course.title}</h1>
      <p className="mt-3 text-sm text-emerald-100">أضف هيكل الدورة ومحتواها. تُنشأ الدروس كمسودات ولا تظهر للطلاب قبل النشر.</p><Link href={`/instructor/courses/${courseId}/assessments`} className="mt-5 inline-flex rounded-xl bg-white px-5 py-3 font-bold text-ink">إدارة الاختبارات والتقييمات</Link>
    </section>
    {query.created && <p className="mt-4 text-emerald-700">تم إنشاء الدورة بنجاح.</p>}
    {query.section && <p className="mt-4 text-emerald-700">تمت إضافة الوحدة.</p>}
    {query.lesson && <p className="mt-4 text-emerald-700">تمت إضافة الدرس كمسودة.</p>}
    {query.error && <p className="mt-4 text-red-600">تعذر حفظ البيانات. تحقق من الحقول وحاول مرة أخرى.</p>}
    <section className="mt-7 rounded-2xl border bg-white p-6">
      <h2 className="text-xl font-black">إضافة وحدة تعليمية</h2>
      <form action={addSection} className="mt-4 flex flex-wrap gap-3">
        <input type="hidden" name="courseId" value={courseId}/>
        <input required name="title" maxLength={160} placeholder="اسم الوحدة" className="min-w-0 flex-1 rounded-xl border p-3"/>
        <button className="rounded-xl bg-forest px-5 py-3 font-bold text-white">إضافة الوحدة</button>
      </form>
    </section>
    <section className="mt-8 space-y-5">
      <h2 className="text-xl font-black">هيكل الدورة</h2>
      {!sections?.length && <p className="rounded-2xl border border-dashed p-7 text-slate-500">ابدأ بإضافة أول وحدة.</p>}
      {sections?.map(section => <article key={section.id} className="rounded-2xl border bg-white p-5">
        <h3 className="font-black">{section.sort_order}. {section.title}</h3>
        <div className="mt-3 space-y-2">{(section.lessons || []).sort((a,b) => a.sort_order-b.sort_order).map(lesson =>
          <div key={lesson.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm">
            <span>{lesson.title} · {lesson.lesson_type}</span>
            <span className="text-xs text-slate-500">{lesson.is_published ? "منشور" : "مسودة"}</span>
          </div>
        )}</div>
        <details className="mt-4 rounded-xl border p-4">
          <summary className="cursor-pointer font-bold text-forest">إضافة درس لهذه الوحدة</summary>
          <form action={addLesson} className="mt-4 grid gap-3">
            <input type="hidden" name="courseId" value={courseId}/>
            <input type="hidden" name="sectionId" value={section.id}/>
            <input required name="title" maxLength={180} placeholder="عنوان الدرس" className="rounded-lg border p-3"/>
            <select name="lessonType" className="rounded-lg border p-3"><option value="article">مقال / نص</option><option value="video">فيديو</option><option value="document">ملف / مستند</option><option value="live">محاضرة مباشرة</option><option value="quiz">اختبار</option><option value="assignment">واجب</option></select>
            <input name="mediaUrl" type="url" placeholder="رابط الفيديو أو الملف (HTTPS)" className="rounded-lg border p-3"/>
            <input name="summary" maxLength={500} placeholder="ملخص قصير" className="rounded-lg border p-3"/>
            <textarea name="content" rows={5} maxLength={50000} placeholder="محتوى الدرس النصي" className="rounded-lg border p-3"/>
            <button className="rounded-lg bg-forest p-3 font-bold text-white">حفظ الدرس كمسودة</button>
          </form>
        </details>
      </article>)}
    </section>
  </main>;
}
