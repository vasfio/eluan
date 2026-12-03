const LOCALE = "en-US";
const CURRENCY = "USD";

const wholeCurrency = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});
const compactCurrency = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  notation: "compact",
  maximumSignificantDigits: 3,
});
const wholeNumber = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const wholePercent = new Intl.NumberFormat(LOCALE, { style: "percent", maximumFractionDigits: 0 });
const smallPercent = new Intl.NumberFormat(LOCALE, { style: "percent", maximumFractionDigits: 1 });
const mediumDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium" });
const fullDateTime = new Intl.DateTimeFormat(LOCALE, { dateStyle: "long", timeStyle: "short" });
const relativeTime = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });

/** "$28,838", or "$191K" once the amount passes six figures. */
export function formatCurrency(amount: number) {
  return Math.abs(amount) >= 100_000 ? compactCurrency.format(amount) : wholeCurrency.format(amount);
}

export function formatNumber(value: number) {
  return wholeNumber.format(value);
}

/** Takes a ratio: 0.183 gives "18%", 0.032 gives "3.2%". */
export function formatPercent(ratio: number) {
  return Math.abs(ratio) < 0.1 ? smallPercent.format(ratio) : wholePercent.format(ratio);
}

export function formatDate(iso: string) {
  return mediumDate.format(new Date(iso));
}

export function formatDateTime(iso: string) {
  return fullDateTime.format(new Date(iso));
}

const relativeSteps: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000_000],
  ["month", 2_592_000_000],
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

/** "3 hours ago", "yesterday", "in 2 days". */
export function formatRelative(iso: string, now = Date.now()) {
  const difference = new Date(iso).getTime() - now;
  for (const [unit, size] of relativeSteps) {
    if (Math.abs(difference) >= size) return relativeTime.format(Math.round(difference / size), unit);
  }
  return "just now";
}

/** "1 account", "3 accounts". */
export function countOf(count: number, singular: string, plural = `${singular}s`) {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}
