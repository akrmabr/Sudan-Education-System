import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {GraduationCap,LayoutDashboard,Users,BookOpen,Building2,Tags,Route,CalendarDays,Wallet,Settings,ShieldCheck,FileText,ClipboardCheck,ScrollText,Award} from "lucide-react";
const nav=[["/admin","نظرة عامة",LayoutDashboard],["/admin/users","المستخدمون والصلاحيات",Users],["/admin/courses","الدورات",BookOpen],["/admin/content","محرر المحتوى",FileText],["/admin/assessments","الاختبارات",ClipboardCheck],["/admin/organizations","المؤسسات",Building2],["/admin/categories","التصنيفات",Tags],["/admin/paths","المسارات التعليمية",Route],["/admin/sessions","الفصول المباشرة",CalendarDays],["/admin/transactions","المدفوعات",Wallet],["/admin/certificates","الشهادات",Award],["/admin/audit","سجل العمليات",ScrollText],["/admin/settings","إعدادات المنصة",Settings]] as const;
export default async function AdminLayout({children}:{children:React.ReactNode}){
 const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login");
 const {data:role}=await db.from("user_roles").select("role").eq("user_id",user.id).eq("role","platform_admin").maybeSingle();
 if(!role)redirect("/dashboard");
 return <div dir="rtl" className="min-h-screen bg-[#f4f6f5] text-slate-800 lg:flex">
  <aside className="w-full shrink-0 border-b border-slate-200 bg-[#102b2a] text-white lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:overflow-y-auto lg:border-0">
   <div className="flex items-center gap-3 border-b border-white/10 p-5"><span className="rounded-xl bg-emerald-400/15 p-3 text-emerald-300"><GraduationCap size={25}/></span><div><b className="block">إدارة المنصة</b><small className="text-emerald-100/60">SUDAN EDUCATION</small></div></div>
   <div className="px-5 py-4"><div className="rounded-xl bg-white/5 p-3"><div className="flex items-center gap-2 text-xs text-emerald-200"><ShieldCheck size={15}/> مدير المنصة</div><p className="mt-1 truncate text-sm">{user.email}</p></div></div>
   <nav className="grid grid-cols-2 gap-1 p-3 sm:grid-cols-3 lg:grid-cols-1">{nav.map(([href,label,Icon])=><Link key={href} href={href} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"><Icon size={18}/>{label}</Link>)}</nav>
   <div className="flex gap-2 border-t border-white/10 p-4 text-sm"><Link href="/" className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-center">عرض الموقع</Link><form action="/auth/signout" method="post"><button className="rounded-lg border border-white/15 px-3 py-2">خروج</button></form></div>
  </aside>
  <div className="min-w-0 flex-1"><header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur"><div><p className="text-xs text-slate-400">لوحة التحكم / الإدارة العليا</p><p className="font-bold">مركز إدارة منصة التعليم السودانية</p></div><span className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">بيئة المعاينة</span></header><div className="mx-auto max-w-[1500px] p-4 sm:p-7">{children}</div></div>
 </div>;
}