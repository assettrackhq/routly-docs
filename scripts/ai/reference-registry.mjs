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

/** The 23 cloud-console help articles, grouped and ordered for their places in the finished menu. */
export const USER_HELP_PROGRAMME_GROUPS = [
  {
    label: 'Devices',
    slugs: [
      'devices/switch-to-routly',
      'devices/move-teltonika-trackers-to-routly',
      'devices/move-cameras-from-other-platforms',
      'devices/import-units-and-zones',
      'devices/replace-or-move-a-device',
      'devices/organise-units-into-groups-and-views',
      'devices/send-a-command-to-a-device',
      'devices/set-up-ignition-fuel-and-temperature-sensors',
    ],
  },
  {
    label: 'Footage',
    slugs: ['footage/investigate-a-collision', 'footage/prepare-an-evidence-package'],
  },
  {
    label: 'Fleet routines',
    slugs: [
      'fleet-routines/replay-a-vehicles-day-on-the-map',
      'fleet-routines/see-where-every-vehicle-is-now',
      'fleet-routines/start-the-day-fleet-check',
      'fleet-routines/review-and-close-tasks',
      'fleet-routines/weekly-fleet-review-with-dashboards',
    ],
  },
  {
    label: 'Alerts and zones',
    slugs: [
      'alerts-and-zones/create-an-alert',
      'alerts-and-zones/draw-a-zone-and-see-visits',
      'alerts-and-zones/choose-what-notifies-you',
    ],
  },
  {
    label: 'Drivers',
    slugs: ['drivers/add-drivers-and-assign-them-to-vehicles', 'drivers/find-out-who-was-driving'],
  },
  {
    label: 'Account',
    slugs: [
      'account/sign-in-and-secure-your-account',
      'account/set-units-time-zone-and-appearance',
      'account/restore-something-you-deleted',
    ],
  },
]

export const USER_HELP_PROGRAMME_SLUGS = USER_HELP_PROGRAMME_GROUPS.flatMap((group) => group.slugs)

/** Every planned article. The original MCP programme remains a separate, checked 36-page programme. */
export const ALL_PROGRAMME_SLUGS = [...PROGRAMME_SLUGS, ...USER_HELP_PROGRAMME_SLUGS]

/** Labels for the new cloud-console articles, in the same order as USER_HELP_PROGRAMME_GROUPS. */
export const USER_HELP_PROGRAMME_LABELS = {
  'devices/switch-to-routly': 'Switch to Routly from another provider',
  'devices/move-teltonika-trackers-to-routly': 'Move Teltonika trackers to Routly',
  'devices/move-cameras-from-other-platforms':
    'Move cameras from Howen VSS, Streamax Ceiba, Tracksolid Pro, Wialon or Traccar',
  'devices/import-units-and-zones': 'Import your units and zones from a file',
  'devices/replace-or-move-a-device': 'Replace a device or move it to another vehicle',
  'devices/organise-units-into-groups-and-views': 'Organise units into groups and views',
  'devices/send-a-command-to-a-device': 'Send a command to a device',
  'devices/set-up-ignition-fuel-and-temperature-sensors': 'Set up ignition, fuel and temperature sensors',
  'footage/investigate-a-collision': 'Investigate a collision',
  'footage/prepare-an-evidence-package': 'Prepare an evidence package for an insurer or the police',
  'fleet-routines/replay-a-vehicles-day-on-the-map': "Replay a vehicle's day on the map",
  'fleet-routines/see-where-every-vehicle-is-now': 'See where every vehicle is now',
  'fleet-routines/start-the-day-fleet-check': 'Start the day: a ten-minute fleet check',
  'fleet-routines/review-and-close-tasks': 'Review and close tasks',
  'fleet-routines/weekly-fleet-review-with-dashboards': 'Weekly fleet review with dashboards',
  'alerts-and-zones/create-an-alert': 'Create an alert',
  'alerts-and-zones/draw-a-zone-and-see-visits': 'Draw a zone and see who visited it',
  'alerts-and-zones/choose-what-notifies-you': 'Choose what notifies you',
  'drivers/add-drivers-and-assign-them-to-vehicles': 'Add drivers and assign them to vehicles',
  'drivers/find-out-who-was-driving': 'Find out who was driving',
  'account/sign-in-and-secure-your-account': 'Sign in and secure your account',
  'account/set-units-time-zone-and-appearance': 'Set units, time zone and appearance',
  'account/restore-something-you-deleted': 'Restore something you deleted',
}

/** Programme pages deliberately left out of the final navigation (none at present). */
export const EXCLUDED_PROGRAMME_SLUGS = []

/** Sidebar group labels in the order the finished site uses. */
export const EXPECTED_SIDEBAR_GROUPS = [
  'Devices',
  'Footage',
  'Fleet and access',
  'Fleet routines',
  'Alerts and zones',
  'Drivers',
  'Account',
  'Agents and API',
  'MCP tool reference',
  'Agent workflows',
  'Reports and dashboards',
  'Programmatic integrations',
]

/** Planned pages per final menu group; legacy articles are intentionally outside this programme list. */
export const NAVIGATION_PROGRAMME_GROUPS = EXPECTED_SIDEBAR_GROUPS.map((label) => ({
  label,
  slugs: [...PROGRAMME_GROUPS, ...USER_HELP_PROGRAMME_GROUPS]
    .filter((group) => group.label === label)
    .flatMap((group) => group.slugs),
})).filter((group) => group.slugs.length > 0)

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
  const slugs = ALL_PROGRAMME_SLUGS
  const originalSlugs = PROGRAMME_GROUPS.flatMap((group) => group.slugs)
  if (new Set(slugs).size !== slugs.length) errors.push('registry: programme slugs are not unique')
  if (originalSlugs.length !== 36) errors.push(`registry: expected 36 original programme slugs, found ${originalSlugs.length}`)
  if (USER_HELP_PROGRAMME_SLUGS.length !== 23) {
    errors.push(`registry: expected 23 user-help programme slugs, found ${USER_HELP_PROGRAMME_SLUGS.length}`)
  }
  if (slugs.length !== 59) errors.push(`registry: expected 59 programme slugs, found ${slugs.length}`)
  if (new Set(EXCLUDED_PROGRAMME_SLUGS).size !== EXCLUDED_PROGRAMME_SLUGS.length) {
    errors.push('registry: excluded programme slugs are not unique')
  }
  for (const slug of EXCLUDED_PROGRAMME_SLUGS) {
    if (!slugs.includes(slug)) errors.push(`registry: excluded slug ${slug} is not a programme slug`)
  }

  const navigationSlugs = NAVIGATION_PROGRAMME_GROUPS.flatMap((group) => group.slugs)
  if (navigationSlugs.length !== slugs.length || new Set(navigationSlugs).size !== slugs.length) {
    errors.push('registry: navigation programme must contain every planned slug exactly once')
  }
  for (const slug of slugs) {
    if (!navigationSlugs.includes(slug)) errors.push(`registry: navigation programme is missing ${slug}`)
  }
  for (const [slug, label] of Object.entries(USER_HELP_PROGRAMME_LABELS)) {
    if (!USER_HELP_PROGRAMME_SLUGS.includes(slug)) errors.push(`registry: label ${slug} is not a user-help slug`)
    if (!label.trim()) errors.push(`registry: user-help label for ${slug} is empty`)
  }
  if (Object.keys(USER_HELP_PROGRAMME_LABELS).length !== USER_HELP_PROGRAMME_SLUGS.length) {
    errors.push('registry: every user-help slug must have exactly one sidebar label')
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
