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

  const isIciciBank = company.slug === "icici-bank";
  const isBlinkit = company.slug === "blinkit";
  const CompanyIcon = company.icon;
  const themeStyle = {
    "--company-primary": company.theme.primary,
    "--company-ink": company.theme.ink,
    "--company-accent": company.theme.accent,
    "--company-surface": company.theme.surface,
    "--company-soft": company.theme.soft
  } as CSSProperties;

  return (
    <main className="branded-login" data-company={company.slug} style={themeStyle}>
      <section className="branded-login__hero" aria-label={`${company.name} employee workspace`}>
        <div className="branded-login__hero-noise" aria-hidden="true" />
        <header className="branded-login__brand">
          {company.slug === "icici-bank" ? (
            <img
              className="branded-login__brand-logo"
              src="/brands/icici-bank-brand-mark.png"
              alt="ICICI Bank logo"
            />
          ) : isBlinkit ? (
            <img
              className="branded-login__brand-logo branded-login__brand-logo--blinkit"
              src="/brands/blinkit-logo.png"
              alt="Blinkit logo"
            />
          ) : (
            <span className="branded-login__brand-mark" aria-hidden="true">{company.initials}</span>
          )}
          <span className="branded-login__brand-copy">
            <strong>{company.name}</strong>
            <small>
              {isIciciBank ? "ICICI Bank Employee Portal" : `${company.category} · Employee workspace`}
            </small>
          </span>
          <span className="branded-login__demo-label">ERP portal</span>
        </header>

        <div className="branded-login__hero-copy">
          <p className="branded-login__eyebrow">{company.eyebrow}</p>
          <h1>{company.headline}</h1>
          {company.description && <p>{company.description}</p>}
        </div>

        <div
          className={`branded-login__art${isBlinkit ? " branded-login__art--image" : ""}`}
          aria-hidden={!isBlinkit}
        >
          {isBlinkit ? (
            <img
              className="branded-login__hero-artwork"
              src="/brands/blinkit-main.jpg"
              alt="Blinkit wordmark with shopping bags and shelves"
            />
          ) : (
            <>
              <span className="branded-login__art-orbit branded-login__art-orbit--outer" />
              <span className="branded-login__art-orbit branded-login__art-orbit--inner" />
              <span className="branded-login__art-line branded-login__art-line--one" />
              <span className="branded-login__art-line branded-login__art-line--two" />
              <span className="branded-login__art-tile branded-login__art-tile--icon">
                <CompanyIcon size={30} strokeWidth={1.45} />
              </span>
              <span className="branded-login__art-tile branded-login__art-tile--label">
                <span className="branded-login__art-dot" />
                <span>{company.workspaceHint}</span>
              </span>
              <span className="branded-login__art-spark branded-login__art-spark--one" />
              <span className="branded-login__art-spark branded-login__art-spark--two" />
            </>
          )}
        </div>

        <p className="branded-login__hero-footnote">
          <ShieldCheck size={15} aria-hidden="true" />
          {isIciciBank ? "For authorized employees only." : "Access is limited to verified company members."}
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
                : "Need access? Contact your company administrator."}
            </span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </div>
        </div>
        <footer className="branded-login__footer">
          <span>ERP employee access</span>
          <span>
            {isIciciBank
              ? "Secure sign-in · Employee access · Work account required"
              : "Private · Protected · Company-scoped"}
          </span>
        </footer>
      </section>
    </main>
  );
}
