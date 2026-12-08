import { Building2, GitBranch, ShieldCheck } from "lucide-react";

const icons = {
  companies: Building2,
  branches: GitBranch,
  roleAssignments: ShieldCheck
};

interface StatCardProps {
  label: string;
  value: number;
  kind: keyof typeof icons;
  detail: string;
}

export function StatCard({ label, value, kind, detail }: StatCardProps) {
  const Icon = icons[kind];
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-panel dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-ink dark:text-white">{value}</p>
        </div>
        <span className="rounded-xl bg-brand-50 p-3 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
          <Icon size={20} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{detail}</p>
    </article>
  );
}
