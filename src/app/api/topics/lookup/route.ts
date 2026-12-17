import { allowInquiry } from "@/lib/contact";
import { dbIsConfigured } from "@/lib/db";
import { readJsonBody } from "@/lib/http";
import { lookupPack } from "@/lib/topics";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!dbIsConfigured())
    return Response.json({ error: "Not available yet." }, { status: 503 });
  const parsed = await readJsonBody(request, 1000);
  if ("response" in parsed) return parsed.response;
  const code =
    parsed.body && typeof parsed.body === "object" && "code" in parsed.body
      ? String((parsed.body as { code: unknown }).code)
          .trim()
          .toUpperCase()
      : "";
  if (!/^BGT-T-[A-Z0-9]{5}$/.test(code))
    return Response.json(
      { error: "That claim code doesn’t look right." },
      { status: 400 },
    );
  // Per-code throttle. Only 20 codes are valid out of ~28 million possible, so
  // blind guessing is impractical; this stops hammering a single code.
  if (!allowInquiry(request.headers, `topic-lookup:${code}`))
    return Response.json(
      { error: "Please try again in a few minutes." },
      { status: 429 },
    );
  try {
    const pack = await lookupPack(code);
    return pack
      ? Response.json({ pack })
      : Response.json(
          { error: "No pack found for that code." },
          { status: 404 },
        );
  } catch {
    return Response.json({ error: "Please try again." }, { status: 502 });
  }
}
