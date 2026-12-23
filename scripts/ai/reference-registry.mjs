// The planned programme pages and the MCP tool each reference page must cover. The structural validator
// (scripts/ai/validate-docs.mjs) uses this registry to check that every assigned tool has its own heading in
// its reference article; navigation itself still comes from src/sidebar.mjs.

/** The five new groups, in menu order, with the 36 article slugs the programme adds. */
export const PROGRAMME_GROUPS = [
  {
    label: 'Agents and API',
    slugs: [
      'agents-and-api/connect-agents',
      'agents-and-api/api-keys',
      'agents-and-api/connect-ai-clients',
      'agents-and-api/mcp-concepts',
      'agents-and-api/routly-cli',
      'agents-and-api/security-and-trust',
      'agents-and-api/troubleshooting',
      'agents-and-api/faq',
    ],
  },
  {
    label: 'MCP tool reference',
    slugs: [
      'mcp-reference/vehicles-and-telemetry',
      'mcp-reference/fleet-status-and-commands',
      'mcp-reference/groups-and-zones',
      'mcp-reference/manage-units',
      'mcp-reference/events-and-media',
      'mcp-reference/alerts',
      'mcp-reference/people-settings-and-schema',
      'mcp-reference/reports-and-dashboards',
    ],
  },
  {
    label: 'Agent workflows',
    slugs: [
      'agent-workflows/morning-fleet-triage',
      'agent-workflows/investigate-event-card',
      'agent-workflows/send-footage-to-insurer',
      'agent-workflows/find-nearest-unit',
      'agent-workflows/create-recurring-report',
      'agent-workflows/review-idling-utilisation',
      'agent-workflows/tune-noisy-alert',
      'agent-workflows/import-units-from-spreadsheet',
      'agent-workflows/edit-dashboard-safely',
      'agent-workflows/audit-agent-access',
      'agent-workflows/check-and-change-settings',
      'agent-workflows/scheduled-fleet-digest',
    ],
  },
  {
    label: 'Reports and dashboards',
    slugs: [
      'reports-and-dashboards/report-specifications',
      'reports-and-dashboards/report-examples',
      'reports-and-dashboards/dashboard-examples',
    ],
  },
  {
    label: 'Programmatic integrations',
    slugs: [
      'integrations/rest-api-openapi',
      'integrations/routly-sdk',
      'integrations/alerts-webhooks',
      'integrations/share-links',
      'integrations/self-host-agents',
    ],
  },
]

export const PROGRAMME_SLUGS = PROGRAMME_GROUPS.flatMap((group) => group.slugs)

/** Programme pages deliberately left out of the final navigation (none at present). */
export const EXCLUDED_PROGRAMME_SLUGS = []

/** Sidebar group labels in the order the finished site uses. */
export const EXPECTED_SIDEBAR_GROUPS = [
  'Devices',
  'Footage',
  'Fleet and access',
  'Agents and API',
  'MCP tool reference',
  'Agent workflows',
  'Reports and dashboards',
  'Programmatic integrations',
]

/** Reference page slug -> every MCP tool that page must document under its own heading. */
export const REFERENCE_TOOLS = {
  'mcp-reference/vehicles-and-telemetry': [
    'list_units',
    'get_unit',
    'list_trips',
    'get_trip_thread',
    'read_sensors',
    'list_sensor_config',
    'read_device_log',
  ],
  'mcp-reference/fleet-status-and-commands': [
    'get_fleet_digest',
    'get_idling',
    'find_nearest_units',
    'list_commands',
  ],
  'mcp-reference/groups-and-zones': [
    'list_unit_groups',
    'save_unit_group',
    'delete_unit_group',
    'list_zones',
    'list_zone_groups',
    'zone_visits',
    'save_zone',
    'delete_zone',
    'save_zone_group',
    'delete_zone_group',
  ],
  'mcp-reference/manage-units': ['add_unit', 'import_units', 'update_unit', 'remove_unit'],
  'mcp-reference/events-and-media': [
    'list_events',
    'get_event',
    'review_event',
    'request_footage',
    'share_clip',
    'comment_on_event',
    'comment_on_trip',
  ],
  'mcp-reference/alerts': ['list_alerts', 'alert_firings', 'save_alert', 'delete_alert', 'test_alert'],
  'mcp-reference/people-settings-and-schema': [
    'describe_schema',
    'list_people',
    'get_settings',
    'list_audit',
    'update_settings',
  ],
  'mcp-reference/reports-and-dashboards': [
    'list_saved_reports',
    'run_report',
    'save_report',
    'update_saved_report',
    'delete_saved_report',
    'list_dashboards',
    'run_dashboard',
    'save_dashboard',
    'update_dashboard',
    'delete_dashboard',
  ],
}

/** Expected tool count per reference article, in registry order. */
export const EXPECTED_REFERENCE_COUNTS = [7, 4, 10, 4, 7, 5, 5, 10]

/** Every MCP tool name in the registry, in reference page order. */
export const TOOL_NAMES = Object.values(REFERENCE_TOOLS).flat()

/** Consistency problems in the registry itself; empty when the registry is sound. */
export function referenceRegistryErrors() {
  const errors = []
  const slugs = PROGRAMME_SLUGS
  if (new Set(slugs).size !== slugs.length) errors.push('registry: programme slugs are not unique')
  if (slugs.length !== 36) errors.push(`registry: expected 36 programme slugs, found ${slugs.length}`)
  if (new Set(EXCLUDED_PROGRAMME_SLUGS).size !== EXCLUDED_PROGRAMME_SLUGS.length) {
    errors.push('registry: excluded programme slugs are not unique')
  }
  for (const slug of EXCLUDED_PROGRAMME_SLUGS) {
    if (!slugs.includes(slug)) errors.push(`registry: excluded slug ${slug} is not a programme slug`)
  }

  const referenceGroup = PROGRAMME_GROUPS.find((group) => group.label === 'MCP tool reference')
  const referenceSlugs = Object.keys(REFERENCE_TOOLS)
  if (!referenceGroup) errors.push('registry: MCP tool reference group is missing')
  else if (referenceSlugs.join('\n') !== referenceGroup.slugs.join('\n')) {
    errors.push('registry: reference page list does not match the MCP tool reference group')
  }

  const counts = referenceSlugs.map((slug) => REFERENCE_TOOLS[slug].length)
  if (counts.join(',') !== EXPECTED_REFERENCE_COUNTS.join(',')) {
    errors.push(`registry: expected per-page counts ${EXPECTED_REFERENCE_COUNTS.join('/')}, found ${counts.join('/')}`)
  }
  const tools = referenceSlugs.flatMap((slug) => REFERENCE_TOOLS[slug])
  const duplicates = tools.filter((tool, i) => tools.indexOf(tool) !== i)
  if (duplicates.length) errors.push(`registry: duplicate tool names: ${[...new Set(duplicates)].join(', ')}`)
  if (tools.length !== 52) errors.push(`registry: expected 52 tools, found ${tools.length}`)
  if (new Set(tools).size !== 52) errors.push(`registry: expected 52 unique tools, found ${new Set(tools).size}`)
  return errors
}

/** Throws when the registry does not describe 52 unique tools with the expected per-page counts. */
export function assertReferenceRegistry() {
  const errors = referenceRegistryErrors()
  if (errors.length) throw new Error(errors.join('\n'))
}
