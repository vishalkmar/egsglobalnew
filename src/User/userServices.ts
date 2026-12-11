import { FileBadge, FileText, Languages, ShieldCheck, ShieldPlus, Ticket } from "lucide-react";
import type { ElementType } from "react";

export type UserService = {
  key: string; // backend serviceType
  label: string;
  /** Short name for small screens / app */
  short: string;
  to: string;
  subtitle: string; // short text shown on the card
  description: string;
  icon: ElementType;
  /** Tailwind classes: icon colour + its light background */
  tone: string;
};

// User portal services — single source for cards, page titles and filters
export const USER_SERVICES: UserService[] = [
  {
    key: "mea",
    label: "MEA Attestation",
    short: "MEA",
    to: "/user/mea-attestation",
    subtitle: "MEA document attestation",
    description: "MEA attestation of educational, personal and commercial documents.",
    icon: ShieldCheck,
    tone: "text-sky-600 bg-sky-50",
  },
  {
    key: "pcc",
    label: "PCC Legalization",
    short: "PCC",
    to: "/user/pcc-legalization",
    subtitle: "Legalization for PCC",
    description: "Legalization of your Police Clearance Certificate.",
    icon: FileText,
    tone: "text-violet-600 bg-violet-50",
  },
  {
    key: "hrd",
    label: "HRD Attestation",
    short: "HRD",
    to: "/user/hrd-attestation",
    subtitle: "State HRD attestation",
    description: "State HRD attestation of educational documents.",
    icon: FileBadge,
    tone: "text-emerald-600 bg-emerald-50",
  },
  {
    key: "translation",
    label: "Translation",
    short: "Translation",
    to: "/user/translation",
    subtitle: "Certified document translation",
    description: "Certified translation of documents into any language.",
    icon: Languages,
    tone: "text-orange-500 bg-orange-50",
  },
  {
    key: "dummy_ticket",
    label: "Dummy Ticket",
    short: "Dummy Ticket",
    to: "/user/dummy-ticket",
    subtitle: "Ticket for application use",
    description: "One-way or round-trip dummy ticket for visa applications.",
    icon: Ticket,
    tone: "text-indigo-600 bg-indigo-50",
  },
  {
    key: "insurance",
    label: "Insurance",
    short: "Insurance",
    to: "/user/insurance",
    subtitle: "Travel insurance",
    description: "Travel insurance for one or more travellers.",
    icon: ShieldPlus,
    tone: "text-rose-500 bg-rose-50",
  },
];

export const serviceByKey = (key?: string) => USER_SERVICES.find((s) => s.key === key);
export const serviceByPath = (path: string) =>
  USER_SERVICES.find((s) => path === s.to || path.startsWith(s.to + "/"));
