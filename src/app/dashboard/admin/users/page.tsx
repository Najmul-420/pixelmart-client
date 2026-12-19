"use client";

import {
  Ban,
  CircleCheck,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { DashError, FilterPills, Panel, UserAvatar, type FilterOption } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { api, getErrorMessage } from "@/lib/axios";
import { confirmAction } from "@/lib/confirm";
import { apiGetWithMeta } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { PaginationMeta, User, UserRole } from "@/lib/types";
import { formatDate, formatNumber, initials } from "@/lib/utils";

const PAGE_SIZE = 12;
const ROLES: UserRole[] = ["buyer", "seller", "admin"];

const ROLE_FILTERS: FilterOption[] = [
  { value: "all", label: "All roles" },
  { value: "buyer", label: "Buyers" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
];

const STATUS_FILTERS: FilterOption[] = [
  { value: "all", label: "Any status" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
];

export default function AdminUsersPage() {
  const { user: me, refresh: refreshSession } = useAuth();
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [role, status, debouncedSearch]);

  const { data, loading, error, reload, setData } = useApiData<{ data: User[]; meta: PaginationMeta }>(
    () =>
      apiGetWithMeta<User[], PaginationMeta>("/users", {
        role: role === "all" ? undefined : role,
        status: status === "all" ? undefined : status,
        search: debouncedSearch || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [role, status, debouncedSearch, page]
  );

  const users = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;
  const filtersActive = role !== "all" || status !== "all" || debouncedSearch !== "";

  const replaceUser = (updated: User) => {
    setData((prev) => (prev ? { ...prev, data: prev.data.map((u) => (u.id === updated.id ? updated : u)) } : prev));
  };

  const handleRoleChange = async (target: User, nextRole: UserRole) => {
    if (nextRole === target.role) return;
    const ok = await confirmAction({
      title: `Change role to ${nextRole}?`,
      text: `${target.name} (${target.email}) will become a ${nextRole}. ${
        nextRole === "seller"
          ? "They'll immediately be able to publish products (subject to admin approval)."
          : nextRole === "admin"
            ? "Admins can manage users, products, payments and platform settings."
            : "Buyers can purchase assets and write verified reviews."
      }`,
      confirmText: `Make ${nextRole}`,
      icon: "warning",
    });
    if (!ok) return;
    setBusyId(target.id);
    try {
      const res = await api.patch<{ data: User }>(`/users/${target.id}/role`, { role: nextRole });
      replaceUser(res.data.data);
      toast.success(`${target.name} is now a ${nextRole}.`);
      if (target.id === me?.id) await refreshSession();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not change this user's role."));
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusToggle = async (target: User) => {
    const blocking = target.status === "active";
    const ok = await confirmAction({
      title: blocking ? "Block this account?" : "Unblock this account?",
      text: blocking
        ? `${target.name} (${target.email}) will lose access to checkout, reviews, dashboards and all authenticated actions until unblocked.`
        : `${target.name} (${target.email}) will regain full access to their PixelMart account.`,
      confirmText: blocking ? "Block account" : "Unblock account",
      danger: blocking,
      icon: blocking ? "warning" : "question",
    });
    if (!ok) return;
    setBusyId(target.id);
    try {
      const res = await api.patch<{ data: User }>(`/users/${target.id}/status`, {
        status: blocking ? "blocked" : "active",
      });
      replaceUser(res.data.data);
      toast.success(blocking ? `${target.name} has been blocked.` : `${target.name} is active again.`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update this account's status."));
    } finally {
      setBusyId(null);
    }
  };

  const clearFilters = () => {
    setRole("all");
    setStatus("all");
    setSearch("");
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="space-y-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-soft text-violet">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {loading ? "Loading users…" : `${formatNumber(meta?.total ?? users.length)} ${meta?.total === 1 ? "user" : "users"}`}
              </p>
              <p className="mt-0.5 text-xs text-muted">Promote roles, block abusive accounts and audit registrations.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[190px] flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or phone…"
                aria-label="Search users"
                className="input pl-10 pr-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-ink/8 hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-2.5 border-t border-ink/8 pt-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:inline">Role</span>
            <FilterPills options={ROLE_FILTERS} value={role} onChange={setRole} ariaLabel="Filter by role" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:inline">Status</span>
            <FilterPills options={STATUS_FILTERS} value={status} onChange={setStatus} ariaLabel="Filter by status" />
          </div>
          {filtersActive && (
            <button type="button" onClick={clearFilters} className="btn-ghost btn-sm self-start text-muted hover:text-ink">
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* List */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-cream p-4 sm:p-5">
              <div className="skeleton h-11 w-11 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3.5 w-44" />
                <div className="skeleton h-3 w-56" />
              </div>
              <div className="skeleton h-9 w-28 rounded-full" />
            </div>
          ))}
        </div>
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users match these filters"
          description="Try a different role, status or search term — or clear the filters to list every account."
          action={
            <button type="button" onClick={clearFilters} className="btn-outline">
              Clear filters
            </button>
          }
        />
      ) : (
        <Panel padded={false}>
          <ul className="divide-y divide-ink/8">
            {users.map((account) => {
              const isSelf = account.id === me?.id;
              const busy = busyId === account.id;
              const blocked = account.status === "blocked";
              return (
                <li
                  key={account.id}
                  className={`flex flex-col gap-4 px-5 py-4 transition sm:px-6 lg:flex-row lg:items-center ${
                    blocked ? "bg-rose-soft/25" : "hover:bg-ink/[0.02]"
                  }`}
                >
                  {/* Identity */}
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <UserAvatar name={account.name} image={account.image} size="md" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-ink">{account.name}</p>
                        {isSelf && <span className="chip border-violet/30 bg-violet-soft text-violet">You</span>}
                        {account.isVerifiedSeller && <StatusBadge status="verified" />}
                        {account.verificationRequested && !account.isVerifiedSeller && (
                          <StatusBadge status="pending" label="Verification pending" />
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted">{account.email}</p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {initials(account.name)} · Joined {formatDate(account.createdAt)}
                        {account.phone ? ` · ${account.phone}` : ""}
                      </p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                    <StatusBadge status={account.status} />

                    <div className="relative">
                      <UserCog className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                      <select
                        value={account.role}
                        onChange={(e) => void handleRoleChange(account, e.target.value as UserRole)}
                        disabled={busy || isSelf}
                        aria-label={`Role for ${account.name}`}
                        title={isSelf ? "You can't change your own role" : "Change role"}
                        className="input h-9 w-[118px] rounded-full py-0 pl-8 pr-3 text-xs font-semibold capitalize disabled:opacity-60"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleStatusToggle(account)}
                      disabled={busy || isSelf}
                      title={isSelf ? "You can't block your own account" : blocked ? "Unblock this account" : "Block this account"}
                      className={
                        blocked
                          ? "inline-flex h-9 items-center gap-1.5 rounded-full border border-moss/30 bg-moss-soft px-3.5 text-xs font-semibold text-moss transition hover:border-moss hover:bg-moss hover:text-white disabled:opacity-50"
                          : "inline-flex h-9 items-center gap-1.5 rounded-full border border-rose/25 bg-rose-soft px-3.5 text-xs font-semibold text-[#a62642] transition hover:border-[#b42843] hover:bg-[#b42843] hover:text-white disabled:opacity-50"
                      }
                    >
                      {blocked ? <CircleCheck className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                      {busy ? "Working…" : blocked ? "Unblock" : "Block"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="flex flex-col items-center gap-2 pt-1">
          <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
          <p className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
            Page {meta.page} of {meta.totalPages} · {formatNumber(meta.total)} accounts
          </p>
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-cream px-4 py-3.5 text-xs leading-relaxed text-muted">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" />
        <p>
          <span className="font-semibold text-ink">Guardrails:</span> you can&apos;t change your own role or block your own
          account, and PixelMart always keeps at least one active admin — attempts to demote or block the last active admin
          are rejected by the server.
        </p>
      </div>
      <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-moss" />
        Every change is applied server-side with role checks.
      </div>
    </div>
  );
}
