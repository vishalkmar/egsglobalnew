import { useState } from "react";
import SearchSelect from "./SearchSelect";

export const OTHER_OPTION = "Other";

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  otherPlaceholder?: string;
  disabled?: boolean;
  /** "bare": no border, for use inside a panel cell */
  variant?: "default" | "bare";
};

const defaultCls =
  "w-full h-10 bg-white border border-slate-300 rounded-lg px-3 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#294d6b] disabled:cursor-not-allowed disabled:opacity-50";
const bareInputCls =
  "w-full min-w-0 bg-transparent border-0 border-b border-dashed border-slate-300 p-0 py-0.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#294d6b] focus:outline-none focus:ring-0";

/**
 * Dropdown whose last option is always "Other".
 * Choosing "Other" shows a text box; the parent receives the typed text.
 * To reset it from the parent, change this component's `key`.
 */
export default function SelectWithOther({
  value,
  onChange,
  options,
  placeholder = "Select",
  otherPlaceholder = "Please specify",
  disabled,
  variant = "default",
}: Props) {
  const bare = variant === "bare";
  const selectCls = defaultCls;
  const inputCls = bare ? bareInputCls : defaultCls;
  const [isOther, setIsOther] = useState(() => Boolean(value) && !options.includes(value));

  const handleSelect = (next: string) => {
    if (next === OTHER_OPTION) {
      setIsOther(true);
      onChange("");
      return;
    }
    setIsOther(false);
    onChange(next);
  };

  // No preset options (e.g. category is "Other") => plain text box
  if (!options.length) {
    return (
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={otherPlaceholder}
        className={inputCls}
        disabled={disabled}
        required
      />
    );
  }

  if (bare) {
    return (
      <div className="space-y-1">
        <SearchSelect
          value={isOther ? OTHER_OPTION : value}
          onChange={handleSelect}
          options={[...options, OTHER_OPTION]}
          placeholder={placeholder}
          searchPlaceholder="Search..."
          disabled={disabled}
          variant="bare"
        />
        {isOther && (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={otherPlaceholder}
            className={inputCls}
            disabled={disabled}
            required
            autoFocus
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <select
        value={isOther ? OTHER_OPTION : value}
        onChange={(e) => handleSelect(e.target.value)}
        className={selectCls}
        disabled={disabled}
        required
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        <option value={OTHER_OPTION}>Other</option>
      </select>

      {isOther && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={otherPlaceholder}
          className={inputCls}
          disabled={disabled}
          required
          autoFocus
        />
      )}
    </div>
  );
}
