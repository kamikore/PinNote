import ElectronStore from 'electron-store'
import { Item, Tag, Settings } from '../renderer/src/types'

// 处理 ES 模块在 CommonJS 环境中的兼容性
// 在编译后的 CommonJS 代码中，ES 模块的默认导出需要通过 .default 访问
const Store = (ElectronStore as any).default || ElectronStore

/**
 * 数据库管理类
 */
export class Database {
  private itemsStore: Store<{ items: Item[] }>
  private tagsStore: Store<{ tags: Tag[] }>
  private settingsStore: Store<{ settings: Settings }>

  constructor() {
    this.itemsStore = new Store<{ items: Item[] }>({
      name: 'items',
      defaults: {
        items: []
      }
    })

    this.tagsStore = new Store<{ tags: Tag[] }>({
      name: 'tags',
      defaults: {
        tags: []
      }
    })

    this.settingsStore = new Store<{ settings: Settings }>({
      name: 'settings',
      defaults: {
        settings: {
          window: {
            width: 400,
            height: 600,
            opacity: 1,
            alwaysOnTop: true
          },
          reminder: {
            enabled: true,
            sound: true,
            advanceMinutes: [15, 60, 1440] // 15分钟、1小时、1天
          },
          appearance: {
            theme: 'light'
          }
        }
      }
    })
  }

  // ========== 事项操作 ==========

  /**
   * 获取所有事项
   */
  getAllItems(): Item[] {
    return this.itemsStore.get('items', [])
  }

  /**
   * 根据ID获取事项
   */
  getItemById(id: string): Item | undefined {
    const items = this.getAllItems()
    return items.find((item) => item.id === id)
  }

  /**
   * 创建事项
   */
  createItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>): Item {
    const newItem: Item = {
      ...item,
      id: this.generateId(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    const items = this.getAllItems()
    items.push(newItem)
    this.itemsStore.set('items', items)

    return newItem
  }

  /**
   * 更新事项
   */
  updateItem(id: string, updates: Partial<Omit<Item, 'id' | 'createdAt'>>): Item | null {
    const items = this.getAllItems()
    const index = items.findIndex((item) => item.id === id)

    if (index === -1) {
      return null
    }

    items[index] = {
      ...items[index],
      ...updates,
      updatedAt: Date.now()
    }

    this.itemsStore.set('items', items)
    return items[index]
  }

  /**
   * 删除事项
   */
  deleteItem(id: string): boolean {
    const items = this.getAllItems()
    const filtered = items.filter((item) => item.id !== id)

    if (filtered.length === items.length) {
      return false
    }

    this.itemsStore.set('items', filtered)
    return true
  }

  /**
   * 批量删除事项
   */
  deleteItems(ids: string[]): number {
    const items = this.getAllItems()
    const filtered = items.filter((item) => !ids.includes(item.id))
    const deletedCount = items.length - filtered.length

    if (deletedCount > 0) {
      this.itemsStore.set('items', filtered)
    }

    return deletedCount
  }

  // ========== 标签操作 ==========

  /**
   * 获取所有标签
   */
  getAllTags(): Tag[] {
    return this.tagsStore.get('tags', [])
  }

  /**
   * 创建标签
   */
  createTag(tag: Omit<Tag, 'id' | 'createdAt'>): Tag {
    const newTag: Tag = {
      ...tag,
      id: this.generateId(),
      createdAt: Date.now()
    }

    const tags = this.getAllTags()
    tags.push(newTag)
    this.tagsStore.set('tags', tags)

    return newTag
  }

  /**
   * 删除标签
   */
  deleteTag(id: string): boolean {
    const tags = this.getAllTags()
    const filtered = tags.filter((tag) => tag.id !== id)

    if (filtered.length === tags.length) {
      return false
    }

    this.tagsStore.set('tags', filtered)
    return true
  }

  // ========== 设置操作 ==========

  /**
   * 获取设置
   */
  getSettings(): Settings {
    return this.settingsStore.get('settings')
  }

  /**
   * 更新设置
   */
  updateSettings(updates: Partial<Settings>): Settings {
    const current = this.getSettings()
    const updated = {
      ...current,
      ...updates,
      window: { ...current.window, ...updates.window },
      reminder: { ...current.reminder, ...updates.reminder },
      appearance: { ...current.appearance, ...updates.appearance }
    }

    this.settingsStore.set('settings', updated)
    return updated
  }

  // ========== 工具方法 ==========

  /**
   * 生成唯一ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * 导出数据
   */
  exportData(): { items: Item[]; tags: Tag[]; settings: Settings } {
    return {
      items: this.getAllItems(),
      tags: this.getAllTags(),
      settings: this.getSettings()
    }
  }

  /**
   * 导入数据
   */
  importData(data: { items?: Item[]; tags?: Tag[]; settings?: Settings }): void {
    if (data.items) {
      this.itemsStore.set('items', data.items)
    }
    if (data.tags) {
      this.tagsStore.set('tags', data.tags)
    }
    if (data.settings) {
      this.settingsStore.set('settings', data.settings)
    }
  }
}

