<script setup lang="ts">
const route = useRoute()
const isIndex = computed(() => route.path === '/')
const isMethod = computed(() => route.path === '/method')
</script>

<template>
  <header class="site-header">
    <div class="page-shell site-header__inner">
      <NuxtLink to="/" class="wordmark">
        <img
          class="wordmark__mark"
          src="/brand/mark-compact-dark.svg"
          alt=""
          width="59"
          height="40"
        />
        <span class="wordmark__name">Aperture</span>
        <span class="wordmark__meta" aria-hidden="true">Sifr / Index</span>
      </NuxtLink>

      <nav class="site-nav" aria-label="Primary">
        <ul>
          <li>
            <NuxtLink to="/" :aria-current="isIndex ? 'page' : undefined">Index</NuxtLink>
          </li>
          <li>
            <NuxtLink to="/method" :aria-current="isMethod ? 'page' : undefined">Method</NuxtLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>
