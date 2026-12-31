import { createElement, useEffect, useRef } from 'react'
import { playVideo } from '@/lib/playVideo'
import { reducedMotion, useSeen } from './useSeen'

export const GALLERY = 'https://objones25.github.io/atelier/gallery/'

type Creature = HTMLElement & { paused: boolean; refresh: () => void }

const report = (error: Error) => console.error(`The Atelier section did not start: ${error.message}`)

// The plugin's T. rex, live, standing on a film of the plugin's gallery. Its pause button stops both.
export function Library() {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const trex = useRef<Creature>(null)
  const film = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    import('@/atelier/trex').catch(report)
    // The piece watches data-theme; this site follows the system instead.
    const theme = matchMedia('(prefers-color-scheme: dark)')
    const repaint = () => trex.current?.refresh?.()
    theme.addEventListener('change', repaint)
    return () => theme.removeEventListener('change', repaint)
  }, [])

  useEffect(() => {
    if (seen && !reducedMotion() && !trex.current?.paused) playVideo(film.current!, 'The Atelier film')
  }, [seen])

  const follow = () => {
    if (trex.current!.paused) film.current!.pause()
    else playVideo(film.current!, 'The Atelier film')
  }

  return (
    <div ref={ref}>
      {createElement('creature-trex', { ref: trex, onClick: follow })}
      <a className="window" href={GALLERY} aria-label="Open the Atelier gallery">
        <video ref={film} src="/projects/atelier/dashboard.mp4" poster="/projects/atelier/dashboard.jpg" width={1920} height={1200} muted loop playsInline preload="none" />
      </a>
    </div>
  )
}
