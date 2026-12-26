/// <reference types="vite/client" />

interface ImportMetaEnv {
  // The youtube-feed worker's address. Unset until that worker is deployed.
  readonly VITE_YOUTUBE_FEED_URL?: string
}

// Different for every build; set in vite.config.ts.
declare const __BUILD_ID__: string
