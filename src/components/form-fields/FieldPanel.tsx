import { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import CountrySelect from "./CountrySelect";
import SearchSelect from "./SearchSelect";
import SelectWithOther from "./SelectWithOther";

/**
 * Travel-search style field panel used by every user form.
 * Fixed layouts so rows are always full (no orphan cells):
 *  - cols={4}: 2 x 2 on phones, one row of 4 from sm
 *  - cols={2}: always one row (main field wider)
 */
export function Panel({ cols = 4, children }: { cols?: 2 | 4; children: ReactNode }) {
  return (
    <div
      className={[
        "field-panel grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200",
        cols === 2 ? "grid-cols-[1.4fr_1fr]" : "grid-cols-2 sm:grid-cols-4",
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function Cell({
  label,
  required,
  disabled,
  children,
}: {
  label: string;
  required?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={[
        "field-cell relative flex min-w-0 flex-col justify-center gap-0.5 px-3 py-2",
        disabled ? "bg-slate-50" : "bg-white hover:bg-slate-50 focus-within:bg-[#294d6b]/[0.04]",
      ].join(" ")}
    >
      <div className="field-cell__label break-words text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/* ---------------- value controls ---------------- */

export function CountryCell({
  value,
  onChange,
  label = "Country",
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
}) {
  return (
    <Cell label={label} required>
      <CountrySelect value={value} onChange={onChange} placeholder="Select country" variant="bare" />
    </Cell>
  );
}

export function SearchCell({
  label,
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
  searchPlaceholder?: string;
  emptyText?: string;
}) {
  return (
    <Cell label={label} required>
      <SearchSelect
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        searchPlaceholder={searchPlaceholder}
        emptyText={emptyText}
        variant="bare"
      />
    </Cell>
  );
}

export function OtherSelectCell({
  label,
  value,
  onChange,
  options,
  placeholder,
  otherPlaceholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
  otherPlaceholder: string;
  disabled?: boolean;
}) {
  return (
    <Cell label={label} required disabled={disabled}>
      <SelectWithOther
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        otherPlaceholder={disabled ? placeholder : otherPlaceholder}
        disabled={disabled}
        variant="bare"
      />
    </Cell>
  );
}

/** − n + stepper (documents, travellers); the label already names the unit */
export function CountCell({
  label,
  value,
  onChange,
  max,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  max: number;
}) {
  const btn =
    "grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-[#294d6b] hover:text-[#294d6b] disabled:opacity-40";
  return (
    <Cell label={label} required>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label={`Decrease ${label}`}>
          <Minus className="h-3 w-3" />
        </button>
        <span className="min-w-[1.25rem] text-center text-sm font-bold text-slate-900" aria-live="polite">
          {value}
        </span>
        <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`Increase ${label}`} title={`Max ${max}`}>
          <Plus className="h-3 w-3" />
        </button>
      </div>
    </Cell>
  );
}

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function DateCell({
  label,
  value,
  onChange,
  min,
  required,
  disabled,
  disabledText = "Not required",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  min?: string;
  required?: boolean;
  disabled?: boolean;
  disabledText?: string;
}) {
  return (
    <Cell label={label} required={required} disabled={disabled}>
      {disabled ? (
        <span className="block py-1 text-sm text-slate-400">{disabledText}</span>
      ) : (
        <input
          type="date"
          aria-label={label}
          value={value}
          min={min}
          required={required}
          onChange={(e) => onChange(e.target.value)}
          className="block min-h-8 w-full min-w-0 bg-transparent text-sm font-medium text-slate-700 outline-none"
        />
      )}
    </Cell>
  );
}

/** Two-option pill toggle (e.g. One Way / Round Trip) */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={[
            "rounded-full px-4 py-2 text-xs font-semibold transition",
            value === o.value ? "bg-[#294d6b] text-white shadow-sm" : "text-slate-600 hover:text-[#294d6b]",
          ].join(" ")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
