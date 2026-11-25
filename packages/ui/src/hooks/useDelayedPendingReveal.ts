import React from 'react';
import { afterDelay } from '@/lib/timing/afterDelay';

export const useDelayedPendingReveal = (active: boolean, delayMs: number): boolean => {
  const [revealed, setRevealed] = React.useState(active);
  if (!active && revealed) {
    setRevealed(false);
  }
  React.useEffect(() => {
    if (!active || revealed) return;
    return afterDelay(delayMs, () => setRevealed(true));
  }, [active, delayMs, revealed]);
  return active && revealed;
};
