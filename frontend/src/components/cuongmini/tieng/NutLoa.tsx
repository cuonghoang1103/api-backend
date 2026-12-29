'use client';
/** Nút loa nhỏ ở góc robot: rê chuột vào robot mới hiện, bàn phím tới được. Trên màn cảm ứng không hiện (dễ bấm nhầm), tắt tiếng ở menu "⋯" của khung chat hoặc trong Cài đặt. Bảng chào của khoá phủ kín trang nên có nút này của riêng nó: truyền `lop` để mang kiểu của bảng, luôn hiện. */
import { Volume2, VolumeX } from 'lucide-react';
import { useTiengRobot } from './useTiengRobot';
import './tieng.css';

export default function NutLoa({ en, lop = 'cm-loa', co = 14 }: { en: boolean; /** lớp thay cho nút nhỏ cạnh robot */ lop?: string; /** cỡ biểu tượng */ co?: number }) {
  const { bat, doi } = useTiengRobot(); const ten = bat ? (en ? 'Mute CuongMini' : 'Tắt tiếng CuongMini') : en ? 'Unmute CuongMini' : 'Bật tiếng CuongMini';
  return <button type="button" className={lop} data-im onClick={(e) => { e.stopPropagation(); doi(); }} aria-pressed={!bat} aria-label={ten} title={ten}>{bat ? <Volume2 size={co} aria-hidden /> : <VolumeX size={co} aria-hidden />}</button>;
}
