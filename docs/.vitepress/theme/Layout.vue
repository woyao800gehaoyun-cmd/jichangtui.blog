<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import ArticleToolbar from './components/ArticleToolbar.vue'
import PagefindSearchModal from './components/PagefindSearchModal.vue'
import SiteFooter from './components/SiteFooter.vue'

const { Layout } = DefaultTheme
const { frontmatter } = useData()
</script>

<template>
  <Layout>
    <template #nav-bar-content-before>
      <PagefindSearchModal />
    </template>

    <template #doc-before>
      <ArticleToolbar v-if="frontmatter.layout !== 'home' && frontmatter.layout !== 'page'" />
    </template>

    <template #layout-bottom>
      <SiteFooter />
    </template>
  </Layout>
</template>
