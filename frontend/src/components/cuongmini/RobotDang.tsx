'use client';
/**
 * CuongMini đứng đúng MỘT dáng do nơi gọi đưa (cảnh quà Noel, cảnh nhóm ở làng): thay cho việc gọi thẳng RobotKhop. Cờ máy diễn mới tắt thì vẽ y như RobotKhop,
 * bật thì vẽ bằng máy mới, nên trên một trang không bao giờ có hai kiểu tay. Nơi gọi tự bọc `<span className="cmr">` có kích thước.
 */
import { useCallback, useState } from 'react';
import type { Dang } from './dang';
import type { CamDo, DoRobot } from './doDoi';
import { ChanLoi, useLopMoi } from './gan/lop';
import { RobotKhop } from './RobotKhop';

export function RobotDang({ d, net, ms, u, mac, tinh = false, cam, nho = false, size, vach }: { d: Dang; net?: Dang; ms: number; u: string; mac: DoRobot | null; tinh?: boolean; cam?: CamDo; nho?: boolean; /** bề ngang robot (px) */ size: number; /** hẹn khung theo vạch thời gian chung của cảnh */ vach?: (dai: number) => number }) {
  const lop = useLopMoi(); const [san, datSan] = useState(false); const xong = useCallback(() => datSan(true), []);
  return <>{lop && <ChanLoi><lop.DangMoi key={size} u={u} d={d} net={net} ms={tinh ? 0 : ms} mac={mac} cam={cam} size={size} vach={vach} veXong={xong} /></ChanLoi>}{(!lop || !san) && <RobotKhop d={d} net={net} ms={ms} u={u} mac={mac} tinh={tinh} cam={cam} nho={nho} vach={vach} />}</>;
}
