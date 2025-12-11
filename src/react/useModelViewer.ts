import { useRef, useImperativeHandle } from 'react'
import { ReactModelViewerRef } from './ReactModelViewer'

export function useModelViewer() {
  const ref = useRef<ReactModelViewerRef>(null)

  useImperativeHandle(ref, () => ({
    loadModel: async (url: string) => {
      if (ref.current) {
        await ref.current.loadModel(url)
      }
    },
    setAutoRotate: (enabled: boolean) => {
      if (ref.current) {
        ref.current.setAutoRotate(enabled)
      }
    },
    exportSceneAsGLTF: async () => {
      if (ref.current) {
        return await ref.current.exportSceneAsGLTF()
      }
      return ''
    }
  }))

  return ref
}
