"use server";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export async function updateProfile(formData:FormData){
 const displayName=String(formData.get("display_name")||"").trim();
 if(displayName.length<2||displayName.length>100)redirect("/profile?error=validation");
 const db=await createClient();
 const {data:{user}}=await db.auth.getUser();
 if(!user)redirect("/login");
 const {error}=await db.from("profiles").update({display_name:displayName}).eq("id",user.id);
 if(error)redirect("/profile?error=save");
 revalidatePath("/profile");revalidatePath("/dashboard");
 redirect("/profile?saved=1");
}
