import "server-only";
import { getDb } from "@/lib/db";
import {
  isStatus,
  statusLabel,
  type EnquiryStatus,
} from "@/content/enquiry-status";
import { newReference, type ProjectRequest } from "@/lib/final-year";

export interface EnquiryRow {
  id: number;
  reference: string;
  status: EnquiryStatus;
  service: string;
  serviceDetail: string;
  stage: string;
  name: string;
  whatsapp: string;
  email: string;
  university: string;
  department: string;
  programme: string;
  deadline: string | null;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryEvent {
  id: number;
  kind: string;
  detail: string;
  createdAt: string;
}

type Raw = Record<string, unknown>;
const iso = (value: unknown) => new Date(value as string | Date).toISOString();

function toEnquiry(row: Raw): EnquiryRow {
  return {
    id: Number(row.id),
    reference: String(row.reference),
    status: (isStatus(row.status) ? row.status : "new") as EnquiryStatus,
    service: String(row.service),
    serviceDetail: String(row.service_detail),
    stage: String(row.stage),
    name: String(row.name),
    whatsapp: String(row.whatsapp),
    email: String(row.email),
    university: String(row.university),
    department: String(row.department),
    programme: String(row.programme),
    deadline: row.deadline ? String(row.deadline) : null,
    description: String(row.description),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

const COLUMNS = `id, reference, status, service, service_detail, stage, name,
  whatsapp, email, university, department, programme, deadline::text AS deadline,
  description, created_at, updated_at`;

/** Stores a request and returns its reference number. */
export async function saveEnquiry(data: ProjectRequest): Promise<string> {
  const db = await getDb();
  for (let attempt = 0; attempt < 4; attempt++) {
    const reference = newReference();
    try {
      const { rows } = await db.query<{ id: number }>(
        `INSERT INTO enquiries (reference, service, service_detail, stage, name,
           whatsapp, email, university, department, programme, deadline, description)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
        [
          reference,
          data.service,
          data.serviceDetail,
          data.stage,
          data.name,
          data.whatsapp,
          data.email,
          data.university,
          data.department,
          data.programme,
          data.deadline || null,
          data.description,
        ],
      );
      await db.query(
        `INSERT INTO enquiry_events (enquiry_id, kind, detail) VALUES ($1,'created','Request received from the website')`,
        [rows[0].id],
      );
      return reference;
    } catch (error) {
      // Unique violation on the reference: generate another and retry.
      if (
        typeof error === "object" &&
        error &&
        "code" in error &&
        error.code === "23505" &&
        attempt < 3
      )
        continue;
      throw error;
    }
  }
  throw new Error("Could not allocate a reference");
}

export async function statusCounts(): Promise<Record<string, number>> {
  const db = await getDb();
  const { rows } = await db.query<{ status: string; count: string | number }>(
    "SELECT status, count(*) AS count FROM enquiries GROUP BY status",
  );
  return Object.fromEntries(rows.map((r) => [r.status, Number(r.count)]));
}

export async function listEnquiries(options: {
  status?: string;
  q?: string;
}): Promise<EnquiryRow[]> {
  const db = await getDb();
  const where: string[] = [];
  const params: unknown[] = [];
  if (options.status && isStatus(options.status)) {
    params.push(options.status);
    where.push(`status = $${params.length}`);
  }
  const q = options.q?.trim().slice(0, 100);
  if (q) {
    params.push(`%${q.replace(/[\\%_]/g, "\\$&")}%`);
    const n = params.length;
    where.push(
      `(reference ILIKE $${n} OR name ILIKE $${n} OR email ILIKE $${n} OR whatsapp ILIKE $${n} OR university ILIKE $${n})`,
    );
  }
  const { rows } = await db.query(
    `SELECT ${COLUMNS} FROM enquiries ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY created_at DESC LIMIT 200`,
    params,
  );
  return rows.map(toEnquiry);
}

export async function getEnquiry(reference: string) {
  const db = await getDb();
  const { rows } = await db.query(
    `SELECT ${COLUMNS} FROM enquiries WHERE reference = $1`,
    [reference],
  );
  if (!rows[0]) return null;
  const enquiry = toEnquiry(rows[0]);
  const events = await db.query(
    "SELECT id, kind, detail, created_at FROM enquiry_events WHERE enquiry_id = $1 ORDER BY created_at DESC, id DESC",
    [enquiry.id],
  );
  return {
    enquiry,
    events: events.rows.map((e): EnquiryEvent => ({
      id: Number(e.id),
      kind: String(e.kind),
      detail: String(e.detail),
      createdAt: iso(e.created_at),
    })),
  };
}

export async function setEnquiryStatus(reference: string, status: string) {
  if (!isStatus(status)) throw new Error("Unknown status");
  const db = await getDb();
  const current = await db.query<{ id: number; status: string }>(
    "SELECT id, status FROM enquiries WHERE reference = $1",
    [reference],
  );
  const row = current.rows[0];
  if (!row || row.status === status) return;
  await db.query(
    "UPDATE enquiries SET status = $1, updated_at = now() WHERE id = $2",
    [status, row.id],
  );
  await db.query(
    "INSERT INTO enquiry_events (enquiry_id, kind, detail) VALUES ($1,'status',$2)",
    [row.id, `${statusLabel(row.status)} → ${statusLabel(status)}`],
  );
}

export async function addEnquiryNote(reference: string, note: string) {
  const text = note.trim().slice(0, 2000);
  if (!text) return;
  const db = await getDb();
  const { rows } = await db.query<{ id: number }>(
    "SELECT id FROM enquiries WHERE reference = $1",
    [reference],
  );
  if (!rows[0]) return;
  await db.query(
    "INSERT INTO enquiry_events (enquiry_id, kind, detail) VALUES ($1,'note',$2)",
    [rows[0].id, text],
  );
  await db.query("UPDATE enquiries SET updated_at = now() WHERE id = $1", [
    rows[0].id,
  ]);
}

export async function deleteEnquiry(reference: string) {
  const db = await getDb();
  await db.query("DELETE FROM enquiries WHERE reference = $1", [reference]);
}
