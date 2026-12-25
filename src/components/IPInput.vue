<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { getIpList, ipCheck } from '@/lib/utils'
  import Icon from './Icon.vue'

  const props = defineProps<{ label: string; placeholder: string; readonly?: boolean; freeText?: boolean }>()
  const model = defineModel<string>({ required: true })
  const list = computed(() => getIpList(model.value))
  const invalid = computed(() => !props.freeText && list.value.find(ip => !ipCheck([ip])))
  const feedback = ref('')
  watch(model, () => (feedback.value = ''))
  async function copy() {
    try {
      await navigator.clipboard.writeText(model.value)
      feedback.value = '已复制'
    } catch {
      feedback.value = '请手动复制'
    }
  }
</script>
<template>
  <div>
    <div class="row">
      <strong>{{ label }}</strong>
      <span v-if="!freeText">{{ list.length }} 条</span>
      <button v-if="readonly" :disabled="!model" @click="copy" aria-live="polite">
        <Icon name="copy" />{{ feedback || '复制' }}
      </button>
    </div>
    <textarea
      v-model="model"
      :aria-label="label"
      :placeholder="placeholder"
      :readonly="readonly"
      :aria-invalid="!!invalid"
      :rows="readonly ? 4 : 3"
      spellcheck="false"
    />
    <p v-if="invalid" class="error">请检查 IPv4 地址「{{ invalid }}」</p>
  </div>
</template>
<style scoped>
  .row {
    margin-bottom: 8px;
  }
  span {
    font-size: 13px;
    color: var(--muted);
  }
  button {
    margin-left: auto;
    color: var(--green);
    font-size: 14px;
  }
  textarea {
    display: block;
    width: 100%;
    padding: 10px 12px;
    font:
      14px/1.65 ui-monospace,
      monospace;
    color: var(--ink);
    resize: vertical;
  }
  textarea:read-only {
    background: var(--soft);
  }
  textarea[aria-invalid='true'] {
    border-color: var(--red);
  }
</style>
