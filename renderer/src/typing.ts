// Typing helpers: auto-pairing, wrap-selection, paste behaviour, LTR islands inside RTL text
import { $prose } from '@milkdown/kit/utils';
import { Plugin, PluginKey, TextSelection } from '@milkdown/kit/prose/state';
import type { EditorState, Transaction } from '@milkdown/kit/prose/state';
import type { Node as ProseNode } from '@milkdown/kit/prose/model';
import { Decoration, DecorationSet } from '@milkdown/kit/prose/view';
import { toggleMark } from '@milkdown/kit/prose/commands';
import { keymap } from '@milkdown/kit/prose/keymap';

/** switches set from Settings › نوشتن */
export const typingOpts = { autoPair: true, pasteLink: true, plainAfterPaste: true };

const PAIRS: Record<string, string> = { '"': '"', "'": "'", '(': ')', '[': ']', '{': '}', '«': '»', '“': '”' };
const CLOSERS = new Set(Object.values(PAIRS));
const SYMMETRIC = new Set(['"', "'"]);
const WORD = /[\p{L}\p{N}_]/u;
// typing one of these with text selected wraps it in a style instead of replacing it
const WRAP_MARKS: Record<string, string> = { '*': 'strong', _: 'emphasis', '~': 'strike_through', '`': 'inlineCode' };

function inCode(state: EditorState): boolean {
  const $f = state.selection.$from;
  if ($f.parent.type.spec.code) return true;
  const ic = state.schema.marks.inlineCode;
  return !!(ic && ic.isInSet(state.storedMarks || $f.marks()));
}
const charBefore = (state: EditorState, pos: number): string => (pos > state.selection.$from.start() ? state.doc.textBetween(pos - 1, pos, '\0', '\0') : '');
const charAfter = (state: EditorState, pos: number): string => (pos < state.selection.$from.end() ? state.doc.textBetween(pos, pos + 1, '\0', '\0') : '');

export const autoPair = $prose(() => new Plugin({
  key: new PluginKey('nv-autopair'),
  props: {
    handleTextInput(view, from, to, text) {
      const { state } = view;
      if (view.composing || text.length !== 1 || inCode(state)) return false;
      const sel = state.selection;

      // wrap a selection in a style: * bold, _ italic, ~ strikethrough, ` code
      const style = WRAP_MARKS[text];
      if (!sel.empty && style) {
        const mark = state.schema.marks[style];
        if (mark) return toggleMark(mark)(state, view.dispatch);
      }
      if (!typingOpts.autoPair) return false;
      // wrap a selection in a pair: (text) "text" «text»
      const closer = PAIRS[text];
      if (!sel.empty && closer) {
        const tr = state.tr.insertText(closer, to).insertText(text, from);
        tr.setSelection(TextSelection.create(tr.doc, from + 1, to + 1));
        view.dispatch(tr);
        return true;
      }
      if (!sel.empty) return false;

      const next = charAfter(state, from);
      // typing a closer that is already there just steps over it
      if (CLOSERS.has(text) && next === text) {
        view.dispatch(state.tr.setSelection(TextSelection.create(state.doc, from + 1)));
        return true;
      }
      if (!closer) return false;
      const prev = charBefore(state, from);
      // don't pair before a word, and don't pair quotes right after a letter (don't, "word")
      if (next && WORD.test(next)) return false;
      if (SYMMETRIC.has(text) && prev && WORD.test(prev)) return false;
      const tr = state.tr.insertText(text + closer, from, to);
      tr.setSelection(TextSelection.create(tr.doc, from + 1));
      view.dispatch(tr);
      return true;
    },
  },
}));

// Backspace between an empty pair removes both halves
export const pairBackspace = $prose(() => keymap({
  Backspace: (state, dispatch) => {
    const sel = state.selection;
    if (!typingOpts.autoPair || !sel.empty || inCode(state)) return false;
    const prev = charBefore(state, sel.from);
    const next = charAfter(state, sel.from);
    if (!prev || PAIRS[prev] !== next) return false;
    if (dispatch) dispatch(state.tr.delete(sel.from - 1, sel.from + 1));
    return true;
  },
}));

// After a paste, typing continues in plain style (Ctrl+B etc. turn styles back on)
const URL_RE = /^(https?:\/\/|mailto:|www\.)\S+$/i;
let justPasted = false;
export const pasteBehaviour = $prose(() => new Plugin({
  key: new PluginKey('nv-paste'),
  props: {
    // DOM handlers run before the editor's own paste handling, so this sees every paste
    handleDOMEvents: {
      paste(view, event) {
        // pasting a link onto selected text turns that text into a link
        const text = ((event.clipboardData && event.clipboardData.getData('text/plain')) || '').trim();
        const { state } = view;
        const link = state.schema.marks.link;
        // inline code can carry a link too (`[`code`](url)`); only a code block refuses it (#40)
        if (typingOpts.pasteLink && link && !state.selection.empty && URL_RE.test(text) && !state.selection.$from.parent.type.spec.code) {
          event.preventDefault();
          const href = /^www\./i.test(text) ? 'https://' + text : text;
          const { from, to } = state.selection;
          const tr = state.tr.addMark(from, to, link.create({ href }));
          // the selection must point into the changed document (tr.doc), not the old one: that threw and the link was never made (#40)
          view.dispatch(tr.setSelection(TextSelection.create(tr.doc, to)).setStoredMarks([]));
          return true;
        }
        if (!typingOpts.plainAfterPaste) return false;
        justPasted = true;
        setTimeout(() => { justPasted = false; }, 0);
        return false;
      },
    },
  },
  appendTransaction(trs, _old, state) {
    if (!justPasted || !trs.some((tr) => tr.docChanged)) return null;
    justPasted = false;
    if (!state.selection.empty) return null;
    return state.tr.setStoredMarks([]);
  },
}));

// ---------- LTR islands: URLs, e-mails and paths keep their own order inside Persian lines ----------
const ISLAND_RE = /<(?:https?:|mailto:)[^>\s]+>|(?:https?:\/\/|www\.)[^\s؀-ۿ«»"]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*\/(?=[\s؀-ۿ«»"),.:;!?]|$)|[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)+/g;
// English text inside «…» or "…": isolate the whole phrase so its own ? or ! stays at its end
const QUOTE_RE = /[«"“]([^«»"“”\n]{2,300})[»"”]/g;
const TRAIL = /[.,:;!?)»"']+$/;
const islandCache = new WeakMap<ProseNode, [from: number, to: number][]>();
type Range = [from: number, to: number];
function islandsOf(node: ProseNode): Range[] {
  const cached = islandCache.get(node);
  if (cached) return cached;
  const out: Range[] = [];
  let offset = 0;
  node.forEach((child) => {
    if (child.isText && !child.marks.some((m) => m.type.name === 'inlineCode' || m.type.name === 'link')) {
      ISLAND_RE.lastIndex = 0;
      let m;
      while ((m = ISLAND_RE.exec(child.text || ''))) {
        let s = m[0];
        if (!s.startsWith('<')) s = s.replace(TRAIL, '');
        if (s.length > 1) out.push([offset + m.index, offset + m.index + s.length]);
      }
      QUOTE_RE.lastIndex = 0;
      while ((m = QUOTE_RE.exec(child.text || ''))) {
        const inner = m[1] || '';
        if (/[\u0600-\u06FF]/.test(inner) || !/^[\s([]*[A-Za-z0-9]/.test(inner)) continue;
        const a = offset + m.index + 1, b = a + inner.length;
        if (!out.some(([x, y]) => x < b && a < y)) out.push([a, b]);
      }
    }
    offset += child.nodeSize;
  });
  islandCache.set(node, out);
  return out;
}
const islandKey = new PluginKey<DecorationSet>('nv-ltr-islands');
function islandDecos(doc: ProseNode, from = 0, to = doc.content.size): Decoration[] {
  const decos: Decoration[] = [];
  doc.nodesBetween(from, to, (node, pos) => {
    if (node.type.spec.code) return false;
    if (!node.isTextblock) return true;
    for (const [a, b] of islandsOf(node)) decos.push(Decoration.inline(pos + 1 + a, pos + 1 + b, { class: 'nv-ltr', dir: 'ltr' }));
    return false;
  });
  return decos;
}
/** the top-level blocks touched by a transaction, as [from, to] in the new document */
export function changedBlocks(tr: Transaction): [from: number, to: number][] {
  const doc = tr.doc;
  const out: Range[] = [];
  tr.mapping.maps.forEach((map, i) => {
    const rest = tr.mapping.slice(i + 1);
    map.forEach((_a, _b, from, to) => {
      let a = rest.map(from, -1);
      let b = rest.map(to, 1);
      a = Math.max(0, Math.min(a, doc.content.size));
      b = Math.max(a, Math.min(b, doc.content.size));
      const $a = doc.resolve(a);
      const $b = doc.resolve(b);
      const start = $a.depth ? $a.before(1) : (a > 0 && $a.nodeBefore ? a - $a.nodeBefore.nodeSize : a);
      const end = $b.depth ? $b.after(1) : ($b.nodeAfter ? b + $b.nodeAfter.nodeSize : b);
      out.push([start, end]);
    });
  });
  // one range per block: a transaction can hold hundreds of steps on the same block (e.g. renumbering
  // every item of a long list), and redoing that block once per step froze the window for many seconds
  out.sort((x, y) => x[0] - y[0]);
  const merged: Range[] = [];
  for (const r of out) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}
export const ltrIslands = $prose(() => new Plugin({
  key: islandKey,
  state: {
    init: (_, s) => DecorationSet.create(s.doc, islandDecos(s.doc)),
    // an edit only redoes the blocks it touched (big files: a full rebuild per keystroke was slow)
    apply: (tr, old) => {
      if (!tr.docChanged) return old;
      let set = old.map(tr.mapping, tr.doc);
      for (const [from, to] of changedBlocks(tr)) {
        set = set.remove(set.find(from, to, () => true).filter((d) => d.from >= from && d.to <= to)).add(tr.doc, islandDecos(tr.doc, from, to));
      }
      return set;
    },
  },
  props: { decorations: (s) => islandKey.getState(s) },
}));
