import type { GeometryCollection, Topology } from 'topojson-specification'

// In world-atlas 2.0.2 (50m), the peninsula is an independent ring.
// Use the coastline in the Ukraine ring instead of the internal land border.
export function worldBorders(data: Topology<{ countries: GeometryCollection }>) {
  const { countries } = data.objects
  const geometries = countries.geometries.map((g) => {
    if (g.type !== 'MultiPolygon') return g
    if (g.id === '804') {
      return { ...g, arcs: g.arcs.map((p) => p.map((r) => r.map((a) => (a === 282 ? 639 : a)))) }
    }
    if (g.id === '643') {
      return { ...g, arcs: g.arcs.filter((p) => !p[0].includes(639)) }
    }
    return g
  })
  return { ...countries, geometries }
}
