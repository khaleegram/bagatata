import { requireAdmin } from "@/lib/admin-auth";
import { siteConfig } from "@/lib/site-config";
import { LetterWriter } from "./LetterWriter";
import "@/styles/letters.css";

export const dynamic = "force-dynamic";

function hostFromUrl(value: string | undefined): string {
  if (!value) return "";
  try {
    return new URL(value).host;
  } catch {
    return "";
  }
}

export default async function LetterWriterPage() {
  await requireAdmin();
  return (
    <>
      <div className="adm-head">
        <div>
          <span className="adm-eyebrow">Tools</span>
          <h1>Letter writer</h1>
        </div>
      </div>

      <p className="adm-notice lw-intro">
        Draft a letter on the Bagatata letterhead, add your signature, then
        print or save it as an A4 PDF. Long letters continue automatically onto
        extra pages. Drafts and your signature stay in this browser only.
      </p>

      <LetterWriter
        website={hostFromUrl(siteConfig.url)}
        email={siteConfig.contactEmail ?? ""}
      />
    </>
  );
}
