"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
async function requireAdmin(){const db=await createClient();const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login");const {data:role}=await db.from("user_roles").select("role").eq("user_id",user.id).eq("role","platform_admin").maybeSingle();if(!role)redirect("/dashboard");return {db,user};}
const value=(fd:FormData,key:string,max:number)=>String(fd.get(key)||"").trim().slice(0,max);
export async function savePlatformSettings(fd:FormData){
 const {db,user}=await requireAdmin();
 const name=value(fd,"platform_name",120),tagline=value(fd,"platform_tagline",200);
 const email=value(fd,"support_email",254),phone=value(fd,"support_phone",40),logo=value(fd,"logo_url",500),color=value(fd,"brand_color",7),language=value(fd,"default_language",2);
 if(name.length<3||tagline.length<3||!/^#[0-9a-fA-F]{6}$/.test(color)||!["ar","en"].includes(language))redirect("/admin/settings?error=validation");
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))redirect("/admin/settings?error=email");
 if(logo){try{const u=new URL(logo);if(u.protocol!=="https:")throw new Error();}catch{redirect("/admin/settings?error=logo");}}
 const {error}=await db.from("platform_settings").update({
  platform_name:name,platform_tagline:tagline,support_email:email||null,support_phone:phone||null,
  logo_url:logo||null,brand_color:color,default_language:language,
  registration_enabled:fd.get("registration_enabled")==="on",
  require_email_confirmation:fd.get("require_email_confirmation")==="on",
  maintenance_mode:fd.get("maintenance_mode")==="on",
  updated_at:new Date().toISOString(),updated_by:user.id
 }).eq("id",true);
 if(error)redirect("/admin/settings?error=save");
 revalidatePath("/admin/settings");revalidatePath("/");
 redirect("/admin/settings?saved=1");
}
