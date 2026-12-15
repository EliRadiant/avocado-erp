//const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3001";
const apiUrl = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:3001" : "");
let csrfToken = "";

export type RoleId = "admin" | "production_manager" | "finance" | "operations_manager";
export type Permission =
  | "dashboard:read" | "farmers:read" | "farmers:write" | "intakes:read" | "intakes:write"
  | "inventory:read" | "production:read" | "production:write" | "quality:read" | "quality:write"
  | "customers:read" | "customers:write" | "orders:read" | "orders:write" | "users:manage";

export interface AuthSession {
  user: { id: string; email: string; fullName: string; roles: RoleId[]; mustChangePassword: boolean };
  permissions: Permission[];
  csrfToken: string;
}

export interface PasswordResetRequest {
  id: string;
  email: string;
  roleId: RoleId;
  requestedAt: string;
}

export interface AppUser {
  id: string;
  email: string;
  fullName: string;
  active: boolean;
  roles: RoleId[];
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export interface Farmer {
  id: string;
  farmerCode: string;
  fullName: string;
  phone: string | null;
  village: string | null;
  createdAt: string;
}

export interface Intake {
  id: string;
  intakeCode: string;
  receivedAt: string;
  variety: string;
  grossWeightKg: string;
  tareWeightKg: string;
  netWeightKg: string;
  rejectedWeightKg: string;
  acceptedWeightKg: string;
  dryMatterPercent: string | null;
  pricePerKg: string;
  totalAmount: string;
  farmerId: string;
  farmerName: string;
  batchCode: string | null;
}

export interface DashboardSummary {
  farmerCount: number;
  intakesLast7Days: number;
  acceptedFruitKgLast7Days: string;
  productionRunsLast7Days: number;
  oilProducedLitresLast7Days: string;
  availableOilLitres: string;
  openOrders: number;
  quarantinedBatches: number;
  pendingInspections: number;
  weeklyTrend: Array<{
    date: string;
    acceptedFruitKg: number;
    oilProducedLitres: number;
  }>;
  recentBatches: Array<{
    batchCode: string;
    itemName: string;
    quantity: number;
    unit: string;
    location: string;
    stockStatus: "available" | "quarantined";
  }>;
  recentActivity: Array<{
    id: string;
    type: "intake" | "production" | "quality" | "order";
    code: string;
    title: string;
    detail: string;
    occurredAt: string;
  }>;
}

export interface FactoryReportMetrics {
  intakes: {
    deliveries: number;
    acceptedKg: string;
    rejectedKg: string;
    purchaseValueRwf: string;
  } | null;
  production: {
    completedRuns: number;
    fruitProcessedKg: string;
    oilProducedLitres: string;
  } | null;
  quality: {
    inspections: number;
    passed: number;
    failed: number;
    pending: number;
  } | null;
  orders: {
    orders: number;
    openOrders: number;
    openOrderValueRwf: string;
  } | null;
}

export interface FactoryReportDay extends FactoryReportMetrics {
  date: string;
}

export interface FactoryReport {
  from: string;
  to: string;
  totals: FactoryReportMetrics;
  daily: FactoryReportDay[];
}

export interface InventoryBatch {
  id: string;
  batchCode: string;
  itemName: string;
  quantity: string;
  unit: string;
  location: string;
  stockStatus: "available" | "quarantined";
}

export interface ProductionRun {
  id: string;
  batchCode: string;
  status: string;
  startedAt: string;
  completedAt: string;
  notes: string | null;
  inputBatchCode: string;
  inputQuantityKg: string;
  outputs: Array<{ batchCode: string; itemName: string; quantity: string; unit: string }>;
}

export interface QualityInspection {
  id: string;
  inspectedAt: string;
  inspectorName: string;
  status: "pending" | "passed" | "failed";
  measurements: Record<string, string | number>;
  notes: string | null;
  inventoryBatchId: string;
  batchCode: string;
  itemName: string;
}

export interface Customer {
  id: string;
  customerName: string;
  phone: string | null;
  email: string | null;
  createdAt: string;
}

export interface SalesOrder {
  id: string;
  orderCode: string;
  status: string;
  orderDate: string;
  notes: string | null;
  customerId: string;
  customerName: string;
  totalAmount: string;
  items: Array<{ itemName: string; quantity: string; unitPrice: string }>;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(csrfToken && init?.method && init.method !== "GET" ? { "X-CSRF-Token": csrfToken } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null) as {
      error?: string;
      details?: Array<{ message: string }>;
    } | null;
    const details = body?.details?.map((issue) => issue.message).join(" ");
    throw new ApiError(
      [body?.error, details].filter(Boolean).join(": ") || `Request failed (${response.status})`,
      response.status,
    );
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  session: async () => {
    const session = await request<AuthSession>("/api/auth/session");
    csrfToken = session.csrfToken;
    return session;
  },
  login: async (email: string, password: string) => {
    const session = await request<AuthSession>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    csrfToken = session.csrfToken;
    return session;
  },
  requestPasswordReset: (input: { email: string; roleId: RoleId }) =>
    request<{ message: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  changePassword: (newPassword: string) =>
    request<void>("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ newPassword }),
    }),
  logout: async () => {
    await request<void>("/api/auth/logout", { method: "POST" });
    csrfToken = "";
  },
  users: () => request<AppUser[]>("/api/users"),
  createUser: (input: { email: string; fullName: string; password: string; roles: RoleId[] }) =>
    request<AppUser>("/api/users", { method: "POST", body: JSON.stringify(input) }),
  updateUser: (id: string, input: { active: boolean; roles: RoleId[] }) =>
    request<AppUser>(`/api/users/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  passwordResetRequests: () => request<PasswordResetRequest[]>("/api/password-reset-requests"),
  resolvePasswordReset: (id: string, input: { action: "dismiss" } | { action: "reset"; temporaryPassword: string }) =>
    request<void>(`/api/password-reset-requests/${id}/resolve`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  farmers: () => request<Farmer[]>("/api/farmers"),
  createFarmer: (input: { fullName: string; phone: string; village: string }) =>
    request<Farmer>("/api/farmers", { method: "POST", body: JSON.stringify(input) }),
  intakes: () => request<Intake[]>("/api/intakes"),
  createIntake: (input: {
    farmerId: string;
    variety: string;
    grossWeightKg: number;
    tareWeightKg: number;
    rejectedWeightKg: number;
    dryMatterPercent: number | null;
    pricePerKg: number;
  }) => request<Intake>("/api/intakes", { method: "POST", body: JSON.stringify(input) }),
  inventoryBatches: () => request<InventoryBatch[]>("/api/inventory-batches"),
  productionRuns: () => request<ProductionRun[]>("/api/production"),
  createProductionRun: (input: {
    inputBatchId: string;
    inputQuantityKg: number;
    oilQuantityLitres: number;
    pomaceQuantityKg: number;
    notes: string;
  }) => request<ProductionRun>("/api/production", { method: "POST", body: JSON.stringify(input) }),
  qualityInspections: () => request<QualityInspection[]>("/api/quality-inspections"),
  createQualityInspection: (input: {
    inventoryBatchId: string;
    inspectorName: string;
    status: QualityInspection["status"];
    measurements: Record<string, string | number>;
    notes: string;
  }) => request<QualityInspection>("/api/quality-inspections", { method: "POST", body: JSON.stringify(input) }),
  customers: () => request<Customer[]>("/api/customers"),
  createCustomer: (input: { customerName: string; phone: string; email: string }) =>
    request<Customer>("/api/customers", { method: "POST", body: JSON.stringify(input) }),
  orders: () => request<SalesOrder[]>("/api/orders"),
  createOrder: (input: {
    customerId: string;
    itemName: string;
    quantity: number;
    unitPrice: number;
    notes: string;
  }) => request<SalesOrder>("/api/orders", { method: "POST", body: JSON.stringify(input) }),
  dashboard: () => request<DashboardSummary>("/api/dashboard"),
  reports: (from: string, to: string) => {
    const params = new URLSearchParams({ from, to });
    return request<FactoryReport>(`/api/reports?${params.toString()}`);
  },
};
