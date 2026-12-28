import { ArrowLeft, ArrowRight } from 'lucide-react'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { countryName, noteLabel, type Note } from './catalog'
import { Thumbnail } from './Picture'

export type OpenNote = (note: Note, list: Note[], reverse?: boolean) => void

export const Tool = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { label: string }
>(function Tool({ label, className = '', ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={'tool ' + className}
      {...props}
    />
  )
})

export function Arrows({
  index,
  count,
  move,
  item = 'купюра',
}: {
  index: number
  count: number
  move: (pos: number) => void
  item?: string
}) {
  const sheet = item === 'лист'
  return (
    <div className="arrows">
      <Tool
        className="round"
        label={sheet ? 'Предыдущий лист' : 'Предыдущая ' + item}
        disabled={index === 0}
        onClick={() => move(index - 1)}
      >
        <ArrowLeft />
      </Tool>
      <Tool
        className="round"
        label={sheet ? 'Следующий лист' : 'Следующая ' + item}
        disabled={index + 1 >= count}
        onClick={() => move(index + 1)}
      >
        <ArrowRight />
      </Tool>
    </div>
  )
}

export function Card({ note, onOpen }: { note: Note; onOpen: () => void }) {
  return (
    <button type="button" className="note-card" aria-label={noteLabel(note)} onClick={onOpen}>
      <span className="note-art">
        <Thumbnail note={note} />
      </span>
      <span className="note-details">
        <strong>{note.denomination ?? 'Не указан'}</strong>
        <span>
          <span className="country-caption">{countryName(note)}</span>
          <span className="dot"> · </span>
          <span className="year">{note.year ?? 'Год не указан'}</span>
        </span>
      </span>
    </button>
  )
}

export function Grid({ list, open, order = list }: { list: Note[]; open: OpenNote; order?: Note[] }) {
  return (
    <div className="grid">
      {list.map((note) => (
        <Card key={note.id} note={note} onOpen={() => open(note, order)} />
      ))}
    </div>
  )
}
