<script setup lang="ts">
import { computed, ref } from 'vue'
import { getAirportBySlug } from '@data/airports'

const props = defineProps<{
  slug: string
}>()

const brand = computed(() => getAirportBySlug(props.slug))
const copied = ref(false)

async function copyCode() {
  if (!brand.value?.promotionCode) return
  try {
    await navigator.clipboard.writeText(brand.value.promotionCode)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div v-if="brand" class="brand-detail-panel pearl-card">
    <div class="bd-header">
      <div>
        <div class="bd-badges">
          <span class="pearl-pill">{{ brand.rank ? `推荐总榜 #${brand.rank}` : '历史档案' }}</span>
          <span class="pearl-pill pearl-pill-purple">{{ brand.rankBadge }}</span>
          <span class="pearl-pill pearl-pill-muted">核对日期：{{ brand.lastVerified || '待核实' }}</span>
        </div>
        <h2 class="bd-title">{{ brand.name }} 实时档案卡片</h2>
        <p class="bd-tagline">{{ brand.tagline }}</p>
      </div>

      <div class="bd-cta">
        <a
          v-if="brand.registerUrl"
          :href="brand.registerUrl"
          target="_blank"
          rel="noopener noreferrer nofollow"
          class="pearl-btn pearl-btn-primary"
        >
          前往 {{ brand.name }} 官网注册
        </a>
        <button v-if="brand.promotionCode" type="button" class="pearl-btn pearl-btn-ghost" @click="copyCode">
          {{ copied ? `已复制优惠码 ${brand.promotionCode}` : `复制优惠码：${brand.promotionCode}` }}
        </button>
      </div>
    </div>

    <div class="bd-kv-grid">
      <div class="kv-item"><span>起步月付（打折前）</span><strong>¥{{ brand.minMonthlyPriceCny }}/月起</strong></div>
      <div class="kv-item"><span>底层线路类型</span><strong>{{ brand.routeTypes.join(' / ') }}</strong></div>
      <div class="kv-item"><span>支持协议</span><strong>{{ brand.protocols.join(' / ') }}</strong></div>
      <div class="kv-item"><span>节点地区</span><strong>{{ brand.regions.join(' / ') }}</strong></div>
      <div class="kv-item"><span>设备上限</span><strong>{{ brand.deviceLimit || '待核实' }}</strong></div>
      <div class="kv-item"><span>退款政策</span><strong>{{ brand.refundPolicy || '待核实（以官网条款为准）' }}</strong></div>
    </div>

    <div class="bd-notice">
      <strong>资料核验口径：</strong>
      {{ brand.routeVerificationNote }} {{ brand.ipVerificationNote }}
    </div>

    <div class="bd-table-wrap">
      <table>
        <thead>
          <tr>
            <th>套餐名称</th>
            <th>公开标价（打折前）</th>
            <th>流量配额</th>
            <th>周期与重置规则</th>
            <th>有效期</th>
            <th>备注与来源</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pkg in brand.packages" :key="pkg.id">
            <td><strong>{{ pkg.name }}</strong></td>
            <td>{{ pkg.priceLabel }}</td>
            <td>{{ pkg.trafficLabel }}</td>
            <td>{{ pkg.trafficPeriod }}</td>
            <td>{{ pkg.validity }}</td>
            <td>{{ pkg.notes || pkg.source }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.brand-detail-panel {
  padding: 24px;
  margin: 20px 0 28px;
}

.bd-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 18px;
}

.bd-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.bd-title {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-size: 22px !important;
}

.bd-tagline {
  margin: 6px 0 0 !important;
  font-size: 14.5px;
  color: var(--text-secondary);
}

.bd-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.bd-kv-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.kv-item {
  background: #f8f9fc;
  border: 1px solid var(--border-soft);
  border-radius: 12px;
  padding: 12px 14px;
}

.kv-item span {
  display: block;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.kv-item strong {
  font-size: 14px;
  color: var(--text-main);
}

.bd-notice {
  background: #faf8ff;
  border: 1px solid rgba(154, 131, 223, 0.28);
  border-radius: 12px;
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.65;
  color: #4f4478;
  margin-bottom: 16px;
}

.bd-table-wrap {
  overflow-x: auto;
}

@media (max-width: 768px) {
  .bd-kv-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .bd-kv-grid {
    grid-template-columns: 1fr;
  }
}
</style>
