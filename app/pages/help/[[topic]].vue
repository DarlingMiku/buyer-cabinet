<script setup lang="ts">
import { ArrowRight, ChevronRight, ClipboardCheck, ClipboardList, Truck } from '@lucide/vue'

definePageMeta({
  validate: route => !route.params.topic || route.params.topic === 'delivery',
})
const route = useRoute()
const { state } = useShop()
const delivery = computed(() => route.params.topic === 'delivery')
const title = computed(() => delivery.value ? 'Доставка и оплата' : 'Как оформить заявку')
useHead({ title })

const orderingSteps = [
  {
    title: 'Выберите товары',
    text: 'Найдите товар по названию или артикулу. Нажмите на фото, чтобы уточнить срок отгрузки, затем добавьте товар в корзину.',
    path: '/catalog', link: 'Перейти в каталог',
  },
  {
    title: 'Проверьте корзину',
    text: 'Укажите нужное количество для каждой позиции и проверьте плательщика. Нажмите «Создать заявку». Сумма в корзине предварительная.',
    path: '/cart', link: 'Открыть корзину',
  },
  {
    title: 'Сверьте предложение поставщика',
    text: 'В разделе «Мои заявки» откройте нужный номер. Сравните названия, цены и сроки. Позиции без подтверждённой цены собраны во вкладке «В подборе».',
    path: '/account', link: 'Мои заявки',
  },
  {
    title: 'Скачайте счёт',
    text: 'Нажмите «Скачать счёт» в заявке. Если подбор ещё идёт, в PDF будут только подтверждённые позиции. Итоговый счёт появится после подбора всех товаров.',
    path: '/account/documents', link: 'Мои документы',
  },
]
const deliverySteps = [
  {
    title: 'Проверьте реквизиты',
    text: 'Перед оплатой сверьте название организации, ИНН и КПП плательщика с данными в счёте.',
    path: '/account/company', link: 'Моя организация',
  },
  {
    title: 'Получите счёт на оплату',
    text: 'Скачайте PDF и передайте его в бухгалтерию. Если подбор ещё идёт, сумма может измениться. Дождитесь итогового счёта перед оплатой.',
    path: '/account/documents', link: 'Открыть документы',
  },
  {
    title: 'Проверьте статус оплаты',
    text: 'Когда платёж поступит, в заявке появится отметка «Оплачен». После этого начнётся сборка заказа.',
    path: '/account', link: 'Мои заявки',
  },
  {
    title: 'Посмотрите сроки отгрузки',
    text: 'Срок отсчитывается от даты оплаты в рабочих днях. Товары из одной заявки могут уехать в разные дни. Раскройте группу с нужным сроком, чтобы увидеть её состав.',
    path: '/account/shipments', link: 'Мои отгрузки',
  },
]
</script>

<template>
  <div>
    <nav class="breadcrumbs" aria-label="Навигация">
      <NuxtLink to="/">Главная</NuxtLink><ChevronRight /><span>Помощь покупателю</span>
    </nav>
    <div class="guide">
      <nav class="topics" aria-label="Темы помощи">
        <h2>Темы помощи</h2>
        <NuxtLink to="/help"><ClipboardList :size="18" /> Оформление заявки</NuxtLink>
        <NuxtLink to="/help/delivery"><Truck :size="18" /> Доставка и оплата</NuxtLink>
      </nav>
      <article :key="title">
        <div class="intro">
          <div>
            <h1>{{ title }}</h1>
            <p v-if="delivery">Ваш город — {{ state.city }}. Изменить его можно в шапке сайта.</p>
            <p v-else>От выбора товаров до получения счёта в личном кабинете</p>
          </div>
          <div class="illustration" aria-hidden="true">
            <Truck v-if="delivery" /><ClipboardCheck v-else />
          </div>
        </div>
        <ol>
          <li v-for="(step, index) in delivery ? deliverySteps : orderingSteps" :key="step.path">
            <span aria-hidden="true">{{ index + 1 }}</span>
            <div>
              <h2>{{ step.title }}</h2>
              <p>{{ step.text }}</p>
              <NuxtLink class="text-link" :to="step.path">{{ step.link }} <ArrowRight :size="16" /></NuxtLink>
            </div>
          </li>
        </ol>
      </article>
    </div>
  </div>
</template>

<style scoped>
.guide { display: grid; grid-template-columns: 248px minmax(0, 860px); gap: clamp(32px, 5vw, 82px); align-items: start; padding-top: 8px; }
.topics { display: grid; gap: 5px; }
.topics h2 { margin: 10px 0 15px; }
.topics a { display: flex; align-items: center; gap: 10px; padding: 14px; border-radius: 10px; font-weight: 540; }
.topics a:hover { background: var(--theme-surface-inset); }
.topics .router-link-exact-active { color: var(--accent); background: var(--soft); }
.intro { border-radius: 18px; padding: 32px; display: flex; align-items: center; justify-content: space-between; gap: 20px; overflow: hidden; background: var(--soft); }
.illustration { position: relative; flex: none; width: 96px; height: 96px; border-radius: 50%; display: grid; place-items: center; background: var(--brand); color: var(--theme-on-accent); margin-right: 20px; box-shadow: 0 0 0 24px #ff831820, 0 0 0 52px #ff83180d; }
.illustration svg { width: 58px; height: 58px; transform: rotate(9deg); stroke-width: 1.65; }
p { line-height: 1.6; margin-top: 8px; font-size: 15px; color: var(--secondary); max-width: 660px; }
ol { list-style: none; padding: 0 20px; margin-top: 35px; }
li { display: flex; position: relative; gap: 22px; }
li:not(:last-child) { padding-bottom: 32px; }
li:not(:last-child)::before { position: absolute; content: ''; width: 2px; left: 18px; top: 43px; bottom: 5px; background: var(--line); }
li > span { flex: none; display: grid; place-items: center; background: var(--soft); color: var(--accent); font-weight: 700; font-size: 17px; width: 38px; height: 38px; border-radius: 50%; }
li h2 { padding-top: 6px; }
li a { margin-top: 12px; font-size: 14px; gap: 7px; }
@media (max-width: 960px) {
  .guide { grid-template-columns: minmax(0, 1fr); gap: 20px; padding-top: 0; }
  .topics { display: flex; }
  .topics h2 { display: none; }
}
@media (max-width: 650px) {
  .topics a { flex: 1; justify-content: center; padding: 12px 3px; font-size: clamp(11px, 3.2vw, 13px); text-align: center; }
  .topics svg, .illustration { display: none; }
  .intro { padding: 20px; border-radius: 14px; }
  ol { padding: 0; margin-top: 24px; }
  li { gap: 13px; }
  li > span { width: 30px; height: 30px; font-size: 14px; }
  li h2 { padding-top: 3px; font-size: 18px; line-height: 1.3; }
  li:not(:last-child) { padding-bottom: 24px; }
  li:not(:last-child)::before { left: 14px; top: 35px; }
  p { font-size: 14px; }
}
</style>
