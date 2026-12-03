"use client";

import { useEffect, useState } from "react";
import { Bell, Check, Clock3 } from "lucide-react";

type NotificationItem = {
  id: number | null;
  title: string;
  message: string;
  readAt: string | null;
  createdAt: string;
  kind?: "reminder" | "exam";
};

export function NotificationsClient() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [error, setError] = useState("");
  const unreadCount = items.filter((item) => !item.readAt).length;

  async function load() {
    const response = await fetch("/api/notifications");
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Không tải được thông báo.");
      return;
    }
    setItems(data.notifications);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/notifications")
      .then(async (response) => ({ response, data: await response.json() }))
      .then(({ response, data }) => {
        if (!active) return;
        if (!response.ok) {
          setError(data.error ?? "Không tải được thông báo.");
          return;
        }
        setItems(data.notifications);
      })
      .catch(() => {
        if (active) setError("Không thể kết nối máy chủ để tải thông báo.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function markRead(id: number) {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!response.ok) {
      setError("Không thể cập nhật trạng thái thông báo.");
      return;
    }
    await load();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pt-28 pb-20 sm:px-6">
      <p className="atelier-page-kicker">Cập nhật học tập</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">Thông báo</h1>
          <p className="mt-2 text-sm text-slate-500">Thông tin về bài tập, kết quả chấm và lịch học của bạn.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-slate-300">
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount ? `${unreadCount} chưa đọc` : "Đã cập nhật"}
        </span>
      </div>
      {error && <p role="alert" className="atelier-status-danger mt-5 rounded-xl border p-4 text-sm">{error}</p>}
      <div className="mt-6 space-y-3">
        {items.map((item, index) => (
          <article key={item.id ?? `${item.kind}-${index}`} className={`atelier-page-card rounded-2xl border p-5 ${item.readAt ? "opacity-80" : "atelier-notification-unread"}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 gap-3">
                <span className={`atelier-page-icon mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${item.readAt ? "opacity-60" : ""}`}>
                  {item.readAt ? <Check className="h-4 w-4" aria-hidden="true" /> : <Bell className="h-4 w-4" aria-hidden="true" />}
                </span>
                <div>
                  <h2 className="font-bold text-white">{item.title}</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">{item.message}</p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    {new Date(item.createdAt).toLocaleString("vi-VN")}
                  </p>
                </div>
              </div>
              {typeof item.id === "number" && !item.readAt && <button onClick={() => {
                const id = item.id;
                if (typeof id === "number") void markRead(id);
              }} className="atelier-page-secondary shrink-0 rounded-lg px-3 py-2 text-xs font-bold">Đã đọc</button>}
            </div>
          </article>
        ))}
        {!error && items.length === 0 && (
          <div className="atelier-page-card rounded-2xl border p-8 text-center">
            <span className="atelier-page-icon mx-auto grid h-12 w-12 place-items-center rounded-2xl"><Bell className="h-5 w-5" /></span>
            <p className="mt-4 font-bold text-white">Bạn chưa có thông báo mới</p>
            <p className="mt-1 text-sm text-slate-500">Thông báo về bài tập và kết quả sẽ xuất hiện tại đây.</p>
          </div>
        )}
      </div>
    </main>
  );
}
