// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the
// received object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values of the
// manifest `config_schema`.
export const DEFAULT_CONFIG = {
  // Seconds between two reads of the Pod Point cloud. Gladys polls at most
  // once a minute: slower intervals are applied by skipping polls.
  poll_frequency: 120,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    // Config can arrive as strings from a form; never poll faster than a minute.
    poll_frequency: Number.isFinite(frequency) ? Math.max(60, frequency) : 120,
  };
}
