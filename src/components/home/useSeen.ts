import { useEffect, useRef, useState } from 'react'

// True once this much of the element has scrolled into view; stays true.
export function useSeen<T extends Element>(share = 0.25) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver(es => es.some(e => e.isIntersecting) && setSeen(true), { threshold: share })
    io.observe(el)
    return () => io.disconnect()
  }, [seen, share])
  return [ref, seen] as const
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
