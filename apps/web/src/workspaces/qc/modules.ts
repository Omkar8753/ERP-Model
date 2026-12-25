import {
  Activity,
  BarChart3,
  ClipboardList,
  Headset,
  LayoutDashboard,
  PackageCheck,
  Wallet,
  type LucideIcon
} from "lucide-react";

export type QcModuleId = "dashboard" | "live-ops" | "cash" | "pickers" | "reports" | "service" | "audit";

export interface QcModule {
  id: QcModuleId;
  path: string;
  label: string;
  chunk: number;
  description: string;
}

export const QC_MODULES: readonly QcModule[] = [
  {
    id: "dashboard",
    path: "/qc/dashboard",
    label: "Dashboard",
    chunk: 3,
    description: "Store performance and operations overview."
  },
  {
    id: "live-ops",
    path: "/qc/live-ops",
    label: "Live Ops & BI",
    chunk: 3,
    description: "Live order movement and operational analytics."
  },
  {
    id: "cash",
    path: "/qc/cash",
    label: "Cash Office",
    chunk: 4,
    description: "Rider cash reconciliation and settlement review."
  },
  {
    id: "pickers",
    path: "/qc/pickers",
    label: "Pickers",
    chunk: 5,
    description: "Picker availability and order assignment."
  },
  {
    id: "reports",
    path: "/qc/reports",
    label: "Reports",
    chunk: 6,
    description: "Operational reports for the quick-commerce tenant."
  },
  {
    id: "service",
    path: "/qc/service",
    label: "Service & Complaints",
    chunk: 7,
    description: "Service desk and order complaint management."
  },
  {
    id: "audit",
    path: "/qc/audit",
    label: "Audit Log",
    chunk: 8,
    description: "Persisted operational events for the authenticated tenant."
  }
];

export const QC_MODULE_ICONS: Record<QcModuleId, LucideIcon> = {
  dashboard: LayoutDashboard,
  "live-ops": Activity,
  cash: Wallet,
  pickers: PackageCheck,
  reports: BarChart3,
  service: Headset,
  audit: ClipboardList
};
