<template>
  <button class="add-item-btn" @click="handleClick" title="添加事项">
    <span class="add-icon">+</span>
  </button>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  click: []
}>()

const handleClick = (): void => {
  emit('click')
}
</script>

<style scoped>
.add-item-btn {
  width: 48px;
  height: 48px;
  border: 2px solid var(--ev-c-black);
  background: var(--ev-c-black);
  color: var(--ev-c-white);
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 300;
  transition: all 0.15s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.add-item-btn:hover {
  background: var(--ev-c-gray-900);
  border-color: var(--ev-c-gray-900);
  transform: scale(1.05);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.add-item-btn:active {
  transform: scale(0.95);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.add-icon {
  line-height: 1;
}
</style>

