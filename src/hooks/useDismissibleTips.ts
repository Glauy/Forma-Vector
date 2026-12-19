import { useCallback, useEffect, useState } from 'react';

const TIPS_STORAGE_KEY = 'portrait_dna_dismissed_tips_v1';

export function useDismissibleTips() {
  const [dismissedIds, setDismissedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(TIPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(TIPS_STORAGE_KEY, JSON.stringify(dismissedIds));
    } catch {
      // ignore storage errors
    }
  }, [dismissedIds]);

  const isTipVisible = useCallback(
    (id: string) => !dismissedIds.includes(id),
    [dismissedIds]
  );

  const dismissTip = useCallback((id: string) => {
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const restoreTip = useCallback((id: string) => {
    setDismissedIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const restoreAllTips = useCallback(() => {
    setDismissedIds([]);
  }, []);

  return {
    isTipVisible,
    dismissTip,
    restoreTip,
    restoreAllTips,
    hasDismissedTips: dismissedIds.length > 0,
  };
}
