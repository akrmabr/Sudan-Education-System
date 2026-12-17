import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {createOrganization,addMemberByEmail,removeMember,cancelInvitation,retryInvitationEmail,updateMemberRole,updateOrganizationDetails} from "./actions";

type P={searchParams:Promise<{error?:string;created?:string;updated?:string;mail?:string}>};
type Org={id:string;name:string;slug:string;description:string|null;is_verified:boolean;website_url?:string|null;country_code?:string|null};

export default async function Organizations({searchParams}:P){
 const q=await searchParams,db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 if(!user)redirect("/login");
 const {data:memberships}=await db.from("organization_members").select("organization_id,member_role,organizations(id,name,slug,description,is_verified,website_url,country_code)").eq("user_id",user.id);
 return <main dir="rtl" className="mx-auto max-w-5xl p-6">
  <Link href="/dashboard" className="font-bold text-forest">← لوحة التحكم</Link>
  <h1 className="mt-7 text-3xl font-black">المؤسسات التعليمية</h1>
  {q.error&&<p className="mt-4 text-red-600">تعذر تنفيذ العملية. تحقق من البيانات والصلاحيات.</p>}
  {(q.created||q.updated)&&<p className="mt-4 text-emerald-700">تم تنفيذ العملية بنجاح.</p>}
  {q.mail==="sent"&&<p className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">تم إرسال رسالة الدعوة عبر البريد الإلكتروني.</p>}
  {q.mail==="pending"&&<p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">تم حفظ الدعوة في قائمة الإرسال، لكن خدمة البريد غير مهيأة أو تعذر الإرسال بعد. لم نعرضها كرسالة مرسلة.</p>}
  {q.mail==="member"&&<p className="mt-2 rounded-xl bg-sky-50 p-3 text-sm text-sky-800">تمت إضافة الحساب الموجود إلى المؤسسة.</p>}
  <section className="mt-7 rounded-2xl border bg-white p-6">
   <h2 className="text-xl font-black">تسجيل مؤسسة جديدة</h2>
   <form action={createOrganization} className="mt-4 grid gap-3">
    <input required name="name" maxLength={160} placeholder="اسم المؤسسة" className="rounded-xl border p-3"/>
    <input required name="slug" pattern="[a-z0-9][a-z0-9-]{1,62}" placeholder="معرّف بالإنجليزية مثل university-example" className="rounded-xl border p-3"/>
    <textarea name="description" maxLength={2000} placeholder="نبذة عن المؤسسة" className="rounded-xl border p-3"/>
    <input name="country" maxLength={2} placeholder="رمز الدولة مثل SD" className="rounded-xl border p-3"/>
    <button className="rounded-xl bg-forest p-3 font-bold text-white">إنشاء المؤسسة</button>
   </form>
  </section>
  <section className="mt-8">
   <h2 className="text-xl font-black">مؤسساتي</h2>
   {!memberships?.length&&<p className="mt-3 rounded-xl border border-dashed p-5 text-slate-500">لم تنضم إلى مؤسسة بعد.</p>}
   {memberships?.map(m=>{const org=(Array.isArray(m.organizations)?m.organizations[0]:m.organizations) as Org|null;if(!org)return null;const admin=m.member_role==="owner"||m.member_role==="admin";return <article key={m.organization_id} className="mt-4 rounded-2xl border bg-white p-5">
    <div><h3 className="text-lg font-black">{org.name}</h3><p className="text-sm text-slate-500">{org.slug} · {m.member_role} · {org.is_verified?"موثقة":"بانتظار التوثيق"}</p>{org.description&&<p className="mt-2 text-sm">{org.description}</p>}{org.website_url&&<a className="mt-1 inline-block text-sm text-forest underline" href={org.website_url} target="_blank" rel="noreferrer">{org.website_url}</a>}</div>
    {admin&&<OrganizationMembers db={db} orgId={m.organization_id} org={org}/>}
   </article>})}
  </section>
 </main>;
}

async function OrganizationMembers({db,orgId,org}:{db:Awaited<ReturnType<typeof createClient>>;orgId:string;org:Org}){
 const [{data:rows},{data:invitations},{count:courseCount},{data:deliveries}]=await Promise.all([
  db.rpc("list_organization_members",{p_organization_id:orgId}),
  db.rpc("list_organization_invitations",{p_organization_id:orgId}),
  db.from("courses").select("id",{count:"exact",head:true}).eq("organization_id",orgId),
  db.rpc("list_organization_email_deliveries",{p_organization_id:orgId})
 ]);
 return <div className="mt-5 border-t pt-4">
  <h4 className="font-bold">ملخص المؤسسة</h4>
  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
   <div className="rounded-xl bg-slate-50 p-3"><b className="block text-xl">{rows?.length||0}</b><span className="text-xs text-slate-500">الأعضاء</span></div>
   <div className="rounded-xl bg-slate-50 p-3"><b className="block text-xl">{courseCount||0}</b><span className="text-xs text-slate-500">الدورات</span></div>
   <div className="rounded-xl bg-slate-50 p-3"><b className="block text-xl">{invitations?.length||0}</b><span className="text-xs text-slate-500">دعوات معلّقة</span></div>
  </div>
  <details className="mt-4 rounded-xl border p-4">
   <summary className="cursor-pointer font-bold">تعديل بيانات المؤسسة</summary>
   <form action={updateOrganizationDetails} className="mt-3 grid gap-2">
    <input type="hidden" name="organizationId" value={orgId}/>
    <input required name="name" maxLength={160} defaultValue={org.name} placeholder="اسم المؤسسة" className="rounded-lg border p-3"/>
    <textarea name="description" maxLength={2000} defaultValue={org.description||""} placeholder="نبذة عن المؤسسة" className="rounded-lg border p-3"/>
    <input name="websiteUrl" type="url" defaultValue={org.website_url||""} placeholder="رابط الموقع https://" className="rounded-lg border p-3"/>
    <input name="countryCode" maxLength={2} defaultValue={org.country_code||""} placeholder="رمز الدولة مثل SD" className="rounded-lg border p-3"/>
    <button className="rounded-lg bg-forest p-3 font-bold text-white">حفظ بيانات المؤسسة</button>
   </form>
  </details>
  <h4 className="mt-5 font-bold">الأعضاء والإدارة</h4>
  <form action={addMemberByEmail} className="mt-3 grid gap-2 sm:grid-cols-[1fr_150px_auto]">
   <input type="hidden" name="organizationId" value={orgId}/>
   <input required name="email" type="email" placeholder="البريد الإلكتروني للشخص المراد دعوته" className="rounded-lg border p-3"/>
   <select name="role" className="rounded-lg border p-3"><option value="member">عضو</option><option value="instructor">محاضر</option><option value="admin">مدير</option></select>
   <button className="rounded-lg bg-forest px-4 py-3 font-bold text-white">إضافة عضو / إرسال دعوة</button>
  </form>
  <div className="mt-3 space-y-2">
   {rows?.map((r:{user_id:string;display_name:string;member_role:string})=><div key={r.user_id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3 text-sm">
    <span>{r.display_name} · {r.member_role}</span>
    {r.member_role!=="owner"&&<div className="flex flex-wrap items-center gap-2">
     <form action={updateMemberRole} className="flex items-center gap-2"><input type="hidden" name="organizationId" value={orgId}/><input type="hidden" name="userId" value={r.user_id}/><select name="role" defaultValue={r.member_role} className="rounded-lg border bg-white p-2" aria-label="صلاحية العضو"><option value="member">عضو</option><option value="instructor">محاضر</option><option value="admin">مدير</option></select><button className="font-bold text-forest">حفظ الصلاحية</button></form>
     <form action={removeMember}><input type="hidden" name="organizationId" value={orgId}/><input type="hidden" name="userId" value={r.user_id}/><button className="font-bold text-red-600">إزالة</button></form>
    </div>}
   </div>)}
  </div>
  <div className="mt-5"><h5 className="font-bold">الدعوات المعلّقة وحالة البريد</h5>
   {!invitations?.length&&<p className="mt-2 text-sm text-slate-500">لا توجد دعوات معلّقة.</p>}
   <div className="mt-2 space-y-2">{invitations?.map((i:{invitation_id:string;email:string;member_role:string;expires_at:string})=>{const d=deliveries?.find((x:{invitation_id:string})=>x.invitation_id===i.invitation_id) as {status:string;attempts:number;last_error:string|null}|undefined;return <div key={i.invitation_id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
    <div><b>{i.email}</b><p>{i.member_role} · تنتهي {new Date(i.expires_at).toLocaleDateString("ar")} · {d?.status==="sent"?"تم إرسال البريد":d?.status==="failed"?"فشل الإرسال": "بانتظار إرسال البريد"}</p>{d&&<p className="mt-1 text-xs text-slate-600">محاولات الإرسال: {d.attempts||0}{d.last_error?` · سبب آخر فشل: ${d.last_error}`:""}</p>}</div>
    <div className="flex items-center gap-3"><form action={retryInvitationEmail}><input type="hidden" name="organizationId" value={orgId}/><input type="hidden" name="invitationId" value={i.invitation_id}/><button className="font-bold text-forest">إعادة إرسال</button></form><form action={cancelInvitation}><input type="hidden" name="organizationId" value={orgId}/><input type="hidden" name="invitationId" value={i.invitation_id}/><button className="font-bold text-red-600">إلغاء الدعوة</button></form></div>
   </div>})}</div>
  </div>
 </div>;
}
