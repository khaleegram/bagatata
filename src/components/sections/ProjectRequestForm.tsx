"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { FypScene } from "./FypScene";
import {
  fypCopy,
  fypServices,
  fypStages,
  type FypServiceId,
} from "@/content/final-year";
import "@/styles/contact.css";
import "@/styles/final-year.css";

export function ProjectRequestForm({ configured }: { configured: boolean }) {
  const [service, setService] = useState<FypServiceId | "">("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");
  const successHeading = useRef<HTMLHeadingElement>(null);
  const selected = fypServices.find((item) => item.id === service);
  // Research has no sub-options, so the numbering shifts up by one.
  const hasDetail = (selected?.options.length ?? 0) > 0;
  const step = (n: number) => (hasDetail ? n : n - 1);

  useEffect(() => {
    if (status === "sent") successHeading.current?.focus();
  }, [status]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured || status === "sending") return;
    const form = event.currentTarget;
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/final-year-projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (!response.ok || result?.sent !== true) {
        setStatus("error");
        setMessage(
          typeof result?.error === "string"
            ? result.error
            : fypCopy.errorMessage,
        );
        return;
      }
      setReference(String(result.reference ?? ""));
      form.reset();
      setService("");
      setStatus("sent");
    } catch {
      setStatus("error");
      setMessage(fypCopy.errorMessage);
    }
  }

  const content =
    status === "sent" ? (
      <div className="fyp-card fyp-success" id="request">
        <span className="fyp-tick" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="m5 12 4 4L19 6" />
          </svg>
        </span>
        <h2 ref={successHeading} tabIndex={-1}>
          {fypCopy.successHeading}
        </h2>
        <p>{fypCopy.successBody}</p>
        <p className="fyp-ref-label">Your reference</p>
        <p className="fyp-ref">{reference}</p>
        <button
          type="button"
          className="fyp-again"
          onClick={() => setStatus("idle")}
        >
          Send another request
        </button>
      </div>
    ) : (
      <form
        className="fyp-card fyp-form"
        id="request"
        onSubmit={submit}
        aria-label="Final year project request"
      >
        <h2 className="fyp-form-title">{fypCopy.formHeading}</h2>
        {!configured && (
          <p className="fyp-unavailable" role="note">
            {fypCopy.unavailable}
          </p>
        )}
        <fieldset disabled={!configured || status === "sending"}>
          <fieldset className="fyp-group">
            <legend>
              <b>1</b>Choose a service
            </legend>
            <div className="fyp-rows">
              {fypServices.map((item) => (
                <label className="fyp-row" key={item.id}>
                  <input
                    type="radio"
                    name="service"
                    value={item.id}
                    required
                    checked={service === item.id}
                    onChange={() => setService(item.id)}
                  />
                  <span className="fyp-icon" aria-hidden="true">
                    <ServiceGlyph id={item.id} />
                  </span>
                  <span className="fyp-radio" aria-hidden="true" />
                  <span className="fyp-row-text">
                    <strong>{item.title}</strong>
                    <small>{item.summary}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {selected && (
            <>
              {hasDetail && (
                <fieldset className="fyp-group">
                  <legend>
                    <b>2</b>
                    {selected.detailLabel}
                  </legend>
                  <div className="fyp-chips" key={selected.id}>
                    {selected.options.map((option) => (
                      <Chip name="serviceDetail" value={option} key={option} />
                    ))}
                  </div>
                </fieldset>
              )}

              <fieldset className="fyp-group">
                <legend>
                  <b>{step(3)}</b>Where are you with the project?
                </legend>
                <div className="fyp-chips">
                  {fypStages.map((stage) => (
                    <Chip name="stage" value={stage} key={stage} />
                  ))}
                </div>
              </fieldset>

              <fieldset className="fyp-group">
                <legend>
                  <b>{step(4)}</b>Your details
                </legend>
                <div className="fyp-grid">
                  <Field
                    id="name"
                    label="Full name"
                    autoComplete="name"
                    max={100}
                  />
                  <Field
                    id="whatsapp"
                    label="WhatsApp number"
                    type="tel"
                    autoComplete="tel"
                    max={20}
                    placeholder="+234 800 000 0000"
                  />
                  <Field
                    id="email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    max={254}
                  />
                  <Field id="university" label="University" max={150} />
                  <Field id="department" label="Department" max={150} />
                  <Field id="programme" label="Programme" max={150} />
                </div>
                <div className="form-field fyp-deadline">
                  <label htmlFor="deadline">
                    Project deadline <small>Optional</small>
                  </label>
                  <input
                    id="deadline"
                    name="deadline"
                    inputMode="numeric"
                    placeholder="DD/MM/YYYY"
                    pattern="\d{1,2}[/.\-]\d{1,2}[/.\-]\d{4}"
                    maxLength={10}
                    autoComplete="off"
                  />
                </div>
              </fieldset>

              <fieldset className="fyp-group">
                <legend>
                  <b>{step(5)}</b>About your project
                </legend>
                <div className="form-field">
                  <label htmlFor="description">
                    Describe it briefly <span>*</span>
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    required
                    minLength={20}
                    maxLength={3000}
                    rows={5}
                    aria-describedby="description-hint"
                  />
                  <p className="form-hint" id="description-hint">
                    Your topic, what it should do or cover, and any requirements
                    from your supervisor.
                  </p>
                </div>
              </fieldset>

              <div className="honeypot" aria-hidden="true">
                <label htmlFor="website">Leave this empty</label>
                <input
                  id="website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <label className="fyp-consent">
                <input type="checkbox" name="consent" required />
                <span>
                  I’m happy for Bagatata to contact me about this request.{" "}
                  <Link href="/privacy">Privacy notice</Link>
                </span>
              </label>
              <button
                type="submit"
                className="button button-gold fyp-submit"
                disabled={!configured || status === "sending"}
              >
                {status === "sending" ? "Sending…" : "Send request"}
                <span>
                  <Arrow />
                </span>
              </button>
            </>
          )}
        </fieldset>
        <p
          className={`form-status ${status}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {message}
        </p>
      </form>
    );

  return (
    <div className="container fyp-layout">
      <div className="fyp-side">
        <div className="fyp-preview">
          <FypScene scene={service || "idle"} />
        </div>
        <aside className="fyp-aside" aria-labelledby="fyp-next">
          <h2 id="fyp-next">{fypCopy.stepsHeading}</h2>
          <ol>
            {fypCopy.steps.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <p className="fyp-note">{fypCopy.note}</p>
        </aside>
      </div>
      {content}
    </div>
  );
}

function ServiceGlyph({ id }: { id: FypServiceId }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {id === "software" && <path d="m8 8-4 4 4 4m8-8 4 4-4 4M13.5 5l-3 14" />}
      {id === "documentation" && (
        <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />
      )}
      {id === "research" && (
        <>
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-4.5-4.5M9 12.5v-2m2 2V8m2 4.5v-1" />
        </>
      )}
    </svg>
  );
}

function Chip({ name, value }: { name: string; value: string }) {
  return (
    <label className="fyp-chip">
      <input type="radio" name={name} value={value} required />
      <span>{value}</span>
    </label>
  );
}

function Field({
  id,
  label,
  type = "text",
  max,
  autoComplete,
  placeholder,
}: {
  id: string;
  label: string;
  type?: string;
  max: number;
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <div className="form-field">
      <label htmlFor={id}>
        {label} <span>*</span>
      </label>
      <input
        id={id}
        name={id}
        type={type}
        required
        maxLength={max}
        autoComplete={autoComplete}
        placeholder={placeholder}
      />
    </div>
  );
}
