import "server-only";
import { randomInt } from "node:crypto";
import { getDb } from "@/lib/db";
import { topicPacks, type TopicPack } from "@/content/topic-packs";

export type ClaimTrack = "Software Engineering" | "Cyber Security" | "Other";
export const claimTracks: ClaimTrack[] = [
  "Software Engineering",
  "Cyber Security",
  "Other",
];

export interface ClaimedPack {
  id: number;
  code: string;
  software: [string, string];
  research: string;
}

let seeded: Promise<void> | undefined;
async function ensurePacks() {
  seeded ??= (async () => {
    const db = await getDb();
    for (const pack of topicPacks)
      await db.query(
        "INSERT INTO topic_packs (id) VALUES ($1) ON CONFLICT (id) DO NOTHING",
        [pack.id],
      );
  })().catch((error) => {
    seeded = undefined;
    throw error;
  });
  return seeded;
}

/** 0803… and +234803… and 234803… all become 234803… */
export function normalisePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11)
    return `234${digits.slice(1)}`;
  return digits;
}

export function validPhone(value: string) {
  return (
    /^\+?[0-9][0-9 ()-]{5,18}[0-9]$/.test(value) &&
    normalisePhone(value).length >= 10
  );
}

function newCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return `BGT-T-${Array.from({ length: 5 }, () => alphabet[randomInt(alphabet.length)]).join("")}`;
}

const reveal = (pack: TopicPack, code: string): ClaimedPack => ({
  id: pack.id,
  code,
  software: pack.software,
  research: pack.research,
});

/** Which packs are already taken (no topic text, no claimant details). */
export async function claimedPackIds(): Promise<Set<number>> {
  await ensurePacks();
  const db = await getDb();
  const { rows } = await db.query<{ id: number }>(
    "SELECT id FROM topic_packs WHERE claimed_at IS NOT NULL",
  );
  return new Set(rows.map((row) => Number(row.id)));
}

export type ClaimResult =
  | { ok: true; pack: ClaimedPack }
  | { ok: false; reason: "taken" | "phone" | "unknown" };

/**
 * Atomic first-come-first-served claim: the UPDATE only succeeds while the
 * pack is still unclaimed, so two students can never get the same pack.
 */
export async function claimPack(input: {
  packId: number;
  name: string;
  whatsapp: string;
  track: ClaimTrack;
}): Promise<ClaimResult> {
  const pack = topicPacks.find((item) => item.id === input.packId);
  if (!pack) return { ok: false, reason: "unknown" };
  await ensurePacks();
  const db = await getDb();
  for (let attempt = 0; attempt < 4; attempt++) {
    const code = newCode();
    try {
      const { rows } = await db.query(
        `UPDATE topic_packs
            SET claimed_at = now(), claim_code = $2, claimed_name = $3,
                claimed_whatsapp = $4, claimed_whatsapp_norm = $5, claimed_track = $6
          WHERE id = $1 AND claimed_at IS NULL
        RETURNING id`,
        [
          pack.id,
          code,
          input.name,
          input.whatsapp,
          normalisePhone(input.whatsapp),
          input.track,
        ],
      );
      return rows.length
        ? { ok: true, pack: reveal(pack, code) }
        : { ok: false, reason: "taken" };
    } catch (error) {
      const err = error as { code?: string; constraint?: string };
      if (err.code === "23505") {
        // Same WhatsApp number already holds a pack, or a code collision.
        if (/phone/.test(String(err.constraint ?? "")))
          return { ok: false, reason: "phone" };
        if (!err.constraint) return { ok: false, reason: "phone" };
        continue;
      }
      throw error;
    }
  }
  throw new Error("Could not allocate a claim code");
}

export async function lookupPack(code: string): Promise<ClaimedPack | null> {
  await ensurePacks();
  const db = await getDb();
  const { rows } = await db.query<{ id: number }>(
    "SELECT id FROM topic_packs WHERE claim_code = $1",
    [code.trim().toUpperCase()],
  );
  const pack = topicPacks.find((item) => item.id === Number(rows[0]?.id));
  return pack ? reveal(pack, code.trim().toUpperCase()) : null;
}

export interface PackClaimRow {
  id: number;
  track: string;
  claimedAt: string | null;
  name: string | null;
  whatsapp: string | null;
  claimedTrack: string | null;
  code: string | null;
}

export async function listPackClaims(): Promise<PackClaimRow[]> {
  await ensurePacks();
  const db = await getDb();
  const { rows } = await db.query(
    `SELECT id, claimed_at, claimed_name, claimed_whatsapp, claimed_track, claim_code
       FROM topic_packs ORDER BY id`,
  );
  return rows.map((row) => ({
    id: Number(row.id),
    track: topicPacks.find((p) => p.id === Number(row.id))?.track ?? "se",
    claimedAt: row.claimed_at
      ? new Date(row.claimed_at as string).toISOString()
      : null,
    name: (row.claimed_name as string) ?? null,
    whatsapp: (row.claimed_whatsapp as string) ?? null,
    claimedTrack: (row.claimed_track as string) ?? null,
    code: (row.claim_code as string) ?? null,
  }));
}

export async function releasePack(id: number) {
  const db = await getDb();
  await db.query(
    `UPDATE topic_packs SET claimed_at = NULL, claim_code = NULL, claimed_name = NULL,
        claimed_whatsapp = NULL, claimed_whatsapp_norm = NULL, claimed_track = NULL
      WHERE id = $1`,
    [id],
  );
}
