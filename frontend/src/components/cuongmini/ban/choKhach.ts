/** Chỗ khách đứng cạnh robot trong nút trợ lý. Tách riêng để người gác cửa tính được khoảng trống cần có mà không phải tải bản vẽ. */
import { DUONG_DI } from './lichKhach';
import { canhNhom, type TroNhom } from './troNhom';

export { DUONG_DI };
export const CO = 66;
/** Mép trái của khách so với mép trái robot (px, số âm). */
export const choKhach = (tro: TroNhom): number => { const c = canhNhom(tro, 2); return ((c.cho[0].x - c.cho[1].x) * CO) / 168; };
/** Bề ngang phải trống bên trái nút: chỗ đứng, đường đi vào, và một chút lề. */
export const rongCan = (tro: TroNhom): number => Math.ceil(-choKhach(tro) + DUONG_DI);
