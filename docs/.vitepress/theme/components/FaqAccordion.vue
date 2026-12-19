<script setup lang="ts">
import { ref } from 'vue'

export interface FaqItem {
  q: string
  a: string
}

defineProps<{
  items: FaqItem[]
}>()

const openIndex = ref<number | null>(0)

function toggle(idx: number) {
  openIndex.value = openIndex.value === idx ? null : idx
}
</script>

<template>
  <div class="pearl-faq">
    <div v-for="(item, idx) in items" :key="idx" class="faq-item" :class="{ open: openIndex === idx }">
      <button type="button" class="faq-trigger" :aria-expanded="openIndex === idx" @click="toggle(idx)">
        <span class="faq-q">{{ item.q }}</span>
        <span class="faq-icon">{{ openIndex === idx ? '−' : '+' }}</span>
      </button>
      <div v-if="openIndex === idx" class="faq-body">
        <p>{{ item.a }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pearl-faq {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.faq-item {
  background: #ffffff;
  border: 1px solid var(--border-soft);
  border-radius: 16px;
  overflow: hidden;
  transition: border-color 0.2s ease;
}

.faq-item.open {
  border-color: rgba(114, 156, 244, 0.45);
}

.faq-trigger {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.faq-q {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.5;
}

.faq-icon {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #f2f5fd;
  color: #5a82e6;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.faq-body {
  padding: 0 20px 18px;
  font-size: 14.5px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.faq-body p {
  margin: 0;
}
</style>
