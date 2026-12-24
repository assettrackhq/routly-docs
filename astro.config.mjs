import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { sidebar } from './src/sidebar.mjs';

export default defineConfig({
  site: 'https://docs.routly.app',
  integrations: [
    starlight({
      title: 'Routly Help',
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en-GB' },
      },
      logo: {
        src: './src/assets/logo.svg',
        alt: 'Routly',
      },
      favicon: '/favicon.svg',
      head: [
        { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '48x48' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
      ],
      customCss: [
        '@fontsource-variable/inter',
        './src/styles/theme.css',
        './src/styles/starlight.css',
      ],
      components: {
        Hero: './src/components/HomeHero.astro',
        PageTitle: './src/components/PageTitle.astro',
        Head: './src/components/Head.astro',
      },
      sidebar,
    }),
  ],
});
