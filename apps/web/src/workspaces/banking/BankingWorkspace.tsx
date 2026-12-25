import React, { useEffect, useMemo, useState } from "react";
import type { DomainWorkspaceProps } from "@erp/types";

export type BankingWorkspaceProps = DomainWorkspaceProps<"BANKING">;

type ReconStatus = "Matched" | "Variance" | "Pending";
type TxReviewStatus = "Pending" | "Approved" | "Rejected";
type KycSeverity = "High" | "Medium" | "Low";
type KycStatus = "Open" | "Escalated" | "Cleared";
type BranchStatus = "Optimal" | "Elevated Load" | "Audit Hold";

interface LedgerReconciliationItem {
  id: string;
  companyId: string;
  accountCode: string;
  accountName: string;
  glBalanceInr: number;
  statementBalanceInr: number;
  varianceInr: number;
  status: ReconStatus;
  lastSyncedAt: string;
  owner: string;
}

interface MakerCheckerTx {
  id: string;
  companyId: string;
  reference: string;
  counterparty: string;
  channel: "RTGS" | "NEFT" | "IMPS" | "SWIFT";
  amountInr: number;
  makerName: string;
  submittedAt: string;
  riskNote: string;
  status: TxReviewStatus;
}

interface KycAmlException {
  id: string;
  companyId: string;
  caseId: string;
  customerName: string;
  ruleTriggered: string;
  severity: KycSeverity;
  branchCode: string;
  flaggedAt: string;
  status: KycStatus;
}

interface BranchOpsItem {
  id: string;
  companyId: string;
  branchCode: string;
  branchName: string;
  region: string;
  cashChestUtilizationPct: number;
  tellerQueueCount: number;
  slaCompliancePct: number;
  status: BranchStatus;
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

function createSeedBankingData(companyId: string) {
  const reconciliations: LedgerReconciliationItem[] = [
    {
      id: `${companyId}-rec-1`,
      companyId,
      accountCode: "GL-1042-NOSTRO",
      accountName: "Treasury Nostro Clearing",
      glBalanceInr: 482500000,
      statementBalanceInr: 482500000,
      varianceInr: 0,
      status: "Matched",
      lastSyncedAt: "10:42 IST",
      owner: "A. Deshmukh",
    },
    {
      id: `${companyId}-rec-2`,
      companyId,
      accountCode: "GL-2088-UPI",
      accountName: "UPI Settlement Pool",
      glBalanceInr: 129450000,
      statementBalanceInr: 129125000,
      varianceInr: 325000,
      status: "Variance",
      lastSyncedAt: "10:38 IST",
      owner: "R. Nair",
    },
    {
      id: `${companyId}-rec-3`,
      companyId,
      accountCode: "GL-3104-CHQ",
      accountName: "CTS Clearing Suspense",
      glBalanceInr: 64800000,
      statementBalanceInr: 64800000,
      varianceInr: 0,
      status: "Pending",
      lastSyncedAt: "10:15 IST",
      owner: "S. Kulkarni",
    },
    {
      id: `${companyId}-rec-4`,
      companyId,
      accountCode: "GL-4019-ESC",
      accountName: "Corporate Escrow Control",
      glBalanceInr: 215000000,
      statementBalanceInr: 215000000,
      varianceInr: 0,
      status: "Matched",
      lastSyncedAt: "10:40 IST",
      owner: "M. Iyer",
    },
  ];

  const transactions: MakerCheckerTx[] = [
    {
      id: `${companyId}-tx-1`,
      companyId,
      reference: "TXN-MC-90814",
      counterparty: "Bharat Grid Infrastructure Ltd",
      channel: "RTGS",
      amountInr: 42500000,
      makerName: "V. Mehta",
      submittedAt: "10:29 IST",
      riskNote: "Above ₹2 Cr dual-signoff threshold",
      status: "Pending",
    },
    {
      id: `${companyId}-tx-2`,
      companyId,
      reference: "TXN-MC-90819",
      counterparty: "Western Ports Logistics Pvt Ltd",
      channel: "NEFT",
      amountInr: 1850000,
      makerName: "K. Sharma",
      submittedAt: "10:34 IST",
      riskNote: "First-time beneficiary cooling period",
      status: "Pending",
    },
    {
      id: `${companyId}-tx-3`,
      companyId,
      reference: "TXN-MC-90792",
      counterparty: "Apex Pharma Exports",
      channel: "SWIFT",
      amountInr: 12400000,
      makerName: "N. Joshi",
      submittedAt: "09:58 IST",
      riskNote: "Cross-border trade remittance verified",
      status: "Approved",
    },
  ];

  const kycExceptions: KycAmlException[] = [
    {
      id: `${companyId}-kyc-1`,
      companyId,
      caseId: "AML-4412",
      customerName: "Horizon Mercantile LLP",
      ruleTriggered: "Rapid high-value split deposits (< 2h)",
      severity: "High",
      branchCode: "MUM-BKC-01",
      flaggedAt: "10:12 IST",
      status: "Open",
    },
    {
      id: `${companyId}-kyc-2`,
      companyId,
      caseId: "KYC-4418",
      customerName: "Prakash Agro Traders",
      ruleTriggered: "Expired beneficial-owner attestation",
      severity: "Medium",
      branchCode: "PUN-KOT-04",
      flaggedAt: "09:44 IST",
      status: "Open",
    },
    {
      id: `${companyId}-kyc-3`,
      companyId,
      caseId: "AML-4399",
      customerName: "Zenith Textiles Co.",
      ruleTriggered: "Sanctions fuzzy name match (score 0.81)",
      severity: "Low",
      branchCode: "SUR-RIN-02",
      flaggedAt: "09:10 IST",
      status: "Cleared",
    },
  ];

  const branches: BranchOpsItem[] = [
    {
      id: `${companyId}-br-1`,
      companyId,
      branchCode: "MUM-BKC-01",
      branchName: "BKC Flagship Corporate",
      region: "West",
      cashChestUtilizationPct: 68,
      tellerQueueCount: 7,
      slaCompliancePct: 98.4,
      status: "Optimal",
    },
    {
      id: `${companyId}-br-2`,
      companyId,
      branchCode: "DEL-CP-03",
      branchName: "Connaught Place Main",
      region: "North",
      cashChestUtilizationPct: 86,
      tellerQueueCount: 19,
      slaCompliancePct: 91.2,
      status: "Elevated Load",
    },
    {
      id: `${companyId}-br-3`,
      companyId,
      branchCode: "BLR-IND-02",
      branchName: "Indiranagar Wealth Hub",
      region: "South",
      cashChestUtilizationPct: 54,
      tellerQueueCount: 4,
      slaCompliancePct: 99.1,
      status: "Optimal",
    },
    {
      id: `${companyId}-br-4`,
      companyId,
      branchCode: "PUN-KOT-04",
      branchName: "Kothrud Retail Branch",
      region: "West",
      cashChestUtilizationPct: 91,
      tellerQueueCount: 12,
      slaCompliancePct: 88.5,
      status: "Audit Hold",
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: `${companyId}-aud-1`,
      companyId,
      timestamp: "10:40 IST",
      actor: "Checker-02 (M. Iyer)",
      action: "Verified GL-4019-ESC balance",
      target: "GL-4019-ESC",
      outcome: "Success",
    },
    {
      id: `${companyId}-aud-2`,
      companyId,
      timestamp: "10:18 IST",
      actor: "Compliance-01 (S. Rao)",
      action: "Cleared sanctions false positive",
      target: "AML-4399",
      outcome: "Success",
    },
  ];

  return { reconciliations, transactions, kycExceptions, branches, auditLogs };
}

export function BankingWorkspace({
  companyId,
  domainType,
  branding,
  permissions,
  apiClient,
}: BankingWorkspaceProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [reconFilter, setReconFilter] = useState<"All" | ReconStatus>("All");
  const [kycFilter, setKycFilter] = useState<"All" | KycSeverity>("All");
  const [selectedReconId, setSelectedReconId] = useState<string | null>(null);

  const [reconciliations, setReconciliations] = useState<LedgerReconciliationItem[]>([]);
  const [transactions, setTransactions] = useState<MakerCheckerTx[]>([]);
  const [kycExceptions, setKycExceptions] = useState<KycAmlException[]>([]);
  const [branches, setBranches] = useState<BranchOpsItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const canApproveTx = hasPermission(permissions, "banking.tx.approve");
  const canResolveKyc = hasPermission(permissions, "banking.kyc.resolve");
  const canReconcile = hasPermission(permissions, "banking.recon.reconcile");

  const brandVars = useMemo(
    () =>
      ({
        "--brand-primary": branding.primaryColor ?? "#1d4ed8",
        "--brand-secondary": branding.secondaryColor ?? "#0f172a",
        "--brand-accent": branding.accentColor ?? "#0284c7",
      }) as React.CSSProperties,
    [branding.primaryColor, branding.secondaryColor, branding.accentColor],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedReconId(null);

    const load = async () => {
      try {
        if (apiClient?.get) {
          await apiClient.get(`/api/workspaces/${companyId}/banking/overview`, { companyId });
        }
        if (cancelled) return;
        const seeded = createSeedBankingData(companyId);
        setReconciliations(seeded.reconciliations);
        setTransactions(seeded.transactions);
        setKycExceptions(seeded.kycExceptions);
        setBranches(seeded.branches);
        setAuditLogs(seeded.auditLogs);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load banking workspace.");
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

  const filteredReconciliations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reconciliations.filter((item) => {
      if (item.companyId !== companyId) return false;
      if (reconFilter !== "All" && item.status !== reconFilter) return false;
      if (!q) return true;
      return (
        item.accountCode.toLowerCase().includes(q) ||
        item.accountName.toLowerCase().includes(q) ||
        item.owner.toLowerCase().includes(q)
      );
    });
  }, [reconciliations, companyId, reconFilter, searchQuery]);

  const filteredKyc = useMemo(() => {
    return kycExceptions.filter((item) => {
      if (item.companyId !== companyId) return false;
      if (kycFilter !== "All" && item.severity !== kycFilter) return false;
      return true;
    });
  }, [kycExceptions, companyId, kycFilter]);

  const selectedRecon = useMemo(
    () => reconciliations.find((r) => r.id === selectedReconId && r.companyId === companyId) ?? null,
    [reconciliations, selectedReconId, companyId],
  );

  const kpis = useMemo(() => {
    const totalGl = reconciliations.reduce((acc, r) => acc + r.glBalanceInr, 0);
    const matchedCount = reconciliations.filter((r) => r.status === "Matched").length;
    const matchRate = reconciliations.length
      ? ((matchedCount / reconciliations.length) * 100).toFixed(1)
      : "0.0";
    const pendingTx = transactions.filter((t) => t.status === "Pending").length;
    const openKyc = kycExceptions.filter((k) => k.status === "Open").length;
    return { totalGl, matchRate, pendingTx, openKyc };
  }, [reconciliations, transactions, kycExceptions]);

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

  async function handleTxDecision(txId: string, decision: "Approved" | "Rejected") {
    const targetTx = transactions.find((t) => t.id === txId && t.companyId === companyId);
    if (!targetTx) return;
    if (!canApproveTx) {
      appendAudit(`Attempted ${decision.toLowerCase()} without permission`, targetTx.reference, "Blocked");
      return;
    }
    setTransactions((prev) =>
      prev.map((t) => (t.id === txId && t.companyId === companyId ? { ...t, status: decision } : t)),
    );
    appendAudit(`${decision} maker-checker transfer (${formatInr(targetTx.amountInr)})`, targetTx.reference);
    if (apiClient?.post) {
      await apiClient.post(
        `/api/workspaces/${companyId}/banking/transactions/${txId}/decision`,
        { decision },
        { companyId },
      );
    }
  }

  async function handleKycAction(caseRowId: string, nextStatus: "Escalated" | "Cleared") {
    const targetCase = kycExceptions.find((k) => k.id === caseRowId && k.companyId === companyId);
    if (!targetCase) return;
    if (!canResolveKyc) {
      appendAudit(`Attempted KYC ${nextStatus.toLowerCase()} without permission`, targetCase.caseId, "Blocked");
      return;
    }
    setKycExceptions((prev) =>
      prev.map((k) => (k.id === caseRowId && k.companyId === companyId ? { ...k, status: nextStatus } : k)),
    );
    appendAudit(`${nextStatus} KYC/AML exception`, targetCase.caseId);
    if (apiClient?.post) {
      await apiClient.post(
        `/api/workspaces/${companyId}/banking/kyc/${caseRowId}`,
        { status: nextStatus },
        { companyId },
      );
    }
  }

  async function handleMarkReconciled(reconId: string) {
    const item = reconciliations.find((r) => r.id === reconId && r.companyId === companyId);
    if (!item || !canReconcile) return;
    setReconciliations((prev) =>
      prev.map((r) =>
        r.id === reconId && r.companyId === companyId
          ? { ...r, status: "Matched", varianceInr: 0, statementBalanceInr: r.glBalanceInr }
          : r,
      ),
    );
    appendAudit("Marked ledger account reconciled", item.accountCode);
    if (apiClient?.post) {
      await apiClient.post(`/api/workspaces/${companyId}/banking/reconciliations/${reconId}/match`, {}, { companyId });
    }
  }

  if (loading) {
    return (
      <section
        style={brandVars}
        aria-busy="true"
        aria-label="Loading banking workspace"
        className="min-h-screen bg-slate-50 p-6 text-slate-900"
      >
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-16 animate-pulse rounded-xl bg-white shadow-sm ring-1 ring-slate-200" />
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
              setLoading(true);
              const seeded = createSeedBankingData(companyId);
              setReconciliations(seeded.reconciliations);
              setTransactions(seeded.transactions);
              setKycExceptions(seeded.kycExceptions);
              setBranches(seeded.branches);
              setAuditLogs(seeded.auditLogs);
              setLoading(false);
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
                  {branding.portalTitle ?? `${branding.name} Treasury & Ops`}
                </h1>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
                  style={{ backgroundColor: "var(--brand-accent)" }}
                >
                  {domainType}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {branding.tagline ?? "Ledger reconciliation, maker-checker controls & compliance"} · Tenant:{" "}
                <span className="font-mono">{companyId}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="banking-search" className="sr-only">
              Search accounts
            </label>
            <input
              id="banking-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search GL code, account, owner…"
              className="h-9 w-64 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* KPI Strip */}
        <section aria-label="Banking key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total GL Position</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{formatInr(kpis.totalGl)}</p>
            <p className="mt-1 text-xs text-slate-600">Across {reconciliations.length} core control ledgers</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Ledger Recon Rate</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums" style={{ color: "var(--brand-primary)" }}>
              {kpis.matchRate}%
            </p>
            <p className="mt-1 text-xs text-slate-600">Automated intraday GL sync</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Maker-Checker Queue</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-amber-700">{kpis.pendingTx}</p>
            <p className="mt-1 text-xs text-slate-600">Awaiting checker sign-off</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Open KYC / AML Alerts</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-rose-700">{kpis.openKyc}</p>
            <p className="mt-1 text-xs text-slate-600">Compliance review SLA: 4h</p>
          </article>
        </section>

        {/* Account & Ledger Reconciliation */}
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Account & Ledger Reconciliation</h2>
              <p className="text-xs text-slate-600">Click any row to inspect variance details</p>
            </div>
            <div className="flex gap-1.5" role="group" aria-label="Filter reconciliation status">
              {(["All", "Matched", "Variance", "Pending"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setReconFilter(status)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    reconFilter === status
                      ? "text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                  style={reconFilter === status ? { backgroundColor: "var(--brand-primary)" } : undefined}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {filteredReconciliations.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No ledger accounts match your current filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Account</th>
                    <th className="px-5 py-3 font-medium">GL Balance</th>
                    <th className="px-5 py-3 font-medium">Statement</th>
                    <th className="px-5 py-3 font-medium">Variance</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Owner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredReconciliations.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedReconId(row.id)}
                      className="cursor-pointer hover:bg-slate-50"
                    >
                      <td className="px-5 py-3">
                        <p className="font-mono text-xs font-semibold text-slate-900">{row.accountCode}</p>
                        <p className="text-xs text-slate-600">{row.accountName}</p>
                      </td>
                      <td className="px-5 py-3 tabular-nums">{formatInr(row.glBalanceInr)}</td>
                      <td className="px-5 py-3 tabular-nums">{formatInr(row.statementBalanceInr)}</td>
                      <td className="px-5 py-3 tabular-nums font-medium">
                        {row.varianceInr === 0 ? "₹0" : formatInr(row.varianceInr)}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            row.status === "Matched"
                              ? "bg-emerald-50 text-emerald-700"
                              : row.status === "Variance"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600">
                        {row.owner} · {row.lastSyncedAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Maker-Checker & KYC/AML */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Maker-Checker Transaction Queue</h2>
                <p className="text-xs text-slate-600">
                  {canApproveTx ? "You have checker approval rights" : "Read-only (missing banking.tx.approve)"}
                </p>
              </div>
            </div>
            <div className="space-y-3">
              {transactions.map((tx) => (
                <article key={tx.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {tx.reference} · {tx.channel}
                      </p>
                      <p className="text-sm font-medium text-slate-900">{tx.counterparty}</p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Maker: {tx.makerName} ({tx.submittedAt}) · {tx.riskNote}
                      </p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums text-slate-900">{formatInr(tx.amountInr)}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        tx.status === "Approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : tx.status === "Rejected"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {tx.status}
                    </span>
                    {tx.status === "Pending" ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={!canApproveTx}
                          onClick={() => void handleTxDecision(tx.id, "Approved")}
                          className="rounded-md px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                          style={{ backgroundColor: "var(--brand-primary)" }}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={!canApproveTx}
                          onClick={() => void handleTxDecision(tx.id, "Rejected")}
                          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          Reject
                        </button>
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">KYC / AML Exceptions</h2>
                <p className="text-xs text-slate-600">
                  {canResolveKyc ? "Compliance actions enabled" : "Read-only (missing banking.kyc.resolve)"}
                </p>
              </div>
              <div className="flex gap-1">
                {(["All", "High", "Medium", "Low"] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setKycFilter(sev)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      kycFilter === sev ? "text-white" : "border border-slate-200 text-slate-700"
                    }`}
                    style={kycFilter === sev ? { backgroundColor: "var(--brand-secondary)" } : undefined}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            {filteredKyc.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No KYC/AML exceptions for this severity.</p>
            ) : (
              <div className="space-y-3">
                {filteredKyc.map((item) => (
                  <article key={item.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          {item.caseId} · {item.branchCode}
                        </p>
                        <p className="text-sm font-medium text-slate-900">{item.customerName}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{item.ruleTriggered}</p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          item.severity === "High"
                            ? "bg-rose-50 text-rose-700"
                            : item.severity === "Medium"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {item.severity}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-700">Status: {item.status}</span>
                      {item.status === "Open" ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={!canResolveKyc}
                            onClick={() => void handleKycAction(item.id, "Cleared")}
                            className="rounded-md px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                            style={{ backgroundColor: "var(--brand-accent)" }}
                          >
                            Clear
                          </button>
                          <button
                            type="button"
                            disabled={!canResolveKyc}
                            onClick={() => void handleKycAction(item.id, "Escalated")}
                            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Escalate
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Branch Operations & Audit Log Preview */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Branch Operations</h2>
            <p className="mb-4 text-xs text-slate-600">Cash chest utilization, teller queue, and SLA</p>
            <div className="space-y-3">
              {branches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {branch.branchName} <span className="font-mono text-xs text-slate-500">({branch.branchCode})</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      {branch.region} · Cash Chest {branch.cashChestUtilizationPct}% · Queue {branch.tellerQueueCount}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold tabular-nums text-slate-900">{branch.slaCompliancePct}% SLA</p>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        branch.status === "Optimal"
                          ? "bg-emerald-50 text-emerald-700"
                          : branch.status === "Elevated Load"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {branch.status}
                    </span>
                  </div>
                </div>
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

      {/* Reconciliation Detail Drawer */}
      {selectedRecon ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/30"
          role="dialog"
          aria-modal="true"
          aria-label={`Reconciliation details for ${selectedRecon.accountCode}`}
        >
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-slate-500">{selectedRecon.accountCode}</p>
                <h3 className="text-lg font-semibold text-slate-900">{selectedRecon.accountName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReconId(null)}
                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">GL Balance</dt>
                <dd className="font-medium tabular-nums">{formatInr(selectedRecon.glBalanceInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Statement Balance</dt>
                <dd className="font-medium tabular-nums">{formatInr(selectedRecon.statementBalanceInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Variance</dt>
                <dd className="font-semibold tabular-nums text-rose-700">{formatInr(selectedRecon.varianceInr)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Owner</dt>
                <dd>{selectedRecon.owner}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Last Synced</dt>
                <dd>{selectedRecon.lastSyncedAt}</dd>
              </div>
            </dl>
            {selectedRecon.status !== "Matched" ? (
              <button
                type="button"
                disabled={!canReconcile}
                onClick={() => void handleMarkReconciled(selectedRecon.id)}
                className="mt-6 w-full rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                style={{ backgroundColor: "var(--brand-primary)" }}
              >
                {canReconcile ? "Mark Account Reconciled" : "Missing banking.recon.reconcile permission"}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default BankingWorkspace;
