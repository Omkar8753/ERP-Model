import { ArrowUpRight, Building2 } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { StatCard } from "../components/StatCard";
import { useAuthStore } from "../stores/auth-store";
import type { AppShellContext } from "../types/dashboard";

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { selectedCompany, summary, summaryLoading, summaryError } = useOutletContext<AppShellContext>();
  const selected = summary?.companies.find((company) => company.id === selectedCompany);
  const companyCount = selected ? 1 : summary?.companyCount ?? 0;
  const branchCount = selected?.branches ?? summary?.branches ?? 0;
  const assignmentCount = selected?.roleAssignments ?? summary?.roleAssignments ?? 0;

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Your workspace</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Good to see you, {user?.displayName?.split(" ")[0]}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Here is a snapshot of your company access and organization setup.</p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:self-auto dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Account active
        </div>
      </div>

      {summaryError && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {summaryError}
        </div>
      )}
      {summaryLoading && (
        <div className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900" role="status">
          Loading your organization summary...
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Organization metrics">
        <StatCard label="Companies" value={companyCount} kind="companies" detail="Active companies available to your account" />
        <StatCard label="Branches" value={branchCount} kind="branches" detail="Branches across your accessible companies" />
        <StatCard label="Role assignments" value={assignmentCount} kind="roleAssignments" detail="Company-scoped access assignments" />
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200/80 bg-white shadow-panel dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 dark:border-slate-800 sm:px-6">
          <div>
            <h2 className="font-semibold">Company overview</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Organizations available under your permissions</p>
          </div>
          <Building2 size={19} className="text-slate-400" />
        </div>
        {summary && summary.companies.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="font-medium">No company access yet</p>
            <p className="mt-1 text-sm text-slate-500">Ask your system administrator to assign a company role.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {summary?.companies.map((company) => (
              <div key={company.id} className={`flex items-center justify-between px-5 py-4 sm:px-6 ${company.id === selectedCompany ? "bg-brand-50/50 dark:bg-brand-500/5" : ""}`}>
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Building2 size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{company.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{company.branches} branches · {company.roleAssignments} role assignments</p>
                  </div>
                </div>
                <ArrowUpRight size={17} className="ml-3 shrink-0 text-slate-400" aria-hidden="true" />
              </div>
            ))}
          </div>
        )}
        {selected && <span className="sr-only">Current company: {selected.name}</span>}
      </section>

      <p className="mt-8 text-xs leading-5 text-slate-400">
        Financial, inventory, and workforce indicators will appear here as those modules are implemented and connected to live records.
      </p>
    </div>
  );
}
