# Bagatata Technologies Limited — Letterhead & Letter writer

Print-ready A4 stationery in the website's dark-gold design language: the approved ribbon-B lockup, Archivo / Inter / JetBrains Mono / Space Grotesk typography, fine gold rules and ruler ticks, an orbital ghost watermark, a full-width letter body with equal side margins, and two editions — **Dark** (signature) and **Ivory** (ink-friendly print).

There are two ways to use it:

1. **Admin letter writer (recommended)** — sign in at `/admin/letters` on the Bagatata site, draft the letter, upload your signature PNG, print or save an A4 PDF (long letters paginate automatically).
2. **Standalone file** — open `letterhead/index.html` in Chrome or Edge; fully self-contained, no server needed.

Brand details printed on both: **Bagatata Technologies Limited · RC 9936491 · Est. 2026 · Minister Hill, Zuba, Abuja** (stationery address supplied by the founder) · `Ideas. Products. Real impact.`

## Admin letter writer — `/admin/letters`

Sign in to `/admin` with the `ADMIN_PASSWORD`, then open **Letter writer** in the admin sidebar.

- **Live A4 preview** beside the form — exactly what prints, scaled to fit your screen.
- **Fields**: edition (Dark / Ivory), date, recipient block, subject, salutation, body, closing, signer name and role. No reference line.
  - Formal letter layout: date aligned right, recipient block (no “To” label), subject printed centred in capitals, then salutation, body and sign-off.
  - Blank line in the body starts a new paragraph.
  - `**double asterisks**` in the body → bold.
  - `*single asterisks*` in the subject → gold accent.
- **Signature** (`Add signature`): upload a PNG (JPG/WebP also accepted, max 2 MB) — white or transparent background both work. The image is converted into an ink mask that prints **warm gold on the Dark edition** and **dark ink on the Ivory edition**, sitting above your name. It is remembered in this browser for future letters; **Remove · leave space** returns to a clean unsigned space. With no signature, the letter prints with blank signing space.
- **Drafts autosave** in this browser only (`localStorage`) — nothing is sent to or stored on the server. **New letter** clears the form (keeps your signature); **Use sample** restores the starter letter.
- **Long letters paginate automatically**: a chip above the preview shows *1 A4 page* or *N A4 pages*. Page 1 carries the full letterhead; pages 2+ get a compact continuation masthead (`Page 2 of N`) and the same footer. Content is never clipped.
- **Print / Save PDF** prints only the page sheets — the site header, footer, admin form and controls are removed from the print layout, and each sheet prints as one A4 page.
  - In the dialog choose **Save as PDF**, **A4**, **100 % scale**, **Margins: None**, and keep **Background graphics on**.
- The footer contact line follows site configuration (`NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_CONTACT_EMAIL`); it shows the current deployment `bagatata.vercel.app` until a custom domain or public email is confirmed.

Covered by `tests/letters.spec.ts` (run with `pnpm test:db`): admin gate, formal layout + live preview formatting, autosave across reload, signature upload/tint/removal, single-page A4 PDF, multi-page flow + PDF page count, and no horizontal overflow at 320/390/768 px.

## Standalone folder — what's here

| Path | What it is |
| --- | --- |
| `index.html` | The editable letterhead. Open in Chrome or Edge. |
| `exports/bagatata-letterhead-dark.pdf` | Blank stationery, dark edition, A4, 1 page, backgrounds on. |
| `exports/bagatata-letterhead-ivory.pdf` | Blank stationery, ivory edition, A4, 1 page. |
| `exports/bagatata-letterhead-dark-sample.pdf` | Sample letter, dark edition. |
| `exports/bagatata-letterhead-ivory-sample.pdf` | Sample letter, ivory edition. |
| `exports/bagatata-letterhead-dark-300dpi.png` | 2481 × 3509 px blank background (~300 DPI) for Word / Google Docs. |
| `exports/bagatata-letterhead-ivory-300dpi.png` | 2481 × 3509 px blank background (~300 DPI) for Word / Google Docs. |
| `previews/*.png` | Quick-look renders of all four states. |
| `assets/` | The unmodified primary ribbon-B (`ribbon-b-primary.png`), webfonts and OFL licences, copied from `public/`. |
| `export.mjs` | Rebuilds every PDF, PNG and preview from `index.html`. |
| `verify.mjs` | Automated interaction, print-layout and overflow checks (12 checks). |

### Use the standalone file

1. Open `letterhead/index.html` in Chrome or Edge.
2. Pick an edition — **Dark** or **Ivory** — and **Sample letter** or **Blank**.
3. Click anywhere in the letter and type. The layout follows a formal letter: date right, recipient block, centred uppercase subject, salutation, body, sign-off. Bracketed placeholders (`[Recipient Name]`, `[Name]`, …) auto-select on click, so typing replaces them.
4. Press **Print / Save PDF** (or `Ctrl/Cmd + P`) with:
   - Destination: **Save as PDF** (or a printer)
   - Paper: **A4**
   - Margins: **None**
   - Scale: **100 %** (default)
   - Background graphics: **on** (the stylesheet requests exact colours, so it is already forced in Chromium)

Typed edits are saved only in this browser (`localStorage`) — nothing is uploaded. **Reset** restores the sample letter and clears saved edits. Long letters shrink slightly first, then flow onto extra pages (shown with page guides and a page count); nothing is clipped. For proper continuation headers use the admin letter writer.

### Which edition?

- **Dark** — the site's signature near-black and gold. Best for digital PDF, premium print on uncoated dark/heavy stock, or a head-turning first letter. A full-bleed dark page uses a lot of ink on an office printer.
- **Ivory** — warm cream from the verified brand board with dark ink and gold accents. The everyday print edition.

### Using with Word or Google Docs

Insert the matching `*-300dpi.png` as a **page background** image (Word: header, *Behind Text*, anchored to the page; set page size A4 and zero margins), then type over it. The artwork expects roughly:

- left / right text margin: 16 mm
- top text start: ~48 mm from the page edge (the first line sits below the masthead)
- bottom text limit: ~26 mm from the page edge (keep text above the footer rule)

Use the ivory PNG on white stock; use the dark PNG only if you plan to print full-bleed.

## Contact details configuration (standalone file)

The footer contact line is driven by one object at the top of the `<script>` in `letterhead/index.html`:

```js
var CONTACT_CONFIG = {
  website: "bagatata.vercel.app",
  email: "",
  phone: "",
};
```

- `website` is the current live deployment (`siteConfig.url` falls back to `https://bagatata.vercel.app`); replace it when the custom domain is confirmed.
- `email` and `phone` are intentionally **blank**: no public company email or phone has been confirmed. Do not invent one. Once a confirmed address or number exists, add it here (and set `NEXT_PUBLIC_CONTACT_EMAIL` for the admin writer) and re-export.

Verified details printed on the sheet: legal name **Bagatata Technologies Limited**, **RC 9936491**, **Est. 2026** (incorporated 14 October 2026), **Minister Hill, Zuba, Abuja** (founder-supplied stationery address).

## Re-export

From the project root (uses the repo's existing Playwright dependency):

```bash
node letterhead/export.mjs   # PDFs, 300 DPI PNGs and previews for the standalone file
node letterhead/verify.mjs   # 12 interaction / layout checks
```

## Design notes

- Tokens match `src/styles/globals.css`: `#0c0c0b` surface, `#151411` raised, `#ddb47a` accent, `#a7773d` deep gold, `#f1eee6` paper, `#1c170f` on-gold ink. Ivory uses the verified brand board (`#f4eddf` paper, `#a7773d` / `#855a26` gold, `#1f1910` ink).
- Typography: Archivo 700 for the subject line, Inter for body, JetBrains Mono for labels and metadata, Space Grotesk 600 for the `BAGATATA` wordmark — the same pairing as the site.
- The body column uses the full content width (16 mm left/right page margins, matching the masthead and footer) at 10.7 pt / 1.64.
- The ribbon-B lockup reuses `public/brand/ribbon-b-primary.png` unchanged, framed with the same visible-bounds crop as `BrandMark.tsx`.
- Small-text contrast was checked: dark ≥ 6.9:1, ivory ≥ 4.7:1 (including the warm glow area). `prefers-reduced-motion` is honoured (no ambient animation).
- Fonts are self-hosted (Archivo, Inter, JetBrains Mono, Space Grotesk) with their OFL licences in `assets/fonts/`.

## Truth and brand guardrails

- The supplied gold ribbon B is used as-is — no redraw, outline, badge or replacement.
- No invented metrics, clients, awards, certifications, partnerships, phone numbers, emails or domains. The stationery address (Minister Hill, Zuba, Abuja) was supplied by the founder; public email and phone remain config-backed and blank until confirmed.
- The sample letter copy is limited to the confirmed positioning in `COMPANY_SOURCE_OF_TRUTH.md` (Abuja-based technology company building products and custom software across the full product journey).
- Every letter states the legal name, RC number, address and the site tagline `Ideas. Products. Real impact.`
