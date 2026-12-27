'use client';

/**
 * Icon + màu riêng cho từng danh mục Khám phá (Phosphor duotone) — thay emoji trong `danh-muc.mjs` (21/12/2026).
 *
 * Màu ở đây là màu NHẬN DIỆN (đủ sáng để đọc trên nền tối lẫn nền sáng), khác `mau` trong dữ liệu (cặp màu
 * gradient cũ, có màu rất tối như #1e1b4b). Danh mục mới chưa có trong bảng ⇒ icon la bàn + màu mòng két.
 */
import { Brain } from '@phosphor-icons/react/dist/csr/Brain';
import { Code } from '@phosphor-icons/react/dist/csr/Code';
import { Compass } from '@phosphor-icons/react/dist/csr/Compass';
import { Cpu } from '@phosphor-icons/react/dist/csr/Cpu';
import { Flask } from '@phosphor-icons/react/dist/csr/Flask';
import { GlobeHemisphereWest } from '@phosphor-icons/react/dist/csr/GlobeHemisphereWest';
import { MathOperations } from '@phosphor-icons/react/dist/csr/MathOperations';
import { Planet } from '@phosphor-icons/react/dist/csr/Planet';
import { ShieldCheck } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import { Waves } from '@phosphor-icons/react/dist/csr/Waves';
import { ClockCounterClockwise } from '@phosphor-icons/react/dist/csr/ClockCounterClockwise';
import { FilmSlate } from '@phosphor-icons/react/dist/csr/FilmSlate';
import { DeviceMobile } from '@phosphor-icons/react/dist/csr/DeviceMobile';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react/dist/lib/types';
import type { IconWeight } from '@phosphor-icons/react/dist/lib/types';

export const ICON_DANH_MUC: Record<string, { Icon: PhosphorIcon; mau: string }> = {
  phim: { Icon: FilmSlate, mau: '#a855f7' },
  'may-tinh': { Icon: Cpu, mau: '#3b82f6' },
  internet: { Icon: GlobeHemisphereWest, mau: '#06b6d4' },
  ai: { Icon: Brain, mau: '#8b5cf6' },
  'lap-trinh': { Icon: Code, mau: '#10b981' },
  toan: { Icon: MathOperations, mau: '#f59e0b' },
  'khoa-hoc': { Icon: Flask, mau: '#22c55e' },
  'vu-tru': { Icon: Planet, mau: '#818cf8' },
  'dai-duong': { Icon: Waves, mau: '#0ea5e9' },
  'lich-su': { Icon: ClockCounterClockwise, mau: '#d97706' },
  'bao-mat': { Icon: ShieldCheck, mau: '#ef4444' },
  'doi-song': { Icon: DeviceMobile, mau: '#ec4899' },
};

const MAC_DINH = { Icon: Compass, mau: '#14b8a6' };

export function iconDanhMuc(ma?: string | null) {
  return (ma && ICON_DANH_MUC[ma]) || MAC_DINH;
}

/** Icon danh mục, mặc định duotone + màu riêng. */
export default function IconDanhMuc({ ma, size = 18, weight = 'duotone', className, mau }: {
  ma?: string | null;
  size?: number;
  weight?: IconWeight;
  className?: string;
  /** Ghi đè màu (vd. trắng trên nền màu). */
  mau?: string;
}) {
  const { Icon, mau: m } = iconDanhMuc(ma);
  return <Icon size={size} weight={weight} color={mau ?? m} className={className} aria-hidden />;
}
