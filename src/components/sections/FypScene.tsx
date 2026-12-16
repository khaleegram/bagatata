"use client";

import { useEffect, useRef, useState } from "react";
import { OrbitalStage } from "@/components/ui/OrbitalStage";
import "@/styles/orbital.css";
import "@/styles/final-year-scene.css";

export type SceneId = "idle" | "software" | "documentation" | "research";

const labels: Record<SceneId, string> = {
  idle: "Pick a service to preview it",
  software: "Software development",
  documentation: "Project documentation",
  research: "Research support",
};
const cycle: SceneId[] = ["software", "documentation", "research"];

/**
 * Animated CSS-3D illustrations. They are decorative and labelled
 * "illustrative" — they are not screenshots of real work or a real product.
 */
export function FypScene({
  scene,
  cycling = false,
  className = "",
}: {
  scene: SceneId;
  cycling?: boolean;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const active: SceneId = cycling ? cycle[index] : scene;

  useEffect(() => {
    if (!cycling) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(
      () => setIndex((value) => (value + 1) % cycle.length),
      4800,
    );
    return () => clearInterval(timer);
  }, [cycling]);

  function tilt(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const element = stage.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    element.style.setProperty("--ry", `${(x * 18).toFixed(2)}deg`);
    element.style.setProperty("--rx", `${(-y * 14).toFixed(2)}deg`);
  }
  function settle() {
    stage.current?.style.setProperty("--ry", "0deg");
    stage.current?.style.setProperty("--rx", "0deg");
  }

  return (
    <figure className={`fyp-stage ${className}`} data-scene={active}>
      <div
        className="fyp-stage-inner"
        ref={stage}
        onPointerMove={tilt}
        onPointerLeave={settle}
        role="img"
        aria-label={`Illustration: ${labels[active]}`}
      >
        <div className="fyp-stage-glow" />
        <div className="fyp-stage-floor" />
        <div className="fyp-tilt">
          <div className="fyp-scene fyp-scene-idle">
            <OrbitalStage sizes="520px" />
          </div>

          <div className="fyp-scene fyp-scene-software">
            <div className="sw-iso">
              <div className="sw-pane sw-1">
                <span className="sw-bar" />
                <i
                  style={{ "--w": "78%", "--d": "0s" } as React.CSSProperties}
                />
                <i
                  style={{ "--w": "54%", "--d": ".25s" } as React.CSSProperties}
                />
                <i
                  style={{ "--w": "66%", "--d": ".5s" } as React.CSSProperties}
                />
                <i
                  style={{ "--w": "38%", "--d": ".75s" } as React.CSSProperties}
                />
              </div>
              <div className="sw-pane sw-2">
                <span className="sw-bar" />
                <div className="sw-cards">
                  <b />
                  <b />
                  <b />
                </div>
                <i
                  style={{ "--w": "70%", "--d": ".3s" } as React.CSSProperties}
                />
                <i
                  style={{ "--w": "46%", "--d": ".6s" } as React.CSSProperties}
                />
              </div>
              <div className="sw-pane sw-3">
                <span className="sw-bar" />
                <div className="sw-hero-block" />
                <i
                  style={{ "--w": "60%", "--d": ".15s" } as React.CSSProperties}
                />
                <i
                  style={{ "--w": "82%", "--d": ".45s" } as React.CSSProperties}
                />
                <em className="sw-cursor" />
              </div>
              <div className="sw-phone">
                <span />
                <i />
                <i />
                <b />
              </div>
            </div>
          </div>

          <div className="fyp-scene fyp-scene-documentation">
            <div className="doc-fan">
              {[0, 1, 2, 3].map((n) => (
                <div
                  className="doc-page"
                  key={n}
                  style={{ "--i": n } as React.CSSProperties}
                >
                  <span className="doc-title" />
                  <i style={{ "--w": "92%" } as React.CSSProperties} />
                  <i style={{ "--w": "84%" } as React.CSSProperties} />
                  <i style={{ "--w": "90%" } as React.CSSProperties} />
                  {n === 3 ? (
                    <div className="doc-diagram">
                      <b />
                      <u />
                      <b />
                      <u />
                      <b />
                    </div>
                  ) : (
                    <i style={{ "--w": "58%" } as React.CSSProperties} />
                  )}
                  <i style={{ "--w": "88%" } as React.CSSProperties} />
                  <i style={{ "--w": "72%" } as React.CSSProperties} />
                </div>
              ))}
              <span className="doc-ribbon" />
            </div>
          </div>

          <div className="fyp-scene fyp-scene-research">
            <div className="rs-iso">
              <div className="rs-plate" />
              {[
                [12, 14, 17],
                [30, 14, 26],
                [48, 14, 21],
                [66, 14, 34],
                [84, 14, 42],
              ].map(([x, , h], n) => (
                <div
                  className="rs-bar"
                  key={n}
                  style={
                    {
                      "--x": `${x}%`,
                      "--max": `${h}cqmin`,
                      "--delay": `${n * -0.7}s`,
                    } as React.CSSProperties
                  }
                >
                  <span className="f-top" />
                  <span className="f-front" />
                  <span className="f-side" />
                </div>
              ))}
              <div className="rs-lens">
                <span />
              </div>
            </div>
            <span className="rs-node n1" />
            <span className="rs-node n2" />
            <span className="rs-node n3" />
          </div>
        </div>
      </div>
      <figcaption>
        <span aria-hidden="true" />
        {labels[active]} · illustrative
      </figcaption>
    </figure>
  );
}
