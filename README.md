# MeshFusion - 3D模型查看器

一个基于Three.js构建的现代3D模型查看器，支持React和Vue3框架。

## ✨ 特性

- 🎯 支持多种3D模型格式：GLTF、GLB、OBJ、FBX、STL
- 🔄 React和Vue3开箱即用的适配器
- 🎮 交互式3D控制（旋转、缩放、平移）
- 🌟 自动相机适配模型大小
- 💡 可自定义光照和阴影
- 🎨 支持背景色设置
- 📱 响应式设计
- ⚡ 高性能WebGL渲染

## 📦 安装

```bash
npm install mesh-fusion three
```

或

```bash
yarn add mesh-fusion three
```

## 🚀 快速开始

### 核心库使用

```typescript
import { ModelViewer } from 'mesh-fusion'
import type { ModelViewerOptions } from 'mesh-fusion'

const options: ModelViewerOptions = {
  container: document.getElementById('viewer')!,
  width: 800,
  height: 600,
  backgroundColor: '#ffffff',
  enableControls: true,
  autoRotate: false,
  enableGrid: true
}

const viewer = new ModelViewer(options, {
  onModelLoad: (model) => {
    console.log('模型加载成功:', model)
  },
  onModelError: (error) => {
    console.error('模型加载失败:', error)
  }
})

// 加载模型
await viewer.loadModel('/path/to/model.glb', {
  format: 'glb',
  scale: 1,
  position: [0, 0, 0]
})
```

### React中使用

```tsx
import React, { useRef } from 'react'
import { ReactModelViewer } from 'mesh-fusion/react'
import type { ReactModelViewerRef } from 'mesh-fusion/react'

function App() {
  const viewerRef = useRef<ReactModelViewerRef>(null)

  const handleLoadClick = async () => {
    await viewerRef.current?.loadModel('/path/to/model.glb')
  }

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <ReactModelViewer
        ref={viewerRef}
        modelUrl="/path/to/model.glb"
        width={800}
        height={600}
        backgroundColor="#f0f0f0"
        enableControls={true}
        events={{
          onModelLoad: (model) => console.log('模型加载成功'),
          onModelError: (error) => console.error('加载失败:', error),
          onClick: (object) => console.log('点击了:', object),
          onHover: (object) => console.log('悬停在:', object)
        }}
      />
    </div>
  )
}
```

### Vue3中使用

```vue
<template>
  <div style="width: 100%; height: 100vh">
    <VueModelViewer
      ref="viewerRef"
      :model-url="modelUrl"
      :width="800"
      :height="600"
      :background-color="'#f0f0f0'"
      :enable-controls="true"
      @model-load="onModelLoad"
      @model-error="onModelError"
      @click="onClick"
      @hover="onHover"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { VueModelViewer } from 'mesh-fusion/vue'

const modelUrl = ref('/path/to/model.glb')
const viewerRef = ref()

const onModelLoad = (model: any) => {
  console.log('模型加载成功:', model)
}

const onModelError = (error: Error) => {
  console.error('加载失败:', error)
}

const onClick = (object: any) => {
  console.log('点击了:', object)
}

const onHover = (object: any) => {
  console.log('悬停在:', object)
}

const handleLoadAnother = async () => {
  await viewerRef.value?.loadModel('/path/to/another-model.glb')
}
</script>
```

## 🎯 核心API

### ModelViewer类

#### 构造函数

```typescript
new ModelViewer(options: ModelViewerOptions, events: ModelViewerEvents = {})
```

#### 主要方法

- `loadModel(url: string, options?: LoadModelOptions): Promise<void>`
  - 加载3D模型
  - 支持格式：GLTF、GLB、OBJ、FBX、STL

- `setAutoRotate(enabled: boolean): void`
  - 设置是否自动旋转

- `exportSceneAsGLTF(): Promise<string>`
  - 导出当前场景为GLTF格式

- `dispose(): void`
  - 释放资源和清理

- `setSceneConfig(config: SceneConfig): void`
  - 设置场景配置（光照、阴影、辅助线等）

#### 事件回调

```typescript
interface ModelViewerEvents {
  onModelLoad?: (model: THREE.Object3D) => void
  onModelError?: (error: Error) => void
  onClick?: (object: THREE.Object3D | null) => void
  onHover?: (object: THREE.Object3D | null) => void
}
```

## 📝 配置选项

### ModelViewerOptions

```typescript
interface ModelViewerOptions {
  container: HTMLElement        // 必需：容器元素
  width?: number               // 宽度，默认800
  height?: number              // 高度，默认600
  backgroundColor?: string     // 背景色，默认 '#000000'
  enableControls?: boolean     // 启用轨道控制器，默认true
  autoRotate?: boolean         // 自动旋转，默认false
  enableGrid?: boolean         // 显示网格，默认false
  enableStats?: boolean        // 显示性能统计，默认false
  cameraPosition?: [number, number, number]  // 相机位置，默认[5,5,5]
  cameraFov?: number          // 相机视野角，默认50
}
```

### LoadModelOptions

```typescript
interface LoadModelOptions {
  format?: 'gltf' | 'glb' | 'obj' | 'fbx' | 'stl'
  scale?: number                      // 缩放比例，默认1
  position?: [number, number, number] // 位置，默认[0,0,0]
  rotation?: [number, number, number] // 旋转，默认[0,0,0]
  onProgress?: (progress: number) => void
  onError?: (error: Error) => void
}
```

### SceneConfig

```typescript
interface SceneConfig {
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
```

## 🎨 自定义示例

### 自定义光照

```typescript
viewer.setSceneConfig({
  lights: {
    ambient: {
      color: 0x404040,
      intensity: 0.5
    },
    directional: {
      color: 0xffffff,
      intensity: 1.5,
      position: [10, 10, 5]
    }
  },
  shadows: {
    enabled: true,
    mapSize: 2048
  },
  gridHelper: {
    enabled: true,
    size: 20,
    divisions: 20
  },
  axesHelper: {
    enabled: true,
    size: 3
  }
})
```

### 动态加载模型

```typescript
const viewerRef = useRef<ReactModelViewerRef>(null)

const loadDifferentModels = async () => {
  try {
    // 加载第一个模型
    await viewerRef.current?.loadModel('/models/car.glb', {
      scale: 1,
      position: [0, 0, 0]
    })

    // 延迟2秒后加载另一个模型
    setTimeout(async () => {
      await viewerRef.current?.loadModel('/models/house.glb', {
        scale: 0.5
      })
    }, 2000)
  } catch (error) {
    console.error('加载模型失败:', error)
  }
}
```

## 🔧 开发

### 构建项目

```bash
npm run build
```

### 启动开发服务器

```bash
npm run dev
```

### 运行类型检查

```bash
npm run type-check
```

### 代码规范检查

```bash
npm run lint
```

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交PR和Issue！

## 🔗 相关链接

- [Three.js](https://threejs.org/)
- [GLTF格式](https://www.khronos.org/gltf/)
