/**
 * Bagatata letterhead stationery facts and default letters.
 * Address supplied by the founder for company stationery (Minister Hill,
 * Zuba, Abuja). Keep unverified contact details (email/phone) config-backed.
 */

export const letterheadFacts = {
  legalName: "Bagatata Technologies Limited",
  brand: "Bagatata",
  registration: "RC 9936491",
  established: "2026",
  address: "Minister Hill, Zuba, Abuja",
  headerLocation: "Minister Hill · Zuba, Abuja",
  descriptor: "Digital products — Software engineering",
  taglineLead: "Ideas. Products.",
  taglineAccent: "Real impact.",
} as const;

export type LetterEdition = "dark" | "ivory";

export interface LetterDraft {
  edition: LetterEdition;
  date: string;
  reference: string;
  recipient: string;
  subject: string;
  salutation: string;
  body: string;
  closing: string;
  signerName: string;
  signerRole: string;
}

const SAMPLE_BODY = [
  "Bagatata Technologies Limited is an Abuja-based technology company. We design and engineer digital products — web platforms, mobile apps, SaaS systems, and AI-enabled automation — and we build custom software for founders, businesses, and organizations.",
  "We work across the full product journey: understanding the problem, shaping the experience, building reliable systems, launching them, and improving what we ship. Our focus stays practical — software that fits the way people and organizations actually work.",
  "I am writing to introduce Bagatata and to open a conversation about where we might be useful to you. If you have a product idea, an existing system to improve, or a problem worth solving, I would welcome the chance to hear about it.",
  "Thank you for your time.",
].join("\n\n");

/** Starter letter shown until the founder writes or saves their own draft. */
export function sampleLetterDraft(today: string, year: number): LetterDraft {
  return {
    edition: "dark",
    date: today,
    reference: `BTL/${year}/001`,
    recipient: "[Recipient Name]\n[Role]\n[Organisation]\n[Address]",
    subject: "Re: Building what *should exist.*",
    salutation: "Dear [Recipient Name],",
    body: SAMPLE_BODY,
    closing: "Sincerely,",
    signerName: "[Name]",
    signerRole: "Founder, Bagatata Technologies Limited",
  };
}

/** Empty draft for a fresh letter. */
export function newLetterDraft(today: string): LetterDraft {
  return {
    edition: "dark",
    date: today,
    reference: "",
    recipient: "",
    subject: "",
    salutation: "",
    body: "",
    closing: "Sincerely,",
    signerName: "",
    signerRole: "Founder, Bagatata Technologies Limited",
  };
}
