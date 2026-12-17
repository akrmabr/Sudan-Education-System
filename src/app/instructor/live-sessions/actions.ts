"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createLiveSession(formData: FormData) {
  const courseId=String(formData.get("courseId")||"");
  const title=String(formData.get("title")||"").trim();
  const description=String(formData.get("description")||"").trim();
  const startsRaw=String(formData.get("startsAt")||"");
  const endsRaw=String(formData.get("endsAt")||"");
  const meetingUrl=String(formData.get("meetingUrl")||"").trim();
  if(!courseId||title.length<3||title.length>180||!startsRaw||!endsRaw||!/^https:\/\//i.test(meetingUrl)) redirect("/instructor/live-sessions?error=validation");
  const startsAt=new Date(startsRaw+":00+02:00");
  const endsAt=new Date(endsRaw+":00+02:00");
  if(!Number.isFinite(startsAt.getTime())||!Number.isFinite(endsAt.getTime())||endsAt<=startsAt||startsAt<=new Date()) redirect("/instructor/live-sessions?error=time");
  const db=await createClient();
  const {data:{user}}=await db.auth.getUser();
  if(!user) redirect("/login");
  const {data:course}=await db.from("courses").select("id").eq("id",courseId).eq("instructor_id",user.id).maybeSingle();
  if(!course) redirect("/instructor/live-sessions?error=course");
  const {error}=await db.from("live_sessions").insert({
    course_id:courseId,instructor_id:user.id,title,description:description||null,
    starts_at:startsAt.toISOString(),ends_at:endsAt.toISOString(),meeting_url:meetingUrl,status:"scheduled"
  });
  if(error) redirect("/instructor/live-sessions?error=save");
  revalidatePath("/instructor/live-sessions");
  revalidatePath("/dashboard");
  redirect("/instructor/live-sessions?created=1");
}

export async function updateLiveSessionStatus(formData:FormData) {
  const id=String(formData.get("sessionId")||"");
  const status=String(formData.get("status")||"");
  if(!id||!["cancelled","completed"].includes(status)) redirect("/instructor/live-sessions");
  const db=await createClient();
  const {data:{user}}=await db.auth.getUser();
  if(!user) redirect("/login");
  const {error}=await db.from("live_sessions").update({status,updated_at:new Date().toISOString()}).eq("id",id).eq("instructor_id",user.id);
  if(error) redirect("/instructor/live-sessions?error=update");
  revalidatePath("/instructor/live-sessions");
  revalidatePath("/dashboard");
  redirect("/instructor/live-sessions?updated=1");
}
