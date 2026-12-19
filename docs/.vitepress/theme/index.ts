import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import './styles/pearl.css'

import PearlHome from './components/PearlHome.vue'
import AirportFilter from './components/AirportFilter.vue'
import RankingBoard from './components/RankingBoard.vue'
import AirportDatabase from './components/AirportDatabase.vue'
import AirportDetailCard from './components/AirportDetailCard.vue'
import PackageComparisonTable from './components/PackageComparisonTable.vue'
import FaqAccordion from './components/FaqAccordion.vue'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('PearlHome', PearlHome)
    app.component('AirportFilter', AirportFilter)
    app.component('RankingBoard', RankingBoard)
    app.component('AirportDatabase', AirportDatabase)
    app.component('AirportDetailCard', AirportDetailCard)
    app.component('PackageComparisonTable', PackageComparisonTable)
    app.component('FaqAccordion', FaqAccordion)
  },
} satisfies Theme
