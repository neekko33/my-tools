<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import Icon from '@/components/Icon.vue'
  import { formatJson } from '@/lib/json'

  const example = String.raw`{"\u540D\u524D":"\u5c71\u7530\u592a\u90ce","city":"\u6771\u4eac","message":"\u3053\u3093\u306b\u3061\u306f\ud83c\udf38","tags":["\u65e5\u672c\u8a9e","\u4e2d\u6587"],"escaped":"\\u3042\\u308a\\u304c\\u3068\\u3046"}`
  const source = ref('')
  const indent = ref(2)
  const decodeDouble = ref(false)
  const feedback = ref('')
  const input = ref<HTMLTextAreaElement>()

  function errorDetail(error: unknown) {
    const message = error instanceof Error ? error.message : ''
    const location = message.match(/line (\d+)[, ]+column (\d+)/i)
    if (location) return `第 ${location[1]} 行，第 ${location[2]} 列`
    const token = message.match(/Unexpected token '(.)'/i)
    if (token) return `「${token[1]}」出现在了错误的位置`
    if (/unexpected end/i.test(message)) return '内容不完整，请检查引号和括号是否成对。'
    return message
  }

  const result = computed(() => {
    if (!source.value.trim()) return
    try {
      return { ...formatJson(source.value, indent.value, decodeDouble.value), error: '' }
    } catch (error) {
      return { error: errorDetail(error), text: '', hasDoubleEscapes: false }
    }
  })
  const output = computed(() => result.value?.text ?? '')
  // Keep large documents in a single text node.
  const parts = computed(() => {
    if (output.value.length > 50_000) return [output.value]
    return output.value.split(/("(?:[^"\\]|\\.)*":?|[\w.+-]+)/g)
  })
  function tokenClass(part: string) {
    if (part.endsWith(':')) return 'key'
    return part.startsWith('"') ? 'string' : 'literal'
  }

  function characterCount(text: string) {
    let count = 0
    for (const _ of text) count++
    return count.toLocaleString()
  }

  watch(source, () => (decodeDouble.value = false))
  watch(output, () => (feedback.value = ''))
  async function copy() {
    try {
      await navigator.clipboard.writeText(output.value)
      feedback.value = '已复制'
    } catch {
      feedback.value = '请手动复制'
    }
  }

  function clear() {
    source.value = ''
    input.value?.focus()
  }
</script>

<template>
  <main>
    <div class="heading">
      <div>
        <h1>JSON 格式化</h1>
        <p>粘贴 JSON 即可实时格式化，自动将 <code>\u65e5\u672c\u8a9e</code> 还原为「日本語」。</p>
      </div>
      <div class="row modes" role="group" aria-label="输出格式">
        <button
          v-for="size in [2, 4, 0]"
          :key="size"
          :aria-pressed="indent === size"
          @click="indent = size"
        >
          {{ size ? size + ' 空格' : '压缩' }}
        </button>
      </div>
    </div>
    <div class="columns">
      <section class="panel">
        <div class="row toolbar">
          <h2><label for="json-input">原始 JSON</label></h2>
          <button v-if="!source" class="sample" @click="source = example">填入示例</button>
          <button v-else @click="clear"><Icon name="close" />清空</button>
        </div>
        <textarea
          id="json-input"
          ref="input"
          v-model="source"
          :aria-invalid="!!result?.error"
          spellcheck="false"
          autocapitalize="off"
          placeholder="在这里输入或粘贴 JSON…"
        />
        <div class="row meta">
          <span>{{ characterCount(source) }} 字符</span>
          <span v-if="output" class="valid">JSON 有效</span>
          <span v-else-if="result" class="error">JSON 格式有误</span>
        </div>
      </section>
      <section class="panel">
        <div class="row toolbar">
          <h2 id="output-title">{{ indent ? '格式化结果' : '压缩结果' }}</h2>
          <button class="primary" :disabled="!output" aria-live="polite" @click="copy">
            <Icon name="copy" />{{ feedback || '复制' }}
          </button>
        </div>
        <div v-if="output" class="code" tabindex="0" aria-labelledby="output-title">
          <template v-for="(part, i) in parts" :key="i">
            <span v-if="i % 2" :class="tokenClass(part)">{{ part }}</span>
            <template v-else>{{ part }}</template>
          </template>
        </div>
        <div v-else-if="result" class="empty" role="alert">
          <strong>请检查 JSON 格式</strong>
          <p class="error">{{ result.error }}</p>
        </div>
        <div v-else class="empty">
          <span aria-hidden="true">{ }</span>
          <p>格式化结果将显示在这里</p>
        </div>
        <div class="row meta">
          <span>{{ characterCount(output) }} 字符</span>
          <label v-if="result?.hasDoubleEscapes" class="row">
            <input v-model="decodeDouble" type="checkbox" />解码双重转义
          </label>
        </div>
      </section>
    </div>
    <footer><Icon name="lock" />所有数据仅在浏览器本地处理，不会上传至服务器</footer>
  </main>
</template>

<style scoped>
  .heading p {
    margin-top: 10px;
    font-size: 14px;
  }
  .modes {
    background: var(--soft);
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 4px;
    gap: 2px;
  }
  .modes button {
    flex: 1;
    padding: 6px 14px;
    color: var(--muted);
    border-radius: 8px;
    font-size: 14px;
    font-weight: 550;
  }
  .modes button[aria-pressed='true'] {
    background: var(--surface);
    box-shadow: 0 1px 4px #18191b18;
    color: var(--accent);
  }
  .panel {
    display: grid;
    grid-template-rows: auto clamp(320px, 100dvh - 435px, 680px) auto;
    grid-template-columns: minmax(0, 1fr);
    overflow: hidden;
  }
  .toolbar,
  .meta {
    justify-content: space-between;
    padding: 0 20px;
    font-size: 14px;
    color: var(--muted);
  }
  .toolbar {
    min-height: 68px;
    border-bottom: 1px solid var(--line);
  }
  h2 {
    color: var(--ink);
    font-size: 18px;
  }
  .sample,
  .toolbar button:not(.primary):hover,
  .literal {
    color: var(--accent);
  }
  .primary {
    min-height: 36px;
    padding: 6px 14px;
  }
  textarea,
  .code {
    padding: 18px 20px;
    font: 14px/1.75 ui-monospace, monospace;
    color: var(--ink);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    overflow: auto;
    border: 0;
    border-radius: 0;
    resize: none;
    box-shadow: none;
  }
  textarea:focus,
  .code:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
  .key {
    color: #6552bd;
  }
  .dark .key {
    color: #c1b3ff;
  }
  .string,
  .valid {
    color: var(--green);
  }
  .empty {
    align-content: center;
    gap: 8px;
    padding: 18px;
    color: var(--muted);
    font-size: 14px;
    overflow: auto;
  }
  .empty span {
    font: 600 32px ui-monospace, monospace;
    color: var(--muted);
    opacity: 0.45;
  }
  .meta {
    border-top: 1px solid var(--line);
    min-height: 44px;
    font-size: 13px;
  }
  .meta label {
    color: var(--ink);
    cursor: pointer;
    accent-color: var(--accent);
  }
  @media (max-width: 760px) {
    .panel {
      grid-template-rows: auto max(210px, 32dvh) auto;
    }
    .toolbar {
      min-height: 56px;
    }
    textarea {
      font-size: 16px;
    }
  }
</style>
