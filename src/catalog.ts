import collection from './data/collection.json' with { type: 'json' }

export interface Country {
  name: string
  capital: string
  coordinates: number[]
  mapId?: string
  mapName?: string
  historical?: boolean
  modernCapital?: { name: string; coordinates: number[] }
  flag: string
}
export type Photo = { file: string; corners?: number[] }
export interface Entry {
  id: string
  country: string | null
  denomination: string | null
  year: number | null
  issuer?: string
  description?: string
  pockets?: number
  photos: (Photo | null)[] | null
}
export type Note = Entry & { albumId: string; page: number }
export type Album = { id: string; name: string; pages: Note[][]; notes: Note[] }

export const countries: Record<string, Country> = collection.countries
export const albums: Album[] = collection.albums.map(({ id, name, pages }) => {
  const sheets = pages.map((page, i) => page.map((note) => ({ ...note, page: i, albumId: id })))
  return { id, name, pages: sheets, notes: sheets.flat() }
})
export const notes = albums.flatMap((album) => album.notes)
export const represented = [
  ...new Set(notes.flatMap((n) => (n.country && countries[n.country] ? [n.country] : []))),
]
export const countryName = ({ country }: Entry) => (country && countries[country]?.name) || 'Не указана'
export const photoUrl = (p: Photo) => import.meta.env.BASE_URL + 'photos/' + p.file
export const flagUrl = (code: string) => import.meta.env.BASE_URL + 'flags/' + countries[code].flag
export const usablePhotos = (n: Entry) =>
  (n.photos ?? []).flatMap((p, index) => (p?.file ? [{ ...p, index }] : []))
export const faceName = (i: number) => ['Лицевая', 'Оборотная'][i] || 'Фото ' + (i + 1)
export const noteLabel = (n: Note) =>
  [n.denomination || 'Номинал не указан', countryName(n), n.year ?? 'Год не указан'].join(', ')

const plural = new Intl.PluralRules('ru')
function countForm(n: number, one: string, few: string, many: string) {
  const rule = plural.select(n)
  return rule === 'one' ? one : rule === 'few' ? few : many
}
export const bills = (n: number) => countForm(n, 'купюра', 'купюры', 'купюр')
export const states = (n: number) => countForm(n, 'страна', 'страны', 'стран')
export const sheets = (n: number) => countForm(n, 'лист', 'листа', 'листов')
