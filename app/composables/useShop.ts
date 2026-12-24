import { catalog } from '~/utils/catalog'
import { orders, type OrderView } from '~/utils/order'

type Basket = Record<string, number>
type Purchase = { number: string, date: string, lines: Basket }
type Shop = { basket: Basket, favorites: string[], purchases: Purchase[], city: string }
const storageKey = 'snabpro:shop-v1'
export const cities = ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург', 'Новосибирск']

function rows(lines: Basket) {
  return catalog.flatMap(product => {
    const quantity = lines[product.sku]
    return quantity && Number.isInteger(quantity) && quantity > 0 && quantity <= 999 ? [{ product, quantity }] : []
  })
}

function toOrder({ number, date, lines }: Purchase): OrderView {
  const items = rows(lines).map(({ product, quantity }, index) => ({
    id: index + 1, clientName: product.name, quantity, unit: product.unit,
    status: 'pending', supplierName: null, supplierSku: null, shippingEta: null,
    lineTotalKopecks: null, unitPriceKopecks: null,
  }))
  return {
    number, date, items, stage: 'received', payment: 'notIssued', invoice: null, total: null,
    counts: { all: items.length, pending: items.length, matched: 0 },
  }
}

export function useShop() {
  const state = useState<Shop>('shop', () => ({ basket: {}, favorites: [], purchases: [], city: cities[0]! }))
  const ready = useState('shop-ready', () => false)
  const basket = computed(() => rows(state.value.basket))
  const quantity = computed(() => basket.value.reduce((sum, row) => sum + row.quantity, 0))
  const total = computed(() => basket.value.reduce((sum, row) => sum + row.quantity * row.product.price, 0))
  const requests = computed(() => [...state.value.purchases.map(toOrder), ...orders])

  function setQuantity(sku: string, value: number) {
    if (!Number.isInteger(value) || value <= 0) delete state.value.basket[sku]
    else state.value.basket[sku] = Math.min(value, 999)
  }
  function toggleFavorite(sku: string) {
    const list = state.value.favorites
    state.value.favorites = list.includes(sku) ? list.filter(item => item !== sku) : [...list, sku]
  }
  function checkout() {
    if (!basket.value.length) return
    const number = String(Math.max(...requests.value.map(item => Number(item.number))) + 1)
    const date = new Date().toLocaleDateString('ru-RU')
    state.value.purchases.unshift({ number, date, lines: { ...state.value.basket } })
    state.value.basket = {}
    return number
  }

  return { state, ready, basket, quantity, total, requests, setQuantity, toggleFavorite, checkout }
}

export function useShopStorage() {
  const { state, ready } = useShop()
  onMounted(() => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
      if (value) {
        const valid = (sku: string) => catalog.some(item => item.sku === sku)
        const purchases = value.purchases.filter((entry: Purchase) =>
          /^\d+$/.test(entry.number) && typeof entry.date === 'string' && rows(entry.lines).length)
        state.value = {
          basket: Object.fromEntries(rows(value.basket).map(row => [row.product.sku, row.quantity])),
          favorites: value.favorites.filter(valid), purchases,
          city: cities.includes(value.city) ? value.city : cities[0]!,
        }
      }
    } catch { /* Повреждённые или недоступные локальные данные не блокируют каталог. */ }
    ready.value = true
  })
  watch(state, value => {
    if (!ready.value) return
    try { localStorage.setItem(storageKey, JSON.stringify(value)) } catch { /* Доступно в текущей вкладке. */ }
  }, { deep: true })
}
