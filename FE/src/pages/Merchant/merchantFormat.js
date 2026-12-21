const DAY_MS = 24 * 60 * 60 * 1000;

export function formatName(merchant) {
  const name = `${merchant.firstName || ""} ${merchant.lastName || ""}`.trim();
  return merchant.merchantName || name || merchant.username || merchant.email || "—";
}

export function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function daysSince(value) {
  if (!value) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / DAY_MS));
}

export function timeAgo(value) {
  if (!value) return "";
  const days = daysSince(value);
  if (days === 0) return "Last 24 hours";
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

// "under_review" -> "Under review"
export function formatStatus(value) {
  const text = String(value || "pending").replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Figures for a list of people who are waiting for a decision.
export function summariseQueue(rows, readDate) {
  const ages = rows.map((row) => daysSince(readDate(row)));
  const oldest = ages.length ? Math.max(...ages) : 0;

  return {
    total: rows.length,
    recent: ages.filter((age) => age < 7).length,
    late: ages.filter((age) => age >= 3).length,
    oldestText: rows.length
      ? `Longest wait: ${oldest === 0 ? "less than a day" : `${oldest} day${oldest === 1 ? "" : "s"}`}`
      : "Nobody is waiting",
  };
}
