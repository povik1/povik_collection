import { useLayoutEffect, useState, useRef } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import atlas from 'world-atlas/countries-50m.json'
import { Plus, Minus, Scan, X } from 'lucide-react'
import { bills, countries, flagUrl, notes, represented, states } from './catalog'
import { placeFlags } from './camera'
import { worldBorders } from './borders'
import { usePanZoom } from './usePanZoom'
import { Grid, Tool, type OpenNote } from './Controls'

const width = 1100,
  height = 540
const data = atlas as unknown as Topology<{ countries: GeometryCollection }>
const land = feature(data, worldBorders(data))
const projection = geoNaturalEarth1().fitExtent(
  [
    [12, 14],
    [width - 12, height - 12],
  ],
  land,
)
const draw = geoPath(projection)
const outlines = draw(land) ?? ''

export default function Geography({ open }: { open: OpenNote }) {
  const [code, select] = useState<string>('')
  const [box, resize] = useState([0, 0])
  const { view, ref, zoom, handlers, dragging, reset } = usePanZoom(16, true)
  const results = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const obs = new ResizeObserver(([r]) => resize([r.contentRect.width, r.contentRect.height]))
    obs.observe(ref.current!)
    return () => obs.disconnect()
  }, [ref])
  const [w, h] = box,
    scale = Math.min(w / width, h / height) * view.k
  const pins = represented
    .map((key) => {
      const place = countries[key]
      const coords = place.modernCapital?.coordinates ?? place.coordinates
      const [x, y] = projection([coords[0], coords[1]])!
      return {
        x: (x - width / 2) * scale + w / 2 + view.x,
        y: (y - height / 2) * scale + h / 2 + view.y,
        code: key,
        historical: place.historical,
      }
    })
    .filter((p) => p.x >= 0 && p.y >= 0 && p.x <= w && p.y <= h)
  const markers = placeFlags(pins, w, h)
  function stepZoom(k: number) {
    const selected = pins.filter((p) => p.code === code)
    const focus = selected.length ? selected : pins
    if (!focus.length) {
      zoom(k)
      return
    }
    const x = focus.reduce((s, p) => s + p.x, 0) / focus.length - w / 2
    const y = focus.reduce((s, p) => s + p.y, 0) / focus.length - h / 2
    zoom(k, { x, y })
  }
  const list = notes.filter((n) => n.country === code)
  function show(key: string) {
    select(key)
    if (key)
      requestAnimationFrame(() => {
        const el = results.current
        if (el && el.getBoundingClientRect().top > window.innerHeight - 260)
          el.scrollIntoView({
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            block: 'start',
          })
      })
  }
  return (
    <>
      <div className="section-heading map-title">
        <h1>География коллекции</h1>
        <span>
          {represented.length} {states(represented.length)}
        </span>
      </div>
      <div className="map-card">
        <div
          className={'map-area' + (dragging ? ' grabbing' : view.k > 1 ? ' draggable' : '')}
          ref={ref}
          {...handlers}
          role="group"
          aria-label="Карта мира с метками столиц"
        >
          <svg className="world" width="100%" height="100%" aria-hidden="true">
            <g
              transform={
                'translate(' +
                (w / 2 + view.x) +
                ' ' +
                (h / 2 + view.y) +
                ') scale(' +
                scale +
                ') translate(-550 -270)'
              }
            >
              <path
                d={outlines}
                stroke="#f9f7ec"
                strokeWidth={0.75 / Math.sqrt(view.k)}
                fill="#9db9a7"
                strokeLinejoin="round"
              />
            </g>
            {markers.map((p) => (
              <g key={p.code} fill="#075d45" stroke="#075d45">
                <line x1={p.x} y1={p.y} x2={p.left} y2={p.top} strokeWidth="1.7" />
                <circle cx={p.x} cy={p.y} r="3.5" stroke="white" strokeWidth="1.25" />
              </g>
            ))}
          </svg>
          {markers.map((p) => {
            const c = countries[p.code],
              title = c.name + ' · ' + (c.modernCapital ? 'ориентир — ' + c.modernCapital.name : c.capital)
            return (
              <button
                type="button"
                className="pin"
                key={p.code}
                style={{ left: p.left, top: p.top }}
                aria-label={title}
                title={title}
                aria-pressed={p.code === code}
                onClick={() => show(p.code)}
              >
                <img src={flagUrl(p.code)} alt="" draggable={false} />
              </button>
            )
          })}
        </div>
        <div className="map-controls">
          <Tool label="Приблизить карту" disabled={view.k >= 16} onClick={() => stepZoom(view.k * 1.5)}>
            <Plus />
          </Tool>
          <Tool label="Отдалить карту" disabled={view.k <= 1} onClick={() => stepZoom(view.k / 1.5)}>
            <Minus />
          </Tool>
          <Tool label="Показать весь мир" onClick={reset}>
            <Scan />
          </Tool>
        </div>
      </div>
      <div className="countries">
        {represented.map((key) => (
          <button key={key} onClick={() => show(key === code ? '' : key)} aria-pressed={key === code}>
            <img src={flagUrl(key)} alt="" />
            {countries[key].name}
            <span>{notes.filter((n) => n.country === key).length}</span>
          </button>
        ))}
      </div>
      {code && (
        <div className="country-list" ref={results}>
          <div className="section-heading">
            <h2>{countries[code].name}</h2>
            <span>
              {list.length} {bills(list.length)}
            </span>
            <Tool label="Закрыть список" onClick={() => select('')}>
              <X />
            </Tool>
          </div>
          <Grid list={list} open={open} />
        </div>
      )}
    </>
  )
}
