import type { ElementType } from "react";
import { BadgeCheck, FileBadge, FileText, Languages, ShieldPlus, Stamp, Ticket } from "lucide-react";

export type ServiceType = "mea" | "pcc" | "hrd" | "translation" | "sticker_visa" | "dummy_ticket" | "insurance";

export type Row = Record<string, any> & { id: string; status?: string; createdAt?: string };

export type AdminService = {
  type: ServiceType;
  label: string;
  route: string;
  icon: ElementType;
  /** label of the extra dropdown filter (values come from the API facets) */
  filterLabel: string;
  /** whether submissions of this service carry uploaded files */
  hasFiles: boolean;
  /** short "what" line + secondary details for tables/cards */
  summary: (r: Row) => { main: string; sub: string };
  /** full field list for the detail view */
  fields: (r: Row) => Array<[string, any]>;
};

const plural = (n: any, one: string, many: string) => `${n} ${Number(n) === 1 ? one : many}`;
export const fmtDay = (v?: string) => {
  if (!v) return "";
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T00:00:00` : v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};
const range = (a?: string, b?: string) => [fmtDay(a), fmtDay(b)].filter(Boolean).join(" → ");
const join = (...parts: any[]) => parts.filter((p) => p !== undefined && p !== null && p !== "").join(" · ");

export const applicantName = (r: Row) =>
  r.name || [r.firstName, r.lastName].filter(Boolean).join(" ") || "—";
export const applicantPhone = (r: Row) => r.phone || r.contact || r.mobile || "";
export const travellersOf = (r: Row) => Number(r.tracking?.travellers) || Number(r.paxCount) || r.documents?.length || 1;

export const ADMIN_SERVICES: AdminService[] = [
  {
    type: "mea",
    label: "MEA Attestation",
    route: "/admin/mea-attestation",
    icon: BadgeCheck,
    filterLabel: "Country",
    hasFiles: true,
    summary: (r) => ({ main: r.country || "—", sub: join(r.docCategory, r.docType, plural(r.noOfDocuments || 0, "doc", "docs")) }),
    fields: (r) => [
      ["Country", r.country],
      ["Document Category", r.docCategory],
      ["Document Type", r.docType],
      ["No. of Documents", r.noOfDocuments],
    ],
  },
  {
    type: "pcc",
    label: "PCC Legalization",
    route: "/admin/pcc-legalization",
    icon: FileText,
    filterLabel: "Country",
    hasFiles: true,
    summary: (r) => ({ main: r.country || "—", sub: plural(r.noOfDocuments || 0, "doc", "docs") }),
    fields: (r) => [
      ["Country", r.country],
      ["No. of Documents", r.noOfDocuments],
      ["Company", r.companyName && r.companyName !== r.name && r.companyName !== "Individual" ? r.companyName : ""],
    ],
  },
  {
    type: "hrd",
    label: "HRD Attestation",
    route: "/admin/hrd-attestation",
    icon: FileBadge,
    filterLabel: "State",
    hasFiles: true,
    summary: (r) => ({ main: r.state || "—", sub: join(r.docType, plural(r.docCount || 0, "doc", "docs")) }),
    fields: (r) => [
      ["State of Study", r.state],
      ["No. of Documents", r.docCount],
      ["District", r.district],
      ["Document Type", r.docType],
      ["Message", r.message],
    ],
  },
  {
    type: "translation",
    label: "Translation",
    route: "/admin/translation",
    icon: Languages,
    filterLabel: "To Language",
    hasFiles: true,
    summary: (r) => ({
      main: [r.sourceLanguage, r.targetLanguage].filter(Boolean).join(" → ") || "—",
      sub: join(r.selectedDocType || r.docType, plural(r.noOfDocuments || 0, "doc", "docs")),
    }),
    fields: (r) => [
      ["From Language", r.sourceLanguage],
      ["To Language", r.targetLanguage],
      ["Document Type", r.selectedDocType || r.docType],
      ["No. of Documents", r.noOfDocuments],
      ["Country", r.country],
    ],
  },
  {
    type: "dummy_ticket",
    label: "Dummy Ticket",
    route: "/admin/dummy-ticket",
    icon: Ticket,
    filterLabel: "Destination",
    hasFiles: false,
    summary: (r) => ({
      main: r.destination || "—",
      sub: join(
        r.tripType === "roundTrip" ? "Round trip" : "One way",
        range(r.departureDate, r.returnDate),
        plural(travellersOf(r), "traveller", "travellers")
      ),
    }),
    fields: (r) => [
      ["Trip Type", r.tripType === "roundTrip" ? "Round Trip" : "One Way"],
      ["Destination", r.destination],
      ["Departure Date", fmtDay(r.departureDate)],
      ["Return Date", fmtDay(r.returnDate)],
      ["Travellers", travellersOf(r)],
    ],
  },
  {
    type: "insurance",
    label: "Insurance",
    route: "/admin/insurance",
    icon: ShieldPlus,
    filterLabel: "Destination",
    hasFiles: true,
    summary: (r) => ({
      main: r.destination || "—",
      sub: join(range(r.travelDate, r.returnDate), plural(travellersOf(r), "traveller", "travellers")),
    }),
    fields: (r) => [
      ["Destination", r.destination],
      ["Start Date", fmtDay(r.travelDate)],
      ["End Date", fmtDay(r.returnDate)],
      ["Duration", r.tripDuration ? `${r.tripDuration} days` : ""],
      ["Travellers", travellersOf(r)],
      ["Insurance Type", r.insuranceType && r.insuranceType !== "Travel Insurance" ? r.insuranceType : ""],
    ],
  },
  {
    type: "sticker_visa",
    label: "Sticker Visa",
    route: "/admin/sticker-visa",
    icon: Stamp,
    filterLabel: "Country",
    hasFiles: true,
    summary: (r) => ({ main: r.country || "—", sub: join(r.visaType, r.noOfDays ? `${r.noOfDays} days` : "") }),
    fields: (r) => [
      ["Country", r.country],
      ["Visa Type", r.visaType],
      ["No. of Days", r.noOfDays],
    ],
  },
];

export const serviceOf = (type: string) => ADMIN_SERVICES.find((s) => s.type === type);
