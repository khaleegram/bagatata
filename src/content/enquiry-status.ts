export const enquiryStatuses = [
  { id: "new", label: "New" },
  { id: "reviewing", label: "Reviewing" },
  { id: "consultation", label: "Consultation" },
  { id: "quotation_sent", label: "Quotation sent" },
  { id: "accepted", label: "Accepted" },
  { id: "in_progress", label: "In progress" },
  { id: "completed", label: "Completed" },
  { id: "rejected", label: "Rejected" },
  { id: "archived", label: "Archived" },
] as const;

export type EnquiryStatus = (typeof enquiryStatuses)[number]["id"];

export function statusLabel(id: string) {
  return enquiryStatuses.find((status) => status.id === id)?.label ?? id;
}

export function isStatus(value: unknown): value is EnquiryStatus {
  return enquiryStatuses.some((status) => status.id === value);
}
