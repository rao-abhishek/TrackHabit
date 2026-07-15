// ============================================================================
// useMounted Hook — Hydration Shielding
// ============================================================================
// Returns false during SSR and the first render cycle.
// Returns true only after the component has mounted on the client.
// Use this to guard any UI that depends on browser-only state
// (localStorage, Date timezone, window dimensions) to prevent
// Next.js hydration HTML mismatch warnings.

import { useState, useEffect } from 'react';

export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted;
}
