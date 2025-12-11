import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react'
import { ModelViewer } from '../ModelViewer'
import type { ModelViewerOptions, ModelViewerEvents, LoadModelOptions } from '../types'

export interface ReactModelViewerRef {
  loadModel: (url: string, options?: LoadModelOptions) => Promise<void>
  setAutoRotate: (enabled: boolean) => void
  exportSceneAsGLTF: () => Promise<string>
}

interface ReactModelViewerProps extends Omit<ModelViewerOptions, 'container'> {
  modelUrl?: string
  loadModelOptions?: LoadModelOptions
  events?: ModelViewerEvents
  className?: string
  style?: React.CSSProperties
}

export const ReactModelViewer = forwardRef<ReactModelViewerRef, ReactModelViewerProps>(
  (props, ref) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const viewerRef = useRef<ModelViewer | null>(null)
    const animationFrameRef = useRef<number>()

    const {
      modelUrl,
      loadModelOptions,
      events,
      className,
      style,
      ...viewerOptions
    } = props

    useImperativeHandle(ref, () => ({
      loadModel: async (url: string, options?: LoadModelOptions) => {
        if (viewerRef.current) {
          await viewerRef.current.loadModel(url, options)
        }
      },
      setAutoRotate: (enabled: boolean) => {
        if (viewerRef.current) {
          viewerRef.current.setAutoRotate(enabled)
        }
      },
      exportSceneAsGLTF: async () => {
        if (viewerRef.current) {
          return await viewerRef.current.exportSceneAsGLTF()
        }
        return ''
      }
    }))

    useEffect(() => {
      if (!containerRef.current) return

      viewerRef.current = new ModelViewer(
        {
          ...viewerOptions,
          container: containerRef.current
        },
        events
      )

      if (modelUrl) {
        viewerRef.current.loadModel(modelUrl, loadModelOptions).catch((error) => {
          console.error('Failed to load model:', error)
          if (events?.onModelError) {
            events.onModelError(error)
          }
        })
      }

      return () => {
        if (viewerRef.current) {
          viewerRef.current.dispose()
          viewerRef.current = null
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
        }
      }
    }, [])

    useEffect(() => {
      if (modelUrl && viewerRef.current) {
        viewerRef.current.loadModel(modelUrl, loadModelOptions).catch((error) => {
          console.error('Failed to load model:', error)
          if (events?.onModelError) {
            events.onModelError(error)
          }
        })
      }
    }, [modelUrl])

    return (
      <div
        ref={containerRef}
        className={className}
        style={style}
      />
    )
  }
)

ReactModelViewer.displayName = 'ReactModelViewer'

export default ReactModelViewer
