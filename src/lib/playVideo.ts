// A browser may refuse autoplay, or a pause or new source may interrupt the start. Neither is a failure.
const NORMAL = ['NotAllowedError', 'AbortError']

export function playVideo(video: HTMLVideoElement, name: string): Promise<void> {
  return video.play().catch((error: Error) => {
    if (!NORMAL.includes(error.name)) console.error(`${name} did not play: ${error.message}`)
  })
}
