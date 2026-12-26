import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Answers } from '@/components/home/Answers'
import { Feed } from '@/components/home/Feed'
import { Footage } from '@/components/home/Footage'
import { KantoMap } from '@/components/home/KantoMap'
import { Ladder } from '@/components/home/Ladder'
import { MarginaliaBrain } from '@/components/home/MarginaliaBrain'
import { Packing } from '@/components/home/Packing'
import { Ranks } from '@/components/home/Ranks'
import type { LlmData, MarginaliaData, PokemonData, RetrievalCase } from '@/components/home/types'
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

const MODELS: [string, string, string][] = [
  ['Second model, chat', 'the one to use', 'https://huggingface.co/objones25/llm-from-scratch-479m-v2-sft'],
  ['Second model, base', 'continues text', 'https://huggingface.co/objones25/llm-from-scratch-479m-v2-base'],
  ['Second model, distilled', "trained on OLMo 2 1B Instruct's answers; loops more", 'https://huggingface.co/objones25/llm-from-scratch-479m-v2-distill'],
  ['First model', 'code in llm-from-scratch', 'https://huggingface.co/objones25/llm-from-scratch-479m-v1'],
]

export default function Home() {
  useDocumentMeta(pageMeta.home)
  const pokemon = useData<PokemonData>('pokemon')
  const llm = useData<LlmData>('llm')
  const retrieval = useData<RetrievalCase[]>('retrieval')
  const marginalia = useData<MarginaliaData>('marginalia')
  const { hash } = useLocation()
  // Old project addresses land here with the section's #id; go to it once it exists.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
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
          <video className="clip pixel" src="/projects/pokemon-red-ppo/run9-seed0.mp4" poster="/projects/pokemon-red-ppo/run9-seed0-poster.png" controls muted playsInline preload="none" />
          <p className="note">Seed 0 of the final policy, from the start to just after HM01.</p>
        </div>
      </div></section>

      <section id="llm"><div className="wrap split">
        <div className="text">
          <h2>The same language model, trained twice</h2>
          <p className="dim">I trained my language model a second time. The first run padded every document out to a full row; the second packed documents end to end. Below are both chat models answering the same prompts.</p>
          <Links links={[['Open the dashboard', 'https://objones25.github.io/llm-from-scratch-v2/'], ['Code', 'https://github.com/objones25/llm-from-scratch-v2']]} />
          <div className="models">
            <h3>Weights on Hugging Face</h3>
            {MODELS.map(([label, note, href]) => <a key={href} href={href}>{label}<span>{note}</span></a>)}
          </div>
        </div>
        <Wait loaded={llm}>{d => (
          <div>
            <Packing packing={d.packing} />
            <Answers answers={d.answers} />
            <p className="note">Recorded answers from the dashboard's 200 comparison prompts, cut at 70 tokens. The second model finished 113 of the 200 answers on its own; the first finished 143.</p>
          </div>
        )}</Wait>
      </div></section>

      <section id="retrieval"><div className="wrap split">
        <div className="text">
          <h2>Deep Retrieval</h2>
          <p className="dim">Does counting repeated query terms change what an RL query rewriter learns? A CMPSC 291A team project. A 3B model rewrites the query, BM25 searches 800,000 MS MARCO passages with it, and the reward is where the right passage lands.</p>
          <div className="figs">
            <div className="fig"><b>0.258</b><span>untrained model, nDCG@10</span></div>
            <div className="fig"><b>0.388</b><span>original query</span></div>
            <div className="fig"><b className="acc">0.397</b><span>after PPO</span></div>
          </div>
          <p className="note">From the demo, over 2,305 MS MARCO-Science dev queries.</p>
          <Links links={[['Open the demo', 'https://objones25.github.io/drbm25/'], ['Report', '/projects/deep-retrieval/final-report.pdf'], ['Code', 'https://github.com/objones25/drbm25']]} />
        </div>
        <Wait loaded={retrieval}>{d => <Ranks cases={d} />}</Wait>
      </div></section>

      <section id="youtube"><div className="wrap">
        <div className="text wide">
          <h2>A YouTube agent that picks my ten videos each morning</h2>
          <p className="dim">Every morning it goes through up to 60 new videos and emails me the ten most worth my time, each with one line on why. This is its list.</p>
        </div>
        <Feed />
      </div></section>

      <section id="marginalia"><div className="wrap split">
        <div className="text">
          <h2>Marginalia</h2>
          <p className="dim">A Mac app that reads my files, keeps only claims it can quote from them, and maps how they connect. Each circle in the brain is one insight, placed by subject; each line is a link the app found between two.</p>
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
