import type { RealProviderResult } from '../types'
import type { ProviderSearchPort, ProviderSearchQuery } from './ProviderSearchPort'

/**
 * Optional live adapter — wire HTTP calls to your vendor API here.
 * Suggested env: `VITE_PROVIDER_SEARCH_MODE=mock|live` (read via import.meta.env).
 * Keep mock as default so demos work without credentials.
 */
export class LiveProviderSearchStub implements ProviderSearchPort {
  async search(_query: ProviderSearchQuery): Promise<RealProviderResult[]> {
    return []
  }
}
