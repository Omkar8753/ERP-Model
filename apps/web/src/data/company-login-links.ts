import { Building2, Landmark, PackageCheck, Truck, type LucideIcon } from "lucide-react";

export interface CompanyLoginConfig {
  slug: string;
  name: string;
  category: string;
  initials: string;
  icon: LucideIcon;
  tone: string;
  eyebrow: string;
  headline: string;
  description: string;
  workspaceHint: string;
  theme: {
    primary: string;
    ink: string;
    accent: string;
    surface: string;
    soft: string;
  };
}

export const companyLoginLinks = [
  {
    slug: "reliance-retail",
    name: "Reliance Retail",
    category: "Retail workspace",
    initials: "RR",
    icon: Building2,
    tone: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
    eyebrow: "Retail operations",
    headline: "Make every store day flow.",
    description: "A focused workspace for store, supply, and support teams.",
    workspaceHint: "Stores · supply · shared services",
    theme: { primary: "#3e6699", ink: "#172a3f", accent: "#d7a15c", surface: "#f6f8fb", soft: "#e6edf5" }
  },
  {
    slug: "icici-bank",
    name: "ICICI Bank",
    category: "Banking workspace",
    initials: "IB",
    icon: Landmark,
    tone: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
    eyebrow: "Banking operations",
    headline: "Clarity for every team.",
    description: "A calm, secure entry point for your employee workspace.",
    workspaceHint: "People · service · operations",
    theme: { primary: "#365475", ink: "#15283c", accent: "#c8ae78", surface: "#f5f7f9", soft: "#e5ebf0" }
  },
  {
    slug: "blinkit",
    name: "Blinkit",
    category: "Quick-commerce workspace",
    initials: "B",
    icon: PackageCheck,
    tone: "bg-lime-50 text-lime-700 dark:bg-lime-500/10 dark:text-lime-300",
    eyebrow: "Quick-commerce teams",
    headline: "Ready when the shift starts.",
    description: "Bring store, delivery, and support work into one place.",
    workspaceHint: "Hubs · fulfilment · support",
    theme: { primary: "#496554", ink: "#182b22", accent: "#b8d47a", surface: "#f5f8f4", soft: "#e7eee5" }
  },
  {
    slug: "xpressbees",
    name: "Xpressbees",
    category: "Logistics workspace",
    initials: "X",
    icon: Truck,
    tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
    eyebrow: "Logistics operations",
    headline: "Keep every handoff moving.",
    description: "A dependable workspace for teams coordinating work across locations.",
    workspaceHint: "Depots · fleet · coordination",
    theme: { primary: "#65546f", ink: "#2a2232", accent: "#d5a06c", surface: "#f8f6f8", soft: "#eee8ef" }
  }
] as const satisfies readonly CompanyLoginConfig[];

export type CompanyLoginLink = (typeof companyLoginLinks)[number];

export function getCompanyLoginLink(slug: string | undefined): CompanyLoginLink | undefined {
  return companyLoginLinks.find((company) => company.slug === slug);
}
