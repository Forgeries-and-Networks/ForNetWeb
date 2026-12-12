import { defineConfig } from 'vitepress'

const base = '/ForNetWeb/'
const siteUrl = `https://forgeries-and-networks.github.io${base}`

const footerMessage = `
  <span class="fornet-footer-logos">
    <a href="https://www.uni-heidelberg.de/fakultaeten/philosophie/zegk/iek/index.html" target="_blank" rel="noopener noreferrer">
      <img src="${base}logos/hd_logo_small_16cm_rgb.png" alt="Heidelberg University – Institute of European Art History" width="160" height="84">
    </a>
    <a href="https://www.ieg-mainz.de/" target="_blank" rel="noopener noreferrer">
      <img src="${base}logos/IEG_Logo_Vektorgrafik_mit-Schriftzug_Querformat.png" alt="Leibniz Institute of European History (IEG), Mainz" width="160" height="70">
    </a>
    <a href="https://gepris.dfg.de/gepris/projekt/531800604?language=en" target="_blank" rel="noopener noreferrer">
      <img class="fornet-logo-dfg" src="${base}logos/dfg_logo_schriftzug_blau_foerderung_en.gif" alt="Funded by DFG – Deutsche Forschungsgemeinschaft (German Research Foundation)" width="200" height="65">
    </a>
  </span>
  <span class="fornet-footer-line">Funded by the Deutsche Forschungsgemeinschaft (DFG, German Research Foundation) – Project number 531800604</span>
  <span class="fornet-footer-line">
    Contact: <a href="mailto:digital@ieg-mainz.de">digital@ieg-mainz.de</a>
  </span>
  <span class="fornet-footer-line">
    <a href="${base}legal-notice">Legal notice</a> ·
    <a href="${base}legal-notice#privacy-policy">Privacy policy</a>
  </span>
  <span class="fornet-footer-line">
    Text: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a> ·
    Code: <a href="https://github.com/Forgeries-and-Networks/ForNetWeb/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT</a>
  </span>
`

// Machine-readable data about people (schema.org JSON-LD) for pages that list
// `people` and `organizations` in their frontmatter (currently team.md).
// The build stops with an error if an entry is incomplete or malformed.
type Org = { type?: string; name: string; url?: string; wikidata?: string; parent?: string }
type Person = {
  name: string; givenName: string; familyName: string
  affiliation: string; orcid: string; wikidata: string; website?: string
}

function peopleJsonLd(frontmatter: Record<string, any>, page: string) {
  const orgs: Record<string, Org> = frontmatter.organizations ?? {}
  const fail = (msg: string): never => { throw new Error(`${page}: ${msg}`) }
  const wikidataUrl = (id: string) => {
    if (!/^Q\d+$/.test(id ?? '')) fail(`invalid Wikidata ID "${id}"`)
    return `https://www.wikidata.org/wiki/${id}`
  }
  const organization = (key: string): object => {
    const o = orgs[key] ?? fail(`unknown organization "${key}"`)
    return {
      '@type': o.type ?? 'Organization',
      name: o.name,
      ...(o.url && { url: o.url }),
      ...(o.wikidata && { sameAs: wikidataUrl(o.wikidata) }),
      ...(o.parent && { parentOrganization: organization(o.parent) })
    }
  }
  const person = (p: Person) => {
    for (const key of ['name', 'givenName', 'familyName', 'affiliation'] as const) {
      if (!p[key]) fail(`"${key}" missing for ${p.name ?? 'a person'}`)
    }
    if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(p.orcid ?? '')) fail(`invalid ORCID iD for ${p.name}`)
    const orcid = `https://orcid.org/${p.orcid}`
    return {
      '@type': 'Person',
      '@id': orcid,
      name: p.name,
      givenName: p.givenName,
      familyName: p.familyName,
      ...(p.website && { url: p.website }),
      sameAs: [orcid, wikidataUrl(p.wikidata)],
      affiliation: organization(p.affiliation)
    }
  }
  const data = { '@context': 'https://schema.org', '@graph': frontmatter.people.map(person) }
  // "<" is escaped so that the JSON cannot end the <script> element early.
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: 'en-US',
  title: 'Forgeries and Networks',
  description: 'ForNet investigates the Mittheilungen des Museen-Verbandes (1899–1939) and the international network of museum officials that exposed art forgeries. A DFG-funded project of IEG Mainz and Heidelberg University.',
  base,
  // Page URLs without the .html ending (GitHub Pages serves /team as team.html);
  // old links with .html keep working.
  cleanUrls: true,
  // Show when a page was last changed, based on the git history
  // (the deploy workflow checks out the full history with fetch-depth: 0).
  lastUpdated: true,
  ignoreDeadLinks: 'localhostLinks',
  // The widget test page is only needed during development (`npm run docs:dev`)
  // and is not published with `npm run docs:build`.
  srcExclude: process.argv.includes('build') ? ['test.md'] : [],

  sitemap: {
    hostname: siteUrl
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: `${base}favicon-32.png` }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: `${base}apple-touch-icon.png` }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Forgeries and Networks (ForNet)' }],
    ['meta', { property: 'og:image', content: `${siteUrl}og-image.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Forgeries and Networks (ForNet) – The Mittheilungen des Museen-Verbandes and forgery networks in the 20th century' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ],

  // Page-specific social media metadata (title, description, URL)
  // and, where the frontmatter lists people, structured data about them
  transformHead({ pageData, title, description }) {
    const path = pageData.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')
    const url = siteUrl + path
    const head: [string, Record<string, string>, string?][] = [
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['link', { rel: 'canonical', href: url }]
    ]
    if (pageData.frontmatter.people) {
      head.push(['script', { type: 'application/ld+json' }, peopleJsonLd(pageData.frontmatter, pageData.relativePath)])
    }
    return head
  },

  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      {
        text: 'Project',
        items: [
          { text: 'About the project', link: '/about-the-project' },
          { text: 'Team', link: '/team' },
          { text: 'Project partners', link: '/project_partners' }
        ]
      },
      {
        text: 'Research',
        items: [
          { text: 'Sources', link: '/sources' },
          { text: 'Talks and publications', link: '/talks_and_publications' }
        ]
      },
      { text: 'Data', link: '/data_scripts' }
    ],

    sidebar: [
      {
        text: 'Project',
        items: [
          { text: 'About the project', link: '/about-the-project' },
          { text: 'Team', link: '/team' },
          { text: 'Project partners', link: '/project_partners' }
        ]
      },
      {
        text: 'Research',
        items: [
          { text: 'Sources', link: '/sources' },
          { text: 'Talks and publications', link: '/talks_and_publications' }
        ]
      },
      {
        text: 'Data',
        items: [
          { text: 'Data and scripts', link: '/data_scripts' }
        ]
      }
    ],

    search: {
      provider: 'local'
    },

    lastUpdated: {
      text: 'Last updated',
      // Always format the date in the site language (en-US), not the visitor's browser language
      formatOptions: { dateStyle: 'long', forceLocale: true }
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/Forgeries-and-Networks' }
    ],

    footer: {
      message: footerMessage,
      copyright: '© 2024–2027 Forgeries and Networks (ForNet)'
    }
  }
})
