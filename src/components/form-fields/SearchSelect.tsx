import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

export type SearchSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  /** "bare": no border/padding, for use inside a panel cell */
  variant?: "default" | "bare";
};

/** Dropdown with a search box (country, state, etc.). */
export default function SearchSelect({
  value,
  onChange,
  options,
  placeholder = "Select",
  searchPlaceholder = "Search...",
  emptyText = "No result found.",
  disabled,
  className = "",
  variant = "default",
}: SearchSelectProps) {
  const bare = variant === "bare";
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          data-placeholder={!value}
          disabled={disabled}
          className={[
            bare
              ? "flex w-full min-w-0 items-start justify-between gap-1 bg-transparent py-0.5 text-left text-sm font-semibold leading-snug focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              : "flex h-10 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 text-left text-sm focus:outline-none focus:ring-2 focus:ring-[#294d6b] disabled:cursor-not-allowed disabled:opacity-50",
            value ? "text-slate-900" : bare ? "text-[#294d6b]" : "text-slate-500",
            className,
          ].join(" ")}
        >
          <span className="min-w-0 break-words">{value || placeholder}</span>
          <ChevronsUpDown className={`flex-shrink-0 text-slate-400 ${bare ? "mt-0.5 h-3.5 w-3.5" : "ml-2 h-4 w-4"}`} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] min-w-[240px] p-0" align="start">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList className="max-h-64">
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((opt) => (
                <CommandItem
                  key={opt}
                  value={opt}
                  onSelect={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                >
                  <Check className={`mr-2 h-4 w-4 ${value === opt ? "opacity-100" : "opacity-0"}`} />
                  {opt}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
