import Link from "next/link";
import { enquiryStatuses, statusLabel } from "@/content/enquiry-status";
import { requireAdmin } from "@/lib/admin-auth";
import { dbIsConfigured } from "@/lib/db";
import { listEnquiries, statusCounts } from "@/lib/enquiries";
import { logout } from "./actions";

export const dynamic = "force-dynamic";

const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Lagos",
});

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  await requireAdmin();
  const { status, q } = await searchParams;

  if (!dbIsConfigured())
    return (
      <div className="adm-narrow">
        <h1>Project enquiries</h1>
        <p className="adm-card adm-notice">
          No database is connected. Set <code>DATABASE_URL</code> to your Neon
          connection string to start saving enquiries.
        </p>
      </div>
    );

  const [counts, rows] = await Promise.all([
    statusCounts(),
    listEnquiries({ status, q }),
  ]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const href = (next: { status?: string }) => {
    const params = new URLSearchParams();
    if (next.status) params.set("status", next.status);
    if (q) params.set("q", q);
    const query = params.toString();
    return query ? `/admin?${query}` : "/admin";
  };

  return (
    <>
      <div className="adm-head">
        <div>
          <span className="adm-eyebrow">Bagatata admin</span>
          <h1>Project enquiries</h1>
        </div>
        <form action={logout}>
          <button className="adm-ghost" type="submit">
            Sign out
          </button>
        </form>
      </div>

      <nav className="adm-tabs" aria-label="Admin sections">
        <Link href="/admin" aria-current="page">
          Project enquiries
        </Link>
        <Link href="/admin/topics">Topic claims</Link>
      </nav>

      <div className="adm-stats">
        <div className="adm-card">
          <strong>{total}</strong>
          <span>Total enquiries</span>
        </div>
        <div className="adm-card">
          <strong>{counts.new ?? 0}</strong>
          <span>Awaiting review</span>
        </div>
        <div className="adm-card">
          <strong>
            {(counts.consultation ?? 0) + (counts.quotation_sent ?? 0)}
          </strong>
          <span>In conversation</span>
        </div>
        <div className="adm-card">
          <strong>{(counts.accepted ?? 0) + (counts.in_progress ?? 0)}</strong>
          <span>Active projects</span>
        </div>
      </div>

      <form className="adm-search" role="search" action="/admin">
        {status && <input type="hidden" name="status" value={status} />}
        <label className="sr-only" htmlFor="q">
          Search by reference, name, email, phone or university
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Search reference, name, email, phone…"
          maxLength={100}
        />
        <button className="adm-button" type="submit">
          Search
        </button>
      </form>

      <nav className="adm-filters" aria-label="Filter by status">
        <Link href={href({})} aria-current={!status ? "true" : undefined}>
          All <small>{total}</small>
        </Link>
        {enquiryStatuses.map((s) => (
          <Link
            key={s.id}
            href={href({ status: s.id })}
            aria-current={status === s.id ? "true" : undefined}
          >
            {s.label} <small>{counts[s.id] ?? 0}</small>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="adm-card adm-notice">
          {total === 0
            ? "No enquiries yet. They’ll appear here as soon as someone submits the form."
            : "Nothing matches that filter."}
        </p>
      ) : (
        <ul className="adm-list">
          {rows.map((row) => (
            <li key={row.reference}>
              <Link
                href={`/admin/${row.reference}`}
                className="adm-card adm-row"
              >
                <span className="adm-row-main">
                  <strong>{row.name}</strong>
                  <span>
                    {row.service} · {row.university}
                  </span>
                </span>
                <span className="adm-row-meta">
                  <span className={`adm-badge s-${row.status}`}>
                    {statusLabel(row.status)}
                  </span>
                  <code>{row.reference}</code>
                  <time dateTime={row.createdAt}>
                    {date.format(new Date(row.createdAt))}
                  </time>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
