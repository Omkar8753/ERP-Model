import { Building2, Landmark, PackageCheck, Truck, type LucideIcon } from "lucide-react";
import { getSeededCompanyBrandAsset } from "@erp/types";

export interface CompanyLoginConfig {
  slug: string;
  name: string;
  logoUrl?: string;
  heroImageUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  tagline?: string;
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
  pickerDescription?: string;
  loginCopy?: {
    heroFootnote?: string;
    formEyebrow?: string;
    formTitle?: string;
    formDescription?: string;
    privacyText?: string;
    supportText?: string;
    footerLabel?: string;
    footerDetail?: string;
  };
  loginStyle?: {
    heroBackgroundColor?: string;
    heroTextColor?: string;
    heroMutedColor?: string;
    heroDemoLabelColor?: string;
    heroFootnoteColor?: string;
    heroOverlay?: string;
    heroEyebrowColor?: string;
    heroCopyOffset?: string;
    heroMobileCopyOffset?: string;
    heroTitleTextShadow?: string;
    heroFootnoteTextShadow?: string;
    heroDescriptionDisplay?: string;
    formEyebrowColor?: string;
    backLinkColor?: string;
    linkColor?: string;
    inputBorderColor?: string;
    buttonBackground?: string;
    buttonHoverBackground?: string;
    buttonHoverFilter?: string;
    buttonShadow?: string;
    privacyDotColor?: string;
    privacyDotShadow?: string;
    logoHeight?: string;
  };
}

export const companyLoginLinks: CompanyLoginConfig[] = [
  {
    slug: "reliance-retail",
    name: "Reliance Retail",
    logoUrl: getSeededCompanyBrandAsset("reliance-retail")?.logoUrl,
    heroImageUrl: "/brands/Reliance-Retail-Hero-Section-Login-Page.png",
    primaryColor: "#df1e32",
    accentColor: "#03339f",
    tagline: "Retail operations · Team workspace",
    category: "Retail workspace",
    initials: "RR",
    icon: Building2,
    tone: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
    eyebrow: "Store operations",
    headline: "Connecting every store.",
    description: "",
    workspaceHint: "Stores · supply · shared services",
    theme: { primary: "#3e6699", ink: "#172a3f", accent: "#d7a15c", surface: "#f6f8fb", soft: "#e6edf5" },
    pickerDescription: "Stores · Supply · Retail operations",
    loginCopy: {
      heroFootnote: "For authorized retail teams only.",
      formEyebrow: "Retail workspace access",
      formDescription: "Enter your registered work email and password to access your workspace.",
      privacyText: "Sign in with your registered work account.",
      supportText: "Need access? Contact your retail administrator.",
      footerLabel: "Retail workspace access",
      footerDetail: "Secure access · Retail teams · Internal use"
    },
    loginStyle: {
      heroBackgroundColor: "#1e1f1e",
      heroTextColor: "#1e1f1e",
      heroMutedColor: "rgba(30, 31, 30, 0.68)",
      heroDemoLabelColor: "rgba(30, 31, 30, 0.68)",
      heroFootnoteColor: "#111827",
      heroOverlay: "linear-gradient(180deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.58))",
      heroEyebrowColor: "#03339f",
      heroCopyOffset: "clamp(48px, calc(11vh - 24px), 102px)",
      heroFootnoteTextShadow: "0 1px 8px rgba(255, 255, 255, 0.58)",
      backLinkColor: "#697587"
    }
  },
  {
    slug: "icici-bank",
    name: "ICICI Bank",
    logoUrl: getSeededCompanyBrandAsset("icici-bank")?.logoUrl,
    heroImageUrl: "/brands/ICICI-Bank-Hero-Section-Login-Page.png",
    primaryColor: "#ea7122",
    accentColor: "#a72d2a",
    tagline: "ICICI Bank Employee Portal",
    category: "Banking workspace",
    initials: "IB",
    icon: Landmark,
    tone: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
    eyebrow: "Banking operations",
    headline: "Clarity for every team.",
    description: "A calm, secure entry point for your employee workspace.",
    workspaceHint: "People · service · operations",
    theme: { primary: "#365475", ink: "#15283c", accent: "#c8ae78", surface: "#f5f7f9", soft: "#e5ebf0" },
    pickerDescription: "Banking · Services · Operations",
    loginCopy: {
      heroFootnote: "For authorized employees only.",
      formEyebrow: "Welcome to your workspace",
      privacyText: "Sign in with your company credentials to continue.",
      supportText: "Having trouble signing in? Contact your IT support team.",
      footerDetail: "Secure sign-in · Employee access · Work account required"
    },
    loginStyle: {
      heroBackgroundColor: "#1a1a1a",
      heroTextColor: "#ffffff",
      heroMutedColor: "#ffffff",
      heroDemoLabelColor: "#ffffff",
      heroFootnoteColor: "rgba(255, 255, 255, 0.92)",
      heroEyebrowColor: "#ffffff",
      heroDescriptionDisplay: "none",
      formEyebrowColor: "#e35205",
      linkColor: "#e35205",
      buttonBackground: "linear-gradient(135deg, #e35205, #f58220)",
      buttonHoverBackground: "#9e1b1b",
      buttonHoverFilter: "none"
    }
  },
  {
    slug: "blinkit",
    name: "Blinkit",
    logoUrl: getSeededCompanyBrandAsset("blinkit")?.logoUrl,
    heroImageUrl: "/brands/Blinkit-Hero-Section-Login-Page.png",
    primaryColor: "#2b8a15",
    accentColor: "#f7cb46",
    tagline: "Rapid delivery · Team workspace",
    category: "Quick-commerce workspace",
    initials: "B",
    icon: PackageCheck,
    tone: "bg-lime-50 text-lime-700 dark:bg-lime-500/10 dark:text-lime-300",
    eyebrow: "Delivery operations",
    headline: "Every minute moves us",
    description: "",
    workspaceHint: "Hubs · fulfilment · support",
    theme: { primary: "#496554", ink: "#182b22", accent: "#b8d47a", surface: "#f5f8f4", soft: "#e7eee5" },
    pickerDescription: "Delivery · Fulfilment · Operations",
    loginCopy: {
      heroFootnote: "For authorized team members only.",
      formEyebrow: "Workspace access",
      formTitle: "Blinkit workspace sign-in",
      privacyText: "Use your registered workspace credentials.",
      supportText: "Need access? Contact your team administrator.",
      footerLabel: "Team workspace access"
    },
    loginStyle: {
      heroBackgroundColor: "#1e1f1e",
      heroTextColor: "#ffffff",
      heroMutedColor: "rgba(255, 255, 255, 0.64)",
      heroDemoLabelColor: "rgba(255, 255, 255, 0.72)",
      heroFootnoteColor: "rgba(255, 255, 255, 0.92)",
      heroEyebrowColor: "#ffffff",
      heroCopyOffset: "calc(clamp(72px, 11vh, 126px) + 32px + 1in - 4cm)",
      heroMobileCopyOffset: "calc(62px + 1in - 4cm)",
      heroTitleTextShadow: "0 2px 18px rgba(0, 0, 0, 0.42)",
      linkColor: "#0c831f",
      inputBorderColor: "#cbdcc9",
      buttonBackground: "linear-gradient(135deg, #073b1a, #0c831f)",
      buttonHoverBackground: "linear-gradient(135deg, #0c831f, #18a334)",
      buttonHoverFilter: "none",
      buttonShadow: "0 9px 20px rgba(12, 131, 31, 0.22), inset 0 0 0 1px rgba(255, 211, 78, 0.22)",
      privacyDotColor: "#0c831f",
      privacyDotShadow: "0 0 0 3px rgba(255, 211, 78, 0.28)"
    }
  },
  {
    slug: "xpressbees",
    name: "Xpressbees",
    logoUrl: getSeededCompanyBrandAsset("xpressbees")?.logoUrl,
    heroImageUrl: "/brands/Xpress-Bees-Hero-Section-Login-page.png",
    primaryColor: "#f16628",
    accentColor: "#f16628",
    tagline: "Logistics hub · Team workspace",
    category: "Logistics workspace",
    initials: "X",
    icon: Truck,
    tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
    eyebrow: "Logistics operations",
    headline: "Every shipment counts.",
    description: "",
    workspaceHint: "Depots · fleet · coordination",
    theme: { primary: "#65546f", ink: "#2a2232", accent: "#d5a06c", surface: "#f8f6f8", soft: "#eee8ef" },
    pickerDescription: "Logistics · Fleet · Shipments",
    loginCopy: {
      heroFootnote: "For authorized logistics teams only.",
      formEyebrow: "Workspace access",
      formDescription: "Enter your registered work email and password to access your workspace.",
      privacyText: "Sign in with your registered work account.",
      supportText: "Access support? Contact your logistics administrator",
      footerDetail: "Secure access · Team workspace · Internal use"
    },
    loginStyle: {
      heroBackgroundColor: "#1e1f1e",
      heroTextColor: "#ffffff",
      heroMutedColor: "rgba(255, 255, 255, 0.64)",
      heroDemoLabelColor: "rgba(255, 255, 255, 0.72)",
      heroFootnoteColor: "rgba(255, 255, 255, 0.92)",
      heroEyebrowColor: "#f16628",
      backLinkColor: "#697587"
    }
  }
];

export type CompanyLoginLink = CompanyLoginConfig;

export function getCompanyLoginLink(slug: string | undefined): CompanyLoginLink | undefined {
  return companyLoginLinks.find((company) => company.slug === slug);
}
