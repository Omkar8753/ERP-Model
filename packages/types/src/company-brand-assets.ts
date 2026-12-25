export interface CompanyBrandAsset {
  logoUrl: string;
  loginSurface?: "light";
}

export const SEEDED_COMPANY_BRAND_ASSETS: Readonly<Record<string, CompanyBrandAsset>> = Object.freeze({
  "icici-bank": { logoUrl: "/brands/ICICI-Logo.png" },
  "reliance-retail": { logoUrl: "/brands/Reliance-Retail-Logo.png" },
  blinkit: { logoUrl: "/brands/Blinkit-Logo.png" },
  xpressbees: {
    logoUrl: "/brands/Xpress-Bees-BlackX-Logo.png",
    loginSurface: "light"
  }
});

export function getSeededCompanyBrandAsset(
  companySlug: string | null | undefined
): CompanyBrandAsset | undefined {
  return companySlug ? SEEDED_COMPANY_BRAND_ASSETS[companySlug] : undefined;
}

export function resolveCompanyLogoUrl(
  companySlug: string | null | undefined,
  configuredLogoUrl?: string | null
): string | null {
  return getSeededCompanyBrandAsset(companySlug)?.logoUrl ?? configuredLogoUrl ?? null;
}
