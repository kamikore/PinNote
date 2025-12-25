import { ElectronAPI } from '@electron-toolkit/preload'
import { Item, Tag, Settings } from '../renderer/src/types'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      items: {
        getAll: () => Promise<Item[]>
        getById: (id: string) => Promise<Item | undefined>
        create: (item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Item>
        update: (id: string, updates: Partial<Omit<Item, 'id' | 'createdAt'>>) => Promise<Item | null>
        delete: (id: string) => Promise<boolean>
        deleteMultiple: (ids: string[]) => Promise<number>
      }
      tags: {
        getAll: () => Promise<Tag[]>
        create: (tag: Omit<Tag, 'id' | 'createdAt'>) => Promise<Tag>
        delete: (id: string) => Promise<boolean>
      }
      settings: {
        get: () => Promise<Settings>
        update: (updates: Partial<Settings>) => Promise<Settings>
      }
      window: {
        minimize: () => Promise<void>
        close: () => Promise<void>
        checkBoundary: () => Promise<{ near: boolean; position: 'top' | 'bottom' | 'left' | 'right' | null }>
        dock: (position: 'top' | 'bottom' | 'left' | 'right') => Promise<void>
        undock: () => Promise<void>
        getState: () => Promise<{ isDocked: boolean; dockPosition: 'top' | 'bottom' | 'left' | 'right' | null }>
        startResize: (edge: 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right') => Promise<void>
        onDocked: (callback: (position: 'top' | 'bottom' | 'left' | 'right') => void) => void
        onUndocked: (callback: () => void) => void
        onBoundaryCheck: (
          callback: (boundary: {
            near: boolean
            position: 'top' | 'bottom' | 'left' | 'right' | null
          }) => void
        ) => void
        sendMouseUp: () => void
      }
      data: {
        export: () => Promise<{ items: Item[]; tags: Tag[]; settings: Settings }>
        import: (data: { items?: Item[]; tags?: Tag[]; settings?: Settings }) => Promise<boolean>
      }
    }
  }
}
