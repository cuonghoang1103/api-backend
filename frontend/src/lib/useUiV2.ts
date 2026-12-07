'use client';
import { useEffect, useState } from 'react';
import { UI_V2_DEFAULT, apLopUiV2 } from './uiV2';

/** true when <html> has the ui-v2 class. First render = build default (matches SSR), corrected after mount.
 *  Sau khi gắn còn gắn lại lớp `ui-v2` nếu nó bị mất (React dựng lại <html> khi hydrate lỗi — xem `apLopUiV2`). */
export function useUiV2(): boolean {
  const [on, setOn] = useState(UI_V2_DEFAULT);
  useEffect(() => {
    setOn(apLopUiV2());
  }, []);
  return on;
}
