import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { companyLoginLinks } from "../data/company-login-links";
import "../styles/company-login.css";

export function CompanyLoginPickerPage() {
  return (
    <main className="company-picker">
      <div className="company-picker__glow" aria-hidden="true" />
      <header className="company-picker__header">
        <span className="company-picker__mark" aria-hidden="true">E</span>
        <span>Employee workspace</span>
        <span className="company-picker__header-note">Secure company access</span>
      </header>

      <section className="company-picker__content" aria-labelledby="company-picker-title">
        <p className="company-picker__eyebrow">ERP portal · employee sign-in</p>
        <h1 id="company-picker-title">Choose your company</h1>
        <p className="company-picker__intro">
          Continue to the branded sign-in page for your employee workspace.
        </p>

        <nav className="company-picker__grid" aria-label="Company login links">
          {companyLoginLinks.map((company) => {
            const CompanyIcon = company.icon;
            return (
              <Link
                key={company.slug}
                to={`/login/${company.slug}`}
                className="company-picker__card"
                style={{ "--picker-accent": company.theme.primary } as CSSProperties}
              >
                <span className={`company-picker__icon ${company.tone}`} aria-hidden="true">
                  <CompanyIcon size={20} strokeWidth={1.8} />
                </span>
                <span className="company-picker__card-copy">
                  <span className="company-picker__name">{company.name}</span>
                  <span className="company-picker__category">{company.category}</span>
                  <span className="company-picker__path">/login/{company.slug}</span>
                </span>
                <ArrowUpRight className="company-picker__arrow" size={18} aria-hidden="true" />
              </Link>
            );
          })}
        </nav>

        <p className="company-picker__security">
          <LockKeyhole size={16} aria-hidden="true" />
          Sign-in access is checked by the ERP authentication service.
        </p>
      </section>

      <footer className="company-picker__footer">
        Example tenant labels · neutral demo artwork · no official company assets
      </footer>
    </main>
  );
}
