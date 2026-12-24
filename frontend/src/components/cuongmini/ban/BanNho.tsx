'use client';
/** Một bạn ở làng CuongMini. Cùng xương, cùng dáng (dang.ts), cùng bảng tay TAY với CuongMini, chỉ khác bản vẽ. Tệp này chỉ tải ở nơi có các bạn, không nằm trong gói chung. */
import { memo, useId, useSyncExternalStore } from 'react';
import '../cuongMiniRobot.css';
import { DANG, TRANG_THAI, type Dang, type DangRobot, type Khung } from '../dang';
import { khungChinh, layGiam, ngheGiam, useKichBan } from '../kichBan';
import { RobotDang } from '../RobotDang';
import { RobotKhop } from '../RobotKhop';
import { useDo } from '../doDoi';
import { DA, type AiDienVien } from './daBan';
import { emoteCua, type EmoteBan } from './kichBanBan';

const MO = new Set(['nghi', 'mo', 'lim']);
/** Lúc đứng chơi các bạn mỉm nhẹ, mí hơi hạ. */
const NGHI: Dang = { ...TRANG_THAI.thuong, mieng: 'cuoi' };

export const BanNho = memo(function BanNho({ ai, size = 64, emote, lan = 0, dang, khung = 0, chuyen = 240, kichBan, nham = false, nghi = false, nho, tinh = false, title, className = '' }: {
  ai: AiDienVien; size?: number; /** diễn một emote rồi đứng; đổi `lan` để diễn lại */ emote?: EmoteBan; lan?: number; /** dáng theo số khung, như CuongMiniRobot */ dang?: DangRobot; khung?: number; chuyen?: number;
  /** kịch bản riêng của một cảnh nhóm */ kichBan?: readonly Khung[]; /** chớp mắt */ nham?: boolean; /** tạm dừng giữa chừng: trang đang cuộn, ra khỏi màn */ nghi?: boolean; /** ép nhịp nhẹ dù cỡ lớn */ nho?: boolean; tinh?: boolean; title?: string; className?: string;
}) {
  const u = `ban${useId().replace(/:/g, '')}`; const giam = useSyncExternalStore(ngheGiam, layGiam, () => false); const ds = dang ? null : kichBan ?? (emote && ai !== 'cuongmini' ? emoteCua(ai, emote) : null); const yen = tinh || giam; const theo = useDo(undefined);
  const { b } = useKichBan(ds && !yen ? { khoa: `${emote ?? 'canh'}-${lan}`, ds } : null, !nghi);
  const d: Dang = dang ? DANG[dang][Math.min(khung, DANG[dang].length - 1)] : b ? b.d : ds ? khungChinh(ds) : ai === 'cuongmini' ? TRANG_THAI.thuong : NGHI;
  return <span className={`cmr ${className}`} style={{ width: size, height: Math.round(size * 0.98) }} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>{ai === 'cuongmini' ? <RobotDang d={d} ms={giam ? 0 : dang ? chuyen : b?.ms ?? 260} u={u} mac={theo} tinh={tinh} nho={nho ?? size < 100} size={size} net={nham && MO.has(d.mat) ? { ...d, mat: 'nham' } : undefined} /> : <RobotKhop d={d} ms={giam ? 0 : dang ? chuyen : b?.ms ?? 260} u={u} mac={null} tinh={tinh} nho={nho ?? size < 100} net={nham && MO.has(d.mat) ? { ...d, mat: 'nham' } : undefined} da={DA[ai]} />}</span>;
});
