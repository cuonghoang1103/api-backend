/**
 * Chấm đề ngay trên máy: khách, chế độ luyện, và lúc máy chủ chưa trả lời. Cùng luật với `chamDe` của máy chủ
 * (src/services/ctlanguage/thiThuan.ts); deThi.test.ts chấm mọi đề thật bằng cả hai bên rồi so, lệch là đỏ.
 */
import type { CauThi, DeThi, DiemPhan, KetQuaCham, NhomCau, PhanThi, TraLoi } from './kieu';

/** Bỏ khoảng trắng và dấu câu, về chữ thường. */
export const chuanHoa = (s: string): string => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[\s　.,!?;:'"“”‘’。，、！？；：「」『』（）()·…—-]/g, '');

export type CauCoCho = { phan: PhanThi; nhom: NhomCau; cau: CauThi };
export const tatCaCau = (de: Pick<DeThi, 'phan'>): CauCoCho[] => de.phan.flatMap((phan) => phan.nhom.flatMap((nhom) => nhom.cau.map((cau) => ({ phan, nhom, cau }))));

export const daTraLoi = (tl: number | string | undefined | null): boolean => typeof tl === 'number' || !!String(tl ?? '').trim();

export function dungCau(c: CauThi, tl: number | string | undefined | null): boolean {
  if (!daTraLoi(tl)) return false;
  if (c.kieu === 'chon') return tl === c.dapAn;
  if (typeof tl !== 'string' || !Array.isArray(c.dapAn)) return false;
  const toi = chuanHoa(tl);
  return toi !== '' && c.dapAn.some((d) => chuanHoa(d) === toi);
}

export function chamDe(de: DeThi, traLoi: TraLoi): KetQuaCham {
  const sai: string[] = [], tuCanOn: string[] = [];
  const phan: DiemPhan[] = de.phan.map((p) => {
    let dat = 0, heSo = 0, dung = 0, tong = 0;
    for (const { cau: c } of tatCaCau({ phan: [p] })) {
      const h = c.diem ?? 1; heSo += h; tong += 1;
      if (dungCau(c, traLoi[c.id])) { dat += h; dung += 1; continue; }
      sai.push(c.id);
      for (const t of c.tu ?? []) if (!tuCanOn.includes(t) && tuCanOn.length < 60) tuCanOn.push(t);
    }
    return { id: p.id, ten: p.ten, kyNang: p.kyNang, dung, tong, diem: heSo ? Math.round((dat / heSo) * p.diemToiDa) : 0, diemToiDa: p.diemToiDa };
  });
  const cong = (k: 'diem' | 'diemToiDa' | 'dung' | 'tong') => phan.reduce((a, b) => a + b[k], 0);
  const diem = cong('diem');
  const x = de.xepLop;
  let xepLop: KetQuaCham['xepLop'];
  if (x) {
    const i = x.muc.findIndex((_, k) => !phan[k]?.tong || (phan[k].dung / phan[k].tong) * 100 < x.nguong);
    xepLop = i < 0 ? { ...x.vuot, vuot: true } : { ...x.muc[i], vuot: false };
  }
  return { diem, diemToiDa: cong('diemToiDa'), dung: cong('dung'), tong: cong('tong'), dat: de.diemDat > 0 ? diem >= de.diemDat : true, phan, sai, tuCanOn, ...(xepLop ? { xepLop } : {}) };
}

/**
 * Kỳ JLPT thật còn có điểm tối thiểu từng phần. N5 và N4: kiến thức ngôn ngữ cộng đọc từ 38/120, nghe từ 19/60; N3: nghe từ 19/60
 * (đề này gộp ngữ pháp với đọc nên hai phần kia của N3 không tách ra xét được).
 */
export function duoiDiemLiet(de: Pick<DeThi, 'kyThi' | 'cap'>, phan: Pick<DiemPhan, 'kyNang' | 'diem'>[]): ('nghe' | 'chu')[] {
  if (de.kyThi !== 'JLPT') return [];
  const d = (nghe: boolean) => phan.filter((p) => (p.kyNang === 'nghe') === nghe).reduce((a, p) => a + p.diem, 0);
  return [...(de.cap !== 'N3' && d(false) < 38 ? ['chu' as const] : []), ...(d(true) < 19 ? ['nghe' as const] : [])];
}
