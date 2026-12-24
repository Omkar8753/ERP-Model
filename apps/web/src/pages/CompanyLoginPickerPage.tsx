import { ArrowRight, ArrowUpRight, LockKeyhole, Search } from "lucide-react";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { companyLoginLinks } from "../data/company-login-links";
import "../styles/company-login.css";

const companyLogos = {
  "reliance-retail": "/brands/Reliance-Retail-Logo.png",
  "icici-bank": "/brands/ICICI-Logo.png",
  blinkit: "/brands/Blinkit-Logo.png",
  xpressbees: "/brands/Xpress-Bees-Logo.png"
} as const;

const companyDescriptions = {
  "reliance-retail": "Stores · Supply · Retail operations",
  "icici-bank": "Banking · Services · Operations",
  blinkit: "Delivery · Fulfilment · Operations",
  xpressbees: "Logistics · Fleet · Shipments"
} as const;

function LegacyCompanyLoginPickerPage() {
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

void LegacyCompanyLoginPickerPage;

export function CompanyLoginPickerPage() {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const filteredCompanies = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return companyLoginLinks;
    return companyLoginLinks.filter((company) =>
      [company.name, company.category, company.workspaceHint].some((value) =>
        value.toLowerCase().includes(normalizedQuery)
      )
    );
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.matches("input, textarea, select, [contenteditable='true']");
      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (isTyping || !/^[1-4]$/.test(event.key)) return;
      const company = filteredCompanies[Number(event.key) - 1];
      if (!company) return;
      const index = filteredCompanies.findIndex((item) => item.slug === company.slug);
      cardRefs.current[index]?.click();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [filteredCompanies]);

  return (
    <main className="workspace-picker">
      <aside className="workspace-picker__brand-panel">
        <div className="workspace-picker__ambient" aria-hidden="true">
          <span className="workspace-picker__glow workspace-picker__glow--indigo" />
          <span className="workspace-picker__glow workspace-picker__glow--emerald" />
          <span className="workspace-picker__grid-texture" />
        </div>

        <header className="workspace-picker__topbar">
          <a className="workspace-picker__identity" href="/login" aria-label="Employee workspace home">
            <span className="workspace-picker__identity-mark">E</span>
            <span>
              <strong>Workspace Portal</strong>
              <small>Company Access Center</small>
            </span>
          </a>
          <span className="workspace-picker__secure-pill">
            <span aria-hidden="true" />
            Workspace directory
          </span>
        </header>

        <div className="workspace-picker__hero-copy">
          <p className="workspace-picker__eyebrow">ERP Portal · Company Access</p>
          <h1>
            Find your <span>workspace</span>
          </h1>
          <p className="workspace-picker__lead">
            Select your company to open its dedicated employee workspace.
          </p>
          <div className="workspace-picker__security-card">
            <span className="workspace-picker__security-icon" aria-hidden="true">
              <LockKeyhole size={16} />
            </span>
            <span>
              <strong>Company-specific access</strong>
              <small>Each workspace opens its own company sign-in page.</small>
            </span>
          </div>
        </div>

        <footer className="workspace-picker__brand-footer">
          Company workspace directory
        </footer>
      </aside>

      <section className="workspace-picker__workspace" aria-labelledby="available-workspaces-title">
        <div className="workspace-picker__workspace-inner">
          <header className="workspace-picker__workspace-header">
            <div>
              <h2 id="available-workspaces-title">Company workspaces</h2>
              <p>
                Choose a company or press <kbd>1</kbd>–<kbd>4</kbd> to open its workspace
              </p>
            </div>
            <label className="workspace-picker__search">
              <span className="sr-only">Filter workspaces</span>
              <Search size={15} aria-hidden="true" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search companies..."
              />
              <kbd>/</kbd>
            </label>
          </header>

          <nav className="workspace-picker__cards" aria-label="Company login links">
            {filteredCompanies.map((company, index) => {
              const sector = company.category.replace(/ workspace$/i, "");
              return (
                <Link
                  key={company.slug}
                  ref={(element) => {
                    cardRefs.current[index] = element;
                  }}
                  to={`/login/${company.slug}`}
                  className="workspace-picker__workspace-card"
                  style={{ "--workspace-accent": company.theme.primary } as CSSProperties}
                >
                  <span className="workspace-picker__accent-bar" aria-hidden="true" />
                  <span className="workspace-picker__workspace-logo" aria-hidden="true">
                    <img src={companyLogos[company.slug]} alt="" />
                  </span>
                  <span className="workspace-picker__workspace-copy">
                    <span className="workspace-picker__workspace-name-row">
                      <strong>{company.name}</strong>
                      <em>{sector}</em>
                    </span>
                    <span className="workspace-picker__workspace-meta">
                      <span>{companyDescriptions[company.slug]}</span>
                    </span>
                  </span>
                  <span className="workspace-picker__continue">
                    Open workspace <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </nav>

          {filteredCompanies.length === 0 && (
            <div className="workspace-picker__empty-state" role="status">
              <strong>No matching workspace found</strong>
              <span>Try a different company name or clear your search.</span>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
