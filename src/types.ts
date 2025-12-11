import * as THREE from 'three'

export interface ModelViewerOptions {
  container: HTMLElement
  width?: number
  height?: number
  backgroundColor?: string
  enableControls?: boolean
  autoRotate?: boolean
  enableGrid?: boolean
  enableStats?: boolean
  cameraPosition?: [number, number, number]
  cameraFov?: number
}

export interface LoadModelOptions {
  format?: 'gltf' | 'glb' | 'obj' | 'fbx' | 'stl'
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  onProgress?: (progress: number) => void
  onError?: (error: Error) => void
}

export interface ModelViewerEvents {
  onModelLoad?: (model: THREE.Object3D) => void
  onModelError?: (error: Error) => void
  onClick?: (object: THREE.Object3D | null) => void
  onHover?: (object: THREE.Object3D | null) => void
}

export interface SceneConfig {
  lights: {
    ambient?: {
      color?: number
      intensity?: number
    }
    directional?: {
      color?: number
      intensity?: number
      position?: [number, number, number]
    }
    hemisphere?: {
      color?: number
      groundColor?: number
      intensity?: number
    }
  }
  shadows: {
    enabled: boolean
    mapSize?: number
  }
  gridHelper?: {
    enabled: boolean
    size?: number
    divisions?: number
    color1?: number
    color2?: number
  }
  axesHelper?: {
    enabled: boolean
    size?: number
  }
}
