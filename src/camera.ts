export type Point = { x: number; y: number }
export type Pin = Point & { code: string; historical?: boolean }
export type View = Point & { k: number }
export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
export const origin: View = { x: 0, y: 0, k: 1 }

// All offsets are in viewport pixels, independent of map scale. Keep the
// capital fixed and move only the flag when several capitals are close.
export function placeFlags(points: Pin[], width: number, height: number) {
  const placed: (Pin & { left: number; top: number })[] = []
  for (const p of [...points].sort((a, b) => Number(!!a.historical) - Number(!!b.historical))) {
    const limit = (x: number, y: number) => ({
      left: clamp(x, 24, width - 24),
      top: clamp(y, 21, height - 21),
    })
    const clear = (pos: { left: number; top: number }) =>
      !placed.some((q) => Math.abs(q.left - pos.left) < 48 && Math.abs(q.top - pos.top) < 41)
    const together = points.filter((q) => q.x === p.x && q.y === p.y)
    const historical = together.filter((q) => q.historical)
    const hasModern = together.length > historical.length
    const dir =
      historical.length > 1
        ? historical.indexOf(p) % 2 === 0
          ? -1
          : 1
        : points.some((q) => q.x > p.x && q.x - p.x < 90 && Math.abs(p.y - q.y) < 72)
          ? -1
          : 1
    const shift = hasModern ? 51 : 28
    let pos = limit(p.x + (p.historical ? dir * shift : 0), p.y - (p.historical && hasModern ? 21 : 33))
    for (let i = 0; !clear(pos) && i < 220; i++) {
      const r = 33 + Math.floor(i / 12) * 24
      const angle = ((i % 12) * Math.PI) / 6 - Math.PI / 2
      pos = limit(p.x + dir * r * Math.cos(angle), p.y + r * Math.sin(angle))
    }
    placed.push({ ...p, ...pos })
  }
  return placed
}
