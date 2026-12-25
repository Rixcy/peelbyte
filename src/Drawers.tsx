import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, Copy, Search, Trash2, X } from 'lucide-react'
import { Sticker, Thumbnail } from './Artwork.tsx'
import { Save, Stepper } from './Products.tsx'
import { maxPacks, money, price, productKey, totals, type Line } from './basket.ts'
import { packIds, packs, productName, stickerCount, stickers, type PackId, type Product } from './catalogue.ts'

export function Dialog({ children, drawer, onClose }: { children: ReactNode; drawer: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector<HTMLInputElement>('input[type=search]')?.focus()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className={drawer ? 'drawer' : 'modal'} aria-labelledby="dialog-title"
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="dialog-body">
        <button className="close icon-button" aria-label="Close" onClick={onClose}><X /></button>
        {children}
      </div>
    </dialog>
  )
}

type BrowserProps = {
  search: boolean
  saved: PackId[]
  onOpen: (id: PackId) => void
  onSave: (id: PackId) => void
  onShop: () => void
}

export function BrowseDrawer({ search, saved, onOpen, onSave, onShop }: BrowserProps) {
  const [query, setQuery] = useState('')
  const normalise = (s: string) => s.toLowerCase().replaceAll('’', "'")
  const results = search ? packIds.filter(id => {
    const pack = packs[id]
    return [pack.name, pack.category, pack.description, ...pack.designs, ...pack.designs.map(d => stickers[d])]
      .some(value => normalise(value).includes(normalise(query.trim())))
  }) : saved

  return (
    <>
      <h2 id="dialog-title">{search ? 'Search packs' : 'Saved packs'}</h2>
      {search && (
        <label className="search-field"><Search />
          <input type="search" aria-label="Search packs and stickers" placeholder="Try “vibe” or “strawberry”" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      )}
      <div className="drawer-scroll">
        {results.map(id => (
          <div key={id} className="list-row">
            <button className="pack-result" onClick={() => onOpen(id)}>
              <Thumbnail product={{ kind: 'pack', id }} />
              <span><strong>{packs[id].name}</strong><small>{packs[id].designs.length} stickers · {money(price(packs[id].designs.length))}</small></span>
              {search && <ChevronRight />}
            </button>
            {!search && <Save id={id} saved onSave={onSave} />}
          </div>
        ))}
        {!results.length && (
          <div className="blank">
            <Sticker id={search ? 'ghost' : 'heart'} />
            <h3>{search ? 'No matching packs' : 'Nothing saved yet'}</h3>
            <p>{search ? 'Try another keyword or a shorter phrase.' : 'Tap the heart on a pack to find it here later.'}</p>
            {search ? <button className="text-link" onClick={() => setQuery('')}>Clear search</button>
              : <button className="primary" onClick={onShop}>Browse packs <ArrowRight /></button>}
          </div>
        )}
      </div>
    </>
  )
}

function lineDetails(product: Product) {
  switch (product.kind) {
    case 'custom': return `10 custom · ${product.ink} · ${product.shape}`
    case 'repeat': return '5 copies per pack'
    case 'pack': return `${stickerCount(product)} stickers per pack`
  }
}

type BasketProps = {
  lines: Line[]
  change: (product: Product, delta: number) => void
  onShop: () => void
  onClose: () => void
}

export function BasketDrawer({ lines, change, onShop, onClose }: BasketProps) {
  const [checkout, setCheckout] = useState<'ready' | 'copied' | 'manual' | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const { count, saving, subtotal, shipping, total } = totals(lines)
  useLayoutEffect(() => {
    if (checkout === 'ready') heading.current?.focus()
  }, [checkout])

  if (checkout) {
    const summary = [
      'Peelbyte · Basket preview',
      ...lines.map(({ product, quantity }) => `${quantity} × ${productName(product)} (${lineDetails(product)})`),
      `${count} stickers · ${money(subtotal)} + ${money(shipping)} UK delivery`,
      `Estimated total: ${money(total)}. No order placed.`,
    ].join('\n')
    async function copySummary() {
      try {
        await navigator.clipboard.writeText(summary)
        setCheckout('copied')
      } catch {
        setCheckout('manual')
      }
    }
    return (
      <div className="drawer-scroll checkout-preview">
        <button className="back" onClick={() => setCheckout(null)}><ArrowLeft /> Back to basket</button>
        <div className="blank">
          <Sticker id="thinking" />
          <h2 id="dialog-title" tabIndex={-1} ref={heading}>Demo checkout</h2>
          <p>Nothing here is for sale. No order has been placed and you haven’t been charged.</p>
          <strong>{count} stickers · {money(total)} estimated</strong>
          <p>Keep your basket here or copy the list for later.</p>
          {checkout === 'manual' ? <textarea readOnly aria-label="Basket summary to copy" value={summary} onFocus={event => event.target.select()} />
            : <button className="primary" aria-live="polite" onClick={copySummary}>{checkout === 'copied' ? <><Check /> Basket copied</> : <><Copy /> Copy basket</>}</button>}
          <button className="text-link" onClick={onShop}>Keep browsing</button>
        </div>
      </div>
    )
  }

  return (
    <>
      <h2 id="dialog-title">Your basket</h2>
      {count === 0 ? (
        <div className="blank">
          <Sticker id="cat" />
          <h3>Your basket’s empty</h3>
          <p>Let’s find something for that laptop lid.</p>
          <button className="primary" onClick={onShop}>Browse packs <ArrowRight /></button>
        </div>
      ) : (
        <>
          <div className="saving" aria-live="polite">
            {saving > 0 && <strong>You save {money(saving)}. </strong>}
            {count < 10 ? 'Get 10 stickers for £16 across any packs.' : count < 25 ? 'Get 25 or more for £1.40 each.' : 'Best price: £1.40 per sticker.'}
          </div>
          <div className="drawer-scroll">
            {lines.map(({ product, quantity }) => (
              <div key={productKey(product)} className="list-row basket-line">
                <Thumbnail product={product} />
                <div className="line-body">
                  <strong>{productName(product)}</strong>
                  <small>{lineDetails(product)}</small>
                  <div className="line-actions">
                    <Stepper value={quantity} max={maxPacks} label={productName(product)} onChange={value => change(product, value - quantity)} />
                    <button className="remove" aria-label={`Remove ${productName(product)}`} onClick={() => change(product, -quantity)}><Trash2 /></button>
                  </div>
                </div>
                <strong>{money(subtotal / count * stickerCount(product) * quantity)}</strong>
              </div>
            ))}
          </div>
          <div className="receipt">
            <div><span>Subtotal · {count} stickers</span><span>{money(subtotal)}</span></div>
            <div><span>UK delivery (estimate)</span><span>{money(shipping)}</span></div>
            <div className="grand-total" aria-live="polite"><strong>Total</strong><strong>{money(total)}</strong></div>
            <button className="primary wide" onClick={() => setCheckout('ready')}>Preview checkout <ArrowRight /></button>
            <button className="text-link" onClick={onClose}>Continue shopping</button>
          </div>
        </>
      )}
    </>
  )
}
