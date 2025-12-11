import { ref } from 'vue'

export function useModelViewer() {
  const isLoading = ref(false)
  const error = ref<Error | null>(null)

  const loadModel = async (
    viewer: any,
    url: string,
    options?: any
  ): Promise<void> => {
    isLoading.value = true
    error.value = null

    try {
      await viewer.loadModel(url, options)
    } catch (err) {
      error.value = err as Error
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const setAutoRotate = (viewer: any, enabled: boolean) => {
    if (viewer) {
      viewer.setAutoRotate(enabled)
    }
  }

  const exportSceneAsGLTF = async (viewer: any): Promise<string> => {
    if (viewer) {
      return await viewer.exportSceneAsGLTF()
    }
    return ''
  }

  return {
    isLoading,
    error,
    loadModel,
    setAutoRotate,
    exportSceneAsGLTF
  }
}
