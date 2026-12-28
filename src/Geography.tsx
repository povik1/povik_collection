import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import atlas from 'world-atlas/countries-50m.json'
import { Plus, Minus, X, Globe2 } from 'lucide-react'
import { bills, countries, notes, states } from './catalog'
import { worldBorders } from './borders'
import { regionCatalog, type Region } from './regions'
import { usePanZoom } from './usePanZoom'
import { Grid, Tool, type OpenNote } from './Controls'

const width = 1100, height = 540
const data = atlas as unknown as Topology<{ countries: GeometryCollection }>
const land = feature(data, worldBorders(data))
const projection = geoNaturalEarth1().fitExtent([[12,14],[width-12,height-12]],land)
const draw = geoPath(projection)
const outlines = draw(land) ?? ''
const regions = regionCatalog(land.features, countries, notes).map(region => ({
  ...region, path: draw(land.features.find(f => f.id === region.id)!) ?? '',
}))
const scaleFor = (w: number, h: number) => Math.min(w / width, h / height)
function europe(w: number, h: number) {
  const [x,y] = projection([17, 49.7])!
  const [west] = projection([-9, 40])!
  const [,north] = projection([17, 65])!
  const scale = Math.min(w / (2 * (x-west)), h / (2 * (y-north)))
  return { k: scale / scaleFor(w,h), x: (width/2-x) * scale, y: (height/2-y) * scale }
}

function CatalogPanel({ region, open, close }: { region: Region; open: OpenNote; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => {
      el.close()
    }
  }, [])
  return (
    <dialog className="region-panel" ref={dialog} aria-labelledby="region-title"
      onCancel={e => { e.preventDefault(); close() }}
      onClick={e => {
        if (e.target === e.currentTarget && e.clientX < e.currentTarget.getBoundingClientRect().left) close()
      }}>
      <header>
        <div>
          <h2 id="region-title">{region.name}</h2>
          <p>{region.notes.length} {bills(region.notes.length)}</p>
        </div>
        <Tool label="Закрыть каталог" className="round" onClick={close}><X /></Tool>
      </header>
      {region.issuers.map(group => (
        <section key={group.name} aria-label={group.name}>
          {(region.issuers.length > 1 || group.name !== region.name) &&
            <h3>{group.name} <span>{group.notes.length}</span></h3>}
          <Grid list={group.notes} order={region.notes} open={open} />
        </section>
      ))}
    </dialog>
  )
}

export default function Geography({ open }: { open: OpenNote }) {
  const [selected, select] = useState<typeof regions[number]>()
  const [[w,h], resize] = useState([0,0])
  const { view, ref, zoom, center, handlers, dragging, reset } = usePanZoom(24, true)
  const scale = scaleFor(w,h) * view.k
  useLayoutEffect(() => {
    const obs = new ResizeObserver(([r]) => {
      const { width, height } = r.contentRect
      if (!width || !height) return
      resize([width,height])
      center(europe(width,height))
    })
    obs.observe(ref.current!)
    return () => obs.disconnect()
  }, [ref])

  // The pan handler captures pointers on the map, so remember the shape
  // under the initial press. Wait for the click after touch-up so the same
  // tap cannot also dismiss the new dialog. Ignore drags and pinch gestures.
  const press = useRef<{ id: number; x: number; y: number; region: typeof regions[number] } | null>(null)
  function start(e: PointerEvent<HTMLDivElement>) {
    const id = (e.target as Element).getAttribute('data-region')
    const region = regions.find(r => r.id === id)
    press.current = e.isPrimary && e.button === 0 && region
      ? { id: e.pointerId, x: e.clientX, y: e.clientY, region } : null
  }
  function check(e: PointerEvent<HTMLDivElement>) {
    const p = press.current
    if (p && (p.id !== e.pointerId || Math.hypot(p.x-e.clientX, p.y-e.clientY) > 6)) press.current = null
  }
  return (
    <>
      <div className="section-heading map-title">
        <h1>География коллекции</h1>
        <span>{regions.length} {states(regions.length)}</span>
      </div>
      <div className="map-card">
        <div className="map-bar">
          <span>Нажмите на страну с жёлтой границей</span>
          <div>
            <button onClick={() => center(europe(w,h))}>Европа</button>
            <button onClick={reset} aria-label="Показать весь мир"><Globe2 size={17} />Весь мир</button>
          </div>
        </div>
        <div className={'map-area' + (dragging ? ' grabbing' : view.k > 1 ? ' draggable' : '')}
          ref={ref} {...handlers} role="group" aria-label="Карта стран коллекции"
          onPointerDownCapture={start}
          onPointerMoveCapture={check}
          onPointerCancelCapture={() => { press.current = null }}
          onPointerUpCapture={check}
          onClick={e => {
            if (!e.detail) return
            const p = press.current
            press.current = null
            if (p) select(p.region)
          }}
        >
          <svg className="world" width="100%" height="100%" aria-label="Карта мира" role="group">
            <g transform={'translate(' + (w/2+view.x) + ' ' + (h/2+view.y) + ') scale(' + scale + ') translate(-550 -270)'}>
              <path d={outlines} className="land" vectorEffect="non-scaling-stroke" />
              {regions.map(r => (
                <path key={r.id} d={r.path} data-region={r.id}
                  className="territory" vectorEffect="non-scaling-stroke"
                  role="button" aria-label={r.name} aria-haspopup="dialog" tabIndex={-1}
                  aria-pressed={selected?.id === r.id}
                  onClick={e => { if (e.detail === 0) select(r) }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      select(r)
                    }
                  }}
                />
              ))}
              {selected && <path className="chosen" d={selected.path}
                vectorEffect="non-scaling-stroke" pointerEvents="none" />}
            </g>
          </svg>
        </div>
        <div className="map-controls">
          <Tool label="Приблизить карту" disabled={view.k >= 24} onClick={() => zoom(view.k * 1.5)}><Plus /></Tool>
          <Tool label="Отдалить карту" disabled={view.k <= 1} onClick={() => zoom(view.k / 1.5)}><Minus /></Tool>
        </div>
      </div>
      <div className="countries" role="group" aria-label="Выбор страны из списка">
        {regions.map(r => (
          <button key={r.id} onClick={() => select(r)} aria-haspopup="dialog" aria-pressed={r.id === selected?.id}>
            {r.name}
          </button>
        ))}
      </div>
      {selected && <CatalogPanel region={selected} open={open} close={() => select(undefined)} />}
    </>
  )
}
