import type { DatePrecision } from "@/generated/prisma/enums";

export function formatDate(date: Date | null, precision: DatePrecision) {
  if (!date) return "Date unknown";
  if (precision === "YEAR") return String(date.getUTCFullYear());

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: precision === "DAY" ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(date);
}

export function formatStars(rating: number) {
  const stars = rating / 2;
  return `${stars} ${stars === 1 ? "star" : "stars"}`;
}

export function formatDuration(durationMs: number) {
  const totalSeconds = Math.round(durationMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}
