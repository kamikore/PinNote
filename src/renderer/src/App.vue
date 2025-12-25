<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useItemsStore } from './stores/items'
import { useSettingsStore } from './stores/settings'
import TitleBar from './components/TitleBar.vue'
import ItemList from './components/ItemList.vue'
import AddItemButton from './components/AddItemButton.vue'
import ItemForm from './components/ItemForm.vue'
import type { Item } from './types'

const itemsStore = useItemsStore()
const settingsStore = useSettingsStore()

const showItemForm = ref(false)
const editingItem = ref<Item | null>(null)
const isDocked = ref(false)

/**
 * 处理添加事项按钮点击
 */
const handleAddItem = (): void => {
  editingItem.value = null
  showItemForm.value = true
}

/**
 * 处理编辑事项
 */
const handleEditItem = (item: Item): void => {
  editingItem.value = item
  showItemForm.value = true
}

/**
 * 处理表单关闭
 */
const handleFormClose = (): void => {
  showItemForm.value = false
  editingItem.value = null
}

/**
 * 处理表单保存
 */
const handleFormSaved = async (): Promise<void> => {
  await itemsStore.fetchItems()
}

/**
 * 监听窗口停靠状态
 */
const handleWindowDocked = (position: 'top' | 'bottom' | 'left' | 'right'): void => {
  isDocked.value = true
}

const handleWindowUndocked = (): void => {
  isDocked.value = false
}

/**
 * 处理调整大小开始
 */
const handleResizeStart = async (
  edge: 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right',
  event: MouseEvent
): Promise<void> => {
  event.preventDefault()
  event.stopPropagation()
  if (!isDocked.value) {
    await window.api.window.startResize(edge)
  }
}

onMounted(async () => {
  // 加载数据和设置
  await Promise.all([itemsStore.fetchItems(), settingsStore.fetchSettings()])

  // 监听窗口状态
  window.api.window.onDocked(handleWindowDocked)
  window.api.window.onUndocked(handleWindowUndocked)

  // 获取初始窗口状态
  const state = await window.api.window.getState()
  isDocked.value = state.isDocked

  // 监听边界检测事件
  window.api.window.onBoundaryCheck((boundary) => {
    if (boundary.near && boundary.position) {
      // 可以在这里显示视觉提示
      // 例如：高亮边框、显示提示文字等
      console.log('接近边界:', boundary.position)
    }
  })
})
</script>

<template>
  <div class="app-container">
    <!-- 调整大小的边框区域 -->
    <div
      class="resize-border resize-top"
      @mousedown="handleResizeStart('top', $event)"
    ></div>
    <div
      class="resize-border resize-bottom"
      @mousedown="handleResizeStart('bottom', $event)"
    ></div>
    <div
      class="resize-border resize-left"
      @mousedown="handleResizeStart('left', $event)"
    ></div>
    <div
      class="resize-border resize-right"
      @mousedown="handleResizeStart('right', $event)"
    ></div>
    <div
      class="resize-border resize-top-left"
      @mousedown="handleResizeStart('top-left', $event)"
    ></div>
    <div
      class="resize-border resize-top-right"
      @mousedown="handleResizeStart('top-right', $event)"
    ></div>
    <div
      class="resize-border resize-bottom-left"
      @mousedown="handleResizeStart('bottom-left', $event)"
    ></div>
    <div
      class="resize-border resize-bottom-right"
      @mousedown="handleResizeStart('bottom-right', $event)"
    ></div>

    <TitleBar />
    <div class="app-content">
      <ItemList @edit="handleEditItem" />
    </div>
    <div class="app-footer">
      <AddItemButton @click="handleAddItem" />
    </div>
    <ItemForm
      :show="showItemForm"
      :item="editingItem"
      @close="handleFormClose"
      @saved="handleFormSaved"
    />
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--color-background);
  overflow: hidden;
  position: relative;
}

/* 调整大小的边框区域 */
.resize-border {
  position: absolute;
  background: transparent;
  z-index: 1000;
  -webkit-app-region: no-drag;
}

/* 上边框 */
.resize-top {
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  cursor: ns-resize;
}

/* 下边框 */
.resize-bottom {
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  cursor: ns-resize;
}

/* 左边框 */
.resize-left {
  top: 0;
  left: 0;
  bottom: 0;
  width: 4px;
  cursor: ew-resize;
}

/* 右边框 */
.resize-right {
  top: 0;
  right: 0;
  bottom: 0;
  width: 4px;
  cursor: ew-resize;
}

/* 左上角 */
.resize-top-left {
  top: 0;
  left: 0;
  width: 4px;
  height: 4px;
  cursor: nwse-resize;
}

/* 右上角 */
.resize-top-right {
  top: 0;
  right: 0;
  width: 4px;
  height: 4px;
  cursor: nesw-resize;
}

/* 左下角 */
.resize-bottom-left {
  bottom: 0;
  left: 0;
  width: 4px;
  height: 4px;
  cursor: nesw-resize;
}

/* 右下角 */
.resize-bottom-right {
  bottom: 0;
  right: 0;
  width: 4px;
  height: 4px;
  cursor: nwse-resize;
}

.app-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: var(--ev-c-white);
}

.app-footer {
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-top: 1px solid var(--ev-c-border);
  background: var(--ev-c-white);
}
</style>
