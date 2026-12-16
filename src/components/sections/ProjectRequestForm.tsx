"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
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
  const today = new Date().toISOString().slice(0, 10);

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

  if (status === "sent")
    return (
      <div className="fyp-success contact-form" id="request">
        <p className="mono">Request received</p>
        <h2 ref={successHeading} tabIndex={-1}>
          Thank you. We’ll be in touch.
        </h2>
        <p>
          Your reference number is{" "}
          <strong className="fyp-ref">{reference}</strong>. Please keep it and
          quote it when you contact us. We’ll reach you on the WhatsApp number
          or email you provided.
        </p>
        <button
          type="button"
          className="contact-another"
          onClick={() => setStatus("idle")}
        >
          Send another request <Arrow diagonal={false} />
        </button>
      </div>
    );

  return (
    <form
      className="contact-form fyp-form"
      id="request"
      onSubmit={submit}
      aria-label="Final year project request"
    >
      {!configured && (
        <div className="contact-availability" id="fyp-availability">
          <p>{fypCopy.unavailable}</p>
        </div>
      )}
      <fieldset disabled={!configured || status === "sending"}>
        <fieldset className="project-type-options">
          <legend>
            1. Which service do you need? <span>Required</span>
          </legend>
          <div className="fyp-services">
            {fypServices.map((item) => (
              <label className="project-type-choice" key={item.id}>
                <input
                  type="radio"
                  name="service"
                  value={item.id}
                  required
                  checked={service === item.id}
                  onChange={() => setService(item.id)}
                />
                <span>
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="m4 8 3 3 5-6" />
                  </svg>
                  <b>{item.title}</b>
                  <small>{item.summary}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {selected && (
          <>
            <fieldset className="project-type-options">
              <legend>
                2. {selected.detailLabel} <span>Required</span>
              </legend>
              <div className="fyp-options" key={selected.id}>
                {selected.options.map((option) => (
                  <label className="project-type-choice" key={option}>
                    <input
                      type="radio"
                      name="serviceDetail"
                      value={option}
                      required
                    />
                    <span>
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="m4 8 3 3 5-6" />
                      </svg>
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="project-type-options">
              <legend>
                3. What stage is your project at? <span>Required</span>
              </legend>
              <div className="fyp-options">
                {fypStages.map((stage) => (
                  <label className="project-type-choice" key={stage}>
                    <input type="radio" name="stage" value={stage} required />
                    <span>
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="m4 8 3 3 5-6" />
                      </svg>
                      {stage}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="form-two-columns">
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
                placeholder="+234…"
              />
            </div>
            <div className="form-two-columns">
              <Field
                id="email"
                label="Email address"
                type="email"
                autoComplete="email"
                max={254}
              />
              <Field id="university" label="University" max={150} />
            </div>
            <div className="form-two-columns">
              <Field id="department" label="Department" max={150} />
              <Field id="programme" label="Programme" max={150} />
            </div>
            <div className="form-field">
              <label htmlFor="deadline">
                Project deadline <small>Optional</small>
              </label>
              <input id="deadline" name="deadline" type="date" min={today} />
            </div>
            <div className="form-field">
              <label htmlFor="description">
                Briefly describe your project <span>*</span>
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
                Your topic, what it should do or cover, and anything your
                supervisor has asked for. At least 20 characters. Please don’t
                include passwords or payment details.
              </p>
            </div>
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
                I have read the <Link href="/privacy">privacy notice</Link> and
                agree that Bagatata may use these details to respond to my
                request.
              </span>
            </label>
            <div className="form-submit-row">
              <button
                type="submit"
                className="button button-gold contact-submit"
                disabled={!configured || status === "sending"}
              >
                {status === "sending" ? "Sending…" : "Send project request"}
                <span>
                  <Arrow />
                </span>
              </button>
            </div>
          </>
        )}
      </fieldset>
      <p className="form-disclosure">{fypCopy.disclosure}</p>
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
