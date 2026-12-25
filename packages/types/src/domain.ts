export const COMPANY_DOMAIN_TYPES = [
  "BANKING",
  "RETAIL",
  "QUICK_COMMERCE_QC",
  "LOGISTICS"
] as const;

export type CompanyDomainType = (typeof COMPANY_DOMAIN_TYPES)[number];

export const DOMAIN_TYPE_LABELS: Record<CompanyDomainType, string> = {
  BANKING: "Banking workspace",
  RETAIL: "Retail workspace",
  QUICK_COMMERCE_QC: "Quick Commerce operations",
  LOGISTICS: "Logistics workspace"
};

export interface TenantBranding {
  id: string;
  slug: string;
  name: string;
  domainType: CompanyDomainType;
  logoUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  portalTitle: string;
  tagline: string | null;
}

export interface WorkspaceApiClient {
  get?: <T = unknown>(path: string, options?: { companyId: string }) => Promise<T>;
  post?: <T = unknown>(path: string, body?: unknown, options?: { companyId: string }) => Promise<T>;
}

export interface DomainWorkspaceProps<T extends CompanyDomainType = CompanyDomainType> {
  companyId: string;
  domainType: T;
  branding: TenantBranding;
  permissions: readonly string[];
  apiClient?: WorkspaceApiClient;
}
