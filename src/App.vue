<script setup lang="ts">
  import { ref } from 'vue'
  import { DynamicScroller, DynamicScrollerItem } from 'vue-virtual-scroller'
  import dayjs from 'dayjs'

  type LogEntry = {
    id: string
    event_id: string
    time: string
    logmsg: string
  }

  const searchQuery = ref('')
  const selectedDate = ref('')
  const allJSONData = ref<LogEntry[]>([])

  function readJsonByLine(file: File): Promise<LogEntry[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      const logEntries: LogEntry[] = []

      reader.onload = event => {
        const text = event.target?.result as string
        const lines = text.split('\n')

        let lineIndex = 0
        for (const line of lines) {
          try {
            const trimmed = line.trim()
            if (!trimmed) {
              lineIndex += 1
              continue
            }
            const json = JSON.parse(trimmed)
            logEntries.push({
              id: `${file.name}:${lineIndex}`,
              event_id: json.event_id,
              time: json.time,
              logmsg: json.logmsg,
            })
          } catch (e) {
            // Skip lines that are not valid JSON
          }
          lineIndex += 1
        }
        resolve(logEntries)
      }

      reader.onerror = error => {
        reject(error)
      }

      reader.readAsText(file)
    })
  }

  function handleFileUpload(event: Event) {
    const target = event.target as HTMLInputElement
    const files = target.files

    if (files) {
      const fileReadPromises = Array.from(files).map(file => readJsonByLine(file))
      Promise.all(fileReadPromises)
        .then(results => {
          allJSONData.value = results.flat()
          console.log(allJSONData.value.length)
        })
        .catch(error => {
          console.error('Error reading files:', error)
        })
    }
  }
</script>

<template>
  <div id="app" class="h-screen w-screen bg-gray-100">
    <DynamicScroller
      :items="allJSONData"
      :min-item-size="20"
      key-field="id"
      class="h-[calc(100vh-4rem)] overflow-y-auto pb-16">
      <template #default="{ item, index, active }">
        <DynamicScrollerItem
          :item="item"
          :size-dependencies="[item.logmsg]"
          :active="active"
          :data-index="index"
          class="px-4 py-2 flex gap-1">
          <div class="text-sm">[{{ dayjs(item.time).format('YYYY-MM-DD HH:mm:ss') }}] {{ item.logmsg }}</div>
        </DynamicScrollerItem>
      </template>
    </DynamicScroller>
    <div class="w-screen h-16 bg-gray-50 shadow-2xl fixed bottom-0 flex items-center">
      <input placeholder="Example: error log 1.2.3" class="border rounded-lg p-2 m-2 min-w-1/2" v-model="searchQuery" />
      <button class="p-2 m-2 border rounded-xl">Search</button>
      <button class="p-2 m-2 border rounded-xl">Date Select</button>
      <input type="file" multiple class="p-2 m-2" @change="handleFileUpload" />
    </div>
  </div>
</template>
