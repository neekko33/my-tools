<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { getIpList, ipCheck, parseIps } from '@/lib/utils'
  import IPInput from '@/components/IPInput.vue'

  const ipInput = ref('')
  const addedIPs = ref('')
  const removedIPs = ref('')
  const ipToParse = ref('')

  const result = ref('')
  const diffResult = ref('')
  const showDiffModal = ref(false)

  const parseResult = computed(() => parseIps(ipToParse.value))

  function getDiffResult() {
    let diffHtml = ipInput.value
    // 增加的IP用绿色标记，并追加到字符串末尾
    if (addedIPs.value.trim()) {
      const addedList = getIpList(addedIPs.value)
      addedList.forEach(ip => {
        diffHtml += `<span class="text-green-500 font-bold">${ip}</span>`
      })
    }

    // 移除的IP用红色标记
    if (removedIPs.value.trim()) {
      const removedList = getIpList(removedIPs.value)
      removedList.forEach(ip => {
        diffHtml = diffHtml.replace(new RegExp(`\\b${ip}\\b`, 'g'), `<span class="text-red-500 font-bold">${ip}</span>`)
      })
    }
    return diffHtml
  }

  watch(showDiffModal, newVal => {
    if (newVal) {
      diffResult.value = getDiffResult()
    } else {
      diffResult.value = ''
    }
  })

  watch([ipInput, addedIPs, removedIPs], () => {
    const inputIPs = getIpList(ipInput.value)
    const addIPs = getIpList(addedIPs.value)
    const removeIPs = getIpList(removedIPs.value)

    if (!ipCheck(inputIPs) || !ipCheck(addIPs) || !ipCheck(removeIPs)) {
      result.value = ''
      alert('请输入有效的 IP 地址，多个地址请用逗号分隔')
      return
    }

    const finalIPs = [...inputIPs, ...addIPs].filter(ip => !removeIPs.includes(ip))
    result.value = finalIPs.join(',')
  })
</script>
<template>
  <div class="w-full overflow-auto pt-[5vh]">
    <div class="max-w-5xl mx-auto h-screen">
      <h1 class="text-2xl text-center text-sky-600 font-bold mb-6">IP Whitelist Editor</h1>
      <div class="flex gap-5">
        <div class="space-y-4 flex-1">
          <IPInput v-model="ipInput" label="输入 IP 地址（逗号分隔）" />
          <IPInput v-model="addedIPs" label="添加的 IP 地址（逗号分隔）" />
          <IPInput v-model="removedIPs" label="移除的 IP 地址（逗号分隔）" />
          <IPInput v-model="result" :readonly="true" label="结果" />
          <button
            v-if="result.length && (addedIPs.length || removedIPs.length)"
            class="px-4 py-2 bg-sky-500 text-white rounded hover:bg-sky-600 transition-colors duration-300"
            @click="showDiffModal = true">
            查看结果DIFF
          </button>
        </div>
        <div class="w-1/3">
          <IPInput v-model="ipToParse" label="格式化IP（支持非标准格式）" />
          <IPInput v-model="parseResult" label="解析结果" :readonly="true" />
        </div>
      </div>
    </div>
    <Transition appear>
      <div
        class="w-full h-full bg-black z-10 opacity-50 fixed left-0 top-0"
        @click="showDiffModal = false"
        v-if="showDiffModal"></div>
    </Transition>
    <Transition appear>
      <div
        class="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[60vh] w-[50vw] bg-white rounded-lg z-20"
        v-if="showDiffModal">
        <div class="w-full h-full p-6">
          <div>
            <h1 class="font-bold text-2xl mb-2">DIFF</h1>
          </div>
          <div class="h-[90%] overflow-auto break-all" v-html="diffResult"></div>
        </div>
      </div>
    </Transition>
  </div>
</template>
<style scoped>
  .v-enter-active,
  .v-leave-active {
    transition: opacity 0.2s ease;
  }

  .v-enter-from,
  .v-leave-to {
    opacity: 0;
  }
</style>
