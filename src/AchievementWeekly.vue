<template>
  <div class="new-achievement-weekly">
    <Checklist 
      :items="items" 
      title="检查单" 
      v-model="checkedItems"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Checklist from './Checklist.vue';

const items = ref([
  { id: 1, label: '更新歌曲页面' },
  { id: 2, label: '更新成就大家族模板' },
])

const checkedItems = ref<(string | number)[]>([])

</script>

<style scoped>
.new-achievement-weekly {
  padding: 20px;
}
</style>
