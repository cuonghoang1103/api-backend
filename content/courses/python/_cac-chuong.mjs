/** Bài đã soạn thật, theo thứ tự mục. Gom ở đây vì bộ kiểm chung đọc thẳng tệp khoá import, mà cách viết khối của khoá này có bộ kiểm riêng: _kiem.mjs. */
import S00 from './s00-mo-dau.mjs';
import S01 from './s01-kieu-va-luong.mjs';
import S02 from './s02-ham-va-module.mjs';
import S03 from './s03-cau-truc-du-lieu.mjs';
import S04 from './s04-huong-doi-tuong.mjs';
import S05 from './s05-loi-va-tep.mjs';
import S05B from './s05b-bang-tinh.mjs';
import S05C from './s05c-cau-hinh-log.mjs';
import S05D from './s05d-lab-quiz.mjs';
import S06 from './s06-cong-cu.mjs';
import S06B from './s06b-du-an-cli.mjs';
import S06C from './s06c-dong-goi.mjs';
import S06D from './s06d-lab-quiz.mjs';
import S07 from './s07-pytest.mjs';
import S07B from './s07b-lab-quiz.mjs';
import S08 from './s08-http.mjs';
import S08B from './s08b-song-song-phan-trang.mjs';
import S08C from './s08c-lab-quiz.mjs';
import S09 from './s09-async.mjs';
import S09B from './s09b-song-song-do.mjs';
import S09C from './s09c-lab-quiz.mjs';
import S10 from './s10-du-lieu.mjs';
import S10B from './s10b-sql.mjs';
import S10C from './s10c-lab-quiz.mjs';
import S11 from './s11-du-an.mjs';
import S12 from './s12-van-phong.mjs';

export default [S00, S01, S02, S03, S04, [...S05, ...S05B, ...S05C, ...S05D], [...S06, ...S06B, ...S06C, ...S06D], [...S07, ...S07B], [...S08, ...S08B, ...S08C], [...S09, ...S09B, ...S09C], [...S10, ...S10B, ...S10C], [...S11], [...S12]];
