import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
type Props={searchParams:Promise<{q?:string;level?:string;price?:string}>};
export default async function Courses({searchParams}:Props){
 const params=await searchParams;
 const q=(params.q||"").trim().slice(0,80);
 const allowedLevels=["beginner","intermediate","advanced","all"];
 const level=allowedLevels.includes(params.level||"")?params.level:"";
 const price=params.price==="free"?"free":params.price==="paid"?"paid":"";
 const db=await createClient();
 let query=db.from("courses").select("id,title,subtitle,description,level,price,currency,estimated_minutes").eq("status","published").order("published_at",{ascending:false});
 if(q)query=query.ilike("title",`%${q.replace(/[%,()]/g," ").trim()}%`);
 if(level)query=query.eq("level",level);
 if(price==="free")query=query.eq("price",0);
 if(price==="paid")query=query.gt("price",0);
 const {data,error}=await query.limit(60);
 return <main dir="rtl" className="mx-auto max-w-6xl p-6">
  <header className="flex items-center justify-between"><Link href="/" className="font-black text-forest">SUDAN EDUCATION</Link><Link href="/dashboard" className="text-sm font-bold text-forest">لوحة التحكم</Link></header>
  <section className="mt-10"><p className="font-bold text-emerald-700">التعلّم يبدأ بخطوة</p><h1 className="mt-2 text-4xl font-black">اكتشف الدورات</h1><p className="mt-3 text-slate-500">ابحث عن الدورة المناسبة لمستواك وابدأ رحلتك التعليمية.</p></section>
  <form method="get" className="mt-7 grid gap-3 rounded-2xl border bg-white p-4 md:grid-cols-4">
   <label className="md:col-span-2"><span className="mb-2 block text-sm font-bold">اسم الدورة</span><input name="q" defaultValue={q} maxLength={80} placeholder="ابحث عن دورة..." className="w-full rounded-xl border p-3"/></label>
   <label><span className="mb-2 block text-sm font-bold">المستوى</span><select name="level" defaultValue={level} className="w-full rounded-xl border bg-white p-3"><option value="">كل المستويات</option><option value="beginner">مبتدئ</option><option value="intermediate">متوسط</option><option value="advanced">متقدم</option><option value="all">جميع المستويات</option></select></label>
   <label><span className="mb-2 block text-sm font-bold">السعر</span><select name="price" defaultValue={price} className="w-full rounded-xl border bg-white p-3"><option value="">كل الدورات</option><option value="free">مجانية</option><option value="paid">مدفوعة</option></select></label>
   <div className="flex gap-2 md:col-span-4"><button className="rounded-xl bg-forest px-6 py-3 font-bold text-white">بحث وتصفية</button><Link href="/courses" className="rounded-xl border px-6 py-3 font-bold">مسح الفلاتر</Link></div>
  </form>
  <div className="mt-7 flex items-center justify-between"><h2 className="text-xl font-black">الدورات المتاحة</h2><span className="text-sm text-slate-500">{data?.length||0} دورة</span></div>
  {error?<p className="mt-8 text-red-600">تعذر تحميل الدورات. حاول مرة أخرى.</p>:!data?.length?<div className="mt-6 rounded-3xl border border-dashed bg-white p-12 text-center"><h2 className="text-xl font-black">لا توجد دورات مطابقة</h2><p className="mt-3 text-slate-500">جرّب تغيير كلمات البحث أو خيارات التصفية.</p><Link href="/courses" className="mt-5 inline-block font-bold text-forest underline">عرض كل الدورات</Link></div>:<div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{data.map(c=><article key={c.id} className="flex flex-col rounded-2xl border bg-white p-6 shadow-sm"><div className="flex items-center justify-between gap-2"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-forest">{c.level==="beginner"?"مبتدئ":c.level==="intermediate"?"متوسط":c.level==="advanced"?"متقدم":c.level==="all"?"جميع المستويات":c.level}</span><span className="text-xs text-slate-400">{c.estimated_minutes} دقيقة</span></div><h3 className="mt-4 text-xl font-black">{c.title}</h3><p className="mt-3 flex-1 text-sm leading-7 text-slate-500">{c.subtitle||c.description||"ابدأ التعلم مع هذه الدورة."}</p><div className="mt-5 flex items-center justify-between"><b>{Number(c.price)===0?"مجانية":c.price+" "+c.currency}</b><Link href={`/courses/${c.id}`} className="rounded-xl bg-forest px-4 py-2 font-bold text-white">تفاصيل الدورة</Link></div></article>)}</div>}
 </main>;
}
