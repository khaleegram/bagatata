"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import "@/styles/topics.css";

export interface PackTeaser {
  id: number;
  track: "se" | "cyber";
  themes: [string, string, string];
  claimed: boolean;
}
interface Revealed {
  id: number;
  code: string;
  software: [string, string];
  research: string;
}
const STORAGE_KEY = "bgt-topic-code";
type Filter = "all" | "se" | "cyber";

export function TopicBank({
  packs,
  configured,
}: {
  packs: PackTeaser[];
  configured: boolean;
}) {
  const [list, setList] = useState(packs);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<PackTeaser | null>(null);
  const [mine, setMine] = useState<Revealed | null>(null);
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [message, setMessage] = useState("");
  const [lookupCode, setLookupCode] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const mineHeading = useRef<HTMLHeadingElement>(null);

  const left = list.filter((pack) => !pack.claimed).length;
  const shown = list.filter(
    (pack) => filter === "all" || pack.track === filter,
  );

  // Remember a student's pack on this phone so they can reopen it.
  useEffect(() => {
    const code = localStorage.getItem(STORAGE_KEY);
    if (!code || !configured) return;
    fetch("/api/topics/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => result?.pack && setMine(result.pack))
      .catch(() => {});
  }, [configured]);

  useEffect(() => {
    if (mine) mineHeading.current?.focus();
  }, [mine]);

  function open(pack: PackTeaser) {
    setSelected(pack);
    setMessage("");
    dialog.current?.showModal();
  }
  function close() {
    dialog.current?.close();
    setSelected(null);
  }

  async function claim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || status === "sending") return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/topics/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, packId: selected.id }),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (response.ok && result?.pack) {
        localStorage.setItem(STORAGE_KEY, result.pack.code);
        setList((current) =>
          current.map((pack) =>
            pack.id === selected.id ? { ...pack, claimed: true } : pack,
          ),
        );
        setMine(result.pack);
        close();
        return;
      }
      if (result?.taken)
        setList((current) =>
          current.map((pack) =>
            pack.id === selected.id ? { ...pack, claimed: true } : pack,
          ),
        );
      setMessage(
        typeof result?.error === "string"
          ? result.error
          : "We couldn’t claim that pack. Please try again.",
      );
    } catch {
      setMessage("We couldn’t claim that pack. Please try again.");
    } finally {
      setStatus("idle");
    }
  }

  async function reopen(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const response = await fetch("/api/topics/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: lookupCode }),
    }).catch(() => null);
    const result = await response?.json().catch(() => null);
    if (result?.pack) {
      localStorage.setItem(STORAGE_KEY, result.pack.code);
      setMine(result.pack);
    } else setMessage(result?.error ?? "We couldn’t find that code.");
  }

  return (
    <section className="container tb-section" id="packs">
      {mine && <MyPack pack={mine} headingRef={mineHeading} />}

      <div className="tb-head">
        <div>
          <h2>Pick your pack</h2>
          <p>
            Each pack holds 3 topics: 2 software and 1 research. Once someone
            claims a pack, nobody else on Bagatata can ever get it.
          </p>
        </div>
        <p className="tb-left" aria-live="polite">
          <strong>{left}</strong>
          <span>of {list.length} packs left</span>
        </p>
      </div>

      <div className="tb-filters" role="group" aria-label="Filter packs">
        {(
          [
            ["all", "All packs"],
            ["se", "Software Engineering"],
            ["cyber", "Cyber Security"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {!configured && (
        <p className="tb-unavailable" role="note">
          Topic packs aren’t open just yet. Please check back soon.
        </p>
      )}

      <ul className="tb-grid">
        {shown.map((pack) => (
          <li key={pack.id}>
            <button
              type="button"
              className={`tb-card ${pack.claimed ? "is-claimed" : ""}`}
              disabled={pack.claimed || !configured}
              onClick={() => open(pack)}
              aria-label={`Pack ${String(pack.id).padStart(2, "0")}, ${pack.claimed ? "already claimed" : "available"}. Themes: ${pack.themes.join(", ")}`}
            >
              <span className="tb-card-top">
                <span className="tb-num">
                  {String(pack.id).padStart(2, "0")}
                </span>
                <span className="tb-state">
                  {pack.claimed ? <LockIcon /> : <span className="tb-dot" />}
                  {pack.claimed ? "Claimed" : "Available"}
                </span>
              </span>
              <span className="tb-themes">
                {pack.themes.map((theme) => (
                  <span key={theme}>{theme}</span>
                ))}
              </span>
              <span className="tb-card-foot">
                {pack.track === "cyber"
                  ? "Cyber Security"
                  : "Software Engineering"}
                <i>2 software · 1 research</i>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <form className="tb-reopen" onSubmit={reopen}>
        <label htmlFor="tb-code">Already claimed? Enter your claim code</label>
        <div>
          <input
            id="tb-code"
            value={lookupCode}
            onChange={(event) => setLookupCode(event.target.value)}
            placeholder="BGT-T-XXXXX"
            maxLength={12}
            autoCapitalize="characters"
            autoComplete="off"
          />
          <button type="submit">Open my pack</button>
        </div>
        {!selected && message && <p role="status">{message}</p>}
      </form>

      <dialog
        ref={dialog}
        className="tb-dialog"
        aria-labelledby="tb-dialog-title"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <form onSubmit={claim}>
            <div className="tb-dialog-head">
              <h3 id="tb-dialog-title">
                Claim pack {String(selected.id).padStart(2, "0")}
              </h3>
              <button type="button" onClick={close} aria-label="Close">
                ✕
              </button>
            </div>
            <p className="tb-dialog-note">
              You’ll see all 3 topics straight away. This pack will be locked to
              you.
            </p>
            <label>
              Full name
              <input
                name="name"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
              />
            </label>
            <label>
              WhatsApp number
              <input
                name="whatsapp"
                type="tel"
                required
                maxLength={20}
                autoComplete="tel"
                placeholder="+234 800 000 0000"
              />
            </label>
            <label>
              Department
              <select name="track" required defaultValue="">
                <option value="" disabled>
                  Choose one
                </option>
                <option>Software Engineering</option>
                <option>Cyber Security</option>
                <option>Other</option>
              </select>
            </label>
            <div className="honeypot" aria-hidden="true">
              <label htmlFor="tb-website">Leave this empty</label>
              <input
                id="tb-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <label className="tb-consent">
              <input type="checkbox" name="consent" required />
              <span>
                I’m happy for Bagatata to contact me on WhatsApp.{" "}
                <Link href="/privacy">Privacy notice</Link>
              </span>
            </label>
            <button
              type="submit"
              className="button button-gold tb-submit"
              disabled={status === "sending"}
            >
              {status === "sending" ? "Claiming…" : "Claim this pack"}
              <span>
                <Arrow />
              </span>
            </button>
            <p className="tb-error" role="status" aria-live="polite">
              {message}
            </p>
          </form>
        )}
      </dialog>
    </section>
  );
}

function MyPack({
  pack,
  headingRef,
}: {
  pack: Revealed;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const [copied, setCopied] = useState("");
  const topics = [
    ...pack.software.map((title) => ({ kind: "Software", title })),
    { kind: "Research", title: pack.research },
  ];
  async function copy(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
  }
  const all = topics.map((t, i) => `${i + 1}. ${t.title}`).join("\n");
  return (
    <div className="tb-mine" role="region" aria-labelledby="tb-mine-title">
      <p className="tb-mine-tag">
        Pack {String(pack.id).padStart(2, "0")} · locked to you
      </p>
      <h2 id="tb-mine-title" ref={headingRef} tabIndex={-1}>
        Your 3 topics
      </h2>
      <ol>
        {topics.map((topic, index) => (
          <li key={topic.title}>
            <span className="tb-kind">{topic.kind}</span>
            <p>{topic.title}</p>
            <button
              type="button"
              onClick={() => copy(String(index), topic.title)}
            >
              {copied === String(index) ? "Copied ✓" : "Copy"}
            </button>
          </li>
        ))}
      </ol>
      <div className="tb-mine-actions">
        <button
          type="button"
          className="tb-copy-all"
          onClick={() => copy("all", all)}
        >
          {copied === "all" ? "Copied ✓" : "Copy all 3"}
        </button>
        <p>
          Claim code: <code>{pack.code}</code> — save it to reopen this pack.
        </p>
      </div>
      <p className="tb-mine-note">
        These are suggestions, unique within Bagatata’s topic bank. Your
        lecturer makes the final choice, so check each topic with your
        supervisor.
      </p>
      <Link href="/final-year-projects#request" className="tb-build">
        Want Bagatata to help build one? Start a project request <Arrow />
      </Link>
    </div>
  );
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="3" y="7" width="10" height="7" rx="2" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}
