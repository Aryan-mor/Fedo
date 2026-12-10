/**
 * Safe-mode heading jumps. 1–9 (the number row or the numpad) pick a heading.
 * Left steps to the previous heading and right to the next, in document order.
 * Up and down stay free so the page can still scroll.
 */

/** How many headings the number keys reach. */
export const HEADING_KEY_COUNT = 9;

export interface MdHeading {
  level: number;
  text: string;
  line: number;
}

const NUMBER_KEY = /^(?:Digit|Numpad)([1-9])$/;

/** 0-based heading index for Digit/Numpad 1–9, or null. */
export function headingIndexFromCode(code: string): number | null {
  const digit = NUMBER_KEY.exec(code)?.[1];
  if (digit == null) return null;
  return Number(digit) - 1;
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
