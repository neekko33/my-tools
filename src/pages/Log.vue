<script setup lang="ts">
  import { computed, ref, shallowRef } from 'vue'
  import { DynamicScroller, DynamicScrollerItem } from 'vue-virtual-scroller'
  import { readJsonByLine, formatTime } from '@/lib/utils'
  import type { LogEntry } from '@/types'
  import Icon from '@/components/Icon.vue'

  const MAX_DISPLAY = 2000
  const input = ref<HTMLInputElement>()
  const logs = shallowRef<LogEntry[]>([])
  const loading = ref(false)
  const dragging = ref(false)
  const error = ref('')
  const query = ref('')
  const terms = computed(() => query.value.toLowerCase().split(/\s+/).filter(Boolean))
  const filtered = computed(() => {
    if (!terms.value.length) return logs.value
    return logs.value.filter(entry => {
      const message = entry.logmsg.toLowerCase()
      return terms.value.every(term => message.includes(term))
    })
  })
  const displayed = computed(() => filtered.value.slice(0, MAX_DISPLAY))
  const pattern = computed(() => {
    const escaped = terms.value.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    return escaped.length ? new RegExp('(' + escaped.join('|') + ')', 'gi') : null
  })
  function parts(message: string) {
    return pattern.value ? message.split(pattern.value) : [message]
  }
  async function load(files?: FileList | null) {
    dragging.value = false
    if (!files?.length || loading.value) return
    loading.value = true
    error.value = ''
    try {
      const entries = (await Promise.all(Array.from(files, readJsonByLine))).flat()
      if (entries.length) {
        query.value = ''
        logs.value = entries
      } else {
        error.value = '未找到有效日志，请检查文件是否每行包含一个带 logmsg 字符串的 JSON 对象。'
      }
    } catch {
      error.value = '无法读取文件，请重新选择。'
    } finally {
      loading.value = false
      if (input.value) input.value.value = ''
    }
  }
</script>
<template>
  <main>
    <div class="heading">
      <h1>Heroku 日志阅读器</h1>
      <input ref="input" type="file" multiple hidden @change="load(input?.files)" />
      <button v-if="logs.length" class="primary" :disabled="loading" @click="input?.click()">
        <Icon name="upload" />{{ loading ? '读取中…' : '更换文件' }}
      </button>
    </div>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <section
      v-if="!logs.length"
      class="panel empty"
      :class="{ dragging }"
      @dragover.prevent="dragging = true"
      @dragleave.self="dragging = false"
      @drop.prevent="load($event.dataTransfer?.files)"
    >
      <img src="/log.svg" width="240" alt="" />
      <h2>拖放日志文件到这里</h2>
      <p>可一次选择多个文件，每行一个 JSON 对象，包含 logmsg 字段。</p>
      <button class="primary" :disabled="loading" @click="input?.click()">
        <Icon name="upload" />{{ loading ? '读取中…' : '选择日志文件' }}
      </button>
    </section>
    <section v-else class="panel results">
      <div class="search">
        <Icon name="search" />
        <input
          v-model="query"
          aria-label="搜索日志"
          placeholder="搜索日志，多个关键词用空格分隔"
          @keydown.esc="query = ''"
        />
        <button v-if="query" aria-label="清空搜索" @click="query = ''"><Icon name="close" /></button>
      </div>
      <p aria-live="polite">
        匹配 {{ filtered.length }} / {{ logs.length }} 条 · 东京时间
        <span v-if="filtered.length > MAX_DISPLAY"> · 仅显示前 {{ MAX_DISPLAY }} 条</span>
      </p>
      <div v-if="!filtered.length" class="empty">
        <p>没有同时匹配所有关键词的日志</p>
        <button class="secondary" @click="query = ''">清空搜索</button>
      </div>
      <DynamicScroller v-else :items="displayed" :min-item-size="48" key-field="id" class="scroller">
        <template #default="{ item, index, active }">
          <DynamicScrollerItem
            :item="item"
            :size-dependencies="[item.logmsg, query]"
            :active="active"
            :data-index="index"
            class="entry"
          >
            <time>{{ formatTime(item.time) }}</time>
            <div>
              <span v-for="(part, i) in parts(item.logmsg)" :key="i" :class="{ highlight: i % 2 }">{{
                part
              }}</span>
            </div>
          </DynamicScrollerItem>
        </template>
      </DynamicScroller>
    </section>
  </main>
</template>
<style scoped>
  main {
    width: min(1200px, 90%);
  }
  .error {
    margin-bottom: 16px;
  }
  .panel.empty {
    border: 2px dashed var(--line);
    gap: 12px;
  }
  .empty button {
    margin-top: 12px;
  }
  .panel.dragging {
    border-color: var(--accent);
    background: var(--soft);
  }
  .results {
    overflow: hidden;
  }
  .search {
    width: auto;
    margin: 18px 18px 10px;
  }
  .results > p {
    padding: 0 18px 14px;
    font-size: 14px;
  }
  .scroller {
    height: max(320px, calc(100dvh - 345px));
    overflow: auto;
  }
  .entry {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 20px;
    font:
      14px/1.7 ui-monospace,
      monospace;
    border-top: 1px solid var(--line);
    padding: 12px 18px;
  }
  .entry:hover {
    background: var(--soft);
  }
  .entry div {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  time {
    color: var(--green);
  }
  .highlight {
    background: #ffda87;
    color: #452507;
  }
  @media (max-width: 760px) {
    .entry {
      grid-template-columns: 1fr;
      gap: 4px;
    }
    .search {
      font-size: 14px;
    }
  }
</style>
