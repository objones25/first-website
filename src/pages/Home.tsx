import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Attention } from '@/components/home/Attention'
import { Feed } from '@/components/home/Feed'
import { Footage } from '@/components/home/Footage'
import { KantoMap } from '@/components/home/KantoMap'
import { Ladder } from '@/components/home/Ladder'
import { GALLERY, Library } from '@/components/home/Library'
import { MarginaliaBrain } from '@/components/home/MarginaliaBrain'
import { Rewrites } from '@/components/home/Rewrites'
import type { LlmData, MarginaliaData, PokemonData, Rewrite } from '@/components/home/types'
import { earlier } from '@/data/projects'
import { pageMeta } from '@/data/pageMeta'
import { profile } from '@/data/profile'
import { useData, type Loaded } from '@/hooks/useData'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'

function Links({ links }: { links: [string, string][] }) {
  return <p className="links">{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</p>
}

function Wait<T>({ loaded, children }: { loaded: Loaded<T>; children: (data: T) => React.ReactNode }) {
  if (loaded.data) return <>{children(loaded.data)}</>
  return <p role="status" className="note">{loaded.error ? `The recorded data did not load (${loaded.error}). Reloading the page usually fixes it.` : 'Loading the recorded data'}</p>
}

export default function Home() {
  useDocumentMeta(pageMeta.home)
  const pokemon = useData<PokemonData>('pokemon')
  const llm = useData<LlmData>('llm')
  const retrieval = useData<Rewrite[]>('retrieval')
  const marginalia = useData<MarginaliaData>('marginalia')
  const { hash } = useLocation()
  // Old project addresses land here with the section's #id. The sections above it grow as their data
  // loads, so hold it in place until the visitor moves.
  useEffect(() => {
    const section = hash && document.getElementById(hash.slice(1))
    if (!section) return
    const hold = new ResizeObserver(() => section.scrollIntoView())
    hold.observe(document.body)
    const moves = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    const release = () => {
      hold.disconnect()
      moves.forEach(type => removeEventListener(type, release))
    }
    moves.forEach(type => addEventListener(type, release, { passive: true }))
    return release
  }, [hash])
  const hm01 = pokemon.data?.games.map(([step]) => step).filter((h): h is number => h !== null).sort((a, b) => a - b)

  return (
    <>
      <div className="hero">
        <div className="intro">
          <h1>{profile.name}</h1>
          <p>{profile.lead}</p>
          <p className="dim">{profile.seeking}</p>
        </div>
        <Footage />
        <Wait loaded={pokemon}>{d => <KantoMap data={d} />}</Wait>
      </div>

      <section id="pokemon"><div className="wrap split">
        <div className="text">
          <h2>Pokemon Red, played by PPO</h2>
          <p className="dim">The map above is the final policy, frozen, on 64 seeds. Each dot moves between the doors and map edges its game went through. Nine training runs got it from Pallet Town to HM01.</p>
          <div className="figs">
            <div className="fig"><b><span className="acc">{hm01?.length ?? '–'}</span> of 64</b><span>games reach HM01</span></div>
            <div className="fig"><b>{hm01 ? hm01[Math.floor(hm01.length / 2)].toLocaleString() : '–'}</b><span>median step at which they get it</span></div>
          </div>
          <Links links={[['Code', 'https://github.com/objones25/pokemon-red-ppo'], ['The project it rebuilds', 'https://github.com/PWhiddy/PokemonRedExperiments']]} />
        </div>
        <div>
          <Wait loaded={pokemon}>{d => <Ladder story={d.story} />}</Wait>
          <p className="note">Logged every 5M steps over 400M. Run9 started from run6's weights, so the early towns are there almost at once; HM01 waits until about 145M, then jumps. No game teaches Cut or beats Lt. Surge.</p>
        </div>
      </div></section>

      <section id="library"><div className="wrap">
        <div className="text">
          <h2>Atelier</h2>
          <p className="dim">I made this plugin to get Claude Code to be more creative with its designs. The dinosaur is one of its pieces and it's walking on the gallery where you can open the rest.</p>
          <Links links={[['Open the gallery', GALLERY], ['Atlas', `${GALLERY}atlas.html`], ['Code', 'https://github.com/objones25/atelier']]} />
        </div>
        <Library />
      </div></section>

      <section id="llm"><div className="wrap">
        <div className="text wide">
          <h2>A language model from scratch</h2>
          <p className="dim">I use transformers every day when I ask AI a question or get help with my code, and I wanted to build one.</p>
          <p className="dim">I built my <a href="https://github.com/objones25/llm-from-scratch">first model</a> after watching Stanford's <a href="https://cme295.stanford.edu/">CME 295</a> to test my understanding of the material. I got it working after a lot of bugs and restarted runs.</p>
        </div>
        <Wait loaded={llm}>{d => <Attention answer={d.first} />}</Wait>
        <div className="text wide gap-top">
          <p className="dim">After a quarter of grad school and months of experimenting with Claude and learning about AI, I looked back at my first model and knew I could do much better. The <a href="https://github.com/objones25/llm-from-scratch-v2">second one</a> was a smooth, simple process that turned out well on basically the first try.</p>
        </div>
        <Wait loaded={llm}>{d => <Attention answer={d.second} />}</Wait>
        <p className="small dim gap-top">The red arcs show which words the model looked at to write the word in red. Pick another word to see its arcs.</p>
        <Links links={[
          ['Training dashboard', 'https://objones25.github.io/llm-from-scratch-v2/'],
          ['First model weights', 'https://huggingface.co/objones25/llm-from-scratch-479m-v1'],
          ['Second model, base', 'https://huggingface.co/objones25/llm-from-scratch-479m-v2-base'],
          ['Second model, chat', 'https://huggingface.co/objones25/llm-from-scratch-479m-v2-sft'],
          ['Second model, distilled', 'https://huggingface.co/objones25/llm-from-scratch-479m-v2-distill'],
        ]} />
      </div></section>

      <section id="retrieval" aria-labelledby="retrieval-name"><div className="wrap">
        <Wait loaded={retrieval}>{d => <Rewrites rows={d} />}</Wait>
        <div className="text wide after">
          <h2 id="retrieval-name">Deep Retrieval</h2>
          <p className="dim">For CMPSC 291A, my team trained a 3B model with PPO to rewrite search queries so that the right passage ranks higher. The red is what it changed, and the crossing out shows how it learned to remove words.</p>
          <Links links={[['Demo', 'https://objones25.github.io/drbm25/'], ['Report', '/projects/deep-retrieval/final-report.pdf'], ['Code', 'https://github.com/objones25/drbm25']]} />
        </div>
      </div></section>

      <section id="youtube"><div className="wrap">
        <div className="text wide">
          <h2>A YouTube agent that picks my videos each morning</h2>
          <p className="dim">My feed kept filling up with clickbait and I wanted an agent to pick out high-quality videos for me. Every morning it goes through up to 60 videos and emails me the ones most worth my time with a line on why it picked each one. It stops at ten videos or three hours, so there are often fewer than ten.</p>
        </div>
        <Feed />
      </div></section>

      <section id="marginalia"><div className="wrap split">
        <div className="text">
          <h2>Marginalia</h2>
          <p className="dim">I wanted one place where I could easily find my way around the notes I've gathered over the years. This Mac app reads them, pulls out ideas it can back up with a quote and maps how they connect. Each circle in the brain is one idea and each line is a link the app found between two.</p>
        </div>
        <div>
          <Wait loaded={marginalia}>{d => <MarginaliaBrain data={d} />}</Wait>
          <video className="clip" src="/projects/marginalia/demo.mp4" poster="/projects/marginalia/poster.jpg" controls muted playsInline preload="none" />
        </div>
      </div></section>

      <section id="arm"><div className="wrap pair">
        <img src="/projects/so101-arm/build-04-arm-laid-flat.jpg" alt="The SO-101 follower arm's printed links and servos laid flat on a desk, with screws and tools around it" width={768} height={1024} />
        <div className="text">
          <h2>SO-101 robot arm</h2>
          <p className="dim">A 3D-printed arm, partly built, for learning manipulation from demonstrations. The follower arm is printed; the leader arm is next.</p>
          <Links links={[['The open hardware design', 'https://github.com/TheRobotStudio/SO-ARM100']]} />
        </div>
      </div></section>

      <section id="earlier"><div className="wrap">
        <h2 className="gap-bottom">Earlier builds</h2>
        <div className="earlier">
          {earlier.map(p => (
            <a key={p.repo} href={`https://github.com/objones25/${p.repo}`}><b>{p.title}</b><em>{p.year}</em><span>{p.tagline}</span></a>
          ))}
        </div>
      </div></section>
    </>
  )
}
