import { AlertCircle, CheckCircle2, Clock, FileCheck, Package, PackageCheck } from "lucide-react";
import type { ElementType } from "react";

export const APPLICATION_STATUSES = ["Pending", "Processing", "Approved", "Rejected", "Dispatched", "Received"];

export const STATUS_STYLES: Record<string, { cls: string; Icon: ElementType }> = {
  Pending: { cls: "bg-amber-50 text-amber-700 border-amber-200", Icon: Clock },
  Processing: { cls: "bg-sky-50 text-sky-700 border-sky-200", Icon: Package },
  Approved: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", Icon: CheckCircle2 },
  Rejected: { cls: "bg-rose-50 text-rose-700 border-rose-200", Icon: AlertCircle },
  Dispatched: { cls: "bg-violet-50 text-violet-700 border-violet-200", Icon: FileCheck },
  Received: { cls: "bg-slate-100 text-slate-700 border-slate-200", Icon: PackageCheck },
};

export const statusStyle = (status?: string) => STATUS_STYLES[status || ""] || STATUS_STYLES.Pending;

/** Short, human-readable reference derived from the UUID, e.g. APP-1A2B3C */
export const shortRef = (id?: string) => `APP-${String(id || "").replace(/-/g, "").slice(0, 6).toUpperCase()}`;
