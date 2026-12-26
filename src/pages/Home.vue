<script setup lang="ts">
  import { computed, ref, onMounted, onUnmounted } from 'vue'
  import Icon from '@/components/Icon.vue'

  const tools = [
    {
      id: 'log',
      name: 'Heroku 日志阅读器',
      description: '导入多个 JSON 日志文件，按关键词筛选并高亮匹配内容。',
      keywords: 'log reader 日志查看器 搜索',
    },
    {
      id: 'ip',
      name: 'IP 白名单编辑器',
      description: '批量增删 IP 地址，提取并格式化列表，实时预览变更。',
      keywords: 'whitelist editor ipv4',
    },
    {
      id: 'json',
      name: 'JSON 格式化',
      description: '格式化或压缩 JSON，将 Unicode 转义还原为可读的日文、中文等字符。',
      keywords: 'formatter pretty minify 解码 反转义 日语 日本語 emoji',
    },
  ]
  const query = ref('')
  const search = ref<HTMLInputElement>()
  const onlyFavorites = ref(false)
  const favorites = ref(localStorage.getItem('favorites')?.split(',').filter(Boolean) ?? [])
  const visible = computed(() =>
    tools.filter(
      tool =>
        (!onlyFavorites.value || favorites.value.includes(tool.id)) &&
        [tool.name, tool.description, tool.keywords]
          .join(' ')
          .toLowerCase()
          .includes(query.value.trim().toLowerCase()),
    ),
  )
  function toggle(id: string) {
    favorites.value = favorites.value.includes(id)
      ? favorites.value.filter(item => item !== id)
      : [...favorites.value, id]
    localStorage.setItem('favorites', favorites.value.join(','))
  }
  function clearSearch() {
    query.value = ''
    search.value?.focus()
  }

  function showAll() {
    query.value = ''
    onlyFavorites.value = false
  }

  function shortcut(event: KeyboardEvent) {
    if (event.key === '/' && document.activeElement !== search.value && !event.metaKey && !event.ctrlKey) {
      event.preventDefault()
      search.value?.focus()
    }
  }
  onMounted(() => window.addEventListener('keydown', shortcut))
  onUnmounted(() => window.removeEventListener('keydown', shortcut))
</script>
<template>
  <main class="home">
    <div class="heading">
      <h1>
        我的工具箱<svg viewBox="0 0 30 30" width="29" aria-hidden="true">
          <path
            d="M5 14 8 4m5 15 10-9m-5 16 9-1"
            fill="none"
            stroke="#ff7838"
            stroke-linecap="round"
            stroke-width="3.6"
          />
        </svg>
      </h1>
      <div class="search">
        <Icon name="search" />
        <input
          ref="search"
          v-model="query"
          aria-label="搜索工具"
          placeholder="搜索工具..."
          @keydown.esc="query = ''"
        />
        <button
          v-if="query"
          aria-label="清空搜索"
          @click="clearSearch"
        >
          <Icon name="close" />
        </button>
        <kbd v-else>/</kbd>
      </div>
    </div>
    <nav aria-label="工具筛选">
      <button :aria-pressed="!onlyFavorites" @click="onlyFavorites = false">
        <Icon name="grid" />全部工具 <small>{{ tools.length }}</small>
      </button>
      <button :aria-pressed="onlyFavorites" @click="onlyFavorites = true">
        <Icon name="star" />我的收藏 <small v-if="favorites.length">{{ favorites.length }}</small>
      </button>
    </nav>
    <div class="cards">
      <article v-for="tool in visible" :key="tool.id" :class="tool.id" class="panel">
        <router-link :to="'/' + tool.id">
          <div class="art"><img :src="'/' + tool.id + '.svg'" alt="" /></div>
          <div class="info">
            <h2>{{ tool.name }}</h2>
            <p>{{ tool.description }}</p>
            <span>打开工具 <Icon name="arrow" /></span>
          </div>
        </router-link>
        <button
          class="icon favorite"
          :aria-pressed="favorites.includes(tool.id)"
          :aria-label="(favorites.includes(tool.id) ? '取消收藏' : '收藏') + tool.name"
          @click="toggle(tool.id)"
        >
          <Icon name="star" />
        </button>
      </article>
    </div>
    <section v-if="!visible.length" class="empty">
      <h2>{{ onlyFavorites && !favorites.length ? '点击工具右上角的星标即可收藏' : '没有找到匹配的工具' }}</h2>
      <button
        class="secondary"
        @click="showAll"
      >
        显示全部工具
      </button>
    </section>
    <footer><Icon name="lock" />所有数据仅在浏览器本地处理，不会上传至服务器</footer>
  </main>
</template>
