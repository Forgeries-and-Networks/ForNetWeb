import { defineAsyncComponent } from 'vue'
import DefaultTheme from 'vitepress/theme'

import './style.css'

// The graph widgets pull in large libraries (Cytoscape, Sigma, Panzoom).
// Loading them asynchronously keeps them out of the bundle that every page loads;
// they are only fetched on pages that actually use one of the components.
export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('CytoscapeGraph', defineAsyncComponent(() => import('./components/CytoscapeGraph.vue')))
    app.component('InteractiveSvg', defineAsyncComponent(() => import('./components/InteractiveSvg.vue')))
    app.component('PropertyList', defineAsyncComponent(() => import('./components/PropertyList.vue')))
    app.component('SigmaGraph', defineAsyncComponent(() => import('./components/SigmaGraph.vue')))
  }
}
