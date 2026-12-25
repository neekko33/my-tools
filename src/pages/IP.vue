<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { getIpList, ipCheck, parseIps } from '@/lib/utils'
  import IPInput from '@/components/IPInput.vue'

  const original = ref('')
  const additions = ref('')
  const removals = ref('')
  const source = ref('')
  const extracted = computed(() => parseIps(source.value))
  const changes = computed(() => {
    const entries = getIpList(original.value)
    const add = getIpList(additions.value)
    const remove = new Set(getIpList(removals.value))
    if (!ipCheck(entries) || !ipCheck(add) || !ipCheck([...remove])) return null
    const added = add.filter(ip => !remove.has(ip))
    const removed = entries.filter(ip => remove.has(ip))
    const result = [...entries.filter(ip => !remove.has(ip)), ...added].join(',')
    return { added, removed, result }
  })
</script>
<template>
  <main>
    <div class="heading">
      <div>
        <h1>IP 白名单编辑器</h1>
        <p>输入 IPv4 地址，用逗号、空格或换行分隔。相同地址同时添加和移除时，优先移除。</p>
      </div>
    </div>
    <div class="columns">
      <section class="panel">
        <h2>编辑白名单</h2>
        <IPInput v-model="original" label="原始列表" placeholder="例如 192.168.1.1, 192.168.1.2" />
        <IPInput v-model="additions" label="添加地址" placeholder="输入需要添加的 IP" />
        <IPInput v-model="removals" label="移除地址" placeholder="输入需要移除的 IP" />
      </section>
      <section class="panel">
        <h2>实时预览</h2>
        <IPInput
          readonly
          :model-value="changes?.result ?? ''"
          label="编辑结果"
          :placeholder="
            !changes
              ? '请先修正输入的地址'
              : changes.removed.length
                ? '已移除全部地址'
                : '编辑后的白名单将显示在这里'
          "
        />
        <details v-if="changes && (additions || removals)" open>
          <summary>变更明细 · 新增 {{ changes.added.length }} 条，移除 {{ changes.removed.length }} 条</summary>
          <p v-if="changes.added.length" class="added">＋ {{ changes.added.join('，') }}</p>
          <p v-if="changes.removed.length" class="error">－ {{ changes.removed.join('，') }}</p>
        </details>
      </section>
    </div>
    <section class="panel extract">
      <h2>提取并格式化 IP</h2>
      <div class="columns">
        <IPInput free-text v-model="source" label="原始文本" placeholder="粘贴包含 IP 地址的任意文本" />
        <IPInput
          readonly
          :model-value="extracted"
          label="提取结果"
          :placeholder="source ? '未找到有效 IPv4 地址' : '多个地址会用逗号分隔'"
        />
      </div>
    </section>
  </main>
</template>
<style scoped>
  section {
    padding: clamp(18px, 3vw, 28px);
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .heading p {
    margin-top: 10px;
    font-size: 14px;
  }
  .extract {
    margin-top: 24px;
  }
  summary {
    cursor: pointer;
    font-size: 14px;
  }
  details p {
    margin-top: 10px;
    overflow-wrap: anywhere;
  }
  .added {
    color: var(--green);
  }
</style>
