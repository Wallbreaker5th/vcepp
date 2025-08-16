<template>
  <div class="new-page">
    <div class="clear-button-wrapper">
      <ElButton type="primary" @click="confirmClear" style="margin-bottom: 20px;">
        清空
      </ElButton>
    </div>

    <Checklist :items="items" title="检查单" v-model="checkedItems" />

    <!-- 分割线 -->
    <el-divider />

    <!-- 视频ID输入区域 -->
    <div class="video-info-section">
      <el-row :gutter="20" justify="center">
        <el-col :span="16">
          <el-input v-model="videoId" placeholder="请输入视频ID (支持av号或bv号)" clearable @keyup.enter="fetchVideoInfo" />
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="fetchVideoInfo" :loading="loading" style="width: 100%">
            提交
          </el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 分割线 -->
    <el-divider />

    <!-- 歌曲信息编辑区域 -->
    <div class="song-edit-section">
      <h3>歌曲信息编辑</h3>

      <el-row :gutter="20" class="two-column-layout">
        <!-- 左栏：表单编辑区域 -->
        <el-col :span="16" class="left-column">
          <el-form :model="songData" label-width="120px" class="song-form">
            <!-- 基本信息 -->
            <el-form-item label="歌曲标题">
              <el-input v-model="songData.title" placeholder="请输入歌曲标题" />
            </el-form-item>

            <el-form-item label="图片信息">
              <el-input v-model="songData.imageInfo" placeholder="如：曲绘 by XXX 或 视频封面 (AI绘图)" />
            </el-form-item>

            <el-form-item label="投稿日期">
              <el-input v-model="songData.uploadDate" placeholder="如：2023年8月15日" />
            </el-form-item>

            <!-- UP主信息 -->
            <el-form-item label="UP主">
              <ProducerInput :producer="songData.uploader" @update="updateUploader" />
            </el-form-item>

            <!-- 演唱者 -->
            <el-form-item label="演唱者">
              <div v-for="(singer, index) in songData.vocals" :key="index" class="singer-row">
                <el-row :gutter="10" align="middle">
                  <el-col :span="8">
                    <el-input v-model="singer.name" placeholder="歌手名称" />
                  </el-col>
                  <el-col :span="8">
                    <el-select v-model="singer.engine" placeholder="选择引擎" filterable allow-create default-first-option>
                      <el-option v-for="engine in engines" :key="engine" :label="engine" :value="engine" />
                    </el-select>
                  </el-col>
                  <el-col :span="4">
                    <el-button size="small" type="danger" @click="removeSinger(index)" :icon="Delete">
                      删除
                    </el-button>
                  </el-col>
                </el-row>
              </div>
              <el-button @click="addSinger" type="primary" :icon="Plus">添加演唱者</el-button>
            </el-form-item>

            <!-- 制作人员 -->
            <el-form-item label="制作人员">
              <div v-for="(producers, job) in songData.staff" :key="job" class="staff-section">
                <div class="job-header">
                  <span class="job-name">{{ job }}</span>
                  <el-button size="small" type="danger" @click="removeJob(job)" :icon="Delete">
                    删除职位
                  </el-button>
                </div>
                <div v-for="(producer, index) in producers" :key="index">
                  <ProducerInput :producer="producer" @update="(p) => updateStaff(job, index, p)"
                    @remove="removeStaffMember(job, index)" />
                </div>
                <el-button size="small" @click="addStaffMember(job)" :icon="Plus">
                  添加{{ job }}
                </el-button>
              </div>
              <el-row :gutter="10" class="add-job-row">
                <el-col :span="16">
                  <el-input v-model="newJobName" placeholder="输入新职位名称" />
                </el-col>
                <el-col :span="4">
                  <el-button @click="addJob" type="primary" :icon="Plus">添加职位</el-button>
                </el-col>
              </el-row>
            </el-form-item>

            <!-- 可选信息开关 -->
            <el-form-item label="专辑">
              <el-row :gutter="10" align="middle" style="width: 450px">
                <el-col :span="4">
                  <el-switch v-model="hasAlbum" @change="toggleAlbum" />
                </el-col>
                <el-col :span="16" v-if="hasAlbum">
                  <el-input v-model="songData.album" placeholder="请输入专辑名称" />
                </el-col>
              </el-row>
            </el-form-item>

            <el-form-item label="系列">
              <el-row :gutter="10" align="middle" style="width: 450px">
                <el-col :span="4">
                  <el-switch v-model="hasSeries" @change="toggleSeries" />
                </el-col>
                <el-col :span="16" v-if="hasSeries">
                  <el-input v-model="songData.series" placeholder="请输入系列名称" />
                </el-col>
              </el-row>
            </el-form-item>

            <el-form-item label="是否为翻唱曲">
              <el-row :gutter="10" align="middle" style="width: 450px">
                <el-col :span="4">
                  <el-switch v-model="isCover" @change="toggleOriginal" />
                </el-col>
                <el-col :span="10" v-if="isCover">
                  <el-input v-model="songData.original!.title" placeholder="原曲标题" />
                </el-col>
                <el-col :span="10" v-if="isCover">
                  <el-input v-model="songData.original!.artist" placeholder="原曲作者/歌手" />
                </el-col>
              </el-row>
            </el-form-item>

            <!-- 平台ID -->
            <el-form-item label="Bilibili ID">
              <el-input v-model="songData.platformIds.bilibili" placeholder="BV号或AV号" />
            </el-form-item>

            <el-form-item label="Niconico ID">
              <el-input v-model="songData.platformIds.niconico" placeholder="Niconico ID" />
            </el-form-item>

            <el-form-item label="AcFun ID">
              <el-input v-model="songData.platformIds.acfun" placeholder="AcFun ID" />
            </el-form-item>

            <el-form-item label="YouTube ID">
              <el-input v-model="songData.platformIds.youtube" placeholder="YouTube ID" />
            </el-form-item>

            <el-form-item label="网易云音乐 ID">
              <el-input v-model="songData.platformIds.neteaseMusic" placeholder="网易云音乐 ID" />
            </el-form-item>

            <!-- 歌词 -->
            <el-form-item label="歌词">
              <el-input v-model="songData.lyrics" type="textarea" :rows="8" placeholder="请输入歌词内容" />
              <div class="lyrics-actions">
                <el-button 
                  type="primary" 
                  size="small" 
                  @click="openLyricsEditor"
                  style="margin-top: 8px;"
                >
                  从前缀表示转换
                </el-button>
              </div>
            </el-form-item>

            <ElDivider />

            <!-- 生成代码区域 -->
            <el-form-item>
              <div class="generate-section">
                <el-button 
                  type="primary" 
                  size="large"
                  @click="generateWikiCode"
                  style="margin-bottom: 16px; width: 200px;"
                >
                  生成Wiki代码
                </el-button>
                <div v-if="generatedCode" class="generated-code-container">
                  <div class="code-header">
                    <span class="code-title">生成的Wiki代码</span>
                    <el-button 
                      type="primary" 
                      size="small"
                      @click="copyGeneratedCode"
                    >
                      复制代码
                    </el-button>
                  </div>
                  <el-input 
                    v-model="generatedCode"
                    type="textarea"
                    :rows="20"
                    readonly
                    class="code-textarea"
                    placeholder="生成的代码将在这里显示..."
                  />
                </div>
              </div>
            </el-form-item>
          </el-form>
        </el-col>

        <!-- 右栏：描述和图片预览区域 -->
        <el-col :span="8" class="right-column">
          <div class="right-content">
            <div class="desc-section">
              <h4>视频简介</h4>
              <div class="desc-display" :class="{ 'empty': !songData.desc }">
                {{ songData.desc || '暂无视频简介' }}
              </div>
            </div>

            <!-- 图片预览和下载 -->
            <div class="image-section" v-if="songData.imageUrl">
              <h4>封面</h4>
              <div class="image-preview">
                <img :src="imagePreviewUrl" :alt="songData.title || '封面'" class="preview-image"
                  @error="handleImageError" v-if="imagePreviewUrl" />
                <div v-else class="image-loading">
                  <el-text type="info">加载中...</el-text>
                </div>
                <div class="image-actions">
                  <el-button type="primary" size="small" @click="downloadImage" :disabled="!songData.imageUrl">
                    下载图片
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 无图片时的占位符 -->
            <div class="image-section" v-else>
              <h4>图片预览</h4>
              <div class="image-placeholder">
                <el-text type="info">暂无图片</el-text>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 歌词编辑器对话框 -->
    <LyricsEditor 
      v-model="showLyricsEditor"
      :initial-lyrics="songData.lyrics"
      @save="handleLyricsSave"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import Checklist from './Checklist.vue'
import ProducerInput from './ProducerInput.vue'
import LyricsEditor from './LyricsEditor.vue'
import { getInfo } from './getInfo'
import { engines } from './constants'
import type { SongData, Producer } from './types'
import { ElButton, ElDivider, ElMessageBox } from 'element-plus'
import generateCode from './generateCode'

const items = ref([
  { id: 1, label: '确认歌手引擎、Staff列表、封面信息、原曲信息等数据提取正确' },
  { id: 2, label: '生成源代码，并通过预览条目，检查是否有漏加内链、错加内链等情况，更新并重新生成源代码' },
  { id: 3, label: '移除源代码中多余的部分' },
  { id: 4, label: '将歌词分配图例部分、原曲链接、系列曲、周刊成就模板等内容补充完整' },
  { id: 5, label: '补充配色、一句话简介、作者的话等信息' },
  { id: 6, label: '上传封面图，预览、检查并创建条目' },
  { id: 7, label: '更新歌手模板、P主模板等大家族模板' },
  { id: 8, label: '更新P主页面' },
  { id: 9, label: '更新系列曲模板' },
  { id: 10, label: '更新成就页面' }
])

const checkedItems = ref<(string | number)[]>([])

// 视频相关变量
const videoId = ref('')
const loading = ref(false)

// 图片预览相关
const imagePreviewUrl = ref('')

// 歌曲数据
const songData = ref<SongData>({
  title: '',
  desc: '',
  vocals: [],
  uploader: { name: '' },
  staff: {},
  imageInfo: '',
  imageUrl: '',
  uploadDate: '',
  platformIds: {
    bilibili: ''
  },
  lyrics: '',
  plays: 0
})

// 可选字段的开关状态
const hasAlbum = computed({
  get: () => songData.value.album !== undefined,
  set: (value: boolean) => {
    if (!value) {
      delete songData.value.album
    } else {
      songData.value.album = ''
    }
  }
})

const hasSeries = computed({
  get: () => songData.value.series !== undefined,
  set: (value: boolean) => {
    if (!value) {
      delete songData.value.series
    } else {
      songData.value.series = ''
    }
  }
})

const isCover = computed({
  get: () => songData.value.original !== undefined,
  set: (value: boolean) => {
    if (!value) {
      delete songData.value.original
    } else {
      songData.value.original = { title: '', artist: '' }
    }
  }
})

// 新职位名称
const newJobName = ref('')

// 歌词编辑器相关
const showLyricsEditor = ref(false)

// 生成代码相关
const generatedCode = ref('')

// 获取视频信息的函数
const fetchVideoInfo = async () => {
  if (!videoId.value.trim()) {
    return
  }

  loading.value = true
  try {
    const info = await getInfo(videoId.value.trim())
    // 自动填充歌曲信息
    if (info) {
      songData.value = info;
    }
  } catch (error) {
    console.error('获取视频信息失败:', error)
  } finally {
    loading.value = false
  }
}

// UP主相关函数
const updateUploader = (producer: Producer) => {
  songData.value.uploader = producer
}

// 演唱者相关函数
const addSinger = () => {
  songData.value.vocals.push({ name: '', engine: '' })
}

const removeSinger = (index: number) => {
  songData.value.vocals.splice(index, 1)
}

// 制作人员相关函数
const addJob = () => {
  if (newJobName.value.trim()) {
    songData.value.staff[newJobName.value.trim()] = []
    newJobName.value = ''
  }
}

const removeJob = (job: string) => {
  delete songData.value.staff[job]
}

const addStaffMember = (job: string) => {
  if (!songData.value.staff[job]) {
    songData.value.staff[job] = []
  }
  songData.value.staff[job].push({ name: '' })
}

const removeStaffMember = (job: string, index: number) => {
  songData.value.staff[job].splice(index, 1)
  if (songData.value.staff[job].length === 0) {
    delete songData.value.staff[job]
  }
}

const updateStaff = (job: string, index: number, producer: Producer) => {
  songData.value.staff[job][index] = producer
}

// 开关切换函数
const toggleAlbum = (value: boolean) => {
  hasAlbum.value = value
}

const toggleSeries = (value: boolean) => {
  hasSeries.value = value
}

const toggleOriginal = (value: boolean) => {
  isCover.value = value
}

// 自动保存功能
const saveToLocalStorage = () => {
  const dataToSave = {
    songData: songData.value,
    videoId: videoId.value,
    checkedItems: checkedItems.value,
    lastSaved: new Date().toISOString()
  }
  localStorage.setItem('vcepp-newpage-data', JSON.stringify(dataToSave))
}

// 从localStorage加载数据
const loadFromLocalStorage = () => {
  try {
    const saved = localStorage.getItem('vcepp-newpage-data')
    if (saved) {
      const data = JSON.parse(saved)
      if (data.songData) {
        songData.value = data.songData
      }
      if (data.videoId) {
        videoId.value = data.videoId
      }
      if (data.checkedItems) {
        checkedItems.value = data.checkedItems
      }
    }
  } catch (error) {
    console.error('加载本地存储数据失败:', error)
  }
}

// 清除所有输入
const clearAllInputs = () => {
  videoId.value = ''
  songData.value = {
    title: '',
    desc: '',
    vocals: [],
    uploader: { name: '' },
    staff: {},
    imageInfo: '',
    imageUrl: '',
    uploadDate: '',
    platformIds: {
      bilibili: ''
    },
    lyrics: '',
    plays: 0
  }
  checkedItems.value = []
}

// 点击清空前的确认弹窗
const confirmClear = async () => {
  try {
    await ElMessageBox.confirm(
      '确认要清空所有记录吗？',
      '确认清空',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    clearAllInputs()
    saveToLocalStorage()
  } catch (err) {
    // 用户取消，不做任何操作
  }
}

// 处理图片加载错误
const handleImageError = () => {
  console.error('图片加载失败:', songData.value.imageUrl)
  // 可以在这里设置默认图片或者显示错误提示
}

// 通过 fetch 获取图片并创建预览 URL
const loadImagePreview = async (imageUrl: string) => {
  if (!imageUrl) {
    imagePreviewUrl.value = ''
    return
  }

  try {
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
      referrer: "",
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const blob = await response.blob()
    
    // 清理之前的 URL
    if (imagePreviewUrl.value) {
      window.URL.revokeObjectURL(imagePreviewUrl.value)
    }
    
    // 创建新的 blob URL
    imagePreviewUrl.value = window.URL.createObjectURL(blob)
  } catch (error) {
    console.error('加载图片预览失败:', error)
    imagePreviewUrl.value = ''
  }
}

// 下载图片
const downloadImage = async () => {
  if (!songData.value.imageUrl || !songData.value.title) {
    return
  }

  try {
    // 获取图片
    const response = await fetch(songData.value.imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
      referrer: "",
    })
    const blob = await response.blob()

    // 从URL中获取文件扩展名
    const url = new URL(songData.value.imageUrl)
    const pathname = url.pathname
    const extension = pathname.split('.').pop()?.toLowerCase() || 'jpg'

    // 创建下载链接
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = `${songData.value.title}.${extension}`

    // 触发下载
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 清理URL对象
    window.URL.revokeObjectURL(downloadUrl)
  } catch (error) {
    console.error('下载图片失败:', error)
    // 这里可以显示错误提示
  }
}

// 歌词编辑器相关函数
const openLyricsEditor = () => {
  showLyricsEditor.value = true
}

const handleLyricsSave = (processedLyrics: string) => {
  songData.value.lyrics = processedLyrics
}

// 生成代码函数
const generateWikiCode = () => {
  generatedCode.value = generateCode(songData.value)
}

// 复制生成的代码到剪贴板
const copyGeneratedCode = async () => {
  if (!generatedCode.value) {
    return
  }
  
  try {
    await navigator.clipboard.writeText(generatedCode.value)
    // 这里可以添加成功提示
  } catch (error) {
    console.error('复制失败:', error)
    // 这里可以添加失败提示
  }
}

// 监听数据变化，自动保存
watch(songData, saveToLocalStorage, { deep: true })
watch(videoId, saveToLocalStorage)
watch(checkedItems, saveToLocalStorage, { deep: true })

// 监听图片 URL 变化，更新预览
watch(() => songData.value.imageUrl, (newUrl) => {
  loadImagePreview(newUrl)
}, { immediate: true })

// 组件挂载时加载本地存储的数据
onMounted(() => {
  loadFromLocalStorage()
})

// 组件卸载时清理 blob URL
onUnmounted(() => {
  if (imagePreviewUrl.value) {
    window.URL.revokeObjectURL(imagePreviewUrl.value)
  }
})
</script>

<style scoped>
.new-page {
  padding: 20px;
}

.clear-button-wrapper {
  display: flex;
  justify-content: center;
  margin-bottom: 12px;
}

.video-info-section {
  margin-top: 20px;
}

.song-edit-section {
  margin-top: 20px;
}

.two-column-layout {
  align-items: flex-start;
}

.left-column {
  padding-right: 20px;
}

.right-column {
  padding-left: 20px;
  border-left: 1px solid #e0e0e0;
  position: sticky;
  top: 20px;
}

.right-content {
  display: block;
}

.desc-section {
  margin-bottom: 24px;
}

.desc-section h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-weight: 600;
}

.desc-textarea {
  width: 100%;
}

.desc-display {
  width: 100%;
  height: 200px;
  /* 固定高度 */
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #f5f7fa;
  color: #606266;
  font-size: 14px;
  line-height: 1.5;
  overflow-y: auto;
  /* 允许垂直滚动 */
  white-space: pre-wrap;
  /* 保持换行和空格 */
  word-wrap: break-word;
  /* 长单词换行 */
  user-select: text;
  /* 允许选择文本 */
  cursor: text;
  /* 文本光标 */
}

.desc-display.empty {
  color: #c0c4cc;
  font-style: italic;
}

.image-section {
  margin-bottom: 24px;
}

.image-section h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-weight: 600;
}

.image-preview {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background-color: #fafafa;
}

.preview-image {
  width: 100%;
  height: auto;
  max-height: 300px;
  object-fit: contain;
  display: block;
}

.image-actions {
  padding: 12px;
  text-align: center;
  border-top: 1px solid #e0e0e0;
  background-color: #fff;
}

.image-loading {
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
  color: #999;
}

.image-placeholder {
  border: 2px dashed #d0d0d0;
  border-radius: 8px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa;
  color: #999;
}

.song-form {
  max-width: none;
}

.singer-row {
  margin-bottom: 8px;
}

.staff-section {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 12px;
  background-color: #fafafa;
  width: 470px;
}

.job-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e0e0e0;
}

.job-name {
  font-weight: bold;
  color: #333;
}

.add-job-row {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e0e0e0;
}

:deep(.el-form-item__label) {
  font-weight: 600;
}

:deep(.el-switch__text) {
  font-size: 12px;
}

.lyrics-actions {
  margin-top: 8px;
  display: flex;
  justify-content: flex-start;
}

.generate-section {
  width: 100%;
}

.generated-code-container {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #fafafa;
  overflow: hidden;
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #f0f2f5;
  border-bottom: 1px solid #e0e0e0;
}

.code-title {
  font-weight: 600;
  color: #333;
}

.code-textarea {
  border: none;
  background-color: transparent;
}

:deep(.code-textarea .el-textarea__inner) {
  border: none;
  background-color: #fff;
  font-family: 'Consolas', 'Monaco', 'Lucida Console', monospace;
  font-size: 13px;
  line-height: 1.5;
  resize: vertical;
}
</style>
