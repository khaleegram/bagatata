"use client";

import Image from "next/image";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
} from "react";
import {
  letterheadFacts,
  newLetterDraft,
  sampleLetterDraft,
  type LetterDraft,
  type LetterEdition,
} from "@/content/letterhead";
import {
  formatLetterDate,
  letterLines,
  parseInline,
  splitParagraphs,
} from "@/lib/letter-format";
import { createSignatureMask } from "@/lib/signature-mask";

const DRAFT_KEY = "bagatata-letter-draft-v1";
const SIGNATURE_KEY = "bagatata-letter-signature-v1";

/** A4 at 96 CSS px/in — mirrors the 210mm × 297mm sheet in letters.css. */
const SHEET_WIDTH = (210 / 25.4) * 96;
const SHEET_HEIGHT = (297 / 25.4) * 96;

/** Identical on server and client so hydration stays calm; replaced on mount. */
const SSR_DRAFT: LetterDraft = {
  ...sampleLetterDraft("", 2026),
  reference: "",
};

function readSavedDraft(fallback: LetterDraft): LetterDraft {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fallback;
    const record = parsed as Record<string, unknown>;
    const text = (key: keyof LetterDraft, backup: string) =>
      typeof record[key] === "string" ? (record[key] as string) : backup;
    return {
      edition: record.edition === "ivory" ? "ivory" : "dark",
      date: text("date", fallback.date),
      reference: text("reference", fallback.reference),
      recipient: text("recipient", fallback.recipient),
      subject: text("subject", fallback.subject),
      salutation: text("salutation", fallback.salutation),
      body: text("body", fallback.body),
      closing: text("closing", fallback.closing),
      signerName: text("signerName", fallback.signerName),
      signerRole: text("signerRole", fallback.signerRole),
    };
  } catch {
    return fallback;
  }
}

function Spark() {
  return (
    <svg className="lw-spark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 1.4c.95 6.25 4.35 9.65 10.6 10.6-6.25.95-9.65 4.35-10.6 10.6C11.05 16.35 7.65 12.95 1.4 12 7.65 11.05 11.05 7.65 12 1.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function LetterWriter({
  website,
  email,
}: {
  website: string;
  email: string;
}) {
  const [draft, setDraft] = useState<LetterDraft>(SSR_DRAFT);
  const [today, setToday] = useState("");
  const [signature, setSignature] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [savedNote, setSavedNote] = useState(
    "Drafts and signature stay in this browser",
  );
  const [sigError, setSigError] = useState("");
  const [overflowing, setOverflowing] = useState(false);
  const [scale, setScale] = useState(0.7);

  const stageRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* Restore the saved draft + signature once we're in the browser. */
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const now = new Date();
      const todayText = formatLetterDate(now);
      setToday(todayText);
      setDraft(readSavedDraft(sampleLetterDraft(todayText, now.getFullYear())));

      try {
        const savedSignature = window.localStorage.getItem(SIGNATURE_KEY);
        if (
          savedSignature &&
          savedSignature.startsWith("data:image/png;base64,")
        ) {
          setSignature(savedSignature);
        }
      } catch {
        /* Storage blocked — a signature can still be added for this session. */
      }
      setLoaded(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  /* Fit the A4 preview inside the preview column and the viewport. */
  useEffect(() => {
    const stage = stageRef.current;
    const column = stage?.parentElement;
    if (!stage || !column) return;
    const update = () => {
      const availableWidth = column.clientWidth;
      if (!availableWidth) return;
      const byWidth = availableWidth / SHEET_WIDTH;
      const byHeight = (window.innerHeight - 190) / SHEET_HEIGHT;
      const next = Math.min(1, Math.max(0.2, Math.min(byWidth, byHeight)));
      setScale(Number(next.toFixed(4)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(column);
    window.addEventListener("resize", update);
    if (document.fonts) document.fonts.ready.then(update).catch(() => {});
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  /* One-page check: does the letter overflow the printable body area? */
  useEffect(() => {
    const element = letterRef.current;
    if (!element) return;
    const check = () =>
      setOverflowing(element.scrollHeight > element.clientHeight + 2);
    check();
    const frame = window.requestAnimationFrame(check);
    if (document.fonts) document.fonts.ready.then(check).catch(() => {});
    return () => window.cancelAnimationFrame(frame);
  }, [draft, signature, loaded]);

  function applyDraft(next: LetterDraft) {
    setDraft(next);
    if (!loaded) return;
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      setSavedNote("Drafts and signature stay in this browser");
    } catch {
      setSavedNote("Couldn’t save — browser storage is full or blocked");
    }
  }

  function updateField<K extends keyof LetterDraft>(
    key: K,
    value: LetterDraft[K],
  ) {
    applyDraft({ ...draft, [key]: value });
  }

  function setEdition(edition: LetterEdition) {
    applyDraft({ ...draft, edition });
  }

  function loadSample() {
    const now = new Date();
    applyDraft({
      ...sampleLetterDraft(
        today || formatLetterDate(now),
        now.getFullYear(),
      ),
      edition: draft.edition,
    });
  }

  function startNewLetter() {
    applyDraft({
      ...newLetterDraft(today || formatLetterDate(new Date())),
      edition: draft.edition,
    });
  }

  function openSignaturePicker() {
    setSigError("");
    fileInputRef.current?.click();
  }

  async function handleSignatureFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setSigError("");
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      setSigError("Use a PNG (JPG or WebP also work) image of your signature.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setSigError("That image is over 2 MB. Use a smaller PNG.");
      return;
    }
    try {
      const mask = await createSignatureMask(file);
      setSignature(mask);
      try {
        window.localStorage.setItem(SIGNATURE_KEY, mask);
      } catch {
        setSigError(
          "Signature added for this session, but this browser couldn’t save it.",
        );
      }
    } catch {
      setSigError(
        "Couldn’t read that image. Try a PNG of your signature on a white or transparent background.",
      );
    }
  }

  function removeSignature() {
    setSignature("");
    setSigError("");
    try {
      window.localStorage.removeItem(SIGNATURE_KEY);
    } catch {
      /* Storage blocked — nothing to clear. */
    }
  }

  const recipientLines = useMemo(
    () => letterLines(draft.recipient),
    [draft.recipient],
  );
  const paragraphs = useMemo(() => splitParagraphs(draft.body), [draft.body]);
  const contactLine = useMemo(
    () => [email, website].filter(Boolean).join("  ·  "),
    [email, website],
  );
  const hasSignature = signature.length > 0;
  const signatureStyle = {
    "--lw-sig": `url("${signature}")`,
  } as CSSProperties;

  return (
    <div className="lw">
      <div className="lw-form">
        <div className="lw-bar adm-card">
          <div className="lw-bar-group">
            <span className="lw-bar-label">Edition</span>
            <div className="lw-seg" role="group" aria-label="Letterhead edition">
              <button
                type="button"
                aria-pressed={draft.edition === "dark"}
                onClick={() => setEdition("dark")}
              >
                Dark
              </button>
              <button
                type="button"
                aria-pressed={draft.edition === "ivory"}
                onClick={() => setEdition("ivory")}
              >
                Ivory
              </button>
            </div>
          </div>
          <p className="lw-bar-note" role="status">
            {savedNote}
          </p>
          <div className="lw-bar-actions">
            <button
              type="button"
              className="adm-ghost lw-small-btn"
              onClick={loadSample}
            >
              Use sample
            </button>
            <button
              type="button"
              className="adm-ghost lw-small-btn"
              onClick={startNewLetter}
            >
              New letter
            </button>
            <button
              type="button"
              className="adm-button lw-print-btn"
              onClick={() => window.print()}
            >
              Print / Save PDF
            </button>
          </div>
        </div>

        <fieldset className="adm-card lw-fieldset">
          <legend>
            <span className="lw-num" aria-hidden="true">
              1
            </span>
            Recipient &amp; reference
          </legend>
          <div className="lw-grid-2">
            <div className="lw-field">
              <label htmlFor="lw-date">Date</label>
              <input
                id="lw-date"
                type="text"
                value={draft.date}
                onChange={(event) => updateField("date", event.target.value)}
                placeholder="26 December 2026"
                maxLength={40}
              />
            </div>
            <div className="lw-field">
              <label htmlFor="lw-reference">Our reference</label>
              <input
                id="lw-reference"
                type="text"
                value={draft.reference}
                onChange={(event) =>
                  updateField("reference", event.target.value)
                }
                placeholder="BTL/2026/001"
                maxLength={40}
              />
            </div>
          </div>

          <div className="lw-field">
            <label htmlFor="lw-recipient">Recipient</label>
            <p className="lw-hint" id="lw-recipient-hint">
              One line each — name, role, organisation, address.
            </p>
            <textarea
              id="lw-recipient"
              aria-describedby="lw-recipient-hint"
              rows={4}
              value={draft.recipient}
              onChange={(event) => updateField("recipient", event.target.value)}
              placeholder={"Recipient name\nRole\nOrganisation\nAddress"}
            />
          </div>

          <div className="lw-field">
            <label htmlFor="lw-subject">Subject</label>
            <p className="lw-hint" id="lw-subject-hint">
              Wrap words in single *asterisks* to print them in gold.
            </p>
            <input
              id="lw-subject"
              type="text"
              aria-describedby="lw-subject-hint"
              value={draft.subject}
              onChange={(event) => updateField("subject", event.target.value)}
              placeholder="Re: …"
              maxLength={140}
            />
          </div>
        </fieldset>

        <fieldset className="adm-card lw-fieldset">
          <legend>
            <span className="lw-num" aria-hidden="true">
              2
            </span>
            The letter
          </legend>
          <div className="lw-field">
            <label htmlFor="lw-salutation">Salutation</label>
            <input
              id="lw-salutation"
              type="text"
              value={draft.salutation}
              onChange={(event) =>
                updateField("salutation", event.target.value)
              }
              placeholder="Dear …"
              maxLength={120}
            />
          </div>

          <div className="lw-field">
            <label htmlFor="lw-body">Body</label>
            <p className="lw-hint" id="lw-body-hint">
              Blank line starts a new paragraph. Wrap words in **double
              asterisks** for bold.
            </p>
            <textarea
              id="lw-body"
              className="lw-body-input"
              aria-describedby="lw-body-hint"
              rows={14}
              value={draft.body}
              onChange={(event) => updateField("body", event.target.value)}
              placeholder="Write your letter…"
            />
          </div>

          <div className="lw-grid-2">
            <div className="lw-field">
              <label htmlFor="lw-closing">Closing</label>
              <input
                id="lw-closing"
                type="text"
                value={draft.closing}
                onChange={(event) => updateField("closing", event.target.value)}
                maxLength={60}
              />
            </div>
            <div className="lw-field">
              <label htmlFor="lw-signer-name">Signer name</label>
              <input
                id="lw-signer-name"
                type="text"
                value={draft.signerName}
                onChange={(event) =>
                  updateField("signerName", event.target.value)
                }
                placeholder="Your full name"
                maxLength={80}
              />
            </div>
          </div>

          <div className="lw-field">
            <label htmlFor="lw-signer-role">Signer role</label>
            <input
              id="lw-signer-role"
              type="text"
              value={draft.signerRole}
              onChange={(event) =>
                updateField("signerRole", event.target.value)
              }
              maxLength={100}
            />
          </div>
        </fieldset>

        <fieldset className="adm-card lw-fieldset">
          <legend>
            <span className="lw-num" aria-hidden="true">
              3
            </span>
            Signature
          </legend>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleSignatureFile}
            hidden
            aria-label="Upload signature image"
          />
          {hasSignature ? (
            <div className="lw-sig-panel">
              <div className="lw-sig-thumb" aria-hidden="true">
                <span className="lw-sig-mask" style={signatureStyle} />
              </div>
              <div className="lw-sig-copy">
                <p>
                  Your signature sits above your name on the letter. It stays
                  saved in this browser for future letters until you remove it.
                </p>
                <div className="lw-btn-row">
                  <button
                    type="button"
                    className="adm-ghost lw-small-btn"
                    onClick={openSignaturePicker}
                  >
                    Replace signature
                  </button>
                  <button
                    type="button"
                    className="adm-ghost lw-small-btn"
                    onClick={removeSignature}
                  >
                    Remove · leave space
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="lw-sig-empty">
              <p>
                Optional. Leave it as a clean space above your name, or upload a
                PNG of your signature (white or transparent background) to
                apply it on top.
              </p>
              <button
                type="button"
                className="adm-button lw-small-btn"
                onClick={openSignaturePicker}
              >
                Add signature
              </button>
            </div>
          )}
          <p className="lw-error" role="alert">
            {sigError}
          </p>
        </fieldset>
      </div>

      <div className="lw-preview-col">
        <div className="lw-preview-head">
          <span className="lw-preview-title">
            <span className="lw-preview-dot" aria-hidden="true" />
            Live preview
          </span>
          <span
            className={`lw-fit${overflowing ? " is-over" : ""}`}
            role="status"
          >
            {overflowing
              ? "Too long — clipped when printed"
              : "Fits one A4 page"}
          </span>
        </div>

        <div className="lw-stage" ref={stageRef}>
          <div
            className="lw-stage-inner"
            style={{
              width: Math.round(SHEET_WIDTH * scale),
              height: Math.round(SHEET_HEIGHT * scale),
            }}
          >
            <article
              className="lw-sheet"
              data-edition={draft.edition}
              aria-label="Letter preview — this is exactly what prints"
              style={{ transform: `scale(${scale})` }}
            >
              <div className="lw-bg" aria-hidden="true">
                <div className="lw-bg-glow" />
                <div className="lw-bg-grid" />
                <div className="lw-bg-orbit lw-bg-orbit-1" />
                <div className="lw-bg-orbit lw-bg-orbit-2" />
                <div className="lw-bg-bottom" />
                <div className="lw-bg-grain" />
                <div className="lw-watermark">
                  <svg viewBox="0 0 400 400" fill="none">
                    <ellipse
                      cx="200"
                      cy="200"
                      rx="194"
                      ry="86"
                      transform="rotate(-27 200 200)"
                      stroke="currentColor"
                      strokeWidth="0.7"
                    />
                    <ellipse
                      cx="200"
                      cy="200"
                      rx="186"
                      ry="74"
                      transform="rotate(38 200 200)"
                      stroke="currentColor"
                      strokeWidth="0.55"
                      strokeDasharray="1.2 5"
                    />
                    <ellipse
                      cx="200"
                      cy="200"
                      rx="160"
                      ry="160"
                      stroke="currentColor"
                      strokeWidth="0.45"
                    />
                    <circle cx="70" cy="292" r="2.4" fill="currentColor" />
                    <circle cx="341" cy="131" r="2" fill="currentColor" />
                  </svg>
                  <Image
                    src="/brand/ribbon-b-primary.png"
                    alt=""
                    width={1254}
                    height={1254}
                    sizes="320px"
                    loading="eager"
                  />
                </div>
              </div>

              <span className="lw-corner lw-corner-tl" aria-hidden="true" />
              <span className="lw-corner lw-corner-tr" aria-hidden="true" />
              <span className="lw-corner lw-corner-bl" aria-hidden="true" />
              <span className="lw-corner lw-corner-br" aria-hidden="true" />

              <header className="lw-head">
                <div className="lw-lockup">
                  <span className="lw-mark-wrap">
                    <span className="lw-mark">
                      <Image
                        src="/brand/ribbon-b-primary.png"
                        alt="Bagatata ribbon B mark"
                        width={1254}
                        height={1254}
                        sizes="64px"
                        loading="eager"
                      />
                    </span>
                  </span>
                  <span className="lw-brand-type">
                    <span className="lw-brand-name">
                      {letterheadFacts.brand.toUpperCase()}
                    </span>
                    <span className="lw-brand-sub">
                      Technologies Limited
                    </span>
                  </span>
                </div>
                <div className="lw-meta">
                  <span className="lw-meta-line">
                    <span className="lw-meta-dot" aria-hidden="true" />
                    {letterheadFacts.headerLocation}
                  </span>
                  <span className="lw-meta-line">
                    Est. {letterheadFacts.established} ·{" "}
                    {letterheadFacts.registration}
                  </span>
                </div>
              </header>

              <div className="lw-masthead" aria-hidden="true">
                <div className="lw-rule" />
                <div className="lw-scale" />
              </div>

              <div className="lw-doc-label" aria-hidden="true">
                <span>
                  <Spark />
                  Correspondence
                </span>
                <span>{letterheadFacts.descriptor}</span>
              </div>

              <div className="lw-letter" ref={letterRef}>
                {(draft.date.trim() || draft.reference.trim()) && (
                  <div className="lw-letter-meta">
                    <span>{draft.date}</span>
                    <span>
                      {draft.reference.trim()
                        ? `Our ref: ${draft.reference}`
                        : ""}
                    </span>
                  </div>
                )}

                {recipientLines.length > 0 && (
                  <div className="lw-recipient">
                    <span className="lw-to">To</span>
                    {recipientLines.map((line, index) => (
                      <div key={`${index}-${line}`}>{line}</div>
                    ))}
                  </div>
                )}

                {draft.subject.trim() && (
                  <h2 className="lw-subject">
                    {parseInline(draft.subject, "*").map((segment, index) =>
                      segment.mark ? (
                        <span className="lw-accent" key={index}>
                          {segment.text}
                        </span>
                      ) : (
                        <span key={index}>{segment.text}</span>
                      ),
                    )}
                  </h2>
                )}

                {draft.salutation.trim() && <p>{draft.salutation}</p>}

                {paragraphs.map((paragraph, index) => (
                  <p key={index}>
                    {parseInline(paragraph, "**").map((segment, segIndex) =>
                      segment.mark ? (
                        <strong key={segIndex}>{segment.text}</strong>
                      ) : (
                        <span key={segIndex}>{segment.text}</span>
                      ),
                    )}
                  </p>
                ))}

                <div className="lw-signoff">
                  {draft.closing.trim() && <p>{draft.closing}</p>}
                  {hasSignature ? (
                    <div className="lw-signature-slot">
                      <span
                        className="lw-signature"
                        role="img"
                        aria-label="Signature"
                        style={signatureStyle}
                      />
                    </div>
                  ) : (
                    <div className="lw-signature-space" aria-hidden="true" />
                  )}
                  {draft.signerName.trim() && (
                    <p className="lw-signer-name">{draft.signerName}</p>
                  )}
                  {draft.signerRole.trim() && (
                    <p className="lw-signer-role">{draft.signerRole}</p>
                  )}
                </div>
              </div>

              <footer className="lw-foot">
                <div className="lw-foot-rule" aria-hidden="true" />
                <div className="lw-foot-row">
                  <div>
                    <div className="lw-foot-legal">
                      {letterheadFacts.legalName}
                    </div>
                    <div className="lw-foot-fine">
                      {letterheadFacts.registration} · {letterheadFacts.address}
                    </div>
                  </div>
                  <div className="lw-foot-right">
                    <div className="lw-foot-tag">
                      <Spark />
                      <span>
                        {letterheadFacts.taglineLead}{" "}
                        <span className="lw-accent">
                          {letterheadFacts.taglineAccent}
                        </span>
                      </span>
                    </div>
                    {contactLine && (
                      <div className="lw-foot-contact">{contactLine}</div>
                    )}
                  </div>
                </div>
              </footer>
            </article>
          </div>
        </div>

        <p className="lw-preview-note">
          Print dialog: A4 · 100% scale · margins none · Save as PDF
        </p>
      </div>
    </div>
  );
}
