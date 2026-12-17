"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import "@/styles/topics.css";

export interface OpenPack {
  id: number;
  track: "se" | "cyber";
  themes: [string, string, string];
  software: [string, string];
  research: string;
}
interface Revealed {
  id: number;
  software: [string, string];
  research: string;
}
const STORAGE_KEY = "bgt-topic-phone";
type Filter = "all" | "se" | "cyber";

export function TopicBank({
  packs,
  total,
  configured,
}: {
  packs: OpenPack[];
  total: number;
  configured: boolean;
}) {
  const [list, setList] = useState(packs);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<OpenPack | null>(null);
  const [mine, setMine] = useState<Revealed | null>(null);
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [message, setMessage] = useState("");
  const [lookupPhone, setLookupPhone] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const mineHeading = useRef<HTMLHeadingElement>(null);

  const left = list.length;
  const shown = list.filter(
    (pack) => filter === "all" || pack.track === filter,
  );

  // Remember a student's pack on this phone so they can reopen it.
  useEffect(() => {
    const whatsapp = localStorage.getItem(STORAGE_KEY);
    if (!whatsapp || !configured) return;
    fetch("/api/topics/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ whatsapp }),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => result?.pack && setMine(result.pack))
      .catch(() => {});
  }, [configured]);

  useEffect(() => {
    if (mine) mineHeading.current?.focus();
  }, [mine]);

  function open(pack: OpenPack) {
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
        localStorage.setItem(STORAGE_KEY, String(data.whatsapp));
        setList((current) => current.filter((pack) => pack.id !== selected.id));
        setMine(result.pack);
        close();
        return;
      }
      if (result?.existing && result?.pack) {
        localStorage.setItem(STORAGE_KEY, String(data.whatsapp));
        setMine(result.pack);
        close();
        return;
      }
      if (result?.taken)
        setList((current) => current.filter((pack) => pack.id !== selected.id));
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
      body: JSON.stringify({ whatsapp: lookupPhone }),
    }).catch(() => null);
    const result = await response?.json().catch(() => null);
    if (result?.pack) {
      localStorage.setItem(STORAGE_KEY, lookupPhone);
      setMine(result.pack);
    } else setMessage(result?.error ?? "We couldn’t find that number.");
  }

  return (
    <section
      className="container tb-section"
      id="packs"
      aria-labelledby="tb-title"
    >
      {mine && <MyPack pack={mine} headingRef={mineHeading} />}

      <div className="tb-head">
        <div>
          <h2 id="tb-title">Pick a project topic</h2>
          <p>
            Each pack has 3 topics: 2 software and 1 research. Read them all,
            then claim the one you want. Once you claim it, it’s yours and
            disappears for everyone else.
          </p>
        </div>
        <p className="tb-left" aria-live="polite">
          <strong>{left}</strong>
          <span>of {total} packs left</span>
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
          Project topics aren’t open just yet. Please check back soon.
        </p>
      )}

      {configured && shown.length === 0 && (
        <p className="tb-unavailable" role="note">
          Every pack here has been claimed. Check the other filter or come back
          soon.
        </p>
      )}

      <ul className="tb-grid">
        {shown.map((pack) => (
          <li key={pack.id} className="tb-card">
            <div className="tb-card-top">
              <span className="tb-num">{String(pack.id).padStart(2, "0")}</span>
              <span className="tb-state">
                {pack.track === "cyber"
                  ? "Cyber Security"
                  : "Software Engineering"}
              </span>
            </div>
            <ol className="tb-topics">
              {pack.software.map((title) => (
                <li key={title}>
                  <span className="tb-kind">Software</span>
                  <p>{title}</p>
                </li>
              ))}
              <li>
                <span className="tb-kind">Research</span>
                <p>{pack.research}</p>
              </li>
            </ol>
            <button
              type="button"
              className="button button-gold tb-claim"
              disabled={!configured}
              onClick={() => open(pack)}
            >
              Claim pack {String(pack.id).padStart(2, "0")}
              <span>
                <Arrow />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <form className="tb-reopen" onSubmit={reopen}>
        <label htmlFor="tb-code">
          Already claimed a pack? Enter your WhatsApp number
        </label>
        <div>
          <input
            id="tb-code"
            value={lookupPhone}
            onChange={(event) => setLookupPhone(event.target.value)}
            type="tel"
            placeholder="0803 000 0000"
            maxLength={20}
            autoComplete="tel"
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
              Claiming is final. This pack becomes yours and disappears for
              everyone else, so only claim it if you’re sure.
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
            <div className="honeypot" aria-hidden="true">
              <label htmlFor="tb-website">Leave this empty</label>
              <input
                id="tb-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <p className="tb-fine">
              We only use your number to share these topics and follow up on
              WhatsApp. <Link href="/privacy">Privacy notice</Link>
            </p>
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
