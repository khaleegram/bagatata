# Final-year project portal

Entry point: `/final-year-projects` (for the flyer QR code).

## Built (v1 intake)

- Conditional, mobile-first request form (service → service-specific options → stage → contact/academic details).
- `POST /api/final-year-projects`: origin check, size cap, honeypot, server-side validation against fixed option lists, rate limit (shared with the contact form), reference number `BGT-FYP-YYMMDD-XXXXX`.
- Delivery by email via Resend (same `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` as the contact form). Without them the form is disabled and says so; nothing is faked.
- The reference number is shown to the student and is in the email subject.

## Database + admin (built)

- Set `DATABASE_URL` (Neon Postgres) and requests are saved to `enquiries` / `enquiry_events` (`db/schema.sql`, created automatically on first use). Email via Resend then becomes an optional notification.
- Set `ADMIN_PASSWORD` (12+ chars) to enable `/admin`: status counts, filters, search by reference/name/email/phone, enquiry detail with a WhatsApp link, status changes, internal notes, activity history, and permanent delete for data-removal requests.
- Statuses: New, Reviewing, Consultation, Quotation sent, Accepted, In progress, Completed, Rejected, Archived.
- `pnpm test:db` runs the admin end-to-end tests against an in-memory Postgres (PGlite); it never touches a real database.

## Not built (needs decisions/credentials)

- **Quotations / agreed scope** on each enquiry (notes cover it for now).
- **Document uploads**: need private object storage with signed URLs and upload validation; do not use public URLs.
- **WhatsApp alerts**: need a WhatsApp Business API account.
- **Privacy/retention policy**: `/privacy` has a draft paragraph; retention periods need to be decided and legally reviewed.

## Copy decisions

- The flyer text lists "cybersecurity" under software development; the site copy omits it, per AGENTS.md (cybersecurity is not an established Bagatata service).
- Page copy states no payment is requested via the form and adds an academic-integrity line.
