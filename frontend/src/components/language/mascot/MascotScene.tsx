'use client';
/**
 * CuongMini kèm bong bóng lời. Nơi gọi nói CHUYỆN GÌ vừa xảy ra (`context`) hoặc nét mặt muốn có (`MascotRow`).
 *
 *   <MascotScene context="streak" />
 *   <MascotRow emotion="happy" text="…" size={72} />
 */
import { Mascot } from './mascot';
import { MascotBubble } from './MascotBubble';
import { camXucTheo, type Context, type Emotion } from '@/lib/mascotData';

type Chung = { size?: number; /** đổi để nói câu mới */ seed?: number; /** thay cho câu trong kho */ text?: string; className?: string };
export function MascotScene({ context, ...x }: Chung & { context: Context }) { return <MascotRow emotion={camXucTheo(context)} {...x} />; }

export function MascotRow({ emotion = 'happy', size = 96, seed, text, className = '' }: Chung & { emotion?: Emotion }) {
  return (
    // Màn hẹp thì xếp dọc: ở 320 px, robot 96 px cộng bong bóng chỉ còn chừng tám chữ một dòng.
    <div className={`flex flex-col items-center gap-2 sm:flex-row sm:items-end sm:gap-3 ${className}`}>
      <Mascot emotion={emotion} size={size} />
      <MascotBubble emotion={emotion} seed={seed} text={text} className="mb-1" />
    </div>
  );
}
