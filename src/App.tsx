import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  Menu,
  BookOpen,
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
  type Album,
  type Note,
} from './catalog'
import { matches } from './search'
import { Mark, Engraving, Drawing, Cover } from './Ornaments'
import { Thumbnail } from './Picture'
import { Arrows, Grid, Card, Tool, type OpenNote } from './Controls'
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

function AlbumPage({ album, page, open }: { album: Album; page: number; open: OpenNote }) {
  const start = useRef<[number, number]>([0, 0])
  const move = (i: number) => {
    if (i >= 0 && i < album.pages.length) window.location.hash = 'albums/' + album.id + '/' + (i + 1)
  }
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]') || e.altKey || e.metaKey || e.ctrlKey) return
      if (e.key === 'ArrowLeft') move(page - 1)
      if (e.key === 'ArrowRight') move(page + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <>
      <a className="back" href="#albums">
        <ArrowLeft />
        Альбомы
      </a>
      <div className="section-heading album-heading">
        <h1>{album.name}</h1>
        <span>
          {album.notes.length} {bills(album.notes.length)}
        </span>
      </div>
      {album.pages.length === 0 ? (
        <div className="empty">
          <BookOpen />
          <h2>В этом альбоме пока нет купюр</h2>
          <a className="text-link" href="#albums">
            К альбомам
          </a>
        </div>
      ) : (
        <section
          className={album.pages[page].length === 2 ? 'sheet pair' : 'sheet'}
          aria-label={'Лист ' + (page + 1)}
          onTouchStart={(e) => {
            start.current = [e.touches[0].clientX, e.touches[0].clientY]
          }}
          onTouchEnd={(e) => {
            if (e.changedTouches.length !== 1) return
            const dx = e.changedTouches[0].clientX - start.current[0],
              dy = e.changedTouches[0].clientY - start.current[1]
            if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) move(page - Math.sign(dx))
          }}
        >
          <div className="section-heading sheet-heading">
            <h2>
              Лист {page + 1} <span>из {album.pages.length}</span>
            </h2>
            <Arrows index={page} count={album.pages.length} move={move} item="лист" />
          </div>
          <Grid key={page} list={album.pages[page]} open={open} order={album.notes} />
          <nav className="pagination" aria-label="Листы альбома">
            <Tool label="Лист назад" disabled={page === 0} onClick={() => move(page - 1)}>
              <ChevronLeft />
            </Tool>
            {album.pages.map((_, i) => {
              if (album.pages.length > 7 && i > 0 && i < album.pages.length - 1 && Math.abs(page - i) > 1)
                return i === page - 2 || i === page + 2 ? <span key={i}>…</span> : null
              return (
                <button
                  key={i}
                  aria-label={'Лист ' + (i + 1)}
                  aria-current={i === page ? 'page' : undefined}
                  onClick={() => move(i)}
                >
                  {i + 1}
                </button>
              )
            })}
            <Tool
              label="Лист вперёд"
              disabled={page === album.pages.length - 1}
              onClick={() => move(page + 1)}
            >
              <ChevronRight />
            </Tool>
          </nav>
        </section>
      )}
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
  const [viewer, show] = useState<{ list: Note[]; index: number } | null>(null)
  const [route, albumId, leaf] = hash.slice(1).split('/')
  const section = tabs.find((t) => t.id === route)?.id ?? 'home'
  const album = albums.find((a) => a.id === albumId)
  const page = album?.pages[Number(leaf) - 1] ? Number(leaf) - 1 : 0
  const open: OpenNote = (note, list) => show({ list, index: list.indexOf(note) })
  useEffect(() => {
    function change() {
      show(null)
      setHash(location.hash)
      window.scrollTo(0, 0)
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
    if (section === 'albums' && selected && page !== selected.page) {
      history.replaceState(null, '', '#albums/' + selected.albumId + '/' + (selected.page + 1))
      setHash(location.hash)
    }
  }
  return (
    <>
      <Header section={section} />
      <main className={'wrap main page-' + section}>
        {section === 'home' && <Home open={open} />}
        {section === 'albums' && (album ? <AlbumPage album={album} page={page} open={open} /> : <Albums />)}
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
          move={(i) => show({ ...viewer, index: i })}
          close={close}
        />
      )}
    </>
  )
}
