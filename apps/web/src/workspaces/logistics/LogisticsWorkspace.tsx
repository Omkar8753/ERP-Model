import React, { useEffect, useMemo, useState } from "react";
import type { DomainWorkspaceProps } from "@erp/types";

export type LogisticsWorkspaceProps = DomainWorkspaceProps<"LOGISTICS">;

type LaneSlaStatus = "On Time" | "Watch" | "Breached";
type ExceptionStatus = "Open" | "Re-attempted" | "Escalated";
type ManifestStatus = "Staging" | "Dispatched" | "Held";
type ClaimStatus = "Under Review" | "Approved" | "Contested";

interface HubLaneSla {
  id: string;
  companyId: string;
  laneCode: string;
  originHub: string;
  destinationHub: string;
  activeShipments: number;
  onTimePct: number;
  avgDwellHours: number;
  status: LaneSlaStatus;
}

interface ShipmentException {
  id: string;
  companyId: string;
  awb: string;
  laneCode: string;
  exceptionType: string;
  hubCode: string;
  ageHours: number;
  codAmountInr: number;
  status: ExceptionStatus;
}

interface ManifestDispatchItem {
  id: string;
  companyId: string;
  manifestId: string;
  vehicleNumber: string;
  route: string;
  loadPct: number;
  parcelCount: number;
  cutoffTime: string;
  status: ManifestStatus;
}

interface RtoClaimItem {
  id: string;
  companyId: string;
  claimId: string;
  awb: string;
  reason: string;
  claimAmountInr: number;
  hubCode: string;
  status: ClaimStatus;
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

function createSeedLogisticsData(companyId: string) {
  const lanes: HubLaneSla[] = [
    {
      id: `${companyId}-ln-1`,
      companyId,
      laneCode: "BOM-DEL-AIR",
      originHub: "Bhiwandi Mega Hub",
      destinationHub: "Gurgaon Sort Center",
      activeShipments: 14820,
      onTimePct: 97.6,
      avgDwellHours: 2.1,
      status: "On Time",
    },
    {
      id: `${companyId}-ln-2`,
      companyId,
      laneCode: "BLR-HYD-EXP",
      originHub: "Bengaluru Nelamangala",
      destinationHub: "Hyderabad Shamshabad",
      activeShipments: 9340,
      onTimePct: 91.4,
      avgDwellHours: 4.3,
      status: "Watch",
    },
    {
      id: `${companyId}-ln-3`,
      companyId,
      laneCode: "DEL-LKO-SFC",
      originHub: "Gurgaon Sort Center",
      destinationHub: "Lucknow Transport Nagar",
      activeShipments: 6180,
      onTimePct: 84.9,
      avgDwellHours: 7.2,
      status: "Breached",
    },
    {
      id: `${companyId}-ln-4`,
      companyId,
      laneCode: "PUN-BOM-SFC",
      originHub: "Pune Chakan Hub",
      destinationHub: "Bhiwandi Mega Hub",
      activeShipments: 11250,
      onTimePct: 98.4,
      avgDwellHours: 1.8,
      status: "On Time",
    },
  ];

  const exceptions: ShipmentException[] = [
    {
      id: `${companyId}-exc-1`,
      companyId,
      awb: "AWB-89204112",
      laneCode: "DEL-LKO-SFC",
      exceptionType: "Linehaul delay (Fog diversion)",
      hubCode: "LKO-HUB-01",
      ageHours: 9,
      codAmountInr: 2450,
      status: "Open",
    },
    {
      id: `${companyId}-exc-2`,
      companyId,
      awb: "AWB-89204189",
      laneCode: "BLR-HYD-EXP",
      exceptionType: "Consignee unreachable (2nd attempt)",
      hubCode: "HYD-DC-04",
      ageHours: 5,
      codAmountInr: 1890,
      status: "Open",
    },
    {
      id: `${companyId}-exc-3`,
      companyId,
      awb: "AWB-89203904",
      laneCode: "BOM-DEL-AIR",
      exceptionType: "Misrouted bag scan",
      hubCode: "BOM-HUB-02",
      ageHours: 3,
      codAmountInr: 0,
      status: "Re-attempted",
    },
  ];

  const manifests: ManifestDispatchItem[] = [
    {
      id: `${companyId}-man-1`,
      companyId,
      manifestId: "MNF-2026-881",
      vehicleNumber: "MH-04-DK-9921",
      route: "Bhiwandi → Pune Chakan",
      loadPct: 92,
      parcelCount: 1840,
      cutoffTime: "12:30 IST",
      status: "Staging",
    },
    {
      id: `${companyId}-man-2`,
      companyId,
      manifestId: "MNF-2026-884",
      vehicleNumber: "KA-01-HG-4410",
      route: "Bengaluru → Chennai",
      loadPct: 84,
      parcelCount: 1420,
      cutoffTime: "13:00 IST",
      status: "Staging",
    },
    {
      id: `${companyId}-man-3`,
      companyId,
      manifestId: "MNF-2026-876",
      vehicleNumber: "HR-55-AB-7712",
      route: "Gurgaon → Jaipur",
      loadPct: 96,
      parcelCount: 2110,
      cutoffTime: "11:15 IST",
      status: "Dispatched",
    },
  ];

  const claims: RtoClaimItem[] = [
    {
      id: `${companyId}-clm-1`,
      companyId,
      claimId: "CLM-5501",
      awb: "AWB-89198221",
      reason: "RTO parcel damaged in reverse sort",
      claimAmountInr: 6400,
      hubCode: "DEL-HUB-03",
      status: "Under Review",
    },
    {
      id: `${companyId}-clm-2`,
      companyId,
      claimId: "CLM-5509",
      awb: "AWB-89199014",
      reason: "POD signature mismatch dispute",
      claimAmountInr: 3250,
      hubCode: "BOM-DC-07",
      status: "Under Review",
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: `${companyId}-aud-1`,
      companyId,
      timestamp: "11:16 IST",
      actor: "Linehaul Desk (R. Tiwari)",
      action: "Dispatched manifest MNF-2026-876",
      target: "MNF-2026-876",
      outcome: "Success",
    },
    {
      id: `${companyId}-aud-2`,
      companyId,
      timestamp: "10:50 IST",
      actor: "Hub Ops (N. Kulkarni)",
      action: "Re-routed misrouted bag scan",
      target: "AWB-89203904",
      outcome: "Success",
    },
  ];

  return { lanes, exceptions, manifests, claims, auditLogs };
}

export function LogisticsWorkspace({
  companyId,
  domainType,
  branding,
  permissions,
  apiClient,
}: LogisticsWorkspaceProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [laneFilter, setLaneFilter] = useState<"All" | LaneSlaStatus>("All");
  const [selectedExceptionId, setSelectedExceptionId] = useState<string | null>(null);

  const [lanes, setLanes] = useState<HubLaneSla[]>([]);
  const [exceptions, setExceptions] = useState<ShipmentException[]>([]);
  const [manifests, setManifests] = useState<ManifestDispatchItem[]>([]);
  const [claims, setClaims] = useState<RtoClaimItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const canResolveExceptions = hasPermission(permissions, "logistics.exceptions.resolve");
  const canDispatchManifest = hasPermission(permissions, "logistics.manifest.dispatch");
  const canManageClaims = hasPermission(permissions, "logistics.claims.manage");

  const brandVars = useMemo(
    () =>
      ({
        "--brand-primary": branding.primaryColor ?? "#4338ca",
        "--brand-secondary": branding.secondaryColor ?? "#0f172a",
        "--brand-accent": branding.accentColor ?? "#ea580c",
      }) as React.CSSProperties,
    [branding.primaryColor, branding.secondaryColor, branding.accentColor],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedExceptionId(null);

    const load = async () => {
      try {
        if (apiClient?.get) {
          await apiClient.get(`/api/workspaces/${companyId}/logistics/overview`, { companyId });
        }
        if (cancelled) return;
        const seeded = createSeedLogisticsData(companyId);
        setLanes(seeded.lanes);
        setExceptions(seeded.exceptions);
        setManifests(seeded.manifests);
        setClaims(seeded.claims);
        setAuditLogs(seeded.auditLogs);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load logistics workspace.");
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

  const filteredLanes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lanes.filter((lane) => {
      if (lane.companyId !== companyId) return false;
      if (laneFilter !== "All" && lane.status !== laneFilter) return false;
      if (!q) return true;
      return (
        lane.laneCode.toLowerCase().includes(q) ||
        lane.originHub.toLowerCase().includes(q) ||
        lane.destinationHub.toLowerCase().includes(q)
      );
    });
  }, [lanes, companyId, laneFilter, searchQuery]);

  const selectedException = useMemo(
    () => exceptions.find((e) => e.id === selectedExceptionId && e.companyId === companyId) ?? null,
    [exceptions, selectedExceptionId, companyId],
  );

  const kpis = useMemo(() => {
    const activeShipments = lanes.reduce((sum, l) => sum + l.activeShipments, 0);
    const avgSla = lanes.length
      ? (lanes.reduce((sum, l) => sum + l.onTimePct, 0) / lanes.length).toFixed(1)
      : "0.0";
    const openExceptions = exceptions.filter((e) => e.status === "Open").length;
    const stagingManifests = manifests.filter((m) => m.status === "Staging").length;
    return { activeShipments, avgSla, openExceptions, stagingManifests };
  }, [lanes, exceptions, manifests]);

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

  async function handleExceptionAction(excId: string, nextStatus: "Re-attempted" | "Escalated") {
    const item = exceptions.find((e) => e.id === excId && e.companyId === companyId);
    if (!item) return;
    if (!canResolveExceptions) {
      appendAudit(`Attempted ${nextStatus} without permission`, item.awb, "Blocked");
      return;
    }
    setExceptions((prev) =>
      prev.map((e) => (e.id === excId && e.companyId === companyId ? { ...e, status: nextStatus } : e)),
    );
    appendAudit(`Marked shipment ${nextStatus}`, item.awb);
    if (apiClient?.post) {
      await apiClient.post(
        `/api/workspaces/${companyId}/logistics/exceptions/${excId}`,
        { status: nextStatus },
        { companyId },
      );
    }
  }

  async function handleManifestAction(manifestRowId: string, nextStatus: "Dispatched" | "Held") {
    const item = manifests.find((m) => m.id === manifestRowId && m.companyId === companyId);
    if (!item) return;
    if (!canDispatchManifest) {
      appendAudit(`Attempted manifest ${nextStatus.toLowerCase()} without permission`, item.manifestId, "Blocked");
      return;
    }
    setManifests((prev) =>
      prev.map((m) => (m.id === manifestRowId && m.companyId === companyId ? { ...m, status: nextStatus } : m)),
    );
    appendAudit(`${nextStatus} linehaul manifest (${item.parcelCount} parcels)`, item.manifestId);
    if (apiClient?.post) {
      await apiClient.post(
        `/api/workspaces/${companyId}/logistics/manifests/${manifestRowId}`,
        { status: nextStatus },
        { companyId },
      );
    }
  }

  async function handleClaimDecision(claimRowId: string, nextStatus: "Approved" | "Contested") {
    const item = claims.find((c) => c.id === claimRowId && c.companyId === companyId);
    if (!item) return;
    if (!canManageClaims) {
      appendAudit(`Attempted claim ${nextStatus.toLowerCase()} without permission`, item.claimId, "Blocked");
      return;
    }
    setClaims((prev) =>
      prev.map((c) => (c.id === claimRowId && c.companyId === companyId ? { ...c, status: nextStatus } : c)),
    );
    appendAudit(`${nextStatus} RTO claim (${formatInr(item.claimAmountInr)})`, item.claimId);
    if (apiClient?.post) {
      await apiClient.post(
        `/api/workspaces/${companyId}/logistics/claims/${claimRowId}`,
        { status: nextStatus },
        { companyId },
      );
    }
  }

  if (loading) {
    return (
      <section
        style={brandVars}
        aria-busy="true"
        aria-label="Loading logistics workspace"
        className="min-h-screen bg-slate-50 p-6 text-slate-900"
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
      <section style={brandVars} className="min-h-screen bg-slate-50 p-6 text-slate-900">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm" role="alert">
          <h2 className="text-lg font-semibold text-red-700">Unable to load {branding.name} workspace</h2>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => {
              setError(null);
              const seeded = createSeedLogisticsData(companyId);
              setLanes(seeded.lanes);
              setExceptions(seeded.exceptions);
              setManifests(seeded.manifests);
              setClaims(seeded.claims);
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
    <div style={brandVars} className="min-h-screen bg-slate-50 text-slate-900">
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
                  {branding.portalTitle ?? `${branding.name} Linehaul & Hub Control`}
                </h1>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                  style={{ backgroundColor: "var(--brand-accent)" }}
                >
                  {domainType}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {branding.tagline ?? "Hub SLA monitor, manifest dispatch & RTO claims"} · Tenant:{" "}
                <span className="font-mono">{companyId}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="logistics-search" className="sr-only">
              Search lanes or hubs
            </label>
            <input
              id="logistics-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lane code or hub…"
              className="h-9 w-60 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* KPI Strip */}
        <section aria-label="Logistics key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Active Network Load</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
              {kpis.activeShipments.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-slate-600">Shipments in transit across lanes</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Hub / Lane On-Time SLA</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums" style={{ color: "var(--brand-primary)" }}>
              {kpis.avgSla}%
            </p>
            <p className="mt-1 text-xs text-slate-600">Target SLA: 95.0%</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Open Exceptions</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums" style={{ color: "var(--brand-accent)" }}>
              {kpis.openExceptions}
            </p>
            <p className="mt-1 text-xs text-slate-600">Requiring hub intervention</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Staging Manifests</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{kpis.stagingManifests}</p>
            <p className="mt-1 text-xs text-slate-600">Ready for linehaul departure</p>
          </article>
        </section>

        {/* Hub / Lane SLA Monitor */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Hub & Lane SLA Monitor</h2>
              <p className="text-xs text-slate-600">Live transit adherence and hub dwell duration</p>
            </div>
            <div className="flex gap-1.5" role="group" aria-label="Filter lane SLA status">
              {(["All", "On Time", "Watch", "Breached"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setLaneFilter(status)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    laneFilter === status
                      ? "text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                  style={laneFilter === status ? { backgroundColor: "var(--brand-primary)" } : undefined}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {filteredLanes.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No lanes match your current filter.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Lane</th>
                    <th className="px-5 py-3 font-medium">Origin → Destination</th>
                    <th className="px-5 py-3 font-medium">Shipments</th>
                    <th className="px-5 py-3 font-medium">On-Time %</th>
                    <th className="px-5 py-3 font-medium">Avg Dwell</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredLanes.map((lane) => (
                    <tr key={lane.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-900">{lane.laneCode}</td>
                      <td className="px-5 py-3 text-xs text-slate-700">
                        {lane.originHub} → {lane.destinationHub}
                      </td>
                      <td className="px-5 py-3 tabular-nums">{lane.activeShipments.toLocaleString("en-IN")}</td>
                      <td className="px-5 py-3 tabular-nums font-medium">{lane.onTimePct}%</td>
                      <td className="px-5 py-3 tabular-nums">{lane.avgDwellHours}h</td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            lane.status === "On Time"
                              ? "bg-emerald-50 text-emerald-700"
                              : lane.status === "Watch"
                                ? "bg-amber-50 text-amber-800"
                                : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {lane.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Shipment Exceptions & Fleet/Manifest Dispatch */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Shipment Exception Queue</h2>
            <p className="mb-4 text-xs text-slate-600">
              {canResolveExceptions ? "Click any AWB to inspect & resolve" : "Read-only (missing logistics.exceptions.resolve)"}
            </p>
            <div className="space-y-3">
              {exceptions.map((exc) => (
                <article
                  key={exc.id}
                  onClick={() => setSelectedExceptionId(exc.id)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 p-4 transition hover:border-slate-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {exc.awb} · {exc.hubCode}
                      </p>
                      <p className="text-sm font-medium text-slate-900">{exc.exceptionType}</p>
                      <p className="text-xs text-slate-600">
                        Lane {exc.laneCode} · Age {exc.ageHours}h · COD{" "}
                        {exc.codAmountInr > 0 ? formatInr(exc.codAmountInr) : "Prepaid"}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        exc.status === "Open"
                          ? "bg-rose-50 text-rose-700"
                          : exc.status === "Re-attempted"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {exc.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Fleet & Manifest Dispatch</h2>
            <p className="mb-4 text-xs text-slate-600">
              {canDispatchManifest ? "Dispatch controls enabled" : "Read-only (missing logistics.manifest.dispatch)"}
            </p>
            <div className="space-y-3">
              {manifests.map((man) => (
                <article key={man.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {man.manifestId} · {man.vehicleNumber}
                      </p>
                      <p className="text-sm font-medium text-slate-900">{man.route}</p>
                      <p className="text-xs text-slate-600">
                        Load {man.loadPct}% · {man.parcelCount.toLocaleString("en-IN")} parcels · Cutoff {man.cutoffTime}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        man.status === "Dispatched"
                          ? "bg-emerald-50 text-emerald-700"
                          : man.status === "Held"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {man.status}
                    </span>
                  </div>
                  {man.status === "Staging" ? (
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={!canDispatchManifest}
                        onClick={() => void handleManifestAction(man.id, "Dispatched")}
                        className="rounded-md px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                        style={{ backgroundColor: "var(--brand-primary)" }}
                      >
                        Dispatch Manifest
                      </button>
                      <button
                        type="button"
                        disabled={!canDispatchManifest}
                        onClick={() => void handleManifestAction(man.id, "Held")}
                        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Hold
                      </button>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* RTO / Claims Tracker & Audit Log */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">RTO & Claims Tracker</h2>
            <p className="mb-4 text-xs text-slate-600">
              {canManageClaims ? "Claim adjudication enabled" : "Read-only (missing logistics.claims.manage)"}
            </p>
            <div className="space-y-3">
              {claims.map((clm) => (
                <article key={clm.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {clm.claimId} · {clm.awb}
                      </p>
                      <p className="text-sm font-medium text-slate-900">{clm.reason}</p>
                      <p className="text-xs text-slate-600">Hub {clm.hubCode}</p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums text-slate-900">{formatInr(clm.claimAmountInr)}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700">Status: {clm.status}</span>
                    {clm.status === "Under Review" ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={!canManageClaims}
                          onClick={() => void handleClaimDecision(clm.id, "Approved")}
                          className="rounded-md px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                          style={{ backgroundColor: "var(--brand-accent)" }}
                        >
                          Approve Claim
                        </button>
                        <button
                          type="button"
                          disabled={!canManageClaims}
                          onClick={() => void handleClaimDecision(clm.id, "Contested")}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          Contest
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

      {/* Exception Detail Drawer */}
      {selectedException ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/30"
          role="dialog"
          aria-modal="true"
          aria-label={`Exception details for ${selectedException.awb}`}
        >
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-slate-500">{selectedException.awb}</p>
                <h3 className="text-lg font-semibold text-slate-900">{selectedException.exceptionType}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExceptionId(null)}
                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Hub</dt>
                <dd className="font-mono">{selectedException.hubCode}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Lane</dt>
                <dd className="font-mono">{selectedException.laneCode}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Age</dt>
                <dd className="tabular-nums">{selectedException.ageHours} hours</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Payment</dt>
                <dd className="tabular-nums">
                  {selectedException.codAmountInr > 0 ? `COD ${formatInr(selectedException.codAmountInr)}` : "Prepaid"}
                </dd>
              </div>
            </dl>
            {selectedException.status === "Open" ? (
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  disabled={!canResolveExceptions}
                  onClick={() => void handleExceptionAction(selectedException.id, "Re-attempted")}
                  className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                  style={{ backgroundColor: "var(--brand-primary)" }}
                >
                  Schedule Re-attempt
                </button>
                <button
                  type="button"
                  disabled={!canResolveExceptions}
                  onClick={() => void handleExceptionAction(selectedException.id, "Escalated")}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Escalate
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default LogisticsWorkspace;
