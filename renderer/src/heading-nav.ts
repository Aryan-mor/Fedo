/**
 * Safe-mode heading jumps. Digits on the number row or the numpad pick a heading.
 * A digit within HEADING_DIGIT_GAP_MS of the previous one is appended, so 1 then 1
 * is heading 11 and 1, 1, 0 is heading 110. Left steps to the previous heading and
 * right to the next, in document order. Up and down stay free so the page can still scroll.
 */

/** Digits typed at least this close together belong to one heading number. */
export const HEADING_DIGIT_GAP_MS = 500;

export interface MdHeading {
  level: number;
  text: string;
  line: number;
}

/** One heading number built from digits, and when the latest digit arrived. */
export interface HeadingDigitSeq {
  /** 1-based heading number typed so far. */
  value: number;
  at: number;
}

const DIGIT_KEY = /^(?:Digit|Numpad)(\d)$/;

/** 0–9 from the number row or the numpad, or null when `code` is not a digit key. */
export function headingDigitFromCode(code: string): number | null {
  const digit = DIGIT_KEY.exec(code)?.[1];
  if (digit == null) return null;
  return Number(digit);
}

/**
 * Fold `digit` into the number being typed. A digit that arrives within `gap` ms
 * continues it. A later digit starts a new number, and zero never starts one.
 */
export function nextHeadingNumber(prev: HeadingDigitSeq | null, digit: number, now: number, gap: number): HeadingDigitSeq | null {
  if (prev != null && now - prev.at <= gap) return { value: prev.value * 10 + digit, at: now };
  if (digit === 0) return null;
  return { value: digit, at: now };
}

/** −1 for the previous heading (ArrowLeft), +1 for the next (ArrowRight). */
export function headingStepFromKey(key: string): -1 | 1 | null {
  if (key === 'ArrowLeft') return -1;
  if (key === 'ArrowRight') return 1;
  return null;
}

/**
 * Index of the last heading whose top is at or above `line` (px from the top of the
 * scrollport). −1 when every measured heading is still below that line.
 */
export function headingIndexAt(offsets: readonly (number | null)[], line: number): number {
  let active = -1;
  for (let i = 0; i < offsets.length; i++) {
    const y = offsets[i];
    if (y == null) continue;
    if (y <= line) active = i;
    else break;
  }
  return active;
}

/** Where a step lands, or null when it would leave the list. */
export function headingAfterStep(active: number, count: number, step: -1 | 1): number | null {
  if (count <= 0) return null;
  const next = active + step;
  if (next < 0 || next >= count) return null;
  return next;
}

/** ATX headings in Markdown, skipping fenced code. `line` is 0-based. */
export function sourceHeadings(md: string): MdHeading[] {
  const out: MdHeading[] = [];
  const lines = md.split('\n');
  let inCode = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line == null) continue;
    if (/^\s*(```|~~~)/.test(line)) { inCode = !inCode; continue; }
    if (inCode) continue;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    const marks = m?.[1];
    const text = m?.[2];
    if (marks == null || text == null) continue;
    out.push({ level: marks.length, text, line: i });
  }
  return out;
}
