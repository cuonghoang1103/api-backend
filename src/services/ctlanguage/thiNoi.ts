/**
 * CT Language — THI NÓI VỚI GIÁM KHẢO AI (15/11/2026): kho đề nói + lượt thi + chấm. Luật thuần ở `thiNoiThuan.ts`.
 *
 * - Đề: IELTS Speaking `content/ctlanguage/de-thi-noi/*.json` (sinh từ đề web bằng `scripts/ctlanguage-ielts-tu-web.mts`)
 *   + HSKK dựng lúc nạp từ đề HSKK của phòng thi (`thi.ts`) — không soạn hai lần
 *   + JPD113/JPD123 nói có TRANH (01/12/2026, `jpd113-noi-de-*.json` / `jpd123-noi-de-*.json`, dựng bằng `deNoiJpd`;
 *     ảnh `ai-dtn-*` khai ở `scripts/hinh/ai/de-thi-noi.json`) — chấm theo phiếu của trường (`chamJpd`).
 * - Mở lượt: dòng `ctl_luot_thi` (cùng bảng thi viết ⇒ lịch sử chung, free 1 đề nói/cấp/tuần, Pro không giới hạn).
 * - Mỗi lượt lời: app gọi `/ctlanguage/ai/goi/luong` kèm `luotThi` + `buoc` ⇒ `loiGiamKhao` trả câu của kịch bản
 *   (máy nghe người học + đọc câu kế; KHÔNG gọi model).
 * - Chấm: IELTS ⇒ dùng nguyên máy chấm Speaking của web (`ielts/thiNoi.service.ts › chamNoi`, 4 tiêu chí FC·LR·GRA·P,
 *   chạy nền + hỏi lại); HSKK ⇒ nhắc lại chấm bằng độ khớp chữ, hai phần trả lời do MỘT lời gọi model chấm (`goiChamNoi`).
 *   Điểm lưu vào dòng lượt; CHỮ người học nói không lưu ở bảng này (IELTS: sổ `ielts_cdt_attempts` của web giữ bản ghi chữ).
 * - Phát âm: chỉ ƯỚC LƯỢNG từ chữ máy nghe ra (app gửi m4a qua luồng gọi, không qua máy chấm phát âm) — kết quả ghi rõ.
 */
import fs from 'node:fs';
import path from 'node:path';
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { AppError, BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import { isProCtl } from './proThu.js';
import { logger } from '../../utils/logger.js';
import { chamNoi as chamNoiIelts, ketQuaChamNoi as ketQuaChamNoiIelts, type BanGhiVao, type KetQuaChamNoi } from '../ielts/thiNoi.service.js';
import { goiChamNoi } from '../ielts/troChuyen/troChuyenLuong.service.js';
import { dauTuanVn, duocThi, type NnThi } from './thiThuan.js';
import { docNn, napDe, theoThuTu } from './thi.js';
import { deNoiTuKho } from './khoIelts.js';
import { CAP_NOI_KHO } from './khoIeltsThuan.js';
import {
  deBaiChamJpd, deNoiHskk, diemNhacLai, docChamHskk, doKhopNhacLai, docChamJpd, kiemDeNoi, sachBanGhiNoi, tomTatDeNoi, tongHskk,
  type BanGhiNoi, type DeNoi, type KetQuaThiNoi,
} from './thiNoiThuan.js';

export const THU_MUC_DE_NOI = path.join(process.cwd(), 'content', 'ctlanguage', 'de-thi-noi');
/** Lượt thi nói mở quá lâu thì không đọc tiếp (chặn mượn máy đọc bằng một lượt cũ). */
const HAN_LUOT_MS = 90 * 60_000;

let khoNoi: Map<string, DeNoi> | null = null;

export function napDeNoi(thuMuc = THU_MUC_DE_NOI): Map<string, DeNoi> {
  const ra = new Map<string, DeNoi>();
  let tep: string[] = [];
  try { tep = fs.readdirSync(thuMuc).filter((f) => f.endsWith('.json')).sort(); } catch { /* chưa có thư mục */ }
  for (const f of tep) {
    try {
      const de = JSON.parse(fs.readFileSync(path.join(thuMuc, f), 'utf8')) as DeNoi;
      const loi = kiemDeNoi(de);
      if (loi.length || de.id !== f.replace(/\.json$/, '')) { logger.error('[ctl-thi-noi] bỏ đề không hợp lệ', { tep: f, loi: loi.slice(0, 5) }); continue; }
      ra.set(de.id, de);
    } catch (e) { logger.error('[ctl-thi-noi] không đọc được đề', { tep: f, error: e instanceof Error ? e.message : String(e) }); }
  }
  // HSKK: dựng từ đề HSKK của phòng thi.
  for (const d of napDe().values()) {
    if (d.kyThi !== 'HSKK') continue;
    const n = deNoiHskk(d);
    if (n && !kiemDeNoi(n).length) ra.set(n.id, n);
    else if (n) logger.error('[ctl-thi-noi] đề HSKK không dựng được kịch bản', { de: d.id, loi: kiemDeNoi(n).slice(0, 5) });
  }
  // Kho đề Nói (29/11/2026): mỗi thẻ kho = một kịch bản giám khảo, cấp riêng IELTS-NOI-KHO (lượt free tính riêng).
  // Chỉ khi nạp thư mục mặc định — test truyền thư mục riêng thì không lẫn kho.
  if (thuMuc === THU_MUC_DE_NOI) for (const n of deNoiTuKho()) {
    if (!kiemDeNoi(n).length) ra.set(n.id, n);
    else logger.error('[ctl-thi-noi] thẻ kho không dựng được kịch bản', { de: n.id, loi: kiemDeNoi(n).slice(0, 5) });
  }
  return ra;
}

const kho = () => (khoNoi ??= napDeNoi());
/** Kho đề nói đã nạp (gọi CuongMini theo bài lấy câu hỏi TRANH có gắn `pt` — `goiTheoBai.ts`). */
export const khoDeNoi = (): Map<string, DeNoi> => kho();
/** Test: thay kho đề nói. */
export function _datKhoDeNoi(m: Map<string, DeNoi> | null) { khoNoi = m; }
/** Tên đề nói theo id (lịch sử thi dùng chung). */
export const tenDeNoi = (id: string): string | undefined => kho().get(id)?.ten;

function layDe(id: unknown): DeNoi {
  const de = kho().get(String(id ?? ''));
  if (!de) throw new NotFoundError('Không tìm thấy đề thi nói này.');
  return de;
}

function trongTuan(bayGio: Date) {
  const tu = dauTuanVn(bayGio);
  return { gte: tu, lt: new Date(tu.getTime() + 7 * 86_400_000) };
}

/** Danh mục đề nói của một ngôn ngữ (+ điểm cao nhất, được thi không nếu đã đăng nhập). */
export async function danhMucNoi(nnRaw: unknown, userId: number | null, bayGio = new Date()) {
  const nn = docNn(nnRaw);
  // Kịch bản của kho đề Nói không vào danh mục (mở từ thẻ kho — `/thi/kho-ielts/noi`).
  const de = [...kho().values()].filter((d) => d.nn === nn && d.cap !== CAP_NOI_KHO).sort((a, b) => a.cap.localeCompare(b.cap) || theoThuTu(a, b));
  const laPro = userId ? await isProCtl(userId) : false;
  const cua = userId && de.length
    ? await prisma.ctlLuotThi.findMany({ where: { userId, nn, deId: { in: de.map((d) => d.id) } }, select: { deId: true, cap: true, diem: true, nopLuc: true, batDauLuc: true }, orderBy: { id: 'desc' }, take: 300 })
    : [];
  const tuan = trongTuan(bayGio);
  return {
    nn, laPro,
    items: de.map((d) => {
      const daThi = [...new Set(cua.filter((l) => l.cap === d.cap && l.batDauLuc >= tuan.gte && l.batDauLuc < tuan.lt).map((l) => l.deId))];
      const diem = cua.filter((l) => l.deId === d.id && l.nopLuc && l.diem !== null).map((l) => l.diem as number);
      return {
        ...tomTatDeNoi(d),
        diemCaoNhat: diem.length ? Math.max(...diem) : null,
        soLanThi: diem.length,
        duocThi: userId ? duocThi({ laPro, kyThi: d.kyThi, deId: d.id, deDaThiTuanNay: daThi }).duoc : true,
      };
    }),
  };
}

export function deNoiCho(id: unknown): DeNoi { return layDe(id); }

/** Mở một lượt thi nói. Free hết lượt của cấp trong tuần ⇒ 403 `CTL_THI_HET_LUOT`. */
export async function batDauNoi(userId: number, deId: unknown, bayGio = new Date()) {
  const de = layDe(deId);
  const laPro = await isProCtl(userId);
  const ds = await prisma.ctlLuotThi.findMany({ where: { userId, cap: de.cap, deId: { in: [...kho().keys()] }, batDauLuc: trongTuan(bayGio) }, distinct: ['deId'], select: { deId: true } });
  if (!duocThi({ laPro, kyThi: de.kyThi, deId: de.id, deDaThiTuanNay: ds.map((d) => d.deId) }).duoc) {
    throw new AppError('Bản miễn phí thi nói với giám khảo AI 1 đề mỗi cấp mỗi tuần (làm lại đúng đề đó thì được). Pro thi không giới hạn.', 403, 'CTL_THI_HET_LUOT');
  }
  const luot = await prisma.ctlLuotThi.create({ data: { userId, nn: de.nn, deId: de.id, kyThi: de.kyThi, cap: de.cap, batDauLuc: bayGio } });
  return { luotId: luot.id, deId: de.id, laPro, batDauLuc: luot.batDauLuc };
}

async function layLuot(userId: number, luotIdRaw: unknown) {
  const luotId = Number(luotIdRaw);
  if (!Number.isInteger(luotId) || luotId <= 0) throw new BadRequestError('Lượt thi không hợp lệ');
  const luot = await prisma.ctlLuotThi.findFirst({ where: { id: luotId, userId } });
  if (!luot) throw new NotFoundError('Không tìm thấy lượt thi này.');
  return { luot, de: layDe(luot.deId) };
}

/** Lời giám khảo của bước `buoc` trong lượt đang mở (gọi từ luồng gọi CuongMini). */
export async function loiGiamKhao(userId: number, luotIdRaw: unknown, buocRaw: unknown, bayGio = new Date()): Promise<{ loi: string; nn: NnThi }> {
  const { luot, de } = await layLuot(userId, luotIdRaw);
  if (luot.nopLuc) throw new BadRequestError('Lượt thi này đã chấm xong.');
  if (bayGio.getTime() - luot.batDauLuc.getTime() > HAN_LUOT_MS) throw new BadRequestError('Lượt thi đã quá hạn — mở lại đề để thi từ đầu.');
  const i = Number(buocRaw);
  const b = Number.isInteger(i) ? de.buoc[i] : undefined;
  if (!b) throw new BadRequestError('Bước thi không hợp lệ');
  return { loi: b.loi, nn: de.nn };
}

// ─── Chấm ─────────────────────────────────────────────────────

const TEN_TIEU_CHI: Record<string, string> = { fc: 'Fluency & Coherence (trôi chảy, mạch lạc)', lr: 'Lexical Resource (từ vựng)', gra: 'Grammatical Range & Accuracy (ngữ pháp)', p: 'Pronunciation (phát âm — ước lượng)' };

export function tuKetQuaIelts(k: KetQuaChamNoi, de: DeNoi): KetQuaThiNoi {
  return {
    thang: 'band', tong: k.band, dat: k.band * 10 >= de.diemDat,
    tieuChi: (['fc', 'lr', 'gra', 'p'] as const).map((m) => ({ ma: m.toUpperCase(), ten: TEN_TIEU_CHI[m]!, diem: k.tieuChi[m], nhanXet: k.nhanXetTieuChi?.[m] ?? '' })),
    nhanXet: k.nhanXet,
    goiY: (k.noiLai ?? []).slice(0, 4).map((x) => `Part ${x.part} — thay vì "${x.goc}", thử: "${x.tot}"`),
    loi: (k.loi ?? []).slice(0, 8).map((x) => ({ goc: x.goc, sua: x.sua, vi: x.vi })),
    phatAm: k.pNguon === 'azure+ai' ? 'azure+ai' : 'chu',
  };
}

async function luuKetQua(luotId: number, de: DeNoi, kq: KetQuaThiNoi, batDauLuc: Date, bayGio: Date) {
  const diem = kq.thang === 'band' ? Math.round(kq.tong * 10) : Math.round(kq.tong);
  await prisma.ctlLuotThi.updateMany({
    where: { id: luotId, nopLuc: null },
    data: {
      nopLuc: bayGio, diem, diemToiDa: de.diemToiDa, dat: kq.dat, xepHang: false,
      giay: Math.min(de.phut * 60 * 2, Math.max(0, Math.round((bayGio.getTime() - batDauLuc.getTime()) / 1000))),
      chiTiet: { noi: kq } as unknown as Prisma.InputJsonValue,
    },
  });
}

const PHAN_SO: Record<string, 1 | 2 | 3> = { p1: 1, p2: 2, p3: 3 };

/** Việc chấm IELTS đang chạy nền: viecId ⇒ lượt (để lúc hỏi lại còn biết ghi điểm vào đâu). */
const VIEC = new Map<string, { userId: number; luotId: number; luc: number }>();

async function chamHskk(userId: number, de: DeNoi, banGhi: BanGhiNoi[]): Promise<KetQuaThiNoi | { lyDo: string }> {
  const nl = diemNhacLai(de, banGhi);
  const theo = new Map(banGhi.map((x) => [x.buoc, x]));
  const dong = de.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.kieu !== 'nhacLai' && x.b.giayNoi > 0 && !x.b.khongCham)
    .map((x) => `[Phần ${PHAN_SO[x.b.phan] ?? 2}] Hỏi: ${x.b.hoi ?? x.b.loi}\n   Trả lời (${theo.get(x.i)?.giay ?? 0}s): ${theo.get(x.i)?.text || '(không trả lời)'}`);
  const system = [
    'Bạn là giám khảo HSKK sơ cấp (汉语水平口语考试 初级) nghiêm túc nhưng tử tế. Người thi là người Việt; câu trả lời là CHỮ do máy nghe ra (có thể sai chữ đồng âm — đừng trừ điểm vì chữ đồng âm).',
    'Chấm HAI phần: "phan2" = nghe–trả lời (10 câu, trả lời ngắn đúng trọng tâm câu hỏi, đúng ngữ pháp) và "phan3" = trả lời câu hỏi (2 câu, mỗi câu nên nói vài câu liền mạch, đủ ý, từ vựng HSK 1–2). Thang 0–100 mỗi phần; câu không trả lời = 0 điểm của câu đó; 60 = đạt.',
    'Trả về DUY NHẤT một JSON: {"phan2":{"diem":số,"nhanXet":"1–2 câu tiếng Việt, trích ví dụ"},"phan3":{"diem":số,"nhanXet":"1–2 câu tiếng Việt"},"nhanXet":"2 câu tổng quát tiếng Việt","goiY":["3 việc cụ thể để lên điểm"],"loi":[{"goc":"câu người thi nói sai","sua":"câu đúng","vi":"lý do ngắn tiếng Việt"}]}',
  ].join('\n');
  const raw = dong.some((d) => !d.endsWith('(không trả lời)')) ? await goiChamNoi(userId, system, dong.join('\n')) : '{"phan2":{"diem":0,"nhanXet":"Bạn chưa trả lời câu nào ở phần này."},"phan3":{"diem":0,"nhanXet":"Bạn chưa trả lời câu nào ở phần này."},"nhanXet":"Bài thi gần như chưa có câu trả lời.","goiY":[],"loi":[]}';
  const k = docChamHskk(raw);
  if (!k) return { lyDo: 'loi_ai' };
  const tong = tongHskk(nl.diem, k.p2.diem, k.p3.diem);
  return {
    thang: 'diem', tong, dat: tong >= de.diemDat,
    tieuChi: [
      { ma: 'nhac_lai', ten: 'Phần 1 · Nghe rồi nhắc lại (30%)', diem: nl.diem, nhanXet: `${nl.soKhop}/${nl.soCau} câu nhắc lại khớp từ 80% chữ trở lên (máy so chữ nghe được với câu gốc).` },
      { ma: 'tra_loi_ngan', ten: 'Phần 2 · Nghe rồi trả lời (30%)', diem: k.p2.diem, nhanXet: k.p2.nhanXet },
      { ma: 'tra_loi_dai', ten: 'Phần 3 · Trả lời câu hỏi (40%)', diem: k.p3.diem, nhanXet: k.p3.nhanXet },
    ],
    nhanXet: k.nhanXet, goiY: k.goiY, loi: k.loi, phatAm: 'chu',
  };
}

/**
 * JPD (thi nói tiếng Nhật FPT, 01/12/2026): MỘT lời gọi model chấm từng câu theo phiếu của trường (điểm thô / câu) +
 * tác phong (từ lời chào đầu buổi + lời cảm ơn cuối buổi — nên nhận bản ghi ĐẦY ĐỦ, kể cả bước `khongCham`).
 */
async function chamJpd(userId: number, de: DeNoi, banGhiDayDu: BanGhiNoi[]): Promise<KetQuaThiNoi | { lyDo: string }> {
  const { system, user, cau } = deBaiChamJpd(de, banGhiDayDu);
  // Không câu nào có chữ ⇒ không gọi model (docChamJpd tự cho 0 mọi câu chưa trả lời).
  const raw = cau.some((c) => c.coTraLoi) ? await goiChamNoi(userId, system, user) : '{"cau":[],"tacPhong":{"diem":0,"nhanXet":""},"nhanXet":"Bài thi gần như chưa có câu trả lời.","goiY":[],"loi":[]}';
  return docChamJpd(raw, de, cau) ?? { lyDo: 'loi_ai' };
}

/**
 * Chấm cả buổi. `banGhi` = [{buoc, text, giay}] (chữ máy nghe ra ở từng bước — app gom từ sự kiện `nghe`; câu hỏi lấy từ
 * kịch bản của máy chủ, không tin câu hỏi app gửi). IELTS ⇒ `{viecId}` (chấm nền, hỏi lại `ketQuaChamThiNoi`);
 * HSKK ⇒ `{ketQua}` ngay.
 */
export async function chamThiNoi(userId: number, luotIdRaw: unknown, b: { banGhi?: unknown }, bayGio = new Date()) {
  const { luot, de } = await layLuot(userId, luotIdRaw);
  if (luot.nopLuc) {
    const kq = (luot.chiTiet as { noi?: KetQuaThiNoi } | null)?.noi;
    return kq ? { ketQua: kq } : { ketQua: null, lyDo: 'da_cham' };
  }
  const banGhiDayDu = sachBanGhiNoi(de, b?.banGhi);
  const banGhi = banGhiDayDu.filter((x) => !de.buoc[x.buoc]!.khongCham);
  if (!banGhi.some((x) => x.text)) return { ketQua: null, lyDo: 'it_luot' };
  if (de.kyThi === 'IELTS') {
    const vao: BanGhiVao[] = banGhi.map((x) => ({ part: PHAN_SO[de.buoc[x.buoc]!.phan] ?? 1, cau: (de.buoc[x.buoc]!.hoi ?? de.buoc[x.buoc]!.loi).slice(0, 400), transcript: x.text, giay: x.giay }));
    const r = await chamNoiIelts(userId, { deId: de.nguon ?? de.id, cheDo: 'thi', banGhi: vao, giay: Math.round((bayGio.getTime() - luot.batDauLuc.getTime()) / 1000) });
    if (!r.viecId) return { ketQua: null, lyDo: ('lyDo' in r && r.lyDo) || 'loi_ai' };
    if (VIEC.size > 2000) VIEC.clear();
    VIEC.set(r.viecId, { userId, luotId: luot.id, luc: Date.now() });
    return { viecId: r.viecId };
  }
  const kq = de.kyThi === 'JPD' ? await chamJpd(userId, de, banGhiDayDu) : await chamHskk(userId, de, banGhi);
  if ('lyDo' in kq) return { ketQua: null, lyDo: kq.lyDo };
  await luuKetQua(luot.id, de, kq, luot.batDauLuc, bayGio);
  return { ketQua: kq };
}

/** Hỏi lại việc chấm IELTS. Xong ⇒ ghi điểm vào dòng lượt (một lần) rồi trả kết quả. */
export async function ketQuaChamThiNoi(userId: number, viecId: string, bayGio = new Date()) {
  const v = VIEC.get(viecId);
  if (!v || v.userId !== userId) return { xong: true, ketQua: null, lyDo: 'khong_thay' };
  const r = ketQuaChamNoiIelts(userId, viecId);
  if (!r.xong) return { xong: false, giay: 'giay' in r ? r.giay : 0 };
  VIEC.delete(viecId);
  if (!('ketQua' in r) || !r.ketQua) return { xong: true, ketQua: null, lyDo: ('lyDo' in r && r.lyDo) || 'loi_ai' };
  const { luot, de } = await layLuot(userId, v.luotId);
  const kq = tuKetQuaIelts(r.ketQua, de);
  await luuKetQua(luot.id, de, kq, luot.batDauLuc, bayGio).catch((e) => logger.warn('[ctl-thi-noi] không lưu được điểm', { error: (e as Error).message }));
  return { xong: true, ketQua: kq };
}

// ─── LUYỆN TỪNG CÂU đề JPD (02/12/2026 — app "Luyện từng câu": chọn 1 câu → giám khảo hỏi → trả lời → chấm ngay) ─────

export type LoaiCauNoi = 'khongTranh' | 'tranh' | 'docTo' | 'nhacLai';
const loaiCau = (b: DeNoi['buoc'][number]): LoaiCauNoi => (b.kieu === 'nhacLai' ? 'nhacLai' : b.docTo ? 'docTo' : b.anh ? 'tranh' : 'khongTranh');
const KY_THI_LUYEN_CAU = new Set(['JPD', 'HSKK']);

/** Danh sách câu được chấm của mọi đề JPD trong một cấp (gộp câu trùng theo lời hỏi). `loai` lọc (mặc định: tất cả). */
export function danhSachCauNoi(capRaw: unknown, loaiRaw?: unknown) {
  const cap = String(capRaw ?? '').toUpperCase();
  const loai = ['khongTranh', 'tranh', 'docTo', 'nhacLai'].includes(String(loaiRaw)) ? (String(loaiRaw) as LoaiCauNoi) : null;
  const da = new Set<string>();
  const ds: Array<{ deId: string; buoc: number; loai: LoaiCauNoi; hoi: string; hien?: string; mau?: string; dapAn?: string; toiDa: number; nhom: string; anh?: string; moTaAnh?: string; the?: string[]; docTo?: DeNoi['buoc'][number]['docTo'] }> = [];
  for (const de of [...kho().values()].filter((d) => KY_THI_LUYEN_CAU.has(d.kyThi) && d.cap === cap).sort((a, b) => (a.thuTu ?? 0) - (b.thuTu ?? 0))) {
    de.buoc.forEach((b, i) => {
      if ((b.kieu !== 'hoi' && b.kieu !== 'nhacLai') || b.khongCham || !(b.giayNoi > 0)) return;
      const l = loaiCau(b);
      if (loai && l !== loai) return;
      const khoa = `${l}|${b.hoi ?? b.loi}|${l === 'tranh' ? b.anh : ''}`;
      if (da.has(khoa)) return;
      da.add(khoa);
      ds.push({
        deId: de.id, buoc: i, loai: l, hoi: b.hoi ?? b.loi, hien: b.hien, mau: b.mau, dapAn: b.dapAn, toiDa: de.kyThi === 'HSKK' ? 100 : Number(b.diem) || 0,
        nhom: de.phan.find((p) => p.id === b.phan)?.ten ?? '',
        ...(b.anh ? { anh: b.anh, moTaAnh: b.moTaAnh, the: b.the?.goiY } : {}), ...(b.docTo ? { docTo: b.docTo } : {}),
      });
    });
  }
  return { cap, soCau: ds.length, cau: ds };
}

/** Chấm MỘT câu của đề JPD (không lưu lượt). Chữ app nghe ra ⇒ một lời gọi model theo đúng phiếu chấm của đề. */
export async function chamCauNoi(userId: number, b: { deId?: unknown; buoc?: unknown; traLoi?: unknown; giay?: unknown }) {
  const de = layDe(b?.deId);
  if (!KY_THI_LUYEN_CAU.has(de.kyThi)) throw new BadRequestError('Luyện từng câu có cho đề JPD và HSKK (IELTS dùng /ielts/ai/cham-noi).');
  const i = Number(b?.buoc);
  const bc = Number.isInteger(i) ? de.buoc[i] : undefined;
  if (!bc || (bc.kieu !== 'hoi' && bc.kieu !== 'nhacLai') || bc.khongCham || !(bc.giayNoi > 0)) throw new BadRequestError('Bước này không phải câu được chấm.');
  const traLoi = String(b?.traLoi ?? '').trim().slice(0, 3000);
  if (de.kyThi === 'HSKK') return chamCauHskk(userId, bc, traLoi);
  const toiDa = Number(bc.diem) || 0;
  const goc = { mau: bc.mau, dapAn: bc.dapAn };
  if (!traLoi) return { diem: 0, toiDa, nhanXet: 'Bạn chưa trả lời câu này.', ...goc, loi: [] };
  const giay = Math.max(0, Math.min(600, Math.round(Number(b?.giay) || 0)));
  // Đề thu nhỏ: đúng một câu, không chấm tác phong ⇒ dùng lại phiếu chấm của cả đề (deBaiChamJpd / docChamJpd).
  const nho: DeNoi = { ...de, diemTacPhong: 0, buoc: [bc, { phan: bc.phan, kieu: 'ket', giayNoi: 0, loi: 'おつかれさまでした。' }] };
  const { system, user, cau } = deBaiChamJpd(nho, [{ buoc: 0, text: traLoi, giay }]);
  const raw = await goiChamNoi(userId, system, user);
  const kq = docChamJpd(raw, nho, cau);
  if (!kq) throw new AppError('Máy chấm đang bận, bạn thử lại sau ít phút nhé.', 503, 'CTL_THI_NOI_AI_LOI');
  const t = kq.tieuChi.find((x) => x.ma === 'cau_1');
  return {
    diem: t?.diem ?? 0, toiDa, nhanXet: t?.nhanXet || kq.nhanXet, ...goc,
    loi: kq.loi.map((x) => ({ goc: x.goc, sua: x.sua, giaiThich: x.vi })),
  };
}

/** HSKK một câu: nhắc lại ⇒ độ khớp chữ (không gọi model); trả lời ⇒ một lời gọi model, thang 0–100 (60 = đạt). */
async function chamCauHskk(userId: number, bc: DeNoi['buoc'][number], traLoi: string) {
  const goc = bc.hoi ?? bc.loi;
  if (!traLoi) return { diem: 0, toiDa: 100, nhanXet: 'Bạn chưa trả lời câu này.', mau: bc.mau ?? (bc.kieu === 'nhacLai' ? goc : undefined), loi: [] };
  if (bc.kieu === 'nhacLai') {
    const m = doKhopNhacLai(traLoi, goc);
    const diem = Math.round(m * 100);
    return { diem, toiDa: 100, nhanXet: m >= 0.8 ? 'Nhắc lại gần như trọn câu — tốt!' : m >= 0.5 ? `Nhắc lại được khoảng ${diem}% câu — nghe lại và chú ý phần còn thiếu.` : 'Câu nhắc lại còn khác xa câu gốc — nghe lại chậm, nhắc từng cụm rồi cả câu.', mau: goc, loi: [] };
  }
  const system = [
    'Bạn là giám khảo HSKK sơ cấp (汉语水平口语考试 初级) nghiêm túc nhưng tử tế. Người thi là người Việt; câu trả lời là CHỮ do máy nghe ra (có thể sai chữ đồng âm — không trừ điểm vì chữ đồng âm).',
    'Chấm MỘT câu trả lời theo thang 0–100 (60 = đạt): trả lời đúng trọng tâm câu hỏi, đủ ý (câu dài nên vài câu liền mạch), đúng ngữ pháp, từ vựng HSK 1–2. Không trả lời / sai trọng tâm ⇒ dưới 30.',
    'Trả về DUY NHẤT một JSON: {"diem":số,"nhanXet":"1–2 câu tiếng Việt, trích ví dụ","loi":[{"goc":"câu nói sai","sua":"câu đúng","vi":"lý do ngắn tiếng Việt"}]}',
  ].join('\n');
  const raw = await goiChamNoi(userId, system, `Hỏi: ${goc}${bc.mau ? `\nCâu trả lời mẫu: ${bc.mau}` : ''}\nNgười thi trả lời: ${traLoi}`);
  const a = raw.indexOf('{'), z = raw.lastIndexOf('}');
  let j: Record<string, unknown> | null = null;
  try { j = a >= 0 && z > a ? JSON.parse(raw.slice(a, z + 1)) as Record<string, unknown> : null; } catch { j = null; }
  const d = Number(j?.diem);
  if (!j || !Number.isFinite(d)) throw new AppError('Máy chấm đang bận, bạn thử lại sau ít phút nhé.', 503, 'CTL_THI_NOI_AI_LOI');
  const s = (x: unknown, n: number) => String(x ?? '').trim().slice(0, n);
  return {
    diem: Math.round(Math.min(100, Math.max(0, d))), toiDa: 100, nhanXet: s(j.nhanXet, 300), mau: bc.mau,
    loi: (Array.isArray(j.loi) ? j.loi : []).map((x) => x as Record<string, unknown>).map((x) => ({ goc: s(x?.goc, 200), sua: s(x?.sua, 200), giaiThich: s(x?.vi, 200) })).filter((x) => x.goc && x.sua).slice(0, 6),
  };
}
