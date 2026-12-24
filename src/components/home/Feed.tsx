import { useData } from '@/hooks/useData'
import { useFeed } from '@/hooks/useFeed'
import { formatDay, formatDuration, thumbnail, type Feed as FeedList } from '@/lib/feed'

function Videos({ feed }: { feed: FeedList }) {
  return (
    <ul className="feed">
      {feed.videos.map(v => (
        <li key={v.video_id}>
          <a href={`https://www.youtube.com/watch?v=${v.video_id}`}>
            <img src={thumbnail(v)} alt="" loading="lazy" width={320} height={180} />
            <b>{v.title}</b>
          </a>
          <span className="dim small">{v.channel} · {formatDuration(v.duration_s)}</span>
          <span className="small">{v.reason}</span>
        </li>
      ))}
    </ul>
  )
}

// Today's list from the youtube-feed worker. Without it, one recorded day, said as such.
export function Feed() {
  const live = useFeed()
  const recorded = useData<FeedList>('youtube')
  if (live.status === 'ready') {
    return (
      <>
        <p className="small dim day">Picked for {formatDay(live.feed.day)}</p>
        {live.feed.videos.length ? <Videos feed={live.feed} /> : <p>No videos on this list.</p>}
      </>
    )
  }
  if (live.status === 'loading') return <p className="small dim day">Loading today's list</p>
  const why = { off: '', empty: 'The agent has not published a list yet. ', failed: "Today's list did not load. " }[live.status]
  if (!recorded.data) return <p className="small dim day">{why}{recorded.error ? 'The recorded list did not load either.' : ''}</p>
  return (
    <>
      <p className="small dim day">{why}A recorded list, picked for {formatDay(recorded.data.day)}</p>
      <Videos feed={recorded.data} />
    </>
  )
}
