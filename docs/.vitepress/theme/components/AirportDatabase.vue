<script setup lang="ts">
import { ref, computed } from 'vue'
import { rankedAirports } from '@data/airports'

const query = ref('')
const activeTag = ref('全部')
const page = ref(1)
const pageSize = 6

const allTags = computed(() => {
  const set = new Set<string>(['全部'])
  rankedAirports.forEach((b) => b.categoryTags.forEach((t) => set.add(t)))
  return Array.from(set)
})

const filtered = computed(() => {
  const kw = query.value.trim().toLowerCase()
  return rankedAirports.filter((b) => {
    if (activeTag.value !== '全部' && !b.categoryTags.includes(activeTag.value)) return false
    if (kw) {
      const hay = `${b.name} ${b.slug} ${b.description} ${b.promotionCode} ${b.packages.map((p) => p.name).join(' ')}`.toLowerCase()
      if (!hay.includes(kw)) return false
    }
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const paginated = computed(() => {
  const start = (page.value - 1) * pageSize
  return filtered.value.slice(start, start + pageSize)
})

function selectTag(tag: string) {
  activeTag.value = tag
  page.value = 1
}
</script>

<template>
  <div class="db-shell">
    <div class="db-toolbar pearl-card">
      <input
        v-model="query"
        type="search"
        class="db-search"
        placeholder="全文检索品牌名称、套餐名称、优惠码..."
        @input="page = 1"
      />
      <div class="db-tags">
        <button
          v-for="tag in allTags"
          :key="tag"
          type="button"
          :class="{ active: activeTag === tag }"
          @click="selectTag(tag)"
        >
          {{ tag }}
        </button>
      </div>
    </div>

    <div class="db-grid">
      <article v-for="brand in paginated" :key="brand.id" class="db-card pearl-card">
        <div class="db-card-head">
          <div>
            <span class="pearl-pill">{{ brand.rank ? `推荐榜 #${brand.rank}` : '历史归档' }}</span>
            <h3>
              <a :href="`/airport/${brand.slug}`">{{ brand.name }}</a>
            </h3>
          </div>
          <span class="db-verified">核对：{{ brand.lastVerified || '待核实' }}</span>
        </div>

        <p class="db-desc">{{ brand.description }}</p>

        <div class="db-pkg-preview">
          <div v-for="pkg in brand.packages.slice(0, 3)" :key="pkg.id" class="pkg-line">
            <span class="pkg-name">{{ pkg.name }}</span>
            <span class="pkg-traffic">{{ pkg.trafficLabel }}</span>
            <strong class="pkg-price">{{ pkg.priceLabel }}</strong>
          </div>
          <div v-if="brand.packages.length > 3" class="pkg-more">
            + 其余 {{ brand.packages.length - 3 }} 档套餐（进入档案查看完整报价表）
          </div>
        </div>

        <div class="db-card-foot">
          <a :href="`/airport/${brand.slug}`" class="pearl-btn pearl-btn-primary">查看品牌详情</a>
          <a :href="`/review/${brand.slug}`" class="pearl-btn pearl-btn-secondary">深度评测</a>
        </div>
      </article>
    </div>

    <div v-if="totalPages > 1" class="db-pagination">
      <button type="button" :disabled="page <= 1" @click="page--">上一页</button>
      <span>第 {{ page }} / {{ totalPages }} 页</span>
      <button type="button" :disabled="page >= totalPages" @click="page++">下一页</button>
    </div>
  </div>
</template>

<style scoped>
.db-toolbar {
  padding: 18px;
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.db-search {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid var(--border-soft);
  background: #f8f9fc;
  font-size: 14px;
  color: var(--text-main);
  box-sizing: border-box;
}

.db-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.db-tags button {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-soft);
  background: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
}

.db-tags button.active {
  background: var(--accent-lavender);
  color: #5339a8;
  border-color: rgba(154, 131, 223, 0.45);
}

.db-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.db-card {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.db-card-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

.db-card-head h3 {
  margin: 8px 0 0;
  font-size: 20px;
}

.db-card-head h3 a {
  color: var(--text-main);
  text-decoration: none;
}

.db-verified {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.db-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.db-pkg-preview {
  background: #f8f9fc;
  border: 1px solid var(--border-soft);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pkg-line {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 10px;
  font-size: 13px;
  align-items: center;
}

.pkg-name {
  font-weight: 700;
  color: var(--text-main);
}

.pkg-traffic {
  color: var(--text-secondary);
}

.pkg-price {
  color: #4f78df;
}

.pkg-more {
  font-size: 12px;
  color: var(--text-secondary);
  padding-top: 4px;
  border-top: 1px dashed var(--border-soft);
}

.db-card-foot {
  display: flex;
  gap: 10px;
  margin-top: auto;
}

.db-card-foot .pearl-btn {
  flex: 1;
  min-height: 40px;
}

.db-pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 14px;
}

.db-pagination button {
  padding: 8px 16px;
  border-radius: 10px;
  border: 1px solid var(--border-soft);
  background: #ffffff;
  cursor: pointer;
}

.db-pagination button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (max-width: 820px) {
  .db-grid {
    grid-template-columns: 1fr;
  }
}
</style>
