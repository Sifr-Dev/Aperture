<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const isNotFound = computed(() => props.error.statusCode === 404)

useHead({
  title: isNotFound.value ? 'Not found · Aperture' : 'Error · Aperture'
})
</script>

<template>
  <NuxtLayout>
    <div class="page-shell error-shell">
      <p class="error-code">
        {{ error.statusCode }} · {{ isNotFound ? 'No such entry' : 'Request failed' }}
      </p>
      <h1 class="error-title">
        {{ isNotFound ? 'Outside the index.' : 'Nothing developed.' }}
      </h1>
      <p class="error-copy">
        <template v-if="isNotFound">
          This address does not correspond to a catalogue entry. Every valid entry is linked
          from the index, and the index is the only way into the catalogue.
        </template>
        <template v-else>
          The catalogue could not be rendered. This is a server-side failure, not an empty
          result set.
        </template>
      </p>
      <div class="error-actions">
        <NuxtLink to="/" class="button button--primary">Return to the index</NuxtLink>
        <NuxtLink to="/method" class="button">Read the method</NuxtLink>
      </div>
    </div>
  </NuxtLayout>
</template>
