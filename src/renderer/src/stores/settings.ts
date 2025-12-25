import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Settings } from '../types'

/**
 * 设置管理 Store
 */
export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<Settings>({
    window: {
      width: 400,
      height: 600,
      opacity: 1,
      alwaysOnTop: true
    },
    reminder: {
      enabled: true,
      sound: true,
      advanceMinutes: [15, 60, 1440]
    },
    appearance: {
      theme: 'light'
    }
  })

  /**
   * 获取设置
   */
  const fetchSettings = async (): Promise<void> => {
    try {
      settings.value = await window.api.settings.get()
    } catch (error) {
      console.error('获取设置失败:', error)
    }
  }

  /**
   * 更新设置
   */
  const updateSettings = async (updates: Partial<Settings>): Promise<void> => {
    try {
      settings.value = await window.api.settings.update(updates)
    } catch (error) {
      console.error('更新设置失败:', error)
    }
  }

  return {
    settings,
    fetchSettings,
    updateSettings
  }
})



