import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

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
        PageTitle: './src/components/PageTitle.astro',
      },
      sidebar: [
        {
          label: 'Devices',
          items: [
            { label: 'Connect your first camera', slug: 'devices/connect-your-first-camera' },
            { label: 'Connect a Teltonika tracker', slug: 'devices/connect-a-teltonika-tracker' },
            { label: 'Why is my device offline?', slug: 'devices/why-is-my-device-offline' },
            { label: 'Move your cameras from CMSV6', slug: 'devices/move-from-cmsv6' },
          ],
        },
        {
          label: 'Footage',
          items: [
            { label: 'Find an incident and get the clip', slug: 'footage/find-an-incident-and-get-the-clip' },
            {
              label: 'Watch live video and pull footage from the SD card',
              slug: 'footage/watch-live-video-and-pull-sd-card-footage',
            },
            { label: 'Share a clip safely', slug: 'footage/share-a-clip-safely' },
            { label: 'Keep footage longer and lock a clip', slug: 'footage/keep-and-lock-footage' },
          ],
        },
        {
          label: 'Fleet and access',
          items: [
            { label: 'Roles and access', slug: 'fleet-and-access/roles-and-access' },
            { label: 'Set up a customer fleet under your brand', slug: 'fleet-and-access/set-up-a-customer-fleet' },
            { label: 'Trips and reports', slug: 'fleet-and-access/trips-and-reports' },
            {
              label: 'Download tachograph files',
              slug: 'fleet-and-access/download-tachograph-files',
              badge: { text: 'Early access', variant: 'default' },
            },
          ],
        },
      ],
    }),
  ],
});
