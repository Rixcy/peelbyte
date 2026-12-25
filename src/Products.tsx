import { useState } from 'react'
import { Check, Heart, Laptop, Layers, Minus, Plus, ShoppingBag } from 'lucide-react'
import { CustomArt, Spread, Sticker } from './Artwork.tsx'
import { delivery, maxText, money, price } from './basket.ts'
import { inks, packs, shapes, stickerCount, stickerIds, stickers, type Custom, type PackId, type Product, type StickerId } from './catalogue.ts'

type Buy = (product: Product, quantity: number) => void
type SaveProps = { id: PackId; saved: boolean; onSave: (id: PackId) => void }

export function Save({ id, saved, onSave }: SaveProps) {
  return (
    <button type="button" className="save icon-button" aria-pressed={saved} aria-label={`Save ${packs[id].name}`} onClick={() => onSave(id)}>
      <Heart fill={saved ? '#ff79a1' : 'none'} />
    </button>
  )
}

export function Stepper({ value, onChange, max, label }: { value: number; onChange: (next: number) => void; max: number; label: string }) {
  return (
    <div className="stepper">
      <button disabled={value === 1} aria-label={`Decrease ${label} quantity`} onClick={() => onChange(value - 1)}><Minus /></button>
      <span>{value}</span>
      <button disabled={value === max} aria-label={`Increase ${label} quantity`} onClick={() => onChange(value + 1)}><Plus /></button>
    </div>
  )
}

export function PackCard({ id, onOpen, onAdd, ...save }: SaveProps & { onOpen: (id: PackId) => void; onAdd: Buy }) {
  const pack = packs[id]
  const count = pack.designs.length
  return (
    <article className="pack-card">
      <div className="cover" style={{ background: pack.colour }}>
        <button className="cover-link" aria-label={`View ${pack.name}`} onClick={() => onOpen(id)}>
          <Spread id={id} />
          <span className="pack-tag">{count} pack</span>
        </button>
        <Save id={id} {...save} />
      </div>
      <div className="card-info">
        <div>
          <h3><button onClick={() => onOpen(id)}>{pack.name}</button></h3>
          <div className="card-meta"><strong>{money(price(count))}</strong> <span>·</span> {count} stickers</div>
        </div>
        <button className="quick-add icon-button" aria-label={`Add ${pack.name} to basket`} onClick={() => onAdd({ kind: 'pack', id }, 1)}><Plus /></button>
      </div>
    </article>
  )
}

function Purchase({ item, quantity = 1, onAdd, disabled = false }: { item: Product; quantity?: number; onAdd: Buy; disabled?: boolean }) {
  const count = stickerCount(item) * quantity
  return (
    <div className="purchase">
      <button className="primary wide" disabled={disabled} onClick={() => onAdd(item, quantity)}>
        <ShoppingBag /> Add to basket <span>·</span> {money(price(count))}
      </button>
      <p className="fine-print">Demo only · UK delivery adds {money(delivery)} per basket</p>
    </div>
  )
}

export function PackDetails({ id, onAdd, onRepeat, ...save }: SaveProps & { onAdd: Buy; onRepeat: (id: StickerId) => void }) {
  const pack = packs[id]
  const [view, setView] = useState<'all' | 'laptop' | StickerId>('all')
  const single = view !== 'all' && view !== 'laptop'
  return (
    <div className="product-layout">
      <div className="art-stage" style={{ background: pack.colour }}>
        {single ? <Sticker id={view} /> : <Spread id={id} laptop={view === 'laptop'} />}
        <div className="view-toggle">
          <button onClick={() => setView('all')} aria-pressed={view === 'all'}><Layers />Pack</button>
          <button onClick={() => setView('laptop')} aria-pressed={view === 'laptop'}><Laptop />On a laptop</button>
        </div>
      </div>
      <div className="product-copy">
        <span className="eyebrow">{pack.designs.length} stickers · Gloss vinyl</span>
        <h2 id="dialog-title">{pack.name}</h2>
        <p>{pack.description}</p>
        <div className="designs">
          <strong>{single ? stickers[view] : 'In the pack'}</strong>
          <div className="design-grid">
            {pack.designs.map(design => (
              <button key={design} aria-pressed={view === design} onClick={() => setView(view === design ? 'all' : design)}>
                <Sticker id={design} />
              </button>
            ))}
          </div>
          {single
            ? <button className="text-link" onClick={() => onRepeat(view)}>Get a multipack of this one</button>
            : <p className="hint">Select a sticker for a closer look.</p>}
        </div>
        <div className="buy-pack">
          <Purchase item={{ kind: 'pack', id }} onAdd={onAdd} />
          <Save id={id} {...save} />
        </div>
      </div>
    </div>
  )
}

export function Multipacks({ initial, onAdd }: { initial?: StickerId; onAdd: Buy }) {
  const [id, setId] = useState<StickerId>(initial ?? 'right')
  const [count, setCount] = useState(5)
  return (
    <div className="product-layout multi">
      <div className="art-stage">
        <div className="repeats" aria-hidden="true"><Sticker id={id} /><Sticker id={id} /><Sticker id={id} /></div>
        <strong aria-live="polite">{count} × {stickers[id]}</strong>
      </div>
      <div className="product-copy">
        <h2 id="dialog-title">Multipacks</h2>
        <p>One design for the whole group chat.</p>
        <div className="design-grid">
          {stickerIds.map(design => (
            <button key={design} aria-pressed={id === design} title={stickers[design]} onClick={() => setId(design)}>
              <Sticker id={design} />
            </button>
          ))}
        </div>
        <div className="choices">
          {[5, 10, 25].map(amount => (
            <button key={amount} aria-pressed={amount === count} onClick={() => setCount(amount)}>
              {amount} stickers <small>{money(price(amount) / amount)} each</small>
            </button>
          ))}
        </div>
        <Purchase item={{ kind: 'repeat', id }} quantity={count / 5} onAdd={onAdd} />
      </div>
    </div>
  )
}

export function Studio({ onAdd }: { onAdd: Buy }) {
  const [text, setText] = useState('One more prompt')
  const [shape, setShape] = useState<Custom['shape']>('Speech')
  const [ink, setInk] = useState<Custom['ink']>('Lemon')
  const item: Custom = { kind: 'custom', text: text.trim(), shape, ink }
  return (
    <div className="product-layout studio">
      <div className="art-stage"><CustomArt item={item} /><strong>10 × your design</strong></div>
      <div className="product-copy">
        <h2 id="dialog-title">Make your own</h2>
        <p>Turn an inside joke into a sticker. Pick a shape and colour to preview a pack of ten.</p>
        <label className="field">
          <span>Your text <small>{text.length}/{maxText}</small></span>
          <input value={text} onChange={event => setText(event.target.value)} maxLength={maxText} placeholder="Your best one-liner" />
        </label>
        <fieldset>
          <legend>Shape</legend>
          <div className="choices">
            {shapes.map(option => <button key={option} aria-pressed={shape === option} onClick={() => setShape(option)}>{option}</button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Colour · {ink}</legend>
          <div className="swatches">
            {(Object.keys(inks) as Custom['ink'][]).map(colour => (
              <button key={colour} aria-pressed={ink === colour} aria-label={colour} style={{ background: inks[colour] }} onClick={() => setInk(colour)}>
                {ink === colour && <Check />}
              </button>
            ))}
          </div>
        </fieldset>
        <Purchase item={item} disabled={!item.text} onAdd={onAdd} />
      </div>
    </div>
  )
}
