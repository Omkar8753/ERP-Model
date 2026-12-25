import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import {
  COMPANY_DOMAIN_TYPES,
  DOMAIN_TYPE_LABELS,
  type CompanyDomainType,
  type DomainWorkspaceProps
} from "@erp/types";

type WorkspaceComponent = LazyExoticComponent<ComponentType<DomainWorkspaceProps>>;

export interface DomainWorkspaceEntry {
  routePath: string;
  defaultPath: string;
  label: string;
  component: WorkspaceComponent;
}

const BankingWorkspace: WorkspaceComponent = lazy(async () => {
  const { BankingWorkspace: Component } = await import("./banking/BankingWorkspace");
  return { default: (props) => <Component {...props} domainType="BANKING" /> };
});

const RetailWorkspace: WorkspaceComponent = lazy(async () => {
  const { RetailWorkspace: Component } = await import("./retail/RetailWorkspace");
  return { default: (props) => <Component {...props} domainType="RETAIL" /> };
});

const LogisticsWorkspace: WorkspaceComponent = lazy(async () => {
  const { LogisticsWorkspace: Component } = await import("./logistics/LogisticsWorkspace");
  return { default: (props) => <Component {...props} domainType="LOGISTICS" /> };
});

const QcWorkspace: WorkspaceComponent = lazy(async () => {
  const { QcWorkspace: Component } = await import("./qc/QcWorkspace");
  return { default: (props) => <Component {...props} domainType="QUICK_COMMERCE_QC" /> };
});

export const DOMAIN_WORKSPACE_REGISTRY: Record<CompanyDomainType, DomainWorkspaceEntry> = {
  BANKING: {
    routePath: "workspaces/banking",
    defaultPath: "/workspaces/banking",
    label: DOMAIN_TYPE_LABELS.BANKING,
    component: BankingWorkspace
  },
  RETAIL: {
    routePath: "workspaces/retail",
    defaultPath: "/workspaces/retail",
    label: DOMAIN_TYPE_LABELS.RETAIL,
    component: RetailWorkspace
  },
  QUICK_COMMERCE_QC: {
    routePath: "qc",
    defaultPath: "/qc/dashboard",
    label: DOMAIN_TYPE_LABELS.QUICK_COMMERCE_QC,
    component: QcWorkspace
  },
  LOGISTICS: {
    routePath: "workspaces/logistics",
    defaultPath: "/workspaces/logistics",
    label: DOMAIN_TYPE_LABELS.LOGISTICS,
    component: LogisticsWorkspace
  }
};

export function resolveDefaultWorkspacePath(domainType: CompanyDomainType): string {
  return DOMAIN_WORKSPACE_REGISTRY[domainType].defaultPath;
}

export const DOMAIN_WORKSPACE_TYPES = COMPANY_DOMAIN_TYPES;
