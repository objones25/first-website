// Everything is on the home page now. These are the smaller projects listed at its end, and the
// addresses the old site had.

export interface Earlier {
  title: string
  year: string
  tagline: string
  // Repo name under github.com/objones25
  repo: string
}

export const earlier: Earlier[] = [
  { title: 'LLM Response Classifier', year: '2026', tagline: 'Three architectures compared on one shared pipeline to predict which of two LLM responses a human judge preferred.', repo: 'llm-classification-tuning' },
  { title: 'Microagent', year: '2026', tagline: 'Test-first AI coding agent that generates a locked pytest file and iterates until it passes.', repo: 'microagent' },
  { title: 'Snake Q-Learning', year: '2026', tagline: 'Tabular Q-learning agent that plays Snake using a hand-designed, rotation-invariant state encoding.', repo: 'snake-q-learning' },
  { title: 'Computer Use Agent', year: '2026', tagline: "Autonomous desktop agent using Claude's Computer Use API with human-in-the-loop credential handling and CAPTCHA solving.", repo: 'computer-use-agent' },
  { title: 'Document Scanner', year: '2025', tagline: 'Python CLI that extracts text from images, PDFs, and web pages and lets you have streaming AI conversations about the content.', repo: 'document-scanner-summarizer' },
  { title: 'Brave Search Agent', year: '2025', tagline: 'Cloudflare Worker API with four search modes: direct, AI-synthesized, query-optimized and fully agentic.', repo: 'brave-agent' },
  { title: 'Gemini Audio Agent', year: '2025', tagline: 'Cloudflare Worker that proxies the Gemini Live API for real-time voice conversations with native audio and live transcription.', repo: 'gemini-audio-agent' },
]

// Addresses the old site had. Each still answers, and sends the visitor on.
export const redirects: Record<string, string> = {
  '/projects': '/',
  '/archive': '/',
  '/now': '/about',
  '/contact': '/about',
  '/skills': '/about',
  '/videos': '/#youtube',
  '/projects/agent-skills': '/about',
  '/projects/pokemon-red-ppo': '/#pokemon',
  '/projects/llm-from-scratch': '/#llm',
  '/projects/deep-retrieval': '/#retrieval',
  '/projects/youtube-agent': '/#youtube',
  '/projects/marginalia': '/#marginalia',
  '/projects/so101-arm': '/#arm',
  '/projects/llm-reward': '/#earlier',
  '/projects/snake-q-learning': '/#earlier',
  '/projects/microagent': '/#earlier',
  '/projects/computer-use-agent': '/#earlier',
  '/projects/document-scanner': '/#earlier',
  '/projects/brave-search-agent': '/#earlier',
  '/projects/gemini-audio-agent': '/#earlier',
}
