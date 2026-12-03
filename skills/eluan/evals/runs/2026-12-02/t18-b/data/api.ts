// The one place screens get data from. Every function is async and returns
// sample data for now; swap the bodies for real requests and the screens keep
// working, including their loading and error states.
import { sampleCustomers, sampleRefreshedAt, sampleSettings } from "./sample";
import type {
  Customer,
  NotificationKey,
  OverviewData,
  PeriodDays,
  Settings,
  WorkspaceSettings,
} from "./types";

const DAY_MS = 86_400_000;

// Long enough to see the skeletons while there is no backend. Remove with the sample data.
const SAMPLE_LATENCY_MS = 350;

function respond<T>(value: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), SAMPLE_LATENCY_MS);
  });
}

let settings: Settings = sampleSettings;

function ageInDays(customer: Customer, now: number) {
  return (now - new Date(customer.joinedAt).getTime()) / DAY_MS;
}

/** Revenue billed to one account in the window that runs from `fromDaysAgo` to `toDaysAgo`. */
function billed(customer: Customer, fromDaysAgo: number, toDaysAgo: number, now: number) {
  if (customer.status === "trial") return 0;
  const billedDays = Math.max(0, Math.min(ageInDays(customer, now), fromDaysAgo) - toDaysAgo);
  return (customer.mrr * billedDays) / 30;
}

export function fetchOverview(days: PeriodDays): Promise<OverviewData> {
  const now = Date.now();
  const joinedInPeriod = sampleCustomers
    .filter((customer) => ageInDays(customer, now) < days)
    .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));
  const joinedInPreviousPeriod = sampleCustomers.filter((customer) => {
    const age = ageInDays(customer, now);
    return age >= days && age < days * 2;
  });
  const newPaying = joinedInPeriod.filter((customer) => customer.status !== "trial");
  const billedInPeriod = sampleCustomers.map((customer) => billed(customer, days, 0, now));
  const billedInPreviousPeriod = sampleCustomers.map((customer) => billed(customer, days * 2, days, now));
  const sum = (values: number[]) => Math.round(values.reduce((total, value) => total + value, 0));

  return respond({
    refreshedAt: sampleRefreshedAt,
    totalCustomers: sampleCustomers.length,
    figures: {
      revenue: sum(billedInPeriod),
      revenuePrevious: sum(billedInPreviousPeriod),
      newCustomers: joinedInPeriod.length,
      newCustomersPrevious: joinedInPreviousPeriod.length,
      newRecurringRevenue: sum(newPaying.map((customer) => customer.mrr)),
      newPayingAccounts: newPaying.length,
      billedAccounts: billedInPeriod.filter((amount) => amount > 0).length,
    },
    newCustomers: joinedInPeriod,
  });
}

export function fetchCustomers(): Promise<Customer[]> {
  return respond([...sampleCustomers].sort((a, b) => a.name.localeCompare(b.name)));
}

export function fetchSettings(): Promise<Settings> {
  return respond(settings);
}

export function saveWorkspace(workspace: WorkspaceSettings): Promise<void> {
  settings = { ...settings, workspace };
  return respond(undefined);
}

export function saveNotification(key: NotificationKey, enabled: boolean): Promise<void> {
  settings = { ...settings, notifications: { ...settings.notifications, [key]: enabled } };
  return respond(undefined);
}
