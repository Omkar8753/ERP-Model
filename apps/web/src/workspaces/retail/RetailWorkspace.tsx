import React, { useEffect, useMemo, useState } from "react";
import type { DomainWorkspaceProps } from "@erp/types";

export type RetailWorkspaceProps = DomainWorkspaceProps<"RETAIL">;

type RegionFilter = "All" | "West" | "North" | "South";
type ReplenishmentStatus = "Critical" | "Low" | "Ordered";
type MarkdownStatus = "Pending" | "Approved" | "Rejected";
type ReturnStatus = "Awaiting QC" | "Restocked" | "Write-Off";

interface StorePerformanceItem {
  id: string;
  companyId: string;
  storeCode: string;
  storeName: string;
  region: "West" | "North" | "South";
  netSalesInr: number;
  targetInr: number;
  conversionPct: number;
  fillRatePct: number;
}

interface ReplenishmentAlert {
  id: string;
  companyId: string;
  sku: string;
  productName: string;
  category: string;
  storeCode: string;
  onHandUnits: number;
  reorderPoint: number;
  suggestedOrderUnits: number;
  supplier: string;
  status: ReplenishmentStatus;
}

interface MarkdownApproval {
  id: string;
  companyId: string;
  proposalId: string;
  category: string;
  skuCount: number;
  currentMarginPct: number;
  proposedDiscountPct: number;
  projectedMarginPct: number;
  requestedBy: string;
  status: MarkdownStatus;
}

interface ReturnShrinkageItem {
  id: string;
  companyId: string;
  rmaId: string;
  storeCode: string;
  itemSummary: string;
  reason: string;
  valueInr: number;
  shrinkageFlag: boolean;
  status: ReturnStatus;
}

interface AuditLogEntry {
  id: string;
  companyId: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  outcome: "Success" | "Blocked";
}

function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function hasPermission(permissions: readonly string[], key: string): boolean {
  return permissions.includes("*") || permissions.includes(key);
}

function createSeedRetailData(companyId: string) {
  const stores: StorePerformanceItem[] = [
    {
      id: `${companyId}-st-1`,
      companyId,
      storeCode: "MUM-MAL-101",
      storeName: "Malad Hypermarket",
      region: "West",
      netSalesInr: 4850000,
      targetInr: 4500000,
      conversionPct: 34.2,
      fillRatePct: 97.4,
    },
    {
      id: `${companyId}-st-2`,
      companyId,
      storeCode: "DEL-SAK-204",
      storeName: "Saket Select Flagship",
      region: "North",
      netSalesInr: 3920000,
      targetInr: 4200000,
      conversionPct: 29.8,
      fillRatePct: 93.1,
    },
    {
      id: `${companyId}-st-3`,
      companyId,
      storeCode: "BLR-KOR-309",
      storeName: "Koramangala Fresh Mart",
      region: "South",
      netSalesInr: 3180000,
      targetInr: 3000000,
      conversionPct: 38.6,
      fillRatePct: 98.2,
    },
    {
      id: `${companyId}-st-4`,
      companyId,
      storeCode: "PUN-BAN-118",
      storeName: "Baner Express Format",
      region: "West",
      netSalesInr: 2140000,
      targetInr: 2250000,
      conversionPct: 31.0,
      fillRatePct: 94.5,
    },
  ];

  const alerts: ReplenishmentAlert[] = [
    {
      id: `${companyId}-rep-1`,
      companyId,
      sku: "SKU-GRC-8821",
      productName: "Cold-Pressed Groundnut Oil 5L",
      category: "Staples",
      storeCode: "DEL-SAK-204",
      onHandUnits: 14,
      reorderPoint: 60,
      suggestedOrderUnits: 120,
      supplier: "Western Edible Mills",
      status: "Critical",
    },
    {
      id: `${companyId}-rep-2`,
      companyId,
      sku: "SKU-APP-4410",
      productName: "Men's Cotton Crew Pack (3pc)",
      category: "Apparel",
      storeCode: "MUM-MAL-101",
      onHandUnits: 28,
      reorderPoint: 45,
      suggestedOrderUnits: 80,
      supplier: "Deccan Looms Ltd",
      status: "Low",
    },
    {
      id: `${companyId}-rep-3`,
      companyId,
      sku: "SKU-ELC-1904",
      productName: "65W GaN Fast Charger",
      category: "Electronics",
      storeCode: "BLR-KOR-309",
      onHandUnits: 9,
      reorderPoint: 25,
      suggestedOrderUnits: 50,
      supplier: "VoltEdge India",
      status: "Ordered",
    },
  ];

  const markdowns: MarkdownApproval[] = [
    {
      id: `${companyId}-md-1`,
      companyId,
      proposalId: "MD-2026-412",
      category: "Winter Knitwear Clearance",
      skuCount: 48,
      currentMarginPct: 42.0,
      proposedDiscountPct: 25.0,
      projectedMarginPct: 22.6,
      requestedBy: "A. Kapoor (North Merchandising)",
      status: "Pending",
    },
    {
      id: `${companyId}-md-2`,
      companyId,
      proposalId: "MD-2026-415",
      category: "Short-Shelf Dairy Bundle",
      skuCount: 12,
      currentMarginPct: 28.5,
      proposedDiscountPct: 15.0,
      projectedMarginPct: 15.9,
      requestedBy: "R. Menon (South Fresh)",
      status: "Pending",
    },
  ];

  const returns: ReturnShrinkageItem[] = [
    {
      id: `${companyId}-ret-1`,
      companyId,
      rmaId: "RMA-7741",
      storeCode: "DEL-SAK-204",
      itemSummary: "4K Smart TV 43-inch (Panel Crack)",
      reason: "Damaged in store transfer",
      valueInr: 28900,
      shrinkageFlag: true,
      status: "Awaiting QC",
    },
    {
      id: `${companyId}-ret-2`,
      companyId,
      rmaId: "RMA-7748",
      storeCode: "MUM-MAL-101",
      itemSummary: "Ceramic Dinner Set (24pc)",
      reason: "Customer size/color exchange",
      valueInr: 4200,
      shrinkageFlag: false,
      status: "Awaiting QC",
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: `${companyId}-aud-1`,
      companyId,
      timestamp: "11:04 IST",
      actor: "Inventory Lead (P. Verma)",
      action: "Triggered replenishment PO (50 units)",
      target: "SKU-ELC-1904",
      outcome: "Success",
    },
    {
      id: `${companyId}-aud-2`,
      companyId,
      timestamp: "10:25 IST",
      actor: "Regional Ops (S. Bhatia)",
      action: "Updated store fill-rate target",
      target: "BLR-KOR-309",
      outcome: "Success",
    },
  ];

  return { stores, alerts, markdowns, returns, auditLogs };
}

export function RetailWorkspace({
  companyId,
  domainType,
  branding,
  permissions,
  apiClient,
}: RetailWorkspaceProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);

  const [stores, setStores] = useState<StorePerformanceItem[]>([]);
  const [alerts, setAlerts] = useState<ReplenishmentAlert[]>([]);
  const [markdowns, setMarkdowns] = useState<MarkdownApproval[]>([]);
  const [returns, setReturns] = useState<ReturnShrinkageItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const canReplenish = hasPermission(permissions, "retail.inventory.replenish");
  const canApprovePricing = hasPermission(permissions, "retail.pricing.approve");
  const canResolveReturns = hasPermission(permissions, "retail.returns.resolve");

  const brandVars = useMemo(
    () =>
      ({
        "--brand-primary": branding.primaryColor ?? "#b91c1c",
        "--brand-secondary": branding.secondaryColor ?? "#1e293b",
        "--brand-accent": branding.accentColor ?? "#0f766e",
      }) as React.CSSProperties,
    [branding.primaryColor, branding.secondaryColor, branding.accentColor],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedAlertId(null);

    const load = async () => {
      try {
        if (apiClient?.get) {
          await apiClient.get(`/api/workspaces/${companyId}/retail/overview`, { companyId });
        }
        if (cancelled) return;
        const seeded = createSeedRetailData(companyId);
        setStores(seeded.stores);
        setAlerts(seeded.alerts);
        setMarkdowns(seeded.markdowns);
        setReturns(seeded.returns);
        setAuditLogs(seeded.auditLogs);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load retail workspace.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [companyId, apiClient]);

  const filteredStores = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stores.filter((s) => {
      if (s.companyId !== companyId) return false;
      if (regionFilter !== "All" && s.region !== regionFilter) return false;
      if (!q) return true;
      return s.storeCode.toLowerCase().includes(q) || s.storeName.toLowerCase().includes(q);
    });
  }, [stores, companyId, regionFilter, searchQuery]);

  const selectedAlert = useMemo(
    () => alerts.find((a) => a.id === selectedAlertId && a.companyId === companyId) ?? null,
    [alerts, selectedAlertId, companyId],
  );

  const kpis = useMemo(() => {
    const totalSales = stores.reduce((sum, s) => sum + s.netSalesInr, 0);
    const avgFillRate = stores.length
      ? (stores.reduce((sum, s) => sum + s.fillRatePct, 0) / stores.length).toFixed(1)
      : "0.0";
    const openAlerts = alerts.filter((a) => a.status !== "Ordered").length;
    const pendingMarkdowns = markdowns.filter((m) => m.status === "Pending").length;
    return { totalSales, avgFillRate, openAlerts, pendingMarkdowns };
  }, [stores, alerts, markdowns]);

  function appendAudit(action: string, target: string, outcome: "Success" | "Blocked" = "Success") {
    const now = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    setAuditLogs((prev) => [
      {
        id: `${companyId}-aud-${Date.now()}`,
        companyId,
        timestamp: `${now} IST`,
        actor: "Current Operator",
        action,
        target,
        outcome,
      },
      ...prev.slice(0, 9),
    ]);
  }

  async function handleReplenish(alertId: string) {
    const item = alerts.find((a) => a.id === alertId && a.companyId === companyId);
    if (!item) return;
    if (!canReplenish) {
      appendAudit("Attempted PO replenishment without permission", item.sku, "Blocked");
      return;
    }
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId && a.companyId === companyId ? { ...a, status: "Ordered" } : a)),
    );
    appendAudit(`Created replenishment PO (${item.suggestedOrderUnits} units)`, item.sku);
    if (apiClient?.post) {
      await apiClient.post(
        `/api/workspaces/${companyId}/retail/replenishments/${alertId}/order`,
        { units: item.suggestedOrderUnits },
        { companyId },
      );
    }
  }

  async function handleMarkdownDecision(proposalRowId: string, status: "Approved" | "Rejected") {
    const item = markdowns.find((m) => m.id === proposalRowId && m.companyId === companyId);
    if (!item) return;
    if (!canApprovePricing) {
      appendAudit(`Attempted markdown ${status.toLowerCase()} without permission`, item.proposalId, "Blocked");
      return;
    }
    setMarkdowns((prev) =>
      prev.map((m) => (m.id === proposalRowId && m.companyId === companyId ? { ...m, status } : m)),
    );
    appendAudit(`${status} markdown (${item.proposedDiscountPct}% off)`, item.proposalId);
    if (apiClient?.post) {
      await apiClient.post(
        `/api/workspaces/${companyId}/retail/markdowns/${proposalRowId}`,
        { status },
        { companyId },
      );
    }
  }

  async function handleReturnDisposition(returnId: string, status: "Restocked" | "Write-Off") {
    const item = returns.find((r) => r.id === returnId && r.companyId === companyId);
    if (!item) return;
    if (!canResolveReturns) {
      appendAudit(`Attempted return ${status} without permission`, item.rmaId, "Blocked");
      return;
    }
    setReturns((prev) =>
      prev.map((r) => (r.id === returnId && r.companyId === companyId ? { ...r, status } : r)),
    );
    appendAudit(`Marked return as ${status}`, item.rmaId);
    if (apiClient?.post) {
      await apiClient.post(
        `/api/workspaces/${companyId}/retail/returns/${returnId}`,
        { status },
        { companyId },
      );
    }
  }

  if (loading) {
    return (
      <section
        style={brandVars}
        aria-busy="true"
        aria-label="Loading retail workspace"
        className="min-h-screen bg-stone-50 p-6 text-slate-900"
      >
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-16 animate-pulse rounded-xl bg-white ring-1 ring-slate-200" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-xl bg-white ring-1 ring-slate-200" />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl bg-white ring-1 ring-slate-200" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section style={brandVars} className="min-h-screen bg-stone-50 p-6 text-slate-900">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm" role="alert">
          <h2 className="text-lg font-semibold text-red-700">Unable to load {branding.name} workspace</h2>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => {
              setError(null);
              const seeded = createSeedRetailData(companyId);
              setStores(seeded.stores);
              setAlerts(seeded.alerts);
              setMarkdowns(seeded.markdowns);
              setReturns(seeded.returns);
              setAuditLogs(seeded.auditLogs);
            }}
            className="mt-4 rounded-lg px-4 py-2 text-sm font-medium text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <div style={brandVars} className="min-h-screen bg-stone-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            {branding.logoUrl ? (
              <img
                src={branding.logoUrl}
                alt={`${branding.name} logo`}
                className="h-10 w-10 rounded-lg border border-slate-200 object-contain p-1"
              />
            ) : (
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-white"
                style={{ backgroundColor: "var(--brand-primary)" }}
                aria-hidden="true"
              >
                {branding.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-slate-900">
                  {branding.portalTitle ?? `${branding.name} Merchandising & Store Ops`}
                </h1>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                  style={{ backgroundColor: "var(--brand-accent)" }}
                >
                  {domainType}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {branding.tagline ?? "Store performance, replenishment, pricing & shrinkage"} · Tenant:{" "}
                <span className="font-mono">{companyId}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="retail-search" className="sr-only">
              Search stores
            </label>
            <input
              id="retail-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search store code or name…"
              className="h-9 w-60 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* KPI Strip */}
        <section aria-label="Retail key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Intraday Net Sales</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{formatInr(kpis.totalSales)}</p>
            <p className="mt-1 text-xs text-slate-600">Across {stores.length} tracked stores</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Avg Shelf Fill Rate</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums" style={{ color: "var(--brand-accent)" }}>
              {kpis.avgFillRate}%
            </p>
            <p className="mt-1 text-xs text-slate-600">Target threshold: 95.0%</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Replenishment Alerts</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums" style={{ color: "var(--brand-primary)" }}>
              {kpis.openAlerts}
            </p>
            <p className="mt-1 text-xs text-slate-600">Below safety stock point</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Markdown Approvals</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-amber-700">{kpis.pendingMarkdowns}</p>
            <p className="mt-1 text-xs text-slate-600">Pending margin sign-off</p>
          </article>
        </section>

        {/* Store / Region Performance */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Store & Region Performance</h2>
              <p className="text-xs text-slate-600">Live sales attainment, conversion, and stock fill rate</p>
            </div>
            <div className="flex gap-1.5" role="group" aria-label="Filter by region">
              {(["All", "West", "North", "South"] as const).map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setRegionFilter(region)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    regionFilter === region
                      ? "text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                  style={regionFilter === region ? { backgroundColor: "var(--brand-primary)" } : undefined}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          {filteredStores.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No stores match your filter.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Store</th>
                    <th className="px-5 py-3 font-medium">Region</th>
                    <th className="px-5 py-3 font-medium">Net Sales</th>
                    <th className="px-5 py-3 font-medium">Target Attainment</th>
                    <th className="px-5 py-3 font-medium">Conversion</th>
                    <th className="px-5 py-3 font-medium">Fill Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredStores.map((store) => {
                    const attainment = Math.round((store.netSalesInr / store.targetInr) * 100);
                    return (
                      <tr key={store.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <p className="font-medium text-slate-900">{store.storeName}</p>
                          <p className="font-mono text-xs text-slate-500">{store.storeCode}</p>
                        </td>
                        <td className="px-5 py-3 text-slate-700">{store.region}</td>
                        <td className="px-5 py-3 tabular-nums font-medium">{formatInr(store.netSalesInr)}</td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              attainment >= 100
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            {attainment}%
                          </span>
                        </td>
                        <td className="px-5 py-3 tabular-nums">{store.conversionPct}%</td>
                        <td className="px-5 py-3 tabular-nums">{store.fillRatePct}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Replenishment & Markdown Approvals */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Inventory Replenishment Alerts</h2>
            <p className="mb-4 text-xs text-slate-600">
              {canReplenish ? "Click an alert to inspect supplier details" : "Read-only (missing retail.inventory.replenish)"}
            </p>
            <div className="space-y-3">
              {alerts.map((alert) => (
                <article
                  key={alert.id}
                  onClick={() => setSelectedAlertId(alert.id)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 p-4 transition hover:border-slate-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {alert.sku} · {alert.storeCode}
                      </p>
                      <p className="text-sm font-medium text-slate-900">{alert.productName}</p>
                      <p className="text-xs text-slate-600">
                        On hand: {alert.onHandUnits} / Reorder: {alert.reorderPoint} · {alert.category}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        alert.status === "Critical"
                          ? "bg-rose-50 text-rose-700"
                          : alert.status === "Low"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {alert.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Pricing & Markdown Approvals</h2>
            <p className="mb-4 text-xs text-slate-600">
              {canApprovePricing ? "Margin sign-off enabled" : "Read-only (missing retail.pricing.approve)"}
            </p>
            <div className="space-y-3">
              {markdowns.map((md) => (
                <article key={md.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {md.proposalId} · {md.skuCount} SKUs
                      </p>
                      <p className="text-sm font-medium text-slate-900">{md.category}</p>
                      <p className="text-xs text-slate-600">
                        Discount {md.proposedDiscountPct}% · Margin {md.currentMarginPct}% → {md.projectedMarginPct}%
                      </p>
                      <p className="text-xs text-slate-500">{md.requestedBy}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        md.status === "Approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : md.status === "Rejected"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {md.status}
                    </span>
                  </div>
                  {md.status === "Pending" ? (
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={!canApprovePricing}
                        onClick={() => void handleMarkdownDecision(md.id, "Approved")}
                        className="rounded-md px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                        style={{ backgroundColor: "var(--brand-primary)" }}
                      >
                        Approve Markdown
                      </button>
                      <button
                        type="button"
                        disabled={!canApprovePricing}
                        onClick={() => void handleMarkdownDecision(md.id, "Rejected")}
                        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Reject
                      </button>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Returns/Shrinkage & Audit Log */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Returns & Shrinkage Queue</h2>
            <p className="mb-4 text-xs text-slate-600">
              {canResolveReturns ? "Disposition actions enabled" : "Read-only (missing retail.returns.resolve)"}
            </p>
            <div className="space-y-3">
              {returns.map((ret) => (
                <article key={ret.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {ret.rmaId} · {ret.storeCode}
                      </p>
                      <p className="text-sm font-medium text-slate-900">{ret.itemSummary}</p>
                      <p className="text-xs text-slate-600">
                        {ret.reason} · Value {formatInr(ret.valueInr)}
                      </p>
                    </div>
                    {ret.shrinkageFlag ? (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
                        Shrinkage
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">Disposition: {ret.status}</span>
                    {ret.status === "Awaiting QC" ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={!canResolveReturns}
                          onClick={() => void handleReturnDisposition(ret.id, "Restocked")}
                          className="rounded-md px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                          style={{ backgroundColor: "var(--brand-accent)" }}
                        >
                          Restock
                        </button>
                        <button
                          type="button"
                          disabled={!canResolveReturns}
                          onClick={() => void handleReturnDisposition(ret.id, "Write-Off")}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          Write-Off
                        </button>
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Audit Log Preview</h2>
            <p className="mb-4 text-xs text-slate-600">Immutable tenant-scoped activity ({companyId})</p>
            <ul className="space-y-2.5">
              {auditLogs.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-medium text-slate-900">{entry.action}</p>
                    <p className="text-slate-600">
                      {entry.actor} · Target <span className="font-mono">{entry.target}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500">{entry.timestamp}</span>
                    <p className={entry.outcome === "Success" ? "font-medium text-emerald-700" : "font-medium text-rose-700"}>
                      {entry.outcome}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      {/* Replenishment Drawer */}
      {selectedAlert ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/30"
          role="dialog"
          aria-modal="true"
          aria-label={`Replenishment details for ${selectedAlert.sku}`}
        >
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-slate-500">{selectedAlert.sku}</p>
                <h3 className="text-lg font-semibold text-slate-900">{selectedAlert.productName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlertId(null)}
                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Store</dt>
                <dd className="font-mono">{selectedAlert.storeCode}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">On-Hand Stock</dt>
                <dd className="font-semibold tabular-nums">{selectedAlert.onHandUnits} units</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Reorder Point</dt>
                <dd className="tabular-nums">{selectedAlert.reorderPoint} units</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Suggested PO Qty</dt>
                <dd className="font-semibold tabular-nums">{selectedAlert.suggestedOrderUnits} units</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Supplier</dt>
                <dd>{selectedAlert.supplier}</dd>
              </div>
            </dl>
            {selectedAlert.status !== "Ordered" ? (
              <button
                type="button"
                disabled={!canReplenish}
                onClick={() => void handleReplenish(selectedAlert.id)}
                className="mt-6 w-full rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                style={{ backgroundColor: "var(--brand-primary)" }}
              >
                {canReplenish
                  ? `Raise PO for ${selectedAlert.suggestedOrderUnits} Units`
                  : "Missing retail.inventory.replenish permission"}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default RetailWorkspace;
