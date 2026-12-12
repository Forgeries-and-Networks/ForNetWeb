import { defineConfig } from 'vitepress'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Forgeries and Networks",
  description: "Website of the ForNet project",
  base: "/ForNetWeb/",
  ignoreDeadLinks: 'localhostLinks',
  // The widget test page is only needed during development (`npm run docs:dev`)
  // and is not published with `npm run docs:build`.
  srcExclude: process.argv.includes('build') ? ['test.md'] : [],
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: 'Home', link: '/' },
    ],

    sidebar: [
      {
        text: 'Navigation',
        items: [
          { text: 'About the project', link: '/about-the-project' },
          { text: 'Team', link: '/team' },
          { text: 'Project partners', link: '/project_partners' },
          { text: 'Talks and publications', link: '/talks_and_publications'},
          { text: 'Data and scripts', link: '/data_scripts' },
          { text: 'Sources', link: '/sources' },
          { text: 'Zotero library', link: '/zotero' },
          { text: 'Impressum', link: '/impressum'}
        ]
      }
    ],
  
    socialLinks: [
      { icon: 'github', link: 'https://github.com/Forgeries-and-Networks' }
    ],

      footer: {
       message: `
        <a 
          href="https://www.uni-heidelberg.de/fakultaeten/philosophie/zegk/iek/index.html" 
          target="_blank" 
          rel="noopener noreferrer" 
          style="display: inline-block; vertical-align: middle; margin-right: 50px;"
        >
          <img 
            src="/ForNetWeb/logos/hd_logo_small_16cm_rgb.png" 
            alt="Logo HD" 
            style="max-width: 160px; height: auto; display: block;"
          >
        </a>
        <a 
          href="https://www.ieg-mainz.de/" 
          target="_blank" 
          rel="noopener noreferrer" 
          style="display: inline-block; vertical-align: middle;" 
        >
          <img 
            src="/ForNetWeb/logos/IEG_Logo_Vektorgrafik_mit-Schriftzug_Querformat.png" 
            alt="Logo IEG" 
            style="max-width: 160px; height: auto; display: block;" 
          >
        </a>
        <div style="margin-top: 10px;">Released under the MIT License.</div> 
      `,
      copyright: '© 2024–2027 Forgeries and Networks (ForNet)' 
}
}
  }
);
