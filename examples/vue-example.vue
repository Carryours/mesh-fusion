<template>
  <div class="viewer-container">
    <div class="control-panel">
      <h2>模型控制</h2>

      <div class="form-group">
        <label>模型URL:</label>
        <input
          v-model="modelUrl"
          type="text"
          class="form-input"
        />
      </div>

      <button @click="handleLoadClick" class="btn btn-primary">
        加载模型
      </button>

      <button @click="toggleAutoRotate" class="btn" :class="autoRotate ? 'btn-success' : 'btn-secondary'">
        {{ autoRotate ? '停止自动旋转' : '开启自动旋转' }}
      </button>

      <button @click="exportModel" class="btn btn-info">
        导出模型
      </button>

      <div class="info-section">
        <h3>当前选中对象:</h3>
        <p>{{ selectedObject ? selectedObject.name : '无' }}</p>
      </div>

      <div class="info-section">
        <h3>加载进度:</h3>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: `${loadingProgress}%` }"></div>
        </div>
        <p>{{ loadingProgress.toFixed(0) }}%</p>
      </div>

      <div class="info-section">
        <h3>快速加载示例模型:</h3>
        <button
          v-for="model in sampleModels"
          :key="model.url"
          @click="modelUrl = model.url"
          class="btn btn-sample"
        >
          {{ model.name }}
        </button>
      </div>
    </div>

    <div class="viewer-area">
      <VueModelViewer
        ref="viewerRef"
        :model-url="modelUrl"
        :load-model-options="{
          scale: 1,
          position: [0, 0, 0],
          onProgress: (progress) => loadingProgress = progress
        }"
        :width="viewerWidth"
        :height="viewerHeight"
        :background-color="'#ffffff'"
        :enable-controls="true"
        :auto-rotate="autoRotate"
        :enable-grid="true"
        :style="{ width: '100%', height: '100%' }"
        @model-load="onModelLoad"
        @model-error="onModelError"
        @click="onClick"
        @hover="onHover"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { VueModelViewer } from '../src/vue/VueModelViewer'

const viewerRef = ref()

const modelUrl = ref('/models/duck.glb')
const autoRotate = ref(false)
const selectedObject = ref<any>(null)
const loadingProgress = ref(0)

const sampleModels = [
  { name: '鸭子模型', url: '/models/duck.glb' },
  { name: '汽车模型', url: '/models/car.glb' },
  { name: '机器人模型', url: '/models/robot.glb' },
  { name: '建筑模型', url: '/models/building.glb' }
]

const handleLoadClick = async () => {
  if (viewerRef.value) {
    try {
      await viewerRef.value.loadModel(modelUrl.value, {
        scale: 1,
        position: [0, 0, 0]
      })
    } catch (error) {
      console.error('加载模型失败:', error)
    }
  }
}

const toggleAutoRotate = () => {
  if (viewerRef.value) {
    autoRotate.value = !autoRotate.value
    viewerRef.value.setAutoRotate(autoRotate.value)
  }
}

const exportModel = async () => {
  if (viewerRef.value) {
    const data = await viewerRef.value.exportSceneAsGLTF()
    console.log('导出的模型数据:', data)
  }
}

const onModelLoad = (model: any) => {
  console.log('模型加载成功:', model)
  loadingProgress.value = 100
  setTimeout(() => {
    loadingProgress.value = 0
  }, 1000)
}

const onModelError = (error: Error) => {
  console.error('模型加载失败:', error)
  alert('模型加载失败，请检查URL是否正确')
  loadingProgress.value = 0
}

const onClick = (object: any) => {
  selectedObject.value = object
}

const onHover = (object: any) => {
  // 可以在这里实现鼠标悬停效果
}

const viewerWidth = computed(() => window.innerWidth - 350)
const viewerHeight = computed(() => window.innerHeight)

const handleResize = () => {
  // 响应式处理
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.viewer-container {
  display: flex;
  width: 100vw;
  height: 100vh;
}

.control-panel {
  width: 350px;
  padding: 20px;
  background-color: #f5f5f5;
  overflow-y: auto;
}

.control-panel h2 {
  margin-top: 0;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}

.btn {
  width: 100%;
  padding: 10px;
  margin-bottom: 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-success {
  background-color: #28a745;
  color: white;
}

.btn-info {
  background-color: #17a2b8;
  color: white;
}

.btn:hover {
  opacity: 0.8;
}

.btn-sample {
  width: 100%;
  padding: 8px;
  margin-bottom: 5px;
  background-color: #fff;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
}

.btn-sample:hover {
  background-color: #e9ecef;
}

.info-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ddd;
}

.info-section h3 {
  margin-top: 0;
  margin-bottom: 10px;
  font-size: 16px;
}

.info-section p {
  margin: 0;
  padding: 5px;
  background-color: #fff;
  border-radius: 4px;
}

.progress-bar {
  width: 100%;
  height: 20px;
  background-color: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #007bff;
  transition: width 0.3s;
}

.viewer-area {
  flex: 1;
}
</style>
