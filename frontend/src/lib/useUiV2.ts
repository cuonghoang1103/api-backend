'use client';
import { useEffect, useState } from 'react';
import { UI_V2_DEFAULT } from './uiV2';

/** true when <html> has the ui-v2 class. First render = build default (matches SSR), corrected after mount. */
export function useUiV2(): boolean {
  const [on, setOn] = useState(UI_V2_DEFAULT);
  useEffect(() => {
    setOn(document.documentElement.classList.contains('ui-v2'));
  }, []);
  return on;
}
