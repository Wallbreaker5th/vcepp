<script setup lang="ts">
import { ref, computed, onMounted, provide } from 'vue'
import NewPage from './NewPage.vue'
import Achievement from './Achievement.vue'
import AchievementWeekly from './AchievementWeekly.vue'
import { WarningFilled } from '@element-plus/icons-vue'

const activeTab = ref('new-page')

// LLM 配置（localStorage 键）
const LLM_STORAGE_KEY = 'llm_config_v1'

const llmApiBase = ref('')
const llmApiKey = ref('')
const llmModel = ref('')
const llmTemperature = ref(0.3)

// 是否已完整配置
const isLLMConfigured = computed(() => {
  return !!(llmApiBase.value && llmApiKey.value && llmModel.value && llmTemperature.value !== undefined)
})

// 折叠面板 active names
const llmCollapseActive = ref<string[]>([])

function loadLLMConfig() {
  try {
    const raw = localStorage.getItem(LLM_STORAGE_KEY)
    if (raw) {
      const obj = JSON.parse(raw)
      llmApiBase.value = obj.base || ''
      llmApiKey.value = obj.key || ''
      llmModel.value = obj.model || ''
      if (typeof obj.temperature === 'number') llmTemperature.value = obj.temperature
    }
  } catch (e) {
    // ignore parse error
  }
  // 如果未配置完成则展开
  if (!isLLMConfigured.value) {
    llmCollapseActive.value = ['llm']
  }
}

function persistLLMConfig() {
  const data = {
    base: llmApiBase.value.trim(),
    key: llmApiKey.value.trim(),
    model: llmModel.value.trim(),
    temperature: llmTemperature.value
  }
  localStorage.setItem(LLM_STORAGE_KEY, JSON.stringify(data))
  // 若全部填写则自动收起
  if (isLLMConfigured.value) {
    llmCollapseActive.value = []
  } else if (!llmCollapseActive.value.includes('llm')) {
    llmCollapseActive.value = ['llm']
  }
}

// 提供给子组件的 LLM 配置
provide('llmConfig', {
  llmApiBase,
  llmApiKey,
  llmModel,
  llmTemperature,
  isLLMConfigured,
  llmCollapseActive,
  persistLLMConfig
})

onMounted(() => {
  loadLLMConfig()
})
</script>

<template>
  <div class="app-container">
    <!-- 移动端/窄屏提示遮罩 -->
    <div class="mobile-overlay">
      <div class="mobile-warning">
        <el-icon class="warning-icon"><WarningFilled /></el-icon>
        <h2>页面不适合手机或窄窗口下使用</h2>
        <p>为了获得最佳体验，请在宽度大于960像素的设备上使用此页面</p>
      </div>
    </div>

    <!-- 顶栏 -->
    <el-header class="header">
      <h1>VCEPP (VC Editor Plus Potato🥔)</h1>
    </el-header>

    <!-- 主体内容 -->
    <el-main class="main-content">
      <!-- LLM 配置折叠区域 -->
      <el-card class="llm-config-card" shadow="never">
        <el-collapse v-model="llmCollapseActive">
          <el-collapse-item name="llm" title="LLM 配置">
            <el-row :gutter="12" class="llm-row">
              <el-col :xs="24" :sm="12" :md="12" :lg="6">
                <el-form-item label="API 地址">
                  <el-input v-model="llmApiBase" placeholder="https://api.deepseek.com" @change="persistLLMConfig" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="12" :lg="6">
                <el-form-item label="API Key">
                  <el-input v-model="llmApiKey" placeholder="sk-..." show-password @change="persistLLMConfig" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="12" :lg="6">
                <el-form-item label="模型名称">
                  <el-input v-model="llmModel" placeholder="deepseek-chat" @change="persistLLMConfig" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="12" :lg="6">
                <el-form-item label="温度">
                  <el-input-number v-model="llmTemperature" :min="0" :max="2" :step="0.1" @change="persistLLMConfig" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
        </el-collapse>
      </el-card>
      
      <el-tabs v-model="activeTab" type="border-card" id="main-tabs">
        <el-tab-pane label="新页面" name="new-page">
          <NewPage />
        </el-tab-pane>
        <el-tab-pane label="达成播放量成就" name="achievement">
          <Achievement />
        </el-tab-pane>
        <el-tab-pane label="达成周刊成就" name="achievement-weekly">
          <AchievementWeekly />
        </el-tab-pane>
      </el-tabs>
    </el-main>

    <!-- 页脚 -->
    <el-footer class="footer">
      <p>页脚待会写</p>
    </el-footer>
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background-color: #409eff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.main-content {
  flex: 1;
  padding: 20px;
  background-color: #f5f7fa;
  overflow: unset;
}

.llm-config-card {
  margin-bottom: 20px;
}

.llm-row {
  margin-top: 10px;
}

.footer {
  background-color: #f8f9fa;
  color: #6c757d;
  text-align: center;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid #e9ecef;
}

.footer p {
  margin: 0;
  font-size: 14px;
}

/* 移动端/窄屏提示遮罩 */
.mobile-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.8);
  display: none;
  z-index: 9999;
  justify-content: center;
  align-items: center;
}

.mobile-warning {
  background: white;
  padding: 40px;
  border-radius: 12px;
  text-align: center;
  max-width: 400px;
  margin: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.warning-icon {
  font-size: 48px;
  color: #f56c6c;
  margin-bottom: 20px;
}

.mobile-warning h2 {
  color: #303133;
  margin: 0 0 16px 0;
  font-size: 20px;
  font-weight: 600;
}

.mobile-warning p {
  color: #606266;
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
}

/* 在窄屏时显示遮罩 */
@media (max-width: 960px) {
  .mobile-overlay {
    display: flex;
  }
}

</style>
