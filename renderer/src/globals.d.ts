/** values main.js puts on the window before app.js loads, and Chromium APIs missing from lib.dom */
interface Window {
  __nvFonts?: string[];
  __nvFaFaces?: Set<string>;
  queryLocalFonts(): Promise<{ family: string }[]>;
}
