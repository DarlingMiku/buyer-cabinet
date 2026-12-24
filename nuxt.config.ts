import { themeBootstrap } from './app/utils/theme'

const baseURL = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  compatibilityDate: '2026-07-01',
  devtools: { enabled: false },
  telemetry: false,
  experimental: { viewTransition: true },
  css: ['@fontsource-variable/inter', '~/assets/styles/_theme.scss', '~/assets/main.css'],
  vite: {
    css: {
      preprocessorOptions: {
        scss: { additionalData: '@use "~/assets/styles/colors" as *;' },
      },
    },
  },
  nitro: { prerender: { routes: ['/account/order'] } },
  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'СнабПро',
      meta: [
        { name: 'description', content: 'Магазин инженерной сантехники. Трубы, фитинги и оборудование для отопления и водоснабжения.' },
        { name: 'robots', content: 'noindex, nofollow' },
      ],
      link: [{ rel: 'icon', href: baseURL + 'mark.svg', type: 'image/svg+xml' }],
      script: [{ innerHTML: themeBootstrap }],
    },
  },
})
