import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  Plus,
  Minus,
  X,
  Scan,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import { albums, flagUrl, countryName, faceName, noteLabel, usablePhotos, type Note } from './catalog'
import { Arrows, Tool } from './Controls'
import { Picture, Missing } from './Picture'
import { ratio } from './geometry'
import { usePanZoom } from './usePanZoom'

const initial = { rotation: 0, x: 1, y: 1 }
type Direction = 'left' | 'right' | 'up' | 'down'

function PhotoViewer({ note, wide, expand, reverse }: { note: Note; reverse: boolean; wide: boolean; expand: () => void }) {
  const [errors, fail] = useState<number[]>([])
  const shots = usablePhotos(note).filter((p) => !errors.includes(p.index))
  const [index, change] = useState(reverse && shots.length > 1 ? 1 : 0)
  const shot = shots[index] ?? shots[0]
  const [{ rotation, x, y }, adjust] = useState(initial)
  const { ref, view, zoom, handlers, dragging, reset } = usePanZoom(6, false)
  const [box, size] = useState([0, 0])
  const [turn, direction] = useState<Direction>()
  const flipped = rotation % 180 !== 0
  const [fullRatio, readRatio] = useState(2)
  const aspect = shot?.corners ? ratio(shot.corners) : fullRatio
  const width = flipped ? Math.min(box[1], box[0] * aspect) : Math.min(box[0], box[1] * aspect)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new ResizeObserver(([r]) => size([r.contentRect.width - 32, r.contentRect.height - 32]))
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  function flip(side: Direction, to?: number) {
    if (shots.length < 2) return
    direction(side)
    change(to ?? (index + (side === 'left' || side === 'up' ? -1 : 1) + shots.length) % shots.length)
  }
  function mirror(horizontal: boolean) {
    adjust((s) => (horizontal !== flipped ? { ...s, x: -s.x } : { ...s, y: -s.y }))
  }
  function restore() {
    reset()
    adjust(initial)
  }
  return (
    <div className="photo-viewer">
      <div className="canvas-wrap">
        <div
          className={'canvas' + (view.k > 1 ? (dragging ? ' grabbing' : ' draggable') : '')}
          ref={ref}
          {...handlers}
        >
          {!shot ? (
            <Missing />
          ) : (
            <div
              style={{
                width: Math.max(0, width),
                transform: 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.k + ')',
              }}
              className="sizing"
            >
              <div
                className="orientation"
                style={{ transform: 'rotate(' + rotation + 'deg) scale(' + x + ',' + y + ')' }}
              >
                <div key={shot.index} className={turn ? 'turn ' + turn : ''}>
                  <Picture
                    eager
                    shot={shot}
                    onAspect={readRatio}
                    alt={noteLabel(note) + '. ' + faceName(shot.index) + ' сторона'}
                    onError={() => {
                      fail((es) => [...es, shot.index])
                      change(0)
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
        <Tool className="expand" label={wide ? 'Свернуть панель' : 'Развернуть панель'} onClick={expand}>
          {wide ? <Minimize2 /> : <Maximize2 />}
        </Tool>
      </div>
      {shot && (
        <>
          {shots.length > 1 && (
            <div className="side-bar">
              <div className="switch faces" aria-label="Сторона купюры" role="group">
                {shots.map((s, i) => (
                  <button
                    key={s.index}
                    aria-pressed={s.index === shot.index}
                    onClick={() => {
                      if (s.index !== shot.index) flip(i > index ? 'right' : 'left', i)
                    }}
                  >
                    {faceName(s.index)}
                  </button>
                ))}
              </div>
              <div className="directions" role="group" aria-label="Перевернуть купюру">
                <Tool label="Перевернуть влево" onClick={() => flip('left')}>
                  <ArrowLeft />
                </Tool>
                <Tool label="Перевернуть вправо" onClick={() => flip('right')}>
                  <ArrowRight />
                </Tool>
                <Tool label="Перевернуть вверх" onClick={() => flip('up')}>
                  <ArrowUp />
                </Tool>
                <Tool label="Перевернуть вниз" onClick={() => flip('down')}>
                  <ArrowDown />
                </Tool>
              </div>
            </div>
          )}
          <div className="image-tools" role="group" aria-label="Инструменты просмотра">
            <div>
              <Tool
                label="Повернуть на 90° влево"
                onClick={() => adjust((s) => ({ ...s, rotation: s.rotation - 90 }))}
              >
                <RotateCcw />
              </Tool>
              <Tool
                label="Повернуть на 90° вправо"
                onClick={() => adjust((s) => ({ ...s, rotation: s.rotation + 90 }))}
              >
                <RotateCw />
              </Tool>
              <Tool
                label="Отразить по горизонтали"
                aria-pressed={(flipped ? y : x) < 0}
                onClick={() => mirror(true)}
              >
                <FlipHorizontal2 />
              </Tool>
              <Tool
                label="Отразить по вертикали"
                aria-pressed={(flipped ? x : y) < 0}
                onClick={() => mirror(false)}
              >
                <FlipVertical2 />
              </Tool>
            </div>
            <div>
              <Tool label="Уменьшить" disabled={view.k <= 1} onClick={() => zoom(view.k / 1.3)}>
                <Minus />
              </Tool>
              <button className="percent" title="Масштаб 100%" onClick={reset}>
                {Math.round(view.k * 100)}%
              </button>
              <Tool label="Увеличить" disabled={view.k >= 6} onClick={() => zoom(view.k * 1.3)}>
                <Plus />
              </Tool>
              <Tool label="Сбросить вид" onClick={restore}>
                <Scan />
              </Tool>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export function Viewer({
  list,
  reverse,
  index,
  move,
  close,
}: {
  list: Note[]
  reverse: boolean
  index: number
  move: (n: number) => void
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [wide, expand] = useState(false)
  const note = list[index]
  const album = albums.find(a => a.id === note.albumId)!
  useEffect(() => {
    const el = dialog.current!
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.showModal()
    return () => {
      el.close()
      document.body.style.overflow = original
    }
  }, [])
  useLayoutEffect(() => {
    dialog.current?.scrollTo(0, 0)
  }, [index])
  return (
    <dialog
      className={'viewer' + (wide ? ' wide' : '')}
      ref={dialog}
      aria-label="Просмотр купюры"
      onClick={(e) => {
        if (e.target === dialog.current && e.clientX < e.currentTarget.getBoundingClientRect().left) close()
      }}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        if (e.key === 'ArrowRight' && index < list.length - 1) move(index + 1)
        if (e.key === 'ArrowLeft' && index > 0) move(index - 1)
      }}
    >
      <div className="viewer-head">
        <span aria-live="polite">
          Купюра {index + 1} <span>из {list.length}</span>
        </span>
        <Arrows index={index} count={list.length} move={move} />
        <Tool label="Закрыть просмотр" className="round close" onClick={close}>
          <X />
        </Tool>
      </div>
      <div className="note-title">
        {note.country && <img src={flagUrl(note.country)} alt="" />}
        <div><h2>{note.denomination ?? 'Номинал не указан'}</h2>
          <p>{countryName(note)} · {note.year ?? 'Год не указан'}</p></div>
      </div>
      <PhotoViewer reverse={reverse} key={note.id} note={note} wide={wide} expand={() => expand(!wide)} />
      {note.description && <p className="note-story">{note.description}</p>}
      <dl className="metadata">
        <div><dt>Альбом</dt><dd>{album.name}</dd></div>
        <div><dt>Лист</dt><dd>{note.page + 1} из {album.pages.length}</dd></div>
        <div><dt>Ячейка</dt><dd>{album.pages[note.page].indexOf(note) + 1}</dd></div>
      </dl>
    </dialog>
  )
}
