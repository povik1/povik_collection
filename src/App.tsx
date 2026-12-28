import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Search,
  X,
  Menu,
  SearchX,
} from 'lucide-react'
import {
  albums,
  notes,
  bills,
  sheets,
  states,
  represented,
  countryName,
  usablePhotos,
  type Note,
} from './catalog'
import { matches } from './search'
import { Mark, Engraving, Drawing, Cover } from './Ornaments'
import { Thumbnail } from './Picture'
import { Arrows, Grid, Card, Tool, type OpenNote } from './Controls'
import { AlbumBook } from './AlbumBook'
import { Viewer } from './Viewer'
const Geography = lazy(() => import('./Geography'))

const tabs = [
  { id: 'home', title: 'Главная' },
  { id: 'albums', title: 'Альбомы' },
  { id: 'map', title: 'География коллекции' },
  { id: 'search', title: 'Поиск' },
] as const

function Header({ section }: { section: string }) {
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    setExpanded(false)
  }, [section])
  return (
    <header
      className="header"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setExpanded(false)
      }}
    >
      <div className="wrap header-row">
        <a className="brand" href="#home" onClick={() => setExpanded(false)}>
          <Mark />
          Бонистика
        </a>
        <Tool
          className="mobile-menu"
          label={expanded ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X /> : <Menu />}
        </Tool>
        <nav aria-label="Основная навигация" className={expanded ? 'expanded' : ''}>
          {tabs.map(({ id, title }) => (
            <a
              key={id}
              href={'#' + id}
              onClick={() => setExpanded(false)}
              aria-current={id === section ? 'page' : undefined}
            >
              {id === 'search' && <Search size={18} />}
              {id === 'map' ? 'География' : title}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

function Showcase({ open }: { open: OpenNote }) {
  const [first, setFirst] = useState(0)
  const [size, resize] = useState(4)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const obs = new ResizeObserver(([e]) => {
      const w = e.contentRect.width
      resize(w >= 975 ? 4 : w >= 720 ? 3 : w >= 335 ? 2 : 1)
    })
    obs.observe(ref.current!)
    return () => obs.disconnect()
  }, [])
  const pos = Math.min(first, Math.max(notes.length - size, 0))
  const start = useRef(0)
  return (
    <section className="showcase" aria-labelledby="featured" ref={ref}>
      <div className="section-heading">
        <h2 id="featured">Купюры коллекции</h2>
        {size < notes.length && <Arrows index={pos} count={notes.length - size + 1} move={setFirst} />}
      </div>
      <div
        className="grid"
        style={{ gridTemplateColumns: 'repeat(' + size + ', minmax(0,1fr))' }}
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - start.current
          if (Math.abs(dx) > 50) setFirst(Math.max(0, Math.min(notes.length - size, pos - Math.sign(dx))))
        }}
      >
        {notes.slice(pos, pos + size).map((n) => (
          <Card key={n.id} note={n} onOpen={() => open(n, notes)} />
        ))}
      </div>
    </section>
  )
}

function Home({ open }: { open: OpenNote }) {
  const illustrated = notes.filter((n) => usablePhotos(n).length)
  const trio = illustrated.slice(0, 3)
  return (
    <>
      <div className="home-layout">
        <section className="summary" aria-labelledby="home-title">
          <Engraving />
          <h1 id="home-title">Моя коллекция</h1>
          <div className="stats">
            <div>
              <strong>{notes.length}</strong>
              <span>{bills(notes.length)}</span>
            </div>
            <div>
              <strong>{represented.length}</strong>
              <span>{states(represented.length)}</span>
            </div>
          </div>
          <div className="fan" aria-hidden="true">
            {trio.map((n, i) => (
              <span className={'fan-item fan-' + i} key={n.id}>
                <Thumbnail note={n} reverse={i !== 1} />
              </span>
            ))}
          </div>
        </section>
        <nav className="sections" aria-label="Разделы коллекции">
          {tabs.map(({ id, title }) =>
            id === 'home' ? null : (
              <a href={'#' + id} key={id} className="entry-link">
                <Drawing type={id} />
                <span>{title}</span>
                <ArrowRight strokeWidth={1.65} aria-hidden="true" />
              </a>
            ),
          )}
        </nav>
      </div>
      {!!notes.length && <Showcase open={open} />}
    </>
  )
}

function Albums() {
  return (
    <>
      <h1>Альбомы</h1>
      <div className="albums">
        {albums.map((a) => (
          <a className="album" href={'#albums/' + a.id} key={a.id}>
            <div className="album-art">
              <Engraving />
              <Cover world={a.id === 'world'} />
            </div>
            <div className="album-info">
              <div>
                <h2>{a.name}</h2>
                <p>
                  {a.notes.length} {bills(a.notes.length)} · {a.pages.length} {sheets(a.pages.length)}
                </p>
              </div>
              <ArrowRight aria-hidden="true" />
            </div>
          </a>
        ))}
      </div>
    </>
  )
}

function SearchPage({ open }: { open: OpenNote }) {
  const [query, search] = useState('')
  const [album, filter] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const results = notes.filter(
    (note) =>
      (!album || note.albumId === album) && matches(query, countryName(note), note.denomination, note.year),
  )
  return (
    <>
      <h1>Поиск</h1>
      <div className="search-line">
        <label>
          <Search aria-hidden="true" />
          <input
            ref={input}
            type="search"
            autoComplete="off"
            aria-label="Страна, номинал или год выпуска"
            placeholder="Страна, номинал или год выпуска"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <Tool
              label="Очистить поиск"
              onClick={() => {
                search('')
                input.current?.focus()
              }}
            >
              <X />
            </Tool>
          )}
        </label>
        <div className="switch" role="group" aria-label="Фильтр по альбому">
          {[{ id: '', name: 'Все альбомы' }, ...albums].map((a) => (
            <button key={a.id} aria-pressed={a.id === album} onClick={() => filter(a.id)}>
              {a.name}
            </button>
          ))}
        </div>
      </div>
      <p className="count" role="status">
        {results.length} {bills(results.length)}
      </p>
      {results.length ? (
        <Grid list={results} open={open} />
      ) : (
        <div className="empty">
          <SearchX />
          <h2>{!query ? 'В этом альбоме пока нет купюр' : 'Купюр по этому запросу нет'}</h2>
          <button
            className="text-link"
            onClick={() => {
              filter('')
              search('')
              input.current?.focus()
            }}
          >
            Показать все купюры
          </button>
        </div>
      )}
    </>
  )
}

export default function App() {
  const [hash, setHash] = useState(location.hash)
  const [viewer, show] = useState<{ list: Note[]; index: number; reverse: boolean } | null>(null)
  const [route, albumId, leaf] = hash.slice(1).split('/')
  const section = tabs.find((t) => t.id === route)?.id ?? 'home'
  const album = albums.find((a) => a.id === albumId)
  const end = Math.max(1, album?.pages.length ?? 0)
  const page = leaf === 'cover' ? -1 : leaf === 'end' ? end : album?.pages[Number(leaf) - 1] ? Number(leaf) - 1 : 0
  const open: OpenNote = (note, list, reverse = false) => show({ list, index: list.indexOf(note), reverse })
  useEffect(() => {
    function change(e: HashChangeEvent) {
      show(null)
      setHash(location.hash)
      const albumPath = (url: string) => new URL(url).hash.match(/^#albums\/[^/]+/)?.[0]
      if (!albumPath(e.newURL) || albumPath(e.oldURL) !== albumPath(e.newURL)) window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    document.title =
      (section === 'albums' && album
        ? album.name
        : section === 'home'
          ? 'Моя коллекция'
          : tabs.find((t) => t.id === section)?.title) + ' · Бонистика'
  }, [album, section])
  function close() {
    const selected = viewer?.list[viewer.index]
    show(null)
    if (section === 'albums' && selected && page !== selected.page && !(viewer?.reverse && page === selected.page + 1)) {
      history.replaceState(null, '', '#albums/' + selected.albumId + '/' + (selected.page + 1))
      setHash(location.hash)
    }
  }
  return (
    <>
      <Header section={section} />
      <main className={'wrap main page-' + section}>
        {section === 'home' && <Home open={open} />}
        {section === 'albums' && (album ? <AlbumBook key={album.id} album={album} animateOpen={!leaf} page={page} open={open} /> : <Albums />)}
        {section === 'search' && <SearchPage open={open} />}
        {section === 'map' && (
          <Suspense fallback={<div className="empty">Загрузка карты…</div>}>
            <Geography open={open} />
          </Suspense>
        )}
      </main>
      {viewer && (
        <Viewer
          list={viewer.list}
          index={viewer.index}
          reverse={viewer.reverse}
          move={(i) => show({ ...viewer, index: i, reverse: false })}
          close={close}
        />
      )}
    </>
  )
}
