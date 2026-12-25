<script setup lang="ts">
  const paths = {
    moon: 'M20.8 14A9 9 0 0110 3.2 9 9 0 1020.8 14Z',
    sun: 'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    search: 'M17 10a7 7 0 11-14 0 7 7 0 0114 0m-2 5 6 6',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    star: 'M12 2.5l3 6 6.7 1-4.9 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7-4.9-4.7 6.7-1Z',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    lock: 'M7 10V7a5 5 0 0110 0v3M5 10h14v11H5zM12 14v3',
    close: 'M6 6l12 12M18 6 6 18',
    upload: 'M4 15v5h16v-5M12 16V3m-6 6 6-6 6 6',
    copy: 'M9 9h12v12H9zM15 6V3H3v12h3',
  }
  defineProps<{ name: keyof typeof paths }>()
</script>
<template>
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    stroke="currentColor"
    fill="none"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name]" />
  </svg>
</template>
