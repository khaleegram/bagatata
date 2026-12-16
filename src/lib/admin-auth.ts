import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "bgt_admin";
const SESSION_SECONDS = 12 * 60 * 60;

/** Admin is only enabled with a strong password in the environment. */
export function adminConfigured() {
  return (process.env.ADMIN_PASSWORD ?? "").length >= 12;
}

function sha(value: string) {
  return createHash("sha256").update(value).digest();
}
function sign(expiry: string) {
  const key = sha(`bagatata-admin-session:${process.env.ADMIN_PASSWORD ?? ""}`);
  return createHmac("sha256", key).update(expiry).digest("hex");
}
function safeEqual(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

export function passwordMatches(input: string) {
  return (
    adminConfigured() &&
    safeEqual(sha(input), sha(process.env.ADMIN_PASSWORD ?? ""))
  );
}

// Failed-login throttle: shared per server instance, so repeated guessing is
// slowed down without trusting any client-supplied identity.
let failures: number[] = [];
export function loginLocked() {
  const cutoff = Date.now() - 10 * 60 * 1000;
  failures = failures.filter((time) => time > cutoff);
  return failures.length >= 8;
}
export function recordFailedLogin() {
  failures.push(Date.now());
}

export async function startAdminSession() {
  const expiry = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  (await cookies()).set(COOKIE, `${expiry}.${sign(expiry)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_SECONDS,
  });
}

export async function endAdminSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [expiry, signature] = token.split(".");
  if (!expiry || !signature || Number(expiry) < Date.now() / 1000) return false;
  return safeEqual(Buffer.from(signature), Buffer.from(sign(expiry)));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
