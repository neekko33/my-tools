<script setup lang="ts">
  const model = defineModel({
    type: String,
    required: true,
  })

  defineProps<{
    label: string
    readonly?: boolean
  }>()
</script>
<template>
  <div>
    <div class="flex justify-between">
      <label class="block mb-2">{{ label }}</label>
      <div v-if="model.length">共 {{ model.split(',').length }} 条</div>
    </div>
    <textarea v-model="model" :readonly="readonly" class="border p-2 w-full" rows="4" />
  </div>
</template>
