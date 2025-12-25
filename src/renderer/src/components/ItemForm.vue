<template>
  <div v-if="show" class="item-form-overlay" @click.self="handleClose">
    <div class="item-form" @click.stop>
      <div class="form-header">
        <h3>{{ editingItem ? '编辑事项' : '新建事项' }}</h3>
        <button class="close-btn" @click="handleClose">×</button>
      </div>
      <form class="form-content" @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>类型</label>
          <select v-model="formData.type" class="form-input">
            <option value="todo">待办事项</option>
            <option value="note">备忘录</option>
            <option value="calendar">日历活动</option>
            <option value="alarm">闹钟</option>
          </select>
        </div>
        <div class="form-group">
          <label>标题 <span class="required">*</span></label>
          <input
            v-model="formData.title"
            type="text"
            class="form-input"
            placeholder="请输入标题"
            required
          />
        </div>
        <div class="form-group">
          <label>描述</label>
          <textarea
            v-model="formData.description"
            class="form-input"
            rows="3"
            placeholder="请输入描述（可选）"
          ></textarea>
        </div>
        <div v-if="formData.type === 'todo'" class="form-group">
          <label>截止日期</label>
          <input
            v-model="dueDateInput"
            type="date"
            class="form-input"
            @change="handleDueDateChange"
          />
        </div>
        <div v-if="formData.type === 'todo'" class="form-group">
          <label>优先级</label>
          <select v-model="formData.priority" class="form-input">
            <option :value="undefined">无</option>
            <option value="low">低</option>
            <option value="medium">中</option>
            <option value="high">高</option>
          </select>
        </div>
        <div v-if="formData.type === 'calendar'" class="form-group">
          <label>开始时间</label>
          <input
            v-model="startTimeInput"
            type="datetime-local"
            class="form-input"
            @change="handleStartTimeChange"
          />
        </div>
        <div v-if="formData.type === 'calendar'" class="form-group">
          <label>结束时间</label>
          <input
            v-model="endTimeInput"
            type="datetime-local"
            class="form-input"
            @change="handleEndTimeChange"
          />
        </div>
        <div v-if="formData.type === 'alarm'" class="form-group">
          <label>提醒时间</label>
          <input
            v-model="reminderTimeInput"
            type="datetime-local"
            class="form-input"
            @change="handleReminderTimeChange"
          />
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" @click="handleClose">取消</button>
          <button type="submit" class="btn btn-primary">保存</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, toRaw } from 'vue'
import { useItemsStore } from '../stores/items'
import type { Item } from '../types'
import dayjs from 'dayjs'

const props = defineProps<{
  show: boolean
  item?: Item | null
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const itemsStore = useItemsStore()

const formData = ref<Partial<Item>>({
  type: 'todo',
  title: '',
  description: '',
  priority: undefined,
  dueDate: undefined,
  startTime: undefined,
  endTime: undefined,
  reminderTime: undefined
})

const dueDateInput = ref('')
const startTimeInput = ref('')
const endTimeInput = ref('')
const reminderTimeInput = ref('')

const editingItem = computed(() => props.item)

// 函数定义 - 使用函数声明方式，避免暂时性死区问题
function resetForm(): void {
  formData.value = {
    type: 'todo',
    title: '',
    description: '',
    priority: undefined,
    dueDate: undefined,
    startTime: undefined,
    endTime: undefined,
    reminderTime: undefined
  }
  dueDateInput.value = ''
  startTimeInput.value = ''
  endTimeInput.value = ''
  reminderTimeInput.value = ''
}

function handleDueDateChange(e: Event): void {
  const target = e.target as HTMLInputElement
  if (target.value) {
    formData.value.dueDate = dayjs(target.value).valueOf()
  } else {
    formData.value.dueDate = undefined
  }
}

function handleStartTimeChange(e: Event): void {
  const target = e.target as HTMLInputElement
  if (target.value) {
    formData.value.startTime = dayjs(target.value).valueOf()
  } else {
    formData.value.startTime = undefined
  }
}

function handleEndTimeChange(e: Event): void {
  const target = e.target as HTMLInputElement
  if (target.value) {
    formData.value.endTime = dayjs(target.value).valueOf()
  } else {
    formData.value.endTime = undefined
  }
}

function handleReminderTimeChange(e: Event): void {
  const target = e.target as HTMLInputElement
  if (target.value) {
    formData.value.reminderTime = dayjs(target.value).valueOf()
  } else {
    formData.value.reminderTime = undefined
  }
}

async function handleSubmit(): Promise<void> {
  if (!formData.value.title) {
    alert('请输入标题')
    return
  }

  // 将响应式对象转换为普通对象，避免 IPC 序列化错误
  const plainData = toRaw(formData.value)

  if (editingItem.value) {
    // 更新事项
    await itemsStore.updateItem(editingItem.value.id, plainData)
  } else {
    // 创建事项
    await itemsStore.createItem(plainData as Omit<Item, 'id' | 'createdAt' | 'updatedAt'>)
  }

  emit('saved')
  handleClose()
}

function handleClose(): void {
  emit('close')
}

// 监听编辑项变化，填充表单
watch(
  () => props.item,
  (item) => {
    if (item) {
      formData.value = {
        type: item.type,
        title: item.title,
        description: item.description || '',
        priority: item.priority,
        dueDate: item.dueDate,
        startTime: item.startTime,
        endTime: item.endTime,
        reminderTime: item.reminderTime
      }

      // 填充日期时间输入
      if (item.dueDate) {
        dueDateInput.value = dayjs(item.dueDate).format('YYYY-MM-DD')
      }
      if (item.startTime) {
        startTimeInput.value = dayjs(item.startTime).format('YYYY-MM-DDTHH:mm')
      }
      if (item.endTime) {
        endTimeInput.value = dayjs(item.endTime).format('YYYY-MM-DDTHH:mm')
      }
      if (item.reminderTime) {
        reminderTimeInput.value = dayjs(item.reminderTime).format('YYYY-MM-DDTHH:mm')
      }
    } else {
      resetForm()
    }
  },
  { immediate: true }
)

// 监听显示状态，重置表单
watch(
  () => props.show,
  (show) => {
    if (!show) {
      resetForm()
    }
  }
)
</script>

<style scoped>
.item-form-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(2px);
}

.item-form {
  background: var(--ev-c-white);
  border: 1px solid var(--ev-c-border);
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid var(--ev-c-border);
}

.form-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--ev-c-text-1);
  letter-spacing: -0.01em;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--ev-c-text-2);
  cursor: pointer;
  border-radius: 4px;
  font-size: 20px;
  line-height: 1;
  transition: all 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: var(--ev-c-gray-100);
  color: var(--ev-c-text-1);
}

.form-content {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: var(--ev-c-text-1);
  margin-bottom: 8px;
}

.required {
  color: #dc2626;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  background: var(--ev-c-white);
  border: 1px solid var(--ev-c-border);
  border-radius: 6px;
  color: var(--ev-c-text-1);
  font-size: 14px;
  font-family: inherit;
  transition: all 0.15s ease;
}

.form-input:focus {
  outline: none;
  border-color: var(--ev-c-black);
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.05);
}

.form-input::placeholder {
  color: var(--ev-c-text-3);
}

textarea.form-input {
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--ev-c-border);
}

.btn {
  padding: 10px 24px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
}

.btn-secondary {
  background: transparent;
  color: var(--ev-c-text-1);
  border: 1px solid var(--ev-c-border);
}

.btn-secondary:hover {
  background: var(--ev-c-gray-50);
  border-color: var(--ev-c-border-hover);
}

.btn-primary {
  background: var(--ev-c-black);
  color: var(--ev-c-white);
  border: 1px solid var(--ev-c-black);
}

.btn-primary:hover {
  background: var(--ev-c-gray-900);
  border-color: var(--ev-c-gray-900);
}

.btn-primary:active {
  transform: translateY(1px);
}
</style>
