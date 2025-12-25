/**
 * 事项类型
 */
export type ItemType = 'todo' | 'note' | 'calendar' | 'alarm'

/**
 * 优先级
 */
export type Priority = 'low' | 'medium' | 'high'

/**
 * 重复规则
 */
export interface RepeatRule {
  type: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'weekdays' | 'weekends' | 'custom'
  interval?: number // 间隔（如每2天）
  daysOfWeek?: number[] // 自定义：周几（0-6，0为周日）
  endDate?: number // 结束日期时间戳
}

/**
 * 事项数据接口
 */
export interface Item {
  id: string // UUID
  type: ItemType
  title: string
  description?: string
  createdAt: number // 时间戳
  updatedAt: number
  completed?: boolean // 待办事项专用
  priority?: Priority
  dueDate?: number // 截止日期时间戳
  startTime?: number // 日历活动开始时间
  endTime?: number // 日历活动结束时间
  repeatRule?: RepeatRule
  reminderTime?: number // 提醒时间戳
  tags?: string[] // 标签数组
  metadata?: Record<string, any> // 扩展字段
}

/**
 * 标签接口
 */
export interface Tag {
  id: string
  name: string
  color?: string
  createdAt: number
}

/**
 * 窗口设置
 */
export interface WindowSettings {
  width: number
  height: number
  x?: number
  y?: number
  opacity: number
  alwaysOnTop: boolean
}

/**
 * 提醒设置
 */
export interface ReminderSettings {
  enabled: boolean
  sound: boolean
  advanceMinutes: number[] // 提前提醒时间（分钟）
}

/**
 * 外观设置
 */
export interface AppearanceSettings {
  theme: 'light' | 'dark'
}

/**
 * 应用设置
 */
export interface Settings {
  window: WindowSettings
  reminder: ReminderSettings
  appearance: AppearanceSettings
}

