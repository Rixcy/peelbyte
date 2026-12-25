import { inks, packIds, shapes, stickerCount, stickerIds, type Product } from './catalogue.ts'

export type Line = { product: Product; quantity: number }
export const maxPacks = 99
export const maxText = 24
// Preview only: Fourthwall lists $4.29 UK shipping on one Allcolor 5495 sheet.
export const delivery = 350

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })
export const money = (pence: number) => pounds.format(pence / 100)

// One print unit is a sheet of five. The rate applies to every sheet in the basket.
export function price(count: number) {
  const rate = count >= 25 ? 700 : count >= 10 ? 800 : 900
  return count / 5 * rate
}

export function totals(lines: Line[]) {
  const count = lines.reduce((n, { product, quantity }) => n + stickerCount(product) * quantity, 0)
  const subtotal = price(count)
  const saving = count / 5 * price(5) - subtotal
  const shipping = count ? delivery : 0
  return { count, subtotal, saving, shipping, total: subtotal + shipping }
}

export function productKey(item: Product) {
  return item.kind === 'custom' ? `custom:${item.ink}:${item.shape}:${item.text}` : `${item.kind}:${item.id}`
}

export function changeQuantity(lines: Line[], product: Product, delta: number) {
  const key = productKey(product)
  const index = lines.findIndex(line => productKey(line.product) === key)
  const quantity = Math.min((lines[index]?.quantity ?? 0) + delta, maxPacks)
  if (quantity <= 0) return lines.filter((_, i) => i !== index)
  if (index < 0) return [...lines, { product, quantity }]
  return lines.map((line, i) => i === index ? { product, quantity } : line)
}

export function restoreBasket(raw: unknown): Line[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(line => {
    if (!Number.isSafeInteger(line?.quantity) || line.quantity < 1 || line.quantity > maxPacks) return false
    const item = line.product
    switch (item?.kind) {
      case 'pack': return packIds.includes(item.id)
      case 'repeat': return stickerIds.includes(item.id)
      case 'custom': return typeof item.text === 'string' && item.text.trim() && item.text.length <= maxText
        && typeof item.ink === 'string' && Object.hasOwn(inks, item.ink) && shapes.includes(item.shape)
      default: return false
    }
  })
}
