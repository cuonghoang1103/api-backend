/**
 * Ghi tệp dự án NGUYÊN TỬ và TUẦN TỰ theo từng đường dẫn (CHEO). Trước đây `luuDuAn` ghi `<dich>.tam` rồi đổi tên:
 * hai lần lưu cùng một mục chồng nhau (tự lưu + lưu ngay lúc đổi dự án, cửa sổ ẩn của hàng đợi đêm, đĩa chậm) cùng ghi
 * MỘT tệp tạm ⇒ lần sau `rename` hụt (ENOENT, "Chưa lưu được") hoặc lần trước đổi tên đúng lúc lần sau đang ghi dở.
 * Nay: mỗi lần ghi một tệp tạm riêng, và các lần ghi cùng đích xếp hàng theo thứ tự gọi ⇒ tệp cuối = lần gọi sau cùng.
 */
import crypto from 'node:crypto';
import fsp from 'node:fs/promises';

const hang = new Map<string, Promise<void>>();

export function ghiTepNguyenTu(dich: string, noiDung: string): Promise<void> {
  const truoc = hang.get(dich) ?? Promise.resolve();
  const viec = truoc.catch(() => undefined).then(async () => {
    const tam = `${dich}.${process.pid}-${crypto.randomBytes(4).toString('hex')}.tam`;
    try {
      await fsp.writeFile(tam, noiDung, 'utf8');
      await fsp.rename(tam, dich);
    } catch (e) {
      await fsp.rm(tam, { force: true }).catch(() => undefined);
      throw e;
    }
  });
  hang.set(dich, viec);
  void viec.catch(() => undefined).then(() => { if (hang.get(dich) === viec) hang.delete(dich); });
  return viec;
}
