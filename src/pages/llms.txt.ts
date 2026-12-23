import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { sidebar } from '../sidebar.mjs';

// Built from the sidebar, so a new article is listed here as soon as it is in the menu.
export const GET: APIRoute = async ({ site }) => {
  const docs = new Map((await getCollection('docs')).map((entry) => [entry.id, entry]));
  const origin = site!.origin;
  const lines = [
    '# Routly Help',
    '',
    '> Step-by-step help for Routly, a fleet platform for GPS tracking and dash-cam video: connecting JT/T 808 and Streamax N9M cameras and Teltonika trackers, finding and sharing footage, tachograph downloads, roles and white-label customer fleets, connecting AI agents over MCP, using the Routly CLI, building reports and dashboards, and integrating through the REST API, SDK and webhooks.',
    '',
    'Every article is also served as Markdown at its URL followed by `index.md`. The product is at https://routly.app/; the platform source is at https://github.com/assettrackhq/routly.',
  ];
  for (const group of sidebar) {
    lines.push('', `## ${group.label}`, '');
    for (const item of group.items) {
      const entry = docs.get(item.slug);
      if (!entry) continue;
      lines.push(`- [${entry.data.title}](${origin}/${item.slug}/index.md): ${entry.data.description ?? ''}`.trimEnd());
    }
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
