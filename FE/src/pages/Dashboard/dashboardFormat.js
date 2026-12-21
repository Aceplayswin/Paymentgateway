const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// The API sends money as "INR 1,500". The rest of the site shows the rupee sign.
export function toRupee(value) {
  return String(value ?? "").replace(/^INR\s*/, "₹");
}

export function compactRupee(value) {
  return `₹${new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value)}`;
}

export function fullRupee(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

/* When the earlier period was zero, the API sends figures such as "+150000%".
   Those are not real growth rates, so they are described in words instead. */
export function readTrend(stat, { lowerIsBetter = false } = {}) {
  const change = Number.parseFloat(stat?.trend);
  if (!Number.isFinite(change)) return null;
  if (change === 0) return { text: "No change", tone: "flat", direction: "flat" };

  const direction = change > 0 ? "up" : "down";
  const tone = (change > 0) === lowerIsBetter ? "bad" : "good";
  if (Math.abs(change) >= 1000) {
    return { text: change > 0 ? "New activity" : "Sharp drop", tone, direction };
  }
  return { text: `${Math.abs(change).toLocaleString("en-IN")}%`, tone, direction };
}

/* The API leaves out months and days without payments, which would hide them on a chart.
   These fill the gaps with zero and put the periods in time order. */
export function lastMonths(revenue = [], overview = [], count = 7) {
  const amounts = new Map(revenue.map((row) => [row.month, row.amount]));
  const settled = new Map(overview.map((row) => [row.name, row.settlements]));
  const current = new Date().getMonth();

  return Array.from({ length: count }, (_, index) => {
    const name = MONTHS[(current - (count - 1 - index) + 12) % 12];
    return { name, revenue: amounts.get(name) ?? 0, settlements: settled.get(name) ?? 0 };
  });
}

export function lastSevenDays(volume = []) {
  const counts = new Map(volume.map((row) => [row.day, row.volume]));
  const today = new Date().getDay();

  return Array.from({ length: 7 }, (_, index) => {
    const day = DAYS[(today - (6 - index) + 7) % 7];
    return { day, volume: counts.get(day) ?? 0 };
  });
}

// Methods without payments are listed at 0%, so the card always shows the full set.
export function fillMethods(mix = []) {
  const missing = ["UPI", "Cards", "Net Banking", "Wallet"].filter(
    (name) => !mix.some((item) => String(item.name).toLowerCase().startsWith(name.toLowerCase())),
  );
  return [...mix, ...missing.map((name) => ({ name, value: 0 }))].slice(0, 5);
}

export function hasValues(rows, ...keys) {
  return rows.some((row) => keys.some((key) => Number(row[key]) > 0));
}
