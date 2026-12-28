import { geoContains } from 'd3-geo'
import type { Feature } from 'geojson'
import type { Country, Note } from './catalog'

export type Issuer = { name: string; notes: Note[] }
export type Region = { id: string; name: string; issuers: Issuer[]; notes: Note[] }

// Use each issuer's own capital, including historical capitals. An explicit
// atlas ID handles offshore coordinates and disputed boundaries in the atlas.
export function regionCatalog(features: Feature[], countries: Record<string, Country>, notes: Note[]) {
  const byIssuer = new Map<string, string>()
  const regions = new Map<string, Region>()
  for (const note of notes) {
    if (!note.country) continue
    const country = countries[note.country]
    let id = byIssuer.get(note.country)
    if (!id) {
      const [lon, lat] = country.coordinates
      const target = country.mapId
        ? features.find(f => f.id === country.mapId)
        : features.find(f => geoContains(f, [lon, lat]))
      if (!target?.id) throw new Error('Укажите mapId для ' + country.name)
      id = String(target.id)
      byIssuer.set(note.country, id)
    }
    const name = country.mapName ?? country.name
    let region = regions.get(id)
    if (!region) {
      region = { id, name, issuers: [], notes: [] }
      regions.set(id, region)
    }
    const label = note.issuer ?? country.name
    let issuer = region.issuers.find(g => g.name === label)
    if (!issuer) {
      issuer = { name: label, notes: [] }
      region.issuers.push(issuer)
    }
    issuer.notes.push(note)
  }
  for (const region of regions.values()) {
    // Modern issuer first. Keep the album order inside each group.
    region.issuers.sort((a,b) => Number(b.name === region.name) - Number(a.name === region.name))
    region.notes = region.issuers.flatMap(group => group.notes)
  }
  return [...regions.values()].sort((a,b) => a.name.localeCompare(b.name, 'ru'))
}
