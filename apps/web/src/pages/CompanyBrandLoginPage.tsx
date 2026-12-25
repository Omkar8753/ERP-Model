import { type CSSProperties, useEffect } from "react";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { CompanyLoginForm } from "../components/CompanyLoginForm";
import { getCompanyLoginLink } from "../data/company-login-links";
import "../styles/company-login.css";

export function CompanyBrandLoginPage() {
  const { companySlug } = useParams();
  const company = getCompanyLoginLink(companySlug);

  useEffect(() => {
    if (!company) return;
    const previousTitle = document.title;
    document.title = `${company.name} employee sign-in | ERP workspace`;
    return () => {
      document.title = previousTitle;
    };
  }, [company]);

  if (!company) return <Navigate to="/login" replace />;

  const style = company.loginStyle;
  const primaryColor = company.primaryColor ?? company.theme.primary;
  const accentColor = company.accentColor ?? company.theme.accent;
  const themeStyle = {
    "--company-primary": primaryColor,
    "--company-accent": accentColor,
    "--picker-accent": primaryColor,
    "--company-ink": company.theme.ink,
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
  const CompanyIcon = company.icon;

  return (
    <main className="branded-login" data-company={company.slug} style={themeStyle}>
      <section className="branded-login__hero" aria-label={`${company.name} employee workspace`}>
        <div className="branded-login__hero-noise" aria-hidden="true" />
        {company.heroImageUrl && (
          <img
            className="branded-login__hero-artwork"
            src={company.heroImageUrl}
            alt=""
            aria-hidden="true"
          />
        )}
        <header className="branded-login__brand">
          {company.logoUrl ? (
            <img className="branded-login__brand-logo" src={company.logoUrl} alt="" aria-hidden="true" />
          ) : (
            <span className="branded-login__brand-mark" aria-hidden="true">{company.initials}</span>
          )}
          <span className="branded-login__brand-copy">
            <strong>{company.name}</strong>
            <small>{company.tagline ?? `${company.category} · Employee workspace`}</small>
          </span>
          <span className="branded-login__demo-label">ERP portal</span>
        </header>

        <div className="branded-login__hero-copy">
          <p className="branded-login__eyebrow">{company.eyebrow}</p>
          <h1>{company.headline}</h1>
          {company.description && <p>{company.description}</p>}
        </div>

        <p className="branded-login__hero-footnote">
          <ShieldCheck size={15} aria-hidden="true" />
          {company.loginCopy?.heroFootnote ?? "Access is limited to verified company members."}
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
            {company.name}
          </span>
        </div>
        <div className="branded-login__form-wrap">
          <CompanyLoginForm company={company} />
          <div className="branded-login__help">
            <span className="branded-login__help-icon" aria-hidden="true">?</span>
            <span>
              {company.loginCopy?.supportText ?? "Need access? Contact your company administrator."}
            </span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </div>
        </div>
        <footer className="branded-login__footer">
          <span>{company.loginCopy?.footerLabel ?? "ERP employee access"}</span>
          <span>{company.loginCopy?.footerDetail ?? "Private · Protected · Company-scoped"}</span>
        </footer>
      </section>
    </main>
  );
}
