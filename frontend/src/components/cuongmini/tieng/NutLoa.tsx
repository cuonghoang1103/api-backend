'use client';
/** Nút loa nhỏ ở góc robot: rê chuột vào robot mới hiện, bàn phím tới được. Trên màn cảm ứng không hiện (dễ bấm nhầm), tắt tiếng ở menu "⋯" của khung chat hoặc trong Cài đặt. */
import { Volume2, VolumeX } from 'lucide-react';
import { useTiengRobot } from './useTiengRobot';
import './tieng.css';

export default function NutLoa({ en }: { en: boolean }) {
  const { bat, doi } = useTiengRobot(); const ten = bat ? (en ? 'Mute CuongMini' : 'Tắt tiếng CuongMini') : en ? 'Unmute CuongMini' : 'Bật tiếng CuongMini';
  return <button type="button" className="cm-loa" data-im onClick={(e) => { e.stopPropagation(); doi(); }} aria-pressed={!bat} aria-label={ten} title={ten}>{bat ? <Volume2 size={14} aria-hidden /> : <VolumeX size={14} aria-hidden />}</button>;
}
