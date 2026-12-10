import { t as tr } from './i18n.js';
import { fa } from './ui.js';

/** the app icons the person can pick from (renderer/logos) */
export const LOGOS = Object.entries(import.meta.glob('../logos/*.png', { eager: true, query: '?url', import: 'default' }))
  .map(([k, url]) => ({ id: k.match(/(\w+)\.png$/)[1], url })).sort((a, b) => a.id.localeCompare(b.id))
  .map((l) => ({ ...l, fun: l.id.startsWith('m'), get name() { return l.id.startsWith('m') ? tr('logo.funName', { n: fa(Number(l.id.slice(1))) }) : tr('logo.name', { n: fa(Number(l.id)) }); } }));
