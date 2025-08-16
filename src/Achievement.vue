<template>
  <div class="new-achievement">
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
  { id: 1, label: '更新歌曲页面的题头、简介（和百万播放用时统计）' },
  { id: 2, label: '更新成就页面' },
  { id: 3, label: '更新歌手大家族模板' },
  { id: 4, label: '更新P主页面' },
])

const checkedItems = ref<(string | number)[]>([])

</script>

<style scoped>
.new-achievement {
  padding: 20px;
}
</style>
