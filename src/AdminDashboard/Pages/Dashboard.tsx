import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Clock, FolderOpen, Loader2, Package, RefreshCcw, RotateCcw, Search, Users } from "lucide-react";
import { adminFetch } from "../lib/adminApi";
import { ADMIN_SERVICES, Row, applicantName, serviceOf } from "../adminServices";
import { FilterField, STATUS_STYLE, StatusPill, fmtDateTime, inputCls, shortRef } from "../components/AdminUi";

type DashboardResponse = {
  totals: { totalSubmissions: number; totalPending: number; totalUsers: number };
  perService: Record<string, { label: string; total: number; byStatus: Record<string, number> }>;
};

// Services shown in the admin menu (Sticker Visa has its own page but is not part of the user portal)
const SERVICES = ADMIN_SERVICES.filter((s) => s.type !== "sticker_visa");

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [summary, setSummary] = useState<DashboardResponse | null>(null);
  const [recent, setRecent] = useState<Row[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams();
      if (debounced) q.set("search", debounced);
      if (serviceType) q.set("serviceType", serviceType);
      if (from) q.set("from", from);
      if (to) q.set("to", to);
      const [dash, subs] = await Promise.all([
        adminFetch<DashboardResponse>(`/admin/dashboard?${q}`),
        adminFetch<{ items: Row[]; count: number }>(`/admin/submissions?limit=12&${q}`),
      ]);
      setSummary(dash);
      setRecent((subs.items || []).filter((r) => serviceOf(r.serviceType)));
      setCount(subs.count || 0);
    } catch (e: any) {
      setError(e?.message || "Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  }, [debounced, serviceType, from, to]);

  useEffect(() => {
    load();
  }, [load]);

  const hasFilters = Boolean(search || serviceType || from || to);
  const totals = summary?.totals;
  const processing = SERVICES.reduce((n, s) => n + (summary?.perService?.[s.type]?.byStatus?.Processing || 0), 0);

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-base font-semibold text-slate-900 sm:text-lg">Dashboard</h1>
          <p className="text-xs text-slate-500">Overview of all user applications</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Total icon={FolderOpen} label={hasFilters ? "Applications (filtered)" : "Total Applications"} value={totals?.totalSubmissions} tone="bg-[#294d6b]/10 text-[#294d6b]" />
        <Total icon={Clock} label="Pending" value={totals?.totalPending} tone="bg-amber-50 text-amber-600" />
        <Total icon={Package} label="Processing" value={summary ? processing : undefined} tone="bg-sky-50 text-sky-600" />
        <Total icon={Users} label="Registered Users" value={totals?.totalUsers} tone="bg-emerald-50 text-emerald-600" />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-5">
          <FilterField label="Search" className="col-span-2 md:col-span-4 xl:col-span-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email, phone, country..." className={`${inputCls} pl-8`} />
            </div>
          </FilterField>
          <FilterField label="Service" className="col-span-2 md:col-span-2 xl:col-span-1">
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)} className={inputCls}>
              <option value="">All Services</option>
              {SERVICES.map((s) => (
                <option key={s.type} value={s.type}>
                  {s.label}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="From">
            <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
          </FilterField>
          <FilterField label="To">
            <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={inputCls} />
          </FilterField>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setServiceType("");
              setFrom("");
              setTo("");
            }}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#294d6b] hover:underline"
          >
            <RotateCcw className="h-3 w-3" /> Reset filters
          </button>
        )}
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      {/* Per service */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {SERVICES.map((s) => {
          const st = summary?.perService?.[s.type];
          const Icon = s.icon;
          return (
            <Link
              key={s.type}
              href={s.route}
              className="group rounded-xl border border-slate-200 bg-white p-3 transition hover:border-[#294d6b]/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-[#294d6b]/10 text-[#294d6b]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1 text-sm font-semibold text-slate-900">{s.label}</span>
                <span className="text-lg font-bold text-slate-900">{st?.total ?? "—"}</span>
                <ArrowRight className="h-4 w-4 flex-shrink-0 text-slate-400 transition group-hover:text-[#294d6b]" />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {(["Pending", "Processing", "Approved", "Rejected", "Dispatched", "Received"] as const).map((k) => (
                  <span key={k} className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                    <span className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLE[k].dot}`} />
                    {k} <b className="text-slate-900">{st?.byStatus?.[k] || 0}</b>
                  </span>
                ))}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between bg-[#294d6b] px-3 py-2 text-white sm:px-4">
          <span className="text-sm font-semibold">Recent Applications</span>
          <span className="text-xs opacity-90">{loading ? "Loading..." : `${Math.min(recent.length, count)} of ${count}`}</span>
        </div>

        {loading && !recent.length ? (
          <div className="grid min-h-[160px] place-items-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#294d6b]" />
          </div>
        ) : recent.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No applications found.</div>
        ) : (
          <>
            <ul className="divide-y divide-slate-100 lg:hidden">
              {recent.map((r) => {
                const svc = serviceOf(r.serviceType)!;
                const sum = svc.summary(r);
                const when = fmtDateTime(r.createdAt);
                return (
                  <li key={`${r.serviceType}-${r.id}`}>
                    <button type="button" onClick={() => setLocation(svc.route)} className="flex w-full items-start gap-2 p-3 text-left hover:bg-slate-50">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2">
                          <span className="text-sm font-semibold text-slate-900">{svc.label}</span>
                          <span className="text-[11px] text-slate-400">{shortRef(r.id)}</span>
                        </div>
                        <div className="break-words text-xs text-slate-700">{applicantName(r)}</div>
                        <div className="break-words text-xs text-slate-500">{[sum.main, sum.sub].filter(Boolean).join(" · ")}</div>
                        <div className="text-[11px] text-slate-500">
                          {when.date} · {when.time}
                        </div>
                      </div>
                      <StatusPill status={r.status} />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-2.5">Service</th>
                    <th className="px-4 py-2.5">Applicant</th>
                    <th className="px-4 py-2.5">Details</th>
                    <th className="px-4 py-2.5">Submitted</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recent.map((r) => {
                    const svc = serviceOf(r.serviceType)!;
                    const sum = svc.summary(r);
                    const when = fmtDateTime(r.createdAt);
                    return (
                      <tr key={`${r.serviceType}-${r.id}`} className="align-top hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="font-semibold text-slate-900">{svc.label}</div>
                          <div className="text-[11px] text-slate-400">{shortRef(r.id)}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-900">{applicantName(r)}</div>
                          <div className="break-all text-xs text-slate-500">{r.email}</div>
                        </td>
                        <td className="max-w-[300px] px-4 py-3">
                          <div className="break-words text-slate-800">{sum.main}</div>
                          {sum.sub && <div className="break-words text-xs text-slate-500">{sum.sub}</div>}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="text-slate-800">{when.date}</div>
                          <div className="text-xs text-slate-500">{when.time}</div>
                        </td>
                        <td className="px-4 py-3">
                          <StatusPill status={r.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link href={svc.route} className="inline-flex items-center gap-1 text-xs font-semibold text-[#294d6b] hover:underline">
                            Open <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Total({ icon: Icon, label, value, tone }: { icon: any; label: string; value?: number; tone: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3">
      <span className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg ${tone}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <div className="text-xl font-bold leading-tight text-slate-900">{value ?? "—"}</div>
        <div className="break-words text-[11px] text-slate-500">{label}</div>
      </div>
    </div>
  );
}
