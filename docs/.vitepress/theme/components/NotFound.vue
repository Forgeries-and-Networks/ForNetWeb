<script setup>
import { withBase } from 'vitepress'

// Opens the site search (same as clicking the search button in the navigation).
const openSearch = () => {
  document.querySelector('.DocSearch-Button')?.click()
}

const pages = [
  { text: 'Home', link: '/' },
  { text: 'About the project', link: '/about-the-project' },
  { text: 'Talks and publications', link: '/talks_and_publications' },
  { text: 'Sources', link: '/sources' },
  { text: 'Data and scripts', link: '/data_scripts' }
]
</script>

<template>
  <main class="fornet-not-found">
    <p class="code">404</p>
    <h1 class="title">Page not found</h1>
    <p class="text">
      The page you are looking for does not exist or has moved.
      The former “<span lang="de">Impressum</span>” is now the
      <a :href="withBase('/legal-notice')">legal notice</a>.
    </p>
    <p class="text">
      <button type="button" class="search" @click="openSearch">Search the website</button>
      or continue with one of these pages:
    </p>
    <ul class="links">
      <li v-for="page in pages" :key="page.link">
        <a :href="withBase(page.link)">{{ page.text }}</a>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.fornet-not-found {
  max-width: 640px;
  margin: 0 auto;
  padding: 64px 24px 96px;
  text-align: center;
}

@media (min-width: 768px) {
  .fornet-not-found {
    padding: 96px 32px 128px;
  }
}

.code {
  font-size: 64px;
  font-weight: 600;
  line-height: 64px;
  color: var(--vp-c-text-2);
}

.title {
  margin-top: 16px;
  font-size: 24px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.text {
  margin-top: 20px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.text a,
.links a {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.search {
  display: inline-block;
  padding: 2px 14px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 16px;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  transition: background-color 0.25s, color 0.25s;
}

.search:hover {
  background-color: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

.links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 24px;
  margin-top: 20px;
  padding: 0;
  list-style: none;
}
</style>
