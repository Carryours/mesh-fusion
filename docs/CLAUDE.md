# MeshFusion 项目开发文档

本文档为MeshFusion 3D模型查看器库的后续开发提供指导。

## 📋 项目结构

```
mesh-fusion/
├── src/
│   ├── index.ts              # 主入口文件
│   ├── ModelViewer.ts        # 核心查看器类
│   ├── types.ts             # 类型定义
│   ├── loaders/
│   │   └── index.ts         # 模型加载器
│   ├── react/
│   │   ├── index.ts         # React入口
│   │   ├── ReactModelViewer.tsx  # React组件
│   │   └── useModelViewer.ts     # React Hook
│   └── vue/
│       ├── index.ts         # Vue入口
│       ├── VueModelViewer.vue    # Vue组件
│       └── useModelViewer.ts    # Vue Hook
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎯 核心架构

### ModelViewer类

核心类，负责管理Three.js场景、相机、渲染器和模型。

**关键属性：**
- `scene`: THREE.Scene
- `camera`: THREE.PerspectiveCamera
- `renderer`: THREE.WebGLRenderer
- `controls`: OrbitControls | null
- `model`: THREE.Object3D | null

**关键方法：**
- `loadModel()`: 异步加载3D模型
- `initScene()`: 初始化场景
- `initCamera()`: 初始化相机
- `initRenderer()`: 初始化渲染器
- `initControls()`: 初始化控制器
- `animate()`: 渲染循环
- `fitCameraToObject()`: 自动适配相机
- `setSceneConfig()`: 设置场景配置
- `dispose()`: 清理资源

### ModelLoader类

负责加载不同格式的3D模型。

**支持的格式：**
- GLTF (gltf)
- GLB (glb)
- OBJ (obj)
- FBX (fbx)
- STL (stl)

**关键方法：**
- `load()`: 加载模型的核心方法
- `getFileExtension()`: 获取文件扩展名

## 🔄 React适配器设计

### ReactModelViewer组件

**Props接口：**
```typescript
interface ReactModelViewerProps extends Omit<ModelViewerOptions, 'container'> {
  modelUrl?: string
  loadModelOptions?: LoadModelOptions
  events?: ModelViewerEvents
  className?: string
  style?: React.CSSProperties
}
```

**Ref接口：**
```typescript
interface ReactModelViewerRef {
  loadModel: (url: string, options?: LoadModelOptions) => Promise<void>
  setAutoRotate: (enabled: boolean) => void
  exportSceneAsGLTF: () => Promise<string>
}
```

**实现要点：**
1. 使用`useRef`持有ModelViewer实例
2. 使用`useImperativeHandle`暴露方法给父组件
3. 在`useEffect`中初始化和清理资源
4. 监听`modelUrl` prop变化自动加载模型

### useModelViewer Hook

提供便捷的状态管理：
- `isLoading`: 加载状态
- `error`: 错误状态
- `loadModel`: 加载方法
- `setAutoRotate`: 设置旋转方法
- `exportSceneAsGLTF`: 导出方法

## 🔄 Vue3适配器设计

### VueModelViewer组件

**Props接口：**
```typescript
interface Props extends Omit<ModelViewerOptions, 'container'> {
  modelUrl?: string
  loadModelOptions?: LoadModelOptions
  events?: ModelViewerEvents
  className?: string
  style?: Record<string, string | number>
}
```

**Emits：**
- `model-load`: 模型加载成功
- `model-error`: 模型加载失败
- `click`: 点击事件
- `hover`: 悬停事件

**实现要点：**
1. 使用`ref`持有容器元素和viewer实例
2. 在`onMounted`中初始化viewer
3. 在`onUnmounted`中清理资源
4. 使用`defineExpose`暴露方法给父组件
5. 使用`watch`监听modelUrl变化

## 🛠️ 开发指南

### 添加新功能步骤

1. **在ModelViewer类中添加核心功能**
   - 修改 `src/ModelViewer.ts`
   - 添加类型定义到 `src/types.ts`

2. **更新React适配器**
   - 修改 `src/react/ReactModelViewer.tsx`
   - 更新类型定义

3. **更新Vue3适配器**
   - 修改 `src/vue/VueModelViewer.vue`
   - 更新类型定义

4. **更新文档**
   - 更新 `README.md`
   - 更新 `docs/CLAUDE.md`

### 添加新模型格式支持

1. **安装对应Loader**
   ```bash
   npm install three/examples/jsm/loaders/XXXLoader.js
   ```

2. **更新ModelLoader类**
   ```typescript
   // src/loaders/index.ts
   import { XXXLoader } from 'three/examples/jsm/loaders/XXXLoader.js'

   // 在loaders对象中添加
   const loaders = {
     // ... 现有loader
     xxx: new XXXLoader()
   }

   // 在load方法中添加支持
   if (loaderFormat === 'xxx') {
     ;(loader as XXXLoader).load(url, onLoad, onProgress, onError)
   }
   ```

3. **更新LoadModelOptions类型**
   ```typescript
   interface LoadModelOptions {
     format?: 'gltf' | 'glb' | 'obj' | 'fbx' | 'stl' | 'xxx'
   }
   ```

### 添加交互功能

1. **定义事件类型**
   ```typescript
   interface ModelViewerEvents {
     // ... 现有事件
     onDoubleClick?: (object: THREE.Object3D | null) => void
   }
   ```

2. **在ModelViewer中实现**
   ```typescript
   // 添加事件监听
   private initEventListeners() {
     window.addEventListener('resize', this.onWindowResize.bind(this))
     this.renderer.domElement.addEventListener('click', this.onMouseClick.bind(this))
     this.renderer.domElement.addEventListener('dblclick', this.onDoubleClick.bind(this)) // 新增
   }

   private onDoubleClick(event: MouseEvent) {
     // ... 实现逻辑
     if (this.events.onDoubleClick) {
       this.events.onDoubleClick(object)
     }
   }
   ```

3. **更新React和Vue适配器**

### 性能优化建议

1. **使用LOD (Level of Detail)**
   ```typescript
   // 根据相机距离切换模型细节
   const switchLOD = useCallback((camera: THREE.Camera, objects: THREE.Object3D[]) => {
     objects.forEach(obj => {
       const distance = camera.position.distanceTo(obj.position)
       // 切换LOD级别
     })
   }, [])
   ```

2. **使用实例化渲染**
   ```typescript
   // 对重复几何体使用InstancedMesh
   const instancedMesh = new THREE.InstancedMesh(geometry, material, count)
   ```

3. **优化阴影**
   ```typescript
   // 使用阴影贴图优化
   renderer.shadowMap.autoUpdate = false
   renderer.shadowMap.needsUpdate = true
   ```

4. **使用裁剪平面**
   ```typescript
   // 裁剪视体外对象
   renderer.clippingPlanes = [plane]
   ```

### 调试技巧

1. **启用统计信息**
   ```typescript
   import Stats from 'three/examples/jsm/libs/stats.module.js'
   const stats = new Stats()
   document.body.appendChild(stats.dom)
   ```

2. **显示线框模式**
   ```typescript
   scene.overrideMaterial = new THREE.WireframeMaterial()
   ```

3. **显示包围盒**
   ```typescript
   const box = new THREE.Box3().setFromObject(model)
   const helper = new THREE.Box3Helper(box, 0xffff00)
   scene.add(helper)
   ```

## 🧪 测试建议

### 单元测试
- 测试ModelViewer类的方法
- 测试模型加载功能
- 测试事件触发

### 集成测试
- React组件渲染测试
- Vue组件渲染测试
- 端到端交互测试

## 📦 发布流程

1. 更新版本号
   ```bash
   npm version patch|minor|major
   ```

2. 构建项目
   ```bash
   npm run build
   ```

3. 测试构建产物
   ```bash
   npm run preview
   ```

4. 推送到GitHub
   ```bash
   git push && git push --tags
   ```

5. 发布到npm
   ```bash
   npm publish
   ```

## 🔗 参考资源

- [Three.js官方文档](https://threejs.org/docs/index.html)
- [Three.js示例](https://threejs.org/examples/)
- [React与Three.js集成指南](https://github.com/pmndrs/react-three-fiber)
- [Vue与Three.js集成指南](https://github.com/Trotylson/v-three.js)

## 📝 维护清单

### 定期任务
- [ ] 更新Three.js到最新版本
- [ ] 检查和更新依赖包
- [ ] 运行代码规范检查
- [ ] 运行类型检查
- [ ] 更新文档

### 发布前检查
- [ ] 所有功能测试通过
- [ ] 类型检查无错误
- [ ] 代码规范检查通过
- [ ] 文档更新完整
- [ ] 示例代码测试通过

## 💡 常见问题解决

### 模型不显示
1. 检查控制台错误
2. 确认模型路径正确
3. 检查模型格式支持
4. 验证相机位置和朝向

### 性能问题
1. 降低像素比率
2. 减少模型面数
3. 使用纹理压缩
4. 禁用阴影

### 内存泄漏
1. 确保调用`dispose()`方法
2. 移除事件监听器
3. 清理Three.js对象
4. 释放纹理和材质

## 🎓 学习资源

- [WebGL基础教程](https://webglfundamentals.org/)
- [Three.js入门教程](https://threejsfundamentals.org/)
- [计算机图形学](https://www.scratchapixel.com/)
