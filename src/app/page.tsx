import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, BookOpen, BriefcaseBusiness, GraduationCap, Globe2, ShieldCheck, Sparkles, Users, PlayCircle, Building2, Award, CheckCircle2 } from "lucide-react";

const tracks = [
  { title: "التعليم الأكاديمي", desc: "مسارات تعليمية منظمة للمدارس والجامعات والتخصصات.", icon: GraduationCap, tag: "للطلبة" },
  { title: "التدريب المهني", desc: "مهارات تطبيقية وبرامج تدريب تواكب احتياجات سوق العمل.", icon: BriefcaseBusiness, tag: "للمهنيين" },
  { title: "المعرفة المفتوحة", desc: "محتوى معرفي يقدمه خبراء ومدربون ومؤسسات تعليمية.", icon: BookOpen, tag: "للجميع" },
];

const benefits = [
  { icon: PlayCircle, title: "تعلّم وفق وقتك", desc: "تابع الدروس والمواد التعليمية من أي مكان." },
  { icon: Users, title: "مجتمع تعليمي", desc: "تواصل مع المحاضرين والمتعلمين والمؤسسات." },
  { icon: Award, title: "إنجازات موثقة", desc: "تابع تقدمك واحصل على شهادات عند استيفاء المتطلبات." },
  { icon: Building2, title: "مساحات للمؤسسات", desc: "بيئة منظمة لإدارة البرامج والمحاضرين والمتعلمين." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="منصة التعليم السودانية">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--brand)] text-white shadow-lg shadow-emerald-900/15"><GraduationCap size={25}/></span>
            <span><b className="block text-sm tracking-wide text-[var(--ink)]">منصة التعليم السودانية</b><small className="block text-[10px] font-semibold tracking-[.16em] text-[var(--muted)]">SUDAN EDUCATION SYSTEM</small></span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a href="#tracks" className="transition hover:text-[var(--brand)]">المسارات التعليمية</a>
            <a href="#features" className="transition hover:text-[var(--brand)]">مميزات المنصة</a>
            <a href="#about" className="transition hover:text-[var(--brand)]">عن المنصة</a>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/login" className="rounded-xl px-3 py-2.5 text-sm font-bold text-[var(--brand-dark)] transition hover:bg-[var(--surface-soft)]">تسجيل الدخول</Link>
            <Link href="/signup" className="rounded-xl bg-[var(--brand)] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-900/10 transition hover:bg-[var(--brand-dark)]">إنشاء حساب</Link>
          </div>
        </div>
      </header>

      <section className="relative isolate">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_0%,#dff4eb_0%,transparent_42%),linear-gradient(180deg,#fbfdfc_0%,#f5f8f6_100%)]"/>
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 md:py-24 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white/80 px-4 py-2 text-xs font-bold text-[var(--brand-dark)] shadow-sm"><Sparkles size={15}/> بوابتك للتعلّم والتطوير في السودان</span>
            <h1 className="mt-7 max-w-2xl text-4xl font-black leading-[1.45] tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[3.65rem]">معرفة أقرب إليك، <span className="text-[var(--brand)]">ومستقبل</span> تصنعه بنفسك.</h1>
            <p className="mt-6 max-w-xl text-base leading-9 text-[var(--muted)] sm:text-lg">منصة تعليمية تجمع التعلّم الأكاديمي والتدريب المهني في مساحة رقمية واحدة؛ لتصل إلى المعرفة، وتتابع تقدمك، وتطوّر مهاراتك بثقة.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="inline-flex items-center gap-3 rounded-2xl bg-[var(--brand)] px-6 py-4 text-sm font-extrabold text-white shadow-xl shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-[var(--brand-dark)]">ابدأ رحلتك التعليمية <ArrowLeft size={17}/></Link>
              <Link href="/courses" className="inline-flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-white px-6 py-4 text-sm font-bold text-[var(--ink)] transition hover:border-emerald-300 hover:bg-emerald-50">استكشف الدورات</Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-[var(--muted)]">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-[var(--brand)]"/> تجربة تعليمية موثوقة</span>
              <span className="inline-flex items-center gap-2"><Globe2 size={16} className="text-[var(--brand)]"/> متاحة أينما كنت</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 -z-10 rounded-[2.5rem] bg-emerald-100/70 blur-2xl"/>
            <div className="rounded-[2rem] border border-white bg-white p-3 shadow-[0_30px_90px_rgba(16,65,49,.13)]">
              <div className="overflow-hidden rounded-[1.5rem] bg-[#103b32] p-6 text-white sm:p-8">
                <div className="flex items-center justify-between"><span className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-emerald-100">مساحة التعلّم</span><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10"><BookOpen size={20}/></span></div>
                <p className="mt-9 text-sm text-emerald-200">خطوتك القادمة تبدأ هنا</p>
                <h2 className="mt-3 text-3xl font-black leading-relaxed">تعلّم مهارة جديدة<br/>وافتح لنفسك آفاقاً أوسع.</h2>
                <p className="mt-3 max-w-sm text-sm leading-7 text-emerald-100/75">محتوى مرتب، متابعة للتقدم، ومسارات تناسب أهدافك.</p>
                <div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.07] p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-300 text-emerald-950"><PlayCircle size={23}/></span>
                  <span className="min-w-0 flex-1"><b className="block text-sm">رحلتك التعليمية</b><small className="mt-1 block text-xs text-emerald-100/65">ابدأ من مستواك وتقدم بثبات</small></span>
                  <ArrowUpLeft size={18} className="text-emerald-200"/>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 p-3">
                <div className="rounded-2xl bg-[#f0f6f3] p-4"><GraduationCap size={22} className="text-[var(--brand)]"/><b className="mt-3 block text-sm">تعليم أكاديمي</b><small className="mt-1 block text-xs text-[var(--muted)]">مسارات منظمة</small></div>
                <div className="rounded-2xl bg-[#f0f6f3] p-4"><BriefcaseBusiness size={22} className="text-[var(--brand)]"/><b className="mt-3 block text-sm">تطوير مهني</b><small className="mt-1 block text-xs text-[var(--muted)]">مهارات عملية</small></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="tracks" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div><span className="text-xs font-extrabold tracking-wider text-[var(--brand)]">مسارات التعلّم</span><h2 className="mt-3 text-3xl font-black leading-relaxed text-[var(--ink)] sm:text-4xl">مساحة واحدة، وطرق متعددة للنمو</h2><p className="mt-3 max-w-2xl text-sm leading-8 text-[var(--muted)]">اختر المسار الذي يناسب مرحلتك وهدفك، وابدأ بناء معرفتك خطوة بخطوة.</p></div>
            <Link href="/courses" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand)]">تصفح الدورات <ArrowLeft size={16}/></Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {tracks.map(({title,desc,icon:Icon,tag},i)=><article key={title} className="group rounded-3xl border border-[var(--line)] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--brand)] transition group-hover:bg-[var(--brand)] group-hover:text-white"><Icon size={27}/></span><span className="rounded-full bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-500">{tag}</span></div>
              <h3 className="mt-7 text-xl font-black">{title}</h3><p className="mt-3 text-sm leading-8 text-[var(--muted)]">{desc}</p>
              <div className="mt-7 flex items-center gap-2 text-sm font-bold text-[var(--brand)]">اكتشف المسار <ArrowLeft size={16}/></div>
            </article>)}
          </div>
        </div>
      </section>

      <section id="features" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center"><span className="text-xs font-extrabold tracking-wider text-[var(--brand)]">تجربة متكاملة</span><h2 className="mt-3 text-3xl font-black leading-relaxed sm:text-4xl">كل ما تحتاجه لتتعلم بثقة</h2><p className="mt-3 text-sm leading-8 text-[var(--muted)]">أدوات واضحة تساعدك على تنظيم تعلمك والتواصل مع مجتمعك التعليمي.</p></div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({icon:Icon,title,desc})=><article key={title} className="rounded-2xl border border-[var(--line)] bg-white p-6"><Icon size={24} className="text-[var(--brand)]"/><h3 className="mt-5 font-extrabold">{title}</h3><p className="mt-2 text-sm leading-7 text-[var(--muted)]">{desc}</p></article>)}
          </div>
        </div>
      </section>

      <section id="about" className="px-5 py-16 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#103b32] px-7 py-10 text-white sm:px-12 sm:py-14 lg:flex-row lg:items-center">
          <div><span className="text-xs font-bold text-emerald-200">من السودان، لكل متعلم</span><h2 className="mt-3 max-w-2xl text-2xl font-black leading-relaxed sm:text-3xl">نؤمن أن الوصول إلى التعليم الجيد يجب أن يكون أسهل وأقرب للجميع.</h2><p className="mt-3 text-sm leading-8 text-emerald-100/75">ابدأ اليوم بخطوة صغيرة نحو مستقبل أكبر.</p></div>
          <Link href="/signup" className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-extrabold text-[#103b32] transition hover:bg-emerald-50">انضم إلى المنصة <ArrowLeft size={17}/></Link>
        </div>
      </section>
      <footer className="border-t border-[var(--line)] bg-white px-5 py-8 text-center text-xs text-[var(--muted)]">© 2026 منصة التعليم السودانية · جميع الحقوق محفوظة</footer>
    </main>
  );
}
