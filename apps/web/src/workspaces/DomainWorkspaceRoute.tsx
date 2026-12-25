import { useMemo, Suspense } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  DOMAIN_TYPE_LABELS,
  resolveCompanyLogoUrl,
  type CompanyDomainType,
  type TenantBranding
} from "@erp/types";
import { useAuthStore } from "../stores/auth-store";
import { DOMAIN_WORKSPACE_REGISTRY } from "./registry";
import { createWorkspaceApiClient } from "./workspace-api";

const BRAND_DEFAULTS: Record<CompanyDomainType, Pick<TenantBranding, "primaryColor" | "secondaryColor" | "accentColor">> = {
  BANKING: { primaryColor: "#1d4ed8", secondaryColor: "#0f172a", accentColor: "#0284c7" },
  RETAIL: { primaryColor: "#b91c1c", secondaryColor: "#1e293b", accentColor: "#0f766e" },
  QUICK_COMMERCE_QC: { primaryColor: "#2b8a15", secondaryColor: "#1e1f1e", accentColor: "#f7cb46" },
  LOGISTICS: { primaryColor: "#4338ca", secondaryColor: "#0f172a", accentColor: "#ea580c" }
};

function WorkspaceLoading() {
  return (
    <div className="grid min-h-56 place-items-center text-sm text-slate-500" role="status">
      Loading workspace…
    </div>
  );
}

function WorkspaceAccessDenied({ domainType }: { domainType: CompanyDomainType }) {
  const user = useAuthStore((state) => state.user);
  const ownWorkspace = user
    ? DOMAIN_WORKSPACE_REGISTRY[user.domainType]
    : undefined;

  return (
    <section role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
      <h1 className="text-lg font-semibold">403 · Workspace access denied</h1>
      <p className="mt-2 text-sm">
        Your authenticated tenant cannot access the {DOMAIN_TYPE_LABELS[domainType]}.
      </p>
      {ownWorkspace && (
        <Link className="mt-4 inline-block text-sm font-semibold underline" to={ownWorkspace.defaultPath}>
          Open your {ownWorkspace.label}
        </Link>
      )}
    </section>
  );
}

export function DomainWorkspaceRoute({ domainType }: { domainType: CompanyDomainType }) {
  const user = useAuthStore((state) => state.user);
  const apiClient = useMemo(
    () => domainType === "QUICK_COMMERCE_QC" ? createWorkspaceApiClient() : undefined,
    [domainType]
  );
  const branding = useMemo<TenantBranding | null>(() => {
    if (!user) return null;
    const defaults = BRAND_DEFAULTS[user.domainType];
    return {
      id: user.companyId,
      slug: user.companySlug,
      name: user.companyName,
      domainType: user.domainType,
      logoUrl: resolveCompanyLogoUrl(user.companySlug, user.logoUrl),
      primaryColor: user.primaryColor || defaults.primaryColor,
      secondaryColor: user.secondaryColor || defaults.secondaryColor,
      accentColor: user.accentColor || defaults.accentColor,
      portalTitle: user.portalTitle || `${user.companyName} ${DOMAIN_TYPE_LABELS[user.domainType]}`,
      tagline: user.tagline ?? null
    };
  }, [user]);
  const permissions = useMemo(() => user?.permissions ?? [], [user?.permissions]);

  if (!user) return <Navigate to="/login" replace />;
  if (!user.companyId) return <Navigate to="/login" replace />;
  if (user.domainType !== domainType) return <WorkspaceAccessDenied domainType={domainType} />;
  if (!branding) return <WorkspaceLoading />;

  const Workspace = DOMAIN_WORKSPACE_REGISTRY[domainType].component;
  return (
    <Suspense fallback={<WorkspaceLoading />}>
      <Workspace
        companyId={user.companyId}
        domainType={domainType}
        branding={branding}
        permissions={permissions}
        apiClient={apiClient}
      />
    </Suspense>
  );
}
