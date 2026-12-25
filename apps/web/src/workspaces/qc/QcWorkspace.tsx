import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { CSSProperties, ReactNode } from "react";
import axios from "axios";
import { NavLink, Outlet, useLocation, useOutletContext } from "react-router-dom";
import {
  resolveCompanyLogoUrl,
  type DomainWorkspaceProps,
  type TenantBranding,
  type WorkspaceApiClient
} from "@erp/types";
import { QC_MODULES, QC_MODULE_ICONS } from "./modules";

type QcOrder = {
  id: string;
  externalOrderId: string;
  locationRef: string;
  totalAmount: string;
  status: string;
  placedAt: string;
};

type QcPicker = {
  id: string;
  employeeRef: string;
  displayName: string;
  status: string;
  assignments: Array<{ id: string; order: { externalOrderId: string } }>;
};

type QcCashSession = {
  id: string;
  locationRef: string;
  businessDate: string;
  openingFloat: string;
  expectedCash: string;
  countedCash: string | null;
  variance: string | null;
  status: string;
  entries: Array<{ id: string; entryType: string; amount: string; createdAt: string }>;
};

type QcAuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  actor: { displayName: string } | null;
};

type QcWorkspaceResponse = TenantBranding & { permissions?: readonly string[] };

interface QcWorkspaceContext {
  module: (typeof QC_MODULES)[number];
  workspace: TenantBranding;
  companyId: string;
  permissions: readonly string[];
  apiClient?: WorkspaceApiClient;
}

export function QcWorkspace({
  companyId,
  branding,
  permissions,
  apiClient
}: DomainWorkspaceProps<"QUICK_COMMERCE_QC">) {
  const location = useLocation();
  const [workspace, setWorkspace] = useState<QcWorkspaceResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!apiClient?.get) {
      setWorkspace(branding);
      return () => {
        active = false;
      };
    }

    apiClient.get<QcWorkspaceResponse>("/qc/workspace", { companyId })
      .then((data) => {
        if (!active) return;
        if (data.id !== companyId || data.domainType !== "QUICK_COMMERCE_QC") {
          setError("The QC workspace does not match the authenticated tenant.");
          return;
        }
        setWorkspace(data);
      })
      .catch((requestError: unknown) => {
        if (active) setError(
          requestError instanceof Error
            ? requestError.message
            : "The QC workspace could not be verified."
        );
      });
    return () => {
      active = false;
    };
  }, [apiClient, branding, companyId]);

  const currentModule = QC_MODULES.find((module) => module.path === location.pathname);
  const tenantName = workspace?.name ?? branding.name;
  const effectivePermissions = workspace?.permissions ?? permissions;
  const logoUrl = resolveCompanyLogoUrl(
    workspace?.slug ?? branding.slug,
    workspace?.logoUrl ?? branding.logoUrl
  );

  return (
    <section
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
      aria-label={`${tenantName} Quick Commerce workspace`}
      style={{
        "--brand-primary": workspace?.primaryColor ?? branding.primaryColor,
        "--brand-secondary": workspace?.secondaryColor ?? branding.secondaryColor,
        "--brand-accent": workspace?.accentColor ?? branding.accentColor
      } as CSSProperties}
    >
      <header className="flex items-center gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        {logoUrl ? (
          <img className="h-9 max-w-24 object-contain p-1" src={logoUrl} alt="" />
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300">
            <span aria-hidden="true">QC</span>
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {workspace?.portalTitle ?? branding.portalTitle}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {workspace?.tagline ?? branding.tagline ?? "Quick Commerce QC workspace"}
          </p>
        </div>
      </header>

      <div className="grid min-h-[min(70vh,680px)] md:grid-cols-[220px_1fr]">
        <nav className="border-b border-slate-200 p-3 md:border-b-0 md:border-r dark:border-slate-800" aria-label="Quick Commerce navigation">
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Operations</p>
          <ul className="space-y-1">
            {QC_MODULES.map((module) => {
              const Icon = QC_MODULE_ICONS[module.id];
              return (
                <li key={module.id}>
                  <NavLink
                    to={module.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                        isActive
                          ? "font-medium"
                          : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`
                    }
                    style={({ isActive }) => isActive
                      ? {
                        borderLeft: "3px solid var(--brand-primary)",
                        color: "var(--brand-primary)",
                        backgroundColor: "color-mix(in srgb, var(--brand-primary) 10%, transparent)"
                      }
                      : undefined}
                  >
                    <Icon size={17} aria-hidden="true" />
                    {module.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <main className="min-w-0 p-5 sm:p-7">
          {error ? (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </p>
          ) : !workspace ? (
            <p className="text-sm text-slate-500" role="status">Verifying tenant workspace…</p>
          ) : currentModule ? (
            <Outlet
              context={{
                module: currentModule,
                workspace,
                companyId,
                permissions: effectivePermissions,
                apiClient
              }}
            />
          ) : (
            <p role="alert" className="text-sm text-slate-600 dark:text-slate-300">This QC module is not available.</p>
          )}
        </main>
      </div>
    </section>
  );
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string | string[] } | undefined)?.message;
    if (Array.isArray(message) && message.length > 0) return message.join(", ");
    if (typeof message === "string" && message.trim()) return message;
  }
  return error instanceof Error ? error.message : fallback;
}

export function QcModulePage() {
  const { module, companyId, permissions, apiClient } = useOutletContext<QcWorkspaceContext>();
  const [orders, setOrders] = useState<QcOrder[]>([]);
  const [pickers, setPickers] = useState<QcPicker[]>([]);
  const [cashSessions, setCashSessions] = useState<QcCashSession[]>([]);
  const [auditLogs, setAuditLogs] = useState<QcAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const readPermission = {
    dashboard: "qc.orders.read",
    "live-ops": "qc.orders.read",
    cash: "qc.cash.read",
    pickers: "qc.pickers.read",
    reports: "qc.orders.read",
    service: "qc.orders.read",
    audit: "audit.read"
  }[module.id];
  const canRead = permissions.includes(readPermission);

  const refresh = useCallback(async () => {
    if (!apiClient?.get) throw new Error("The QC API client is unavailable; live data is not displayed.");
    if (module.id === "dashboard" || module.id === "live-ops") {
      setOrders(await apiClient.get<QcOrder[]>("/qc/orders", { companyId }));
    } else if (module.id === "pickers") {
      const [nextPickers, nextOrders] = await Promise.all([
        apiClient.get<QcPicker[]>("/qc/pickers", { companyId }),
        apiClient.get<QcOrder[]>("/qc/orders", { companyId })
      ]);
      setPickers(nextPickers);
      setOrders(nextOrders);
    } else if (module.id === "cash") {
      setCashSessions(await apiClient.get<QcCashSession[]>("/qc/cash-sessions", { companyId }));
    } else if (module.id === "audit") {
      setAuditLogs(await apiClient.get<QcAuditLog[]>("/qc/audit-logs", { companyId }));
    }
  }, [apiClient, companyId, module.id]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    if (!canRead) {
      setLoading(false);
      return () => {
        active = false;
      };
    }
    refresh()
      .catch((requestError: unknown) => {
        if (active) setError(extractErrorMessage(requestError, "QC data could not be loaded."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canRead, refresh]);

  const perform = async (action: () => Promise<unknown>, form?: HTMLFormElement | null) => {
    if (!apiClient?.post) {
      setError("The QC API client is unavailable; this action was not saved.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await action();
      form?.reset();
      await refresh();
    } catch (requestError: unknown) {
      setError(extractErrorMessage(requestError, "The QC operation could not be saved."));
    } finally {
      setBusy(false);
    }
  };

  const formString = (event: FormEvent<HTMLFormElement>, key: string) =>
    String(new FormData(event.currentTarget).get(key) ?? "").trim();

  const createOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = {
      externalOrderId: formString(event, "externalOrderId"),
      locationRef: formString(event, "locationRef"),
      totalAmount: formString(event, "totalAmount")
    };
    void perform(() => apiClient!.post!("/qc/orders", body), form);
  };

  const updateOrder = (orderId: string, status: string) =>
    void perform(() => apiClient!.post!(`/qc/orders/${orderId}/status`, { status }));

  const createPicker = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = {
      employeeRef: formString(event, "employeeRef"),
      displayName: formString(event, "displayName")
    };
    void perform(() => apiClient!.post!("/qc/pickers", body), form);
  };

  const assignPicker = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = {
      orderId: formString(event, "orderId"),
      pickerId: formString(event, "pickerId")
    };
    void perform(() => apiClient!.post!("/qc/assignments", body), form);
  };

  const createCashSession = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = {
      locationRef: formString(event, "locationRef"),
      businessDate: formString(event, "businessDate"),
      openingFloat: formString(event, "openingFloat")
    };
    void perform(() => apiClient!.post!("/qc/cash-sessions", body), form);
  };

  const createCashEntry = (event: FormEvent<HTMLFormElement>, sessionId: string) => {
    event.preventDefault();
    const form = event.currentTarget;
    const orderId = formString(event, "orderId");
    const body = {
      entryType: formString(event, "entryType"),
      amount: formString(event, "amount"),
      reference: formString(event, "reference"),
      ...(orderId ? { orderId } : {})
    };
    void perform(() => apiClient!.post!(`/qc/cash-sessions/${sessionId}/entries`, body), form);
  };

  const closeCashSession = (event: FormEvent<HTMLFormElement>, sessionId: string) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = { countedCash: formString(event, "countedCash") };
    void perform(() => apiClient!.post!(`/qc/cash-sessions/${sessionId}/close`, body), form);
  };

  if (!canRead) {
    return (
      <section>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{module.label}</h1>
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          You do not have permission to read this QC module.
        </p>
      </section>
    );
  }

  const fieldClass = "min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900";
  const buttonClass = "rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";

  return (
    <section>
      <p className="text-sm font-medium" style={{ color: "var(--brand-primary)" }}>Live tenant operations</p>
      <h1 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">{module.label}</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{module.description}</p>
      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      )}
      {loading ? (
        <p className="mt-6 text-sm text-slate-500" role="status">Loading tenant data…</p>
      ) : module.id === "dashboard" ? (
        <div className="mt-6 space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            {["PLACED", "PICKING", "DELIVERED"].map((status) => (
              <div key={status} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{status}</p>
                <p className="mt-2 text-2xl font-semibold">{orders.filter((order) => order.status === status).length}</p>
              </div>
            ))}
          </div>
          {permissions.includes("qc.orders.create") && (
            <form onSubmit={createOrder} className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-4 dark:border-slate-800">
              <input className={fieldClass} name="externalOrderId" required maxLength={100} placeholder="External order ID" aria-label="External order ID" />
              <input className={fieldClass} name="locationRef" required maxLength={100} placeholder="Location reference" aria-label="Location reference" />
              <input className={fieldClass} name="totalAmount" required inputMode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" placeholder="Total (INR)" aria-label="Total amount in INR" />
              <button className={buttonClass} style={{ backgroundColor: "var(--brand-primary)" }} disabled={busy}>Create order</button>
            </form>
          )}
          <OrderList orders={orders} />
        </div>
      ) : module.id === "live-ops" ? (
        <div className="mt-6 space-y-3">
          {orders.map((order) => (
            <article key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div>
                <p className="font-semibold">{order.externalOrderId}</p>
                <p className="text-sm text-slate-500">{order.locationRef} · ₹{order.totalAmount}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm">{order.status}</span>
                {permissions.includes("qc.orders.update") && (
                  <select
                    className={fieldClass}
                    aria-label={`Update status for ${order.externalOrderId}`}
                    value=""
                    disabled={busy}
                    onChange={(event) => updateOrder(order.id, event.target.value)}
                  >
                    <option value="" disabled>Change status</option>
                    {["PLACED", "ACCEPTED", "PICKING", "READY", "DISPATCHED", "DELIVERED", "CANCELLED"]
                      .filter((status) => status !== order.status)
                      .map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                )}
              </div>
            </article>
          ))}
          {!orders.length && <EmptyState>There are no QC orders for this tenant yet.</EmptyState>}
        </div>
      ) : module.id === "pickers" ? (
        <div className="mt-6 space-y-6">
          {permissions.includes("qc.pickers.create") && (
            <form onSubmit={createPicker} className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-3 dark:border-slate-800">
              <input className={fieldClass} name="employeeRef" required maxLength={100} placeholder="Employee reference" aria-label="Employee reference" />
              <input className={fieldClass} name="displayName" required minLength={2} maxLength={120} placeholder="Picker name" aria-label="Picker name" />
              <button className={buttonClass} style={{ backgroundColor: "var(--brand-primary)" }} disabled={busy}>Add picker</button>
            </form>
          )}
          {permissions.includes("qc.pickers.update") && (
            <form onSubmit={assignPicker} className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-3 dark:border-slate-800">
              <select className={fieldClass} name="orderId" required aria-label="Order to assign">
                <option value="">Select order</option>
                {orders.filter((order) => !["CANCELLED", "DELIVERED", "DISPATCHED"].includes(order.status))
                  .map((order) => <option key={order.id} value={order.id}>{order.externalOrderId}</option>)}
              </select>
              <select className={fieldClass} name="pickerId" required aria-label="Available picker">
                <option value="">Select available picker</option>
                {pickers.filter((picker) => picker.status === "AVAILABLE")
                  .map((picker) => <option key={picker.id} value={picker.id}>{picker.displayName}</option>)}
              </select>
              <button className={buttonClass} style={{ backgroundColor: "var(--brand-primary)" }} disabled={busy}>Assign picker</button>
            </form>
          )}
          <div className="space-y-3">
            {pickers.map((picker) => (
              <article key={picker.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-semibold">{picker.displayName} <span className="font-normal text-slate-500">· {picker.employeeRef}</span></p>
                  <span className="text-sm">{picker.status}</span>
                </div>
                {picker.assignments.map((assignment) => (
                  <p key={assignment.id} className="mt-2 text-sm text-slate-500">Active order: {assignment.order.externalOrderId}</p>
                ))}
              </article>
            ))}
            {!pickers.length && <EmptyState>No pickers are registered for this tenant.</EmptyState>}
          </div>
        </div>
      ) : module.id === "cash" ? (
        <div className="mt-6 space-y-5">
          {permissions.includes("qc.cash.create") && (
            <form onSubmit={createCashSession} className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-4 dark:border-slate-800">
              <input className={fieldClass} name="locationRef" required maxLength={100} placeholder="Location reference" aria-label="Cash location reference" />
              <input className={fieldClass} name="businessDate" required type="date" aria-label="Business date" />
              <input className={fieldClass} name="openingFloat" required inputMode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" placeholder="Opening float" aria-label="Opening float" />
              <button className={buttonClass} style={{ backgroundColor: "var(--brand-primary)" }} disabled={busy}>Open cash session</button>
            </form>
          )}
          {cashSessions.map((session) => (
            <article key={session.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-semibold">{session.locationRef} · {session.businessDate.slice(0, 10)}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {session.status} · Expected ₹{session.expectedCash}
                    {session.variance !== null && ` · Variance ₹${session.variance}`}
                  </p>
                </div>
                <span className="text-sm">Opening ₹{session.openingFloat}</span>
              </div>
              {session.status === "OPEN" && (
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  {permissions.includes("qc.cash.update") && (
                    <form onSubmit={(event) => createCashEntry(event, session.id)} className="grid gap-2 sm:grid-cols-2">
                      <select className={fieldClass} name="entryType" aria-label="Cash entry type">
                        <option value="COLLECTION">Collection</option>
                        <option value="RIDER_SUBMISSION">Rider submission</option>
                        <option value="REFUND">Refund</option>
                        <option value="ADJUSTMENT">Adjustment</option>
                      </select>
                      <input className={fieldClass} name="amount" required inputMode="decimal" placeholder="Amount (+/- adjustment)" aria-label="Cash entry amount" />
                      <input className={fieldClass} name="reference" maxLength={120} placeholder="Reference (optional)" aria-label="Cash entry reference" />
                      <button className={buttonClass} style={{ backgroundColor: "var(--brand-primary)" }} disabled={busy}>Add entry</button>
                    </form>
                  )}
                  {permissions.includes("qc.cash.update") && (
                    <form onSubmit={(event) => closeCashSession(event, session.id)} className="flex items-start gap-2">
                      <input className={fieldClass} name="countedCash" required inputMode="decimal" pattern="[0-9]+([.][0-9]{1,2})?" placeholder="Counted cash" aria-label="Counted cash" />
                      <button className={buttonClass} style={{ backgroundColor: "var(--brand-secondary)" }} disabled={busy}>Close session</button>
                    </form>
                  )}
                </div>
              )}
              {!!session.entries.length && (
                <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
                  {session.entries.map((entry) => (
                    <li key={entry.id} className="flex justify-between gap-3 py-2">
                      <span>{entry.entryType}</span><span>₹{entry.amount}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
          {!cashSessions.length && <EmptyState>No cash sessions are recorded for this tenant.</EmptyState>}
        </div>
      ) : module.id === "audit" ? (
        <div className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {auditLogs.map((entry) => (
            <article key={entry.id} className="p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-semibold">{entry.action}</p>
                <time className="text-sm text-slate-500">{new Date(entry.createdAt).toLocaleString()}</time>
              </div>
              <p className="mt-1 text-sm text-slate-500">{entry.entityType} · {entry.actor?.displayName ?? "System"}</p>
            </article>
          ))}
          {!auditLogs.length && <EmptyState>No persisted QC audit events are available yet.</EmptyState>}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
          This screen is not connected to a live operational API yet. No sample data is displayed.
        </div>
      )}
    </section>
  );
}

function OrderList({ orders }: { orders: QcOrder[] }) {
  if (!orders.length) return <EmptyState>There are no QC orders for this tenant yet.</EmptyState>;
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-950">
          <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="px-4 py-3 font-medium">{order.externalOrderId}</td>
              <td className="px-4 py-3">{order.locationRef}</td>
              <td className="px-4 py-3">₹{order.totalAmount}</td>
              <td className="px-4 py-3">{order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500 dark:border-slate-700">{children}</p>;
}
