/** Pure text helpers shared by the admin letter writer. */

export interface InlineSegment {
  text: string;
  mark: boolean;
}

/** "26 December 2026" — matches the printed sample date style. */
export function formatLetterDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Recipient block: one line per row, blank lines dropped. */
export function letterLines(block: string): string[] {
  return block
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Body: a blank line starts a new paragraph; single newlines stay as breaks. */
export function splitParagraphs(body: string): string[] {
  return body
    .replace(/\r\n/g, "\n")
    .split(/\n[ \t]*\n+/)
    .map((paragraph) => paragraph.replace(/^\n+|\n+$/g, ""))
    .filter((paragraph) => paragraph.trim().length > 0);
}

/**
 * Split text on a matched pair of marks (`*text*` for the gold accent,
 * `**text**` for bold). Unmatched marks stay as literal text.
 */
export function parseInline(text: string, mark: "*" | "**"): InlineSegment[] {
  const segments: InlineSegment[] = [];
  let rest = text;
  while (rest.length > 0) {
    const open = rest.indexOf(mark);
    if (open === -1) {
      segments.push({ text: rest, mark: false });
      break;
    }
    const close = rest.indexOf(mark, open + mark.length);
    if (close === -1) {
      segments.push({ text: rest, mark: false });
      break;
    }
    const before = rest.slice(0, open);
    const inside = rest.slice(open + mark.length, close);
    if (before) segments.push({ text: before, mark: false });
    if (inside) segments.push({ text: inside, mark: true });
    rest = rest.slice(close + mark.length);
  }
  return segments;
}
