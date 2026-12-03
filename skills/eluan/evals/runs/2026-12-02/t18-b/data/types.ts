export type CustomerStatus = "active" | "trial" | "past_due";

export type Plan = "Starter" | "Team" | "Business";

export type Customer = {
  id: string;
  name: string;
  email: string;
  plan: Plan;
  seats: number;
  /** Monthly recurring revenue in whole dollars. 0 while the account is on trial. */
  mrr: number;
  status: CustomerStatus;
  /** ISO 8601 timestamp. */
  joinedAt: string;
};

export type PeriodDays = 30 | 90 | 365;

export type OverviewData = {
  /** ISO 8601 timestamp of the last data refresh. */
  refreshedAt: string;
  /** Every account in the workspace, whatever the period. 0 means there is nothing to report yet. */
  totalCustomers: number;
  figures: {
    revenue: number;
    revenuePrevious: number;
    newCustomers: number;
    newCustomersPrevious: number;
    newRecurringRevenue: number;
    newPayingAccounts: number;
    billedAccounts: number;
  };
  /** Accounts that joined in the period, newest first. */
  newCustomers: Customer[];
};

export type CurrencyCode = "AUD" | "CAD" | "EUR" | "GBP" | "JPY" | "USD";

export type WorkspaceSettings = {
  name: string;
  billingEmail: string;
  currency: CurrencyCode;
};

export type NotificationKey = "paymentFailed" | "invoicePaid" | "newCustomer" | "weeklySummary";

export type NotificationSettings = Record<NotificationKey, boolean>;

export type Settings = {
  workspace: WorkspaceSettings;
  notifications: NotificationSettings;
};
