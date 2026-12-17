import { allowInquiry } from "@/lib/contact";
import { dbIsConfigured } from "@/lib/db";
import { readJsonBody } from "@/lib/http";
import {
  claimPack,
  claimTracks,
  normalisePhone,
  validPhone,
  type ClaimTrack,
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
  const track = raw.track as ClaimTrack;
  if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name))
    return Response.json({ error: "Enter your full name." }, { status: 400 });
  if (!validPhone(whatsapp))
    return Response.json(
      { error: "Enter a valid WhatsApp number." },
      { status: 400 },
    );
  if (!claimTracks.includes(track))
    return Response.json({ error: "Choose your department." }, { status: 400 });
  if (!Number.isInteger(packId))
    return Response.json({ error: "Choose a topic pack." }, { status: 400 });
  if (raw.consent !== true && raw.consent !== "on")
    return Response.json(
      { error: "Please confirm the box to continue." },
      { status: 400 },
    );
  if (!allowInquiry(request.headers, `topic:${normalisePhone(whatsapp)}`))
    return Response.json(
      { error: "Too many attempts. Please try again in ten minutes." },
      { status: 429, headers: { "Retry-After": "600" } },
    );

  try {
    const result = await claimPack({ packId, name, whatsapp, track });
    if (result.ok) return Response.json({ claimed: true, pack: result.pack });
    if (result.reason === "taken")
      return Response.json(
        {
          error: "Someone just claimed that pack. Please pick another one.",
          taken: true,
        },
        { status: 409 },
      );
    if (result.reason === "phone")
      return Response.json(
        {
          error:
            "This WhatsApp number has already claimed a pack. Use your claim code to open it.",
        },
        { status: 409 },
      );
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
