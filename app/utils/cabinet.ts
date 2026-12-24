import type { OrderView, Stage } from './order'

export const sections = {
  requests: 'Мои заявки',
  shipments: 'Отгрузки',
  documents: 'Документы',
  company: 'Моя организация',
  updates: 'Уведомления',
}
export type Section = keyof typeof sections
export function legacyAccountPath(hash: string) {
  const name = hash.slice(1)
  if (name === 'requests') return '/account'
  if (Object.hasOwn(sections, name)) return '/account/' + name
  if (/^order-\d+$/.test(name)) return '/account/order?number=' + name.slice(6)
  return null
}

export const statuses = {
  received: 'Принята',
  matching: 'В подборе',
  invoiced: 'Счёт готов',
  assembling: 'На сборке',
  shipped: 'Отгружена',
}

export const events: Record<Stage, string> = {
  received: 'Заявка поступила в обработку.',
  matching: 'Начали подбор товаров у поставщиков.',
  invoiced: 'Все позиции подобраны. Выставлен итоговый счёт.',
  assembling: 'Оплата получена. Заказ передан на сборку.',
  shipped: 'Все товары переданы перевозчику.',
}

export function shippingGroups(order: OrderView) {
  const dates = new Set(order.items.map(item => item.shippingEta))
  return Array.from(dates, eta => {
    const items = order.items.filter(item => item.shippingEta === eta)
    return { eta, items, quantity: items.reduce((sum, item) => sum + item.quantity, 0) }
  })
}
