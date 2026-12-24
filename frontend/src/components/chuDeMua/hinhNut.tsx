/** Hình nhỏ của nút hiệu ứng mùa, theo mùa hoặc lễ đang bật. Nét đơn, một màu chữ và một màu nhấn, đọc được ở 18 px. */
import type { ReactNode } from 'react';
import type { Le, Mua } from '@/lib/chuDeMua/logic';

const canh = (n: number, r: number, d: string) => Array.from({ length: n }, (_, i) => <path key={i} d={d} transform={`rotate(${(360 / n) * i} 12 12)`} strokeWidth={r} />);
const TUYET = <g>{canh(6, 1.6, 'M12 12V3.2M12 6.6L9.700 4.700M12 6.600L14.300 4.700')}</g>;
const hoa = (m: string, v: string, tron: boolean) => <g fill={m} stroke={v}>{canh(5, 1.1, tron ? 'M12 11.400C8.200 10 8.500 4 12 3.200C15.500 4 15.800 10 12 11.400Z' : 'M12 11.400C8.400 9.800 8.200 5 10.500 3.200L12 4.700L13.500 3.200C15.800 5 15.600 9.800 12 11.400Z')}<circle cx="12" cy="12" r="1.9" fill={v} stroke="none" /></g>;
const SAO = 'M12 3.200L14.500 8.900L20.700 9.500L16 13.600L17.400 19.700L12 16.500L6.600 19.700L8 13.600L3.300 9.500L9.500 8.900Z';
const HINH: Record<Mua | Le, ReactNode> = {
  dong: TUYET, noel: TUYET,
  namMoi: <g>{Array.from({ length: 10 }, (_, i) => <path key={i} d={i % 2 ? 'M12 8.600V5.400' : 'M12 8V3'} transform={`rotate(${i * 36} 12 12)`} stroke={i % 2 ? '#e0940f' : '#e2477c'} strokeWidth="1.9" />)}<circle cx="12" cy="12" r="1.500" fill="#e0940f" stroke="none" /></g>,
  tet: hoa('#ffd23f', '#b9780a', true), xuan: hoa('#ffb6cd', '#c2527c', false), phuNu: hoa('#f58aa8', '#b22f58', true),
  ha: <g stroke="#e0940f"><circle cx="12" cy="12" r="3.900" fill="#ffd257" strokeWidth="1.400" />{canh(8, 1.7, 'M12 5.200V3')}</g>,
  thu: <g stroke="#a9541a"><path d="M5 19C4 10 9 4.500 19.500 4.500C19.800 14.500 14 19.500 7 17.500" fill="#f0a045" strokeWidth="1.400" /><path d="M4.500 20.500C7.500 15 11 11.500 15 9" strokeWidth="1.500" /></g>,
  trungThu: <path d={SAO} fill="#ffcf4d" stroke="#c23a2c" strokeWidth="1.500" />, quocLe: <path d={SAO} fill="#ffd83d" stroke="#c8202c" strokeWidth="1.500" />,
  halloween: <g stroke="#a8480e" strokeWidth="1.300"><path d="M12 7C16 4.800 21 8 20.500 13.500C20 18.500 16 20.500 12 19C8 20.500 4 18.500 3.500 13.500C3 8 8 4.800 12 7Z" fill="#f7862a" /><path d="M12 7C12 5 13 4 14.500 3.500" stroke="#4f7d35" strokeWidth="1.800" /><path d="M8.500 11.500V13M15.500 11.500V13M8.800 15.800C11 17.200 13 17.200 15.200 15.800" stroke="#5a2408" strokeWidth="1.500" /></g>,
  valentine: <path d="M12 19.500C5 15 3.500 11.500 4 8.700C4.800 5 9.500 4.300 12 8C14.500 4.300 19.200 5 20 8.700C20.500 11.500 19 15 12 19.500Z" fill="#f2668b" stroke="#b22f58" strokeWidth="1.400" />,
  sinhNhat: <g strokeWidth="1.400"><ellipse cx="12" cy="9" rx="5.300" ry="6" fill="#7aa8ff" stroke="#3a63c4" /><path d="M12 15L11 16.800H13ZM12 17C10.500 18.800 13.500 19.800 12 21.500" stroke="#3a63c4" /></g>,
};
export const HinhNut = ({ loai, gach }: { loai: Mua | Le; gach: boolean }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><g opacity={gach ? 0.5 : 1}>{HINH[loai]}</g>{gach && <><path d="M4.500 4.500L19.500 19.500" stroke="var(--bg-card)" strokeWidth="5" /><path d="M4.500 4.500L19.500 19.500" strokeWidth="1.900" /></>}</svg>;
