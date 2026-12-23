/** CuongMini trong khung gia sư sách. Cả web dùng một con: components/cuongmini. `nghi`: đang soạn câu trả lời. */
import { CuongMiniRobot } from '../cuongmini/CuongMiniRobot';

export function MiniCuong({ size = 44, nghi = false }: { size?: number; nghi?: boolean }) {
  return <CuongMiniRobot size={size} mood={nghi ? 'nghi' : 'thuong'} className="mc-gaupx" />;
}
