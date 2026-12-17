import "server-only";

/**
 * Browser-sent Origin must match the host the request was addressed to. Using
 * the Host header (not the server's own bind address) is correct behind
 * proxies and in local dev.
 */
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser clients; other checks still apply
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return Boolean(host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Origin check + size-capped JSON body. Returns a Response on any problem. */
export async function readJsonBody(
  request: Request,
  maxBytes = 8000,
): Promise<{ body: unknown } | { response: Response }> {
  const fail = (error: string, status: number) => ({
    response: Response.json({ error }, { status }),
  });
  if (!sameOrigin(request))
    return fail("Please use this website directly.", 403);
  if (!request.headers.get("content-type")?.includes("application/json"))
    return fail("Invalid request format.", 415);
  const reader = request.body?.getReader();
  if (!reader) return fail("Please complete the form.", 400);
  let length = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > maxBytes) {
      await reader.cancel();
      return fail("That request is too large.", 413);
    }
    chunks.push(value);
  }
  try {
    return { body: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return fail("Please check the form and try again.", 400);
  }
}
