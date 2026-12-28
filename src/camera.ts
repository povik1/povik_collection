export type Point = { x: number; y: number }
export type View = Point & { k: number }
export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
export const origin: View = { x: 0, y: 0, k: 1 }
