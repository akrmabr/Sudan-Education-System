import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createCourse } from "./actions";

export default async function InstructorHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: role }, { data: memberships }] = await Promise.all([
    db.from("user_roles").select("role").eq("user_id", user.id)
      .in("role", ["instructor", "organization_admin", "platform_admin"]).limit(1).maybeSingle(),
    db.from("organization_members").select("organization_id,member_role,organizations(name)")
      .eq("user_id", user.id).in("member_role", ["owner", "admin", "instructor"]),
  ]);
  if (!role && !memberships?.length) redirect("/dashboard");

  const { data: courses, error } = await db.from("courses")
    .select("id,title,status,created_at")
    .eq("instructor_id", user.id).order("created_at", { ascending: false });

  return <main dir="rtl" className="mx-auto max-w-6xl p-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Link href="/" className="font-black text-forest">SUDAN EDUCATION</Link>
      <nav className="flex gap-4 text-sm font-bold"><Link href="/dashboard">لوحة المتعلم</Link><Link href="/courses">الدورات</Link><Link href="/instructor/payments">طلبات الدفع</Link><Link href="/instructor/live-sessions">الفصول الافتراضية</Link></nav>
    </header>
    <section className="mt-9 rounded-3xl bg-ink p-8 text-white">
      <p className="text-emerald-200">مساحة التدريس</p>
      <h1 className="mt-2 text-3xl font-black">إدارة دوراتك التعليمية</h1>
      <p className="mt-3 text-emerald-100">أنشئ دورة، أضف الوحدات والدروس، وجهّز المحتوى للنشر.</p>
    </section>
    <section className="mt-8 rounded-2xl border bg-white p-6">
      <h2 className="text-xl font-black">إنشاء دورة جديدة</h2>
      {query.error && <p className="mt-3 text-sm text-red-600">تعذر إنشاء الدورة. راجع البيانات وحاول مجدداً.</p>}
      <form action={createCourse} className="mt-5 grid gap-4 md:grid-cols-2">
        {memberships?.length ? <label className="grid gap-2 text-sm font-bold">المؤسسة التابعة لها الدورة<select name="organizationId" required className="rounded-xl border p-3 font-normal"><option value="">اختر المؤسسة</option>{memberships.map(m => { const org = Array.isArray(m.organizations) ? m.organizations[0] : m.organizations; return org ? <option key={m.organization_id} value={m.organization_id}>{org.name}</option> : null; })}</select></label> : <input type="hidden" name="organizationId" value=""/>}
        <label className="grid gap-2 text-sm font-bold">اسم الدورة<input required minLength={4} maxLength={160} name="title" className="rounded-xl border p-3 font-normal" placeholder="مثال: أساسيات البرمجة"/></label>
        <label className="grid gap-2 text-sm font-bold">الرابط المختصر (اختياري)<input name="slug" maxLength={80} className="rounded-xl border p-3 font-normal" placeholder="programming-basics"/></label>
        <label className="grid gap-2 text-sm font-bold">عنوان فرعي<input name="subtitle" maxLength={200} className="rounded-xl border p-3 font-normal"/></label>
        <label className="grid gap-2 text-sm font-bold">المستوى<select name="level" className="rounded-xl border p-3 font-normal"><option value="beginner">مبتدئ</option><option value="intermediate">متوسط</option><option value="advanced">متقدم</option><option value="all">جميع المستويات</option></select></label>
        <label className="grid gap-2 text-sm font-bold md:col-span-2">وصف الدورة<textarea name="description" rows={3} maxLength={5000} className="rounded-xl border p-3 font-normal"/></label>
        <button className="rounded-xl bg-forest px-5 py-3 font-bold text-white md:col-span-2">إنشاء كمسودة</button>
      </form>
    </section>
    <section className="mt-9">
      <h2 className="text-xl font-black">دوراتي ({courses?.length || 0})</h2>
      {error ? <p className="mt-4 text-red-600">تعذر تحميل الدورات.</p> : !courses?.length ?
        <p className="mt-4 rounded-2xl border border-dashed p-8 text-slate-500">لم تنشئ أي دورة بعد.</p> :
        <div className="mt-4 grid gap-4 md:grid-cols-2">{courses.map(course =>
          <article key={course.id} className="rounded-2xl border bg-white p-5">
            <div className="flex items-start justify-between gap-3"><h3 className="font-black">{course.title}</h3><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">{course.status === "draft" ? "مسودة" : course.status === "review" ? "قيد المراجعة" : course.status === "published" ? "منشورة" : "مؤرشفة"}</span></div>
            <Link href={`/instructor/courses/${course.id}`} className="mt-5 inline-block rounded-lg bg-forest px-4 py-2 text-sm font-bold text-white">إدارة المحتوى</Link>
          </article>
        )}</div>}
    </section>
  </main>;
}
