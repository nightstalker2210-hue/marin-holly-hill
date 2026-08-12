import { items } from "@wix/data";
import { auth } from "@wix/essentials";

const COLLECTION = "Appointments";

export async function deterministicAppointmentId(locationSlug: string, startUtcIso: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${locationSlug}|${startUtcIso}`));
  const b = new Uint8Array(hash);
  const hex = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export interface AppointmentRecord {
  _id: string;
  patientType: string;
  service: string;
  location: string;
  name: string;
  email: string;
  phone: string;
  insuranceCompany: string;
  insuranceId: string;
  dateOfBirth: string;
  message: string;
  startTime: string;
  endTime: string;
  googleCalendarId: string;
  googleEventId: string;
  status: string;
  referenceId: string;
  createdAt: string;
}

const PENDING_TTL_MS = 5 * 60 * 1000;

export async function insertPendingAppointment(
  record: AppointmentRecord,
): Promise<{ ok: true } | { ok: false; conflict: boolean }> {
  try {
    await auth.elevate(items.insert)(COLLECTION, record);
    return { ok: true };
  } catch (err) {
    const msg = String((err as { message?: string })?.message ?? err).toLowerCase();
    const isDuplicate = msg.includes("already exists") || msg.includes("wde0074") || msg.includes("duplicate");
    if (!isDuplicate) {
      console.error("[booking] appointment insert failed", err);
      return { ok: false, conflict: false };
    }
    try {
      const existing = (await auth.elevate(items.get)(COLLECTION, record._id)) as any;
      const data = existing?.data ?? existing;
      const createdAt = Date.parse(data?.createdAt ?? "");
      const freshPending = data?.status === "pending" && Number.isFinite(createdAt) && Date.now() - createdAt < PENDING_TTL_MS;
      if (freshPending) return { ok: false, conflict: true };

      await auth.elevate(items.update)(COLLECTION, record);
      return { ok: true };
    } catch (e) {
      console.error("[booking] slot take-over check failed", e);
      return { ok: false, conflict: true };
    }
  }
}

export async function markAppointmentBooked(
  record: AppointmentRecord,
  google: { googleCalendarId: string; googleEventId: string },
): Promise<void> {
  const elevatedUpdate = auth.elevate(items.update);

  await elevatedUpdate(COLLECTION, { ...record, ...google, status: "booked" });
}

export async function releaseAppointment(id: string): Promise<void> {
  try {
    const elevatedRemove = auth.elevate(items.remove);
    await elevatedRemove(COLLECTION, id);
  } catch (err) {
    console.error("[booking] failed to release appointment lock", err);
  }
}
