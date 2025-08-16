<template>
  <el-dialog
    v-model="visible"
    title="歌词前缀表示转换"
    width="70%"
    :before-close="handleClose"
    destroy-on-close
    class="lyrics-editor-dialog"
  >
    <div class="lyrics-editor-content">
      <!-- 歌词输入区域 -->
      <div class="lyrics-input-section">
        <h4>歌词内容</h4>
        <el-input
          v-model="lyricsContent"
          type="textarea"
          :rows="10"
          placeholder="请输入包含前缀表示的歌词内容..."
          class="lyrics-textarea"
        />
      </div>

      <!-- 分配显示方式选择 -->
      <div class="description-type-section">
        <h4>分配显示方式</h4>
        <el-radio-group v-model="descriptionType" class="description-radio-group">
          <el-radio value="charablock">CharaBlock</el-radio>
          <el-radio value="text">文字说明</el-radio>
          <el-radio value="none">无说明</el-radio>
        </el-radio-group>
      </div>

      <!-- 分割线 -->
      <el-divider />

      <!-- 前缀映射表单 -->
      <div class="mapping-section">
        <div class="mapping-header">
          <h4>颜色映射</h4>
          <el-button type="primary" size="small" @click="addMapping" :icon="Plus">
            添加映射
          </el-button>
        </div>
        
        <div class="mapping-list">
          <div 
            v-for="(mapping, index) in colorMappings" 
            :key="index" 
            class="mapping-item"
          >
            <el-row :gutter="12" align="middle">
              <el-col :span="8">
                <el-input
                  v-model="mapping.prefix"
                  placeholder="【】内的演唱者，如“洛”"
                  clearable
                />
              </el-col>
              <el-col :span="8">
                <el-color-picker
                  v-model="mapping.color"
                  show-alpha
                  :predefine="predefineColors"
                />
              </el-col>
              <el-col :span="4">
                <el-button
                  type="danger"
                  size="small"
                  @click="removeMapping(index)"
                  :icon="Delete"
                >
                  删除
                </el-button>
              </el-col>
              <el-col :span="4">
                <div class="color-preview" :style="{ color: mapping.color }">
                  歌词
                </div>
              </el-col>
            </el-row>
          </div>

          未知演唱者将不带颜色（黑色）。
        </div>
      </div>
    </div>

    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSave">保存并关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'

// Props
interface Props {
  modelValue: boolean
  initialLyrics?: string
}

const props = withDefaults(defineProps<Props>(), {
  initialLyrics: ''
})

// Emits
interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'save', processedLyrics: string): void
}

const emit = defineEmits<Emits>()

// 响应式数据
const visible = ref(false)
const lyricsContent = ref('')
const descriptionType = ref('charablock')

// 颜色映射接口
interface ColorMapping {
  prefix: string
  color: string
}

const colorMappings = ref<ColorMapping[]>([
  { prefix: '洛', color: '#66CCFF' },
  { prefix: '言', color: '#0080FF' },
  { prefix: '绫', color: '#EE0000' },
  { prefix: '牙', color: '#006666' },
  { prefix: '墨', color: '#FFC315' },
  { prefix: '柯', color: '#0080FF' },
  { prefix: '心', color: '#EE82EE' },
  { prefix: '尘', color: '#9999FF' },
])

// 预定义颜色
const predefineColors = [
  '#66CCFF',
  '#009EA0',
  '#EE0000',
  '#006666',
  '#FFC315',
  '#0080FF',
  '#EE82EE',
  '#9999FF',
]

// 监听 modelValue 变化
watch(() => props.modelValue, (newVal) => {
  visible.value = newVal
  if (newVal) {
    // 对话框打开时，初始化歌词内容
    lyricsContent.value = props.initialLyrics
  }
})

// 监听 visible 变化
watch(visible, (newVal) => {
  if (!newVal) {
    emit('update:modelValue', false)
  }
})

// 添加映射
const addMapping = () => {
  colorMappings.value.push({ prefix: '', color: '#409EFF' })
}

// 删除映射
const removeMapping = (index: number) => {
  colorMappings.value.splice(index, 1)
}

// 处理关闭
const handleClose = () => {
  visible.value = false
}

// 处理取消
const handleCancel = () => {
  visible.value = false
}

// 处理保存
const handleSave = () => {
  // Process and format lyrics content
  const content = lyricsContent.value.trim();
  // Split by prefix tags
  const parts = content.split(/(【[^】]+】)/);
  const segments: { singer: string; lyrics: string }[] = [];
  let currentSinger = '';
  parts.forEach(part => {
    if (/^【[^】]+】$/.test(part)) {
      currentSinger = part.slice(1, -1);
    } else if (part) {
      segments.push({ singer: currentSinger, lyrics: part });
    }
  });
  // Handle leading/trailing whitespace
  const processedSegments: { singer: string; lyrics: string }[] = [];
  segments.forEach(({ singer, lyrics }) => {
    let text = lyrics;
    const leadMatch = text.match(/^(\s+)/);
    if (leadMatch) {
      processedSegments.push({ singer: '', lyrics: leadMatch[1] });
      text = text.slice(leadMatch[1].length);
    }
    const trailMatch = text.match(/(\s+)$/);
    let middle = text;
    if (trailMatch) {
      middle = text.slice(0, -trailMatch[1].length);
    }
    if (middle) {
      processedSegments.push({ singer, lyrics: middle });
    }
    if (trailMatch) {
      processedSegments.push({ singer: '', lyrics: trailMatch[1] });
    }
  });
  // Merge adjacent segments
  const mergedSegments: { singer: string; lyrics: string }[] = [];
  processedSegments.forEach(seg => {
    const last = mergedSegments[mergedSegments.length - 1];
    if (last && last.singer === seg.singer) {
      last.lyrics += seg.lyrics;
    } else {
      mergedSegments.push({ ...seg });
    }
  });
  // Determine actual singers
  const actualSingers = Array.from(
    new Set(mergedSegments.filter(s => s.singer).map(s => s.singer))
  );
  // Build second part
  const secondPart = `<poem>\n\n${mergedSegments
    .map(s => {
      const mapping = colorMappings.value.find(m => m.prefix === s.singer);
      if (s.singer && mapping) {
        return `{{color|${mapping.color}|${s.lyrics}}}`;
      }
      return s.lyrics;
    })
    .join('')}<\/poem>`;
  // Build first part
  let firstPart = '';
  if (descriptionType.value === 'text') {
    const partsText = actualSingers.map(s => {
      const mapping = colorMappings.value.find(m => m.prefix === s);
      const color = mapping ? mapping.color : '';
      return `{{color|${color}|□色字}}为${s}演唱`;
    });
    if (partsText.length) {
      firstPart = `*${partsText.join('，')}。`;
    }
  } else if (descriptionType.value === 'charablock') {
    const partsBlock = actualSingers.map(s => {
      const mapping = colorMappings.value.find(m => m.prefix === s);
      const color = mapping ? mapping.color : '';
      return `${color}，${s}`;
    });
    if (partsBlock.length) {
      firstPart = `{{CharaBlock|${partsBlock.join('|')}}}`;
    }
  }
  const result = firstPart ? `${firstPart}\n${secondPart}` : secondPart;
  emit('save', result);
  visible.value = false;
}
</script>

<style scoped>
.lyrics-editor-dialog {
  margin-top: 50px;
  --el-dialog-padding-primary: 20px;
}

.lyrics-editor-content {
  max-height: 60vh;
  overflow-y: auto;
}

.lyrics-input-section {
  margin-bottom: 20px;
}

.lyrics-input-section h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-weight: 600;
}

.lyrics-textarea {
  width: 100%;
}

.description-type-section {
  margin-bottom: 20px;
}

.description-type-section h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-weight: 600;
}

.description-radio-group {
  display: flex;
  gap: 20px;
}

.mapping-section {
  margin-top: 20px;
}

.mapping-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.mapping-header h4 {
  margin: 0;
  color: #333;
  font-weight: 600;
}

.mapping-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.mapping-item {
  padding: 5px 10px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background-color: #fafafa;
}

.color-preview {
  height: 32px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #FDFDFD;
  font-size: 14px;
  border: 1px solid #ddd;
  min-width: 60px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-dialog__footer) {
  padding: 15px 20px 20px;
  border-top: 1px solid #e4e7ed;
}

:deep(.el-color-picker) {
  width: 100%;
}

:deep(.el-color-picker__trigger) {
  width: 100%;
  height: 32px;
}
</style>
