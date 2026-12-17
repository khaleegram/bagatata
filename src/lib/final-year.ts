import "server-only";
import { randomInt } from "node:crypto";
import { fypServices, fypStages } from "@/content/final-year";
import { contactIsConfigured } from "@/lib/contact";
import { dbIsConfigured } from "@/lib/db";

export interface ProjectRequest {
  name: string;
  whatsapp: string;
  email: string;
  university: string;
  department: string;
  programme: string;
  deadline: string;
  stage: string;
  service: string;
  serviceDetail: string;
  description: string;
}

/** Requests need a database (saved) and/or email delivery to be accepted. */
export function fypIsConfigured() {
  return dbIsConfigured() || contactIsConfigured();
}

export function newReference(now = new Date()) {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L
  const code = Array.from(
    { length: 5 },
    () => alphabet[randomInt(alphabet.length)],
  ).join("");
  const date = now.toISOString().slice(2, 10).replaceAll("-", "");
  return `BGT-FYP-${date}-${code}`;
}

/** Accepts DD/MM/YYYY (Nigerian format) or YYYY-MM-DD; returns ISO, "" or null. */
export function parseDeadline(value: string): string | null {
  if (!value) return "";
  const local = value.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const parts = local
    ? [local[3], local[2], local[1]]
    : iso
      ? [iso[1], iso[2], iso[3]]
      : null;
  if (!parts) return null;
  const [y, m, d] = parts.map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  )
    return null;
  return date.toISOString().slice(0, 10);
}

export function validateProjectRequest(input: unknown): {
  data?: ProjectRequest;
  error?: string;
} {
  const bad = { error: "Please check the form and try again." };
  if (!input || typeof input !== "object" || Array.isArray(input)) return bad;
  const raw = input as Record<string, unknown>;
  const text = (key: string, min: number, max: number) => {
    const value = raw[key];
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    return trimmed.length >= min && trimmed.length <= max ? trimmed : undefined;
  };
  const name = text("name", 2, 100),
    whatsapp = text("whatsapp", 7, 20),
    email = text("email", 5, 254),
    university = text("university", 2, 150),
    department = text("department", 2, 150),
    programme = text("programme", 2, 150),
    description = text("description", 20, 3000),
    deadlineInput = text("deadline", 0, 12) ?? "";
  if (
    !name ||
    !whatsapp ||
    !email ||
    !university ||
    !department ||
    !programme ||
    !description
  )
    return {
      error:
        "Please complete every required field. The description needs at least 20 characters.",
    };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "Enter a valid email address." };
  if (!/^\+?[0-9][0-9 ()-]{5,18}[0-9]$/.test(whatsapp))
    return { error: "Enter a valid WhatsApp number." };
  if (/[\r\n]/.test(name + email))
    return { error: "Please check your name and email." };
  const deadline = parseDeadline(deadlineInput);
  if (deadline === null) return { error: "Enter the deadline as DD/MM/YYYY." };
  const stage = raw.stage;
  if (!fypStages.some((value) => value === stage))
    return { error: "Select your project stage." };
  const service = fypServices.find((item) => item.id === raw.service);
  if (!service) return { error: "Select a service." };
  // Research has no sub-options; the others must pick one of theirs.
  const detail =
    service.options.length === 0 ? "" : (raw.serviceDetail as unknown);
  if (
    service.options.length > 0 &&
    !service.options.some((value) => value === detail)
  )
    return { error: `${service.detailLabel} Please choose one option.` };
  if (raw.consent !== "on" && raw.consent !== true)
    return { error: "Please confirm you have read the privacy notice." };
  return {
    data: {
      name,
      whatsapp,
      email: email.toLowerCase(),
      university,
      department,
      programme,
      deadline,
      stage: stage as string,
      service: service.title,
      serviceDetail: detail as string,
      description,
    },
  };
}

export async function deliverProjectRequest(
  data: ProjectRequest,
  reference: string,
) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL,
      to: [process.env.CONTACT_TO_EMAIL],
      reply_to: data.email,
      subject: `[${reference}] ${data.service} request`,
      text: [
        `Reference: ${reference}`,
        `Service: ${data.service}${data.serviceDetail ? ` — ${data.serviceDetail}` : ""}`,
        `Stage: ${data.stage}`,
        `Deadline: ${data.deadline || "Not provided"}`,
        "",
        `Name: ${data.name}`,
        `WhatsApp: ${data.whatsapp}`,
        `Email: ${data.email}`,
        `University: ${data.university}`,
        `Department: ${data.department}`,
        `Programme: ${data.programme}`,
        "",
        "Project description:",
        data.description,
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Delivery provider unavailable");
  const result: unknown = await response.json();
  if (
    !result ||
    typeof result !== "object" ||
    !("id" in result) ||
    typeof result.id !== "string"
  )
    throw new Error("Delivery not acknowledged");
}
