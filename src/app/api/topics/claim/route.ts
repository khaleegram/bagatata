import { allowInquiry } from "@/lib/contact";
import { dbIsConfigured } from "@/lib/db";
import { readJsonBody } from "@/lib/http";
import {
  claimPack,
  lookupPackByPhone,
  normalisePhone,
  validPhone,
} from "@/lib/topics";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!dbIsConfigured())
    return Response.json(
      { error: "Topic claiming isn’t available yet." },
      { status: 503 },
    );
  const parsed = await readJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const input = parsed.body;
  if (!input || typeof input !== "object" || Array.isArray(input))
    return Response.json({ error: "Please check the form." }, { status: 400 });
  const raw = input as Record<string, unknown>;
  if (raw.website)
    return Response.json({ error: "Not accepted." }, { status: 400 });

  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const whatsapp = typeof raw.whatsapp === "string" ? raw.whatsapp.trim() : "";
  const packId = Number(raw.packId);
  if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name))
    return Response.json({ error: "Enter your full name." }, { status: 400 });
  if (!validPhone(whatsapp))
    return Response.json(
      { error: "Enter a valid WhatsApp number." },
      { status: 400 },
    );
  if (!Number.isInteger(packId))
    return Response.json({ error: "Choose a topic pack." }, { status: 400 });
  if (!allowInquiry(request.headers, `topic:${normalisePhone(whatsapp)}`))
    return Response.json(
      { error: "Too many attempts. Please try again in ten minutes." },
      { status: 429, headers: { "Retry-After": "600" } },
    );

  try {
    const result = await claimPack({ packId, name, whatsapp });
    if (result.ok) return Response.json({ claimed: true, pack: result.pack });
    if (result.reason === "taken")
      return Response.json(
        {
          error: "Someone just claimed that pack. Please pick another one.",
          taken: true,
        },
        { status: 409 },
      );
    if (result.reason === "phone") {
      // One pack per number: show them the pack they already have.
      const existing = await lookupPackByPhone(whatsapp);
      return Response.json(
        {
          error: "This WhatsApp number already has a pack.",
          ...(existing ? { pack: existing, existing: true } : {}),
        },
        { status: 409 },
      );
    }
    return Response.json(
      { error: "That pack doesn’t exist." },
      { status: 404 },
    );
  } catch {
    return Response.json(
      { error: "We couldn’t claim that pack. Please try again." },
      { status: 502 },
    );
  }
}
