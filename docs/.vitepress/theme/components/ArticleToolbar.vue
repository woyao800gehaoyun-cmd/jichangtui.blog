<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useData } from 'vitepress'

const route = useRoute()
const { page } = useData()

const progress = ref(0)
const showTop = ref(false)
const copied = ref(false)
const fontSize = ref<'sm' | 'md' | 'lg'>('md')

const labelMap: Record<string, string> = {
  ranking: '机场排行榜',
  airport: '机场数据库',
  review: '机场深度测评',
  comparison: '机场横向对比',
  routes: '线路专题',
  protocols: '协议专题',
  clients: '客户端中心',
  windows: 'Windows',
  macos: 'macOS',
  android: 'Android',
  ios: 'iOS',
  linux: 'Linux',
  ip: 'IP质量专题',
  guides: '机场选购指南',
  knowledge: '网络知识库',
  faq: '常见问题',
  about: '关于本站',
}

const crumbs = computed(() => {
  const parts = route.path.replace(/^\/|\/$/g, '').split('/').filter(Boolean)
  const list: Array<{ text: string; link: string }> = [{ text: '首页', link: '/' }]
  let acc = ''
  parts.forEach((p, idx) => {
    acc += `/${p}`
    const isLast = idx === parts.length - 1
    list.push({
      text: isLast ? page.value.title || labelMap[p] || p : labelMap[p] || p,
      link: isLast ? '' : `${acc}/`,
    })
  })
  return list
})

function updateScroll() {
  const doc = document.documentElement
  const total = doc.scrollHeight - doc.clientHeight
  progress.value = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0
  showTop.value = window.scrollY > 420
}

function setDocFont(size: 'sm' | 'md' | 'lg') {
  fontSize.value = size
  const px = size === 'sm' ? '15px' : size === 'lg' ? '18px' : '16px'
  document.documentElement.style.setProperty('--pearl-doc-font-size', px)
}

async function copyUrl() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', updateScroll, { passive: true })
  updateScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateScroll)
})
</script>

<template>
  <div class="pearl-progress-bar" :style="{ width: `${progress}%` }" aria-hidden="true"></div>

  <div class="pearl-doc-toolbar">
    <nav class="pearl-breadcrumbs" aria-label="面包屑导航">
      <template v-for="(c, idx) in crumbs" :key="idx">
        <a v-if="c.link" :href="c.link">{{ c.text }}</a>
        <span v-else class="crumb-current">{{ c.text }}</span>
        <span v-if="idx < crumbs.length - 1" class="crumb-sep">/</span>
      </template>
    </nav>

    <div class="pearl-toolbar-actions">
      <div class="font-switcher" role="group" aria-label="字号调整">
        <button type="button" :class="{ active: fontSize === 'sm' }" @click="setDocFont('sm')">A-</button>
        <button type="button" :class="{ active: fontSize === 'md' }" @click="setDocFont('md')">标准</button>
        <button type="button" :class="{ active: fontSize === 'lg' }" @click="setDocFont('lg')">A+</button>
      </div>
      <button type="button" class="copy-link-btn" @click="copyUrl">
        {{ copied ? '已复制链接' : '复制本文链接' }}
      </button>
    </div>
  </div>

  <button v-if="showTop" type="button" class="pearl-back-top" aria-label="返回顶部" @click="scrollToTop">
    ↑ 顶部
  </button>
</template>

<style scoped>
.pearl-doc-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  margin-bottom: 20px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--border-soft);
  font-size: 13px;
}

.pearl-breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
}

.pearl-breadcrumbs a {
  color: #5a82e6;
  text-decoration: none;
}

.pearl-breadcrumbs a:hover {
  text-decoration: underline;
}

.crumb-current {
  color: var(--text-main);
  font-weight: 600;
}

.crumb-sep {
  color: #b7bdd0;
}

.pearl-toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.font-switcher {
  display: inline-flex;
  border: 1px solid var(--border-soft);
  border-radius: 999px;
  overflow: hidden;
  background: #f8f9fc;
}

.font-switcher button {
  border: none;
  background: transparent;
  padding: 4px 10px;
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
}

.font-switcher button.active {
  background: var(--accent-lavender);
  color: #5339a8;
  font-weight: 700;
}

.copy-link-btn {
  border: 1px solid var(--border-soft);
  background: #ffffff;
  color: var(--text-main);
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.copy-link-btn:hover {
  border-color: var(--accent-blue);
  color: #4f78df;
}

.pearl-back-top {
  position: fixed;
  right: 22px;
  bottom: 26px;
  z-index: 90;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid var(--border-soft);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  color: var(--text-main);
  font-size: 13px;
  font-weight: 700;
  box-shadow: var(--shadow-soft);
  cursor: pointer;
}

.pearl-back-top:hover {
  border-color: var(--accent-blue);
  color: #4f78df;
}
</style>
