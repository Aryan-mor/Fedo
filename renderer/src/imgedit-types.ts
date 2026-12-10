// Shapes used by the image editor (imgedit.ts).

/** [x, y] in image pixels */
export type Point = number[];

export interface CropBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** one thing on the drawing: a stroke, an arrow, a shape, an emoji or a text */
export interface DrawObject {
  type: string;
  kind?: string;
  tool?: string;
  color?: string;
  w?: number;
  pts?: Point[];
  a?: Point;
  b?: Point;
  x?: number;
  y?: number;
  size?: number;
  amt?: number;
  fill?: boolean;
  ch?: string;
  text?: string;
  bg?: string;
  font?: string;
  /** screen box set while painting, used for hit testing */
  _box?: CropBox;
  _editing?: boolean;
}

/** what the held pointer is doing */
export interface Drag {
  kind: string;
  h?: string;
  p0?: Point;
  c0?: CropBox;
  o?: DrawObject;
  o0?: DrawObject;
  shift?: boolean;
  removed?: number;
  moved?: boolean;
}

export interface TextEdit {
  o: DrawObject;
  box: HTMLElement;
  isNew: boolean;
  before: string | null;
}

export interface ImageEditorResult {
  bytes: Uint8Array;
  ext: string;
}

export interface ImageEditorOptions {
  src: string;
  ext: string;
  fonts?: { id: string; name: string }[];
  emoji?: {
    pins(): string[];
    recent(): string[];
    setPins(list: string[]): void;
    used(emoji: string): void;
  };
  note?: string;
  colors?: { get(): string[]; set(list: string[]): void };
}
