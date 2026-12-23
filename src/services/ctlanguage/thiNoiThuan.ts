/**
 * CT Language — THI NÓI VỚI GIÁM KHẢO AI (15/11/2026): phần THUẦN — khuôn "đề nói", dựng kịch bản giám khảo từ đề IELTS
 * Speaking của web (Part 1–2–3) và từ đề HSKK sẵn có, chấm phần nhắc lại, gộp điểm HSKK.
 *
 *   npx tsx --test src/services/ctlanguage/thiNoiThuan.test.ts
 *
 * Giám khảo đi theo KỊCH BẢN (như phòng thi thật: giám khảo IELTS đọc câu hỏi trong sổ, HSKK phát băng) — mỗi lượt máy
 * chủ đọc đúng câu của bước kế, KHÔNG gọi model ⇒ nhanh, đúng đề, không tốn tiền. Model chỉ chạy MỘT lần lúc chấm.
 * App giữ nhịp: trần giây mỗi câu (`giayNoi`), trần giây mỗi phần (`giayToiDa` — hết giờ thì bỏ các câu còn lại của phần),
 * Part 2 có thẻ đề + `giayChuanBi`. Dịch vụ + CSDL: `thiNoi.ts`. Luồng tiếng: `/ctlanguage/ai/goi/luong` (`goiCuongMini.ts`).
 */
import { chuanHoaDapAn, type DeThi, type NnThi } from './thiThuan.js';

export const KIEU_BUOC = ['hoi', 'nhacLai', 'the', 'noiDai', 'ket'] as const;
export type KieuBuoc = (typeof KIEU_BUOC)[number];

export interface BuocNoi {
  /** id phần chứa bước này. */
  phan: string;
  /** hoi: hỏi–đáp · nhacLai: nghe rồi nhắc lại · the: đưa thẻ đề + chuẩn bị (không trả lời) · noiDai: nói dài theo thẻ · ket: lời kết. */
  kieu: KieuBuoc;
  /** Lời giám khảo (ngôn ngữ thi) — máy chủ đọc nguyên văn. */
  loi: string;
  /** Câu hỏi cốt lõi ghi vào bản ghi để chấm (mặc định = `loi`). nhacLai: câu phải nhắc lại. */
  hoi?: string;
  /** Thẻ đề (IELTS Part 2) hiện trên màn từ bước `the` tới hết bước `noiDai`. */
  the?: { de: string; goiY: string[] };
  /** Chữ hiện kèm trên màn (HSKK phần 3: câu hỏi + pinyin). */
  hien?: string;
  giayChuanBi?: number;
  /** Trần giây cho câu trả lời. 0 = bước không chờ trả lời (`the`, `ket`). */
  giayNoi: number;
  /** Câu làm quen (hỏi tên…) — không đưa vào chấm. */
  khongCham?: boolean;
  /**
   * 01/12/2026 — ẢNH hiện trên màn ở bước này (bước hỏi về tranh của đề JPD). Slug `ai-*` ⇒ R2 `hoc/hinh/<slug>.webp`
   * (vẽ bằng `scripts/hinh/ai/de-thi-noi.json` + `ve-ai.mts`). Thẻ thông tin in kèm tranh (tên, giá, giờ…) nằm ở `the.goiY`.
   */
  anh?: string;
  /**
   * 02/12/2026 — bước ĐỌC TO (phần READING của thi nói JPD113, 30 điểm): `kieu` vẫn là 'hoi' để app cũ hiện `hien`
   * (bài đọc + kana) và ghi âm như câu thường; app mới vẽ bài theo CỤM (文節) từ đây. Máy chấm đối chiếu với `kana`.
   */
  docTo?: { tieuDe: string; dong: Array<{ vai?: string; cum: Array<{ jp: string; kana: string; romaji?: string; vi?: string }> }> };
  /** Mô tả chữ đầy đủ của tranh (chữ thay thế khi ảnh chưa tải / VoiceOver; máy chấm dùng để đối chiếu đáp án). */
  moTaAnh?: string;
  /** Câu trả lời mẫu điểm tối đa (đề JPD) — máy chấm đối chiếu; app chỉ hiện SAU khi chấm. */
  mau?: string;
  /** Thông tin cốt lõi bắt buộc có trong câu trả lời (đề JPD) — máy chấm đối chiếu; app hiện sau khi chấm. */
  dapAn?: string;
  /** Điểm tối đa của câu (đề JPD, theo phiếu chấm của trường: JPD113 tranh 15 · không tranh 10; JPD123 mỗi câu 15). */
  diem?: number;
  /**
   * 08/12/2026 — số ポイント (điểm ngữ pháp, đánh số liên tục theo sách できる日本語: Bài 1 = 1–6 … Bài 7 = 61–71) mà câu
   * hỏi TRANH này luyện. Dùng cho bảng phủ ポイント → đề (test) và cho "Gọi CuongMini theo bài" (hỏi bằng tranh đúng điểm).
   */
  pt?: number[];
}

export interface PhanNoi { id: string; ten: string; moTa: string; /** Trần giây cả phần; 0 = không giới hạn. */ giayToiDa: number }

export interface DeNoi {
  id: string;
  nn: NnThi;
  /** IELTS | HSKK */
  kyThi: string;
  /** IELTS-NOI | HSKK-SO */
  cap: string;
  ten: string;
  moTa: string;
  phut: number;
  /** Điểm đạt: IELTS = band × 10 (60 = band 6.0) trên 90; HSKK = 60 trên 100. */
  diemDat: number;
  diemToiDa: number;
  /** Thứ tự hiển thị trong cấp (đề IELTS sinh từ web = số bộ đề web). */
  thuTu?: number;
  /** id đề gốc (đề IELTS Speaking của web / đề HSKK của phòng thi) — ghi vào sổ chấm. */
  nguon?: string;
  /** Đề JPD: điểm tác phong / chào hỏi (Presenting) — chấm từ lời chào đầu buổi + lời cảm ơn cuối buổi. */
  diemTacPhong?: number;
  /** Đề DEKIRU-NOI: số bài Dekiru (1–15) — câu hỏi chỉ dùng ngữ pháp/từ vựng tới hết bài này (app lọc theo bài). */
  bai?: number;
  phan: PhanNoi[];
  buoc: BuocNoi[];
}

/**
 * THI NÓI TIẾNG NHẬT JPD (01/12/2026) — phần hỏi–đáp của bài thi cuối kỳ "Nói" (30% điểm môn) ở ĐH FPT.
 *   JPD113-NOI (Dekiru 第1–3課): 1 câu không tranh (10đ) + MỘT tranh, 3 câu hỏi (15đ × 3) + tác phong 5đ
 *     — phiếu chấm "Hướng dẫn ôn tập thi nói môn JPD113" 09/06/2025 (xem frontend …/dekiru/bai/thiThu113.ts).
 *   JPD123-NOI (Dekiru 第4–7課): câu ① có tranh + câu ②③ không tranh (15đ × 3) + tác phong 10đ
 *     — "JPD123 HD thi nói (Dành cho SV)" (xem …/dekiru/bai/thiCuoiKy123.ts).
 * Phần READING (đọc to đoạn văn) của đề thật CHƯA có ở đây ⇒ tổng quy về thang 100 trên phần hỏi–đáp + tác phong.
 */
export const KY_THI_NOI = ['IELTS', 'HSKK', 'JPD'] as const;
/** + DEKIRU-NOI (01/12/2026): luyện nói THEO TỪNG BÀI Dekiru 1–15, mỗi bài 2 đề, khuôn + phiếu chấm như JPD113; `bai` = số bài. */
export const CAP_JPD_NOI = ['JPD113-NOI', 'JPD123-NOI', 'DEKIRU-NOI'] as const;
const LA_ANH = /^ai-[a-z0-9-]{3,80}$/;

const coChu = (v: unknown, n = 1): v is string => typeof v === 'string' && v.trim().length >= n;

export function kiemDeNoi(de: DeNoi): string[] {
  const loi: string[] = [];
  const o = de?.id ?? '(không id)';
  if (!/^[a-z0-9-]{3,40}$/.test(String(de?.id ?? ''))) loi.push(`${o}: id phải khớp ^[a-z0-9-]{3,40}$`);
  if (!['en', 'ja', 'zh'].includes(de.nn)) loi.push(`${o}: nn phải là en|ja|zh`);
  if (!(KY_THI_NOI as readonly string[]).includes(de.kyThi)) loi.push(`${o}: kyThi phải là ${KY_THI_NOI.join('|')}`);
  const laJpd = de.kyThi === 'JPD';
  if (laJpd && (de.nn !== 'ja' || !(CAP_JPD_NOI as readonly string[]).includes(de.cap))) loi.push(`${o}: đề JPD phải nn ja + cap ${CAP_JPD_NOI.join('|')}`);
  if (laJpd && !(Number(de.diemTacPhong) >= 0)) loi.push(`${o}: đề JPD phải có diemTacPhong`);
  if (de.cap === 'DEKIRU-NOI' && !(Number.isInteger(de.bai) && de.bai! >= 1 && de.bai! <= 55)) loi.push(`${o}: đề DEKIRU-NOI phải có bai 1–55`);
  if (!coChu(de.cap) || !coChu(de.ten) || !coChu(de.moTa)) loi.push(`${o}: thiếu cap/ten/moTa`);
  if (!(de.phut > 0 && de.phut <= 40)) loi.push(`${o}: phut 1–40`);
  if (!(de.diemToiDa > 0) || !(de.diemDat >= 0 && de.diemDat <= de.diemToiDa)) loi.push(`${o}: diemDat/diemToiDa không hợp lệ`);
  const idPhan = new Set((de.phan ?? []).map((p) => p.id));
  if (!de.phan?.length || idPhan.size !== de.phan.length) loi.push(`${o}: phan trống hoặc trùng id`);
  for (const p of de.phan ?? []) if (!coChu(p.ten) || !(p.giayToiDa >= 0)) loi.push(`${o}/${p.id}: thiếu tên phần / giayToiDa`);
  if (!Array.isArray(de.buoc) || de.buoc.length < 3 || de.buoc.length > 60) { loi.push(`${o}: buoc phải có 3–60 bước`); return loi; }
  let truoc = -1;
  de.buoc.forEach((b, i) => {
    const ob = `${o}/bước ${i + 1}`;
    if (!(KIEU_BUOC as readonly string[]).includes(b.kieu)) loi.push(`${ob}: kieu không hợp lệ`);
    if (!idPhan.has(b.phan)) loi.push(`${ob}: phần "${b.phan}" không có`);
    const vt = (de.phan ?? []).findIndex((p) => p.id === b.phan);
    if (vt < truoc) loi.push(`${ob}: các bước phải đi theo thứ tự phần`);
    truoc = Math.max(truoc, vt);
    if (!coChu(b.loi, 2) || b.loi.length > 900) loi.push(`${ob}: loi trống hoặc dài quá 900 ký tự`);
    if (/[\[\]{}<>]/.test(b.loi)) loi.push(`${ob}: loi không được chứa thẻ / ngoặc vuông`);
    if (b.kieu === 'the') {
      if (!b.the || !coChu(b.the.de, 8) || !Array.isArray(b.the.goiY)) loi.push(`${ob}: bước thẻ đề phải có the.de + the.goiY`);
      if (!(b.giayChuanBi! > 0)) loi.push(`${ob}: bước thẻ đề phải có giayChuanBi`);
      if (b.giayNoi !== 0) loi.push(`${ob}: bước thẻ đề không chờ trả lời (giayNoi = 0)`);
    } else if (b.kieu === 'ket') {
      if (b.giayNoi !== 0) loi.push(`${ob}: lời kết không chờ trả lời`);
    } else if (!(b.giayNoi >= 5 && b.giayNoi <= 150)) loi.push(`${ob}: giayNoi 5–150`);
    if (b.kieu === 'nhacLai' && !coChu(b.hoi)) loi.push(`${ob}: bước nhắc lại phải có hoi (câu gốc)`);
    if (b.anh !== undefined && !LA_ANH.test(String(b.anh))) loi.push(`${ob}: anh phải là slug ai-… (a-z0-9-)`);
    if (b.anh !== undefined && !coChu(b.moTaAnh, 20)) loi.push(`${ob}: bước có ảnh phải có moTaAnh (chữ thay thế)`);
    if (b.pt !== undefined && (!Array.isArray(b.pt) || !b.pt.length || b.pt.some((x) => !Number.isInteger(x) || x < 1 || x > 400) || !b.anh || b.kieu !== 'hoi')) loi.push(`${ob}: pt phải là mảng số ポイント 1–400, chỉ ở câu hỏi có tranh`);
    if (laJpd && b.kieu === 'hoi' && !b.khongCham) {
      if (!coChu(b.hoi) || !coChu(b.mau) || !coChu(b.dapAn)) loi.push(`${ob}: câu JPD phải có hoi + mau + dapAn`);
      const tran = b.docTo ? 30 : 20;
      if (!(Number(b.diem) > 0 && Number(b.diem) <= tran)) loi.push(`${ob}: câu JPD phải có diem 1–${tran}`);
      if (b.docTo && (!coChu(b.docTo.tieuDe) || !b.docTo.dong?.length || b.docTo.dong.some((d) => !d.cum?.length || d.cum.some((c) => !coChu(c.jp, 1) || !coChu(c.kana, 1))))) loi.push(`${ob}: bước đọc to phải có docTo.tieuDe + dong[].cum[] (jp, kana)`);
    }
  });
  if (laJpd) {
    const cham = de.buoc.filter((b) => b.giayNoi > 0 && !b.khongCham);
    const tong = cham.reduce((a, b) => a + (Number(b.diem) || 0), 0);
    if (cham.some((b) => b.kieu !== 'hoi')) loi.push(`${o}: đề JPD chỉ có bước hoi được chấm`);
    if (!de.buoc.some((b) => b.anh)) loi.push(`${o}: đề JPD phải có ít nhất một bước có ảnh`);
    if (!(tong > 0)) loi.push(`${o}: đề JPD tổng điểm câu = 0`);
  }
  if (de.buoc[de.buoc.length - 1]!.kieu !== 'ket') loi.push(`${o}: bước cuối phải là lời kết`);
  if (de.buoc.filter((b) => b.kieu === 'ket').length !== 1) loi.push(`${o}: chỉ một lời kết`);
  return loi;
}

/** Tóm tắt cho danh mục. */
export function tomTatDeNoi(de: DeNoi) {
  return {
    id: de.id, nn: de.nn, kyThi: de.kyThi, cap: de.cap, ten: de.ten, moTa: de.moTa, phut: de.phut, diemDat: de.diemDat, diemToiDa: de.diemToiDa,
    ...(de.bai !== undefined ? { bai: de.bai } : {}),
    soCau: de.buoc.filter((b) => b.giayNoi > 0 && !b.khongCham).length,
    phan: de.phan.map((p) => ({ id: p.id, ten: p.ten, moTa: p.moTa, soCau: de.buoc.filter((b) => b.phan === p.id && b.giayNoi > 0 && !b.khongCham).length })),
  };
}

// ─── IELTS Speaking: từ đề của web ────────────────────────────

/** Hình dạng `DeNoi` của web (`frontend/…/thi-may/de/types.ts`) — chỉ các trường dùng tới. */
export interface NguonNoiIelts {
  moTa: string;
  phut: number;
  part1: { chuDe: string; cau: string[] }[];
  part2: { cueCard: string; goiY: string[]; cauChot: string[] };
  part3: { chuDe: string; cau: string[] }[];
}

const haDau = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0]!.toLowerCase() + s.slice(1) : s);

export function deNoiIelts(so: number, muc: string, d: NguonNoiIelts, nguon: string): DeNoi {
  const buoc: BuocNoi[] = [];
  buoc.push({ phan: 'p1', kieu: 'hoi', khongCham: true, giayNoi: 15, loi: 'Good afternoon. My name is CuongMini, and I will be your examiner today. Can you tell me your full name, please?' });
  d.part1.forEach((t, ti) => t.cau.forEach((c, ci) => {
    const dan = ci > 0 ? '' : ti === 0
      ? `Thank you. Now, in this first part, I'd like to ask you some questions about yourself. Let's talk about ${haDau(t.chuDe)}. `
      : `Now let's talk about ${haDau(t.chuDe)}. `;
    buoc.push({ phan: 'p1', kieu: 'hoi', loi: dan + c, hoi: c, giayNoi: 40 });
  }));
  const dong = d.part2.cueCard.split('\n').map((x) => x.trim()).filter(Boolean);
  const deThe = dong[0]!;
  const goiY = dong.slice(1).filter((x) => !/^you should say:?$/i.test(x)).map((x) => x.replace(/^•\s*/, ''));
  buoc.push({
    phan: 'p2', kieu: 'the', giayChuanBi: 60, giayNoi: 0, the: { de: deThe, goiY },
    loi: `Thank you. Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Before you talk, you'll have one minute to think about what you're going to say. You can make some notes if you wish. Here is your topic. ${deThe}`,
  });
  buoc.push({
    phan: 'p2', kieu: 'noiDai', giayNoi: 120, hoi: d.part2.cueCard.replace(/\n+/g, ' ').replace(/•\s*/g, '— '), the: { de: deThe, goiY },
    loi: "All right? Remember, you have one to two minutes for this, so don't worry if I stop you. I'll tell you when the time is up. Can you start speaking now, please?",
  });
  d.part2.cauChot.forEach((c, i) => buoc.push({ phan: 'p2', kieu: 'hoi', loi: (i === 0 ? 'Thank you. ' : '') + c, hoi: c, giayNoi: 30 }));
  d.part3.forEach((t, ti) => t.cau.forEach((c, ci) => {
    const dan = ci > 0 ? '' : ti === 0
      ? `We've been talking about the topic on your card, and I'd like to discuss with you one or two more general questions related to this. Let's consider first of all ${haDau(t.chuDe)}. `
      : `Let's move on to ${haDau(t.chuDe)}. `;
    buoc.push({ phan: 'p3', kieu: 'hoi', loi: dan + c, hoi: c, giayNoi: 60 });
  }));
  buoc.push({ phan: 'p3', kieu: 'ket', giayNoi: 0, loi: 'Thank you very much. That is the end of the speaking test.' });
  return {
    id: `ielts-noi-de-${so}`, nn: 'en', kyThi: 'IELTS', cap: 'IELTS-NOI', ten: `IELTS Speaking · Đề ${so}`,
    moTa: `Giám khảo AI hỏi đủ Part 1–2–3 (${muc}). ${d.moTa}`.slice(0, 300), phut: d.phut, diemDat: 60, diemToiDa: 90, nguon,
    phan: [
      { id: 'p1', ten: 'Part 1 · Introduction & interview', moTa: 'Câu hỏi ngắn về bản thân, 4–5 phút', giayToiDa: 300 },
      { id: 'p2', ten: 'Part 2 · Long turn', moTa: 'Thẻ đề: 1 phút chuẩn bị, nói 1–2 phút', giayToiDa: 0 },
      { id: 'p3', ten: 'Part 3 · Discussion', moTa: 'Thảo luận sâu hơn về chủ đề Part 2, 4–5 phút', giayToiDa: 300 },
    ],
    buoc,
  };
}

// ─── HSKK: từ đề HSKK của phòng thi ───────────────────────────

/** Phần chữ Hán đứng đầu ("请介绍一下你的家人。 Qǐng… — Hãy…" ⇒ "请介绍一下你的家人。"). */
export function chuHanDau(s: string): string {
  const m = String(s ?? '').match(/^[^A-Za-zĀ-ɏ]+/);
  return (m ? m[0] : s).replace(/(?<![\s—–-])[\s—–-]+$/, '').trim();
}

/** Đề HSKK (`kyThi: HSKK`, 3 nhóm: nhắc lại · nghe–trả lời · trả lời) ⇒ kịch bản giám khảo. null nếu đề không đúng dạng. */
export function deNoiHskk(de: DeThi): DeNoi | null {
  const nhom = de.phan.flatMap((p) => p.nhom);
  if (de.kyThi !== 'HSKK' || nhom.length !== 3) return null;
  const [n1, n2, n3] = nhom as [typeof nhom[0], typeof nhom[0], typeof nhom[0]];
  const buoc: BuocNoi[] = [
    { phan: 'p1', kieu: 'hoi', khongCham: true, giayNoi: 10, loi: '你好！你叫什么名字？' },
    { phan: 'p1', kieu: 'hoi', khongCham: true, giayNoi: 10, loi: '你是哪国人？' },
  ];
  n1.cau.forEach((c, i) => {
    const cau = c.mau ?? c.nghe?.[0]?.t ?? '';
    buoc.push({ phan: 'p1', kieu: 'nhacLai', loi: (i === 0 ? '好，现在开始第一部分，听后重复。' : '') + cau, hoi: cau, giayNoi: 10 });
  });
  n2.cau.forEach((c, i) => {
    const hoi = c.nghe?.map((x) => x.t).join('') ?? chuHanDau(c.de ?? '');
    buoc.push({ phan: 'p2', kieu: 'hoi', loi: (i === 0 ? '现在开始第二部分，听后回答。' : '') + hoi, hoi, giayNoi: 12 });
  });
  const hoi3 = n3.cau.map((c) => ({ han: chuHanDau(c.de ?? ''), hien: c.de ?? '' }));
  buoc.push({
    phan: 'p3', kieu: 'the', giayChuanBi: 120, giayNoi: 0,
    the: { de: 'Phần 3 — trả lời hai câu hỏi, mỗi câu nói khoảng 1 phút rưỡi.', goiY: hoi3.map((h) => h.hien) },
    loi: '现在开始第三部分，回答问题。请先准备一下。',
  });
  hoi3.forEach((h, i) => buoc.push({ phan: 'p3', kieu: 'noiDai', loi: `第${['一', '二', '三'][i] ?? i + 1}个问题：${h.han}`, hoi: h.han, hien: h.hien, giayNoi: 90 }));
  buoc.push({ phan: 'p3', kieu: 'ket', giayNoi: 0, loi: '考试结束，谢谢你！' });
  return {
    id: `${de.id}-giam-khao`.slice(0, 40), nn: 'zh', kyThi: 'HSKK', cap: de.cap, ten: `${de.ten} · giám khảo AI`,
    moTa: 'Giám khảo AI đọc đề như phòng thi HSKK: nghe–nhắc lại 15 câu, nghe–trả lời 10 câu, trả lời 2 câu (thi thật chuẩn bị 7 phút, ở đây 2 phút). Cuối buổi chấm điểm /100.',
    phut: 17, diemDat: 60, diemToiDa: 100, nguon: de.id,
    phan: [
      { id: 'p1', ten: 'Phần 1 · 听后重复', moTa: 'Nghe rồi nhắc lại nguyên câu', giayToiDa: 0 },
      { id: 'p2', ten: 'Phần 2 · 听后回答', moTa: 'Nghe câu hỏi, trả lời ngắn', giayToiDa: 0 },
      { id: 'p3', ten: 'Phần 3 · 回答问题', moTa: 'Trả lời hai câu hỏi, mỗi câu ~1,5 phút', giayToiDa: 0 },
    ],
    buoc,
  };
}

// ─── Chấm ─────────────────────────────────────────────────────

/** Độ khớp 0…1 giữa câu người học nói (chữ máy nghe ra) và câu gốc — dãy con chung dài nhất trên chữ đã chuẩn hoá. */
export function doKhopNhacLai(noi: string, goc: string): number {
  const a = [...chuanHoaDapAn(noi)], b = [...chuanHoaDapAn(goc)];
  if (!a.length || !b.length) return 0;
  let truoc = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const nay = [0];
    for (let j = 1; j <= b.length; j++) nay[j] = a[i - 1] === b[j - 1] ? truoc[j - 1]! + 1 : Math.max(truoc[j]!, nay[j - 1]!);
    truoc = nay;
  }
  // Nói thừa nhiều chữ cũng bị trừ (2·LCS / (|a| + |b|)).
  return (2 * truoc[b.length]!) / (a.length + b.length);
}

export interface BanGhiNoi { buoc: number; text: string; giay: number }

/** Bản ghi app gửi ⇒ sạch: chỉ bước có thật + chờ trả lời, mỗi bước một dòng, chữ ≤ 4000. */
export function sachBanGhiNoi(de: DeNoi, raw: unknown): BanGhiNoi[] {
  const ra = new Map<number, BanGhiNoi>();
  for (const x of Array.isArray(raw) ? raw.slice(0, 80) : []) {
    const i = Number((x as { buoc?: unknown })?.buoc);
    const b = Number.isInteger(i) ? de.buoc[i] : undefined;
    if (!b || b.giayNoi <= 0) continue;
    const text = String((x as { text?: unknown }).text ?? '').trim().slice(0, 4000);
    const giay = Math.max(0, Math.min(200, Math.round(Number((x as { giay?: unknown }).giay) || 0)));
    ra.set(i, { buoc: i, text, giay });
  }
  return [...ra.values()].sort((a, b) => a.buoc - b.buoc);
}

/** Điểm phần nhắc lại (0–100) = trung bình độ khớp của MỌI câu nhắc lại trong đề (câu bỏ = 0). */
export function diemNhacLai(de: DeNoi, banGhi: BanGhiNoi[]): { diem: number; soCau: number; soKhop: number } {
  const cau = de.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.kieu === 'nhacLai');
  if (!cau.length) return { diem: 0, soCau: 0, soKhop: 0 };
  const theo = new Map(banGhi.map((x) => [x.buoc, x]));
  const muc = cau.map((x) => doKhopNhacLai(theo.get(x.i)?.text ?? '', x.b.hoi ?? x.b.loi));
  return { diem: Math.round((muc.reduce((a, m) => a + m, 0) / cau.length) * 100), soCau: cau.length, soKhop: muc.filter((m) => m >= 0.8).length };
}

/** HSKK sơ cấp: nhắc lại 30% · nghe–trả lời 30% · trả lời 40% (đề thật chấm tổng thể /100, đạt 60). */
export function tongHskk(nhacLai: number, traLoiNgan: number, traLoiDai: number): number {
  const k = (x: number) => Math.min(100, Math.max(0, Number.isFinite(x) ? x : 0));
  return Math.round(k(nhacLai) * 0.3 + k(traLoiNgan) * 0.3 + k(traLoiDai) * 0.4);
}

export interface TieuChiNoi { ma: string; ten: string; diem: number; nhanXet: string; /** Điểm tối đa của tiêu chí (đề JPD chấm theo điểm thô từng câu); không có = thang 0–100 / band. */ toiDa?: number }
/** Kết quả chấm gửi app — cùng dáng `KetQuaCham` của cuộc gọi CuongMini (+ lỗi cần sửa). */
export interface KetQuaThiNoi {
  thang: 'band' | 'diem';
  tong: number;
  dat: boolean;
  tieuChi: TieuChiNoi[];
  nhanXet: string;
  goiY: string[];
  loi: { goc: string; sua: string; vi: string }[];
  /** Phát âm chấm từ đâu: 'chu' = ước lượng từ chữ máy nghe ra (không có điểm phát âm đo từ tiếng). */
  phatAm: 'chu' | 'azure+ai';
}

const s = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

/** Đọc JSON model trả khi chấm HSKK phần 2 + 3. null = hỏng. */
export function docChamHskk(raw: string): { p2: { diem: number; nhanXet: string }; p3: { diem: number; nhanXet: string }; nhanXet: string; goiY: string[]; loi: KetQuaThiNoi['loi'] } | null {
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  let j: Record<string, unknown>;
  try { j = JSON.parse(raw.slice(a, b + 1)) as Record<string, unknown>; } catch { return null; }
  const phan = (k: string) => {
    const x = (j[k] && typeof j[k] === 'object' ? j[k] : {}) as Record<string, unknown>;
    const d = Number(x.diem);
    return Number.isFinite(d) ? { diem: Math.round(Math.min(100, Math.max(0, d))), nhanXet: s(x.nhanXet, 400) } : null;
  };
  const p2 = phan('phan2'), p3 = phan('phan3');
  if (!p2 || !p3) return null;
  return {
    p2, p3, nhanXet: s(j.nhanXet, 600),
    goiY: (Array.isArray(j.goiY) ? j.goiY : []).map((x) => s(x, 200)).filter(Boolean).slice(0, 4),
    loi: (Array.isArray(j.loi) ? j.loi : []).map((x) => x as Record<string, unknown>).map((x) => ({ goc: s(x?.goc, 200), sua: s(x?.sua, 200), vi: s(x?.vi, 200) })).filter((x) => x.goc && x.sua).slice(0, 8),
  };
}

// ─── JPD (thi nói tiếng Nhật FPT): dựng kịch bản + chấm ─────────

/** Một câu hỏi của đề JPD (nguồn soạn — `content/ctlanguage/de-thi-noi/jpd*.json` dựng bằng `deNoiJpd`). */
export interface CauJpd { loi: string; hien: string; vi: string; mau: string; dapAn: string; /** ポイント câu tranh luyện. */ pt?: number[] }
export interface NguonNoiJpd {
  cap: (typeof CAP_JPD_NOI)[number];
  /** JPD113/123: số đề. DEKIRU-NOI: số thứ tự đề trong bài (1, 2…). */
  so: number;
  /** DEKIRU-NOI: số bài Dekiru. */
  bai?: number;
  chuDe: string;
  khongTranh: CauJpd[];
  tranh: { anh: string; moTa: string; the: string[]; gioiThieu: string; gioiThieuHien: string; cau: CauJpd[] };
}

const CAU_HINH_JPD = {
  'JPD113-NOI': { mon: 'JPD113', bai: 'Dekiru 第1–3課', diemKhongTranh: 10, diemTranh: 15, tacPhong: 5, phut: 6, tranhTruoc: false },
  'JPD123-NOI': { mon: 'JPD123', bai: 'Dekiru 第4–7課', diemKhongTranh: 15, diemTranh: 15, tacPhong: 10, phut: 5, tranhTruoc: true },
  'DEKIRU-NOI': { mon: 'Dekiru', bai: 'Dekiru', diemKhongTranh: 10, diemTranh: 15, tacPhong: 5, phut: 6, tranhTruoc: false },
} as const;

const hienCau = (c: CauJpd) => `${c.hien.trim()}\nNghĩa: ${c.vi.trim()}`;

/**
 * Đề JPD ⇒ kịch bản giám khảo: chào (không chấm) → [JPD113: câu không tranh → giới thiệu tranh → 3 câu tranh]
 * [JPD123: giới thiệu tranh → câu ① tranh → câu ②③ không tranh] → giám khảo báo hết giờ (người thi cảm ơn — chấm tác phong)
 * → lời kết. Mỗi bước về tranh mang `anh` + thẻ thông tin (`the.goiY`).
 */
export function deNoiJpd(n: NguonNoiJpd): DeNoi {
  const ch = CAU_HINH_JPD[n.cap];
  const the = { de: `Nhìn tranh và thẻ thông tin — giám khảo sẽ hỏi ${n.tranh.cau.length === 1 ? 'một câu' : `${n.tranh.cau.length} câu`} về tranh này.`, goiY: n.tranh.the };
  const anh = { anh: n.tranh.anh, moTaAnh: n.tranh.moTa };
  const pTranh = ch.tranhTruoc ? 'p1' : 'p2', pKhong = ch.tranhTruoc ? 'p2' : 'p1';
  const khong: BuocNoi[] = n.khongTranh.map((c) => ({
    phan: pKhong, kieu: 'hoi', loi: c.loi, hoi: c.loi, hien: hienCau(c), mau: c.mau, dapAn: c.dapAn, diem: ch.diemKhongTranh, giayNoi: 40,
  }));
  const tranh: BuocNoi[] = [
    { phan: pTranh, kieu: 'the', loi: n.tranh.gioiThieu, hien: n.tranh.gioiThieuHien, the, ...anh, giayChuanBi: 10, giayNoi: 0 },
    ...n.tranh.cau.map((c): BuocNoi => ({
      phan: pTranh, kieu: 'hoi', loi: c.loi, hoi: c.loi, hien: hienCau(c), the, ...anh, mau: c.mau, dapAn: c.dapAn, diem: ch.diemTranh, giayNoi: 40,
      ...(c.pt?.length ? { pt: c.pt } : {}),
    })),
  ];
  const cuoi = 'p2'; // cả hai khuôn đều kết thúc ở phần 2
  const buoc: BuocNoi[] = [
    { phan: 'p1', kieu: 'hoi', khongCham: true, giayNoi: 15, loi: 'こんにちは。どうぞ よろしく おねがいします。おなまえは？', hien: 'こんにちは。どうぞ よろしく おねがいします。おなまえは？\nNghĩa: Xin chào. Rất mong được giúp đỡ. Tên em là gì?' },
    ...(ch.tranhTruoc ? [...tranh, ...khong] : [...khong, ...tranh]),
    { phan: cuoi, kieu: 'hoi', khongCham: true, giayNoi: 10, loi: 'これで しけんは おわりです。', hien: 'これで しけんは おわりです。\nNghĩa: Bài thi đến đây là hết. (Chào giám khảo trước khi ra về: ありがとうございました。)' },
    { phan: cuoi, kieu: 'ket', giayNoi: 0, loi: 'おつかれさまでした。' },
  ];
  const soTranh = n.tranh.cau.length, soKhong = n.khongTranh.length;
  const theoBai = n.cap === 'DEKIRU-NOI';
  if (theoBai && !(Number.isInteger(n.bai) && n.bai! > 0)) throw new Error('deNoiJpd: đề DEKIRU-NOI phải có bai');
  const khuon = `${ch.tranhTruoc ? `câu ① có tranh + ${soKhong} câu không tranh` : `${soKhong} câu không tranh + ${soTranh} câu về một bức tranh`}, chấm theo phiếu của trường (trọn câu です/ます, đúng thông tin trên tranh, đúng trợ từ) + tác phong ${ch.tacPhong} điểm`;
  return {
    id: theoBai ? `dekiru-noi-b${n.bai}-${n.so}` : `${ch.mon.toLowerCase()}-noi-de-${n.so}`, nn: 'ja', kyThi: 'JPD', cap: n.cap,
    ten: theoBai ? `Dekiru Bài ${n.bai} · Nói ${n.so} — ${n.chuDe}` : `${ch.mon} Nói · Đề ${n.so} — ${n.chuDe}`,
    moTa: (theoBai
      ? `Luyện nói theo Bài ${n.bai} できる日本語 (chỉ dùng ngữ pháp, từ vựng tới hết Bài ${n.bai}, nhấn mẫu câu mới của bài): ${khuon}. Quy về thang 100.`
      : `Phần hỏi–đáp của bài thi nói ${ch.mon} (${ch.bai}): ${khuon}. Chưa có phần đọc to (Reading). Quy về thang 100.`).slice(0, 300),
    phut: ch.phut, diemDat: 50, diemToiDa: 100, diemTacPhong: ch.tacPhong, thuTu: theoBai ? n.bai! * 10 + n.so : n.so,
    ...(theoBai ? { bai: n.bai } : {}), nguon: theoBai ? `dekiru-noi-b${n.bai}` : `${ch.mon.toLowerCase()}-noi`,
    phan: ch.tranhTruoc
      ? [
        { id: 'p1', ten: 'Câu ① · Có tranh', moTa: 'Nhìn tranh + thẻ thông tin, trả lời đúng thông tin trên tranh', giayToiDa: 0 },
        { id: 'p2', ten: 'Câu ②③ · Không tranh', moTa: 'Câu hỏi về bản thân, quê hương, sở thích, dự định', giayToiDa: 0 },
      ]
      : [
        { id: 'p1', ten: 'Câu không tranh', moTa: 'Một câu hỏi về bản thân (ngân hàng 22 câu)', giayToiDa: 0 },
        { id: 'p2', ten: 'Câu hỏi về tranh', moTa: 'Một bức tranh, ba câu hỏi — trả lời trọn câu です/ます', giayToiDa: 0 },
      ],
    buoc,
  };
}

/** Lời dặn máy chấm đề JPD + danh sách câu được chấm. `banGhi` = bản ghi ĐẦY ĐỦ (cả bước chào/cảm ơn — để chấm tác phong). */
export function deBaiChamJpd(de: DeNoi, banGhi: BanGhiNoi[]): { system: string; user: string; cau: { buoc: number; toiDa: number; coTraLoi: boolean }[] } {
  const theo = new Map(banGhi.map((x) => [x.buoc, x]));
  const cau = de.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.giayNoi > 0 && !x.b.khongCham)
    .map((x) => ({ buoc: x.i, toiDa: Number(x.b.diem) || 0, coTraLoi: !!theo.get(x.i)?.text.trim(), b: x.b }));
  const tranhDaIn = new Set<string>();
  const dong: string[] = [];
  for (const c of cau) {
    if (c.b.anh && !tranhDaIn.has(c.b.anh)) {
      tranhDaIn.add(c.b.anh);
      dong.push(`[TRANH] ${c.b.moTaAnh ?? ''}${c.b.the?.goiY?.length ? `\n[THẺ IN KÈM TRANH] ${c.b.the.goiY.join(' · ')}` : ''}`);
    }
    const tl = theo.get(c.buoc);
    if (c.b.docTo) {
      const kana = c.b.docTo.dong.map((d) => `${d.vai ? `${d.vai}: ` : ''}${d.cum.map((x) => x.kana).join(' ')}`).join('\n');
      dong.push(`<câu buoc=${c.buoc} toiDa=${c.toiDa} ĐỌC TO>\nBài phải đọc (kana chuẩn, cụm cách nhau dấu cách):\n${kana}\nMáy nghe người thi đọc (${tl?.giay ?? 0}s): ${tl?.text.trim() || '(không đọc)'}`);
      continue;
    }
    dong.push(`<câu buoc=${c.buoc} toiDa=${c.toiDa} ${c.b.anh ? 'có tranh' : 'không tranh'}>\nHỏi: ${c.b.hoi ?? c.b.loi}\nĐáp án mẫu: ${c.b.mau ?? ''}\nBắt buộc có: ${c.b.dapAn ?? ''}\nNgười thi trả lời (${tl?.giay ?? 0}s): ${tl?.text.trim() || '(không trả lời)'}`);
  }
  const chao = de.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.khongCham && x.b.giayNoi > 0)
    .map((x) => `Giám khảo: ${x.b.loi}\nNgười thi: ${theo.get(x.i)?.text.trim() || '(im lặng)'}`);
  const tp = Number(de.diemTacPhong) || 0;
  const system = [
    `Bạn là giám thị chấm thi nói ${de.cap === 'DEKIRU-NOI' ? `(đề luyện theo Bài ${de.bai} できる日本語 — nhận xét chú ý mẫu câu mới của bài)` : de.cap.replace('-NOI', '')} (tiếng Nhật sơ cấp, giáo trình できる日本語) của Đại học FPT — nghiêm túc, công bằng, tử tế. Người thi là sinh viên Việt Nam. Câu trả lời là CHỮ do máy nghe ra: chữ Hán/kana/số Ả Rập có thể lẫn lộn, có thể sai chữ đồng âm — KHÔNG trừ điểm vì cách viết, chỉ xét điều người thi đã NÓI.`,
    'Chấm từng câu theo phiếu chấm của trường (điểm thô, tối đa = toiDa của câu):',
    '1. Không trả lời / im lặng ⇒ 0.',
    '2. Sai thông tin (trái với tranh/thẻ hoặc với đáp án bắt buộc), trả lời sang câu khác, nói ngược nghĩa ⇒ 0 điểm cả câu. Câu không tranh: mọi thông tin cá nhân hợp lý đều đúng, miễn trả lời ĐÚNG câu được hỏi.',
    '3. Lỗi không làm đổi nghĩa (câu Có/Không mà thiếu はい／いいえ; trả lời một từ trần không có です/ます; thiếu một phần thông tin phụ) ⇒ trừ tối đa 5.',
    '4. Đúng ngữ pháp, hiểu câu hỏi nhưng dùng SAI TỪ VỰNG ⇒ tối đa 3 điểm.',
    '5. Mỗi trợ từ sai ⇒ −2. Chia sai động từ/tính từ ⇒ −2.',
    '6. Lưu loát + phát âm 2 điểm mỗi câu: trừ khi chữ nghe ra cho thấy đọc sai biến âm số (さんかい thay さんがい, ろくひゃく thay ろっぴゃく, きゅうじ thay くじ…), xen tiếng Việt/tiếng Anh, hoặc câu đứt đoạn khó hiểu. Từ đệm ええと／あのう không trừ.',
    '8. Câu ĐỌC TO (phần READING): so chữ máy nghe với bài (kana chuẩn). Chấm theo phần bài đọc ĐÚNG: đọc hết, đúng chữ Hán (二十歳=はたち, 一人=ひとり…), trường âm/âm ngắt/biến âm số rõ ⇒ gần tối đa; mỗi cụm đọc sai/bỏ ⇒ trừ tỉ lệ theo số cụm; đọc ngắt từng chữ, lặp lại nhiều, bỏ dở ⇒ trừ lưu loát tới 1/3 số điểm; không đọc ⇒ 0. Máy nghe có thể viết khác mặt chữ — xét ÂM, không xét chữ.',
    '7. Câu ngắn nhưng đủ ý, đúng ngữ pháp (ví dụ「さんがいです。」cho câu hỏi tầng) vẫn được tối đa.',
    `Tác phong (tối đa ${tp}): chào bằng tiếng Nhật lúc đầu buổi (こんにちは／よろしく おねがいします, nói tên) và cảm ơn lúc kết thúc (ありがとうございました／しつれいしました)${tp > 5 ? ', cộng độ trôi chảy chung của cả buổi' : ''}. Chào bằng tiếng Việt/tiếng Anh hoặc im lặng ⇒ mất phần đó.`,
    'Trả về DUY NHẤT một JSON: {"cau":[{"buoc":số,"diem":số,"nhanXet":"1 câu tiếng Việt: đúng/sai gì, trừ vì sao"}],"tacPhong":{"diem":số,"nhanXet":"1 câu tiếng Việt"},"nhanXet":"2 câu tổng quát tiếng Việt","goiY":["3 việc cụ thể để lên điểm"],"loi":[{"goc":"câu người thi nói sai","sua":"câu đúng","vi":"lý do ngắn tiếng Việt"}]}. Mảng "cau" có ĐỦ mọi buoc được chấm.',
  ].join('\n');
  return { system, user: [...chao.slice(0, 1), ...dong, ...chao.slice(1)].join('\n\n'), cau: cau.map(({ buoc, toiDa, coTraLoi }) => ({ buoc, toiDa, coTraLoi })) };
}

/** Đọc JSON model chấm đề JPD ⇒ kết quả (điểm câu kẹp 0…toiDa; câu không trả lời luôn 0; tổng quy thang 100). null = hỏng. */
export function docChamJpd(raw: string, de: DeNoi, cau: { buoc: number; toiDa: number; coTraLoi: boolean }[]): KetQuaThiNoi | null {
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  let j: Record<string, unknown>;
  try { j = JSON.parse(raw.slice(a, b + 1)) as Record<string, unknown>; } catch { return null; }
  const theo = new Map<number, Record<string, unknown>>();
  for (const x of Array.isArray(j.cau) ? j.cau : []) {
    const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
    if (Number.isInteger(Number(o.buoc))) theo.set(Number(o.buoc), o);
  }
  const kep = (v: unknown, max: number) => { const d = Number(v); return Number.isFinite(d) ? Math.round(Math.min(max, Math.max(0, d)) * 2) / 2 : NaN; };
  const tieuChi: TieuChiNoi[] = [];
  let so = 0;
  for (const c of cau) {
    const bc = de.buoc[c.buoc]!;
    so++;
    const ten = `Câu ${so} · ${bc.docTo ? 'đọc to' : bc.anh ? 'có tranh' : 'không tranh'}`;
    if (!c.coTraLoi) { tieuChi.push({ ma: `cau_${so}`, ten, diem: 0, toiDa: c.toiDa, nhanXet: 'Bạn chưa trả lời câu này.' }); continue; }
    const o = theo.get(c.buoc);
    const d = kep(o?.diem, c.toiDa);
    if (!o || Number.isNaN(d)) return null;
    tieuChi.push({ ma: `cau_${so}`, ten, diem: d, toiDa: c.toiDa, nhanXet: s(o.nhanXet, 300) });
  }
  const tpMax = Number(de.diemTacPhong) || 0;
  const tpRaw = (j.tacPhong && typeof j.tacPhong === 'object' ? j.tacPhong : {}) as Record<string, unknown>;
  const tp = kep(tpRaw.diem, tpMax);
  tieuChi.push({ ma: 'tac_phong', ten: 'Tác phong · chào hỏi', diem: Number.isNaN(tp) ? 0 : tp, toiDa: tpMax, nhanXet: s(tpRaw.nhanXet, 300) });
  const max = tieuChi.reduce((x, t) => x + (t.toiDa ?? 0), 0);
  const tong = max > 0 ? Math.round((tieuChi.reduce((x, t) => x + t.diem, 0) / max) * 100) : 0;
  return {
    thang: 'diem', tong, dat: tong >= de.diemDat, tieuChi, nhanXet: s(j.nhanXet, 600),
    goiY: (Array.isArray(j.goiY) ? j.goiY : []).map((x) => s(x, 200)).filter(Boolean).slice(0, 4),
    loi: (Array.isArray(j.loi) ? j.loi : []).map((x) => x as Record<string, unknown>).map((x) => ({ goc: s(x?.goc, 200), sua: s(x?.sua, 200), vi: s(x?.vi, 200) })).filter((x) => x.goc && x.sua).slice(0, 8),
    phatAm: 'chu',
  };
}
