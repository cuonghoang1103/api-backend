/** Cỡ các cách bày của từng cảnh, đầy đủ trước, gọn sau. Tách khỏi bản vẽ để tìm chỗ được trước khi tải cảnh. */
import type { CoCanh } from './choTrong';

/** Tết: ông đồ, CuongMini, chậu mai · bỏ chậu mai khi chỗ hẹp. */
export const CO_TET: readonly CoCanh[] = [{ rong: 440, cao: 150, nhoNhat: 0.7 }, { rong: 336, cao: 150, nhoNhat: 0.62 }];
/** Năm mới: bảng đếm ngược, hai ống pháo, CuongMini đứng cạnh. Sát trái để pháo không nổ trúng lời chào của CuongMini ở lần ghé đầu. */
export const CO_NAM_MOI: readonly CoCanh[] = [{ rong: 360, cao: 150, nhoNhat: 0.7, can: 0 }];
/** Riêng đêm giao thừa: thêm bản gọn cho điện thoại, chỉ dòng đếm ngược và CuongMini. */
export const CO_GIAO_THUA: readonly CoCanh[] = [...CO_NAM_MOI, { rong: 200, cao: 68, nhoNhat: 0.86 }];
/** Xuân: CuongMini với bình tưới và cái cây · bản gọn đứng sát cây hơn. */
export const CO_XUAN: readonly CoCanh[] = [{ rong: 400, cao: 150, nhoNhat: 0.7 }, { rong: 296, cao: 150, nhoNhat: 0.62 }];
