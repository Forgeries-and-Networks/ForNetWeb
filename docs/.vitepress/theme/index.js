import { defineAsyncComponent, h, onMounted } from 'vue'
import DefaultTheme from 'vitepress/theme'

import NotFound from './components/NotFound.vue'
import './style.css'

// Small accessibility fixes for the default theme (checked with axe):
// - The home page has no <main> element: its content area becomes the main landmark.
// - On content pages, the box with "Last updated" and previous/next page is a second
//   <footer> next to the site footer: it loses the footer role, and the date part
//   becomes a labelled region.
// - The search button's label ("Search") differs from its visible text ("Search ⌘ K"):
//   the visible text becomes its accessible name (on small screens the word "Search"
//   is visually hidden but still read out, see style.css).
// The fixes run again whenever the page content changes (client-side navigation).
function improveAccessibility() {
  const content = document.getElementById('VPContent')
  if (content) {
    if (content.classList.contains('is-home')) content.setAttribute('role', 'main')
    else content.removeAttribute('role')
  }
  document.querySelectorAll('.VPDocFooter').forEach((footer) => {
    footer.setAttribute('role', 'none')
    const info = footer.querySelector('.edit-info')
    if (info) {
      info.setAttribute('role', 'region')
      info.setAttribute('aria-label', 'Page information')
    }
  })
  document.querySelectorAll('.DocSearch-Button[aria-label]').forEach((button) => {
    button.removeAttribute('aria-label')
  })
}

export default {
  extends: DefaultTheme,

  // Own 404 page with links to the main pages and to the search
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'not-found': () => h(NotFound)
    })
  },

  // The graph widgets pull in large libraries (Cytoscape, Sigma, Panzoom).
  // Loading them asynchronously keeps them out of the bundle that every page loads;
  // they are only fetched on pages that actually use one of the components.
  enhanceApp({ app }) {
    app.component('CytoscapeGraph', defineAsyncComponent(() => import('./components/CytoscapeGraph.vue')))
    app.component('InteractiveSvg', defineAsyncComponent(() => import('./components/InteractiveSvg.vue')))
    app.component('PropertyList', defineAsyncComponent(() => import('./components/PropertyList.vue')))
    app.component('SigmaGraph', defineAsyncComponent(() => import('./components/SigmaGraph.vue')))
  },

  setup() {
    onMounted(() => {
      improveAccessibility()
      let scheduled = false
      new MutationObserver(() => {
        if (scheduled) return
        scheduled = true
        requestAnimationFrame(() => {
          scheduled = false
          improveAccessibility()
        })
      }).observe(document.getElementById('app'), { childList: true, subtree: true })
    })
  }
}
