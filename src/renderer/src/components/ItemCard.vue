<template>
  <div class="item-card" :class="{ completed: item.completed }">
    <div class="item-header">
      <div class="item-title-row">
        <input
          v-if="item.type === 'todo'"
          type="checkbox"
          :checked="item.completed"
          @change="handleToggle"
          class="item-checkbox"
        />
        <h3 class="item-title">{{ item.title }}</h3>
      </div>
      <div class="item-actions">
        <button class="item-action-btn" @click="handleEdit" title="编辑">✎</button>
        <button class="item-action-btn" @click="handleDelete" title="删除">×</button>
      </div>
    </div>
    <div v-if="item.description" class="item-description">{{ item.description }}</div>
    <div class="item-meta">
      <span v-if="item.type === 'todo' && item.dueDate" class="item-meta-item">
        📅 {{ formatDate(item.dueDate) }}
      </span>
      <span v-if="item.priority" class="item-meta-item priority" :class="`priority-${item.priority}`">
        {{ getPriorityText(item.priority) }}
      </span>
      <span v-if="item.type === 'calendar' && item.startTime" class="item-meta-item">
        🕐 {{ formatDateTime(item.startTime) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import type { Item, Priority } from '../types'

const props = defineProps<{
  item: Item
}>()

const emit = defineEmits<{
  toggle: [id: string]
  edit: [item: Item]
  delete: [id: string]
}>()

const handleToggle = (): void => {
  emit('toggle', props.item.id)
}

const handleEdit = (): void => {
  emit('edit', props.item)
}

const handleDelete = (): void => {
  emit('delete', props.item.id)
}

const formatDate = (timestamp: number): string => {
  return dayjs(timestamp).format('YYYY-MM-DD')
}

const formatDateTime = (timestamp: number): string => {
  return dayjs(timestamp).format('YYYY-MM-DD HH:mm')
}

const getPriorityText = (priority: Priority): string => {
  const map = {
    low: '低',
    medium: '中',
    high: '高'
  }
  return map[priority]
}
</script>

<style scoped>
.item-card {
  background: var(--ev-c-white);
  border: 1px solid var(--ev-c-border);
  border-radius: 6px;
  padding: 16px;
  transition: all 0.15s ease;
  cursor: pointer;
}

.item-card:hover {
  border-color: var(--ev-c-border-hover);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.item-card.completed {
  opacity: 0.6;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.item-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.item-checkbox {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: var(--ev-c-black);
}

.item-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--ev-c-text-1);
  margin: 0;
  flex: 1;
  line-height: 1.4;
}

.item-card.completed .item-title {
  text-decoration: line-through;
  color: var(--ev-c-text-3);
}

.item-actions {
  display: flex;
  gap: 4px;
}

.item-action-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: var(--ev-c-text-2);
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: all 0.15s ease;
}

.item-action-btn:hover {
  background: var(--ev-c-gray-100);
  color: var(--ev-c-text-1);
}

.item-description {
  font-size: 13px;
  color: var(--ev-c-text-2);
  margin-bottom: 10px;
  line-height: 1.5;
}

.item-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.item-meta-item {
  font-size: 11px;
  color: var(--ev-c-text-2);
  padding: 4px 8px;
  background: var(--ev-c-gray-100);
  border-radius: 4px;
  font-weight: 500;
}

.item-meta-item.priority {
  font-weight: 600;
}

.item-meta-item.priority-low {
  background: #f0fdf4;
  color: #166534;
}

.item-meta-item.priority-medium {
  background: #fffbeb;
  color: #92400e;
}

.item-meta-item.priority-high {
  background: #fef2f2;
  color: #991b1b;
}
</style>

