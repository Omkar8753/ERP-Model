export * from "./domain.js";
export * from "./company-brand-assets.js";

export interface AuthenticatedUser {
  id: string;
  email: string;
  displayName: string;
  mustChangePassword: boolean;
  companyId: string;
  companySlug: string;
  companyName: string;
  domainType: import("./domain").CompanyDomainType;
  logoUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  portalTitle: string;
  tagline: string | null;
  permissions?: readonly string[];
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}
