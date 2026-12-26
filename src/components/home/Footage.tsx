import { useRef, useState } from 'react'
import { reducedMotion } from './useSeen'

// The start of game 0, the ringed dot on the map, at 12 steps a second.
export function Footage() {
  const clip = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const toggle = () => {
    const video = clip.current!
    if (!video.paused) return video.pause()
    video.play().catch((error: Error) => console.error(`The clip did not play: ${error.message}`))
  }
  return (
    <div className="shot">
      <video
        ref={clip}
        src="/projects/pokemon-red-ppo/start.mp4"
        poster="/projects/pokemon-red-ppo/start-poster.png"
        width={320}
        height={288}
        autoPlay={!reducedMotion()}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Gameplay from one of the 64 games"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <p>My reinforcement learning agent playing Pokemon Red, 64 times. Each dot is one game. The ringed dot is this one, slowed down here.</p>
      <button type="button" className="text-button" onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
    </div>
  )
}
