import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { reviewPayment } from "./actions";

type PaymentRow = {
  transaction_id: string;
  course_id: string;
  course_title: string;
  learner_id: string;
  learner_name: string;
  amount: number;
  currency: string;
  created_at: string;
  payment_note: string | null;
};

export default async function InstructorPayments({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const params = await searchParams;
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();

  if (!user) {
    return <main dir="rtl" className="mx-auto max-w-5xl p-6"><Link href="/login">سجّل الدخول</Link></main>;
  }

  const { data: payments, error } = await db.rpc("list_pending_course_payments");
  const paymentRows = (payments || []) as PaymentRow[];

  return (
    <main dir="rtl" className="mx-auto max-w-5xl p-6">
      <header className="flex items-center justify-between">
        <Link href="/instructor" className="font-bold text-forest">لوحة المحاضر</Link>
        <Link href="/dashboard" className="text-sm">لوحة التحكم</Link>
      </header>
      <h1 className="mt-8 text-3xl font-black">مراجعة طلبات الدفع</h1>
      <p className="mt-2 text-slate-500">راجع التحويلات خارج المنصة أولاً، ثم اعتمد الطلب أو ارفضه. الاعتماد يفتح الدورة تلقائياً للطالب.</p>
      {params.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-red-700">تعذر تحديث الطلب. تأكد من صلاحيتك وحالة المعاملة.</p>}
      {params.updated && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-emerald-800">تم تحديث طلب الدفع.</p>}
      {error ? (
        <p className="mt-6 text-red-600">تعذر تحميل طلبات الدفع.</p>
      ) : !paymentRows.length ? (
        <p className="mt-6 rounded-2xl border border-dashed p-10 text-center text-slate-500">لا توجد طلبات دفع معلقة.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {paymentRows.map((payment) => (
            <article key={payment.transaction_id} className="rounded-2xl border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-black">{payment.course_title}</h2>
                  <p className="mt-1 text-sm text-slate-500">الطالب: {payment.learner_name}</p>
                  <p className="mt-1 text-xs text-slate-400">{new Date(payment.created_at).toLocaleString("ar")}</p>
                </div>
                <strong>{payment.amount} {payment.currency}</strong>
              </div>
              <p className="mt-3 text-xs text-slate-500">رقم الطلب: {payment.transaction_id}</p>
              {payment.payment_note && <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">مرجع التحويل: {payment.payment_note}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <form action={reviewPayment}>
                  <input type="hidden" name="transactionId" value={payment.transaction_id} />
                  <input type="hidden" name="approve" value="true" />
                  <button className="rounded-xl bg-forest px-5 py-2 font-bold text-white">اعتماد الدفع</button>
                </form>
                <form action={reviewPayment}>
                  <input type="hidden" name="transactionId" value={payment.transaction_id} />
                  <input type="hidden" name="approve" value="false" />
                  <button className="rounded-xl border border-red-200 px-5 py-2 font-bold text-red-700">رفض الطلب</button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
