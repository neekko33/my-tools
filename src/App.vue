<script setup lang="ts">
  import { ref, watchEffect } from 'vue'
  import { useRoute } from 'vue-router'
  import Icon from './components/Icon.vue'

  const route = useRoute()
  const dark = ref(localStorage.getItem('theme') === 'dark')
  watchEffect(() => {
    document.documentElement.classList.toggle('dark', dark.value)
    localStorage.setItem('theme', dark.value ? 'dark' : 'light')
  })
  watchEffect(() => {
    document.title =
      route.name === 'Log'
        ? 'Heroku 日志阅读器 · My Tools'
        : route.name === 'IP'
          ? 'IP 白名单编辑器 · My Tools'
          : 'My Tools'
  })
</script>
<template>
  <header>
    <div class="bar">
      <router-link to="/" class="brand"><img src="/favicon.svg" width="36" alt="" />My Tools</router-link>
      <router-link v-if="route.path !== '/'" to="/" class="back">返回工具箱</router-link>
      <span class="status">本地运行</span>
      <button class="icon" :aria-label="dark ? '切换浅色模式' : '切换深色模式'" @click="dark = !dark">
        <Icon :name="dark ? 'sun' : 'moon'" />
      </button>
    </div>
  </header>
  <router-view />
</template>
