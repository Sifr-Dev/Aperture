<script setup lang="ts">
const props = defineProps<{
  plate: number
  name: string
  reference: string
}>()

const geometry = computed(() => {
  const seed = props.plate
  const cx = 156 + (seed % 4) * 24
  const cy = 142 + ((seed * 3) % 5) * 14
  const inner = 46 + (seed % 3) * 10
  const outer = inner + 44 + (seed % 2) * 18
  const arcStart = 200 + seed * 11
  return { cx, cy, inner, outer, arcStart }
})

const ticks = computed(() =>
  Array.from({ length: 17 }, (_, index) => 24 + index * 22)
)
</script>

<template>
  <svg
    class="plate__svg"
    viewBox="0 0 400 400"
    role="img"
    :aria-label="`Generated study plate for ${name}`"
  >
    <title>{{ name }} — catalogue plate {{ String(plate).padStart(2, '0') }}</title>

    <g stroke="rgba(236,234,228,0.18)" stroke-width="1" fill="none">
      <line x1="24" y1="24" x2="56" y2="24" />
      <line x1="24" y1="24" x2="24" y2="56" />
      <line x1="376" y1="24" x2="344" y2="24" />
      <line x1="376" y1="24" x2="376" y2="56" />
      <line x1="24" y1="376" x2="56" y2="376" />
      <line x1="24" y1="376" x2="24" y2="344" />
      <line x1="376" y1="376" x2="344" y2="376" />
      <line x1="376" y1="376" x2="376" y2="344" />
    </g>

    <g stroke="rgba(236,234,228,0.09)" stroke-width="1">
      <line v-for="tick in ticks" :key="tick" :x1="tick" y1="316" :x2="tick" :y2="tick % 44 === 0 ? 326 : 321" />
      <line v-for="tick in ticks" :key="`v-${tick}`" x1="330" :y1="tick + 24" x2="336" :y2="tick + 24" />
    </g>

    <g fill="none" stroke="rgba(236,234,228,0.4)" stroke-width="1">
      <circle :cx="geometry.cx" :cy="geometry.cy" :r="geometry.outer" />
      <circle :cx="geometry.cx" :cy="geometry.cy" :r="geometry.inner" stroke-dasharray="2 5" />
    </g>

    <path
      :d="`M ${geometry.cx + geometry.outer} ${geometry.cy} A ${geometry.outer} ${geometry.outer} 0 0 1 ${geometry.cx} ${geometry.cy - geometry.outer}`"
      fill="none"
      stroke="#c83e2b"
      stroke-width="2"
      :transform="`rotate(${geometry.arcStart % 360} ${geometry.cx} ${geometry.cy})`"
    />

    <line
      :x1="geometry.cx - geometry.outer - 26"
      :y1="geometry.cy"
      :x2="geometry.cx + geometry.outer + 26"
      :y2="geometry.cy"
      stroke="rgba(236,234,228,0.16)"
      stroke-width="1"
    />

    <text
      x="24"
      y="366"
      fill="rgba(236,234,228,0.42)"
      font-family="'IBM Plex Mono', monospace"
      font-size="9"
      letter-spacing="1.4"
    >
      {{ reference }} / PLATE {{ String(plate).padStart(2, '0') }}
    </text>
  </svg>
</template>
