// The help menu: astro.config.mjs builds the sidebar from it, src/pages/llms.txt.ts the article list.
export const sidebar = [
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
  {
    label: 'Agents and API',
    items: [
      { label: 'Connect an agent to Routly', slug: 'agents-and-api/connect-agents' },
      { label: 'Make and manage API keys', slug: 'agents-and-api/api-keys' },
      { label: 'Connect your AI client', slug: 'agents-and-api/connect-ai-clients' },
      { label: 'MCP requests, answers and safe writes', slug: 'agents-and-api/mcp-concepts' },
      { label: 'Use the Routly CLI', slug: 'agents-and-api/routly-cli' },
      { label: 'Agent permissions, audit and trust', slug: 'agents-and-api/security-and-trust' },
      { label: 'Troubleshoot an agent connection', slug: 'agents-and-api/troubleshooting' },
      { label: 'Agents and API: frequently asked questions', slug: 'agents-and-api/faq' },
    ],
  },
  {
    label: 'MCP tool reference',
    items: [
      { label: 'Vehicles, trips and sensor tools', slug: 'mcp-reference/vehicles-and-telemetry' },
      { label: 'Fleet status, idling, nearby units and commands', slug: 'mcp-reference/fleet-status-and-commands' },
      { label: 'Unit groups, zones and zone visits', slug: 'mcp-reference/groups-and-zones' },
      { label: 'Add, import, update and remove units', slug: 'mcp-reference/manage-units' },
      { label: 'Event cards, comments, footage and clip links', slug: 'mcp-reference/events-and-media' },
      { label: 'Alert definitions, firings and tests', slug: 'mcp-reference/alerts' },
      { label: 'People, settings and schema tools', slug: 'mcp-reference/people-settings-and-schema' },
      { label: 'Saved report and dashboard tools', slug: 'mcp-reference/reports-and-dashboards' },
    ],
  },
  {
    label: 'Agent workflows',
    items: [
      { label: 'Review the fleet each morning with an agent', slug: 'agent-workflows/morning-fleet-triage' },
      { label: 'Investigate and review an event card', slug: 'agent-workflows/investigate-event-card' },
      { label: 'Request footage and send a clip to an insurer', slug: 'agent-workflows/send-footage-to-insurer' },
      { label: 'Find the nearest unit to a place', slug: 'agent-workflows/find-nearest-unit' },
      { label: 'Turn a fleet question into a recurring report', slug: 'agent-workflows/create-recurring-report' },
      { label: 'Review idling and utilisation', slug: 'agent-workflows/review-idling-utilisation' },
      { label: 'Investigate and tune a noisy alert', slug: 'agent-workflows/tune-noisy-alert' },
      { label: 'Import units from a spreadsheet', slug: 'agent-workflows/import-units-from-spreadsheet' },
      { label: 'Build and change a shared dashboard', slug: 'agent-workflows/edit-dashboard-safely' },
      { label: 'Check people, keys and agent activity', slug: 'agent-workflows/audit-agent-access' },
      { label: 'Check settings before changing them through an agent', slug: 'agent-workflows/check-and-change-settings' },
      { label: 'Schedule a fleet digest from cron or CI', slug: 'agent-workflows/scheduled-fleet-digest' },
    ],
  },
  {
    label: 'Reports and dashboards',
    items: [
      { label: 'Build report specifications for agents', slug: 'reports-and-dashboards/report-specifications' },
      { label: 'Six report examples you can adapt', slug: 'reports-and-dashboards/report-examples' },
      { label: 'Build dashboards from three complete examples', slug: 'reports-and-dashboards/dashboard-examples' },
    ],
  },
  {
    label: 'Programmatic integrations',
    items: [
      { label: 'Use the REST API and OpenAPI description', slug: 'integrations/rest-api-openapi' },
      { label: 'Automate event review with the Routly SDK', slug: 'integrations/routly-sdk' },
      { label: 'Receive and verify Routly alert webhooks', slug: 'integrations/alerts-webhooks' },
      { label: 'Share clips and dashboards by link', slug: 'integrations/share-links' },
      { label: 'Enable agents on a self-hosted Routly install', slug: 'integrations/self-host-agents' },
    ],
  },
];
