import { useEffect, useRef, useState } from 'react'
import { useMedia } from '@/hooks/useMedia'
import { reducedMotion, useSeen } from './home/useSeen'

// The second at which the film moves on to December 30.
const CUT_S = 9.5
const FRAME_S = 1 / 30

// My dashboard app on two days. The film was shot in both themes, and in a tall version for phones.
export function DashboardFilm() {
  const [box, seen] = useSeen<HTMLDivElement>()
  const clip = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [later, setLater] = useState(false)
  const phone = useMedia('(max-width: 600px)')
  const dark = useMedia('(prefers-color-scheme: dark)')
  const file = `/projects/claude-dashboard/${phone ? 'phone' : 'wide'}-${dark ? 'dark' : 'light'}`

  const play = () => clip.current!.play().catch((error: Error) => {
    // Swapping the file for another theme or width interrupts the old one, which is not a failure.
    if (error.name !== 'AbortError') console.error(`The film did not play: ${error.message}`)
  })
  useEffect(() => {
    setLater(false)
    if (seen && !reducedMotion()) play()
  }, [seen, file])

  const mark = () => setLater(clip.current!.currentTime >= CUT_S)
  const jump = (to_s: number) => { clip.current!.currentTime = to_s }
  return (
    <div ref={box} className="film">
      <div className="film-days">
        <button type="button" aria-pressed={!later} onClick={() => jump(0)}>December 27</button>
        <button type="button" aria-pressed={later} onClick={() => jump(CUT_S + FRAME_S)}>December 30</button>
        <button type="button" className="film-play" onClick={() => (clip.current!.paused ? play() : clip.current!.pause())}>{playing ? 'Pause' : 'Play'}</button>
      </div>
      <video
        key={file}
        ref={clip}
        src={`${file}.mp4`}
        poster={`${file}.jpg`}
        width={phone ? 1080 : 1920}
        height={phone ? 1800 : 1080}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="My dashboard app. On December 27 it says Claude can barely see 123 of my 169 skills, and one description is cut to 34 of its 492 characters. On December 30 it says Claude sees all 70 skill descriptions in full, and the same description is whole."
        onTimeUpdate={mark}
        onSeeked={mark}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
    </div>
  )
}
