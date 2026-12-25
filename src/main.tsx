import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowRight, ArrowUp, Heart, Menu, Plus, Search, ShoppingBag } from 'lucide-react'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import './shop.css'
import './panels.css'
import { CustomArt, Sticker } from './Artwork.tsx'
import { BasketDrawer, BrowseDrawer, Dialog } from './Drawers.tsx'
import { Multipacks, PackCard, PackDetails, Studio } from './Products.tsx'
import { changeQuantity, delivery, money, restoreBasket } from './basket.ts'
import { packIds, packs, stickers, type PackId, type Product, type StickerId } from './catalogue.ts'

type Panel = 'search' | 'saved' | 'basket' | 'menu' | 'studio' | { pack: PackId } | { repeat?: StickerId }
const filters = ['All packs', 'AI & LLMs', 'Dev life', '10-packs'] as const
const featured = [
  ['right', 'yes-bot'], ['bot', 'yes-bot'], ['heart', 'log-off'],
  ['vibe', 'vibe-coding'], ['frog', 'vibe-coding'], ['melt', 'hallucination-station'],
] as const

const questions = [
  ['What’s in a pack?', 'Each five-pack is a sheet of five individually peelable stickers. A ten-pack pairs two sheets. Select a design inside a pack to zoom in, or switch to the laptop view to see them together. Sizes in the preview are illustrative.'],
  ['Can I get five of the same sticker?', 'Yes. Open Multipacks to pick any design and choose 5, 10 or 25 copies. For your own text, start with 10 copies in Custom stickers.'],
  ['How do bulk discounts work?', 'Mix any packs in your basket. Five stickers cost £9. At 10 stickers, the whole basket drops to £1.60 per sticker. At 25 or more, it drops to £1.40 each. No code needed.'],
  ['Where do my designs go?', 'Your saved packs, basket and any custom text you add to it stay in this browser. Clearing the site’s data removes them.'],
  ['Can I buy these stickers?', `No. Peelbyte is a demo. The prices and ${money(delivery)} UK delivery charge are examples. You can copy your basket at checkout, but there are no orders or payments.`],
]

function useStored<T>(key: string, restore: (raw: unknown) => T) {
  const [items, setItems] = useState(() => {
    try {
      return restore(JSON.parse(localStorage.getItem(key) ?? 'null'))
    } catch {
      return restore(null)
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(items))
    } catch {
      // Keep the in-memory shop usable if browser storage is disabled.
    }
  }, [key, items])
  return [items, setItems] as const
}

function Brand() {
  return <a className="brand" href="#top"><img src="/peel.svg" alt="" />peelbyte</a>
}

function Hero({ onOpen }: { onOpen: (id: PackId) => void }) {
  return (
    <section className="hero" aria-labelledby="headline">
      <div className="hero-stage">
        <div className="hero-copy">
          <h1 id="headline">Stickers for the<br />terminally <span>online.<svg viewBox="0 0 300 28" preserveAspectRatio="none" aria-hidden="true">
            <path d="M5 15Q138 -6 290 9Q303 12 295 20Q196 11 73 23Q60 24 63 19L12 26Q-1 27 5 15Z" />
          </svg></span></h1>
          <p>A sticker shop demo for AI&nbsp;nerds, vibe&nbsp;coders and people with way too many tabs&nbsp;open.</p>
          <a href="#packs" className="primary">Browse packs <ArrowDown /></a>
        </div>
        {featured.map(([design, pack]) => (
          <button key={design} className={`float float-${design}`} aria-label={`${stickers[design]} · View ${packs[pack].name}`} onClick={() => onOpen(pack)}>
            <Sticker id={design} />
          </button>
        ))}
        <svg className="doodle glints" viewBox="0 0 68 62" aria-hidden="true">
          <path d="M24 2Q23 25 5 27Q22 28 24 50Q26 29 44 27Q26 24 24 2Z" />
          <path d="M51 32Q50 44 41 45Q50 46 51 58Q52 47 62 45Q52 44 51 32Z" />
        </svg>
        <svg className="doodle loop" viewBox="0 0 100 70" aria-hidden="true">
          <path d="M5 50C32 65 71 14 49 8C30 4 28 76 95 48" />
        </svg>
        <svg className="doodle star" viewBox="0 0 58 68" aria-hidden="true"><path d="M30 4Q28 28 5 33Q27 34 29 63Q30 37 53 32Q30 29 30 4Z" /></svg>
        <svg className="doodle lines" viewBox="0 0 58 60" aria-hidden="true"><path d="M7 7l12 22m26-11-10 19m17 11-14 3" /></svg>
      </div>
    </section>
  )
}

function Shop() {
  const [panel, setPanel] = useState<Panel | null>(null)
  const [filter, setFilter] = useState<typeof filters[number]>('All packs')
  const [lines, setLines] = useStored('peelbyte.basket', restoreBasket)
  const [saved, setSaved] = useStored('peelbyte.saved', raw => (
    Array.isArray(raw) ? raw.filter((id): id is PackId => packIds.includes(id)) : []
  ))

  const visible = packIds.filter(id => filter === 'All packs' || packs[id].category === filter
    || (filter === '10-packs' && packs[id].designs.length === 10))
  const packCount = lines.reduce((n, line) => n + line.quantity, 0)
  const close = () => setPanel(null)
  const openPack = (pack: PackId) => setPanel({ pack })
  function toggleSaved(id: PackId) {
    setSaved(ids => ids.includes(id) ? ids.filter(pack => pack !== id) : [...ids, id])
  }
  function change(product: Product, delta: number) {
    setLines(previous => changeQuantity(previous, product, delta))
    setPanel('basket')
  }
  function browse() {
    close()
    document.getElementById('packs')?.scrollIntoView()
  }

  const menu = (
    <nav aria-label="Main">
      <a href="#packs" onClick={close}>Sticker packs</a>
      <button onClick={() => setPanel({ repeat: undefined })}>Multipacks</button>
      <button onClick={() => setPanel('studio')}>Custom stickers</button>
      <a href="#faqs" onClick={close}>FAQs</a>
    </nav>
  )

  return (
    <>
      <header>
        <div className="wrap header-bar">
          <button className="icon-button menu-button" aria-label="Open menu" onClick={() => setPanel('menu')}><Menu /></button>
          <Brand />
          {menu}
          <div className="utilities">
            <button className="icon-button" aria-label="Search" onClick={() => setPanel('search')}><Search /></button>
            <button className="icon-button" aria-label={`Saved packs (${saved.length})`} onClick={() => setPanel('saved')}>
              <Heart fill={saved.length ? '#ff89ab' : 'none'} />
            </button>
            <button className="open-basket" aria-label={`Basket (${packCount})`} onClick={() => setPanel('basket')}>
              <ShoppingBag /><span>Basket</span><b>{packCount}</b>
            </button>
          </div>
        </div>
      </header>
      <main>
        <Hero onOpen={openPack} />
        <section id="packs" className="wrap collection" aria-labelledby="packs-title">
          <div className="collection-header">
            <h2 id="packs-title">Sticker packs<svg viewBox="0 0 42 43" aria-hidden="true"><path d="M5 19L9 3m8 21L30 9M22 36l16-5" /></svg></h2>
            <div className="filters" role="group" aria-label="Filter packs">
              {filters.map(type => <button key={type} aria-pressed={filter === type} onClick={() => setFilter(type)}>{type}</button>)}
            </div>
          </div>
          <div className="pack-grid">
            {visible.map(id => <PackCard key={id} id={id} saved={saved.includes(id)} onOpen={openPack} onAdd={change} onSave={toggleSaved} />)}
          </div>
        </section>
        <section className="wrap studio-banner">
          <div className="examples" aria-hidden="true">
            <CustomArt item={{ kind: 'custom', ink: 'Mint', shape: 'Badge', text: 'Tab hoarder' }} />
            <CustomArt item={{ kind: 'custom', ink: 'Bubblegum', shape: 'Speech', text: 'In my beta era' }} />
            <img src="/stickers/cursor.webp" alt="" />
          </div>
          <div>
            <h2>Make it personal.</h2>
            <p>Turn your inside joke into a pack of 10 stickers.</p>
          </div>
          <button className="primary" onClick={() => setPanel('studio')}>Design your own <ArrowRight /></button>
        </section>
        <section id="faqs" className="wrap faqs" aria-labelledby="faq-title">
          <h2 id="faq-title">FAQs</h2>
          <div>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<Plus /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <p>Demo shop · No orders or payments</p>
          <a href="#top">Back to top <ArrowUp /></a>
        </div>
      </footer>
      {panel && (
        <Dialog key={typeof panel === 'string' ? panel : 'pack' in panel ? panel.pack : 'multipacks'} drawer={typeof panel === 'string' && panel !== 'studio'} onClose={close}>
          {panel === 'menu' && <><h2 id="dialog-title">Menu</h2>{menu}</>}
          {panel === 'basket' && <BasketDrawer lines={lines} change={change} onShop={browse} onClose={close} />}
          {(panel === 'saved' || panel === 'search') && <BrowseDrawer search={panel === 'search'} saved={saved} onOpen={openPack} onSave={toggleSaved} onShop={browse} />}
          {panel === 'studio' && <Studio onAdd={change} />}
          {typeof panel === 'object' && ('pack' in panel
            ? <PackDetails id={panel.pack} saved={saved.includes(panel.pack)} onSave={toggleSaved} onAdd={change} onRepeat={repeat => setPanel({ repeat })} />
            : <Multipacks initial={panel.repeat} onAdd={change} />)}
        </Dialog>
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<Shop />)
