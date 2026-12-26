const tokens = (text: string) =>
  text
    .toLocaleLowerCase('ru')
    .replaceAll('ё', 'е')
    .match(/\d+|\p{L}+/gu) || []

export function matches(query: string, country: string, denomination: string | null, year: number | null) {
  const words = tokens([country, denomination ?? '', year ?? ''].join(' '))
  return tokens(query).every((token) =>
    words.some((word) => (/^\d+$/.test(token) ? word === token : word.includes(token))),
  )
}
