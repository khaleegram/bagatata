import { allowInquiry, contactIsConfigured } from "@/lib/contact";
import { dbIsConfigured } from "@/lib/db";
import { saveEnquiry } from "@/lib/enquiries";
import {
  deliverProjectRequest,
  fypIsConfigured,
  newReference,
  validateProjectRequest,
} from "@/lib/final-year";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json(
      { error: "Please send your request from this website." },
      { status: 403 },
    );
  if (!fypIsConfigured())
    return Response.json(
      { error: "Online project requests are not available yet." },
      { status: 503 },
    );
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json({ error: "Invalid request format." }, { status: 415 });
  const reader = request.body?.getReader();
  if (!reader)
    return Response.json(
      { error: "Please complete the form." },
      { status: 400 },
    );
  let length = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > 24000) {
        await reader.cancel();
        return Response.json(
          { error: "Please shorten your request." },
          { status: 413 },
        );
      }
      chunks.push(value);
    }
    const input: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (
      input &&
      typeof input === "object" &&
      "website" in input &&
      input.website
    )
      return Response.json(
        { error: "We couldn’t accept this request." },
        { status: 400 },
      );
    const { data, error } = validateProjectRequest(input);
    if (!data) return Response.json({ error }, { status: 400 });
    if (!allowInquiry(request.headers, `fyp:${data.email}`))
      return Response.json(
        { error: "Too many requests. Please try again in ten minutes." },
        { status: 429, headers: { "Retry-After": "600" } },
      );
    // The database is the record when configured; email is then a best-effort
    // notification. Without a database, email delivery is the record.
    const reference = dbIsConfigured()
      ? await saveEnquiry(data)
      : newReference();
    if (contactIsConfigured()) {
      try {
        await deliverProjectRequest(data, reference);
      } catch (notifyError) {
        if (!dbIsConfigured()) throw notifyError;
        console.error("Enquiry saved but the email notification failed.");
      }
    }
    return Response.json({ sent: true, reference });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof SyntaxError
            ? "Please check the form and try again."
            : "We couldn’t send your request. Please try again later.",
      },
      { status: error instanceof SyntaxError ? 400 : 502 },
    );
  }
}
