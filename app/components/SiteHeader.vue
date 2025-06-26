<script setup lang="ts">
const route = useRoute()
const isIndex = computed(() => route.path === '/')
const isMethod = computed(() => route.path === '/method')
</script>

<template>
  <header class="site-header">
    <div class="page-shell site-header__inner">
      <NuxtLink to="/" class="wordmark">
        <span class="wordmark__name">Aperture</span>
        <span class="wordmark__meta" aria-hidden="true">Negative / Index</span>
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
