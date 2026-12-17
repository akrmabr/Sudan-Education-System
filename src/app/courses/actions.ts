"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requestCoursePayment(formData: FormData) {
  const courseId = String(formData.get("courseId") || "");
  const paymentNote = String(formData.get("paymentNote") || "").trim().slice(0, 240);
  if (!courseId) redirect("/courses");
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await db.rpc("request_course_payment", {
    p_course_id: courseId,
    p_payment_note: paymentNote || null,
  });
  if (error) redirect(`/courses/${courseId}?payment=error`);
  revalidatePath(`/courses/${courseId}`);
  redirect(`/courses/${courseId}?payment=pending`);
}

export async function enrollInCourse(formData: FormData) {
  const courseId = String(formData.get("courseId") || "");
  if (!courseId) redirect("/courses");

  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  const { data: course } = await db
    .from("courses")
    .select("id,price")
    .eq("id", courseId)
    .eq("status", "published")
    .maybeSingle();

  if (!course) redirect("/courses");
  if (Number(course.price) > 0) redirect(`/courses/${courseId}?payment=required`);

  const { data: existing } = await db
    .from("enrollments")
    .select("id")
    .eq("course_id", courseId)
    .eq("learner_id", user.id)
    .maybeSingle();

  if (!existing) {
    const { error } = await db.from("enrollments").insert({
      course_id: courseId,
      learner_id: user.id,
      status: "active",
    });
    if (error) redirect(`/courses/${courseId}?enrollment=error`);
  }

  revalidatePath("/dashboard");
  revalidatePath(`/courses/${courseId}`);
  redirect(`/courses/${courseId}?enrolled=1`);
}

export async function completeLesson(formData: FormData) {
  const lessonId = String(formData.get("lessonId") || "");
  const courseId = String(formData.get("courseId") || "");
  if (!lessonId || !courseId) redirect("/dashboard");

  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  const { data: lesson } = await db
    .from("lessons")
    .select("id,section_id,is_preview,course_sections!inner(course_id)")
    .eq("id", lessonId)
    .eq("is_published", true)
    .maybeSingle();

  const section = Array.isArray(lesson?.course_sections)
    ? lesson.course_sections[0]
    : lesson?.course_sections;

  if (!lesson || section?.course_id !== courseId) redirect("/courses");

  if (!lesson.is_preview) {
    const { data: enrollment } = await db
      .from("enrollments")
      .select("id")
      .eq("course_id", courseId)
      .eq("learner_id", user.id)
      .maybeSingle();
    if (!enrollment) redirect(`/courses/${courseId}`);
  }

  const { error } = await db.from("lesson_progress").upsert({
    learner_id: user.id,
    lesson_id: lessonId,
    completed: true,
    completed_at: new Date().toISOString(),
    watched_seconds: 0,
    last_position_seconds: 0,
  }, { onConflict: "learner_id,lesson_id" });

  if (error) redirect(`/learn/${courseId}/${lessonId}?saved=0`);
  revalidatePath("/dashboard");
  revalidatePath(`/learn/${courseId}/${lessonId}`);
  redirect(`/learn/${courseId}/${lessonId}?saved=1`);
}
