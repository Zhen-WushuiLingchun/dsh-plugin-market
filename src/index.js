/** Host half of the persistent plugin-market bundle. */

export const name = 'dsh-plugin-market'

/**
 * Keep one Host Loader row so dsh-client-modules discovers this package's
 * `dsh.client` declaration and loads its browser half.
 */
export function apply() {}
