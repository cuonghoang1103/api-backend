'use client';
import { useState, useSyncExternalStore } from 'react';

const khongNghe = () => () => {};

/** true nếu component này ra đời từ HTML máy chủ (đang hydrate) — giữ nguyên suốt đời nó; false khi mở bằng điều hướng trong app. */
export function useTuHtmlMayChu(): boolean {
  const dang = useSyncExternalStore(khongNghe, () => false, () => true);
  return useState(dang)[0];
}
