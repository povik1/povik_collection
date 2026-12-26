import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { albums, countries, notes, represented, usablePhotos, bills, states } from '../src/catalog.ts'
import { project, ratio } from '../src/geometry.ts'
import { matches } from '../src/search.ts'
import { placeFlags } from '../src/camera.ts'
import { worldBorders } from '../src/borders.ts'
import atlas from 'world-atlas/countries-50m.json' with { type: 'json' }
import { geoContains } from 'd3-geo'
import { feature } from 'topojson-client'

const data = JSON.parse(readFileSync(new URL('../src/data/collection.json', import.meta.url)))
function asset(folder, name) {
  assert.ok(typeof name === 'string' && name && !name.includes('..') && !/[?#\\/]/.test(name), name)
  assert.ok(existsSync(new URL('../public/' + folder + '/' + name, import.meta.url)), name)
}

test('Каталог сохраняет порядок листов и позиций из JSON', () => {
  assert.deepEqual(
    albums.map((a) => a.id),
    ['europe', 'world'],
  )
  assert.deepEqual(
    notes.map((n) => n.id),
    data.albums.flatMap((a) => a.pages.flat().map((n) => n.id)),
  )
  assert.equal(new Set(notes.map((n) => n.id)).size, notes.length)
  for (const a of albums) {
    for (const [i, page] of a.pages.entries()) {
      for (const n of page) {
        assert.ok(n.id && n.page === i && n.albumId === a.id)
        assert.ok(n.country === null || Object.hasOwn(countries, n.country), n.id)
        assert.ok(n.year === null || Number.isInteger(n.year), n.id)
        assert.ok(n.denomination === null || !!n.denomination?.trim(), n.id)
        assert.ok(n.photos === null || Array.isArray(n.photos), n.id)
      }
    }
  }
})

test('Флаги, столицы и метки относятся к записям коллекции', () => {
  assert.deepEqual(represented, [...new Set(notes.map((n) => n.country).filter(Boolean))])
  for (const code of represented) {
    const c = countries[code]
    assert.ok(c.name && c.capital)
    asset('flags', c.flag)
    assert.ok(Number.isFinite(c.coordinates[0]) && Math.abs(c.coordinates[0]) <= 180)
    assert.ok(Number.isFinite(c.coordinates[1]) && Math.abs(c.coordinates[1]) <= 90)
  }
})

test('Схема допускает отсутствующие фото и только оборотную сторону', () => {
  assert.deepEqual(usablePhotos({ photos: null }), [])
  assert.deepEqual(usablePhotos({ photos: [] }), [])
  assert.deepEqual(usablePhotos({ photos: [null, null] }), [])
  const p = notes.flatMap(usablePhotos)[0]
  if (p) assert.equal(usablePhotos({ photos: [null, p] })[0].index, 1)
})

test('Все указанные фото существуют, углы переводятся в прямоугольник без отражения', () => {
  for (const n of notes)
    for (const photo of usablePhotos(n)) {
      asset('photos', photo.file)
      const c = photo.corners
      if (!c) continue
      assert.ok(c.length === 8 && c.every((v) => Number.isFinite(v) && v >= 0))
      const w = 600,
        h = w / ratio(c),
        m = project(c, w, h)
      assert.ok(Number.isFinite(h) && h > 0)
      for (let i = 0; i < 4; i++) {
        const x = c[2 * i],
          y = c[2 * i + 1],
          z = m[3] * x + m[7] * y + 1
        assert.ok(Math.abs((m[0] * x + m[4] * y + m[12]) / z - (i === 1 || i === 2 ? w : 0)) < 1e-4)
        assert.ok(Math.abs((m[1] * x + m[5] * y + m[13]) / z - (i >= 2 ? h : 0)) < 1e-4)
        const j = (i + 1) % 4,
          k = (i + 2) % 4
        assert.ok((c[2 * j] - x) * (c[2 * k + 1] - y) > (c[2 * j + 1] - y) * (c[2 * k] - x), n.id)
      }
    }
})

test('Поиск объединяет условия, сохраняет точность чисел и обрабатывает null', () => {
  assert.ok(matches('', '', null, null))
  assert.ok(!matches('1991', '', null, null))
  assert.ok(!matches('5', '', '50', null))
  assert.ok(!matches('1', '', null, 1991))
  for (const n of notes) {
    const country = countries[n.country]?.name || ''
    assert.ok(
      matches([country.toUpperCase(), n.denomination, n.year].join(' '), country, n.denomination, n.year),
    )
  }
  assert.equal(bills(11), 'купюр')
  assert.equal(bills(21), 'купюра')
  assert.equal(states(2), 'страны')
})

test('Совпадающие столицы получают отдельные метки с общей точкой привязки', () => {
  const points = [true, false, true].map((historical, i) => ({ code: String(i), historical, x: 145, y: 100 }))
  const placed = placeFlags(points, 300, 260)
  assert.equal(placed.length, 3)
  assert.equal(placed[0].left, 145)
  for (const [index, p] of placed.entries()) {
    assert.equal(p.x, 145)
    assert.equal(p.y, 100)
    for (const q of placed.slice(index + 1))
      assert.ok(Math.abs(p.left - q.left) >= 48 || Math.abs(p.top - q.top) >= 41)
  }
})

test('Карта показывает Крым в границах Украины', () => {
  const world = feature(atlas, worldBorders(atlas))
  const here = world.features.filter((f) => geoContains(f, [34.1, 44.95]))
  assert.deepEqual(
    here.map((f) => f.id),
    ['804'],
  )
})

import { pagesBase } from '../src/paths.ts'
test('Базовый путь учитывает подпапки GitHub Pages с завершающим слешем и без него', () => {
  for (const supplied of ['album', '/album', '/album/', '/album///']) {
    assert.equal(pagesBase(supplied) + 'photos/', '/album/photos/')
    assert.equal(pagesBase(supplied) + 'flags/', '/album/flags/')
  }
  for (const supplied of ['/', undefined, '', './']) {
    assert.equal(pagesBase(supplied), './')
  }
})
