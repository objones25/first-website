import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { playVideo } from './playVideo.ts'

const rejecting = (name: string) => ({ play: () => Promise.reject(new DOMException('no', name)) }) as HTMLVideoElement

test('stays quiet when the browser refuses or interrupts a video, and reports anything else', async t => {
  const logged = mock.method(console, 'error', () => {})
  t.after(() => logged.mock.restore())
  await playVideo(rejecting('NotAllowedError'), 'The clip')
  await playVideo(rejecting('AbortError'), 'The clip')
  assert.equal(logged.mock.callCount(), 0)
  await playVideo(rejecting('NotSupportedError'), 'The clip')
  assert.deepEqual(logged.mock.calls[0].arguments, ['The clip did not play: no'])
})
