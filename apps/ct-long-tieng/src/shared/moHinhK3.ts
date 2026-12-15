/**
 * K3 — model AI hình ảnh: Real-ESRGAN (siêu nét ×2 + khử nhiễu bằng mô hình). Đăng ký với trình quản lý model
 * (`moHinh.ts › DANH_SACH_MO_HINH`); phía chạy ở `main/hinhAi.ts`.
 *
 * Vì sao KHÔNG có RVM / MODNet: RVM là GPL-3.0 (không dùng được); còn tách người thì Apple Vision mức `accurate` cho khung
 * 720 px đã ra từng lọn tóc (đo K3) mà không phải tải gì ⇒ không thêm model tách nền.
 */
import type { MoHinhAi } from './moHinh';

const BSD_3 = `BSD 3-Clause License

Copyright (c) 2021, Xintao Wang
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following
conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following
   disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following
   disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products
   derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES,
INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF
USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT
LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED
OF THE POSSIBILITY OF SUCH DAMAGE.`;

const GOC = 'https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/';

export const ID_SIEU_NET = 'real-esrgan-general-x4v3';

export const MO_HINH_K3: MoHinhAi[] = [
  {
    id: ID_SIEU_NET, ten: 'Real-ESRGAN general x4v3', macDinh: true,
    mucDich: 'Siêu nét video (phóng ×2, 720p ⇒ 1440p rồi xuất 1080p) và khử nhiễu bằng mô hình cho video quay tối.',
    tacGia: 'Xintao Wang và cộng sự (Tencent ARC Lab)', trangNguon: 'https://github.com/xinntao/Real-ESRGAN',
    tep: [
      { ten: 'realesr-general-x4v3.pth', url: `${GOC}realesr-general-x4v3.pth`, sha256: '8dc7edb9ac80ccdc30c3a5dca6616509367f05fbc184ad95b731f05bece96292', byte: 4_885_111 },
      { ten: 'realesr-general-wdn-x4v3.pth', url: `${GOC}realesr-general-wdn-x4v3.pth`, sha256: '1641f8c4464b9f097c9fdda5589273713f67cf59f3d909e0bd688f0cee269dca', byte: 4_885_111 },
    ],
    giayPhep: { ten: 'BSD-3-Clause', url: 'https://github.com/xinntao/Real-ESRGAN/blob/master/LICENSE', vanBan: BSD_3 },
    goi: 'sieu-net', python: '3.10–3.13',
  },
];
