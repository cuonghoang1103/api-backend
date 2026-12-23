/** Cỡ các cách bày của từng cảnh, đầy đủ trước, gọn sau. Tách khỏi bản vẽ để tìm chỗ được trước khi tải cảnh. */
import type { CoCanh } from './choTrong';

/** Tết: ông đồ, CuongMini, chậu mai · bỏ chậu mai khi chỗ hẹp. */
export const CO_TET: readonly CoCanh[] = [{ rong: 440, cao: 150, nhoNhat: 0.7 }, { rong: 336, cao: 150, nhoNhat: 0.62 }];
/** Năm mới: bảng đếm ngược và hai ống pháo. Sát trái để pháo không nổ trúng lời chào của CuongMini ở lần ghé đầu. */
export const CO_NAM_MOI: readonly CoCanh[] = [{ rong: 300, cao: 150, nhoNhat: 0.62, can: 0 }];
