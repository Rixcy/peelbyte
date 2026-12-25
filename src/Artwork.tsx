import { inks, packs, stickers, type Custom, type PackId, type Product, type StickerId } from './catalogue.ts'

export function Sticker({ id }: { id: StickerId }) {
  return <img className="sticker" src={`/stickers/${id}.webp`} alt={stickers[id]} draggable={false} />
}

export function Spread({ id, laptop = false }: { id: PackId; laptop?: boolean }) {
  const { designs } = packs[id]
  return (
    <div className={`spread ${designs.length === 10 ? 'double' : ''} ${laptop ? 'laptop' : ''}`}>
      {designs.map(design => <Sticker key={design} id={design} />)}
    </div>
  )
}

const paths = {
  Speech: 'M70 26H260Q310 26 310 76V137Q310 187 260 187H145L77 219Q67 224 71 214L83 187H70Q20 187 20 137V76Q20 26 70 26Z',
  Label: 'M41 38H289Q311 38 311 60V180Q311 202 289 202H41Q19 202 19 180V60Q19 38 41 38Z',
  Badge: 'M165 24Q218 5 238 38Q289 31 289 79Q332 120 289 161Q289 209 238 202Q218 235 165 216Q112 235 92 202Q41 209 41 161Q-2 120 41 79Q41 31 92 38Q112 5 165 24Z',
}

export function CustomArt({ item }: { item: Custom }) {
  const path = paths[item.shape]
  const size = item.text.length > 16 ? 7.6 : item.text.length > 9 ? 9.6 : 12
  return (
    <div className="custom-art" data-shape={item.shape}>
      <svg viewBox="0 0 330 240" strokeLinejoin="round" aria-hidden="true">
        <path d={path} stroke="white" strokeWidth="28" transform="translate(0 3)" />
        <path d={path} stroke="currentColor" strokeWidth="8" transform="translate(0 6)" />
        <path d={path} stroke="currentColor" strokeWidth="7" fill={inks[item.ink]} />
      </svg>
      <span style={{ fontSize: `${size}cqw` }} dir="auto">{item.text || 'Your text'}</span>
    </div>
  )
}

export function Thumbnail({ product }: { product: Product }) {
  return (
    <div className="thumbnail" aria-hidden="true" style={{ background: product.kind === 'pack' ? packs[product.id].colour : undefined }}>
      {product.kind === 'pack' && <Spread id={product.id} />}
      {product.kind === 'repeat' && <Sticker id={product.id} />}
      {product.kind === 'custom' && <CustomArt item={product} />}
    </div>
  )
}
