/**
 * ✍️ Luyện viết chữ Hán tiếng Trung theo nét (29/11/2026) — API công khai `src/routes/ctlanguage.zhNet.routes.ts`.
 * Dữ liệu nét = định dạng `CharacterJson` của hanzi-writer (Make Me a Hanzi, Arphic Public License).
 * Hợp đồng iOS: docs/ctl-parity.md › "Luyện viết chữ Hán tiếng Trung".
 */
import type { CharacterJson } from 'hanzi-writer';
import api from '@/lib/api';
import type { CapZhNet } from './capZhNet';

/** Một chữ trong lưới: số nét + pinyin + âm Hán Việt + nghĩa (ghép từ Cầu Hán Việt ở server). */
export interface MucChuZh { c: string; soNet: number; py: string[]; hv: string[]; nghia: string | null; en: string | null }

const DS = new Map<string, Promise<MucChuZh[]>>();
const NET = new Map<string, Promise<CharacterJson>>();

export const apiZhNet = {
  /** Danh sách chữ một cấp (đúng thứ tự HSK 3.0). Nhớ theo phiên trang. */
  cap(cap: CapZhNet): Promise<MucChuZh[]> {
    let p = DS.get(cap);
    if (!p) {
      p = api.get(`/ctlanguage/zh-net/cap/${cap}`).then((r) => (r.data?.data?.chu ?? []) as MucChuZh[]);
      p.catch(() => DS.delete(cap));
      DS.set(cap, p);
    }
    return p;
  },
  /** Nét một chữ — trả thẳng `CharacterJson` (không bọc success/data). */
  net(c: string): Promise<CharacterJson> {
    let p = NET.get(c);
    if (!p) {
      const k = encodeURIComponent(c);
      // Ngoài 3.000 chữ HSK (mở bằng ?c=) ⇒ lùi về kho đầy đủ 9.500 chữ của /my-language (cùng dữ liệu hanzi-writer-data).
      p = api.get(`/ctlanguage/zh-net/chu/${k}`).then((r) => r.data as CharacterJson)
        .catch((e) => {
          if ((e as { response?: { status?: number } })?.response?.status !== 404) throw e;
          return api.get(`/my-language/hanzi-stroke/${k}`, { params: { lang: 'zh' } }).then((r) => r.data as CharacterJson);
        });
      p.catch(() => NET.delete(c));
      NET.set(c, p);
    }
    return p;
  },
};

export { CAP_ZH_NET, laNhomCao, SO_CHU_ZH_NET, tenCapZh, type CapZhNet } from './capZhNet';
export { docTienDo, ghiLanViet, luuTienDo, type TienDoChu } from './zhNetTienDo';
