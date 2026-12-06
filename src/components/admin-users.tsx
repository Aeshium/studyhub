"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Clock3, Lock, RefreshCw, Save, Search, Unlock, UserPlus, Users } from "lucide-react";
import { PortalBadge, PortalButton } from "@/components/portal-primitives";

type ManagedUser = {
  id: number;
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
};

const USERS_PER_PAGE = 10;

const ROLE_LABELS: Record<ManagedUser["role"], string> = {
  student: "Học sinh",
  teacher: "Giáo viên",
  admin: "Quản trị",
};

const ROLE_TONES: Record<ManagedUser["role"], "neutral" | "info" | "warning"> = {
  student: "neutral",
  teacher: "info",
  admin: "warning",
};

async function requestUsers(): Promise<ManagedUser[]> {
  const response = await fetch("/api/admin/users", { cache: "no-store" });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Không tải được tài khoản.");
  return result;
}

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

function formatDate(value: string | null, includeTime = false) {
  if (!value) return "Chưa đăng nhập";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const options: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeZone: "Asia/Ho_Chi_Minh",
    ...(includeTime ? { timeStyle: "short" as const } : {}),
  };
  return new Intl.DateTimeFormat("vi-VN", options).format(date);
}

export function AdminUsers() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | ManagedUser["role"]>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "locked">("all");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [passwords, setPasswords] = useState<Record<number, string>>({});
  const [createMessage, setCreateMessage] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setUsers(await requestUsers());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không tải được tài khoản.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    requestUsers()
      .then((result) => {
        if (active) setUsers(result);
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Không tải được tài khoản.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return users.filter((user) =>
      (roleFilter === "all" || user.role === roleFilter) &&
      (statusFilter === "all" || user.isActive === (statusFilter === "active")) &&
      (!normalized || `${user.name} ${user.email}`.toLowerCase().includes(normalized))
    );
  }, [users, query, roleFilter, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / USERS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const visibleUsers = filteredUsers.slice((currentPage - 1) * USERS_PER_PAGE, currentPage * USERS_PER_PAGE);

  async function updateUser(id: number, update: { role?: ManagedUser["role"]; isActive?: boolean; password?: string }) {
    setBusyId(id);
    setError("");
    setCreateMessage("");
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...update }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không cập nhật được tài khoản.");
      setUsers((current) => current.map((user) => user.id === id ? { ...user, ...result } : user));
      if (update.password !== undefined) {
        setPasswords((current) => ({ ...current, [id]: "" }));
        setCreateMessage(`Đã đặt lại mật khẩu cho ${result.email}.`);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không cập nhật được tài khoản.");
    } finally {
      setBusyId(null);
    }
  }

  async function createTeacher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setCreateMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không tạo được giáo viên.");
      form.reset();
      setCreateMessage(`Đã tạo tài khoản giáo viên ${result.email}.`);
      await loadUsers();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không tạo được giáo viên.");
    }
  }

  return (
    <div className="portal-content mx-auto max-w-7xl">
      <header className="portal-page-heading">
        <p className="text-xs font-bold tracking-[0.16em] text-cyan-200 uppercase">Quản trị</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Tài khoản người dùng</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Tìm kiếm, lọc và quản lý quyền truy cập của học sinh, giáo viên và quản trị viên.</p>
      </header>

      <section className="portal-panel mt-6 p-4 sm:p-6" aria-labelledby="create-teacher-title">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 id="create-teacher-title" className="text-lg font-bold text-white">Tạo tài khoản giáo viên</h3>
            <p className="mt-1 text-sm text-slate-400">Thêm tài khoản mới với thông tin đăng nhập ban đầu.</p>
          </div>
        </div>
        <form onSubmit={createTeacher} className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.1fr_1.2fr_1fr_auto]">
          <input
            name="name"
            required
            minLength={2}
            maxLength={80}
            placeholder="Họ và tên"
            aria-label="Họ và tên giáo viên"
            className="portal-control h-11 min-w-0 rounded-xl px-3 text-sm"
          />
          <input
            name="email"
            required
            type="email"
            placeholder="Email"
            aria-label="Email giáo viên"
            className="portal-control h-11 min-w-0 rounded-xl px-3 text-sm"
          />
          <input
            name="password"
            required
            type="password"
            minLength={5}
            maxLength={20}
            placeholder="Mật khẩu ban đầu"
            aria-label="Mật khẩu ban đầu"
            className="portal-control h-11 min-w-0 rounded-xl px-3 text-sm"
          />
          <PortalButton type="submit" variant="primary" className="h-11 justify-center">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Tạo giáo viên
          </PortalButton>
          <p className="text-xs leading-5 text-slate-400 sm:col-span-2 xl:col-span-4">
            Mật khẩu cần 5–20 ký tự, có chữ hoa, chữ số và ký tự đặc biệt.
          </p>
        </form>
        {createMessage && <p role="status" className="portal-message-success mt-4">{createMessage}</p>}
      </section>

      <section className="mt-8" aria-labelledby="user-list-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Tài khoản</p>
            <h3 id="user-list-title" className="mt-1.5 text-xl font-bold text-white">Danh sách người dùng</h3>
            <p className="mt-1 text-sm text-slate-400">
              {loading ? "Đang tải dữ liệu..." : `${filteredUsers.length} tài khoản phù hợp`}
            </p>
          </div>
          <PortalButton variant="secondary" size="sm" onClick={() => void loadUsers()} loading={loading}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Tải lại
          </PortalButton>
        </div>

        <div className="portal-panel mt-4 grid gap-3 p-4 md:grid-cols-[minmax(16rem,1fr)_auto_auto]">
          <label className="relative block min-w-0">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              placeholder="Tìm theo tên hoặc email"
              aria-label="Tìm theo tên hoặc email"
              className="portal-control h-11 w-full rounded-xl pr-3 pl-10 text-sm"
            />
          </label>
          <select
            aria-label="Lọc theo vai trò"
            value={roleFilter}
            onChange={(event) => { setRoleFilter(event.target.value as typeof roleFilter); setPage(1); }}
            className="portal-control h-11 rounded-xl px-3 text-sm"
          >
            <option value="all">Tất cả vai trò</option>
            <option value="student">Học sinh</option>
            <option value="teacher">Giáo viên</option>
            <option value="admin">Quản trị</option>
          </select>
          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(event) => { setStatusFilter(event.target.value as typeof statusFilter); setPage(1); }}
            className="portal-control h-11 rounded-xl px-3 text-sm"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="locked">Đã khóa</option>
          </select>
        </div>

        {error && <p role="alert" className="portal-message-error mt-4">{error}</p>}
        <p className="mt-3 text-xs text-slate-500 sm:hidden">Bảng có thể cuộn ngang để xem ngày tạo, lần đăng nhập và thao tác tài khoản.</p>
        <div className="portal-table-scroll mt-3">
          <table className="portal-table w-full min-w-[1080px] border-collapse text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.1em] text-slate-400">
              <tr>
                <th scope="col" className="p-4">Tài khoản</th>
                <th scope="col" className="p-4">Vai trò</th>
                <th scope="col" className="p-4">Trạng thái</th>
                <th scope="col" className="p-4"><span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />Ngày tạo</span></th>
                <th scope="col" className="p-4"><span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" />Đăng nhập gần nhất</span></th>
                <th scope="col" className="p-4">Đặt lại mật khẩu</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    <span className="portal-loading-line mx-auto block max-w-40">Đang tải tài khoản...</span>
                  </td>
                </tr>
              ) : visibleUsers.map((user) => (
                <tr key={user.id} className="transition-colors">
                  <td className="p-4">
                    <div className="flex min-w-52 items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.04] text-sm font-bold text-cyan-100" aria-hidden="true">
                        {getInitials(user.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-bold text-white">{user.name}</span>
                        <span className="mt-1 block truncate text-xs text-slate-500">{user.email}</span>
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <PortalBadge tone={ROLE_TONES[user.role]}>{ROLE_LABELS[user.role]}</PortalBadge>
                      <select
                        aria-label={`Đổi vai trò của ${user.name}`}
                        value={user.role}
                        disabled={busyId === user.id}
                        onChange={(event) => void updateUser(user.id, { role: event.target.value as ManagedUser["role"] })}
                        className="portal-control rounded-lg px-2 py-2 text-xs"
                      >
                        <option value="student">Học sinh</option>
                        <option value="teacher">Giáo viên</option>
                        <option value="admin">Quản trị</option>
                      </select>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col items-start gap-2">
                      <PortalBadge tone={user.isActive ? "success" : "danger"}>
                        {user.isActive ? "Đang hoạt động" : "Đã khóa"}
                      </PortalBadge>
                      <PortalButton
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={busyId === user.id}
                        onClick={() => void updateUser(user.id, { isActive: !user.isActive })}
                      >
                        {user.isActive ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : <Unlock className="h-3.5 w-3.5" aria-hidden="true" />}
                        {user.isActive ? "Khóa" : "Mở khóa"}
                      </PortalButton>
                    </div>
                  </td>
                  <td className="whitespace-nowrap p-4 text-slate-300">
                    <time dateTime={user.createdAt}>{formatDate(user.createdAt)}</time>
                  </td>
                  <td className="whitespace-nowrap p-4 text-slate-300">
                    {user.lastLoginAt ? <time dateTime={user.lastLoginAt}>{formatDate(user.lastLoginAt, true)}</time> : "Chưa đăng nhập"}
                  </td>
                  <td className="p-4">
                    <div className="flex min-w-[230px] gap-2">
                      <input
                        type="password"
                        value={passwords[user.id] ?? ""}
                        onChange={(event) => setPasswords((current) => ({ ...current, [user.id]: event.target.value }))}
                        placeholder="Mật khẩu mới"
                        aria-label={`Mật khẩu mới cho ${user.name}`}
                        className="portal-control min-w-0 flex-1 rounded-lg px-2.5 py-2 text-xs"
                      />
                      <PortalButton
                        type="button"
                        size="sm"
                        disabled={busyId === user.id || !(passwords[user.id] ?? "")}
                        loading={busyId === user.id}
                        onClick={() => void updateUser(user.id, { password: passwords[user.id] })}
                      >
                        {busyId !== user.id && <Save className="h-3.5 w-3.5" aria-hidden="true" />}
                        Lưu
                      </PortalButton>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-10 text-center">
                    <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-white/[0.04] text-slate-400">
                      <Users className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-3 font-semibold text-slate-300">
                      {error && users.length === 0 ? "Không tải được danh sách tài khoản" : users.length === 0 ? "Chưa có tài khoản" : "Không tìm thấy tài khoản"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {error && users.length === 0 ? "Thử tải lại để lấy dữ liệu mới nhất." : users.length === 0 ? "Tài khoản sẽ xuất hiện tại đây." : "Thử thay đổi từ khóa hoặc bộ lọc."}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredUsers.length > USERS_PER_PAGE && (
          <nav aria-label="Phân trang tài khoản" className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-400">
              Hiển thị {(currentPage - 1) * USERS_PER_PAGE + 1}–{Math.min(currentPage * USERS_PER_PAGE, filteredUsers.length)} trên {filteredUsers.length}
            </p>
            <div className="flex gap-2">
              <PortalButton size="sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Trước</PortalButton>
              <span className="inline-flex min-w-20 items-center justify-center text-sm text-slate-400">Trang {currentPage}/{pageCount}</span>
              <PortalButton size="sm" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Sau</PortalButton>
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}
