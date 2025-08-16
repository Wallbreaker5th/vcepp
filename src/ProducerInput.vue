<template>
  <el-row :gutter="10" align="middle" class="producer-row">
    <el-col :span="9">
      <el-input
        v-model="localProducer.name"
        placeholder="P主名称"
        @input="updateProducer"
      />
    </el-col>
    <el-col :span="4">
      <el-switch
        v-model="hasLink"
        @change="onLinkToggle"
        inline-prompt
        active-text="内链"
        inactive-text="无链"
      />
    </el-col>
    <el-col :span="9" v-if="hasLink">
      <el-input
        v-model="localProducer.link"
        placeholder="内链地址"
        @input="updateProducer"
      />
    </el-col>
    <el-col :span="1">
      <el-button 
        size="small" 
        type="danger" 
        @click="$emit('remove')"
        :icon="Delete"
      > </el-button>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Delete } from '@element-plus/icons-vue'
import type { Producer } from './types'

interface Props {
  producer: Producer
}

interface Emits {
  (e: 'update', producer: Producer): void
  (e: 'remove'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const localProducer = ref<Producer>({ ...props.producer })
const hasLink = computed({
  get: () => localProducer.value.link !== undefined,
  set: (value: boolean) => {
    if (!value) {
      localProducer.value.link = undefined
    } else {
      localProducer.value.link = ''
    }
    updateProducer()
  }
})

const updateProducer = () => {
  emit('update', { ...localProducer.value })
}

const onLinkToggle = (value: boolean) => {
  hasLink.value = value
}

// 监听外部变化
watch(() => props.producer, (newProducer) => {
  localProducer.value = { ...newProducer }
}, { deep: true })
</script>

<style scoped>
.producer-row {
  margin-bottom: 8px;
  width: 420px;
}
</style>
