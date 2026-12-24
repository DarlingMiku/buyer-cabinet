import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { filterItems, mainOrder, money, orders, steps } from '../app/utils/order.ts'
import { legacyAccountPath, shippingGroups } from '../app/utils/cabinet.ts'
import { categories, catalog, productPath, searchCatalog } from '../app/utils/catalog.ts'
import { productDetails, relatedProducts } from '../app/utils/product.ts'
import source from '../app/data/order.json' with { type: 'json' }

test('исходные названия, суммы, сроки и количество совпадают с заданием', () => {
  assert.equal(mainOrder.number, '853933')
  assert.deepEqual(mainOrder.counts, { all: 10, matched: 9, pending: 1 })
  assert.equal(mainOrder.total, 13178600)
  assert.equal(mainOrder.payment, 'unpaid')
  assert.equal(money(mainOrder.total!).replaceAll(/\s/g, ' '), '131 786 ₽')
  assert.deepEqual(mainOrder.items, source.items)
  assert.deepEqual(mainOrder.items.map(item => item.quantity), [8, 32, 12, 10, 6, 14, 8, 10, 2, 4])
  assert.deepEqual(mainOrder.items.map(item => item.lineTotalKopecks), [
    1630400, 2896000, 492000, 455000, 588000, 371000, 152000, 4870000, 1724200, null,
  ])
  assert.equal(mainOrder.items[9]?.clientName, 'Тройник DN160/110 45°')
  assert.equal(mainOrder.items[9]?.lineTotalKopecks, null)
})

test('на каждом этапе цены и итоги согласованы, файлы счетов существуют', () => {
  assert.deepEqual(orders.map(order => order.stage), steps.map(step => step.id))
  assert.equal(new Set(orders.map(order => order.number)).size, orders.length)
  for (const { stage, items, total, invoice, payment } of orders) {
    let sum = 0
    for (const item of items) {
      if (item.status === 'pending') {
        assert.equal(item.supplierName, null)
        assert.equal(item.unitPriceKopecks, null)
        assert.equal(item.lineTotalKopecks, null)
        assert.equal(item.shippingEta, null)
      } else {
        assert.equal(item.lineTotalKopecks, item.unitPriceKopecks! * item.quantity)
        sum += item.lineTotalKopecks!
      }
    }
    if (stage === 'received') {
      assert.equal(payment, 'notIssued')
      assert.equal(total, null)
      assert.equal(invoice, null)
      assert.equal(sum, 0)
    } else {
      assert.equal(total, sum)
      assert.equal(payment, ['shipped', 'assembling'].includes(stage) ? 'paid' : 'unpaid')
      const pdf = readFileSync(new URL('../public/materials/' + invoice!.filename, import.meta.url))
      assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
    }
  }
})

test('группы отгрузки учитывают все позиции, включая неизвестный срок', () => {
  const groups = shippingGroups(mainOrder)
  assert.deepEqual(groups.map(group => group.items.length), [7, 2, 1])
  assert.equal(groups.at(-1)?.eta, null)
  for (const order of orders) {
    const ids = shippingGroups(order).flatMap(group => group.items.map(item => item.id))
    assert.equal(new Set(ids).size, order.counts.all)
  }
})

test('фильтры и поиск по обоим названиям и артикулу применяются вместе', () => {
  const { items } = mainOrder
  assert.deepEqual(filterItems(items, 'pending', 'ТРОЙНИК').map(i => i.id), [10])
  assert.deepEqual(filterItems(items, 'matched', ' тройник ').map(i => i.id), [5])
  assert.equal(filterItems(items, 'all', 'sinikon')[0]?.id, 1)
  assert.equal(filterItems(items, 'all', 'pvc-009')[0]?.id, 9)
  assert.equal(filterItems(items, 'matched', 'нет совпадений').length, 0)
})

test('старые закладки ведут в кабинет, главная без закладки остаётся витриной', () => {
  assert.equal(legacyAccountPath('#requests'), '/account')
  assert.equal(legacyAccountPath('#order-853933'), '/account/order?number=853933')
  assert.equal(legacyAccountPath('#documents'), '/account/documents')
  assert.equal(legacyAccountPath('#toString'), null)
  assert.equal(legacyAccountPath(''), null)
})

test('в каждой категории есть товар для обложки, а артикулы и цены согласованы с заявкой', () => {
  assert.equal(new Set(catalog.map(p => p.sku)).size, catalog.length)
  for (const { id, photo } of categories) {
    assert.ok(searchCatalog('', id).some(p => p.sku === photo))
  }
  for (const item of mainOrder.items.filter(i => i.supplierSku)) {
    assert.equal(catalog.find(p => p.sku === item.supplierSku)?.price, item.unitPriceKopecks)
  }
})

test('каталог ищет по словам, размерам и артикулу внутри выбранной категории', () => {
  assert.equal(searchCatalog('  стальной 500х800  ')[0]?.sku, 'SUP-003')
  assert.equal(searchCatalog(' 500x800 радиатор ')[0]?.sku, 'SUP-003')
  assert.equal(searchCatalog('pvc-009', 'sewer')[0]?.sku, 'PVC-009')
  assert.deepEqual(searchCatalog('pvc-009', 'pumps'), [])
})

test('каждый товар имеет уникальный адрес, описание, характеристики и рекомендации', () => {
  const paths = catalog.map(item => productPath(item.sku))
  assert.equal(new Set(paths).size, catalog.length)
  assert.ok(paths.every(path => /^\/product\/[a-z]+-\d+$/.test(path)))
  for (const product of catalog) {
    const info = productDetails[product.sku]
    assert.ok(info?.description)
    assert.ok(Object.keys(info.specs).length >= 3)
    const related = relatedProducts(product)
    assert.equal(new Set(related.map(item => item.sku)).size, 5)
    assert.ok(related.every(item => item.sku !== product.sku))
  }
})
