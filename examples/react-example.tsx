import React, { useRef, useState } from 'react'
import { ReactModelViewer } from '../src/react/ReactModelViewer'
import type { ReactModelViewerRef } from '../src/react/ReactModelViewer'

export default function ReactExample() {
  const viewerRef = useRef<ReactModelViewerRef>(null)
  const [modelUrl, setModelUrl] = useState('/models/duck.glb')
  const [autoRotate, setAutoRotate] = useState(false)
  const [selectedObject, setSelectedObject] = useState<any>(null)

  const handleLoadClick = async () => {
    if (viewerRef.current) {
      await viewerRef.current.loadModel(modelUrl, {
        scale: 1,
        position: [0, 0, 0]
      })
    }
  }

  const toggleAutoRotate = () => {
    if (viewerRef.current) {
      viewerRef.current.setAutoRotate(!autoRotate)
      setAutoRotate(!autoRotate)
    }
  }

  const exportModel = async () => {
    if (viewerRef.current) {
      const data = await viewerRef.current.exportSceneAsGLTF()
      console.log('导出的模型数据:', data)
      // 这里可以将数据保存到文件或发送到服务器
    }
  }

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex' }}>
      {/* 控制面板 */}
      <div style={{
        width: '300px',
        padding: '20px',
        backgroundColor: '#f5f5f5',
        overflowY: 'auto'
      }}>
        <h2>模型控制</h2>

        <div style={{ marginBottom: '20px' }}>
          <label>模型URL:</label>
          <input
            type="text"
            value={modelUrl}
            onChange={(e) => setModelUrl(e.target.value)}
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>

        <button
          onClick={handleLoadClick}
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '10px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          加载模型
        </button>

        <button
          onClick={toggleAutoRotate}
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '10px',
            backgroundColor: autoRotate ? '#28a745' : '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {autoRotate ? '停止自动旋转' : '开启自动旋转'}
        </button>

        <button
          onClick={exportModel}
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '10px',
            backgroundColor: '#17a2b8',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          导出模型
        </button>

        <div style={{ marginTop: '20px' }}>
          <h3>当前选中对象:</h3>
          <p>{selectedObject ? selectedObject.name : '无'}</p>
        </div>

        <div style={{ marginTop: '20px' }}>
          <h3>快速加载示例模型:</h3>
          <button
            onClick={() => setModelUrl('/models/duck.glb')}
            style={{
              width: '100%',
              padding: '8px',
              marginBottom: '5px',
              backgroundColor: '#fff',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            鸭子模型
          </button>
          <button
            onClick={() => setModelUrl('/models/car.glb')}
            style={{
              width: '100%',
              padding: '8px',
              marginBottom: '5px',
              backgroundColor: '#fff',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            汽车模型
          </button>
          <button
            onClick={() => setModelUrl('/models/robot.glb')}
            style={{
              width: '100%',
              padding: '8px',
              backgroundColor: '#fff',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            机器人模型
          </button>
        </div>
      </div>

      {/* 3D查看器 */}
      <div style={{ flex: 1 }}>
        <ReactModelViewer
          ref={viewerRef}
          modelUrl={modelUrl}
          width={window.innerWidth - 300}
          height={window.innerHeight}
          backgroundColor="#ffffff"
          enableControls={true}
          autoRotate={autoRotate}
          enableGrid={true}
          events={{
            onModelLoad: (model) => {
              console.log('模型加载成功:', model)
            },
            onModelError: (error) => {
              console.error('模型加载失败:', error)
              alert('模型加载失败，请检查URL是否正确')
            },
            onClick: (object) => {
              setSelectedObject(object)
            },
            onHover: (object) => {
              // 可以在这里实现鼠标悬停效果
            }
          }}
        />
      </div>
    </div>
  )
}
