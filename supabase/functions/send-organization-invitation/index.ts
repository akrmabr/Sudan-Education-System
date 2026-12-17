// @ts-nocheck -- Deno Edge Function, typechecked by Supabase deployment runtime.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-manual-email-retry",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: cors });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const appUrl = Deno.env.get("APP_BASE_URL");
  const from = Deno.env.get("EMAIL_FROM");
  if (!supabaseUrl || !serviceKey || !resendKey || !appUrl || !from) {
    return Response.json({ error: "Email provider is not configured. Set RESEND_API_KEY, APP_BASE_URL and EMAIL_FROM." }, { status: 503, headers: cors });
  }

  const authHeader = req.headers.get("Authorization") || "";
  const jwt = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!jwt) return Response.json({ error: "Authentication required" }, { status: 401, headers: cors });

  let invitationId: string;
  try {
    const body = await req.json();
    invitationId = String(body.invitationId || "");
    if (!/^[0-9a-f-]{36}$/i.test(invitationId)) throw new Error("Invalid invitation");
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400, headers: cors });
  }

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await admin.auth.getUser(jwt);
  if (authError || !authData.user) return Response.json({ error: "Invalid session" }, { status: 401, headers: cors });

  const { data: invitation, error: invitationError } = await admin
    .from("organization_invitations")
    .select("id,organization_id,email,member_role,expires_at,accepted_at,organizations(name)")
    .eq("id", invitationId).maybeSingle();
  if (invitationError || !invitation || invitation.accepted_at || new Date(invitation.expires_at) <= new Date()) {
    return Response.json({ error: "Invitation not found or expired" }, { status: 404, headers: cors });
  }

  const { data: membership } = await admin.from("organization_members")
    .select("member_role").eq("organization_id", invitation.organization_id)
    .eq("user_id", authData.user.id).maybeSingle();
  if (!membership || !["owner", "admin"].includes(membership.member_role)) {
    return Response.json({ error: "Organization administrator required" }, { status: 403, headers: cors });
  }

  const forceRetry = bodyForceRetry(req);
  const { data: claims, error: claimError } = await admin.rpc("claim_organization_invitation_email", {
    p_invitation_id: invitationId,
    p_force: forceRetry
  });
  if (claimError) return Response.json({ error: "Could not claim email delivery job" }, { status: 500, headers: cors });
  const queued = claims?.[0];
  if (!queued) {
    const { data: current } = await admin.from("organization_email_outbox")
      .select("status,next_attempt_at,updated_at").eq("invitation_id", invitationId).maybeSingle();
    if (!current) return Response.json({ error: "Email delivery job not found" }, { status: 404, headers: cors });
    if (current.status === "sent") return Response.json({ status: "sent", duplicate: true }, { headers: cors });
    if (current.status === "sending") return Response.json({ error: "Email is already being sent" }, { status: 409, headers: cors });
    return Response.json({ status: current.status, retryAfter: current.next_attempt_at }, { status: 429, headers: cors });
  }

  const orgValue = invitation.organizations as unknown as { name: string } | null;
  const organizationName = orgValue?.name || "المؤسسة التعليمية";
  const loginUrl = new URL("/login", appUrl).toString();
  const html = `<!doctype html><html lang="ar" dir="rtl"><body style="font-family:Arial,sans-serif;color:#172b24;line-height:1.8"><div style="max-width:600px;margin:24px auto;padding:28px;border:1px solid #e5e7eb;border-radius:16px"><h2>دعوة للانضمام إلى ${escapeHtml(organizationName)}</h2><p>تمت دعوتك للانضمام بصلاحية <b>${escapeHtml(roleArabic(invitation.member_role))}</b>.</p><p>البريد المدعو: <b>${escapeHtml(invitation.email)}</b></p><p>لإكمال الانضمام، أنشئ حساباً أو سجّل الدخول باستخدام نفس البريد الإلكتروني الذي وصلته الدعوة.</p><a href="${loginUrl}" style="display:inline-block;background:#14532d;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none">تسجيل الدخول / إنشاء حساب</a><p style="font-size:13px;color:#64748b">تنتهي الدعوة: ${new Date(invitation.expires_at).toLocaleDateString("ar")}</p></div></body></html>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${resendKey}`, "Content-Type": "application/json", "Idempotency-Key": `org-invite-${invitationId}` },
      body: JSON.stringify({ from, to: [invitation.email], subject: `دعوة للانضمام إلى ${organizationName}`, html })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(String(payload.message || payload.name || "Email provider error").slice(0, 500));
    await admin.from("organization_email_outbox").update({
      status: "sent", provider_message_id: payload.id || null, sent_at: new Date().toISOString(),
      updated_at: new Date().toISOString(), last_error: null
    }).eq("id", queued.id);
    return Response.json({ status: "sent", messageId: payload.id }, { headers: cors });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    const retryAt = new Date(Date.now() + Math.min(24, 2 ** Math.min(queued.attempts, 8)) * 60 * 60 * 1000).toISOString();
    await admin.from("organization_email_outbox").update({
      status: "failed", last_error: message, next_attempt_at: retryAt, updated_at: new Date().toISOString()
    }).eq("id", queued.id);
    return Response.json({ status: "failed", error: message, retryAt }, { status: 502, headers: cors });
  }
});

function bodyForceRetry(_req: Request): boolean {
  // Manual retries are authorized by the owner/admin membership check above.
  return _req.headers.get("x-manual-email-retry") === "true";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] || char));
}
function roleArabic(role: string): string {
  return ({ admin: "مدير", instructor: "محاضر", member: "عضو" } as Record<string, string>)[role] || "عضو";
}
