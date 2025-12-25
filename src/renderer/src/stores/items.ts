import { defineStore } from 'pinia'
import { ref, computed, toRaw } from 'vue'
import type { Item } from '../types'

/**
 * 事项管理 Store
 */
export const useItemsStore = defineStore('items', () => {
  const items = ref<Item[]>([])
  const loading = ref(false)

  /**
   * 获取所有事项
   */
  const fetchItems = async (): Promise<void> => {
    loading.value = true
    try {
      items.value = await window.api.items.getAll()
    } catch (error) {
      console.error('获取事项失败:', error)
    } finally {
      loading.value = false
    }
  }

  /**
   * 创建事项
   */
  const createItem = async (
    item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Item | null> => {
    try {
      // 将响应式对象转换为普通对象，避免 IPC 序列化错误
      const plainItem = toRaw(item)
      const newItem = await window.api.items.create(plainItem)
      items.value.push(newItem)
      return newItem
    } catch (error) {
      console.error('创建事项失败:', error)
      return null
    }
  }

  /**
   * 更新事项
   */
  const updateItem = async (
    id: string,
    updates: Partial<Omit<Item, 'id' | 'createdAt'>>
  ): Promise<Item | null> => {
    try {
      // 将响应式对象转换为普通对象，避免 IPC 序列化错误
      const plainUpdates = toRaw(updates)
      const updated = await window.api.items.update(id, plainUpdates)
      if (updated) {
        const index = items.value.findIndex((item) => item.id === id)
        if (index !== -1) {
          items.value[index] = updated
        }
      }
      return updated
    } catch (error) {
      console.error('更新事项失败:', error)
      return null
    }
  }

  /**
   * 删除事项
   */
  const deleteItem = async (id: string): Promise<boolean> => {
    try {
      const success = await window.api.items.delete(id)
      if (success) {
        items.value = items.value.filter((item) => item.id !== id)
      }
      return success
    } catch (error) {
      console.error('删除事项失败:', error)
      return false
    }
  }

  /**
   * 批量删除事项
   */
  const deleteItems = async (ids: string[]): Promise<number> => {
    try {
      const count = await window.api.items.deleteMultiple(ids)
      if (count > 0) {
        items.value = items.value.filter((item) => !ids.includes(item.id))
      }
      return count
    } catch (error) {
      console.error('批量删除事项失败:', error)
      return 0
    }
  }

  /**
   * 切换待办事项完成状态
   */
  const toggleTodo = async (id: string): Promise<void> => {
    const item = items.value.find((item) => item.id === id)
    if (item && item.type === 'todo') {
      await updateItem(id, { completed: !item.completed })
    }
  }

  // 计算属性
  const todos = computed(() => items.value.filter((item) => item.type === 'todo'))
  const notes = computed(() => items.value.filter((item) => item.type === 'note'))
  const calendarEvents = computed(() => items.value.filter((item) => item.type === 'calendar'))
  const alarms = computed(() => items.value.filter((item) => item.type === 'alarm'))

  const incompleteTodos = computed(() =>
    todos.value.filter((item) => !item.completed || item.completed === undefined)
  )
  const completedTodos = computed(() => todos.value.filter((item) => item.completed === true))

  return {
    items,
    loading,
    todos,
    notes,
    calendarEvents,
    alarms,
    incompleteTodos,
    completedTodos,
    fetchItems,
    createItem,
    updateItem,
    deleteItem,
    deleteItems,
    toggleTodo
  }
})

