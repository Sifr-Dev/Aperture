/**
 * Client-side navigation focus management.
 *
 * Nuxt replaces the page below the layout without moving focus. Without this,
 * keyboard and screen-reader users stay on a link that no longer exists. We
 * move focus to the page heading after client navigations only; the initial
 * document load is left alone so the browser keeps its own focus behaviour.
 *
 * `page:finish` is used rather than `router.afterEach` because the router hook
 * runs before the new page has mounted. Focusing in `afterEach` targets the
 * outgoing heading, whose node is then replaced, and focus falls back to the
 * document body.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  let hydrated = false
  let lastPath = router.currentRoute.value.path

  nuxtApp.hook('app:mounted', () => {
    hydrated = true
    lastPath = router.currentRoute.value.path
    document.documentElement.dataset.hydrated = 'true'
  })

  nuxtApp.hook('page:finish', () => {
    if (!hydrated) return

    const path = router.currentRoute.value.path
    // Query-only updates (search, filters) keep the current focus; only a
    // route change should move it. The initial finish also matches `lastPath`.
    if (path === lastPath) return
    lastPath = path

    requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>('main h1, main [data-page-heading]')
      const main = document.getElementById('main')

      if (heading) {
        heading.setAttribute('tabindex', '-1')
        heading.focus({ preventScroll: false })
      } else if (main) {
        main.focus({ preventScroll: false })
      }

      const announcer = document.getElementById('route-announcer')
      if (announcer) announcer.textContent = `${document.title} — page loaded`
    })
  })
})
