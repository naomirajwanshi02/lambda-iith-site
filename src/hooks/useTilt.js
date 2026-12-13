// Cobalt redesign: Cobalt keeps surfaces still (no 3D tilt, no scroll reveals),
// and content is visible by default. These stay as no-ops so the pages that call
// them keep working unchanged.
export function attachTilt() { return () => {} }
export function revealOnScroll() {}
