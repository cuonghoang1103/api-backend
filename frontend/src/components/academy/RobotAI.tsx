'use client';

/** CuongMini cỡ nhỏ gắn vào từng câu quiz. Một nhân vật cho cả web: vẽ ở components/cuongmini. Đứng yên thì chỉ là một svg, đề 210 câu vẫn nhẹ. */
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';

export default function RobotAI({ size = 28, dangNghi = false, className }: { size?: number; /** Đang chờ AI trả lời. */ dangNghi?: boolean; className?: string }) {
  return <CuongMiniRobot size={size} mood={dangNghi ? 'nghi' : 'thuong'} tinh={!dangNghi} choi={false} className={className} />;
}
