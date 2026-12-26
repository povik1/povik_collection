import { useLayoutEffect, useRef, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { faceName, noteLabel, photoUrl, usablePhotos, type Note, type Photo } from './catalog'
import { project, ratio } from './geometry'

export function Missing() {
  return (
    <span className="missing">
      <ImageOff size={27} strokeWidth={1.45} />
      Снимок пока не загружен
    </span>
  )
}

type Shot = Photo & { index: number }
export function Picture({
  shot,
  alt,
  onError,
  onAspect,
  eager = false,
}: {
  shot: Shot
  alt?: string
  onError?: () => void
  onAspect?: (r: number) => void
  eager?: boolean
}) {
  const box = useRef<HTMLSpanElement>(null)
  const [failed, fail] = useState(false)
  const [nativeRatio, setRatio] = useState(2)
  const { corners } = shot
  useLayoutEffect(() => {
    const el = box.current
    if (!el || !corners) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width && height) {
        const matrix = project(corners, width, height)
        el.style.setProperty('--transform', 'matrix3d(' + matrix.join(',') + ')')
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [corners])
  const aspect = corners ? ratio(corners) : nativeRatio
  return (
    <span
      ref={box}
      className={'picture' + (corners ? ' clipped' : '') + (aspect >= 1.82 ? ' landscape' : '')}
      style={{ aspectRatio: aspect }}
    >
      {failed ? (
        <Missing />
      ) : (
        <img
          alt={alt || ''}
          src={photoUrl(shot)}
          draggable={false}
          loading={eager || corners ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => {
            fail(true)
            onError?.()
          }}
          onLoad={(e) => {
            const img = e.currentTarget
            if (!corners) {
              const n = img.naturalWidth / img.naturalHeight
              setRatio(n)
              onAspect?.(n)
            }
          }}
        />
      )}
    </span>
  )
}

export function Thumbnail({ note, reverse = false }: { note: Note; reverse?: boolean }) {
  const shots = usablePhotos(note)
  const [errors, setErrors] = useState<number[]>([])
  const shot = (reverse ? shots.reverse() : shots).find((p) => !errors.includes(p.index))
  if (!shot) return <Missing />
  return (
    <Picture
      key={shot.index}
      shot={shot}
      alt={noteLabel(note) + '. ' + faceName(shot.index) + ' сторона'}
      onError={() => setErrors((v) => [...v, shot.index])}
    />
  )
}
