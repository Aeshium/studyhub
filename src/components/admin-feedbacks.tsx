"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Check, Clock3, MessageSquare, Paperclip, RefreshCw, RotateCcw, Search, Trash2, UserRound } from "lucide-react";
import { PortalBadge, PortalButton } from "@/components/portal-primitives";

type FeedbackRecord = {
  id: string;
  type: "bug" | "feature" | "other";
  content: string;
  imageDataUrl: string | null;
  status: "pending" | "resolved";
  createdAt: string;
  userName: string | null;
  userEmail: string | null;
};

const TYPE_LABELS: Record<FeedbackRecord["type"], string> = {
  bug: "Báo lỗi",
  feature: "Góp ý tính năng",
  other: "Khác",
};

async function requestFeedbacks(): Promise<FeedbackRecord[]> {
  const response = await fetch("/api/admin/feedbacks", { cache: "no-store" });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Không tải được phản hồi.");
  return result;
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
}

function getInitials(name: string | null) {
  return name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

export function AdminFeedbacks() {
  const [items, setItems] = useState<FeedbackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | FeedbackRecord["status"]>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | FeedbackRecord["type"]>("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await requestFeedbacks());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không tải được phản hồi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    requestFeedbacks()
      .then((result) => {
        if (active) setItems(result);
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Không tải được phản hồi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function toggleStatus(item: FeedbackRecord) {
    setBusyId(item.id);
    setError("");
    try {
      const status = item.status === "pending" ? "resolved" : "pending";
      const response = await fetch("/api/admin/feedbacks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không cập nhật được trạng thái.");
      setItems((current) => current.map((record) => record.id === item.id ? { ...record, status: result.status } : record));
      if (result.status !== "resolved") {
        setSelectedIds((current) => current.filter((id) => id !== item.id));
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không cập nhật được trạng thái.");
    } finally {
      setBusyId("");
    }
  }

  async function deleteFeedbacks(body: { ids?: string[]; allResolved?: boolean }) {
    setDeleteBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/feedbacks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result: { error?: string; deletedIds?: string[]; deletedCount?: number } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không xóa được phản hồi.");
      const deleted = new Set(result.deletedIds ?? []);
      setItems((current) => current.filter((item) => !deleted.has(item.id)));
      setSelectedIds((current) => current.filter((id) => !deleted.has(id)));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không xóa được phản hồi.");
    } finally {
      setDeleteBusy(false);
    }
  }

  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items.filter((item) =>
      (statusFilter === "all" || item.status === statusFilter) &&
      (typeFilter === "all" || item.type === typeFilter) &&
      (!normalized || `${item.content} ${item.userName ?? ""} ${item.userEmail ?? ""}`.toLowerCase().includes(normalized))
    );
  }, [items, query, statusFilter, typeFilter]);
  const resolvedIds = items.filter((item) => item.status === "resolved").map((item) => item.id);
  const visibleResolvedIds = visibleItems.filter((item) => item.status === "resolved").map((item) => item.id);
  const allVisibleResolvedSelected = visibleResolvedIds.length > 0 && visibleResolvedIds.every((id) => selectedIds.includes(id));
  const pendingCount = items.filter((item) => item.status === "pending").length;
  const resolvedCount = items.length - pendingCount;

  function selectVisibleResolved(checked: boolean) {
    setSelectedIds((current) => checked
      ? [...new Set([...current, ...visibleResolvedIds])]
      : current.filter((id) => !visibleResolvedIds.includes(id)));
  }

  function selectFeedback(id: string, checked: boolean) {
    setSelectedIds((current) => checked
      ? current.includes(id) ? current : [...current, id]
      : current.filter((selectedId) => selectedId !== id));
  }

  return (
    <div className="portal-content mx-auto max-w-7xl">
      <header className="portal-page-heading">
        <p className="text-xs font-bold tracking-[0.16em] text-cyan-200 uppercase">Quản trị</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Phản hồi người dùng</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Xem nội dung và tệp đính kèm, tìm kiếm phản hồi rồi cập nhật trạng thái xử lý.</p>
      </header>

      <section className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="Thống kê phản hồi">
        <article className="portal-stat-card">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-400">Tổng phản hồi</p>
            <MessageSquare className="h-4 w-4 text-cyan-200" aria-hidden="true" />
          </div>
          <p className="mt-3 text-3xl font-black tracking-tight text-white">{loading ? "—" : items.length}</p>
        </article>
        <article className="portal-stat-card">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-400">Chờ xử lý</p>
            <PortalBadge tone="warning">Cần xem</PortalBadge>
          </div>
          <p className="mt-3 text-3xl font-black tracking-tight text-white">{loading ? "—" : pendingCount}</p>
        </article>
        <article className="portal-stat-card">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-400">Đã xử lý</p>
            <PortalBadge tone="success">Hoàn tất</PortalBadge>
          </div>
          <p className="mt-3 text-3xl font-black tracking-tight text-white">{loading ? "—" : resolvedCount}</p>
        </article>
      </section>

      <section className="portal-panel mt-5 p-4 sm:p-5" aria-label="Lọc và quản lý phản hồi">
        <div className="grid gap-3 md:grid-cols-[minmax(16rem,1fr)_auto_auto_auto]">
          <label className="relative block min-w-0">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm nội dung, tên hoặc email"
              aria-label="Tìm phản hồi theo nội dung, tên hoặc email"
              className="portal-control h-11 w-full rounded-xl pr-3 pl-10 text-sm"
            />
          </label>
          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
            className="portal-control h-11 rounded-xl px-3 text-sm"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="pending">Chờ xử lý</option>
            <option value="resolved">Đã xử lý</option>
          </select>
          <select
            aria-label="Lọc theo loại phản hồi"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}
            className="portal-control h-11 rounded-xl px-3 text-sm"
          >
            <option value="all">Mọi loại</option>
            <option value="bug">Báo lỗi</option>
            <option value="feature">Góp ý tính năng</option>
            <option value="other">Khác</option>
          </select>
          <PortalButton variant="secondary" size="sm" onClick={() => void load()} loading={loading} className="h-11">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Tải lại
          </PortalButton>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-400">
            <span>{loading ? "Đang tải phản hồi..." : `${visibleItems.length} / ${items.length} phản hồi`}</span>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                aria-label="Chọn tất cả phản hồi đã xử lý đang hiển thị"
                checked={allVisibleResolvedSelected}
                disabled={visibleResolvedIds.length === 0 || deleteBusy}
                onChange={(event) => selectVisibleResolved(event.target.checked)}
              />
              Chọn phản hồi đã xử lý ({visibleResolvedIds.length})
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <PortalButton
              variant="danger"
              size="sm"
              disabled={deleteBusy || selectedIds.length === 0}
              loading={deleteBusy}
              onClick={() => {
                if (window.confirm(`Xóa ${selectedIds.length} phản hồi đã xử lý đang chọn?`)) {
                  void deleteFeedbacks({ ids: selectedIds });
                }
              }}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Xóa mục đã chọn ({selectedIds.length})
            </PortalButton>
            <PortalButton
              variant="danger"
              size="sm"
              disabled={deleteBusy || resolvedIds.length === 0}
              onClick={() => {
                if (window.confirm(`Xóa tất cả ${resolvedIds.length} phản hồi đã xử lý? Phản hồi đang chờ sẽ được giữ nguyên.`)) {
                  void deleteFeedbacks({ allResolved: true });
                }
              }}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Xóa tất cả đã xử lý
            </PortalButton>
          </div>
        </div>

        {error && <p role="alert" className="portal-message-error mt-4">{error}</p>}
      </section>

      <section className="mt-4 space-y-3" aria-label="Danh sách phản hồi">
        {loading ? (
          <div className="portal-panel p-8 text-center text-slate-400">
            <span className="portal-loading-line mx-auto block max-w-48">Đang tải phản hồi...</span>
          </div>
        ) : visibleItems.length > 0 ? visibleItems.map((item) => (
          <article key={item.id} className="portal-panel p-4 sm:p-5">
            <div className="flex min-w-0 items-start gap-3 sm:gap-4">
              <input
                type="checkbox"
                aria-label={`Chọn phản hồi của ${item.userName ?? "người dùng"} ngày ${formatDateTime(item.createdAt)}`}
                checked={selectedIds.includes(item.id)}
                disabled={item.status !== "resolved" || deleteBusy}
                onChange={(event) => selectFeedback(item.id, event.target.checked)}
                className="mt-2"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.04] text-sm font-bold text-cyan-100" aria-hidden="true">
                      {getInitials(item.userName)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-bold text-white">{item.userName ?? "Tài khoản đã xóa"}</span>
                      <span className="mt-1 block truncate text-xs text-slate-500">{item.userEmail ?? "Không có email"}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PortalBadge tone={item.type === "bug" ? "danger" : item.type === "feature" ? "info" : "neutral"}>
                      {TYPE_LABELS[item.type]}
                    </PortalBadge>
                    <PortalBadge tone={item.status === "pending" ? "warning" : "success"}>
                      {item.status === "pending" ? "Chờ xử lý" : "Đã xử lý"}
                    </PortalBadge>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <time className="inline-flex items-center gap-1.5 text-xs text-slate-500" dateTime={item.createdAt}>
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatDateTime(item.createdAt)}
                  </time>
                  <PortalButton
                    variant={item.status === "pending" ? "primary" : "secondary"}
                    size="sm"
                    disabled={busyId === item.id || deleteBusy}
                    loading={busyId === item.id}
                    onClick={() => void toggleStatus(item)}
                  >
                    {busyId !== item.id && (item.status === "pending"
                      ? <Check className="h-4 w-4" aria-hidden="true" />
                      : <RotateCcw className="h-4 w-4" aria-hidden="true" />)}
                    {item.status === "pending" ? "Đánh dấu đã xử lý" : "Mở lại"}
                  </PortalButton>
                </div>

                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:3] overflow-hidden">
                  {item.content}
                </p>
                <details className="portal-feedback-details mt-3">
                  <summary className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-cyan-200 hover:text-cyan-100">
                    {item.imageDataUrl && <Paperclip className="h-4 w-4" aria-hidden="true" />}
                    Xem nội dung đầy đủ{item.imageDataUrl ? " và ảnh đính kèm" : ""}
                  </summary>
                  <div className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 sm:p-4">
                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">{item.content}</p>
                    {item.imageDataUrl && (
                      <a
                        href={item.imageDataUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Mở ảnh đính kèm trong tab mới"
                        className="mt-4 inline-block max-w-full"
                      >
                        <Image
                          src={item.imageDataUrl}
                          alt="Ảnh đính kèm phản hồi"
                          width={800}
                          height={600}
                          unoptimized
                          className="max-h-80 max-w-full rounded-lg border border-white/10 object-contain"
                        />
                      </a>
                    )}
                  </div>
                </details>
              </div>
            </div>
          </article>
        )) : (
          <div className="portal-empty-state portal-panel px-5 py-12 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-white/[0.04] text-slate-400">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 font-semibold text-slate-200">
              {error && items.length === 0 ? "Không tải được phản hồi" : items.length === 0 ? "Chưa có phản hồi" : "Không có phản hồi phù hợp"}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {error && items.length === 0 ? "Thử tải lại để lấy dữ liệu mới nhất." : items.length === 0 ? "Phản hồi mới sẽ xuất hiện tại đây." : "Thử thay đổi từ khóa hoặc bộ lọc."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
