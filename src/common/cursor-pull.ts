// The drift of a gradient background toward the cursor, shared by the
// buttons and the topic tags so they move alike.

// How far the background is allowed to drift toward the cursor, in px.
export const MAX_PULL = 6;
// Fraction of the cursor's distance from the center the background follows.
export const PULL_STRENGTH = 0.3;

export const PULL_SPRING = { stiffness: 250, damping: 22, mass: 0.3 };

export const clampPull = (value: number) =>
  Math.max(-MAX_PULL, Math.min(MAX_PULL, value));

// How far to pull toward a cursor at (x, y) over an element with this rect.
export const pullToward = (rect: DOMRect, x: number, y: number) => ({
  x: clampPull((x - rect.left - rect.width / 2) * PULL_STRENGTH),
  y: clampPull((y - rect.top - rect.height / 2) * PULL_STRENGTH)
});
