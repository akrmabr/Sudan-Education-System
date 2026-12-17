"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function reviewPayment(formData: FormData) {
  const transactionId = String(formData.get("transactionId") || "");
  const approve = String(formData.get("approve") || "") === "true";
  if (!transactionId) redirect("/instructor/payments");
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await db.rpc("review_course_payment", {
    p_transaction_id: transactionId,
    p_approve: approve,
  });
  if (error) redirect("/instructor/payments?error=1");
  revalidatePath("/instructor/payments");
  revalidatePath("/dashboard");
  redirect("/instructor/payments?updated=1");
}
