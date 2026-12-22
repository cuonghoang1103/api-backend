'use client';

import { createContext, useContext } from 'react';
import type { L } from './dungChung';

/** Nút đổi ngôn ngữ trong phòng chỉ đổi cho trang này, không đổi cả web (useNgonNguDe). */
const NN = createContext<(l: L) => void>(() => {});
export const NgonNguPhong = NN.Provider;
export const useDoiNgonNgu = () => useContext(NN);
