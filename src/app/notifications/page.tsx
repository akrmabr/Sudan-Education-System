import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { markNotificationRead } from "./actions";

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  const { data: notifications, error } = await db
    .from("notifications")
    .select("id,title,body,link_url,read_at,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const unreadCount = (notifications ?? []).filter((item) => !item.read_at).length;

  return (
    <main dir="rtl" className="mx-auto max-w-4xl p-6">
      <header className="flex items-center justify-between">
        <Link href="/dashboard" className="font-bold text-forest">لوحة التحكم</Link>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-800">
          غير المقروءة: {unreadCount}
        </span>
      </header>
      <h1 className="mt-8 text-3xl font-black">الإشعارات</h1>
      <p className="mt-2 text-slate-500">آخر التحديثات والتنبيهات المتعلقة بحسابك ودوراتك.</p>
      {params.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-red-700">تعذر تحديث حالة الإشعار.</p>}
      {error ? (
        <p className="mt-6 text-red-600">تعذر تحميل الإشعارات حالياً.</p>
      ) : !notifications?.length ? (
        <p className="mt-6 rounded-2xl border border-dashed p-10 text-center text-slate-500">لا توجد إشعارات حتى الآن.</p>
      ) : (
        <section className="mt-6 space-y-3">
          {notifications.map((item) => (
            <article key={item.id} className={`rounded-2xl border p-5 ${item.read_at ? "bg-white" : "border-emerald-200 bg-emerald-50/50"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="font-black">{item.title}</h2>
                {!item.read_at && <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800">جديد</span>}
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{item.body}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <time className="text-xs text-slate-400">{new Date(item.created_at).toLocaleString("ar-SD", { dateStyle: "medium", timeStyle: "short" })}</time>
                <div className="flex gap-2">
                  {item.link_url && <Link href={item.link_url} className="rounded-lg border px-3 py-2 text-sm font-bold">فتح التفاصيل</Link>}
                  {!item.read_at && (
                    <form action={markNotificationRead}>
                      <input type="hidden" name="notificationId" value={item.id} />
                      <button className="rounded-lg bg-forest px-3 py-2 text-sm font-bold text-white">تحديد كمقروء</button>
                    </form>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
