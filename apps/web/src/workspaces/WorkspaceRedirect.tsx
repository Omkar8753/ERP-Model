import { Navigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth-store";
import { DashboardPage } from "../pages/DashboardPage";
import { resolveDefaultWorkspacePath } from "./registry";

export function WorkspaceRedirect() {
  const domainType = useAuthStore((state) => state.user?.domainType);
  if (!domainType) return null;

  const defaultPath = resolveDefaultWorkspacePath(domainType);
  return defaultPath === "/" ? <DashboardPage /> : <Navigate to={defaultPath} replace />;
}
