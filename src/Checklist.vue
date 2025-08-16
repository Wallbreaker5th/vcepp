<template>
  <div class="checklist">
    <h3 v-if="title" class="checklist-title">{{ title }}</h3>
    <div class="checklist-items">
      <el-checkbox
        v-for="item in items"
        :key="item.id"
        :model-value="isChecked(item.id)"
        :indeterminate="item.ignore"
        :disabled="item.ignore"
        @change="(checked: boolean) => handleChange(item.id, checked)"
        class="checklist-item"
      >
        {{ item.label }}
      </el-checkbox>
    </div>
  </div>
</template>

<script setup lang="ts">
interface ChecklistItem {
  id: string | number
  label: string
  ignore?: boolean
}

interface Props {
  items: ChecklistItem[]
  title?: string
  modelValue?: (string | number)[]
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => []
})

const emit = defineEmits<{
  'update:modelValue': [value: (string | number)[]]
}>()

const isChecked = (id: string | number): boolean => {
  return props.modelValue.includes(id)
}

const handleChange = (id: string | number, checked: boolean) => {
  const newValue = [...props.modelValue]
  if (checked) {
    if (!newValue.includes(id)) {
      newValue.push(id)
    }
  } else {
    const index = newValue.indexOf(id)
    if (index > -1) {
      newValue.splice(index, 1)
    }
  }
  emit('update:modelValue', newValue)
}
</script>

<style scoped>
.checklist {
  padding: 16px;
}

.checklist-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.checklist-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.checklist-item {
  margin-right: 0;
}
</style>
