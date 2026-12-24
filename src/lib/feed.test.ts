import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatDay, formatDuration, isFeed, thumbnail } from './feed.ts'

const video = {
  video_id: 'j2OwxOGwadU', title: 't', channel: 'c', duration_s: 60, group: 'short', reason: 'r', thumbnail_url: null,
}

test('accepts the documented shape and rejects others', () => {
  assert.ok(isFeed({ day: '2026-12-24', videos: [video] }))
  assert.ok(isFeed({ day: '2026-12-24', videos: [] }))
  for (const bad of [null, {}, { day: 'today', videos: [] }, { day: '2026-12-24', videos: [{ ...video, group: 'x' }] }, { day: '2026-12-24', videos: [{ ...video, video_id: 'a"b' }] }]) {
    assert.equal(isFeed(bad), false, JSON.stringify(bad))
  }
})

test('writes the day it names, whatever the time zone', () => {
  assert.equal(formatDay('2026-12-24'), 'Thursday, December 24')
})

test('writes durations in minutes, and hours from 60 minutes', () => {
  assert.equal(formatDuration(671), '11 min')
  assert.equal(formatDuration(20), '1 min')
  assert.equal(formatDuration(3600), '1 h')
  assert.equal(formatDuration(4140), '1 h 9 min')
})

test('uses a YouTube image when the feed has none or points elsewhere', () => {
  const own = 'https://i.ytimg.com/vi/j2OwxOGwadU/mqdefault.jpg'
  assert.equal(thumbnail(video), own)
  assert.equal(thumbnail({ ...video, thumbnail_url: 'http://evil.example/x.png' }), own)
  assert.equal(thumbnail({ ...video, thumbnail_url: 'https://i.ytimg.com/vi/a/hq.jpg' }), 'https://i.ytimg.com/vi/a/hq.jpg')
})
