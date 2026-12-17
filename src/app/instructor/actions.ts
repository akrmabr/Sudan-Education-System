"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireInstructor() {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: role }, { data: membership }] = await Promise.all([
    db.from("user_roles").select("role").eq("user_id", user.id)
      .in("role", ["instructor", "organization_admin", "platform_admin"]).limit(1).maybeSingle(),
    db.from("organization_members").select("organization_id")
      .eq("user_id", user.id).in("member_role", ["owner", "admin", "instructor"]).limit(1).maybeSingle(),
  ]);
  if (!role && !membership) redirect("/dashboard");
  return { db, user };
}

function cleanSlug(value: string) {
  return value.toLowerCase().trim()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 80);
}

export async function createCourse(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const subtitle = String(formData.get("subtitle") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const level = String(formData.get("level") || "beginner");
  if (title.length < 4 || title.length > 160) redirect("/instructor?error=title");
  const { db, user } = await requireInstructor();
  const organizationId = String(formData.get("organizationId") || "").trim();
  if (organizationId) {
    const { data: membership } = await db.from("organization_members").select("organization_id")
      .eq("organization_id", organizationId).eq("user_id", user.id)
      .in("member_role", ["owner", "admin", "instructor"]).maybeSingle();
    if (!membership) redirect("/instructor?error=organization");
  } else {
    const { data: globalRole } = await db.from("user_roles").select("role")
      .eq("user_id", user.id).in("role", ["instructor", "organization_admin", "platform_admin"])
      .limit(1).maybeSingle();
    if (!globalRole) redirect("/instructor?error=organization");
  }
  const slug = cleanSlug(String(formData.get("slug") || title)) || crypto.randomUUID();
  const { data, error } = await db.from("courses").insert({
    title, subtitle: subtitle || null, description: description || null,
    level, slug, instructor_id: user.id, organization_id: organizationId || null, status: "draft",
  }).select("id").single();
  if (error || !data) redirect("/instructor?error=create");
  revalidatePath("/instructor");
  redirect(`/instructor/courses/${data.id}?created=1`);
}

export async function addSection(formData: FormData) {
  const courseId = String(formData.get("courseId") || "");
  const title = String(formData.get("title") || "").trim();
  if (!courseId || title.length < 2 || title.length > 160) redirect("/instructor");
  const { db, user } = await requireInstructor();
  const { data: course } = await db.from("courses").select("id")
    .eq("id", courseId).eq("instructor_id", user.id).maybeSingle();
  if (!course) redirect("/instructor");
  const { data: last } = await db.from("course_sections").select("sort_order")
    .eq("course_id", courseId).order("sort_order", { ascending: false }).limit(1).maybeSingle();
  const { error } = await db.from("course_sections").insert({
    course_id: courseId, title, sort_order: (last?.sort_order ?? 0) + 1,
  });
  if (error) redirect(`/instructor/courses/${courseId}?error=section`);
  revalidatePath(`/instructor/courses/${courseId}`);
  redirect(`/instructor/courses/${courseId}?section=added`);
}

export async function addLesson(formData: FormData) {
  const courseId = String(formData.get("courseId") || "");
  const sectionId = String(formData.get("sectionId") || "");
  const title = String(formData.get("title") || "").trim();
  const summary = String(formData.get("summary") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const mediaUrl = String(formData.get("mediaUrl") || "").trim();
  const lessonType = String(formData.get("lessonType") || "article");
  if (!courseId || !sectionId || title.length < 2 || title.length > 180) redirect("/instructor");
  if (!["video", "article", "document", "live", "quiz", "assignment"].includes(lessonType)) redirect("/instructor");
  if (mediaUrl && !/^https:\/\//i.test(mediaUrl)) redirect(`/instructor/courses/${courseId}?error=url`);
  const { db, user } = await requireInstructor();
  const { data: course } = await db.from("courses").select("id")
    .eq("id", courseId).eq("instructor_id", user.id).maybeSingle();
  if (!course) redirect("/instructor");
  const { data: section } = await db.from("course_sections").select("id")
    .eq("id", sectionId).eq("course_id", courseId).maybeSingle();
  if (!section) redirect(`/instructor/courses/${courseId}`);
  const { data: last } = await db.from("lessons").select("sort_order")
    .eq("section_id", sectionId).order("sort_order", { ascending: false }).limit(1).maybeSingle();
  const { error } = await db.from("lessons").insert({
    section_id: sectionId, title, summary: summary || null, content: content || null,
    media_url: mediaUrl || null, lesson_type: lessonType as "video" | "article" | "document" | "live" | "quiz" | "assignment",
    sort_order: (last?.sort_order ?? 0) + 1, is_published: false,
  });
  if (error) redirect(`/instructor/courses/${courseId}?error=lesson`);
  revalidatePath(`/instructor/courses/${courseId}`);
  redirect(`/instructor/courses/${courseId}?lesson=added`);
}
