/** Một khung hình của một trò: robot ở đúng dáng cùng đồ vật đi kèm. Không tự chuyển bước; nơi gọi giữ lịch (CuongMiniDong, TroTrenNut). */
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import type { Buoc, Tro } from './lichTro';
import { CANH, VatBuoc } from './canhTro';
import s from './cuongMini.module.css';

export function CanhDien({ tro, b, i, yen = false }: { tro: Tro; b: Buoc; i: number; /** đứng yên một dáng: giảm chuyển động */ yen?: boolean }) {
  const c = CANH[tro];
  return (
    <>
      {c.sau?.(b)}
      <span className={s.robot} style={{ transform: `translate(${b.x}px, ${b.y ?? 0}px) rotate(${b.nghieng ?? 0}deg)`, transitionDuration: `${b.truot ?? 180}ms` }}>
        <span className={s.lat} style={b.lat ? { transform: 'scaleX(-1)' } : undefined}>{tro === 'chaoCo' ? <CuongMiniRobot size={52} tinh /> : <CuongMiniRobot size={52} dang={b.dang} khung={b.khung} />}{c.mac?.(b)}</span>
      </span>
      {c.truoc?.(b)}
      {!yen && <VatBuoc b={b} i={i} />}
      {!yen && b.dang === 'ngoi' && <span className={s.hoi}><i /><i /></span>}
    </>
  );
}
