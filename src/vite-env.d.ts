/// <reference types="vite/client" />

interface ImportMetaEnv {
  // The youtube-feed worker's address. Unset until that worker is deployed.
  readonly VITE_YOUTUBE_FEED_URL?: string
}
