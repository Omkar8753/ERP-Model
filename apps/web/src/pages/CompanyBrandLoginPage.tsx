import { type CSSProperties, useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Building2, ShieldCheck } from "lucide-react";
import axios from "axios";
import { Link, Navigate, useParams } from "react-router-dom";
import type { CompanyDomainType, TenantBranding } from "@erp/types";
import {
  DOMAIN_TYPE_LABELS,
  getSeededCompanyBrandAsset,
  resolveCompanyLogoUrl
} from "@erp/types";
import { CompanyLoginForm } from "../components/CompanyLoginForm";
import { getCompanyLoginLink, type CompanyLoginConfig } from "../data/company-login-links";
import api from "../lib/api";
import "../styles/company-login.css";

function makeDefaultCompanyConfig(domainType: CompanyDomainType, name: string): CompanyLoginConfig {
  const category = DOMAIN_TYPE_LABELS[domainType];
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return {
    slug: "",
    name,
    category,
    initials,
    icon: Building2,
    tone: "bg-slate-50 text-slate-700",
    eyebrow: "Employee workspace",
    headline: "Your workspace, ready.",
    description: "Sign in with your organization account to continue.",
    workspaceHint: category,
    theme: {
      primary: "#1f4ed8",
      ink: "#172a3f",
      accent: "#d7a15c",
      surface: "#f8fafc",
      soft: "#e2e8f0"
    }
  };
}

export function CompanyBrandLoginPage() {
  const { companySlug } = useParams();
  const configuredCompany = getCompanyLoginLink(companySlug);
  const [branding, setBranding] = useState<TenantBranding | null>(null);
  const [brandingError, setBrandingError] = useState(false);
  const [brandingNotFound, setBrandingNotFound] = useState(false);
  const [brandingAttempt, setBrandingAttempt] = useState(0);

  useEffect(() => {
    if (!companySlug) return;
    let active = true;
    setBranding(null);
    setBrandingError(false);
    setBrandingNotFound(false);
    api.get<TenantBranding>(`/tenants/${encodeURIComponent(companySlug)}/branding`)
      .then(({ data }) => {
        if (active) setBranding(data);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setBrandingNotFound(true);
        } else {
          setBrandingError(true);
        }
      });
    return () => {
      active = false;
    };
  }, [companySlug, brandingAttempt]);

  useEffect(() => {
    if (!branding) return;
    const previousTitle = document.title;
    document.title = `${branding.portalTitle} | ERP workspace`;
    return () => {
      document.title = previousTitle;
    };
  }, [branding?.portalTitle]);

  if (!companySlug || brandingNotFound) return <Navigate to="/login" replace />;
  if (brandingError) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
        <section className="max-w-md rounded-xl border border-red-200 bg-white p-6 text-slate-900">
          <h1 className="text-lg font-semibold">Company branding unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">The tenant's current branding could not be loaded. Retry before signing in.</p>
          <button
            type="button"
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
            onClick={() => setBrandingAttempt((attempt) => attempt + 1)}
          >
            Retry
          </button>
        </section>
      </main>
    );
  }
  if (!branding) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-600" role="status">
        Loading company branding…
      </main>
    );
  }

  const defaultCompany = makeDefaultCompanyConfig(branding.domainType, branding.name);
  const baseCompany = configuredCompany ?? defaultCompany;
  const logoAsset = getSeededCompanyBrandAsset(branding.slug);
  const company = {
    ...baseCompany,
    slug: branding.slug,
    name: branding.name,
    logoUrl: resolveCompanyLogoUrl(branding.slug, branding.logoUrl) ?? undefined,
    primaryColor: branding.primaryColor,
    accentColor: branding.accentColor,
    tagline: branding.tagline ?? undefined,
    theme: {
      ...baseCompany.theme,
      primary: branding.primaryColor,
      ink: branding.secondaryColor,
      accent: branding.accentColor
    }
  };
  const displayCompany = {
    ...company,
    name: branding.name
  };
  const style = displayCompany.loginStyle;
  const primaryColor = displayCompany.primaryColor ?? displayCompany.theme.primary;
  const accentColor = displayCompany.accentColor ?? displayCompany.theme.accent;
  const themeStyle = {
    "--company-primary": primaryColor,
    "--company-accent": accentColor,
    "--picker-accent": primaryColor,
    "--company-ink": displayCompany.theme.ink,
    "--company-panel-background": "#ffffff",
    "--company-soft": company.theme.soft,
    "--company-hero-background": style?.heroBackgroundColor ?? company.theme.ink,
    "--company-hero-text": style?.heroTextColor ?? "#ffffff",
    "--company-hero-muted": style?.heroMutedColor ?? "rgba(255, 255, 255, 0.64)",
    "--company-hero-demo-label": style?.heroDemoLabelColor ?? "rgba(255, 255, 255, 0.72)",
    "--company-hero-footnote": style?.heroFootnoteColor ?? "rgba(255, 255, 255, 0.92)",
    "--company-hero-overlay":
      style?.heroOverlay ?? "linear-gradient(180deg, rgba(0, 0, 0, 0.18), rgba(0, 0, 0, 0.58))",
    "--company-hero-eyebrow": style?.heroEyebrowColor ?? accentColor,
    "--company-hero-copy-offset": style?.heroCopyOffset ?? "clamp(72px, 11vh, 126px)",
    "--company-hero-mobile-copy-offset": style?.heroMobileCopyOffset ?? "38px",
    "--company-hero-description-display": style?.heroDescriptionDisplay ?? "block",
    "--company-hero-title-shadow": style?.heroTitleTextShadow ?? "none",
    "--company-hero-footnote-shadow":
      style?.heroFootnoteTextShadow ?? "0 1px 12px rgba(0, 0, 0, 0.58)",
    "--company-form-eyebrow": style?.formEyebrowColor ?? primaryColor,
    "--company-back-link-color": style?.backLinkColor,
    "--company-link-color": style?.linkColor ?? primaryColor,
    "--company-field-border": style?.inputBorderColor ?? "#dce2e9",
    "--company-submit-background": style?.buttonBackground ?? primaryColor,
    "--company-submit-hover-background": style?.buttonHoverBackground ?? primaryColor,
    "--company-submit-hover-filter": style?.buttonHoverFilter ?? "brightness(0.95)",
    "--company-submit-shadow": style?.buttonShadow,
    "--company-privacy-dot": style?.privacyDotColor,
    "--company-privacy-dot-shadow": style?.privacyDotShadow,
    "--company-brand-logo-height": style?.logoHeight ?? "38px"
  } as CSSProperties;
  const CompanyIcon = displayCompany.icon;

  return (
    <main className="branded-login" data-company={displayCompany.slug} style={themeStyle}>
      <section className="branded-login__hero" aria-label={`${displayCompany.name} employee workspace`}>
        <div className="branded-login__hero-noise" aria-hidden="true" />
        {displayCompany.heroImageUrl && (
          <img
            className="branded-login__hero-artwork"
            src={displayCompany.heroImageUrl}
            alt=""
            aria-hidden="true"
          />
        )}
        <header className="branded-login__brand">
          {company.logoUrl ? (
            <img
              className={`branded-login__brand-logo ${
                logoAsset?.loginSurface === "light" ? "branded-login__brand-logo--light-surface" : ""
              }`}
              src={company.logoUrl}
              alt=""
              aria-hidden="true"
            />
          ) : (
            <span className="branded-login__brand-mark" aria-hidden="true">{company.initials}</span>
          )}
          <span className="branded-login__brand-copy">
            <strong>{displayCompany.name}</strong>
            <small>{displayCompany.tagline ?? `${displayCompany.category} · Employee workspace`}</small>
          </span>
          <span className="branded-login__demo-label">ERP portal</span>
        </header>

        <div className="branded-login__hero-copy">
          <p className="branded-login__eyebrow">{displayCompany.eyebrow}</p>
          <h1>{displayCompany.headline}</h1>
          {displayCompany.description && <p>{displayCompany.description}</p>}
        </div>

        <p className="branded-login__hero-footnote">
          <ShieldCheck size={15} aria-hidden="true" />
          {displayCompany.loginCopy?.heroFootnote ?? "Access is limited to verified company members."}
        </p>
      </section>

      <section className="branded-login__panel">
        <div className="branded-login__panel-top">
          <Link to="/login" className="branded-login__back">
            <ArrowLeft size={16} aria-hidden="true" />
            All company sign-ins
          </Link>
          <span className="branded-login__company-short">
            <CompanyIcon size={16} aria-hidden="true" />
            {displayCompany.name}
          </span>
        </div>
        <div className="branded-login__form-wrap">
          <CompanyLoginForm company={displayCompany} />
          <div className="branded-login__help">
            <span className="branded-login__help-icon" aria-hidden="true">?</span>
            <span>
              {displayCompany.loginCopy?.supportText ?? "Need access? Contact your company administrator."}
            </span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </div>
        </div>
        <footer className="branded-login__footer">
          <span>{displayCompany.loginCopy?.footerLabel ?? "ERP employee access"}</span>
          <span>{displayCompany.loginCopy?.footerDetail ?? "Private · Protected · Company-scoped"}</span>
        </footer>
      </section>
    </main>
  );
}
