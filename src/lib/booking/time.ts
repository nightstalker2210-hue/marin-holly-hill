export const PHOENIX_OFFSET = "-07:00";
const PHOENIX_OFFSET_MS = 7 * 60 * 60 * 1000;
export const PHOENIX_TZ = "America/Phoenix";

export function rfc3339(dateISO: string, time: string): string {
  return `${dateISO}T${time}:00${PHOENIX_OFFSET}`;
}

export function slotEpochMs(dateISO: string, time: string): number {
  return Date.parse(rfc3339(dateISO, time));
}

export function weekdayOf(dateISO: string): number {

  return new Date(`${dateISO}T12:00:00${PHOENIX_OFFSET}`).getUTCDay();
}

export function phoenixTodayISO(): string {
  return new Date(Date.now() - PHOENIX_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDaysISO(dateISO: string, days: number): string {
  const d = new Date(`${dateISO}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map((n) => parseInt(n, 10));
  return h * 60 + m;
}

const DATE_ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
export function isValidDateISO(v: unknown): v is string {
  return typeof v === "string" && DATE_ISO_RE.test(v) && !Number.isNaN(Date.parse(`${v}T12:00:00Z`));
}

export function phoenixDateISOOf(utcIso: string): string {
  const d = new Date(utcIso);
  if (Number.isNaN(d.getTime())) return "";

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PHOENIX_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function formatPhoenixLabel(utcIso: string): string {
  const d = new Date(utcIso);
  if (Number.isNaN(d.getTime())) return utcIso;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: PHOENIX_TZ,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}
