import Link from "next/link";
import { notFound } from "next/navigation";
import { enquiryStatuses, statusLabel } from "@/content/enquiry-status";
import { requireAdmin } from "@/lib/admin-auth";
import { dbIsConfigured } from "@/lib/db";
import { getEnquiry } from "@/lib/enquiries";
import { addNote, removeEnquiry, updateStatus } from "../actions";

export const dynamic = "force-dynamic";

const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Lagos",
});

/** Nigerian numbers are often typed as 080…; wa.me needs the country code. */
function whatsappDigits(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11)
    return `234${digits.slice(1)}`;
  return digits;
}

export default async function EnquiryPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  await requireAdmin();
  if (!dbIsConfigured()) notFound();
  const { reference } = await params;
  const found = await getEnquiry(decodeURIComponent(reference));
  if (!found) notFound();
  const { enquiry: e, events } = found;

  const details: [string, string][] = [
    [
      "Service",
      e.serviceDetail ? `${e.service} — ${e.serviceDetail}` : e.service,
    ],
    ["Project stage", e.stage],
    [
      "Deadline",
      e.deadline ? e.deadline.split("-").reverse().join("/") : "Not given",
    ],
    ["University", e.university],
    ["Department", e.department],
    ["Programme", e.programme],
  ];

  return (
    <>
      <Link href="/admin" className="adm-back">
        ← All enquiries
      </Link>
      <div className="adm-head">
        <div>
          <span className="adm-eyebrow">
            <code>{e.reference}</code> · {date.format(new Date(e.createdAt))}
          </span>
          <h1>{e.name}</h1>
        </div>
        <span className={`adm-badge s-${e.status}`}>
          {statusLabel(e.status)}
        </span>
      </div>

      <div className="adm-detail">
        <div className="adm-stack">
          <section className="adm-card">
            <h2>Contact</h2>
            <div className="adm-actions">
              <a
                className="adm-button"
                href={`https://wa.me/${whatsappDigits(e.whatsapp)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp {e.whatsapp}
              </a>
              <a className="adm-ghost" href={`mailto:${e.email}`}>
                {e.email}
              </a>
            </div>
          </section>

          <section className="adm-card">
            <h2>Project</h2>
            <dl className="adm-dl">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <h3>Description</h3>
            <p className="adm-pre">{e.description}</p>
          </section>
        </div>

        <div className="adm-stack">
          <form action={updateStatus} className="adm-card">
            <h2>Status</h2>
            <input type="hidden" name="reference" value={e.reference} />
            <label className="sr-only" htmlFor="status">
              Status
            </label>
            <select id="status" name="status" defaultValue={e.status}>
              {enquiryStatuses.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <button className="adm-button" type="submit">
              Update status
            </button>
          </form>

          <form action={addNote} className="adm-card">
            <h2>Internal note</h2>
            <input type="hidden" name="reference" value={e.reference} />
            <label className="sr-only" htmlFor="note">
              Note
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              maxLength={2000}
              required
              placeholder="Call summary, agreed scope, next step…"
            />
            <button className="adm-button" type="submit">
              Add note
            </button>
          </form>

          <section className="adm-card">
            <h2>Activity</h2>
            <ol className="adm-timeline">
              {events.map((event) => (
                <li key={event.id} className={`k-${event.kind}`}>
                  <time dateTime={event.createdAt}>
                    {date.format(new Date(event.createdAt))}
                  </time>
                  <p className="adm-pre">{event.detail}</p>
                </li>
              ))}
            </ol>
          </section>

          <details className="adm-card adm-danger">
            <summary>Delete this enquiry</summary>
            <p>
              Permanently removes the enquiry and its notes. Use this for a
              student’s data-removal request. This can’t be undone.
            </p>
            <form action={removeEnquiry}>
              <input type="hidden" name="reference" value={e.reference} />
              <button className="adm-button adm-button-danger" type="submit">
                Delete permanently
              </button>
            </form>
          </details>
        </div>
      </div>
    </>
  );
}
