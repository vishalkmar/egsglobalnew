import { ReactNode, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileCheck,
  FileText,
  Loader2,
  Package,
  PackageCheck,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AdminDoc,
  adminFetch,
  docKind,
  downloadAll,
  downloadFile,
  fileNameOf,
  isImage,
  isPdf,
  safeUrl,
} from "../lib/adminApi";
import { Row, applicantName, applicantPhone, serviceOf } from "../adminServices";

export const STATUSES = ["Pending", "Processing", "Approved", "Rejected", "Dispatched", "Received"] as const;

export const STATUS_STYLE: Record<string, { cls: string; dot: string; Icon: any }> = {
  Pending: { cls: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500", Icon: Clock },
  Processing: { cls: "bg-sky-50 text-sky-700 border-sky-200", dot: "bg-sky-500", Icon: Package },
  Approved: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500", Icon: CheckCircle2 },
  Rejected: { cls: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500", Icon: AlertCircle },
  Dispatched: { cls: "bg-violet-50 text-violet-700 border-violet-200", dot: "bg-violet-500", Icon: FileCheck },
  Received: { cls: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-500", Icon: PackageCheck },
};

export const fmtDateTime = (v?: string) => {
  const d = v ? new Date(v) : null;
  if (!d || Number.isNaN(d.getTime())) return { date: "—", time: "" };
  return {
    date: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    time: d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }),
  };
};

export const shortRef = (id?: string) => `APP-${String(id || "").replace(/-/g, "").slice(0, 6).toUpperCase()}`;

export function StatusPill({ status }: { status?: string }) {
  const st = STATUS_STYLE[status || "Pending"] || STATUS_STYLE.Pending;
  const Icon = st.Icon;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>
      <Icon className="h-3 w-3" />
      {status || "Pending"}
    </span>
  );
}

/** Status dropdown coloured like the pill */
export function StatusSelect({
  value,
  onChange,
  disabled,
}: {
  value?: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const st = STATUS_STYLE[value || "Pending"] || STATUS_STYLE.Pending;
  return (
    <select
      value={value || "Pending"}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={`h-8 rounded-lg border px-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-[#294d6b]/30 disabled:opacity-60 ${st.cls}`}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s} className="bg-white text-slate-900">
          {s}
        </option>
      ))}
    </select>
  );
}

/* ---------------- stats ---------------- */

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">{children}</div>;
}

export function StatCard({
  label,
  value,
  dot,
  active,
  onClick,
}: {
  label: string;
  value: number | string;
  dot?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={[
        "min-w-0 rounded-xl border px-3 py-2.5 text-left transition",
        active ? "border-[#294d6b] bg-[#294d6b]/[0.06] ring-1 ring-[#294d6b]/20" : "border-slate-200 bg-white",
        onClick ? "hover:border-[#294d6b]/40" : "cursor-default",
      ].join(" ")}
    >
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
        {dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}
        {label}
      </div>
      <div className="mt-0.5 text-xl font-bold text-slate-900">{value}</div>
    </button>
  );
}

/* ---------------- filters ---------------- */

export const inputCls =
  "h-9 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 outline-none focus:border-[#294d6b] focus:ring-2 focus:ring-[#294d6b]/20";

export function FilterField({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</label>
      {children}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  total,
  onPage,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPage: (p: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-3 py-2.5 text-xs text-slate-600 sm:px-4">
      <span>
        {total} record{total === 1 ? "" : "s"} · Page {page} of {totalPages}
      </span>
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-medium hover:bg-slate-50 disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Prev
        </button>
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-medium hover:bg-slate-50 disabled:opacity-40"
        >
          Next <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ---------------- files ---------------- */

function FileTile({ doc, i }: { doc: AdminDoc; i: number }) {
  const [busy, setBusy] = useState(false);
  const name = fileNameOf(doc, `file-${i + 1}`);
  return (
    <li className="flex min-w-0 items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-2">
      <a
        href={safeUrl(doc.url)}
        target="_blank"
        rel="noreferrer"
        className="grid h-12 w-12 flex-shrink-0 place-items-center overflow-hidden rounded-md border border-slate-200 bg-slate-50"
        title="Open"
      >
        {isImage(doc) ? (
          <img src={safeUrl(doc.url)} alt={name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <FileText className={`h-6 w-6 ${isPdf(doc) ? "text-rose-500" : "text-slate-500"}`} />
        )}
      </a>
      <div className="min-w-0 flex-1">
        <p className="break-all text-xs font-medium text-slate-800">{name}</p>
        <p className="text-[11px] text-slate-500">
          {isPdf(doc) ? "PDF" : isImage(doc) ? "Image" : "File"}
          {doc.size ? ` · ${doc.size >= 1048576 ? (doc.size / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(doc.size / 1024)) + " KB"}` : ""}
        </p>
      </div>
      <div className="flex flex-shrink-0 gap-1">
        <a
          href={safeUrl(doc.url)}
          target="_blank"
          rel="noreferrer"
          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#294d6b]"
          title="View"
          aria-label={`View ${name}`}
        >
          <ExternalLink className="h-4 w-4" />
        </a>
        <button
          type="button"
          onClick={async () => {
            setBusy(true);
            await downloadFile(doc.url, name);
            setBusy(false);
          }}
          className="grid h-8 w-8 place-items-center rounded-lg bg-[#294d6b] text-white hover:bg-[#1f3b54]"
          title="Download"
          aria-label={`Download ${name}`}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        </button>
      </div>
    </li>
  );
}

/** Documents + passport copies, each with preview, view and download; plus "Download all" */
export function FilesSection({ docs, prefix = "" }: { docs: AdminDoc[]; prefix?: string }) {
  const [busy, setBusy] = useState(false);
  if (!docs.length) return <p className="text-sm text-slate-500">No files uploaded.</p>;

  const groups = [
    { title: "Documents", items: docs.filter((d) => docKind(d) === "document") },
    { title: "Passport Copies", items: docs.filter((d) => docKind(d) === "passport") },
  ].filter((g) => g.items.length);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-slate-500">{docs.length} file{docs.length === 1 ? "" : "s"}</span>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await downloadAll(docs, prefix);
            setBusy(false);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#294d6b]/30 bg-[#294d6b]/10 px-3 text-xs font-semibold text-[#294d6b] hover:bg-[#294d6b]/15 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          Download all
        </button>
      </div>
      {groups.map((g) => (
        <div key={g.title}>
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            {g.title} ({g.items.length})
          </div>
          <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {g.items.map((d, i) => (
              <FileTile key={d.id || `${d.url}-${i}`} doc={d} i={i} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Small "n files" button for table rows */
export function FilesButton({ docs, onClick }: { docs: AdminDoc[]; onClick: () => void }) {
  const docsN = docs.filter((d) => docKind(d) === "document").length;
  const passN = docs.length - docsN;
  if (!docs.length) return <span className="text-xs text-slate-400">No files</span>;
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#294d6b] hover:bg-slate-50"
    >
      <FileText className="h-3.5 w-3.5" />
      {docsN > 0 && `${docsN} doc${docsN === 1 ? "" : "s"}`}
      {docsN > 0 && passN > 0 && " · "}
      {passN > 0 && `${passN} passport`}
    </button>
  );
}

/* ---------------- detail dialog ---------------- */

type HistoryItem = { id?: string; fromStatus?: string | null; toStatus: string; note?: string | null; createdAt: string; changedByRole?: string };

export function SubmissionDialog({
  row,
  type,
  open,
  onOpenChange,
  initialTab = "details",
}: {
  row: Row | null;
  type: string;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initialTab?: "details" | "files";
}) {
  const svc = serviceOf(type);
  const [history, setHistory] = useState<HistoryItem[] | null>(null);

  useEffect(() => {
    if (!open || !row) return;
    setHistory(null);
    adminFetch<{ history: HistoryItem[] }>(`/admin/submissions/${type}/${row.id}/timeline`)
      .then((d) => setHistory(d.history || []))
      .catch(() => setHistory([]));
  }, [open, row, type]);

  if (!row || !svc) return null;
  const when = fmtDateTime(row.createdAt);
  const fields = svc.fields(row).filter(([, v]) => v !== undefined && v !== null && v !== "");
  const docs: AdminDoc[] = row.documents || [];
  const prefix = `${shortRef(row.id)}-`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-3xl overflow-y-auto rounded-2xl p-4 sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="flex flex-wrap items-center gap-2 text-base">
            {svc.label}
            <span className="text-xs font-medium text-slate-400">{shortRef(row.id)}</span>
            <StatusPill status={row.status} />
          </DialogTitle>
          <DialogDescription className="text-xs">
            Submitted {when.date} · {when.time}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {initialTab === "details" && (
            <>
              <section>
                <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Applicant</h4>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 rounded-xl border border-slate-200 p-3 text-sm sm:grid-cols-3">
                  <Item label="Name" value={applicantName(row)} />
                  <Item label="Email" value={row.email} breakAll />
                  <Item label="Phone" value={applicantPhone(row)} />
                </dl>
              </section>

              <section>
                <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Application</h4>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 rounded-xl border border-slate-200 p-3 text-sm sm:grid-cols-2">
                  {fields.map(([k, v]) => (
                    <Item key={k} label={k} value={v} />
                  ))}
                </dl>
              </section>
            </>
          )}

          {svc.hasFiles && (
            <section>
              <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Files</h4>
              <FilesSection docs={docs} prefix={prefix} />
            </section>
          )}

          {initialTab === "details" && (
            <section>
              <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Status History</h4>
              {history === null ? (
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
              ) : history.length === 0 ? (
                <p className="text-sm text-slate-500">No status changes yet.</p>
              ) : (
                <ol className="space-y-2 border-l-2 border-slate-200 pl-3">
                  {history.map((h, i) => {
                    const t = fmtDateTime(h.createdAt);
                    return (
                      <li key={h.id || i} className="text-sm">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusPill status={h.toStatus} />
                          <span className="text-xs text-slate-500">
                            {t.date} · {t.time}
                            {h.changedByRole ? ` · by ${h.changedByRole}` : ""}
                          </span>
                        </div>
                        {h.note && <p className="mt-0.5 text-xs text-slate-600">{h.note}</p>}
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Item({ label, value, breakAll }: { label: string; value: any; breakAll?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] text-slate-500">{label}</dt>
      <dd className={`font-medium text-slate-900 ${breakAll ? "break-all" : "break-words"}`}>{value || "—"}</dd>
    </div>
  );
}
