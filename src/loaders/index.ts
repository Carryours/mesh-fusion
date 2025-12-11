import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import * as THREE from 'three'

export class ModelLoader {
  private loaders = {
    gltf: new GLTFLoader(),
    glb: new GLTFLoader(),
    obj: new OBJLoader(),
    fbx: new FBXLoader(),
    stl: new STLLoader()
  }

  async load(
    url: string,
    options: {
      format?: 'gltf' | 'glb' | 'obj' | 'fbx' | 'stl'
      scale?: number
      position?: [number, number, number]
      rotation?: [number, number, number]
      onProgress?: (progress: number) => void
      onError?: (error: Error) => void
    } = {}
  ): Promise<THREE.Object3D> {
    const { format, scale = 1, position = [0, 0, 0], rotation = [0, 0, 0] } = options

    const extension = this.getFileExtension(url)
    const loaderFormat = format || extension

    const loader = this.loaders[loaderFormat]
    if (!loader) {
      throw new Error(`Unsupported format: ${loaderFormat}`)
    }

    return new Promise((resolve, reject) => {
      const onLoad = (result: any) => {
        const object = result.scene || result

        object.scale.setScalar(scale)
        object.position.set(...position)
        object.rotation.set(...rotation)

        object.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh
            mesh.castShadow = true
            mesh.receiveShadow = true
          }
        })

        resolve(object)
      }

      const onProgress = (event: ProgressEvent) => {
        if (options.onProgress) {
          const progress = (event.loaded / (event.total || 1)) * 100
          options.onProgress(progress)
        }
      }

      const onError = (error: Error) => {
        if (options.onError) {
          options.onError(error)
        }
        reject(error)
      }

      if (loaderFormat === 'gltf' || loaderFormat === 'glb') {
        ;(loader as GLTFLoader).load(url, onLoad, onProgress, onError)
      } else if (loaderFormat === 'obj') {
        ;(loader as OBJLoader).load(url, onLoad, onProgress, onError)
      } else if (loaderFormat === 'fbx') {
        ;(loader as FBXLoader).load(url, onLoad, onProgress, onError)
      } else if (loaderFormat === 'stl') {
        ;(loader as STLLoader).load(url, onLoad, onProgress, onError)
      }
    })
  }

  private getFileExtension(url: string): string {
    const match = url.match(/\.([a-zA-Z0-9]+)$/)
    return match ? match[1].toLowerCase() as any : 'gltf'
  }
}
