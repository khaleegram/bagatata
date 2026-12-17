import "@/styles/topics.css";

/** Decorative 3D fan of locked "packs". Illustrative only. */
export function TopicScene({ className = "" }: { className?: string }) {
  return (
    <figure className={`tb-stage ${className}`}>
      <div
        className="tb-stage-inner"
        role="img"
        aria-label="Illustration of locked topic packs"
      >
        <div className="tb-glow" />
        <div className="tb-fan">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              className="tb-c"
              key={n}
              style={{ "--i": n } as React.CSSProperties}
            >
              {n === 5 ? (
                <span className="tb-c-num">15</span>
              ) : (
                <span className="tb-c-num tb-c-blank" />
              )}
              <i style={{ "--w": "74%" } as React.CSSProperties} />
              <i style={{ "--w": "52%" } as React.CSSProperties} />
              <i style={{ "--w": "64%" } as React.CSSProperties} />
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <rect x="5" y="11" width="14" height="9" rx="2.5" />
                <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
              </svg>
            </div>
          ))}
        </div>
      </div>
      <figcaption>
        <span aria-hidden="true" />
        One pack per student · illustrative
      </figcaption>
    </figure>
  );
}
