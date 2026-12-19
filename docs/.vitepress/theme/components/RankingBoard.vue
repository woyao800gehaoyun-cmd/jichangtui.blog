<script setup lang="ts">
import { ref, computed } from 'vue'
import { activeRankedAirports, rankingConfig } from '@data/airports'

const props = withDefaults(
  defineProps<{
    compact?: boolean
    filterTag?: string
  }>(),
  {
    compact: false,
    filterTag: '',
  }
)

const sortMode = ref<'rank' | 'price' | 'traffic' | 'flexible'>('rank')
const selectedForCompare = ref<string[]>([])
const copiedCode = ref('')

const list = computed(() => {
  let arr = [...activeRankedAirports]
  if (props.filterTag) {
    arr = arr.filter((b) => b.categoryTags.includes(props.filterTag))
  }
  if (sortMode.value === 'price') {
    arr.sort((a, b) => (a.minMonthlyPriceCny ?? 999) - (b.minMonthlyPriceCny ?? 999))
  } else if (sortMode.value === 'traffic') {
    arr.sort((a, b) => (b.maxMonthlyTrafficGb ?? 0) - (a.maxMonthlyTrafficGb ?? 0))
  } else if (sortMode.value === 'flexible') {
    arr = arr.filter((b) => b.billingCycles.includes('yearly') || b.billingCycles.includes('one-time'))
  }
  return arr
})

const comparedBrands = computed(() =>
  activeRankedAirports.filter((b) => selectedForCompare.value.includes(b.id))
)

function toggleCompare(id: string) {
  const idx = selectedForCompare.value.indexOf(id)
  if (idx >= 0) {
    selectedForCompare.value.splice(idx, 1)
  } else if (selectedForCompare.value.length < 3) {
    selectedForCompare.value.push(id)
  }
}

async function copyPromo(code: string) {
  if (!code) return
  try {
    await navigator.clipboard.writeText(code)
    copiedCode.value = code
    setTimeout(() => {
      if (copiedCode.value === code) copiedCode.value = ''
    }, 1800)
  } catch {
    copiedCode.value = ''
  }
}
</script>

<template>
  <div class="ranking-board">
    <div class="board-head">
      <div class="board-tabs" role="tablist" aria-label="排行榜排序方式">
        <button type="button" :class="{ active: sortMode === 'rank' }" @click="sortMode = 'rank'">综合推荐榜</button>
        <button type="button" :class="{ active: sortMode === 'price' }" @click="sortMode = 'price'">起步月付由低到高</button>
        <button type="button" :class="{ active: sortMode === 'traffic' }" @click="sortMode = 'traffic'">单月大流量优先</button>
        <button type="button" :class="{ active: sortMode === 'flexible' }" @click="sortMode = 'flexible'">含年付 / 不限时</button>
      </div>
      <div class="board-meta">
        榜单核对日期：<strong>{{ rankingConfig.updatedAt }}</strong>
      </div>
    </div>

    <div class="board-list">
      <article v-for="brand in list" :key="brand.id" class="rank-row pearl-card" :class="{ 'is-top1': brand.rank === 1 }">
        <div class="rank-col-num">
          <span class="rank-badge-num">#{{ brand.rank }}</span>
          <span class="rank-status">{{ brand.status === 'active' ? '正常收录' : '已归档' }}</span>
        </div>

        <div class="rank-col-main">
          <div class="row-title-line">
            <h3>
              <a :href="`/airport/${brand.slug}`">{{ brand.name }}</a>
            </h3>
            <span class="pearl-pill pearl-pill-purple">{{ brand.rankBadge }}</span>
            <span class="pearl-pill pearl-pill-muted">核验：{{ brand.verificationStatus === 'partial' ? '报价已核/底层待核' : brand.verificationStatus }}</span>
          </div>
          <p class="row-rationale">{{ brand.rankRationale }}</p>
          <div class="row-tags">
            <span class="tag-chip">起步 ¥{{ brand.minMonthlyPriceCny }}/月（打折前）</span>
            <span class="tag-chip">公开档位 {{ brand.packages.length }} 个</span>
            <span class="tag-chip">周期：{{ brand.billingCycles.map((c) => (c === 'monthly' ? '月付' : c === 'yearly' ? '年付' : '不限时')).join(' / ') }}</span>
            <span class="tag-chip">线路：{{ brand.routeTypes.join(' / ') }}</span>
          </div>
        </div>

        <div class="rank-col-cta">
          <button v-if="brand.promotionCode" type="button" class="promo-copy" @click="copyPromo(brand.promotionCode)">
            <span>优惠码：<strong>{{ brand.promotionCode }}</strong></span>
            <small>{{ copiedCode === brand.promotionCode ? '已复制' : '点击复制' }}</small>
          </button>

          <div class="cta-group">
            <a :href="`/airport/${brand.slug}`" class="pearl-btn pearl-btn-primary">品牌详情</a>
            <a v-if="brand.registerUrl" :href="brand.registerUrl" target="_blank" rel="noopener noreferrer nofollow" class="pearl-btn pearl-btn-secondary">官网入口</a>
          </div>

          <button
            v-if="!compact"
            type="button"
            class="compare-toggle"
            :class="{ selected: selectedForCompare.includes(brand.id) }"
            @click="toggleCompare(brand.id)"
          >
            {{ selectedForCompare.includes(brand.id) ? '✓ 已加入对比' : '+ 加入横向对比' }}
          </button>
        </div>
      </article>
    </div>

    <div v-if="comparedBrands.length >= 2" class="compare-drawer pearl-card">
      <div class="drawer-head">
        <h4>已选品牌快速对比（{{ comparedBrands.length }}/3）</h4>
        <button type="button" class="pearl-btn pearl-btn-secondary" @click="selectedForCompare = []">清空对比</button>
      </div>
      <div class="drawer-table-wrap">
        <table class="drawer-table">
          <thead>
            <tr>
              <th>对比维度</th>
              <th v-for="b in comparedBrands" :key="b.id">#{{ b.rank }} {{ b.name }}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>起步月付（打折前）</td>
              <td v-for="b in comparedBrands" :key="b.id">¥{{ b.minMonthlyPriceCny }}/月</td>
            </tr>
            <tr>
              <td>最高月付流量</td>
              <td v-for="b in comparedBrands" :key="b.id">{{ b.maxMonthlyTrafficGb }}G / 月</td>
            </tr>
            <tr>
              <td>计费周期覆盖</td>
              <td v-for="b in comparedBrands" :key="b.id">{{ b.billingCycles.map((c) => (c === 'monthly' ? '月付' : c === 'yearly' ? '年付' : '不限时')).join('、') }}</td>
            </tr>
            <tr>
              <td>结算优惠码</td>
              <td v-for="b in comparedBrands" :key="b.id"><code>{{ b.promotionCode }}</code></td>
            </tr>
            <tr>
              <td>底层线路 / 协议</td>
              <td v-for="b in comparedBrands" :key="b.id">{{ b.routeTypes.join('、') }} / {{ b.protocols.join('、') }}</td>
            </tr>
            <tr>
              <td>品牌档案</td>
              <td v-for="b in comparedBrands" :key="b.id"><a :href="`/airport/${b.slug}`">查看完整套餐 →</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.board-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.board-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.board-tabs button {
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid var(--border-soft);
  background: #ffffff;
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}

.board-tabs button.active {
  background: linear-gradient(135deg, #628df0, #8e76dc);
  color: #ffffff;
  border-color: transparent;
}

.board-meta {
  font-size: 13px;
  color: var(--text-secondary);
}

.board-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rank-row {
  display: grid;
  grid-template-columns: 88px 1fr 220px;
  gap: 20px;
  padding: 22px;
  align-items: center;
}

.rank-row.is-top1 {
  border-color: rgba(114, 156, 244, 0.55);
  background: linear-gradient(135deg, #ffffff 0%, #f6f8ff 100%);
}

.rank-col-num {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.rank-badge-num {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: linear-gradient(135deg, #628df0, #9a83df);
  color: #ffffff;
  font-size: 20px;
  font-weight: 900;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.rank-status {
  font-size: 11.5px;
  color: var(--text-secondary);
}

.row-title-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.row-title-line h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
}

.row-title-line h3 a {
  color: var(--text-main);
  text-decoration: none;
}

.row-rationale {
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
}

.row-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-chip {
  font-size: 12.5px;
  padding: 4px 10px;
  border-radius: 8px;
  background: #f4f6fc;
  color: #464e68;
}

.rank-col-cta {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.promo-copy {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px dashed rgba(154, 131, 223, 0.6);
  background: #faf8ff;
  color: #4c369c;
  font-size: 12.5px;
  cursor: pointer;
}

.cta-group {
  display: flex;
  gap: 8px;
}

.cta-group .pearl-btn {
  flex: 1;
  min-height: 38px;
  padding: 0 10px;
  font-size: 13px;
}

.compare-toggle {
  border: 1px solid var(--border-soft);
  background: #ffffff;
  color: var(--text-secondary);
  border-radius: 10px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.compare-toggle.selected {
  background: var(--accent-lavender);
  color: #5339a8;
  border-color: rgba(154, 131, 223, 0.45);
}

.compare-drawer {
  margin-top: 24px;
  padding: 20px;
}

.drawer-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.drawer-head h4 {
  margin: 0;
  font-size: 16px;
}

.drawer-table-wrap {
  overflow-x: auto;
}

.drawer-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

.drawer-table th,
.drawer-table td {
  border: 1px solid var(--border-soft);
  padding: 10px 12px;
  text-align: left;
}

.drawer-table th {
  background: #f4f6fc;
}

@media (max-width: 900px) {
  .rank-row {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .rank-col-num {
    flex-direction: row;
    justify-content: flex-start;
  }
}
</style>
