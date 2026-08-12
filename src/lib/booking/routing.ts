export type PatientType = "first_time" | "existing";
export type ServiceKey = "acupuncture" | "cupping" | "herbal" | "met";

export function calendarCategoryFor(patientType: PatientType, service: ServiceKey): string {
  if (patientType === "first_time") return "NEW_PATIENT";
  if (service === "acupuncture") return "ACUPUNCTURE";
  return "CA_VA_HERB_ETC";
}
