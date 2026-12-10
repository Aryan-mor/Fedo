/**
 * How well `q` (lower case) matches `text`; 0 means no match.
 * @param {string} q
 * @param {string} text
 */
export function fuzzyScore(q, text) {
  // every query letter must appear in order; contiguous runs and word starts score higher
  if (!q) return 1;
  text = text.toLowerCase();
  let ti = 0, score = 0, run = 0;
  for (const ch of q) {
    const i = text.indexOf(ch, ti);
    if (i < 0) return 0;
    run = i === ti ? run + 1 : 1;
    score += run * 2 + (i === 0 || /[\s\-_./\\]/.test(text.charAt(i - 1)) ? 3 : 0);
    ti = i + 1;
  }
  return score - text.length * 0.01;
}
