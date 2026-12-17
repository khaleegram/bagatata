import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { dbIsConfigured } from "@/lib/db";
import { listPackClaims } from "@/lib/topics";
import { releaseTopicPack } from "../actions";

export const dynamic = "force-dynamic";

const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Lagos",
});

function whatsappDigits(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("0") && digits.length === 11
    ? `234${digits.slice(1)}`
    : digits;
}

export default async function TopicClaimsPage() {
  await requireAdmin();
  if (!dbIsConfigured())
    return (
      <div className="adm-narrow">
        <h1>Topic claims</h1>
        <p className="adm-card adm-notice">No database is connected.</p>
      </div>
    );
  const packs = await listPackClaims();
  const claimed = packs.filter((pack) => pack.claimedAt);

  return (
    <>
      <div className="adm-head">
        <div>
          <span className="adm-eyebrow">Bagatata admin</span>
          <h1>Topic claims</h1>
        </div>
      </div>
      <nav className="adm-tabs" aria-label="Admin sections">
        <Link href="/admin">Project enquiries</Link>
        <Link href="/admin/topics" aria-current="page">
          Topic claims
        </Link>
      </nav>
      <p className="adm-notice">
        {claimed.length} of {packs.length} packs claimed. Each claim is a warm
        lead: message them on WhatsApp.
      </p>
      <ul className="adm-list">
        {packs.map((pack) => (
          <li key={pack.id}>
            <div className="adm-card adm-row">
              <span className="adm-row-main">
                <strong>
                  Pack {String(pack.id).padStart(2, "0")}{" "}
                  <small>
                    ({pack.track === "cyber" ? "Cyber" : "Software Eng."})
                  </small>
                </strong>
                {pack.claimedAt ? (
                  <span>
                    {pack.name} · {pack.claimedTrack} ·{" "}
                    <time dateTime={pack.claimedAt}>
                      {date.format(new Date(pack.claimedAt))}
                    </time>
                  </span>
                ) : (
                  <span>Available</span>
                )}
              </span>
              <span className="adm-row-meta">
                {pack.claimedAt && pack.whatsapp ? (
                  <>
                    <code>{pack.code}</code>
                    <a
                      className="adm-button"
                      href={`https://wa.me/${whatsappDigits(pack.whatsapp)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp {pack.whatsapp}
                    </a>
                    <details className="adm-danger">
                      <summary>Release pack</summary>
                      <p>
                        Makes it claimable again. The student has already seen
                        these topics, so only do this for a mistaken claim.
                      </p>
                      <form action={releaseTopicPack}>
                        <input type="hidden" name="id" value={pack.id} />
                        <button
                          className="adm-button adm-button-danger"
                          type="submit"
                        >
                          Release
                        </button>
                      </form>
                    </details>
                  </>
                ) : (
                  <span className="adm-badge">Open</span>
                )}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
