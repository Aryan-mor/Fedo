// Key chips on the first nine headings while safe mode is on, so each number key has a visible target.
import { $prose } from '@milkdown/kit/utils';
import { Plugin, PluginKey } from '@milkdown/kit/prose/state';
import { Decoration, DecorationSet } from '@milkdown/kit/prose/view';
import type { Node as ProseNode } from '@milkdown/kit/prose/model';
import type { EditorView as ProseView } from '@milkdown/kit/prose/view';
import { Compartment, type Extension } from '@codemirror/state';
import { Decoration as CMDecoration, ViewPlugin, WidgetType as CMWidget, type DecorationSet as CMDecorationSet, type EditorView, type ViewUpdate } from '@codemirror/view';
import { langLocale } from './i18n.js';
import { HEADING_KEY_COUNT, sourceHeadings } from './heading-nav.js';

function keyLabel(n: number): string {
  return new Intl.NumberFormat(langLocale()).format(n);
}

function keyChip(label: string): HTMLElement {
  const el = document.createElement('kbd');
  el.className = 'nv-hkey';
  el.textContent = label;
  el.setAttribute('aria-hidden', 'true');
  return el;
}

class SourceKeyWidget extends CMWidget {
  constructor(private readonly label: string) { super(); }
  toDOM(): HTMLElement { return keyChip(this.label); }
  ignoreEvent(): boolean { return true; }
  eq(other: CMWidget): boolean { return other instanceof SourceKeyWidget && other.label === this.label; }
}

function headingKeyDecos(doc: ProseNode): DecorationSet {
  const decos: Decoration[] = [];
  let n = 0;
  doc.descendants((node, pos) => {
    if (node.type.name !== 'heading') return true;
    n += 1;
    if (n <= HEADING_KEY_COUNT) {
      const label = keyLabel(n);
      decos.push(Decoration.widget(pos + 1, () => keyChip(label), {
        side: -1, ignoreSelection: true, key: `nv-hkey-${n}-${label}`,
      }));
    }
    return false;
  });
  return DecorationSet.create(doc, decos);
}

interface KeyState { on: boolean; decos: DecorationSet }

const headingKeysKey = new PluginKey<KeyState>('nv-hkeys');

/** Draws the number chips in the visual editor. Off until safe mode turns them on. */
export const headingKeysPlugin = $prose(() => new Plugin<KeyState>({
  key: headingKeysKey,
  state: {
    init: (): KeyState => ({ on: false, decos: DecorationSet.empty }),
    apply(tr, value): KeyState {
      const meta: unknown = tr.getMeta(headingKeysKey);
      const on = typeof meta === 'boolean' ? meta : value.on;
      if (!on) return value.on ? { on: false, decos: DecorationSet.empty } : value;
      if (meta === true || tr.docChanged) return { on: true, decos: headingKeyDecos(tr.doc) };
      return value;
    },
  },
  props: {
    decorations(state) { return headingKeysKey.getState(state)?.decos ?? null; },
  },
}));

/** Show or hide the chips. A no-op when the editor is already in that state. */
export function setHeadingKeys(view: ProseView, on: boolean): void {
  const cur = headingKeysKey.getState(view.state);
  if (!cur || cur.on === on) return;
  view.dispatch(view.state.tr.setMeta(headingKeysKey, on).setMeta('addToHistory', false));
}

function sourceKeyDecos(view: EditorView): CMDecorationSet {
  const heads = sourceHeadings(view.state.doc.toString());
  const widgets = [];
  const limit = Math.min(heads.length, HEADING_KEY_COUNT);
  for (let i = 0; i < limit; i++) {
    const h = heads[i];
    if (!h) continue;
    const lineNo = h.line + 1;
    if (lineNo > view.state.doc.lines) continue;
    widgets.push(CMDecoration.widget({
      widget: new SourceKeyWidget(keyLabel(i + 1)), side: -1,
    }).range(view.state.doc.line(lineNo).from));
  }
  return CMDecoration.set(widgets);
}

const sourceKeyPlugin = ViewPlugin.fromClass(class {
  decorations: CMDecorationSet;
  constructor(view: EditorView) { this.decorations = sourceKeyDecos(view); }
  update(u: ViewUpdate): void { if (u.docChanged) this.decorations = sourceKeyDecos(u.view); }
}, { decorations: (v) => v.decorations });

/** Compartment for the source-editor chips, reconfigured when safe mode changes. */
export const headingKeyComp = new Compartment();

/** Extension that shows the chips, or nothing when safe mode is off. */
export function sourceHeadingKeys(on: boolean): Extension {
  return on ? sourceKeyPlugin : [];
}
