// Formatting helpers. Money and dates render with JetBrains Mono via `.tabular`.

export function money(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** ISO date string -> "Jun 16, 2026". */
export function date(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** ISO date string -> "Jun 16" (no year, for compact rows). */
export function shortDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** Whole days between today and the given ISO date (negative = past). */
export function daysFromToday(iso: string, today = TODAY): number {
  const ms =
    new Date(iso + "T00:00:00").getTime() -
    new Date(today + "T00:00:00").getTime();
  return Math.round(ms / 86_400_000);
}

/** Human label for a due date relative to today. */
export function dueLabel(iso: string, today = TODAY): string {
  const d = daysFromToday(iso, today);
  if (d === 0) return "Due today";
  if (d > 0) return `Due in ${d} day${d === 1 ? "" : "s"}`;
  const overdue = Math.abs(d);
  return `${overdue} day${overdue === 1 ? "" : "s"} overdue`;
}

/** Add days to an ISO date, returning a new ISO date string. */
export function addDays(iso: string, days: number): string {
  const dt = new Date(iso + "T00:00:00");
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().slice(0, 10);
}

// The demo's "current date" so seeded data and generated dates stay coherent.
// Matches the build context (2026-06-16).
export const TODAY = "2026-06-16";
