import source from '../data/order.json' with { type: 'json' }

export const categories = [
  { id: 'pipes', name: 'Трубы и фитинги', photo: 'SUP-001' },
  { id: 'valves', name: 'Запорная арматура', photo: 'SUP-002' },
  { id: 'heating', name: 'Отопление', photo: 'SUP-003' },
  { id: 'pumps', name: 'Насосы', photo: 'SUP-004' },
  { id: 'sewer', name: 'Канализация', photo: 'PVC-005' },
  { id: 'plumbing', name: 'Сантехника', photo: 'SUP-006' },
  { id: 'filters', name: 'Фильтры для воды', photo: 'SUP-005' },
  { id: 'tools', name: 'Инструменты', photo: 'SUP-007' },
] as const

export interface Product {
  sku: string
  name: string
  category: typeof categories[number]['id']
  price: number
  unit: string
  eta: string
}

const supplies: Product[] = [
  { sku: 'SUP-001', category: 'pipes', name: 'Труба из нержавеющей стали 20×1,5 мм, 3 м', price: 156000, unit: 'шт.', eta: '3–4 рабочих дня' },
  { sku: 'SUP-002', category: 'valves', name: 'Кран шаровой латунный 1″ ВР–ВР, рычаг', price: 125000, unit: 'шт.', eta: '1–2 рабочих дня' },
  { sku: 'SUP-003', category: 'heating', name: 'Радиатор панельный стальной 22, 500×800 мм', price: 849000, unit: 'шт.', eta: '3–4 рабочих дня' },
  { sku: 'SUP-004', category: 'pumps', name: 'Насос циркуляционный 25/60, 180 мм', price: 469000, unit: 'шт.', eta: '2–3 рабочих дня' },
  { sku: 'SUP-005', category: 'filters', name: 'Фильтр магистральный для холодной воды 10″', price: 189000, unit: 'шт.', eta: '1–2 рабочих дня' },
  { sku: 'SUP-006', category: 'plumbing', name: 'Смеситель для кухни с высоким изливом, хром', price: 379000, unit: 'шт.', eta: '2–3 рабочих дня' },
  { sku: 'SUP-007', category: 'tools', name: 'Клещи переставные для труб 250 мм', price: 99000, unit: 'шт.', eta: '1–2 рабочих дня' },
  { sku: 'SUP-008', category: 'pipes', name: 'Угольник латунный 90° ВР–ВР ¾″', price: 42000, unit: 'шт.', eta: '1–2 рабочих дня' },
  { sku: 'SUP-009', category: 'plumbing', name: 'Лейка для душа ручная, 3 режима, графит', price: 135000, unit: 'шт.', eta: '2–3 рабочих дня' },
]

export const catalog = supplies.concat(source.items.flatMap<Product>(item => {
  if (!item.supplierName || !item.supplierSku || item.unitPriceKopecks === null) return []
  return [{
    sku: item.supplierSku, name: item.supplierName, category: 'sewer',
    price: item.unitPriceKopecks, unit: item.unit, eta: item.shippingEta?.split(' после')[0]?.replace('-', '–') ?? 'Уточняется',
  }]
}))

function normalize(text: string) {
  return text.toLowerCase().replaceAll('ё', 'е').replace(/[×х]/g, 'x')
}

export function searchCatalog(query: string, category = '') {
  const tokens = normalize(query).trim().split(/\s+/)
  return catalog.filter(item => {
    if (category && item.category !== category) return false
    const name = categories.find(c => item.category === c.id)?.name
    const keywords = normalize([item.name, item.sku, name].join(' '))
    return tokens.every(token => keywords.includes(token))
  })
}

export function productPath(sku: string) {
  return '/product/' + sku.toLowerCase()
}
