import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ChangePasswordPage } from "./pages/ChangePasswordPage";
import { CompanyLoginPickerPage } from "./pages/CompanyLoginPickerPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { LoginPage } from "./pages/LoginPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { DomainWorkspaceRoute } from "./workspaces/DomainWorkspaceRoute";
import { DOMAIN_WORKSPACE_REGISTRY, DOMAIN_WORKSPACE_TYPES } from "./workspaces/registry";
import { WorkspaceRedirect } from "./workspaces/WorkspaceRedirect";
import { SESSION_EXPIRED_EVENT } from "./lib/api";
import { useAuthStore } from "./stores/auth-store";

const QcModulePage = lazy(() =>
  import("./workspaces/qc/QcWorkspace").then((module) => ({ default: module.QcModulePage }))
);

function WorkspaceLoading() {
  return (
    <div className="grid min-h-56 place-items-center text-sm text-slate-500" role="status">
      Loading workspace…
    </div>
  );
}

export default function App() {
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const clearExpiredSession = () => useAuthStore.getState().clearUser();
    window.addEventListener(SESSION_EXPIRED_EVENT, clearExpiredSession);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, clearExpiredSession);
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<CompanyLoginPickerPage />} />
      <Route path="/login/:companySlug" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/change-password" element={<ProtectedRoute />}>
        <Route index element={<ChangePasswordPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<WorkspaceRedirect />} />
          {DOMAIN_WORKSPACE_TYPES.map((domainType) => (
            <Route
              key={domainType}
              path={DOMAIN_WORKSPACE_REGISTRY[domainType].routePath}
              element={<DomainWorkspaceRoute domainType={domainType} />}
            >
              {domainType === "QUICK_COMMERCE_QC" && (
                <>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<Suspense fallback={<WorkspaceLoading />}><QcModulePage /></Suspense>} />
                  <Route path="live-ops" element={<Suspense fallback={<WorkspaceLoading />}><QcModulePage /></Suspense>} />
                  <Route path="cash" element={<Suspense fallback={<WorkspaceLoading />}><QcModulePage /></Suspense>} />
                  <Route path="pickers" element={<Suspense fallback={<WorkspaceLoading />}><QcModulePage /></Suspense>} />
                  <Route path="reports" element={<Suspense fallback={<WorkspaceLoading />}><QcModulePage /></Suspense>} />
                  <Route path="service" element={<Suspense fallback={<WorkspaceLoading />}><QcModulePage /></Suspense>} />
                  <Route path="audit" element={<Suspense fallback={<WorkspaceLoading />}><QcModulePage /></Suspense>} />
                  <Route path="*" element={<Navigate to="dashboard" replace />} />
                </>
              )}
            </Route>
          ))}
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
