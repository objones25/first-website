// The daily list the youtube-feed worker serves. The worker checks what is published with isFeed too,
// so deploy it again after changing that (workers/youtube-feed).
export const GROUPS = { short: 'For a short gap', sitting: 'One sitting', evening: 'Tonight' } as const
export type Group = keyof typeof GROUPS

export interface FeedVideo {
  video_id: string
  title: string
  channel: string
  duration_s: number
  group: Group
  reason: string
  thumbnail_url: string | null
}

export interface Feed {
  day: string
  videos: FeedVideo[]
}

const VIDEO_ID = /^[\w-]{6,20}$/

function isVideo(value: unknown): value is FeedVideo {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.video_id === 'string' && VIDEO_ID.test(v.video_id) &&
    typeof v.title === 'string' && typeof v.channel === 'string' && typeof v.reason === 'string' &&
    typeof v.duration_s === 'number' &&
    typeof v.group === 'string' && Object.hasOwn(GROUPS, v.group) &&
    (v.thumbnail_url === null || typeof v.thumbnail_url === 'string')
  )
}

export function isFeed(value: unknown): value is Feed {
  if (typeof value !== 'object' || value === null) return false
  const { day, videos } = value as Record<string, unknown>
  return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(videos) && videos.every(isVideo)
}

// The day is a date with no time, so it is read and written in UTC.
export function formatDay(day: string): string {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(day))
}

export function formatDuration(durationS: number): string {
  const minutes = Math.max(1, Math.round(durationS / 60))
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`
}

export function thumbnail(video: FeedVideo): string {
  const given = video.thumbnail_url
  return given?.startsWith('https://i.ytimg.com/') ? given : `https://i.ytimg.com/vi/${video.video_id}/mqdefault.jpg`
}
