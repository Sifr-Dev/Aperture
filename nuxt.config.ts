export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
  ssr: true,
  telemetry: false,

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Aperture — Negative engineering catalogue',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#050506' },
        { name: 'color-scheme', content: 'dark' },
        {
          name: 'description',
          content:
            'Aperture is a server-rendered, keyboard-first index of the Negative engineering catalogue: systems, interfaces, infrastructure and research.'
        }
      ],
      link: [
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        {
          rel: 'preload',
          href: '/fonts/instrument-serif-latin-400.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous'
        },
        {
          rel: 'preload',
          href: '/fonts/ibm-plex-mono-latin-400.woff2',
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
