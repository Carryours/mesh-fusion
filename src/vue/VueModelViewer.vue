<template>
  <div ref="containerRef" :class="className" :style="style"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, defineExpose } from 'vue'
import { ModelViewer } from '../ModelViewer'
import type { ModelViewerOptions, ModelViewerEvents, LoadModelOptions } from '../types'

interface Props extends Omit<ModelViewerOptions, 'container'> {
  modelUrl?: string
  loadModelOptions?: LoadModelOptions
  events?: ModelViewerEvents
  className?: string
  style?: Record<string, string | number>
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'model-load': [model: any]
  'model-error': [error: Error]
  'click': [object: any]
  'hover': [object: any]
}>()

const containerRef = ref<HTMLElement | null>(null)
let viewer: ModelViewer | null = null

const loadModel = async (url: string, options?: LoadModelOptions) => {
  if (viewer) {
    await viewer.loadModel(url, options)
  }
}

const setAutoRotate = (enabled: boolean) => {
  if (viewer) {
    viewer.setAutoRotate(enabled)
  }
}

const exportSceneAsGLTF = async () => {
  if (viewer) {
    return await viewer.exportSceneAsGLTF()
  }
  return ''
}

defineExpose({
  loadModel,
  setAutoRotate,
  exportSceneAsGLTF
})

onMounted(() => {
  if (!containerRef.value) return

  const events: ModelViewerEvents = {
    onModelLoad: (model) => emit('model-load', model),
    onModelError: (error) => emit('model-error', error),
    onClick: (object) => emit('click', object),
    onHover: (object) => emit('hover', object),
    ...props.events
  }

  viewer = new ModelViewer(
    {
      ...props,
      container: containerRef.value
    },
    events
  )

  if (props.modelUrl) {
    viewer.loadModel(props.modelUrl, props.loadModelOptions).catch((error) => {
      console.error('Failed to load model:', error)
      emit('model-error', error)
    })
  }
})

onUnmounted(() => {
  if (viewer) {
    viewer.dispose()
    viewer = null
  }
})

watch(() => props.modelUrl, (newUrl) => {
  if (newUrl && viewer) {
    viewer.loadModel(newUrl, props.loadModelOptions).catch((error) => {
      console.error('Failed to load model:', error)
      emit('model-error', error)
    })
  }
})
</script>
