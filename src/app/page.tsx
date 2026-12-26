import Link from "next/link";
import {
  ArrowLeft, ArrowUpLeft, Award, BookOpen, BriefcaseBusiness, Building2,
  CheckCircle2, ChevronLeft, GraduationCap, Layers3, LibraryBig, Search,
  ShieldCheck, Sparkles, Users, Video, Globe2, Clock3
} from "lucide-react";
import {createClient} from "@/lib/supabase/server";

const tracks = [
  {icon: GraduationCap, title: "التعليم الأكاديمي", text: "مسارات معرفية منظمة تدعم رحلتك الدراسية وتوسّع فهمك."},
  {icon: BriefcaseBusiness, title: "التدريب المهني", text: "مهارات عملية وتطبيقية تساعدك على الاستعداد لسوق العمل."},
  {icon: Building2, title: "التعليم المؤسسي", text: "مساحة للمؤسسات لتنظيم التدريب وإدارة تجربة المتعلمين."},
  {icon: Globe2, title: "التعلّم المستمر", text: "فرصة للتطوير واكتساب معرفة جديدة في كل مرحلة من حياتك."},
];

const levelLabel = (level: string | null) => ({
  beginner: "مبتدئ", intermediate: "متوسط", advanced: "متقدم", all: "كل المستويات"
}[level || ""] || "دورة تعليمية");

export default async function Home() {
  const db = await createClient();
  const {data: courses, error} = await db
    .from("courses")
    .select("id,title,subtitle,description,level,price,currency,estimated_minutes")
    .eq("status", "published")
    .order("published_at", {ascending: false})
    .limit(3);

  return (
    <main dir="rtl" className="min-h-screen overflow-hidden bg-[#f8faf9] text-[#142d2b]">
      <header className="relative z-10 border-b border-[#e7eeeb] bg-white/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="منصة التعليم السودانية">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0d6257] text-white shadow-lg shadow-emerald-950/10"><GraduationCap size={27}/></span>
            <span className="leading-tight"><b className="block text-[15px] font-black tracking-wide text-[#123c37]">منصة التعليم السودانية</b><span className="mt-1 block text-[10px] font-semibold tracking-[.19em] text-[#82938e]">SUDAN EDUCATION SYSTEM</span></span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#526763] lg:flex">
            <Link className="transition hover:text-[#0d6257]" href="/courses">استكشف الدورات</Link>
            <a className="transition hover:text-[#0d6257]" href="#tracks">المجالات التعليمية</a>
            <a className="transition hover:text-[#0d6257]" href="#platform">عن المنصة</a>
            <Link className="transition hover:text-[#0d6257]" href="/organizations">للمؤسسات</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-xl px-3 py-2.5 text-sm font-bold text-[#24564e] transition hover:bg-[#eef6f2] sm:px-4">تسجيل الدخول</Link>
            <Link href="/signup" className="rounded-xl bg-[#0d6257] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-950/10 transition hover:bg-[#094d45] sm:px-5">حساب جديد</Link>
          </div>
        </div>
      </header>

      <section className="relative isolate">
        <div className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#d9eee6] blur-3xl opacity-70"/>
        <div className="pointer-events-none absolute -left-40 top-20 -z-10 h-[28rem] w-[28rem] rounded-full bg-[#e9f0e9] blur-3xl opacity-70"/>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1.08fr_.92fr] lg:px-8 lg:pb-28 lg:pt-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#cfe4da] bg-white/80 px-4 py-2 text-xs font-bold text-[#176b5d] shadow-sm"><Sparkles size={15}/> بوابتك إلى المعرفة والفرص</div>
            <h1 className="mt-7 max-w-3xl text-[2.65rem] font-black leading-[1.35] tracking-tight text-[#123b36] sm:text-5xl lg:text-[3.65rem]">تعلّم اليوم،<br/><span className="text-[#16806d]">وابنِ مستقبلك</span> بثقة.</h1>
            <p className="mt-6 max-w-2xl text-base leading-9 text-[#637873] sm:text-lg">منصة تعليمية تجمع الدورات الأكاديمية والتدريب المهني والتعلّم المؤسسي في تجربة واحدة؛ لتصل إلى المعرفة، وتتابع تطورك، وتبني مهاراتك أينما كنت.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses" className="inline-flex items-center gap-3 rounded-2xl bg-[#0d6257] px-6 py-4 text-sm font-extrabold text-white shadow-xl shadow-emerald-950/15 transition hover:-translate-y-0.5 hover:bg-[#094d45]">استكشف الدورات <ArrowLeft size={17}/></Link>
              <Link href="/signup" className="inline-flex items-center gap-2 rounded-2xl border border-[#d7e4df] bg-white px-6 py-4 text-sm font-extrabold text-[#24564e] transition hover:border-[#91b9aa] hover:bg-[#f5faf7]">انضم إلى المنصة <ArrowUpLeft size={17}/></Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-[#71847e]">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-[#16806d]"/> تجربة تعليمية منظمة</span>
              <span className="inline-flex items-center gap-2"><Globe2 size={16} className="text-[#16806d]"/> متاحة عبر الهاتف والكمبيوتر</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[34rem]">
            <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-[#d8eee5] via-[#edf5ef] to-[#e4e9df] blur-sm"/>
            <div className="overflow-hidden rounded-[2rem] border border-white bg-white p-4 shadow-2xl shadow-[#173f35]/10 sm:p-6">
              <div className="rounded-[1.5rem] bg-gradient-to-br from-[#104b43] via-[#12675a] to-[#18806c] p-7 text-white sm:p-8">
                <div className="flex items-center justify-between"><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-emerald-50">مساحة تعلّمك</span><Layers3 size={23} className="text-emerald-100"/></div>
                <h2 className="mt-8 text-2xl font-black leading-relaxed sm:text-3xl">المعرفة أقرب مما تتخيل.</h2>
                <p className="mt-3 text-sm leading-8 text-emerald-50/85">اكتشف محتوى يناسب أهدافك، تعلّم وفق وقتك، واحتفظ بإنجازاتك في مكان واحد.</p>
                <Link href="/courses" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-extrabold text-[#145b50] transition hover:bg-emerald-50">تصفّح مكتبة الدورات <ChevronLeft size={15}/></Link>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3">
                <div className="rounded-2xl bg-[#f3f7f4] p-4"><BookOpen className="text-[#167665]" size={22}/><b className="mt-3 block text-sm">محتوى تعليمي</b><span className="mt-1 block text-[11px] text-[#7a8b85]">دورات ودروس منظمة</span></div>
                <div className="rounded-2xl bg-[#f3f7f4] p-4"><Award className="text-[#167665]" size={22}/><b className="mt-3 block text-sm">إنجازاتك</b><span className="mt-1 block text-[11px] text-[#7a8b85]">تقدّم وشهادات</span></div>
                <div className="rounded-2xl bg-[#f3f7f4] p-4"><Users className="text-[#167665]" size={22}/><b className="mt-3 block text-sm">مجتمع تعليمي</b><span className="mt-1 block text-[11px] text-[#7a8b85]">متعلمون ومؤسسات</span></div>
                <div className="rounded-2xl bg-[#f3f7f4] p-4"><Video className="text-[#167665]" size={22}/><b className="mt-3 block text-sm">تعلّم مرن</b><span className="mt-1 block text-[11px] text-[#7a8b85]">تابع من أي مكان</span></div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-2xl border border-[#e7eeeb] bg-white px-4 py-3 shadow-xl sm:flex"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e5f4ed] text-[#167665]"><CheckCircle2 size={19}/></span><span><b className="block text-xs">رحلتك التعليمية</b><small className="text-[10px] text-[#81918b]">تبدأ بخطوة واحدة</small></span></div>
          </div>
        </div>
      </section>

      <section id="tracks" className="border-y border-[#e8efeb] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><span className="text-xs font-extrabold tracking-wide text-[#16806d]">ماذا ستجد هنا؟</span><h2 className="mt-3 text-3xl font-black text-[#153d37] sm:text-4xl">مساحات مختلفة للتعلّم والنمو</h2><p className="mt-3 max-w-2xl text-sm leading-8 text-[#71827c]">من الدراسة المنظمة إلى اكتساب المهارات، صُممت المنصة لتخدم احتياجات المتعلمين والمؤسسات.</p></div>
            <Link href="/courses" className="inline-flex items-center gap-2 text-sm font-extrabold text-[#167665]">كل الدورات <ArrowLeft size={16}/></Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {tracks.map(({icon:Icon,title,text})=><article key={title} className="group rounded-3xl border border-[#e5ede8] bg-[#fbfcfb] p-6 transition hover:-translate-y-1 hover:border-[#b9d6c9] hover:bg-white hover:shadow-xl hover:shadow-[#183d32]/5"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f4ee] text-[#147363] transition group-hover:bg-[#0d6257] group-hover:text-white"><Icon size={24}/></span><h3 className="mt-5 text-lg font-black text-[#1c403a]">{title}</h3><p className="mt-3 text-sm leading-8 text-[#71827c]">{text}</p></article>)}
          </div>
        </div>
      </section>

      <section id="courses" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><span className="text-xs font-extrabold text-[#16806d]">ابدأ من هنا</span><h2 className="mt-3 text-3xl font-black text-[#153d37] sm:text-4xl">أحدث الدورات المنشورة</h2><p className="mt-3 text-sm leading-8 text-[#71827c]">دورات متاحة فعلياً على المنصة، يتم تحديثها من مكتبة المحتوى.</p></div>
            <Link href="/courses" className="inline-flex items-center gap-2 text-sm font-extrabold text-[#167665]">استعراض المكتبة كاملة <ArrowLeft size={16}/></Link>
          </div>
          {error ? <div className="mt-9 rounded-3xl border border-[#f0dfd9] bg-white p-8 text-center"><p className="font-bold text-[#8c5145]">تعذر تحميل الدورات حالياً.</p><p className="mt-2 text-sm text-[#82918c]">يمكنك زيارة مكتبة الدورات والمحاولة مرة أخرى.</p><Link href="/courses" className="mt-5 inline-flex rounded-xl bg-[#0d6257] px-5 py-3 text-sm font-bold text-white">فتح مكتبة الدورات</Link></div>
          : courses?.length ? <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{courses.map(course=><article key={course.id} className="flex flex-col rounded-3xl border border-[#e4ece7] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#173f35]/5"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-[#eaf5ef] px-3 py-1.5 text-[11px] font-extrabold text-[#176b5d]">{levelLabel(course.level)}</span><span className="inline-flex items-center gap-1.5 text-xs text-[#82918c]"><Clock3 size={14}/>{course.estimated_minutes || "—"} دقيقة</span></div><h3 className="mt-5 text-xl font-black leading-relaxed text-[#1b4039]">{course.title}</h3><p className="mt-2 min-h-14 flex-1 text-sm leading-7 text-[#71827c]">{course.subtitle || course.description || "اكتشف تفاصيل الدورة ومحتواها التعليمي."}</p><div className="mt-6 flex items-center justify-between border-t border-[#edf1ee] pt-4"><b className="text-sm text-[#24564e]">{Number(course.price)===0 ? "مجانية" : `${course.price} ${course.currency || ""}`}</b><Link href={`/courses/${course.id}`} className="inline-flex items-center gap-2 rounded-xl bg-[#0d6257] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#094d45]">عرض الدورة <ArrowLeft size={14}/></Link></div></article>)}</div>
          : <div className="mt-9 rounded-3xl border border-dashed border-[#cddbd3] bg-white px-6 py-12 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf5ef] text-[#176b5d]"><LibraryBig size={26}/></span><h3 className="mt-5 text-lg font-black text-[#23443d]">مكتبة الدورات قيد الإثراء</h3><p className="mx-auto mt-2 max-w-lg text-sm leading-8 text-[#7b8c85]">ستظهر هنا الدورات فور نشرها من فريق المنصة. يمكنك استكشاف المكتبة لمعرفة المحتوى المتاح حالياً.</p><Link href="/courses" className="mt-5 inline-flex items-center gap-2 font-extrabold text-[#167665]">اذهب إلى مكتبة الدورات <ArrowLeft size={15}/></Link></div>}
        </div>
      </section>

      <section id="platform" className="bg-[#103f38] py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-2 lg:items-center lg:px-8">
          <div><span className="text-xs font-extrabold text-[#a9ddc9]">منصة واحدة، تجربة متكاملة</span><h2 className="mt-4 text-3xl font-black leading-relaxed sm:text-4xl">مساحتك للتعلّم،<br/>والتطوّر، وإثبات الإنجاز.</h2><p className="mt-5 max-w-xl text-sm leading-9 text-emerald-50/75">تابع دوراتك وتقدمك، اختبر معرفتك، واحتفظ بشهاداتك. كما تتيح المنصة مساحات مخصصة للمؤسسات التعليمية وإدارة المحتوى.</p><Link href="/signup" className="mt-7 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-[#104b43] transition hover:bg-[#eaf5ef]">ابدأ رحلتك التعليمية <ArrowLeft size={16}/></Link></div>
          <div className="grid grid-cols-2 gap-3">{[{icon:BookOpen,title:"الدورات والدروس",desc:"محتوى منظم وسهل المتابعة"},{icon:Award,title:"الاختبارات والشهادات",desc:"قياس التقدم وتوثيق الإنجاز"},{icon:Users,title:"المتعلمون والمدربون",desc:"مساحات بحسب دور كل مستخدم"},{icon:Building2,title:"المؤسسات التعليمية",desc:"إدارة التدريب والمجموعات"}].map(({icon:Icon,title,desc})=><div key={title} className="rounded-2xl border border-white/10 bg-white/[.06] p-5"><Icon size={23} className="text-[#a9ddc9]"/><b className="mt-4 block text-sm">{title}</b><p className="mt-2 text-xs leading-6 text-emerald-50/60">{desc}</p></div>)}</div>
        </div>
      </section>

      <footer className="bg-[#0b302b] px-5 py-10 text-white/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white"><GraduationCap size={24}/></span><span><b className="block text-sm text-white">منصة التعليم السودانية</b><small className="text-[10px] tracking-widest">SUDAN EDUCATION SYSTEM</small></span></div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold"><Link href="/courses" className="hover:text-white">الدورات</Link><Link href="/organizations" className="hover:text-white">المؤسسات</Link><Link href="/login" className="hover:text-white">تسجيل الدخول</Link><Link href="/signup" className="hover:text-white">إنشاء حساب</Link></div>
          <p className="text-[11px]">© 2026 منصة التعليم السودانية. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </main>
  );
}
