import type { Metadata } from "next";
import { ProjectRequestForm } from "@/components/sections/ProjectRequestForm";
import { Arrow } from "@/components/ui/Arrow";
import { FypScene } from "@/components/sections/FypScene";
import { fypCopy, fypServices } from "@/content/final-year";
import { contactIsConfigured } from "@/lib/contact";
import { siteConfig } from "@/lib/site-config";
import "@/styles/final-year.css";

export const metadata: Metadata = {
  title: "Final year projects",
  description:
    "Software development, project documentation and research support for final year students. Send a project request to Bagatata Technologies Limited.",
  alternates: siteConfig.url
    ? { canonical: "/final-year-projects" }
    : undefined,
};

export default function FinalYearProjectsPage() {
  return (
    <>
      <section className="fyp-hero" aria-labelledby="fyp-title">
        <div className="container fyp-hero-grid">
          <div className="fyp-hero-copy">
            <span className="fyp-pill">
              <i aria-hidden="true" />
              {fypCopy.eyebrow}
            </span>
            <h1 id="fyp-title">
              {fypCopy.heading}
              <span>{fypCopy.emphasis}</span>
            </h1>
            <p>{fypCopy.intro}</p>
            <ul className="fyp-hero-tags" aria-label="Services">
              {fypServices.map((item) => (
                <li key={item.id}>{item.title}</li>
              ))}
            </ul>
            <a href="#request" className="button button-gold fyp-hero-cta">
              Start your request
              <span>
                <Arrow />
              </span>
            </a>
          </div>
          <FypScene scene="idle" cycling className="fyp-hero-stage" />
        </div>
      </section>
      <ProjectRequestForm configured={contactIsConfigured()} />
    </>
  );
}
