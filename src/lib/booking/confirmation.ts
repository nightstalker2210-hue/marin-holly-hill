import { items } from "@wix/data";
import { auth } from "@wix/essentials";

const COLLECTION = "BookingEmails";

export interface ConfirmationInput {
  firstName: string;
  email: string;
  service: string;
  location: string;
  appointmentTime: string;
  referenceId: string;
  clinicAddress: string;
  clinicPhone: string;
}

export async function sendBookingConfirmation(input: ConfirmationInput): Promise<void> {
  try {
    await auth.elevate(items.insert)(COLLECTION, {
      firstName: input.firstName,
      email: input.email,
      service: input.service,
      location: input.location,
      appointmentTime: input.appointmentTime,
      referenceId: input.referenceId,
      clinicAddress: input.clinicAddress,
      clinicPhone: input.clinicPhone,
      status: "sent",
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[booking] BookingEmails insert failed (confirmation email may not send)", err);
  }
}
