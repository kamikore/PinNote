import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

/**
 * 自定义 API 接口
 */
const api = {
  // 事项操作
  items: {
    getAll: () => ipcRenderer.invoke('items:get-all'),
    getById: (id: string) => ipcRenderer.invoke('items:get-by-id', id),
    create: (item: any) => ipcRenderer.invoke('items:create', item),
    update: (id: string, updates: any) => ipcRenderer.invoke('items:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('items:delete', id),
    deleteMultiple: (ids: string[]) => ipcRenderer.invoke('items:delete-multiple', ids)
  },
  // 标签操作
  tags: {
    getAll: () => ipcRenderer.invoke('tags:get-all'),
    create: (tag: any) => ipcRenderer.invoke('tags:create', tag),
    delete: (id: string) => ipcRenderer.invoke('tags:delete', id)
  },
  // 设置操作
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (updates: any) => ipcRenderer.invoke('settings:update', updates)
  },
  // 窗口操作
  window: {
    minimize: () => ipcRenderer.invoke('window-minimize'),
    close: () => ipcRenderer.invoke('window-close'),
    checkBoundary: () => ipcRenderer.invoke('window-check-boundary'),
    dock: (position: 'top' | 'bottom' | 'left' | 'right') =>
      ipcRenderer.invoke('window-dock', position),
    undock: () => ipcRenderer.invoke('window-undock'),
    getState: () => ipcRenderer.invoke('window-get-state'),
    startResize: (edge: 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right') =>
      ipcRenderer.invoke('window-start-resize', edge),
    onDocked: (callback: (position: 'top' | 'bottom' | 'left' | 'right') => void) => {
      ipcRenderer.on('window-docked', (_event, position) => callback(position))
    },
    onUndocked: (callback: () => void) => {
      ipcRenderer.on('window-undocked', () => callback())
    },
    onBoundaryCheck: (
      callback: (boundary: {
        near: boolean
        position: 'top' | 'bottom' | 'left' | 'right' | null
      }) => void
    ) => {
      ipcRenderer.on('window-boundary-check', (_event, boundary) => callback(boundary))
    },
    sendMouseUp: () => {
      ipcRenderer.send('window-mouse-up')
    }
  },
  // 数据导入导出
  data: {
    export: () => ipcRenderer.invoke('data:export'),
    import: (data: any) => ipcRenderer.invoke('data:import', data)
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
