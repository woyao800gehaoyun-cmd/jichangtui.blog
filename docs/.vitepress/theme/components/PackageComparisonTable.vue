<script setup lang="ts">
import { ref, computed } from 'vue'
import { allPackages } from '@data/packages'

const cycle = ref<'all' | 'monthly' | 'yearly' | 'one-time'>('all')
const sortKey = ref<'price' | 'traffic' | 'unit'>('price')
const maxPrice = ref<number>(400)

const rows = computed(() => {
  return allPackages
    .filter((p) => {
      if (cycle.value !== 'all' && p.billingCycle !== cycle.value) return false
      if (p.priceCny > maxPrice.value) return false
      return true
    })
    .sort((a, b) => {
      if (sortKey.value === 'traffic') return (b.trafficGb ?? 0) - (a.trafficGb ?? 0)
      if (sortKey.value === 'unit') return (a.unitPricePer100Gb ?? 999) - (b.unitPricePer100Gb ?? 999)
      return a.priceCny - b.priceCny
    })
})
</script>

<template>
  <div class="pkg-matrix pearl-card">
    <div class="matrix-controls">
      <label>
        <span>周期筛选</span>
        <select v-model="cycle">
          <option value="all">全部套餐</option>
          <option value="monthly">月付套餐</option>
          <option value="yearly">年付小包</option>
          <option value="one-time">不限时流量包</option>
        </select>
      </label>

      <label>
        <span>排序方式</span>
        <select v-model="sortKey">
          <option value="price">按标价由低到高</option>
          <option value="unit">按每 100G 折算单价由低到高</option>
          <option value="traffic">按流量配额由高到低</option>
        </select>
      </label>

      <label>
        <span>最高标价：¥{{ maxPrice }}</span>
        <input v-model.number="maxPrice" type="range" min="15" max="400" step="5" />
      </label>
    </div>

    <div class="matrix-wrap">
      <table>
        <thead>
          <tr>
            <th>品牌</th>
            <th>套餐名称</th>
            <th>标价（打折前）</th>
            <th>流量与周期</th>
            <th>每 100G 折算（打折前）</th>
            <th>优惠码</th>
            <th>详情</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pkg in rows" :key="`${pkg.brandId}-${pkg.id}`">
            <td><strong><a :href="`/airport/${pkg.brandSlug}`">{{ pkg.brandName }}</a></strong></td>
            <td>{{ pkg.name }}</td>
            <td>{{ pkg.priceLabel }}</td>
            <td>{{ pkg.trafficLabel }}（{{ pkg.trafficPeriod }}）</td>
            <td>{{ pkg.unitPricePer100Gb !== null ? `¥${pkg.unitPricePer100Gb}` : '待核实' }}</td>
            <td><code>{{ pkg.promotionCode }}</code></td>
            <td><a :href="`/airport/${pkg.brandSlug}`">档案 →</a></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.pkg-matrix {
  padding: 20px;
  margin: 20px 0;
}

.matrix-controls {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;
}

.matrix-controls label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}

.matrix-controls select {
  height: 38px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid var(--border-soft);
  background: #f8f9fc;
}

.matrix-wrap {
  overflow-x: auto;
}

@media (max-width: 720px) {
  .matrix-controls {
    grid-template-columns: 1fr;
  }
}
</style>
