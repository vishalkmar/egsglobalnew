import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
  FileCheck, Clock, AlertCircle, CheckCircle2, Package, PackageCheck,
  Filter, Eye, RotateCcw, Loader2,
} from "lucide-react";
import { userDashboardAPI } from "../../lib/api";
import { USER_SERVICES } from "../userServices";
import { shortRef } from "../statusStyles";

const STATUSES = ["Pending", "Processing", "Approved", "Rejected", "Dispatched", "Received"];
const PAGE_SIZE = 10;

const STATUS_STYLES = {
  Pending: { cls: "bg-amber-50 text-amber-700 border-amber-200", Icon: Clock },
  Processing: { cls: "bg-sky-50 text-sky-700 border-sky-200", Icon: Package },
  Approved: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", Icon: CheckCircle2 },
  Rejected: { cls: "bg-rose-50 text-rose-700 border-rose-200", Icon: AlertCircle },
  Dispatched: { cls: "bg-violet-50 text-violet-700 border-violet-200", Icon: FileCheck },
  Received: { cls: "bg-slate-100 text-slate-700 border-slate-200", Icon: PackageCheck },
};

const serviceLabel = (type) =>
  USER_SERVICES.find((s) => s.key === type)?.label ||
  String(type || "").replace(/_/g, " ").toUpperCase();

const plural = (n, one, many) => `${n} ${Number(n) === 1 ? one : many}`;
const shortDay = (v) => {
  if (!v) return "";
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T00:00:00` : v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" });
};
const range = (a, b) => [shortDay(a), shortDay(b)].filter(Boolean).join(" → ");

/** Main line + secondary details describing an application, per service */
const describe = (sub) => {
  switch (sub.serviceType) {
    case "mea":
      return { main: sub.country, sub: [sub.docType, sub.noOfDocuments && plural(sub.noOfDocuments, "doc", "docs")] };
    case "pcc":
      return { main: sub.country, sub: [sub.noOfDocuments && plural(sub.noOfDocuments, "doc", "docs")] };
    case "hrd":
      return { main: sub.state, sub: [sub.docCount && plural(sub.docCount, "doc", "docs")] };
    case "translation":
      return {
        main: [sub.sourceLanguage, sub.targetLanguage].filter(Boolean).join(" → "),
        sub: [sub.selectedDocType || sub.docType, sub.noOfDocuments && plural(sub.noOfDocuments, "doc", "docs")],
      };
    case "dummy_ticket":
      return {
        main: sub.destination,
        sub: [
          sub.tripType === "roundTrip" ? "Round trip" : "One way",
          range(sub.departureDate, sub.returnDate),
          plural(sub.paxCount || 1, "traveller", "travellers"),
        ],
      };
    case "insurance":
      return {
        main: sub.destination,
        sub: [range(sub.travelDate, sub.returnDate), plural(sub.tracking?.travellers || 1, "traveller", "travellers")],
      };
    default:
      return { main: sub.country || sub.destination || sub.docType, sub: [] };
  }
};

const submittedOn = (v) => {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return { date: "—", time: "" };
  return {
    date: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    time: d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
  };
};

const inputCls =
  "h-9 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#294d6b]";

export default function UserApplications() {
  const [, setLocation] = useLocation();

  const [stats, setStats] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [service, setService] = useState("all");
  const [status, setStatus] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const hasFilters = service !== "all" || status !== "all" || fromDate || toDate;

  const handleAuthError = (err) => {
    if (err?.response?.status === 401) {
      setLocation("/user/login");
      return true;
    }
    return false;
  };

  // Overall stats (independent of filters)
  useEffect(() => {
    userDashboardAPI
      .getDashboard()
      .then((res) => setStats(res.data?.stats || null))
      .catch((err) => handleAuthError(err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filtered list
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    userDashboardAPI
      .getSubmissions({
        page,
        limit: PAGE_SIZE,
        ...(service !== "all" && { serviceType: service }),
        ...(status !== "all" && { status }),
        ...(fromDate && { from: fromDate }),
        ...(toDate && { to: toDate }),
      })
      .then((res) => {
        if (cancelled) return;
        setSubmissions(res.data?.submissions || []);
        setPagination(res.data?.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch((err) => {
        if (cancelled || handleAuthError(err)) return;
        setError(err?.response?.data?.message || "Could not load your applications.");
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service, status, fromDate, toDate, page]);

  const updateFilter = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const resetFilters = () => {
    setService("all");
    setStatus("all");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  const statCards = [
    { label: "Total", value: stats?.totalSubmissions, cls: "text-[#294d6b]" },
    { label: "Pending", value: stats?.pending, cls: "text-amber-600" },
    { label: "Processing", value: stats?.processing, cls: "text-sky-600" },
    { label: "Approved", value: stats?.approved, cls: "text-emerald-600" },
    { label: "Dispatched", value: stats?.dispatched, cls: "text-violet-600" },
    { label: "Rejected", value: stats?.rejected, cls: "text-rose-600" },
  ];

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 lg:grid-cols-6">
        {statCards.map((s) => (
          <div key={s.label} className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <div className={`text-lg font-bold sm:text-xl ${s.cls}`}>{s.value ?? 0}</div>
            <div className="break-words text-[11px] font-medium text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 p-3">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Filter className="h-4 w-4 text-[#294d6b]" />
            Filters
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#294d6b] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block break-words text-[10px] font-semibold uppercase tracking-wide text-slate-500">Service Type</label>
            <select value={service} onChange={updateFilter(setService)} className={inputCls}>
              <option value="all">All Services</option>
              {USER_SERVICES.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block break-words text-[10px] font-semibold uppercase tracking-wide text-slate-500">Status</label>
            <select value={status} onChange={updateFilter(setStatus)} className={inputCls}>
              <option value="all">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block break-words text-[10px] font-semibold uppercase tracking-wide text-slate-500">Submitted From</label>
            <input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={updateFilter(setFromDate)}
              className={inputCls}
            />
          </div>

          <div>
            <label className="mb-1 block break-words text-[10px] font-semibold uppercase tracking-wide text-slate-500">Submitted To</label>
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={updateFilter(setToDate)}
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Your Applications</h2>
            <p className="text-sm text-slate-500">
              {pagination.total} {pagination.total === 1 ? "application" : "applications"}
              {hasFilters ? " (filtered)" : ""}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[240px] items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#294d6b]" />
          </div>
        ) : error ? (
          <div className="m-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
            {error}
          </div>
        ) : submissions.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-sm text-slate-600">
              {hasFilters ? "No applications match these filters." : "You have not submitted any applications yet."}
            </p>
          </div>
        ) : (
          <>
            {/* Phones: cards */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {submissions.map((sub) => {
                const st = STATUS_STYLES[sub.status] || STATUS_STYLES.Pending;
                const StIcon = st.Icon;
                const info = describe(sub);
                const when = submittedOn(sub.createdAt);
                return (
                  <li key={`${sub.serviceType}-${sub.id}`}>
                    <button
                      type="button"
                      onClick={() => setLocation(`/user/track/${sub.serviceType}/${sub.id}`)}
                      className="flex w-full items-start gap-3 px-3 py-3 text-left hover:bg-slate-50"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="break-words text-sm font-semibold text-slate-900">{serviceLabel(sub.serviceType)}</span>
                          <span className="flex-shrink-0 text-[11px] text-slate-400">{shortRef(sub.id)}</span>
                        </div>
                        <div className="break-words text-xs text-slate-700">{info.main || "—"}</div>
                        <div className="break-words text-[11px] text-slate-500">{info.sub.filter(Boolean).join(" · ")}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          Submitted {when.date} · {when.time}
                        </div>
                      </div>
                      <span className={`inline-flex flex-shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>
                        <StIcon className="h-3 w-3" />
                        {sub.status || "Pending"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Tablet / desktop: table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    {["Application", "Details", "Submitted On", "Status", ""].map((h, i) => (
                      <th
                        key={i}
                        className="whitespace-nowrap px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map((sub) => {
                    const st = STATUS_STYLES[sub.status] || STATUS_STYLES.Pending;
                    const StIcon = st.Icon;
                    const info = describe(sub);
                    const when = submittedOn(sub.createdAt);
                    return (
                      <tr key={`${sub.serviceType}-${sub.id}`} className="hover:bg-slate-50/80">
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="font-semibold text-slate-900">{serviceLabel(sub.serviceType)}</div>
                          <div className="text-[11px] text-slate-400">{shortRef(sub.id)}</div>
                        </td>
                        <td className="max-w-[280px] px-4 py-3">
                          <div className="break-words text-slate-800">{info.main || "—"}</div>
                          <div className="break-words text-xs text-slate-500">{info.sub.filter(Boolean).join(" · ")}</div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="text-slate-800">{when.date}</div>
                          <div className="text-xs text-slate-500">{when.time}</div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.cls}`}>
                            <StIcon className="h-3.5 w-3.5" />
                            {sub.status || "Pending"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setLocation(`/user/track/${sub.serviceType}/${sub.id}`)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#294d6b]/20 bg-[#294d6b]/10 px-3 py-1.5 text-xs font-semibold text-[#294d6b] transition hover:bg-[#294d6b]/15"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Track
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-5 py-4">
            <p className="text-sm text-slate-500">
              Page {pagination.page} of {pagination.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= pagination.totalPages}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
