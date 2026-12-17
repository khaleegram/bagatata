import { allowInquiry } from "@/lib/contact";
import { dbIsConfigured } from "@/lib/db";
import { readJsonBody } from "@/lib/http";
import { lookupPackByPhone, normalisePhone, validPhone } from "@/lib/topics";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!dbIsConfigured())
    return Response.json({ error: "Not available yet." }, { status: 503 });
  const parsed = await readJsonBody(request, 1000);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body as { whatsapp?: unknown } | null;
  const whatsapp =
    body && typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
  if (!validPhone(whatsapp))
    return Response.json(
      { error: "Enter the WhatsApp number you used." },
      { status: 400 },
    );
  if (
    !allowInquiry(request.headers, `topic-lookup:${normalisePhone(whatsapp)}`)
  )
    return Response.json(
      { error: "Please try again in a few minutes." },
      { status: 429 },
    );
  try {
    const pack = await lookupPackByPhone(whatsapp);
    return pack
      ? Response.json({ pack })
      : Response.json(
          { error: "No pack found for that number." },
          { status: 404 },
        );
  } catch {
    return Response.json({ error: "Please try again." }, { status: 502 });
  }
}
