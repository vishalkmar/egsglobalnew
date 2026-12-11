import SearchSelect from "./SearchSelect";
import { ALL_COUNTRIES } from "@/lib/countries";

type Props = {
  value: string;
  onChange: (country: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  variant?: "default" | "bare";
  /** For filters: when set, this option is shown at the top of the list (value = allLabel) */
  allLabel?: string;
};

/** Searchable country picker used by all forms and filters. */
export default function CountrySelect({ allLabel, placeholder = "Select Country", ...rest }: Props) {
  return (
    <SearchSelect
      {...rest}
      placeholder={placeholder}
      options={allLabel ? [allLabel, ...ALL_COUNTRIES] : ALL_COUNTRIES}
      searchPlaceholder="Search country..."
      emptyText="No country found."
    />
  );
}
