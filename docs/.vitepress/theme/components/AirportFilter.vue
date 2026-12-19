<script setup lang="ts">
import { ref, computed } from 'vue'
import { activeRankedAirports } from '@data/airports'

const search = ref('')
const billingCycle = ref('all')
const platform = ref('all')
const routeFilter = ref('all')
const protocolFilter = ref('all')
const maxPrice = ref<number>(200)
const minTraffic = ref<number>(0)

const filteredAirports = computed(() => {
  return activeRankedAirports.filter((brand) => {
    const kw = search.value.trim().toLowerCase()
    if (kw) {
      const hay = `${brand.name} ${brand.slug} ${brand.tagline} ${brand.promotionCode} ${brand.categoryTags.join(' ')}`.toLowerCase()
      if (!hay.includes(kw)) return false
    }
    if (billingCycle.value !== 'all' && !brand.billingCycles.includes(billingCycle.value as 'monthly' | 'yearly' | 'one-time')) {
      return false
    }
    if (platform.value !== 'all' && !brand.platforms.includes(platform.value as 'Windows' | 'macOS' | 'Android' | 'iOS' | 'Linux')) {
      return false
    }
    if (routeFilter.value !== 'all') {
      const hasRoute = brand.routeTypes.some((r) => r.includes(routeFilter.value))
      if (!hasRoute) return false
    }
    if (protocolFilter.value !== 'all') {
      const hasProto = brand.protocols.some((p) => p.toLowerCase().includes(protocolFilter.value.toLowerCase()))
      if (!hasProto) return false
    }
    if (brand.minMonthlyPriceCny !== null && brand.minMonthlyPriceCny > maxPrice.value) {
      return false
    }
    if (minTraffic.value > 0 && (brand.maxMonthlyTrafficGb === null || brand.maxMonthlyTrafficGb < minTraffic.value)) {
      return false
    }
    return true
  })
})

function resetFilters() {
  search.value = ''
  billingCycle.value = 'all'
  platform.value = 'all'
  routeFilter.value = 'all'
  protocolFilter.value = 'all'
  maxPrice.value = 200
  minTraffic.value = 0
}
</script>

<template>
  <div class="pearl-filter-box pearl-card">
    <div class="filter-controls">
      <label class="filter-field">
        <span>品牌搜索</span>
        <input v-model="search" type="text" placeholder="搜索品牌名、优惠码或特点..." />
      </label>

      <label class="filter-field">
        <span>计费周期</span>
        <select v-model="billingCycle">
          <option value="all">全部周期</option>
          <option value="monthly">月付套餐</option>
          <option value="yearly">年付小包</option>
          <option value="one-time">不限时流量包</option>
        </select>
      </label>

      <label class="filter-field">
        <span>客户端平台</span>
        <select v-model="platform">
          <option value="all">全平台</option>
          <option value="Windows">Windows</option>
          <option value="macOS">macOS</option>
          <option value="Android">Android</option>
          <option value="iOS">iOS</option>
          <option value="Linux">Linux</option>
        </select>
      </label>

      <label class="filter-field">
        <span>线路属性</span>
        <select v-model="routeFilter">
          <option value="all">全部（含待核实）</option>
          <option value="待核实">待核实架构</option>
          <option value="中转">已核验中转</option>
          <option value="BGP">已核验 BGP</option>
          <option value="IEPL">已核验 IEPL</option>
          <option value="IPLC">已核验 IPLC</option>
        </select>
      </label>

      <label class="filter-field">
        <span>协议支持</span>
        <select v-model="protocolFilter">
          <option value="all">全部（含主流订阅）</option>
          <option value="主流订阅">支持主流订阅格式</option>
          <option value="SS">已核验 SS</option>
          <option value="Trojan">已核验 Trojan</option>
          <option value="VLESS">已核验 VLESS</option>
          <option value="Hysteria2">已核验 Hysteria2</option>
        </select>
      </label>

      <label class="filter-field">
        <span>起步月付上限：¥{{ maxPrice }}</span>
        <input v-model.number="maxPrice" type="range" min="15" max="100" step="1" />
      </label>

      <label class="filter-field">
        <span>最低月流量需求</span>
        <select v-model.number="minTraffic">
          <option :value="0">不限流量</option>
          <option :value="100">≥ 100G / 月</option>
          <option :value="250">≥ 250G / 月</option>
          <option :value="500">≥ 500G / 月</option>
          <option :value="1000">≥ 1T / 月</option>
        </select>
      </label>

      <div class="filter-actions">
        <button type="button" class="pearl-btn pearl-btn-secondary" @click="resetFilters">重置条件</button>
      </div>
    </div>

    <div class="filter-meta">
      <span>共匹配 <strong>{{ filteredAirports.length }}</strong> 家活跃收录品牌（动态读取自品牌数据库）</span>
    </div>

    <div v-if="filteredAirports.length === 0" class="filter-empty">
      当前筛选条件下暂无已核验品牌（部分品牌底层线路或协议仍处于待核实状态，可重置筛选条件查看全部品牌）。
    </div>

    <div v-else class="filter-grid">
      <article v-for="brand in filteredAirports" :key="brand.id" class="filter-card">
        <div class="fc-top">
          <span class="fc-rank">#{{ brand.rank }}</span>
          <h3 class="fc-name">
            <a :href="`/airport/${brand.slug}`">{{ brand.name }}</a>
          </h3>
          <span class="pearl-pill pearl-pill-purple">{{ brand.rankBadge }}</span>
        </div>
        <p class="fc-tagline">{{ brand.tagline }}</p>
        <div class="fc-specs">
          <div><span class="k">起步月付</span><strong>¥{{ brand.minMonthlyPriceCny }}/月起</strong></div>
          <div><span class="k">最高月流量</span><strong>{{ brand.maxMonthlyTrafficGb ? `${brand.maxMonthlyTrafficGb}G` : '待核实' }}</strong></div>
          <div><span class="k">优惠码</span><code>{{ brand.promotionCode || '暂无' }}</code></div>
        </div>
        <div class="fc-links">
          <a :href="`/airport/${brand.slug}`" class="pearl-btn pearl-btn-secondary">查看档案与套餐</a>
          <a :href="`/review/${brand.slug}`" class="pearl-btn pearl-btn-ghost">深度评测</a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.pearl-filter-box {
  padding: 24px;
}

.filter-controls {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  align-items: end;
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-main);
}

.filter-field input[type='text'],
.filter-field select {
  height: 40px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid var(--border-soft);
  background: #f8f9fc;
  color: var(--text-main);
  font-size: 13.5px;
}

.filter-field input[type='range'] {
  accent-color: #729cf4;
  height: 40px;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
}

.filter-meta {
  margin: 18px 0 14px;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.filter-empty {
  padding: 28px;
  border-radius: 14px;
  background: #f8f9fc;
  border: 1px dashed var(--border-soft);
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.filter-card {
  padding: 18px;
  border-radius: 16px;
  border: 1px solid var(--border-soft);
  background: #fbfcff;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fc-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.fc-rank {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, #628df0, #9a83df);
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
}

.fc-name {
  margin: 0;
  font-size: 17px;
  font-weight: 800;
}

.fc-name a {
  color: var(--text-main);
  text-decoration: none;
}

.fc-tagline {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.fc-specs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 10px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid var(--border-soft);
  font-size: 12.5px;
}

.fc-specs .k {
  display: block;
  color: var(--text-secondary);
  margin-bottom: 2px;
}

.fc-specs code {
  background: var(--accent-lavender);
  color: #5339a8;
  padding: 1px 6px;
  border-radius: 6px;
  font-weight: 700;
}

.fc-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
}

.fc-links .pearl-btn {
  min-height: 36px;
  padding: 0 14px;
  font-size: 12.5px;
}

@media (max-width: 1024px) {
  .filter-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .pearl-filter-box {
    padding: 16px;
  }
  .filter-controls,
  .filter-grid {
    grid-template-columns: 1fr;
  }
}
</style>
