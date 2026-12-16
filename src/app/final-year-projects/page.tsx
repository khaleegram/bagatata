import type { Metadata } from "next";
import { ProjectRequestForm } from "@/components/sections/ProjectRequestForm";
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
      <div className="container page-intro">
        <span className="eyebrow">{fypCopy.eyebrow}</span>
        <h1>
          {fypCopy.heading}
          <br />
          <span>{fypCopy.emphasis}</span>
        </h1>
        <p>{fypCopy.intro}</p>
      </div>
      <section className="container fyp-section" aria-labelledby="fyp-how">
        <h2 id="fyp-how" className="fyp-h2">
          How it works
        </h2>
        <ol className="fyp-steps">
          {fypCopy.steps.map(([title, text], index) => (
            <li key={title}>
              <span aria-hidden="true">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <h2 className="fyp-h2">Services</h2>
        <ul className="fyp-service-list">
          {fypServices.map((item) => (
            <li key={item.id}>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="container fyp-section" aria-labelledby="fyp-start">
        <h2 id="fyp-start" className="fyp-h2">
          Start a project request
        </h2>
        <p className="fyp-note">{fypCopy.integrity}</p>
        <ProjectRequestForm configured={contactIsConfigured()} />
      </section>
    </>
  );
}
