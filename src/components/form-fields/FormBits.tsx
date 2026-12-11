import { createContext, ReactNode, useContext, useEffect } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";

export const FormBusyContext = createContext<((busy: boolean) => void) | null>(null);

/** Label + field + optional hint (shared layout for all user forms) */
export function Field({
  label,
  required,
  optional,
  hint,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`form-field min-w-0 ${className}`}>
      <label className="form-field__label mb-1 block break-words text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        <span>{label}{required && <span className="text-rose-500"> *</span>}</span>
        {optional && <span className="form-field__optional">Optional</span>}
      </label>
      {children}
      {hint && <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

export function FormAlert({ error, success }: { error?: string | null; success?: string | null }) {
  if (!error && !success) return null;
  return error ? (
    <div role="alert" className="flex gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
      <p>{error}</p>
    </div>
  ) : (
    <div role="status" className="flex gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
      <p>{success}</p>
    </div>
  );
}

export function SubmitButton({
  submitting,
  disabled,
  label = "Submit Enquiry",
  submittingLabel = "Submitting...",
}: {
  submitting: boolean;
  disabled?: boolean;
  label?: string;
  submittingLabel?: string;
}) {
  const setBusy = useContext(FormBusyContext);
  useEffect(() => {
    setBusy?.(submitting);
    return () => setBusy?.(false);
  }, [submitting, setBusy]);
  return (
    <button
      type="submit"
      disabled={disabled || submitting}
      className="form-submit inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#294d6b] to-[#1f3b54] text-sm font-semibold text-white shadow-sm transition hover:from-[#1f3b54] hover:to-[#162b3d] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
      {submitting ? submittingLabel : label}
    </button>
  );
}

/** Number of documents — from 1 to max */
export function DocCountInput({
  value,
  onChange,
  max = 20,
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
}) {
  return (
    <input
      type="number"
      min={1}
      max={max}
      value={String(value)}
      onChange={(e) => {
        const onlyNum = e.target.value.replace(/[^\d]/g, "");
        onChange(Math.min(Math.max(Number(onlyNum || "1"), 1), max));
      }}
      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#294d6b]"
      required
    />
  );
}

/** Fired after an application is submitted so the layout can refresh Recent Applications */
export const APPLICATIONS_CHANGED_EVENT = "egs:applications-changed";
export const notifyApplicationsChanged = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(APPLICATIONS_CHANGED_EVENT));
};
