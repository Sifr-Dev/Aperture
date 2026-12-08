export default defineNuxtConfig({
  compatibilityDate: '2025-01-06',
  devtools: { enabled: false },
  ssr: true,
  telemetry: false,

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Aperture · Sifr engineering catalogue',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#020307' },
        { name: 'color-scheme', content: 'dark' },
        {
          name: 'description',
          content:
            'Aperture is a server-rendered, keyboard-first index of the Sifr engineering catalogue: systems, interfaces, infrastructure and research.'
        }
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'icon', href: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
        { rel: 'icon', href: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
        { rel: 'icon', href: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
        {
          rel: 'preload',
          href: '/fonts/tektur-variable.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous'
        },
        {
          rel: 'preload',
          href: '/fonts/fira-code-400.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous'
        }
      ]
    },
    pageTransition: false
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      catalogueVersion: '1.0'
    }
  },

  nitro: {
    compressPublicAssets: { gzip: true, brotli: true }
  },

  typescript: {
    strict: true,
    typeCheck: false
  },

  experimental: {
    payloadExtraction: false,
    typedPages: true
  },

  routeRules: {
    '/api/projects': { headers: { 'cache-control': 'public, max-age=60, s-maxage=300' } },
    '/api/projects/**': { headers: { 'cache-control': 'public, max-age=60, s-maxage=300' } }
  }
})

