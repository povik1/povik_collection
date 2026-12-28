import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { clamp, origin, type View, type Point } from './camera'

export function usePanZoom(maxScale: number, keepInFrame: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const [view, set] = useState<View>(origin)
  const [dragging, drag] = useState(false)
  const active = useRef(new Map<number, Point>())
  const bound = (v: View) => {
    const el = ref.current
    if (!el || v.k <= 1) return origin
    const offset = keepInFrame ? (v.k - 1) / 2 : v.k / 2
    const dx = el.clientWidth * offset,
      dy = el.clientHeight * offset
    return { ...v, x: clamp(v.x, -dx, dx), y: clamp(v.y, -dy, dy) }
  }
  function zoom(k: number, point: Point = { x: 0, y: 0 }) {
    set((old) => {
      const scale = clamp(k, 1, maxScale),
        f = scale / old.k
      return bound({ k: scale, x: point.x + (old.x - point.x) * f, y: point.y + (old.y - point.y) * f })
    })
  }
  function fromCenter(clientX: number, clientY: number) {
    const r = ref.current!.getBoundingClientRect()
    return { x: clientX - r.left - r.width / 2, y: clientY - r.top - r.height / 2 }
  }
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return
      e.preventDefault()
      const point = fromCenter(e.clientX, e.clientY)
      set((old) => {
        const k = clamp(old.k * Math.exp(-Math.sign(e.deltaY) * 0.19), 1, maxScale)
        return bound({
          k,
          x: point.x + ((old.x - point.x) * k) / old.k,
          y: point.y + ((old.y - point.y) * k) / old.k,
        })
      })
    }
    const observer = new ResizeObserver(() => set((old) => bound(old)))
    observer.observe(el)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      observer.disconnect()
      el.removeEventListener('wheel', wheel)
    }
  }, [maxScale, keepInFrame])
  function gesture() {
    const [a, b] = active.current.values()
    if (!b) return { ...a, d: 1 }
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
  }
  function end(e: PointerEvent) {
    active.current.delete(e.pointerId)
    if (!active.current.size) drag(false)
  }
  const handlers = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (e.button !== 0 || (e.target as Element).closest('button')) return
      active.current.set(e.pointerId, fromCenter(e.clientX, e.clientY))
      e.currentTarget.setPointerCapture(e.pointerId)
      drag(true)
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      if (!active.current.has(e.pointerId)) return
      const before = gesture()
      active.current.set(e.pointerId, fromCenter(e.clientX, e.clientY))
      const after = gesture()
      set((old) => {
        const k = clamp((old.k * after.d) / before.d, 1, maxScale)
        return bound({
          k,
          x: after.x + ((old.x - before.x) * k) / old.k,
          y: after.y + ((old.y - before.y) * k) / old.k,
        })
      })
    },
    onLostPointerCapture: end,
    onPointerCancel: end,
    onPointerUp: end,
    onDoubleClick(e: React.MouseEvent) {
      if (!(e.target as Element).closest('button')) zoom(view.k > 1 ? 1 : 2, fromCenter(e.clientX, e.clientY))
    },
  }
  return { ref, view, zoom, center: (v: View) => set(bound(v)), handlers, dragging, reset: () => set(origin) }
}
