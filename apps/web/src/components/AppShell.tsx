import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Building2, ChevronDown, LayoutDashboard, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from "lucide-react";
import api from "../lib/api";
import { resolveCompanyLogoUrl } from "@erp/types";
import { useAuthStore } from "../stores/auth-store";
import type { DashboardSummary } from "../types/dashboard";
import { DOMAIN_WORKSPACE_REGISTRY } from "../workspaces/registry";

export function AppShell() {
  const { user, clearUser } = useAuthStore();
  const navigate = useNavigate();
  const [selectedCompany, setSelectedCompany] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("erp-theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("erp-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    if (user?.domainType === "QUICK_COMMERCE_QC") {
      setSummaryLoading(false);
      return;
    }

    let active = true;
    api.get<DashboardSummary>("/dashboard/summary")
      .then(({ data }) => {
        if (active) {
          setSummary(data);
          setSelectedCompany((current) => current || data.companies[0]?.id || "");
        }
      })
      .catch(() => {
        if (active) setSummaryError("Company access could not be loaded. Reload the page to retry.");
      })
      .finally(() => {
        if (active) setSummaryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.domainType]);

  async function logout() {
    setLogoutError("");
    try {
      await api.post("/auth/logout");
      clearUser();
      navigate("/login", { replace: true });
    } catch {
      setLogoutError("Your session could not be ended. Check your connection and try again.");
    }
  }

  const companies = summary?.companies ?? [];
  const selectedName = companies.find((company) => company.id === selectedCompany)?.name;
  const homePath = user ? DOMAIN_WORKSPACE_REGISTRY[user.domainType].defaultPath : "/";
  const homeLabel = user ? DOMAIN_WORKSPACE_REGISTRY[user.domainType].label : "Overview";
  const logoUrl = resolveCompanyLogoUrl(user?.companySlug, user?.logoUrl);
  const brandStyles = {
    "--brand-primary": user?.primaryColor || "#1d4ed8",
    "--brand-secondary": user?.secondaryColor || "#0f172a",
    "--brand-accent": user?.accentColor || "#0284c7"
  } as CSSProperties;

  return (
    <div className="min-h-screen bg-canvas text-ink dark:bg-slate-950 dark:text-slate-100" style={brandStyles}>
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${
          sidebarCollapsed ? "w-20" : "w-64"
        } ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className={`flex h-[76px] items-center justify-between border-b border-slate-100 dark:border-slate-800 ${sidebarCollapsed ? "px-5" : "px-6"}`}>
          <div className="flex items-center gap-3">
            <span
              className={`grid h-10 w-10 place-items-center overflow-hidden rounded-xl ${
                logoUrl ? "border border-slate-200 bg-white" : "text-white"
              }`}
              style={logoUrl ? undefined : { backgroundColor: "var(--brand-primary)" }}
            >
              {logoUrl
                ? <img className="h-full w-full object-contain p-1" src={logoUrl} alt="" />
                : <Building2 size={21} />}
            </span>
            <div className={sidebarCollapsed ? "hidden" : ""}>
              <p className="font-semibold tracking-tight">{user?.portalTitle ?? "ERP System"}</p>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">{user?.companyName ?? "ERP workspace"}</p>
            </div>
          </div>
          <button className="rounded-lg p-2 text-slate-500 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 px-4 py-6">
          {!sidebarCollapsed && <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Workspace</p>}
          <NavLink
            to={homePath}
            end
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                sidebarCollapsed ? "justify-center" : ""
              } ${
                isActive
                  ? "font-semibold"
                  : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
              }`
            }
            style={({ isActive }) => isActive ? {
              color: "var(--brand-primary)",
              backgroundColor: "color-mix(in srgb, var(--brand-primary) 10%, transparent)"
            } : undefined}
          >
            <LayoutDashboard size={18} />
            {!sidebarCollapsed && homeLabel}
          </NavLink>
        </nav>
        {!sidebarCollapsed && user?.domainType !== "QUICK_COMMERCE_QC" && (
          <div className="m-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Workspace foundation</p>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Industry modules are isolated by the tenant domain.
            </p>
          </div>
        )}
      </aside>

      <div className={sidebarCollapsed ? "lg:pl-20" : "lg:pl-64"}>
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <button className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:block" onClick={() => setSidebarCollapsed((current) => !current)} aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}>
              {sidebarCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            </button>
            <div className="hidden text-sm text-slate-400 sm:block">Workspace</div>
            <span className="hidden text-slate-300 sm:block">/</span>
            <div className="truncate text-sm font-semibold">Overview</div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            {user?.domainType === "QUICK_COMMERCE_QC" ? (
              <span className="max-w-40 truncate text-sm font-medium text-slate-700 dark:text-slate-200">{user.companyName}</span>
            ) : (
              <label className="relative min-w-28 sm:min-w-36">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <select
                  aria-label="Company"
                  value={selectedCompany}
                  onChange={(event) => setSelectedCompany(event.target.value)}
                  className="max-w-[120px] appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-8 pr-7 text-xs text-slate-700 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 sm:max-w-52 sm:pl-9 sm:pr-9 sm:text-sm"
                >
                  {companies.map((company) => (
                    <option value={company.id} key={company.id}>{company.name}</option>
                  ))}
                  {companies.length === 0 && <option value="">No company access</option>}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              </label>
            )}
            <button
              onClick={() => setDarkMode((current) => !current)}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <div className="hidden border-l border-slate-200 pl-4 dark:border-slate-700 sm:block">
              <p className="max-w-36 truncate text-sm font-semibold">{user?.displayName}</p>
              <p className="max-w-36 truncate text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <LogOut size={17} />
            </button>
          </div>
          {selectedName && <span className="sr-only">Selected company: {selectedName}</span>}
        </header>
        {logoutError && <p role="alert" className="mx-4 mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-7 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{logoutError}</p>}
        <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-7 lg:px-10">
          <Outlet context={{ selectedCompany, summary, summaryLoading, summaryError }} />
        </main>
      </div>
    </div>
  );
}
