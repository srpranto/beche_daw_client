const BDT = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

const DATE = new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short", year: "numeric" });
const DATETIME = new Intl.DateTimeFormat("en-BD", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const MONTH = new Intl.DateTimeFormat("en-BD", { month: "short", year: "2-digit" });

export function formatBDT(amount: number): string {
  return BDT.format(amount);
}

export function formatDate(value: string | Date): string {
  return DATE.format(typeof value === "string" ? new Date(value) : value);
}

export function formatDateTime(value: string | Date): string {
  return DATETIME.format(typeof value === "string" ? new Date(value) : value);
}

export function monthLabel(yyyyMm: string): string {
  const [year, month] = yyyyMm.split("-").map(Number);
  return MONTH.format(new Date(Date.UTC(year ?? 2026, (month ?? 1) - 1, 1)));
}

export function initials(name?: string | null): string {
  const letters = name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  return letters || "?";
}
