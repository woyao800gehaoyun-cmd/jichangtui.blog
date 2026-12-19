<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'

interface SearchResultItem {
  url: string
  excerpt: string
  meta?: { title?: string }
}

const isOpen = ref(false)
const query = ref('')
const results = ref<SearchResultItem[]>([])
const loading = ref(false)
const errorMsg = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

let pagefindModule: {
  search: (q: string) => Promise<{ results: Array<{ data: () => Promise<SearchResultItem> }> }>
} | null = null

async function loadPagefind() {
  if (pagefindModule) return pagefindModule
  try {
    const path = '/pagefind/pagefind.js'
    pagefindModule = await import(/* @vite-ignore */ path)
    return pagefindModule
  } catch {
    errorMsg.value = '站内全文搜索索引仅在生产构建（npm run build && npm run preview）后可用。'
    return null
  }
}

async function runSearch(q: string) {
  const trimmed = q.trim()
  if (!trimmed) {
    results.value = []
    errorMsg.value = ''
    return
  }
  loading.value = true
  errorMsg.value = ''
  try {
    const pf = await loadPagefind()
    if (!pf) {
      loading.value = false
      return
    }
    const res = await pf.search(trimmed)
    const top = res.results.slice(0, 10)
    const hydrated = await Promise.all(top.map((item) => item.data()))
    results.value = hydrated
  } catch {
    errorMsg.value = '搜索请求异常，请刷新页面重试。'
  } finally {
    loading.value = false
  }
}

let timer: ReturnType<typeof setTimeout> | null = null
watch(query, (val) => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => runSearch(val), 180)
})

function openModal() {
  isOpen.value = true
  nextTick(() => inputRef.value?.focus())
}

function closeModal() {
  isOpen.value = false
}

function onKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (isOpen.value) closeModal()
    else openModal()
  } else if (e.key === 'Escape' && isOpen.value) {
    closeModal()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="pearl-search-wrap">
    <button type="button" class="pearl-search-trigger" aria-label="站内搜索" @click="openModal">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" stroke-linecap="round" />
      </svg>
      <span class="trigger-text">搜索机场 / 客户端 / 协议</span>
      <kbd class="trigger-kbd">Ctrl K</kbd>
    </button>

    <Teleport to="body">
      <div v-if="isOpen" class="pearl-search-overlay" @click.self="closeModal">
        <div class="pearl-search-dialog" role="dialog" aria-modal="true" aria-label="站内全文搜索">
          <div class="pearl-search-head">
            <input
              ref="inputRef"
              v-model="query"
              type="search"
              class="pearl-search-input"
              placeholder="输入关键词：边缘节点、光年梯、Clash Verge Rev、IEPL、原生IP..."
              autocomplete="off"
            />
            <button type="button" class="pearl-search-close" @click="closeModal">ESC</button>
          </div>

          <div class="pearl-search-body">
            <p v-if="errorMsg" class="pearl-search-state">{{ errorMsg }}</p>
            <p v-else-if="loading" class="pearl-search-state">正在检索中文索引...</p>
            <div v-else-if="!query.trim()" class="pearl-search-hints">
              <div class="hint-title">热门检索词</div>
              <div class="hint-tags">
                <button v-for="kw in ['边缘节点', '光年梯', 'Clash Verge Rev', 'Shadowrocket', 'IEPL', 'Hysteria2', '原生IP', '流量倍率']" :key="kw" type="button" class="pearl-pill" @click="query = kw">
                  {{ kw }}
                </button>
              </div>
            </div>
            <p v-else-if="results.length === 0" class="pearl-search-state">
              未找到与「{{ query }}」匹配的页面，可尝试更短的关键词。
            </p>
            <ul v-else class="pearl-search-list">
              <li v-for="item in results" :key="item.url" class="pearl-search-item">
                <a :href="item.url" @click="closeModal">
                  <div class="item-title">{{ item.meta?.title || item.url }}</div>
                  <div class="item-excerpt" v-html="item.excerpt"></div>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.pearl-search-wrap {
  display: flex;
  align-items: center;
  margin-right: 12px;
}

.pearl-search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--border-soft);
  background: rgba(255, 255, 255, 0.88);
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
}

.pearl-search-trigger:hover {
  border-color: var(--accent-blue);
  color: var(--text-main);
}

.trigger-kbd {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 6px;
  background: #f2f4fa;
  border: 1px solid var(--border-soft);
  color: var(--text-secondary);
}

@media (max-width: 960px) {
  .trigger-text,
  .trigger-kbd {
    display: none;
  }
  .pearl-search-trigger {
    width: 36px;
    padding: 0;
    justify-content: center;
  }
}

.pearl-search-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(32, 36, 56, 0.42);
  backdrop-filter: blur(6px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 72px 16px 24px;
}

.pearl-search-dialog {
  width: 100%;
  max-width: 680px;
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid var(--border-soft);
  box-shadow: 0 24px 60px rgba(32, 36, 56, 0.18);
  overflow: hidden;
}

.pearl-search-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-soft);
}

.pearl-search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 15px;
  color: var(--text-main);
  background: transparent;
}

.pearl-search-close {
  border: 1px solid var(--border-soft);
  background: #f8f9fc;
  color: var(--text-secondary);
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
}

.pearl-search-body {
  max-height: 62vh;
  overflow-y: auto;
  padding: 16px;
}

.pearl-search-state {
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
  padding: 20px 0;
}

.hint-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.hint-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hint-tags button {
  cursor: pointer;
}

.pearl-search-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pearl-search-item a {
  display: block;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--border-soft);
  text-decoration: none;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.pearl-search-item a:hover {
  border-color: var(--accent-blue);
  background: #f8faff;
}

.item-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 4px;
}

.item-excerpt {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.item-excerpt :deep(mark) {
  background: var(--accent-lavender);
  color: #4f35a6;
  padding: 0 3px;
  border-radius: 4px;
}
</style>
