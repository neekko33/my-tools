<script setup lang="ts">
  import { ref, computed } from 'vue'
  import { DynamicScroller, DynamicScrollerItem } from 'vue-virtual-scroller'
  import { readJsonByLine, formatTime } from './lib/utils'
  import type { LogEntry } from './types'

  const searchQuery = ref('')
  const MAX_DISPLAY = 2000
  const allJSONData = ref<LogEntry[]>([])
  const filteredData = ref<LogEntry[]>([])

  const queryList = computed(() => {
    const queries = searchQuery.value
      .split(' ')
      .map(q => q.trim())
      .filter(q => q.length > 0)
    return queries.length > 0 ? queries : []
  })

  const totalCount = computed(() => allJSONData.value.length)
  const filteredCount = computed(() => filteredData.value.length)
  const hasQuery = computed(() => queryList.value.length > 0)
  const displayedData = computed(() => filteredData.value.slice(0, MAX_DISPLAY))
  const isTruncated = computed(() => filteredCount.value > MAX_DISPLAY)

  function handleFileUpload(event: Event) {
    const target = event.target as HTMLInputElement
    const files = target.files

    if (files) {
      const fileReadPromises = Array.from(files).map(file => readJsonByLine(file))
      Promise.all(fileReadPromises)
        .then(results => {
          allJSONData.value = results.flat()
          filteredData.value = allJSONData.value
        })
        .catch(error => {
          console.error('Error reading files:', error)
        })
    }
  }

  function highLight(logmsg: string) {
    let highlighted = logmsg
    queryList.value.forEach(query => {
      const regex = new RegExp(`(${query})`, 'gi')
      highlighted = highlighted.replace(regex, '<span class="mark">$1</span>')
    })
    return highlighted
  }

  function handleSearch() {
    filteredData.value = allJSONData.value.filter(entry =>
      queryList.value.every(query => entry.logmsg.toLowerCase().includes(query.toLowerCase())),
    )
  }

  function handleClear() {
    searchQuery.value = ''
    filteredData.value = allJSONData.value
  }
</script>

<template>
  <div id="app" class="min-h-screen flex flex-col gap-4 px-4 sm:px-6 lg:px-10 py-6 app-shell">
    <section class="panel controls-panel floating-controls">
      <div class="search-wrap">
        <div class="search-field">
          <input
            v-model="searchQuery"
            class="search-input"
            placeholder="输入搜索词，例如：error timeout 503"
            @keyup.enter="handleSearch" />
        </div>
        <button class="primary-button" :disabled="!hasQuery" @click="handleSearch">搜索</button>
        <button class="secondary-button" :disabled="searchQuery.length === 0" @click="handleClear">重置</button>
        <label class="upload-button">
          <input type="file" multiple class="sr-only" @change="handleFileUpload" />
          <span>加载日志文件</span>
        </label>
      </div>
    </section>

    <main class="panel log-panel full-screen-log">
      <div v-if="totalCount === 0" class="empty-state">
        <p class="empty-title">选择 JSON 日志文件开始。</p>
        <p class="empty-subtitle">支持多文件加载，所有数据仅在浏览器本地处理。</p>
      </div>
      <div v-else class="h-full flex flex-col min-h-0">
        <div v-if="isTruncated" class="truncate-note">
          仅显示前 {{ MAX_DISPLAY }} 条结果，请细化搜索查看更多。
        </div>
        <div v-if="filteredCount === 0" class="no-results">未找到匹配项，请尝试更短的关键词或清除筛选。</div>
        <DynamicScroller
          :items="displayedData"
          :min-item-size="52"
          key-field="id"
          class="flex-1 h-full overflow-y-auto log-scroller">
          <template #default="{ item, index, active }">
            <DynamicScrollerItem
              :item="item"
              :size-dependencies="[item.logmsg, searchQuery]"
              :active="active"
              :data-index="index"
              class="log-row">
              <div class="log-meta">[{{ formatTime(item.time) }}]</div>
              <div class="log-text" v-html="highLight(item.logmsg)"></div>
            </DynamicScrollerItem>
          </template>
        </DynamicScroller>
      </div>
    </main>
  </div>
</template>
