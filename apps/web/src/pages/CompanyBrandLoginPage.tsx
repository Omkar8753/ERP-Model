import { type CSSProperties, useEffect } from "react";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { CompanyLoginForm } from "../components/CompanyLoginForm";
import { getCompanyLoginLink } from "../data/company-login-links";
import "../styles/company-login.css";

const heroAssets = {
  "icici-bank": "/brands/icici-bank-login-hero.png",
  xpressbees: "/brands/xpressbees-login-hero.png",
  blinkit: "/brands/blinkit-login-hero.png",
  "reliance-retail": "/brands/reliance-retail-login-hero.png"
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
  const CompanyIcon = company.icon;
  const heroAsset = heroAssets[company.slug];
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

        <div className="branded-login__art branded-login__art--image">
          <img
            className="branded-login__hero-artwork"
            src={heroAsset}
            alt={`${company.name} login hero artwork`}
          />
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
