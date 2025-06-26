#!/usr/bin/env node
/**
 * Lab performance budget for the production build.
 *
 * Method
 * -------
 * - Starts `.output/server/index.mjs` on a private port (no reuse of a dev server).
 * - Opens the built page in headless Chromium at 1280x900 with no CPU or network
 *   throttling, five times, with one discarded warm-up navigation.
 * - Reads LCP from the buffered `largest-contentful-paint` performance entries
 *   and CLS by summing `layout-shift` entries that were not recent input, using
 *   an init script installed before navigation.
 * - Waits 1.5 s after `load` so late layout shifts are counted.
 *
 * This is a single-machine lab measurement. It is not field data, not CrUX, and
 * not a claim about real users' devices. Thresholds are enforced on the median
 * sample; the worst sample is reported but does not fail the run.
 *
 * Exit code 1 when median LCP > 2500 ms or median CLS > 0.1.
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { cpus, totalmem } from 'node:os'
import { chromium } from '@playwright/test'

const PORT = Number(process.env.PERF_PORT ?? 3221)
const ORIGIN = `http://127.0.0.1:${PORT}`
const SAMPLES = Number(process.env.PERF_SAMPLES ?? 5)
const PATH = process.env.PERF_PATH ?? '/'
const CPU_THROTTLE = Number(process.env.PERF_CPU_THROTTLE ?? 1)
const BUDGET = { lcpMs: 2500, cls: 0.1 }
const jsonOnly = process.argv.includes('--json')

const INIT_SCRIPT = () => {
  window.__aperturePerf = { cls: 0, shifts: [], lcp: null }
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__aperturePerf.lcp = {
        startTime: entry.startTime,
        size: entry.size,
        element: entry.element?.tagName ?? null
      }
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true })
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) {
        window.__aperturePerf.cls += entry.value
        window.__aperturePerf.shifts.push({ value: entry.value, start: entry.startTime })
      }
    }
  }).observe({ type: 'layout-shift', buffered: true })
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

async function waitForServer(timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${ORIGIN}/api/projects`)
      if (response.ok) return
    } catch {
      // server is still binding; retry
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error(`server did not answer on ${ORIGIN} within ${timeoutMs} ms`)
}

async function measure(browser, warmup) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference'
  })
  const page = await context.newPage()
  await page.addInitScript(INIT_SCRIPT)
  if (CPU_THROTTLE > 1) {
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_THROTTLE })
  }

  const started = Date.now()
  await page.goto(`${ORIGIN}${PATH}`, { waitUntil: 'load' })
  await page.waitForTimeout(1500)

  const metrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0]
    const paints = performance.getEntriesByType('paint')
    const lcp = window.__aperturePerf.lcp
    return {
      lcpMs: lcp ? lcp.startTime : null,
      lcpElement: lcp ? lcp.element : null,
      lcpSize: lcp ? lcp.size : null,
      cls: window.__aperturePerf.cls,
      shifts: window.__aperturePerf.shifts,
      fcpMs: paints.find((entry) => entry.name === 'first-contentful-paint')?.startTime ?? null,
      ttfbMs: navigation ? navigation.responseStart : null,
      domContentLoadedMs: navigation ? navigation.domContentLoadedEventEnd : null,
      transferBytes: navigation
        ? navigation.transferSize + navigation.encodedBodySize
        : null
    }
  })
  await context.close()

  return {
    ...metrics,
    wallMs: Date.now() - started,
    warmup
  }
}

const server = spawn(process.execPath, ['.output/server/index.mjs'], {
  env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', NODE_ENV: 'production' },
  stdio: 'ignore'
})

let browser
try {
  await waitForServer()
  browser = await chromium.launch()
  await measure(browser, true)

  const samples = []
  for (let index = 0; index < SAMPLES; index += 1) {
    samples.push(await measure(browser, false))
  }

  const lcpValues = samples.map((sample) => sample.lcpMs).filter((value) => value !== null)
  if (lcpValues.length !== samples.length) {
    throw new Error('LCP was not reported by the browser for every sample')
  }

  const result = {
    measuredAt: new Date().toISOString(),
    path: PATH,
    samples: samples.length,
    warmup: 1,
    viewport: { width: 1280, height: 900 },
    throttling:
      CPU_THROTTLE > 1
        ? `CPU ${CPU_THROTTLE}x via CDP Emulation.setCPUThrottlingRate; network unthrottled`
        : 'none (lab, local loopback)',
    hardware: {
      cpu: cpus()[0]?.model ?? 'unknown',
      cores: cpus().length,
      memoryGiB: Number((totalmem() / 1024 ** 3).toFixed(1)),
      platform: `${process.platform} ${process.arch}`,
      node: process.version
    },
    lcp: {
      medianMs: Math.round(median(lcpValues) * 10) / 10,
      minMs: Math.round(Math.min(...lcpValues) * 10) / 10,
      maxMs: Math.round(Math.max(...lcpValues) * 10) / 10,
      valuesMs: lcpValues.map((value) => Math.round(value * 10) / 10),
      budgetMs: BUDGET.lcpMs
    },
    cls: {
      median: Math.round(median(samples.map((sample) => sample.cls)) * 10000) / 10000,
      max: Math.round(Math.max(...samples.map((sample) => sample.cls)) * 10000) / 10000,
      values: samples.map((sample) => Math.round(sample.cls * 10000) / 10000),
      budget: BUDGET.cls
    },
    paint: {
      fcpMedianMs: Math.round(median(samples.map((sample) => sample.fcpMs ?? 0)) * 10) / 10,
      ttfbMedianMs: Math.round(median(samples.map((sample) => sample.ttfbMs ?? 0)) * 10) / 10
    },
    samplesRaw: samples
  }

  const failures = []
  if (result.lcp.medianMs > BUDGET.lcpMs) {
    failures.push(`LCP median ${result.lcp.medianMs} ms > ${BUDGET.lcpMs} ms`)
  }
  if (result.cls.median > BUDGET.cls) {
    failures.push(`CLS median ${result.cls.median} > ${BUDGET.cls}`)
  }
  result.failures = failures
  result.pass = failures.length === 0

  mkdirSync('perf', { recursive: true })
  writeFileSync('perf/latest.json', `${JSON.stringify(result, null, 2)}\n`)

  if (jsonOnly) {
    console.log(JSON.stringify(result, null, 2))
  } else {
    console.log(`Aperture lab performance — ${result.measuredAt}`)
    console.log(`Hardware: ${result.hardware.cpu} (${result.hardware.cores} threads), ${result.hardware.memoryGiB} GiB RAM`)
    console.log(`Method: production build, headless Chromium, 1280x900, ${result.throttling}, ${result.samples} samples + 1 warm-up`)
    console.log(
      `LCP: median ${result.lcp.medianMs} ms (min ${result.lcp.minMs}, max ${result.lcp.maxMs}) — budget ${BUDGET.lcpMs} ms`
    )
    console.log(
      `CLS: median ${result.cls.median} (max ${result.cls.max}) — budget ${BUDGET.cls}`
    )
    console.log(`FCP median ${result.paint.fcpMedianMs} ms, TTFB median ${result.paint.ttfbMedianMs} ms`)
    console.log(result.pass ? 'Budget: PASS' : `Budget: FAIL — ${failures.join('; ')}`)
  }

  process.exitCode = result.pass ? 0 : 1
} finally {
  await browser?.close().catch(() => {})
  server.kill('SIGTERM')
}
