import source from '../data/order.json' with { type: 'json' }

export const steps = [
  { id: 'received', label: 'Заявка принята' },
  { id: 'matching', label: 'Подбор товаров' },
  { id: 'invoiced', label: 'Итоговый счёт' },
  { id: 'assembling', label: 'Сборка' },
  { id: 'shipped', label: 'Отгрузка' },
] as const

export type Stage = typeof steps[number]['id']
export type Position = typeof source.items[number]
export type ProductFilter = 'all' | 'matched' | 'pending'

const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: source.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function money(kopecks: number) {
  return currency.format(kopecks / 100)
}

type Request = {
  number: string
  date: string
  stage: Stage
  payment: 'notIssued' | 'unpaid' | 'paid'
  lines?: [position: number, quantity: number][]
}

// Номер строки в исходном каталоге и количество для повторных закупок.
const requests: Request[] = [
  { number: '853940', date: '25.12.2026', stage: 'received', payment: 'notIssued', lines: [[6, 8], [7, 12], [4, 6]] },
  { number: source.number, date: '24.12.2026', stage: 'matching', payment: 'unpaid' },
  { number: '853921', date: '23.12.2026', stage: 'invoiced', payment: 'unpaid', lines: [[2, 16], [3, 10], [4, 8], [5, 6]] },
  { number: '853902', date: '21.12.2026', stage: 'assembling', payment: 'paid', lines: [[8, 6], [9, 2]] },
  { number: '853874', date: '08.12.2026', stage: 'shipped', payment: 'paid', lines: [[1, 14], [2, 8], [5, 12], [6, 24], [7, 10]] },
]

function positionsFor(request: Request): Position[] {
  if (!request.lines) return source.items
  return request.lines.map(([id, quantity], index) => {
    const product = source.items.find(item => item.id === id)
    if (!product || product.unitPriceKopecks === null) throw new Error('Нет цены для позиции ' + id)
    const line = { ...product, id: index + 1, quantity }
    if (request.stage === 'received') {
      return {
        ...line, supplierName: null, supplierSku: null, status: 'pending',
        unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null,
      }
    }
    return { ...line, lineTotalKopecks: product.unitPriceKopecks * quantity }
  })
}

function makeOrder(request: Request) {
  const { number, date, stage, payment } = request
  const items = positionsFor(request)
  const amounts = items.filter(item => item.status === 'matched')
    .map(item => item.lineTotalKopecks).filter(amount => amount !== null)
  const total = amounts.length ? amounts.reduce((sum, amount) => sum + amount, 0) : null
  const invoice = payment === 'notIssued' ? null : { number, filename: 'invoice-' + number + '.pdf' }

  return {
    number, date, stage, items, total, invoice, payment,
    counts: { all: items.length, matched: amounts.length, pending: items.length - amounts.length },
  }
}

export const orders = requests.map(makeOrder)
export const mainOrder = orders.find(item => item.number === source.number)!
export type OrderView = ReturnType<typeof makeOrder>

function normalize(value: string) {
  return value.toLowerCase().replaceAll('ё', 'е').trim()
}

export function filterItems(items: Position[], filter: ProductFilter, query: string) {
  const term = normalize(query)
  return items.filter(item => {
    if (filter !== 'all' && item.status !== filter) return false
    return !term || [item.clientName, item.supplierName, item.supplierSku].some(
      value => value && normalize(value).includes(term),
    )
  })
}

export function shippingTime(eta: string) {
  return eta.replace(' после оплаты', '').replace('-', '–')
}
