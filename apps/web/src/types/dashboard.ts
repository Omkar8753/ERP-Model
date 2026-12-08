export interface CompanySummary {
  id: string;
  name: string;
  branches: number;
  roleAssignments: number;
}

export interface DashboardSummary {
  companyCount: number;
  branches: number;
  roleAssignments: number;
  companies: CompanySummary[];
}

export interface AppShellContext {
  selectedCompany: string;
  summary: DashboardSummary | null;
  summaryLoading: boolean;
  summaryError: string;
}
