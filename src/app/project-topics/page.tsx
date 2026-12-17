import type { Metadata } from "next";
import { Arrow } from "@/components/ui/Arrow";
import { TopicBank } from "@/components/sections/TopicBank";
import { TopicScene } from "@/components/sections/TopicScene";
import { topicTeasers } from "@/content/topic-packs";
import { dbIsConfigured } from "@/lib/db";
import { siteConfig } from "@/lib/site-config";
import { claimedPackIds } from "@/lib/topics";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Project topics",
  description:
    "Claim a pack of three project topics, two software and one research. Once claimed, it is locked to you.",
  alternates: siteConfig.url ? { canonical: "/project-topics" } : undefined,
};

export default async function ProjectTopicsPage() {
  const configured = dbIsConfigured();
  let claimed = new Set<number>();
  if (configured) {
    try {
      claimed = await claimedPackIds();
    } catch {
      // Show the page as unavailable instead of failing.
    }
  }
  const packs = topicTeasers.map((pack) => ({
    ...pack,
    claimed: claimed.has(pack.id),
  }));

  return (
    <>
      <section className="tb-hero" aria-labelledby="tb-title">
        <div className="container tb-hero-grid">
          <div className="tb-hero-copy">
            <span className="tb-pill">
              <i aria-hidden="true" />
              Project topics
            </span>
            <h1 id="tb-title">
              Topics nobody
              <span>else will have.</span>
            </h1>
            <p>
              Claim a pack of 3 project topics, 2 software and 1 research. Once
              it’s yours, it’s locked, so no coursemate walks in with the same
              list.
            </p>
            <ol className="tb-steps">
              <li>Pick a pack</li>
              <li>We lock it to you</li>
              <li>Copy your 3 topics</li>
            </ol>
            <a href="#packs" className="button button-gold tb-hero-cta">
              Choose a pack
              <span>
                <Arrow />
              </span>
            </a>
          </div>
          <TopicScene className="tb-hero-stage" />
        </div>
      </section>
      <TopicBank packs={packs} configured={configured} />
    </>
  );
}
