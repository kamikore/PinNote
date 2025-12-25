<template>
  <div class="title-bar" @mousedown="handleMouseDown" @mouseup="handleMouseUp">
    <div class="title-bar-brand">
      <img :src="logo" alt="PinNote" class="logo" />
      <span class="app-title">PinNote</span>
    </div>
    <div class="title-bar-actions">
      <button class="title-bar-btn" title="最小化" @click="handleMinimize">−</button>
      <button class="title-bar-btn" title="关闭" @click="handleClose">×</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import logo from '../assets/logo.svg'

/**
 * 处理鼠标按下事件（用于拖动窗口）
 * 注意：通过 CSS -webkit-app-region: drag 实现拖动
 */
const handleMouseDown = (): void => {
  // 拖动由 CSS 处理，这里可以添加其他逻辑
}

/**
 * 处理鼠标释放事件
 */
const handleMouseUp = (): void => {
  // 通知主进程鼠标释放，用于检测是否需要停靠
  window.api.window.sendMouseUp()
}

/**
 * 最小化窗口
 */
const handleMinimize = async (): Promise<void> => {
  await window.api.window.minimize()
}

/**
 * 关闭窗口
 */
const handleClose = async (): Promise<void> => {
  await window.api.window.close()
}
</script>

<style scoped>
.title-bar {
  height: 48px;
  background: var(--ev-c-black);
  border-bottom: 1px solid var(--ev-c-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  cursor: move;
  user-select: none;
  -webkit-app-region: drag;
}

.title-bar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.app-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--ev-c-text-inverse);
  letter-spacing: -0.01em;
}

.title-bar-actions {
  display: flex;
  gap: 4px;
  -webkit-app-region: no-drag;
}

.title-bar-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--ev-c-text-inverse);
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 300;
  opacity: 0.8;
  transition: all 0.15s ease;
  -webkit-app-region: no-drag;
}

.title-bar-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  opacity: 1;
}

.title-bar-btn:active {
  background: rgba(255, 255, 255, 0.15);
}
</style>
