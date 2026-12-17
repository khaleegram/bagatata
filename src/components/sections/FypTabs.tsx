"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Tab = "request" | "topics";

const tabs: { id: Tab; label: string; hint: string }[] = [
  {
    id: "request",
    label: "Request our services",
    hint: "Build, document or research",
  },
  {
    id: "topics",
    label: "Get a project topic",
    hint: "Claim 3 topics that are yours alone",
  },
];

/** Two independent tools on one page; both stay mounted so nothing is lost on switch. */
export function FypTabs({
  request,
  topics,
}: {
  request: ReactNode;
  topics: ReactNode;
}) {
  const [active, setActive] = useState<Tab>("request");
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash;
      if (hash === "#topics" || hash === "#request") {
        setActive(hash === "#topics" ? "topics" : "request");
        requestAnimationFrame(() =>
          bar.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        );
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  function onKey(event: React.KeyboardEvent, index: number) {
    const next =
      event.key === "ArrowRight"
        ? index + 1
        : event.key === "ArrowLeft"
          ? index - 1
          : null;
    if (next === null) return;
    event.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length]!;
    setActive(target.id);
    document.getElementById(`fyp-tab-${target.id}`)?.focus();
  }

  return (
    <>
      <div className="container fyp-tabs-wrap" ref={bar} id="fyp-tabs">
        <div className="fyp-tabs" role="tablist" aria-label="What do you need?">
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              id={`fyp-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active === tab.id}
              aria-controls={`fyp-panel-${tab.id}`}
              tabIndex={active === tab.id ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => onKey(event, index)}
            >
              <strong>{tab.label}</strong>
              <span>{tab.hint}</span>
            </button>
          ))}
        </div>
      </div>
      <div
        id="fyp-panel-request"
        role="tabpanel"
        aria-labelledby="fyp-tab-request"
        hidden={active !== "request"}
      >
        {request}
      </div>
      <div
        id="fyp-panel-topics"
        role="tabpanel"
        aria-labelledby="fyp-tab-topics"
        hidden={active !== "topics"}
      >
        {topics}
      </div>
    </>
  );
}
