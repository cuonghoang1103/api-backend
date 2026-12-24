/** WEB-58: tắt trợ lý ở góc màn hình phải còn tắt sau khi tải lại trang. Chạy store thật trên localStorage giả. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const KHOA = 'cuong-sound-prefs-v1';
const kho = new Map<string, string>();
const ls = { getItem: (k: string) => kho.get(k) ?? null, setItem: (k: string, v: string) => void kho.set(k, String(v)), removeItem: (k: string) => void kho.delete(k), clear: () => kho.clear(), key: () => null, length: 0 };
const g = globalThis as unknown as Record<string, unknown>;
g.localStorage = ls; g.window = { localStorage: ls, addEventListener() {}, removeEventListener() {} };

const lay = async () => (await import('./preferencesStore')).usePreferencesStore;

describe('cài đặt người dùng nhớ qua tải lại', () => {
  it('tắt trợ lý thì bản lưu có ghi, nạp lại vẫn tắt; bật lại cũng nhớ', async () => {
    const st = await lay();
    st.setState({ schedulePush: () => {} });
    for (const v of [false, true, false]) {
      st.getState().setHienTroLy(v);
      assert.equal(JSON.parse(kho.get(KHOA)!).state.hienTroLy, v);
      const luu = kho.get(KHOA)!; st.setState({ hienTroLy: !v }); kho.set(KHOA, luu);
      await st.persist.rehydrate();
      assert.equal(st.getState().hienTroLy, v);
    }
  });
  it('bản lưu cũ thiếu khoá thì bỏ mốc giờ trên máy, để lần kéo sau nhận giá trị của tài khoản', async () => {
    const st = await lay(); const gio = '2026-12-24T03:00:00.000Z';
    kho.set(KHOA, JSON.stringify({ version: 0, state: { volume: 0.3, localUpdatedAt: gio, serverUpdatedAt: gio } }));
    await st.persist.rehydrate();
    assert.equal(st.getState().localUpdatedAt, null); assert.equal(st.getState().volume, 0.3);
    kho.set(KHOA, JSON.stringify({ version: 0, state: { hienTroLy: false, localUpdatedAt: gio, serverUpdatedAt: gio } }));
    await st.persist.rehydrate();
    assert.equal(st.getState().localUpdatedAt, gio); assert.equal(st.getState().hienTroLy, false);
  });
  it('mọi mục đẩy lên máy chủ đều phải nằm trong bản lưu ở trình duyệt', () => {
    const ma = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'preferencesStore.ts'), 'utf8');
    const doan = (tu: string, den: string) => ma.slice(ma.indexOf(tu), ma.indexOf(den, ma.indexOf(tu)));
    const khoa = (x: string) => new Set([...x.matchAll(/\bs\.([a-zA-Z]+)/g)].map((m) => m[1]));
    const day = khoa(doan('const patch: ServerPreferencesPatch', '};')); const luu = khoa(doan('partialize: (s)', '}),'));
    assert.ok(day.size >= 9, [...day].join());
    for (const k of day) assert.ok(luu.has(k), `${k} được đẩy lên máy chủ nhưng tải lại trang là mất`);
  });
});
