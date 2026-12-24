import { useEffect, useRef, useState } from 'react'

// True once the element has scrolled a quarter into view; stays true.
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver(es => es.some(e => e.isIntersecting) && setSeen(true), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [seen])
  return [ref, seen] as const
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
