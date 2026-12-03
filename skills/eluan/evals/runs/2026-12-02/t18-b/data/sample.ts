// Made-up sample data. Dates are relative to the moment the app loads, so the
// overview periods always have something in them.
import type { Customer, CustomerStatus, Plan, Settings } from "./types";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const loadedAt = Date.now();

const seatPrice: Record<Plan, number> = { Starter: 19, Team: 60, Business: 80 };

function customer(
  id: string,
  name: string,
  email: string,
  plan: Plan,
  seats: number,
  status: CustomerStatus,
  joinedDaysAgo: number,
): Customer {
  return {
    id,
    name,
    email,
    plan,
    seats,
    mrr: status === "trial" ? 0 : seats * seatPrice[plan],
    status,
    joinedAt: new Date(loadedAt - joinedDaysAgo * DAY_MS).toISOString(),
  };
}

export const sampleCustomers: Customer[] = [
  customer("cus_1017", "Quillfeather Press", "accounts@quillfeather.example", "Starter", 3, "trial", 3),
  customer("cus_1016", "Alder & Pine Outfitters", "billing@alderpine.example", "Team", 14, "active", 6),
  customer("cus_1015", "Corvid Robotics", "finance@corvidrobotics.example", "Team", 9, "trial", 11),
  customer("cus_1014", "Brightwater Dental Group", "accounts@brightwaterdental.example", "Business", 42, "active", 19),
  customer("cus_1013", "Eastlake Veterinary", "office@eastlakevet.example", "Starter", 6, "active", 23),
  customer("cus_1012", "Dunmore Freight", "ap@dunmorefreight.example", "Business", 65, "active", 48),
  customer("cus_1011", "Fennel & Rye Bakehouse", "hello@fennelandrye.example", "Starter", 4, "past_due", 71),
  customer("cus_1010", "Glasshouse Studio", "studio@glasshouse.example", "Team", 11, "active", 84),
  customer("cus_1009", "Harlow Legal Partners", "accounts@harlowlegal.example", "Business", 28, "active", 132),
  customer("cus_1008", "Ironbridge Logistics", "payables@ironbridge.example", "Business", 120, "active", 210),
  customer("cus_1007", "Juniper Health Collective", "finance@juniperhealth.example", "Team", 22, "past_due", 265),
  customer("cus_1006", "Kestrel Aviation Services", "billing@kestrelaviation.example", "Team", 17, "active", 340),
  customer("cus_1005", "Larkspur Education Trust", "bursar@larkspurtrust.example", "Starter", 12, "active", 402),
  customer("cus_1004", "Meridian Surveyors", "accounts@meridiansurveyors.example", "Team", 8, "active", 517),
  customer("cus_1003", "Northgate Property Management", "ap@northgatepm.example", "Business", 54, "active", 688),
  customer("cus_1002", "Orchard Lane Pediatrics", "office@orchardlanepeds.example", "Starter", 9, "active", 745),
  customer("cus_1001", "Pemberton & Shaw Architects", "finance@pembertonshaw.example", "Team", 19, "active", 930),
];

export const sampleRefreshedAt = new Date(loadedAt - 3 * HOUR_MS).toISOString();

export const sampleSettings: Settings = {
  workspace: {
    name: "Harbour & Finch",
    billingEmail: "accounts@harbourfinch.example",
    currency: "USD",
  },
  notifications: {
    paymentFailed: true,
    invoicePaid: false,
    newCustomer: true,
    weeklySummary: true,
  },
};
