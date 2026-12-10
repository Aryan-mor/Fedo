// Shapes used by the assistant (fedora.ts).

export interface Character {
  id: string;
  name?: string;
  face?: string;
  full?: string;
  /** the user's own uploaded character */
  own?: boolean;
}

export interface CharacterPatch {
  aiChar: string;
  aiName?: string;
  aiIconCustom?: string | null;
  [imageKey: string]: string | null | undefined;
}

/** the floating assistant card */
export interface Card {
  box: HTMLElement;
  place: () => void;
  view: unknown;
  onClose: (() => unknown) | null;
  close: () => void;
  /** the button that opened it, so a second click closes it */
  anchor?: Element | null;
}

/** where the assistant menu opens */
export interface MenuOptions {
  atButton?: boolean;
  pin?: { top: number; left: number; right: number } | null;
}

export interface AnswerRequest {
  kind: string;
  level?: string;
  example?: boolean;
  question?: string;
  answer?: string;
  system?: string;
  userText?: string;
  name?: string;
}

export interface JobResult {
  text: string;
  model?: string;
  fallback?: boolean;
}

/** a running request to the AI service */
export interface Job {
  promise: Promise<JobResult>;
  cancel: () => unknown;
}

/** a whole-document run whose suggestions are accepted one by one */
export interface Review {
  cmd: string;
  kind: string;
  hist: string | null;
  accepted: number;
  total: number;
  done: number;
  busy: boolean;
  found: number;
  cancel: (() => void) | null;
  job?: Job;
  paint?: () => void;
  maybeEnd?: () => void;
}

/** progress of a result written into a tab beside the source */
export interface OutputProgress {
  working: boolean;
  total: number;
  done: number;
  err?: unknown;
  partial?: boolean;
  resume?: () => unknown;
}

export interface ModelInfo {
  id: string;
  status?: string;
}

export interface PopElement extends HTMLElement {
  _cleanup?: () => void;
  _onClose?: () => void;
}

export interface MenuElement extends HTMLElement {
  _close?: () => void;
}

export interface SettingsElement extends HTMLElement {
  _show?: (section: string) => void;
}
