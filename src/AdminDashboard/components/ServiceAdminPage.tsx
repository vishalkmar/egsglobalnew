import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Filter, Loader2, RefreshCcw, RotateCcw, Search, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { adminFetch, AdminDoc } from "../lib/adminApi";
import { Row, ServiceType, applicantName, applicantPhone, serviceOf } from "../adminServices";
import {
  FilesButton,
  FilterField,
  Pagination,
  STATUSES,
  STATUS_STYLE,
  StatCard,
  StatGrid,
  StatusSelect,
  SubmissionDialog,
  fmtDateTime,
  inputCls,
  shortRef,
} from "./AdminUi";

type ListResponse = {
  items: Row[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  stats: { total: number; byStatus: Record<string, number> };
  facets: string[];
};

const PAGE_SIZE = 15;

export default function ServiceAdminPage({ type }: { type: ServiceType }) {
  const svc = serviceOf(type)!;
  const { toast } = useToast();

  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [status, setStatus] = useState("");
  const [field, setField] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const [dialog, setDialog] = useState<{ row: Row; tab: "details" | "files" } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => setPage(1), [debounced, status, field, from, to]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
      if (debounced) q.set("search", debounced);
      if (status) q.set("status", status);
      if (field) q.set("field", field);
      if (from) q.set("from", from);
      if (to) q.set("to", to);
      setData(await adminFetch<ListResponse>(`/admin/services/${type}/submissions?${q}`));
    } catch (e: any) {
      setError(e?.message || "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, [type, page, debounced, status, field, from, to]);

  useEffect(() => {
    load();
  }, [load]);

  const hasFilters = Boolean(search || status || field || from || to);
  const resetFilters = () => {
    setSearch("");
    setStatus("");
    setField("");
    setFrom("");
    setTo("");
  };

  const changeStatus = async (row: Row, next: string) => {
    if (next === row.status) return;
    setSavingId(row.id);
    try {
      await adminFetch(`/admin/submissions/${type}/${row.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      toast({ title: "Status updated", description: `${shortRef(row.id)} is now ${next}.` });
      await load();
    } catch (e: any) {
      toast({ title: "Update failed", description: e?.message, variant: "destructive" });
    } finally {
      setSavingId(null);
    }
  };

  const remove = async (row: Row) => {
    if (!window.confirm(`Delete ${svc.label} application ${shortRef(row.id)} of ${applicantName(row)}? This cannot be undone.`)) return;
    try {
      await adminFetch(`/admin/services/${type}/${row.id}`, { method: "DELETE" });
      toast({ title: "Deleted", description: `${shortRef(row.id)} was deleted.` });
      await load();
    } catch (e: any) {
      toast({ title: "Delete failed", description: e?.message, variant: "destructive" });
    }
  };

  const stats = data?.stats;
  const rows = data?.items || [];
  const pg = data?.pagination || { page: 1, totalPages: 1, total: 0, limit: PAGE_SIZE };
  const facets = useMemo(() => data?.facets || [], [data]);
  const Icon = svc.icon;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg bg-[#294d6b]/10 text-[#294d6b]">
            <Icon className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <h1 className="text-base font-semibold text-slate-900 sm:text-lg">{svc.label}</h1>
            <p className="text-xs text-slate-500">Applications submitted by users</p>
          </div>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex h-9 flex-shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Stats (click to filter) */}
      <StatGrid>
        <StatCard label="Total" value={stats?.total ?? "—"} active={!status} onClick={() => setStatus("")} />
        {STATUSES.map((s) => (
          <StatCard
            key={s}
            label={s}
            value={stats?.byStatus?.[s] ?? 0}
            dot={STATUS_STYLE[s].dot}
            active={status === s}
            onClick={() => setStatus(status === s ? "" : s)}
          />
        ))}
      </StatGrid>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Filter className="h-3.5 w-3.5 text-[#294d6b]" /> Filters
          </span>
          {hasFilters && (
            <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1 text-xs font-semibold text-[#294d6b] hover:underline">
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          <FilterField label="Search" className="col-span-2 md:col-span-3 xl:col-span-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, email, phone, ID..."
                className={`${inputCls} pl-8`}
              />
            </div>
          </FilterField>
          <FilterField label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
              <option value="">All</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label={svc.filterLabel}>
            <select value={field} onChange={(e) => setField(e.target.value)} className={inputCls}>
              <option value="">All</option>
              {facets.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="Submitted From">
            <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
          </FilterField>
          <FilterField label="Submitted To">
            <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={inputCls} />
          </FilterField>
        </div>
      </div>

      {/* List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between bg-[#294d6b] px-3 py-2 text-white sm:px-4">
          <span className="text-sm font-semibold">Applications</span>
          <span className="text-xs opacity-90">
            {loading ? "Loading..." : `${pg.total} found${hasFilters ? " (filtered)" : ""}`}
          </span>
        </div>

        {error ? (
          <div className="p-4 text-sm text-rose-600">{error}</div>
        ) : loading && !data ? (
          <div className="grid min-h-[200px] place-items-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#294d6b]" />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            {hasFilters ? "No applications match these filters." : "No applications yet."}
          </div>
        ) : (
          <>
            {/* Cards: phones & tablets */}
            <ul className="divide-y divide-slate-100 lg:hidden">
              {rows.map((r) => {
                const sum = svc.summary(r);
                const when = fmtDateTime(r.createdAt);
                const docs: AdminDoc[] = r.documents || [];
                return (
                  <li key={r.id} className="space-y-2 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="break-words text-sm font-semibold text-slate-900">{applicantName(r)}</div>
                        <div className="break-all text-xs text-slate-500">{r.email}</div>
                        <div className="text-xs text-slate-500">{applicantPhone(r)}</div>
                      </div>
                      <span className="flex-shrink-0 text-[11px] text-slate-400">{shortRef(r.id)}</span>
                    </div>
                    <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                      <div className="break-words text-sm text-slate-800">{sum.main}</div>
                      {sum.sub && <div className="break-words text-xs text-slate-500">{sum.sub}</div>}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Submitted {when.date} · {when.time}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusSelect value={r.status} disabled={savingId === r.id} onChange={(v) => changeStatus(r, v)} />
                      {svc.hasFiles && <FilesButton docs={docs} onClick={() => setDialog({ row: r, tab: "files" })} />}
                      <div className="ml-auto flex gap-1.5">
                        <IconBtn label="View" onClick={() => setDialog({ row: r, tab: "details" })}>
                          <Eye className="h-4 w-4" />
                        </IconBtn>
                        <IconBtn label="Delete" danger onClick={() => remove(r)}>
                          <Trash2 className="h-4 w-4" />
                        </IconBtn>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Table: desktop */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-2.5">Applicant</th>
                    <th className="px-4 py-2.5">Details</th>
                    {svc.hasFiles && <th className="px-4 py-2.5">Files</th>}
                    <th className="px-4 py-2.5">Submitted</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => {
                    const sum = svc.summary(r);
                    const when = fmtDateTime(r.createdAt);
                    const docs: AdminDoc[] = r.documents || [];
                    return (
                      <tr key={r.id} className="align-top hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{applicantName(r)}</div>
                          <div className="break-all text-xs text-slate-500">{r.email}</div>
                          <div className="text-xs text-slate-500">{applicantPhone(r)}</div>
                          <div className="text-[11px] text-slate-400">{shortRef(r.id)}</div>
                        </td>
                        <td className="max-w-[320px] px-4 py-3">
                          <div className="break-words text-slate-800">{sum.main}</div>
                          {sum.sub && <div className="break-words text-xs text-slate-500">{sum.sub}</div>}
                        </td>
                        {svc.hasFiles && (
                          <td className="px-4 py-3">
                            <FilesButton docs={docs} onClick={() => setDialog({ row: r, tab: "files" })} />
                          </td>
                        )}
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="text-slate-800">{when.date}</div>
                          <div className="text-xs text-slate-500">{when.time}</div>
                        </td>
                        <td className="px-4 py-3">
                          <StatusSelect value={r.status} disabled={savingId === r.id} onChange={(v) => changeStatus(r, v)} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            <IconBtn label="View" onClick={() => setDialog({ row: r, tab: "details" })}>
                              <Eye className="h-4 w-4" />
                            </IconBtn>
                            <IconBtn label="Delete" danger onClick={() => remove(r)}>
                              <Trash2 className="h-4 w-4" />
                            </IconBtn>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!error && pg.total > 0 && (
          <Pagination page={pg.page} totalPages={pg.totalPages} total={pg.total} onPage={setPage} />
        )}
      </div>

      <SubmissionDialog
        row={dialog?.row || null}
        type={type}
        open={!!dialog}
        initialTab={dialog?.tab}
        onOpenChange={(v) => !v && setDialog(null)}
      />
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={[
        "grid h-8 w-8 place-items-center rounded-lg border bg-white transition",
        danger ? "border-rose-200 text-rose-600 hover:bg-rose-50" : "border-slate-200 text-[#294d6b] hover:bg-slate-50",
      ].join(" ")}
    >
      {children}
    </button>
  );
}
