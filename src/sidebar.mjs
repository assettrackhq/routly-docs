// The help menu: astro.config.mjs builds the sidebar from it, src/pages/llms.txt.ts the article list.
export const sidebar = [
  {
    label: 'Devices',
    items: [
      { label: 'Connect your first camera', slug: 'devices/connect-your-first-camera' },
      { label: 'Connect a Teltonika tracker', slug: 'devices/connect-a-teltonika-tracker' },
      { label: 'Why is my device offline?', slug: 'devices/why-is-my-device-offline' },
      { label: 'Move your cameras from CMSV6', slug: 'devices/move-from-cmsv6' },
      { label: 'Switch to Routly from another provider', slug: 'devices/switch-to-routly' },
      { label: 'Move Teltonika trackers to Routly', slug: 'devices/move-teltonika-trackers-to-routly' },
      {
        label: 'Move cameras from Howen VSS, Streamax Ceiba, Tracksolid Pro, Wialon or Traccar',
        slug: 'devices/move-cameras-from-other-platforms',
      },
      { label: 'Import your units and zones from a file', slug: 'devices/import-units-and-zones' },
      { label: 'Replace a device or move it to another vehicle', slug: 'devices/replace-or-move-a-device' },
      { label: 'Organise units into groups and views', slug: 'devices/organise-units-into-groups-and-views' },
      { label: 'Send a command to a device', slug: 'devices/send-a-command-to-a-device' },
      {
        label: 'Set up ignition, fuel and temperature sensors',
        slug: 'devices/set-up-ignition-fuel-and-temperature-sensors',
      },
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
      { label: 'Investigate a collision', slug: 'footage/investigate-a-collision' },
      { label: 'Prepare an evidence package for an insurer or the police', slug: 'footage/prepare-an-evidence-package' },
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
    label: 'Fleet routines',
    items: [
      { label: "Replay a vehicle's day on the map", slug: 'fleet-routines/replay-a-vehicles-day-on-the-map' },
      { label: 'See where every vehicle is now', slug: 'fleet-routines/see-where-every-vehicle-is-now' },
      { label: 'Start the day: a ten-minute fleet check', slug: 'fleet-routines/start-the-day-fleet-check' },
      { label: 'Review and close tasks', slug: 'fleet-routines/review-and-close-tasks' },
      { label: 'Weekly fleet review with dashboards', slug: 'fleet-routines/weekly-fleet-review-with-dashboards' },
    ],
  },
  {
    label: 'Alerts and zones',
    items: [
      { label: 'Create an alert', slug: 'alerts-and-zones/create-an-alert' },
      { label: 'Draw a zone and see who visited it', slug: 'alerts-and-zones/draw-a-zone-and-see-visits' },
      { label: 'Choose what notifies you', slug: 'alerts-and-zones/choose-what-notifies-you' },
    ],
  },
  {
    label: 'Drivers',
    items: [
      { label: 'Add drivers and assign them to vehicles', slug: 'drivers/add-drivers-and-assign-them-to-vehicles' },
      { label: 'Find out who was driving', slug: 'drivers/find-out-who-was-driving' },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Sign in and secure your account', slug: 'account/sign-in-and-secure-your-account' },
      { label: 'Set units, time zone and appearance', slug: 'account/set-units-time-zone-and-appearance' },
      { label: 'Restore something you deleted', slug: 'account/restore-something-you-deleted' },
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
