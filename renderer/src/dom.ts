// Narrowing helpers for DOM event targets.

/** true when the event target is `container` or sits inside it */
export const isInside = (container: Node, target: EventTarget | null): boolean =>
  target instanceof Node && container.contains(target);

/** the nearest element matching `selector`, starting at the event target */
export const closestFrom = (target: EventTarget | null, selector: string): HTMLElement | null =>
  target instanceof Element ? target.closest<HTMLElement>(selector) : null;
