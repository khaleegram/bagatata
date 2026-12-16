# Final-year project portal

Entry point: `/final-year-projects` (for the flyer QR code).

## Built (v1 intake)
- Conditional, mobile-first request form (service → service-specific options → stage → contact/academic details).
- `POST /api/final-year-projects`: origin check, size cap, honeypot, server-side validation against fixed option lists, rate limit (shared with the contact form), reference number `BGT-FYP-YYMMDD-XXXXX`.
- Delivery by email via Resend (same `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` as the contact form). Without them the form is disabled and says so; nothing is faked.
- The reference number is shown to the student and is in the email subject.

## Not built (needs decisions/credentials)
- **Database + admin dashboard** (statuses New → … → Completed, notes, quotations): needs a Postgres provider (e.g. via the Vercel Marketplace), an auth choice for admins, and a schema. Until then the inbox is the record, so "retrieve by reference" means searching the email subject.
- **Document uploads**: need private object storage with signed URLs and upload validation; do not use public URLs.
- **WhatsApp alerts**: need a WhatsApp Business API account.
- **Privacy/retention policy**: `/privacy` has a draft paragraph; retention periods need to be decided and legally reviewed.

## Copy decisions
- The flyer text lists "cybersecurity" under software development; the site copy omits it, per AGENTS.md (cybersecurity is not an established Bagatata service).
- Page copy states no payment is requested via the form and adds an academic-integrity line.
