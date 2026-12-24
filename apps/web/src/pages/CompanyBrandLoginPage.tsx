import { type CSSProperties, useEffect } from "react";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { CompanyLoginForm } from "../components/CompanyLoginForm";
import { getCompanyLoginLink } from "../data/company-login-links";
import "../styles/company-login.css";

const heroAssets = {
  "icici-bank": "/brands/ICICI-Bank-Hero-Section-Login-Page.png",
  xpressbees: "/brands/Xpress-Bees-Hero-Section-Login-page.png",
  blinkit: "/brands/Blinkit-Hero-Section-Login-Page.png",
  "reliance-retail": "/brands/Reliance-Retail-Hero-Section-Login-Page.png"
} as const;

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

  const isIciciBank = company.slug === "icici-bank";
  const isBlinkit = company.slug === "blinkit";
  const isXpressBees = company.slug === "xpressbees";
  const isRelianceRetail = company.slug === "reliance-retail";
  const CompanyIcon = company.icon;
  const heroAsset = heroAssets[company.slug];
  const themeStyle = {
    "--company-primary": company.theme.primary,
    "--company-ink": company.theme.ink,
    "--company-accent": company.theme.accent,
    "--company-surface": company.theme.surface,
    "--company-soft": company.theme.soft,
    "--company-hero-image": `url("${heroAsset}")`
  } as CSSProperties;

  return (
    <main className="branded-login" data-company={company.slug} style={themeStyle}>
      <section className="branded-login__hero" aria-label={`${company.name} employee workspace`}>
        <div className="branded-login__hero-noise" aria-hidden="true" />
        <header className="branded-login__brand">
          {isBlinkit && (
            <img
              className="branded-login__brand-logo branded-login__brand-logo--blinkit"
              src="/brands/Blinkit-Logo.png"
              alt="Blinkit"
            />
          )}
          {isXpressBees && (
            <img
              className="branded-login__brand-logo branded-login__brand-logo--xpressbees"
              src="/brands/Xpress-Bees-Logo.png"
              alt="Xpressbees"
            />
          )}
          {isIciciBank && (
            <img
              className="branded-login__brand-logo branded-login__brand-logo--icici"
              src="/brands/ICICI-Logo.png"
              alt="ICICI Bank"
            />
          )}
          {company.slug === "reliance-retail" && (
            <img
              className="branded-login__brand-logo branded-login__brand-logo--reliance"
              src="/brands/Reliance-Retail-Logo.png"
              alt="Reliance Retail"
            />
          )}
          <span className="branded-login__brand-copy">
            <strong>{company.name}</strong>
            <small
              className={
                isBlinkit
                  ? "branded-login__brand-copy-small--blinkit"
                  : isXpressBees
                    ? "branded-login__brand-copy-small--xpressbees"
                    : isRelianceRetail
                      ? "branded-login__brand-copy-small--reliance"
                    : undefined
              }
              aria-label={isBlinkit ? "Rapid delivery · Team workspace" : undefined}
              aria-hidden={isBlinkit || isXpressBees || isRelianceRetail}
            >
              {isIciciBank ? "ICICI Bank Employee Portal" : `${company.category} · Employee workspace`}
            </small>
            {isBlinkit && (
              <small className="branded-login__brand-copy-small--blinkit-visible">
                Rapid delivery · Team workspace
              </small>
            )}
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
          {isIciciBank
            ? "For authorized employees only."
            : isBlinkit
              ? "For authorized team members only."
              : isXpressBees
                ? "For authorized logistics teams only."
                : isRelianceRetail
                  ? "For authorized retail teams only."
                : "Access is limited to verified company members."}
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
              {isIciciBank
                ? "Having trouble signing in? Contact your IT support team."
                : isBlinkit
                  ? "Need access? Contact your team administrator."
                  : isXpressBees
                    ? "Access support? Contact your logistics administrator"
                    : isRelianceRetail
                      ? "Need access? Contact your retail administrator."
                    : "Need access? Contact your company administrator."}
            </span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </div>
        </div>
        <footer className="branded-login__footer">
          <span>{isBlinkit ? "Team workspace access" : isRelianceRetail ? "Retail workspace access" : "ERP employee access"}</span>
          <span
            className={
              isXpressBees
                ? "branded-login__footer-detail--xpressbees"
                : isRelianceRetail
                  ? "branded-login__footer-detail--reliance"
                  : undefined
            }
          >
            {isIciciBank
              ? "Secure sign-in · Employee access · Work account required"
              : "Private · Protected · Company-scoped"}
          </span>
        </footer>
      </section>
    </main>
  );
}
