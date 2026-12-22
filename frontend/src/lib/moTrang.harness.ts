/**
 * Mở một trang khi đã đăng nhập, bằng CHÍNH các store của web, đếm lượt gọi ra mạng. Chạy trong tiến trình con của
 * nhipMoTrang.test.ts (cần bí danh "@/" của frontend/tsconfig.json). In một dòng JSON.
 */
import { EventEmitter } from 'node:events';

const kho = new Map<string, string>();
const store = { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => { kho.set(k, String(v)); }, removeItem: (k: string) => { kho.delete(k); }, clear: () => kho.clear(), key: () => null, length: 0 };
const g = globalThis as Record<string, unknown>;
const cua = new EventTarget() as EventTarget & Record<string, unknown>;
Object.assign(cua, { localStorage: store, sessionStorage: store, location: { origin: 'http://x', pathname: '/', search: '' }, BroadcastChannel: globalThis.BroadcastChannel });
class AudioGia extends EventTarget { play() { return Promise.resolve(); } pause() {} load() {} }
Object.assign(g, { Audio: AudioGia, window: cua, localStorage: store, sessionStorage: store, document: Object.assign(new EventTarget(), { visibilityState: 'visible', cookie: '', documentElement: { lang: 'vi', classList: { add() {}, remove() {}, toggle() {} } } }) });

const doi = (ms: number) => new Promise((r) => { setTimeout(r, ms); });

async function main() {
  const { api, preferencesApi, messagingApi } = await import('@/lib/api');
  const { useAuthStore } = await import('@/store/authStore');
  const { usePreferencesStore } = await import('@/store/preferencesStore');
  const { useMessagingStore } = await import('@/store/messagingStore');
  const { workApi } = await import('@/lib/work-api');
  const { datNguonSocket, baoSocketMoi } = await import('@/lib/socket');
  const { boTinTuMinh } = await import('@/lib/nhipMoTrang');

  const T = '2026-12-22T03:00:00.000Z';
  let dem: Record<string, number> = {};
  api.defaults.adapter = async (config) => {
    const k = `${String(config.method).toUpperCase()} ${config.url}`;
    dem[k] = (dem[k] ?? 0) + 1;
    await doi(20);
    const u = String(config.url);
    const data = u === '/users/me/preferences' ? { theme: 'dark', ten: useAuthStore.getState().user?.username, preferences: { updatedAt: T, sound: { masterEnabled: true, volume: 0.5, enabled: {}, customFileName: {} }, notify: { types: {}, browserPush: false }, ui: { reduceMotion: false } } }
      : u.endsWith('unread-count') ? { count: 2 } : u.endsWith('/online') ? { userIds: [2] } : u.endsWith('/edit-lock') ? { locked: false } : /\/work\/projects\/\d+$/.test(u) ? { id: 7, permissions: {} } : [];
    return { data: { success: true, data }, status: 200, statusText: 'OK', headers: {}, config };
  };

  useAuthStore.setState({ user: { id: 1, username: 'mot' } as never, isAuthenticated: true });
  usePreferencesStore.setState({ localUpdatedAt: T });
  // Socket nối sau 0,9 giây và được báo hai lượt, đúng như lib/socket.ts làm trên web.
  const s = Object.assign(new EventEmitter(), { connected: false });
  datNguonSocket(() => new Promise((r) => { setTimeout(() => { s.connected = true; baoSocketMoi(s as never); r(s as never); }, 900); }) as never);

  await Promise.all([
    api.get('/users/me/preferences'), // ThemeContext
    usePreferencesStore.getState().pullFromServer(), // SoundInitializer
    useMessagingStore.getState().refreshUnread(), // huy hiệu ở thanh trên
    useMessagingStore.getState().init(),
    workApi.project(7).then(() => workApi.editLock(7)), // board rồi nút khoá trên header
  ]);
  await doi(2500); // chờ nhịp đẩy cài đặt
  const moTrang = dem;

  // Đứt mạng rồi nối lại: phải tải lại cả ba.
  dem = {};
  s.emit('disconnect'); s.emit('connect');
  await doi(200);
  const noiLai = dem;

  // Đổi tài khoản mà không tải lại trang: không được nhận bản nhớ của người trước.
  const truoc = (await preferencesApi.get()).data.data as unknown as { ten: string };
  useAuthStore.getState().setAuth({ userId: 2, username: 'hai', email: 'h@example.com', roles: [] } as never);
  const sau = (await preferencesApi.get()).data.data as unknown as { ten: string };

  // next-auth: mỗi lần đọc phiên phát tin bằng một kênh mới; tab này không tự nghe, tab khác thì có.
  const Goc = globalThis.BroadcastChannel;
  const w1 = { BroadcastChannel: Goc }; const w2 = { BroadcastChannel: Goc };
  boTinTuMinh(w1); boTinTuMinh(w2);
  let minh = 0; let tabKhac = 0;
  const n1 = new w1.BroadcastChannel('next-auth'); const n2 = new w2.BroadcastChannel('next-auth');
  n1.addEventListener('message', () => { minh++; }); n2.addEventListener('message', () => { tabKhac++; });
  new w1.BroadcastChannel('next-auth').postMessage({ event: 'session', data: { trigger: 'getSession' } });
  await doi(200);

  console.log(`KQ ${JSON.stringify({ moTrang, noiLai, taiKhoan: [truoc.ten, sau.ten], kenh: { minh, tabKhac } })}`);
  void messagingApi;
  process.exit(0);
}
void main();
