import { createClient } from "@/lib/supabase/server";
import { reviewPayment } from "../actions";

type P = { searchParams: Promise<{ reviewed?: string; error?: string }> };
type PaymentRow = {
  transaction_id: string;
  course_title: string;
  amount: number;
  currency: string;
  learner_name: string;
  created_at: string;
};

export default async function Transactions({ searchParams }: P) {
  const p = await searchParams;
  const db = await createClient();
  const { data, error } = await db.rpc("list_pending_course_payments");

  return (
    <>
      <h1 className="text-3xl font-black">المدفوعات والمعاملات</h1>
      <p className="mt-2 text-sm text-slate-500">مراجعة طلبات الدفع اليدوي. الموافقة تتم عبر الإجراء الآمن في قاعدة البيانات.</p>
      {p.reviewed && <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-emerald-800">تم تحديث حالة الدفع.</p>}
      {(p.error || error) && <p className="mt-3 text-red-600">تعذر تحميل طلبات الدفع أو تنفيذ المراجعة.</p>}
      <div className="mt-5 space-y-3">
        {data?.map((x: PaymentRow) => (
          <article key={x.transaction_id} className="rounded-xl border bg-white p-4">
            <div className="flex flex-wrap justify-between gap-2"><b>{x.course_title}</b><b>{x.amount} {x.currency}</b></div>
            <p className="mt-2 text-sm text-slate-500">{x.learner_name} · {new Date(x.created_at).toLocaleString("ar-SD")}</p>
            <p className="mt-2 text-xs text-slate-400">رقم المعاملة: {x.transaction_id}</p>
            <div className="mt-3 flex gap-2">
              <form action={reviewPayment}><input type="hidden" name="id" value={x.transaction_id} /><input type="hidden" name="approve" value="true" /><button className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white">قبول الدفع</button></form>
              <form action={reviewPayment}><input type="hidden" name="id" value={x.transaction_id} /><input type="hidden" name="approve" value="false" /><button className="rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-700">رفض</button></form>
            </div>
          </article>
        ))}
        {!data?.length && !error && <p className="rounded-xl border border-dashed bg-white p-8 text-center text-slate-500">لا توجد طلبات دفع للمراجعة.</p>}
      </div>
    </>
  );
}
