import type { Metadata } from "next";
import { ProjectRequestForm } from "@/components/sections/ProjectRequestForm";
import { fypCopy } from "@/content/final-year";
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
      <div className="container page-intro fyp-hero">
        <span className="eyebrow">{fypCopy.eyebrow}</span>
        <h1>
          {fypCopy.heading}
          <br />
          <span>{fypCopy.emphasis}</span>
        </h1>
        <p>{fypCopy.intro}</p>
      </div>
      <div className="container fyp-layout">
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
        <ProjectRequestForm configured={contactIsConfigured()} />
      </div>
    </>
  );
}
