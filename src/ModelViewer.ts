import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ModelLoader } from './loaders'
import type {
  ModelViewerOptions,
  ModelViewerEvents,
  LoadModelOptions,
  SceneConfig
} from './types'

export class ModelViewer {
  private container: HTMLElement
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private controls: OrbitControls | null = null
  private modelLoader: ModelLoader
  private model: THREE.Object3D | null = null
  private raycaster: THREE.Raycaster
  private mouse: THREE.Vector2
  private frameId: number | null = null
  private animationCallbacks: Set<(delta: number) => void> = new Set()

  public options: Required<ModelViewerOptions>
  public events: ModelViewerEvents

  constructor(options: ModelViewerOptions, events: ModelViewerEvents = {}) {
    this.container = options.container
    this.events = events
    this.modelLoader = new ModelLoader()

    const width = options.width || this.container.clientWidth || 800
    const height = options.height || this.container.clientHeight || 600

    this.options = {
      width,
      height,
      backgroundColor: options.backgroundColor || '#000000',
      enableControls: options.enableControls !== false,
      autoRotate: options.autoRotate || false,
      enableGrid: options.enableGrid || false,
      enableStats: options.enableStats || false,
      cameraPosition: options.cameraPosition || [5, 5, 5],
      cameraFov: options.cameraFov || 50,
      ...options
    }

    this.raycaster = new THREE.Raycaster()
    this.mouse = new THREE.Vector2()

    this.initScene()
    this.initCamera()
    this.initRenderer()
    this.initLights()

    if (this.options.enableControls) {
      this.initControls()
    }

    if (this.options.enableGrid) {
      this.initGridHelper()
    }

    this.initEventListeners()
    this.animate()
  }

  private initScene() {
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(this.options.backgroundColor)
  }

  private initCamera() {
    const { width, height, cameraPosition, cameraFov } = this.options
    this.camera = new THREE.PerspectiveCamera(cameraFov, width / height, 0.1, 1000)
    this.camera.position.set(...cameraPosition)
  }

  private initRenderer() {
    const { width, height } = this.options

    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setSize(width, height)
    this.renderer.setPixelRatio(window.devicePixelRatio)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1

    this.container.appendChild(this.renderer.domElement)
  }

  private initLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    this.scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
    directionalLight.position.set(5, 10, 5)
    directionalLight.castShadow = true
    directionalLight.shadow.mapSize.width = 2048
    directionalLight.shadow.mapSize.height = 2048
    this.scene.add(directionalLight)

    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.5)
    this.scene.add(hemisphereLight)
  }

  private initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    this.controls.autoRotate = this.options.autoRotate
    this.controls.autoRotateSpeed = 2.0
  }

  private initGridHelper() {
    const gridHelper = new THREE.GridHelper(10, 10)
    this.scene.add(gridHelper)
  }

  private initEventListeners() {
    window.addEventListener('resize', this.onWindowResize.bind(this))
    this.renderer.domElement.addEventListener('click', this.onMouseClick.bind(this))
    this.renderer.domElement.addEventListener('mousemove', this.onMouseMove.bind(this))
  }

  private onWindowResize() {
    const { width, height } = this.options
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height)
  }

  private onMouseClick(event: MouseEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.mouse, this.camera)
    const intersects = this.raycaster.intersectObjects(this.scene.children, true)

    const clickedObject = intersects.length > 0 ? intersects[0].object : null
    if (this.events.onClick) {
      this.events.onClick(clickedObject)
    }
  }

  private onMouseMove(event: MouseEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.mouse, this.camera)
    const intersects = this.raycaster.intersectObjects(this.scene.children, true)

    const hoveredObject = intersects.length > 0 ? intersects[0].object : null
    if (this.events.onHover) {
      this.events.onHover(hoveredObject)
    }
  }

  private animate() {
    this.frameId = requestAnimationFrame(() => this.animate())

    const delta = 0.016
    this.animationCallbacks.forEach(callback => callback(delta))

    if (this.controls) {
      this.controls.update()
    }

    this.renderer.render(this.scene, this.camera)
  }

  async loadModel(url: string, options: LoadModelOptions = {}) {
    try {
      this.model = await this.modelLoader.load(url, options)
      this.scene.add(this.model)

      this.fitCameraToObject(this.model)

      if (this.events.onModelLoad) {
        this.events.onModelLoad(this.model)
      }
    } catch (error) {
      if (this.events.onModelError) {
        this.events.onModelError(error as Error)
      }
      throw error
    }
  }

  private fitCameraToObject(object: THREE.Object3D, offset: number = 1.25) {
    const box = new THREE.Box3().setFromObject(object)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())

    const maxDim = Math.max(size.x, size.y, size.z)
    const fov = this.camera.fov * (Math.PI / 180)
    let cameraZ = Math.abs(maxDim / 2 * Math.tan(fov * 2))
    cameraZ *= offset

    this.camera.position.set(center.x + cameraZ, center.y + cameraZ, center.z + cameraZ)
    this.camera.lookAt(center)
    this.controls?.target.copy(center)
    this.controls?.update()
  }

  setSceneConfig(config: SceneConfig) {
    if (config.lights) {
      this.scene.clear()

      if (config.lights.ambient) {
        const light = new THREE.AmbientLight(
          config.lights.ambient.color || 0xffffff,
          config.lights.ambient.intensity || 0.5
        )
        this.scene.add(light)
      }

      if (config.lights.directional) {
        const light = new THREE.DirectionalLight(
          config.lights.directional.color || 0xffffff,
          config.lights.directional.intensity || 1
        )
        light.position.set(...(config.lights.directional.position || [5, 10, 5]))
        light.castShadow = config.shadows.enabled
        this.scene.add(light)
      }

      if (config.lights.hemisphere) {
        const light = new THREE.HemisphereLight(
          config.lights.hemisphere.color || 0xffffff,
          config.lights.hemisphere.groundColor || 0x444444,
          config.lights.hemisphere.intensity || 0.5
        )
        this.scene.add(light)
      }
    }

    if (config.gridHelper?.enabled) {
      const grid = new THREE.GridHelper(
        config.gridHelper.size || 10,
        config.gridHelper.divisions || 10,
        config.gridHelper.color1 || 0x888888,
        config.gridHelper.color2 || 0x444444
      )
      this.scene.add(grid)
    }

    if (config.axesHelper?.enabled) {
      const axes = new THREE.AxesHelper(config.axesHelper.size || 5)
      this.scene.add(axes)
    }
  }

  addAnimationCallback(callback: (delta: number) => void) {
    this.animationCallbacks.add(callback)
  }

  removeAnimationCallback(callback: (delta: number) => void) {
    this.animationCallbacks.delete(callback)
  }

  setAutoRotate(enabled: boolean) {
    if (this.controls) {
      this.controls.autoRotate = enabled
    }
  }

  exportSceneAsGLTF(): Promise<string> {
    return new Promise((resolve) => {
      const data = JSON.stringify(this.scene.toJSON())
      resolve(data)
    })
  }

  dispose() {
    if (this.frameId) {
      cancelAnimationFrame(this.frameId)
    }

    window.removeEventListener('resize', this.onWindowResize)
    this.renderer.domElement.removeEventListener('click', this.onMouseClick)
    this.renderer.domElement.removeEventListener('mousemove', this.onMouseMove)

    this.controls?.dispose()
    this.renderer.dispose()

    if (this.model) {
      this.scene.remove(this.model)
    }

    this.animationCallbacks.clear()
    this.container.removeChild(this.renderer.domElement)
  }
}
