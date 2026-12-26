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

/**
 * Very long paragraphs are split on sentence (or word) boundaries so no single
 * block is taller than an A4 page. Normal paragraphs pass through untouched.
 */
export function splitLongText(text: string, maxChars = 1800): string[] {
  if (text.length <= maxChars) return [text];

  const sentences = text.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) ?? [text];
  const chunks: string[] = [];
  let current = "";

  const flush = () => {
    const trimmed = current.trim();
    if (trimmed) chunks.push(trimmed);
    current = "";
  };

  for (const sentence of sentences) {
    if (sentence.length > maxChars) {
      flush();
      for (const word of sentence.split(/\s+/).filter(Boolean)) {
        if (current && current.length + 1 + word.length > maxChars) flush();
        current = current ? `${current} ${word}` : word;
      }
      continue;
    }
    if (current.length + sentence.length > maxChars) flush();
    current += sentence;
  }
  flush();

  return chunks.length > 0 ? chunks : [text];
}

/**
 * Pack measured blocks onto A4 pages. Page 1 is shorter (full masthead);
 * continuation pages use the compact masthead. A block taller than a whole
 * page still gets its own page (paragraphs are pre-split by splitLongText).
 */
export function paginateBlocks(
  heights: number[],
  firstCapacity: number,
  nextCapacity: number,
): number[][] {
  if (heights.length === 0) return [[]];
  const first = firstCapacity > 0 ? firstCapacity : 1;
  const rest = nextCapacity > 0 ? nextCapacity : first;
  const pages: number[][] = [];
  let current: number[] = [];
  let used = 0;
  let capacity = first;

  heights.forEach((height, index) => {
    if (current.length > 0 && used + height > capacity) {
      pages.push(current);
      current = [];
      used = 0;
      capacity = rest;
    }
    current.push(index);
    used += height;
  });

  if (current.length > 0) pages.push(current);
  return pages;
}
