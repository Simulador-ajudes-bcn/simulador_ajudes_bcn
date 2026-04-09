/**
 * Extracts simulation identifier from URL hash
 * @param {string} pattern - RegEx pattern to match (default: simulacio pattern)
 * @returns {string|null} - Extracted identifier or null
 */
export function extractIdentifierFromHash(
  pattern = /^#\/simulacio\/([a-zA-Z0-9]+)$/,
) {
  const hash = window.location.hash;
  const match = hash.match(pattern);
  return match ? match[1] : null;
}

/**
 * Gets simulation identifier from URL hash using default pattern
 * @returns {string|null} - Simulation identifier or null
 */
export function getSimulationIdentifier() {
  return extractIdentifierFromHash();
}
