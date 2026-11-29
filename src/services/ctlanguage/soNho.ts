/**
 * CT Language — SỔ NHỚ của TRÒ CHƠI: phần CSDL. Luật: `soNhoThuan.ts`. Tuyến: `routes/ctlanguage.troChoi.routes.ts`.
 *
 * DÙNG LẠI bảng `ctl_so_tu_muc` (đồng bộ sổ tay, 15/11/2026) với `loai = 'nho'`, `khoa = '<nn>|<k>'`, `du_lieu = {h, han, s}` —
 * không thêm bảng, không migration. Cùng khoá tư vấn theo người với sổ tay (`pg_advisory_xact_lock(0x5c7, userId)`) ⇒ dãy
 * `phien_ban` của người đó tăng đúng thứ tự commit, app kéo theo mốc không sót lần ghi nào. Tuyến `/so-tu` lọc bỏ loại này
 * (`soTuDongBo.ts`). Xoá tài khoản: `dataRights.service.ts` xoá mọi dòng `ctl_so_tu_muc` của người đó — có cả sổ nhớ.
 */
import { prisma } from '../../config/database.js';
import { BadRequestError } from '../../middleware/errorHandler.js';
import { docMoc } from './soTuDongBo.js';
import { KEO_SO_NHO, LOAI_SO_NHO, LO_SO_NHO, chonGhiSoNho, chuanLoSoNho, khoaDb, tachKhoa } from './soNhoThuan.js';
import { kiemNnGame, LoiTroChoi, type NnGame } from './troChoiThuan.js';

const KHONG_GIAN_KHOA = 0x5c7;

function docNn(v: unknown): NnGame {
  try { return kiemNnGame(v); } catch (e) { if (e instanceof LoiTroChoi) throw new BadRequestError(e.message, e.ma); throw e; }
}

/** Đẩy ≤ 500 thẻ của MỘT ngôn ngữ. Bản `capNhat` mới hơn thắng theo từng thẻ. */
export async function daySoNho(userId: number, nnV: unknown, muc: unknown, bayGio: Date = new Date()) {
  const nn = docNn(nnV);
  if (!Array.isArray(muc)) throw new BadRequestError('muc phải là mảng', 'CTL_SO_NHO_SAI');
  if (muc.length > LO_SO_NHO) throw new BadRequestError(`Mỗi lần gửi tối đa ${LO_SO_NHO} thẻ.`, 'CTL_SO_NHO_LO_LON');
  const { nhan, loi } = chuanLoSoNho(muc, bayGio);
  const tienTo = `${nn}|%`;
  const kq = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${KHONG_GIAN_KHOA}::int, ${userId}::int)`;
    const [dem] = await tx.$queryRaw<{ n: bigint }[]>`
      SELECT COUNT(*) AS n FROM ctl_so_tu_muc WHERE user_id = ${userId} AND loai = ${LOAI_SO_NHO}`;
    const co = new Map<string, Date>();
    if (nhan.length) {
      const hang = await tx.$queryRaw<{ khoa: string; cap_nhat: Date }[]>`
        SELECT khoa, cap_nhat FROM ctl_so_tu_muc
        WHERE user_id = ${userId} AND loai = ${LOAI_SO_NHO} AND khoa = ANY(${nhan.map((b) => khoaDb(nn, b.k))}::text[])`;
      for (const h of hang) co.set(tachKhoa(h.khoa).k, h.cap_nhat);
    }
    const { ghi, boQua, day } = chonGhiSoNho(nhan, co, Number(dem?.n ?? 0));
    let daGhi = 0;
    if (ghi.length) {
      const lo = JSON.stringify(ghi.map((b) => ({
        khoa: khoaDb(nn, b.k), du_lieu: { h: b.h, han: b.han.toISOString(), s: b.s }, cap_nhat: b.capNhat.toISOString(),
      })));
      daGhi = await tx.$executeRaw`
        INSERT INTO ctl_so_tu_muc (user_id, loai, khoa, du_lieu, cap_nhat, xoa)
        SELECT ${userId}, ${LOAI_SO_NHO}, x.khoa, x.du_lieu, x.cap_nhat, false
        FROM jsonb_to_recordset(${lo}::jsonb) AS x(khoa text, du_lieu jsonb, cap_nhat timestamptz)
        ON CONFLICT (user_id, loai, khoa) DO UPDATE
          SET du_lieu = EXCLUDED.du_lieu, cap_nhat = EXCLUDED.cap_nhat, xoa = false,
              phien_ban = nextval('ctl_so_tu_muc_phien_ban_seq')
          WHERE EXCLUDED.cap_nhat > ctl_so_tu_muc.cap_nhat`;
    }
    const [m] = await tx.$queryRaw<{ moc: bigint | null }[]>`
      SELECT MAX(phien_ban) AS moc FROM ctl_so_tu_muc WHERE user_id = ${userId} AND loai = ${LOAI_SO_NHO} AND khoa LIKE ${tienTo}`;
    return { daGhi, boQua: boQua + (ghi.length - daGhi), day, moc: String(m?.moc ?? 0) };
  }, { timeout: 30_000 });
  const tatCaLoi = [...loi, ...kq.day];
  return { nn, daGhi: kq.daGhi, boQua: kq.boQua, moc: kq.moc, loi: tatCaLoi.slice(0, 50), soLoi: tatCaLoi.length };
}

/** Kéo thẻ của MỘT ngôn ngữ đổi sau mốc `tu`, ≤ 2.000 / lần, `conNua` ⇒ kéo tiếp từ `moc`. */
export async function keoSoNho(userId: number, nnV: unknown, tuV: unknown, gioiHanV?: unknown) {
  const nn = docNn(nnV);
  const tu = docMoc(tuV);
  const n = Math.min(KEO_SO_NHO, Math.max(1, Number(gioiHanV) || KEO_SO_NHO));
  const hang = await prisma.$queryRaw<{ khoa: string; du_lieu: { h?: number; han?: string; s?: number } | null; cap_nhat: Date; phien_ban: bigint }[]>`
    SELECT khoa, du_lieu, cap_nhat, phien_ban FROM ctl_so_tu_muc
    WHERE user_id = ${userId} AND loai = ${LOAI_SO_NHO} AND khoa LIKE ${`${nn}|%`} AND phien_ban > ${tu}
    ORDER BY phien_ban LIMIT ${n + 1}`;
  const conNua = hang.length > n;
  const ds = hang.slice(0, n);
  return {
    nn,
    muc: ds.map((h) => ({
      k: tachKhoa(h.khoa).k, h: h.du_lieu?.h ?? 0, han: h.du_lieu?.han ?? h.cap_nhat.toISOString(), s: h.du_lieu?.s ?? 0,
      capNhat: h.cap_nhat.toISOString(),
    })),
    moc: String(ds.length ? ds[ds.length - 1]!.phien_ban : tu),
    conNua,
  };
}
