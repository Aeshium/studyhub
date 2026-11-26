"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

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

export function AdminUsers() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [passwords, setPasswords] = useState<Record<number, string>>({});
  const [createMessage, setCreateMessage] = useState("");

  async function loadUsers() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/users", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không tải được tài khoản.");
      setUsers(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không tải được tài khoản.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Không tải được tài khoản.");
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
        <p className="mt-2 text-sm text-slate-400">Tạo giáo viên và quản lý quyền, trạng thái, mật khẩu tài khoản.</p>
      </header>
      <form onSubmit={createTeacher} className="portal-panel mt-6 grid gap-4 p-5 md:grid-cols-4">
        <div className="md:col-span-4">
          <h3 className="text-lg font-black text-white">Tạo tài khoản giáo viên</h3>
          <p className="mt-1 text-xs text-slate-400">Nhập thông tin ban đầu cho tài khoản mới.</p>
        </div>
        <input name="name" required minLength={2} maxLength={80} placeholder="Họ tên" className="portal-control h-11 rounded-xl px-3 text-sm" />
        <input name="email" required type="email" placeholder="Email" className="portal-control h-11 rounded-xl px-3 text-sm" />
        <input name="password" required type="password" minLength={5} maxLength={20} placeholder="Mật khẩu ban đầu" className="portal-control h-11 rounded-xl px-3 text-sm" />
        <button className="portal-primary-button">Tạo giáo viên</button>
        <p className="md:col-span-4 text-xs leading-5 text-slate-400">Mật khẩu cần 5–20 ký tự, có chữ hoa, chữ số và ký tự đặc biệt.</p>
      </form>

      <section className="mt-7">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-lg font-black text-white">Danh sách tài khoản</h3>
            <p className="mt-1 text-xs text-slate-400">{loading ? "Đang tải dữ liệu" : `${filteredUsers.length} tài khoản phù hợp`}</p>
          </div>
        </div>
        <div className="portal-panel flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap">
        <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Tìm theo tên hoặc email" className="portal-control h-11 min-w-0 flex-1 rounded-xl px-4 text-sm" />
        <select aria-label="Lọc theo vai trò" value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setPage(1); }} className="portal-control h-11 rounded-xl px-3 text-sm sm:min-w-44">
          <option value="all">Tất cả vai trò</option>
          <option value="student">Học sinh</option>
          <option value="teacher">Giáo viên</option>
          <option value="admin">Quản trị</option>
        </select>
        <select aria-label="Lọc theo trạng thái" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="portal-control h-11 rounded-xl px-3 text-sm sm:min-w-44">
          <option value="all">Mọi trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="locked">Đã khóa</option>
        </select>
        </div>
        {error && <p role="alert" className="portal-message-error mt-3">{error}</p>}
        {createMessage && <p role="status" className="portal-message-success mt-3">{createMessage}</p>}
        <div className="portal-table-scroll mt-3">
        <table className="portal-table w-full min-w-[850px] border-collapse text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.1em] text-slate-400">
            <tr><th className="p-4">Người dùng</th><th className="p-4">Vai trò</th><th className="p-4">Trạng thái</th><th className="p-4">Đặt lại mật khẩu</th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={4} className="p-6 text-center text-slate-400"><span className="portal-loading-line mx-auto block max-w-40">Đang tải...</span></td></tr> :
              visibleUsers.map((user) => (
                <tr key={user.id} className="transition-colors">
                  <td className="p-4"><p className="font-bold text-white">{user.name}</p><p className="mt-1 text-xs text-slate-500">{user.email}</p><p className="mt-1 text-[11px] text-slate-400">Tạo {new Date(user.createdAt).toLocaleDateString("vi-VN")} · Đăng nhập {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString("vi-VN") : "chưa có"}</p></td>
                  <td className="p-4"><select value={user.role} disabled={busyId === user.id} onChange={(event) => void updateUser(user.id, { role: event.target.value as ManagedUser["role"] })} className="portal-control rounded-lg px-2 py-2 text-xs">
                    <option value="student">Học sinh</option><option value="teacher">Giáo viên</option><option value="admin">Quản trị</option>
                  </select></td>
                  <td className="p-4"><button type="button" disabled={busyId === user.id} onClick={() => void updateUser(user.id, { isActive: !user.isActive })} className={`portal-status-button rounded-lg px-3 py-2 text-xs font-bold ${user.isActive ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"}`}>{user.isActive ? "Đang hoạt động · Khóa" : "Đã khóa · Mở"}</button></td>
                  <td className="p-4"><div className="flex gap-2"><input type="password" value={passwords[user.id] ?? ""} onChange={(event) => setPasswords((current) => ({ ...current, [user.id]: event.target.value }))} placeholder="Mật khẩu mới" className="portal-control min-w-36 rounded-lg px-2 py-2 text-xs" /><button type="button" disabled={busyId === user.id || !(passwords[user.id] ?? "")} onClick={() => void updateUser(user.id, { password: passwords[user.id] })} className="portal-secondary-button rounded-lg px-3 text-xs">Lưu</button></div></td>
                </tr>
              ))}
            {!loading && filteredUsers.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-400">Không tìm thấy tài khoản.</td></tr>}
          </tbody>
        </table>
        </div>
        {!loading && filteredUsers.length > USERS_PER_PAGE && <nav aria-label="Phân trang tài khoản" className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500">Trang {currentPage}/{pageCount}</p>
          <div className="flex gap-2">
            <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="portal-secondary-button">Trước</button>
            <button type="button" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} className="portal-secondary-button">Sau</button>
          </div>
        </nav>}
      </section>
    </div>
  );
}
