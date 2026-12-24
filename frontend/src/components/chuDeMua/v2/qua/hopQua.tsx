/** Hộp quà ông Noel thả xuống. Gốc (0,0) là giữa hai bàn tay CuongMini, cùng đơn vị với bộ dáng (168×165) nên nằm trong tay hay đang rơi đều là một hình. */
import type { CamDo } from '@/components/cuongmini/doDoi';

/** Khung chứa cả nơ. */
export const KHUNG_QUA = { x: -32, y: -42, w: 64, h: 60 } as const;
const VANG = '#ffd166', DAM = '#e0a02e';
export const Nap = () => <>
  <rect x="-29" y="-22" width="58" height="11.5" rx="4" fill="#f4697a" /><path d="M-25 -19.4 H21" stroke="#ff9aa6" strokeWidth="2.2" strokeLinecap="round" /><rect x="-6.5" y="-22" width="13" height="11.5" fill={VANG} />
  <path d="M-2 -23 C-7 -36 -21 -37 -20 -28.6 C-19 -22.4 -9 -21.6 -2 -23z M2 -23 C7 -36 21 -37 20 -28.6 C19 -22.4 9 -21.6 2 -23z" fill={VANG} stroke={DAM} strokeWidth="1.7" strokeLinejoin="round" /><path d="M-6.4 -25.6 Q-11.4 -30.6 -15 -29 M6.4 -25.6 Q11.4 -30.6 15 -29" stroke={DAM} strokeWidth="1.8" strokeLinecap="round" fill="none" /><circle cy="-23.8" r="4.4" fill="#ffe19a" stroke={DAM} strokeWidth="1.7" />
</>;
export const Than = ({ mo = false }: { mo?: boolean }) => <>
  <path d="M-25.5 -12 H25.5 V9 a6 6 0 0 1 -6 6 H-19.5 a6 6 0 0 1 -6 -6z" fill="#e5405e" /><path d="M-25.5 -12 h8.5 V15 h-2.5 a6 6 0 0 1 -6 -6z" fill="#f05c74" /><path d="M-25.5 -12 H25.5 v4.4 H-25.5z" fill="#b92c49" opacity=".5" /><rect x="-6.5" y="-12" width="13" height="27" fill={VANG} /><path d="M6.5 -12 V15" stroke={DAM} strokeWidth="1.5" opacity=".6" />
  {mo && <><path d="M-25.5 -12 L-17 -18.6 H17 L25.5 -12z" fill="#8f1f38" /><ellipse cy="-14.6" rx="16.5" ry="3.2" fill="#fff3c4" /></>}
</>;
export const HopQua = () => <><Than /><Nap /></>;
/** Đồ cầm giữa hai tay cho RobotKhop. Đối tượng phải giữ nguyên giữa các lần vẽ, nên để sẵn ở đây. */
export const CAM_QUA: CamDo = { the: {}, neo: 'giua', ve: <HopQua /> };
export const CAM_MO: CamDo = { the: {}, neo: 'giua', ve: <Than mo /> };
