'use client'

import createCache from '@emotion/cache'

// Create emotion cache for client-side styling
export default function createEmotionCache() {
  return createCache({ key: 'css', prepend: true })
}
