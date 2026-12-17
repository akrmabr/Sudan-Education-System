import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {updateProfile} from "./actions";
type Props={searchParams:Promise<{error?:string;saved?:string}>};
export default async function Profile({searchParams}:Props){
 const q=await searchParams;const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login");
 const {data:profile}=await db.from("profiles").select("display_name").eq("id",user.id).maybeSingle();
 return <main dir="rtl" className="mx-auto max-w-2xl p-6">
  <Link href="/dashboard" className="font-bold text-forest">← لوحة التحكم</Link>
  <section className="mt-8 rounded-3xl border bg-white p-7">
   <h1 className="text-3xl font-black">الملف الشخصي</h1>
   <p className="mt-2 text-sm text-slate-600">حدّث الاسم الظاهر في المنصة. بريد تسجيل الدخول لا يتغير من هذه الصفحة.</p>
   <div className="mt-5 rounded-xl bg-slate-50 p-4"><span className="text-xs text-slate-500">البريد الإلكتروني</span><p dir="ltr" className="mt-1 text-left font-semibold">{user.email}</p></div>
   <form action={updateProfile} className="mt-5">
    <label className="block text-sm font-bold">الاسم الظاهر<input name="display_name" required minLength={2} maxLength={100} defaultValue={profile?.display_name||""} className="mt-2 w-full rounded-xl border p-3"/></label>
    {q.error&&<p role="alert" className="mt-3 text-sm text-red-600">{q.error==="validation"?"الاسم يجب أن يكون بين حرفين و100 حرف.":"تعذر حفظ التغييرات. حاول مرة أخرى."}</p>}
    {q.saved&&<p role="status" className="mt-3 text-sm text-emerald-700">تم تحديث الملف الشخصي بنجاح.</p>}
    <button className="mt-5 w-full rounded-xl bg-forest p-3 font-bold text-white">حفظ التغييرات</button>
   </form>
  </section>
 </main>;
}
