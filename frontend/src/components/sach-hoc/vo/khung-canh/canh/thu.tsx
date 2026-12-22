/** Thu: lá phong trên gỗ ấm, vài lá đang rơi. */
import { HatRoi } from '../HatRoi';
import type { CanhProps } from '../NenKhungCanh';
import s from '../khungCanh.module.css';

const PHONG = 'M0-50L8-30 20-37 18-16 40-28 36-14 50-8 30 8 34 18 6 16 3 20 5 50-1 50-2 20-6 16-34 18-30 8-50-8-36-14-40-28-18-16-20-37-8-30z';
const GAN = 'M0 18V-38M0 14L34-18M0 14L-34-18M0 16L26 14M0 16L-26 14';
const DS = (o: number[][]) => o.map(([x, y, c, r, m], i) => (
  <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${c})`}>
    <path d={PHONG} transform="translate(5 7)" fill="rgba(50,18,2,.26)" /><path d={PHONG} fill={['#c4421b', '#e0901f', '#a92d18', '#d86a1c', '#c99a2b'][m]} /><path d={GAN} fill="none" stroke="rgba(70,20,5,.42)" strokeWidth="1.5" />
  </g>
));
export default function Thu({ hieuUng }: CanhProps) {
  return (
    <>
      <i className={s.nang} data-mau="cam" />
      <svg className={`${s.goc} ${s.phaiTren}`} viewBox="0 0 520 260">{DS([[470, 44, 1.15, 24, 0], [386, 28, 0.8, -34, 1], [408, 112, 0.95, 78, 2], [496, 150, 0.9, 150, 3], [316, 62, 0.62, 12, 4], [240, 24, 0.5, 96, 0], [462, 226, 0.55, -20, 1]])}</svg>
      <svg className={`${s.goc} ${s.traiDuoiThuong}`} viewBox="0 0 520 260">{DS([[52, 200, 1.2, -18, 3], [142, 224, 0.95, 60, 0], [58, 96, 0.78, 130, 1], [214, 196, 0.66, -70, 4], [124, 142, 0.7, 24, 2], [296, 236, 0.55, 14, 1], [24, 26, 0.5, 44, 0]])}</svg>
      {hieuUng && <HatRoi loai="la" />}
    </>
  );
}
