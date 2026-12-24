/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-09-7.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-09-7', 'Lab: two hundred calls, ten at a time', 'Lab: hai trăm lời gọi, mỗi lúc mười cái', [
  [1, 'Lab: two hundred calls, ten at a time', 'Lab: hai trăm lời gọi, mỗi lúc mười cái',
    '<p>Every morning 200 prices have to be fetched. One after the other that takes ten seconds with this service and ten minutes with a real one. Time for the lab: 90 minutes.</p>',
    '<p>Sáng nào cũng phải lấy 200 cái giá. Lấy lần lượt thì với dịch vụ này mất mười giây, với dịch vụ thật là mười phút. Thời gian làm: 90 phút.</p>'],
  [2, 'A service that counts you', 'Một dịch vụ có đếm bạn',
    '<p>⏸ Do the slow version now. Ten minutes.</p>',
    '<p>⏸ Làm bản chậm ngay bây giờ. Mười phút.</p>'],
  [3, 'What fetch_many must promise', 'fetch_many phải hứa gì',
    '<p>⏸ Stop here and write it. At least five tests with <code>httpx.MockTransport</code>, which also takes an <code>async def</code>.</p>',
    '<p>⏸ Dừng ở đây và viết. Ít nhất năm test dùng <code>httpx.MockTransport</code>, nó nhận cả <code>async def</code>.</p>'],
  [4, 'Four lines around one call', 'Bốn dòng bọc quanh một lời gọi',
    '<p>Gate, clock, expected errors, disk. Why a TaskGroup, although every price counts for itself? Because the expected errors are caught inside, so a task only fails when there is a real mistake, and then stopping everything is right.</p>',
    '<p>Cổng, đồng hồ, lỗi dự tính, đĩa. Vì sao dùng TaskGroup dù giá nào tính riêng giá đó? Vì các lỗi dự tính đã được bắt bên trong, nên task chỉ hỏng khi có lỗi thật, và khi đó dừng tất cả là đúng.</p>'],
  [5, 'The half line after a crash', 'Nửa dòng còn lại sau khi sập',
    '<p>This is the same idea as in lesson 5.3 with files that are written half.</p>',
    '<p>Cùng ý với Bài 5.3, chuyện tệp ghi dở.</p>'],
  [6, 'What must come out', 'Kết quả phải ra',
    '<p>One fine point: at number 77 we stop waiting, but the partner may still be working on it. Then he has eleven things to do. If his limit is strict, take nine.</p>',
    '<p>Một điểm tinh tế: số 77 hết giờ thì mình thôi chờ, còn đối tác có thể vẫn đang làm. Lúc đó họ có mười một việc. Hạn của họ chặt thì hãy đặt chín.</p>'],
  [7, 'Points', 'Thang điểm',
    '<p>Then break it on purpose: put the gate around everything. Which test turns red?</p>',
    '<p>Rồi cố ý làm hỏng: đem cổng bọc quanh tất cả. Test nào chuyển đỏ?</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Then the quiz. In Chapter 10 the data gets big: numpy and pandas.</p>',
    '<p>Rồi tới quiz. Sang Chương 10, dữ liệu lớn lên: numpy và pandas.</p>'],
]);
