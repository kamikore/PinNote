<template>
  <div class="item-list">
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="displayItems.length === 0" class="empty-state">
      <div class="empty-icon">📝</div>
      <div class="empty-text">暂无事项</div>
      <div class="empty-hint">点击下方 + 按钮创建新事项</div>
    </div>
    <div v-else class="items-container">
      <ItemCard
        v-for="item in displayItems"
        :key="item.id"
        :item="item"
        @toggle="handleToggle"
        @edit="handleEdit"
        @delete="handleDelete"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useItemsStore } from '../stores/items'
import ItemCard from './ItemCard.vue'
import type { Item } from '../types'

const props = defineProps<{
  filter?: 'all' | 'todo' | 'note' | 'calendar' | 'alarm'
  showCompleted?: boolean
}>()

const itemsStore = useItemsStore()

const loading = computed(() => itemsStore.loading)

const displayItems = computed(() => {
  let items: Item[] = []

  if (props.filter === 'todo') {
    items = props.showCompleted ? itemsStore.todos : itemsStore.incompleteTodos
  } else if (props.filter === 'note') {
    items = itemsStore.notes
  } else if (props.filter === 'calendar') {
    items = itemsStore.calendarEvents
  } else if (props.filter === 'alarm') {
    items = itemsStore.alarms
  } else {
    items = props.showCompleted ? itemsStore.items : itemsStore.incompleteTodos
  }

  // 按更新时间倒序排列
  return items.sort((a, b) => b.updatedAt - a.updatedAt)
})

const handleToggle = async (id: string): Promise<void> => {
  await itemsStore.toggleTodo(id)
}

const handleEdit = (item: Item): void => {
  emit('edit', item)
}

const handleDelete = async (id: string): Promise<void> => {
  if (confirm('确定要删除这个事项吗？')) {
    await itemsStore.deleteItem(id)
  }
}

const emit = defineEmits<{
  edit: [item: Item]
}>()
</script>

<style scoped>
.item-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: var(--ev-c-white);
}

.loading {
  text-align: center;
  padding: 60px 20px;
  color: var(--ev-c-text-2);
  font-size: 14px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.3;
}

.empty-text {
  font-size: 16px;
  font-weight: 500;
  color: var(--ev-c-text-1);
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 13px;
  color: var(--ev-c-text-3);
}

.items-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>

