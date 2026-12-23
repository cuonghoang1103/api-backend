import { QueryClient } from '@tanstack/react-query';
import { thuLaiNeuTam } from './loiTam';

/**
 * Shared QueryClient.
 *
 * TanStack's provider creates its client via useState (one per browser
 * tab), which is correct — but that instance isn't reachable from code
 * OUTSIDE React, e.g. our Zustand stores. Those stores mutate the same
 * server data (playlists, etc.) and must be able to invalidate the
 * matching queries so the TanStack-driven UI updates in real time.
 *
 * We expose a browser singleton for exactly that. On the server we return
 * a fresh client per call so request state never leaks between users
 * (the App-Router pattern).
 */
/**
 * Thời gian giữ dữ liệu không ai dùng. Trên MÁY CHỦ phải là Infinity: số hữu hạn là một setTimeout, và mỗi lượt dựng trang để lại
 * một đồng hồ 30 phút giữ nguyên dữ liệu của lượt đó trong bộ nhớ (24/12/2026). Infinity ⇒ không hẹn giờ, xong lượt là được dọn.
 */
export const GIU_30_PHUT = typeof window === 'undefined' ? Infinity : 30 * 60_000;

function makeClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        gcTime: GIU_30_PHUT,
        retry: thuLaiNeuTam(2),
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: { retry: thuLaiNeuTam(1) },
    },
  });
}

let browserClient: QueryClient | null = null;

export function getQueryClient(): QueryClient {
  if (typeof window === 'undefined') return makeClient(); // server: per-request
  if (!browserClient) browserClient = makeClient();
  return browserClient;
}
