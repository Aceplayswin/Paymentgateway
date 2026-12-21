// The API sends money as text such as "INR 1,500.50".
function readAmount(value) {
  return Number(String(value ?? "").replace(/[^\d.-]/g, "")) || 0;
}

export function sumAmounts(rows, key) {
  const total = rows.reduce((sum, row) => sum + readAmount(row[key]), 0);
  return `₹${total.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function withStatus(rows, key, ...statuses) {
  return rows.filter((row) => statuses.includes(String(row[key] || "").toLowerCase()));
}

export function plural(count, word) {
  return `${count || "No"} ${word}${count === 1 ? "" : "s"}`;
}

// "21 Dec 2026, 10:42 am" becomes a date and a time.
export function splitDateTime(value) {
  const [date, ...time] = String(value || "—").split(", ");
  return { date, time: time.join(", ") };
}

// The summary and sales figures come as a list of { title, value }.
export function readCards(cards = []) {
  const values = new Map(cards.map((card) => [card.title, String(card.value ?? "")]));
  return (title) => values.get(title) || "";
}

// "UPI 62% | Cards 23%" becomes a list. What is left belongs to the other methods.
// UPI and cards both at zero can also mean that there are no payments, so nothing is claimed then.
export function readMix(text) {
  const mix = [...text.matchAll(/([A-Za-z ]+?)\s+([\d.]+)%/g)].map(([, name, value]) => ({
    name: name.trim(),
    value: Number(value),
  }));
  const known = mix.reduce((sum, item) => sum + item.value, 0);
  return known > 0 ? [...mix, { name: "Other methods", value: Math.max(0, 100 - known) }] : [];
}

// The three sales figures shown on Sales Report and Reports.
export function readSales(cards) {
  const valueOf = readCards(cards);
  return { today: valueOf("Daily Sales"), week: valueOf("Weekly Sales"), month: valueOf("Monthly Sales"), mix: valueOf("Payment Mix") };
}
