import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Book, ChevronLeft, ChevronRight } from 'lucide-react'
import { bills, sheets, countries, noteLabel, usablePhotos, type Album, type Note } from './catalog'
import { ratio } from './geometry'
import { Picture, Missing } from './Picture'
import { Cover, Mark } from './Ornaments'
import { Tool, type OpenNote } from './Controls'

type Props = { album: Album; open: OpenNote; page: number; animateOpen: boolean }

function Pocket({ note, back, select }: { note: Note; back: boolean; select: () => void }) {
  const shot = usablePhotos(note).find(p => p.index === Number(back))
  const aspect = ratio(shot?.corners)
  return (
    <button className="pocket" onClick={select} aria-label={noteLabel(note) + (back ? ', оборотная сторона' : '')}>
      {shot ? (
        <span className={aspect < 1 ? 'bill vertical' : 'bill'} style={{ '--ratio': aspect } as CSSProperties}>
          <Picture shot={shot} alt={noteLabel(note)} eager />
        </span>
      ) : <Missing />}
    </button>
  )
}

export function AlbumBook({ album, page, open, animateOpen }: Props) {
  // Each turn reveals the back of the physical sheet that just moved to the left.
  const count = album.pages.length
  const end = Math.max(1, count)
  const previous = useRef(animateOpen ? -1 : page)
  const [from, setFrom] = useState<number | null>(null)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const closed = page === -1
  const last = page === end
  const path = '#albums/' + album.id + '/'
  function go(next: number) {
    if (next < -1 || next > end || next === page) return
    location.hash = path + (next === -1 ? 'cover' : next === end ? 'end' : next + 1)
  }
  useLayoutEffect(() => {
    const old = previous.current
    previous.current = page
    if (old === page || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setFrom(old)
    const timer = window.setTimeout(() => setFrom(null), 750)
    return () => clearTimeout(timer)
  }, [page])
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]') ||
        (e.target instanceof HTMLElement && e.target.closest('select, input, textarea'))) return
      const target = { ArrowRight: page + 1, ArrowLeft: page - 1, Home: 0, End: end - 1 }
      if (Object.hasOwn(target, e.key)) {
        e.preventDefault()
        go(target[e.key as keyof typeof target])
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  })
  const firsts = new Map<string, number>()
  for (const n of album.notes) if (n.country && !firsts.has(n.country)) firsts.set(n.country, n.page)

  function inside(front: boolean) {
    if (front && count) return (
      <div className="book-index">
        <Mark />
        <h2>Содержание</h2>
        <div className="index-list">
          {Array.from(firsts, ([id, i]) => (
            <button key={id} onClick={() => go(i)} aria-label={countries[id].name + ', лист ' + (i + 1)}>
              <span>{countries[id].name}</span><i />{i + 1}
            </button>
          ))}
        </div>
      </div>
    )
    return (
      <div className="endpaper">
        <Mark />
        <h2>{album.name}</h2>
        <p>{count ? count + ' ' + sheets(count) + ' · ' + album.notes.length + ' ' + bills(album.notes.length) : 'Здесь пока нет купюр'}</p>
        <button onClick={() => go(front ? -1 : 0)}>{front ? 'Закрыть альбом' : 'К началу'}</button>
      </div>
    )
  }
  function face(position: number, back: boolean) {
    if (position < 0) return back ? null : (
      <button className="jacket" onClick={() => go(0)} aria-label="Открыть альбом">
        <Cover world={album.id === 'world'} />
        <span>{album.name}</span>
      </button>
    )
    const i = back ? position - 1 : position
    const notes = album.pages[i] ?? []
    return (
      <div className={'leaf ' + (back ? 'verso' : 'recto')}>
        {i < 0 || i === end ? inside(i < 0) : (
          <>
            <div className="sleeves" style={{ gridTemplateRows: 'repeat(' + (notes.length ? Math.max(notes.length,notes[0].pockets ?? 0) : 3) + ', minmax(0,1fr))' }}>
              {notes.map(note => (
                <Pocket key={note.id} note={note} back={back} select={() => open(note, album.notes, back)} />
              ))}
              {Array.from({ length: (notes[0]?.pockets ?? notes.length) - notes.length }, (_, slot) => <div className="pocket" aria-hidden="true" key={slot} />)}
              {!notes.length && <><div className="pocket"/><div className="pocket">Здесь пока нет купюр</div><div className="pocket"/></>}
            </div>
            <div className="folio">{count ? 'Лист ' + (i + 1) : 'Пустой лист'} · {back ? 'оборот' : 'лицевая сторона'}</div>
          </>
        )}
      </div>
    )
  }
  const turning = from !== null
  const forward = turning && page > from
  const left = forward ? from : page
  const right = turning && !forward ? from : page
  const title = closed ? 'Обложка' : last ? 'Конец альбома' : count ? 'Лист ' + (page + 1) + ' из ' + count : 'Пустой лист'
  return (
    <section className={'reader' + (album.id === 'world' ? ' umber' : '')}>
      <div className="reader-head">
        <a href="#albums"><ArrowLeft size={18}/>Альбомы</a>
        <h1>{album.name}</h1>
        <span>{album.notes.length} {bills(album.notes.length)}</span>
      </div>
      <div className="reading-table">
        <Tool className="round edge" label="Предыдущий лист" disabled={closed} onClick={() => go(page - 1)}><ChevronLeft /></Tool>
        <div className={'binding' + (closed ? ' shut' : '') + (last ? ' at-end' : '') + (turning ? ' moving' : '') + (from === -1 ? ' opening' : '')}
          onPointerDown={e => {
            swiped.current = false
            drag.current = e.isPrimary && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null
          }}
          onPointerMove={e => {
            const start = drag.current
            if (start && start.id === e.pointerId && Math.abs(e.clientX - start.x) > 15 && !e.currentTarget.hasPointerCapture(e.pointerId))
              e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerCancel={() => { drag.current = null }}
          onPointerUp={e => {
            const start = drag.current
            drag.current = null
            if (!start || start.id !== e.pointerId) return
            const dx = e.clientX - start.x
            if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(e.clientY - start.y)) {
              swiped.current = true
              go(page - Math.sign(dx))
            }
          }}
          onClickCapture={e => { if (swiped.current && e.detail) { e.stopPropagation(); swiped.current = false } }}
        >
          <div className="board left" inert={turning && forward}>{face(left, true)}</div>
          <div className="board right" inert={turning && !forward}>{face(right, false)}</div>
          {turning && (
            <div key={from + '-' + page} className={'flipping ' + (forward ? 'ahead' : 'behind')} inert
              onAnimationEnd={e => { if (e.target === e.currentTarget) setFrom(null) }}>
              <div className="side outer">{face(from, !forward)}</div>
              <div className="side inner">{face(page, forward)}</div>
            </div>
          )}
          <div className="rings" aria-hidden="true">{[0,1,2,3].map(n => <i key={n} />)}</div>
        </div>
        <Tool className="round edge" label="Следующий лист" disabled={last} onClick={() => go(page + 1)}><ChevronRight /></Tool>
      </div>
      <nav className="book-tools" aria-label="Листы альбома">
        <Tool label={closed ? 'К первому листу' : 'Закрыть альбом'} onClick={() => go(closed ? 0 : -1)}>
          {closed ? <BookOpen /> : <Book />}
        </Tool>
        <Tool label="Лист назад" disabled={closed} onClick={() => go(page - 1)}><ArrowLeft/></Tool>
        <label>
          <span aria-live="polite">{title}</span>
          <select aria-label="Перейти к листу" value={page} onChange={e => go(Number(e.target.value))}>
            <option value={-1}>Обложка</option>
            {!count && <option value={0}>Пустой лист</option>}
            {album.pages.map((list,i) => (
              <option key={i} value={i}>Лист {i + 1} · {[...new Set(list.map(n => n.country && countries[n.country].name))].join(', ')}</option>
            ))}
            <option value={end}>Конец альбома</option>
          </select>
        </label>
        <Tool label="Лист вперёд" disabled={last} onClick={() => go(page + 1)}><ArrowRight/></Tool>
        <Tool label={last ? 'К началу' : 'Последний лист'} disabled={!count && !last} onClick={() => go(last ? 0 : end - 1)}>
          {last ? <BookOpen/> : <span>{count || '–'}</span>}
        </Tool>
      </nav>
      <p className="reading-hint">{closed ? 'Нажмите на обложку, чтобы открыть альбом' : count ?
        'Листайте стрелками или смахивайте. Нажмите на купюру, чтобы рассмотреть её.' : 'Листайте стрелками или смахивайте.'}</p>
    </section>
  )
}
