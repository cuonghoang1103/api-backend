/** fde-00-2 — 0.2 Một tuần làm việc (slug fde-0-2-mot-tuan). Nguồn: s00/mot-tuan.mjs. Lịch tuần và con số trong tin là MINH HOẠ, ghi rõ trên slide. */
import { lamFde, two, box, icards, bg, tang, ngoi } from './_fde-chung.mjs';

export const bai = { slug: 'fde-0-2-mot-tuan', ten: ['A week in the job', 'Một tuần làm việc'] };
export const deck = { key: 'fde-00-2', code: 'FDE 0.2', title: bai.ten[0], sub: 'Lesson 0.2' };
/** Lịch 5 ngày × 2 buổi; loai: x = xem/nói chuyện · c = code · d = đo/viết · w = chờ. */
const lich = (t) => {
  const M = { x: ['#fff3e2', '#b85a2b'], c: ['#e8f0f7', '#336791'], d: ['#eaf6ee', '#2f7d4f'], w: ['#f3f4f6', '#6b7280'] };
  const o = [
    [t('Mon', 'Hai'), ['x', t('Sit with support at the busiest hours', 'Ngồi cùng nhóm CSKH giờ đông nhất')], ['c', t('Note 12 wrong answers, fix two', 'Ghi 12 ca trả lời sai, sửa hai ca')]],
    [t('Tue', 'Ba'), ['c', t('Code: order status from the new list', 'Code: trạng thái đơn theo danh sách mới')], ['w', t('Call IT about the account. Wait', 'Gọi IT về tài khoản. Chờ')]],
    [t('Wed', 'Tư'), ['x', t('Demo to Linh and Mai, 20 minutes', 'Demo cho Linh và Mai, 20 phút')], ['c', t('Remove the unused button. Tests', 'Bỏ nút không ai bấm. Viết test')]],
    [t('Thu', 'Năm'), ['x', t('East depot: watch two drivers scan', 'Kho Đông: xem hai tài xế quét mã')], ['x', t('Tell the product team', 'Kể lại cho nhóm sản phẩm')]],
    [t('Fri', 'Sáu'), ['d', t('Measure: drafts sent unchanged?', 'Đo: bao nhiêu câu nháp không phải sửa?')], ['d', t('Weekly update. No deployment', 'Cập nhật tuần. Không triển khai')]],
  ];
  const buoi = (k) => `<tr><td style="font-weight:800;color:#777;width:70px">${k ? t('PM', 'Chiều') : t('AM', 'Sáng')}</td>${o.map((d) => { const [l, c] = d[k + 1]; return `<td style="background:${M[l][0]};border:3px solid #fff;border-top:6px solid ${M[l][1]};height:128px;padding:10px 12px;vertical-align:top;border-radius:10px"><span style="font-size:21px;line-height:1.28;font-weight:600">${c}</span></td>`; }).join('')}</tr>`;
  return `<table style="width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;font-size:21px"><tr><th style="width:70px"></th>${o.map((d) => `<th style="font-size:23px;padding:6px;color:#444">${d[0]}</th>`).join('')}</tr>${buoi(0)}${buoi(1)}</table>
  <div style="display:flex;gap:26px;font-size:20px;font-weight:700;justify-content:center">${[['x', t('watching, talking', 'xem, nói chuyện')], ['c', t('writing code', 'viết code')], ['d', t('measuring, writing', 'đo, viết báo cáo')], ['w', t('waiting', 'chờ')]].map(([l, c]) => `<span style="color:${M[l][1]}">■ ${c}</span>`).join('')}</div>`;
};
const B = lamFde({ so: '0.2', chuong: ['Section 0 — The job', 'Mục 0 — Nghề FDE'] }, (t) => [
  { cover: true, t: t('A week in the job', 'Một tuần làm việc'), sub: t('Week three at Co Trang Delivery', 'Tuần thứ ba ở Chuyển phát Cò Trắng'),
    g: t('<p>New FDEs are often surprised by how little of the week is typing code. Follow one example week, the third one at Co Trang Delivery. It is an illustration, not a measurement.</p>', '<p>Người mới làm FDE hay ngạc nhiên vì phần gõ code trong tuần ít hơn mình tưởng. Hãy đi theo một tuần mẫu, tuần thứ ba ở Cò Trắng. Nó là minh hoạ, không phải số đo.</p>') },
  { t: t('One example week', 'Một tuần mẫu'), giua: true, body: lich(t),
    g: t('<p>Read it like a calendar, from Monday morning. Look at the colours before the words: blue is code. On Wednesday two people simply do not use one button, and that afternoon the button is removed. That is the job in miniature.</p>', '<p>Đọc như một tờ lịch, từ sáng thứ Hai. Nhìn màu trước khi đọc chữ: xanh dương là viết code. Hôm thứ Tư, hai bạn không hề đụng tới một nút, và ngay chiều đó cái nút bị bỏ. Cả nghề thu nhỏ nằm ở đó.</p>') },
  { t: t('Three out of ten', 'Ba trên mười'), giua: true, body: `<div style="display:flex;gap:12px;justify-content:center">${Array.from({ length: 10 }, (_, i) => `<div style="width:96px;height:96px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:44px;background:${i < 3 ? '#336791' : '#fff3e2'};border:3px solid ${i < 3 ? '#336791' : '#e3c9ae'}">${i < 3 ? '⌨️' : ['👀', '💬', '👀', '💬', '⏳', '📏', '✍️'][i - 3]}</div>`).join('')}</div>`
      + two(box(t('⌨️ 3 blocks of code', '⌨️ 3 khung viết code'), t('The part people imagine when they hear "engineer".', 'Phần mà ai nghe chữ "kỹ sư" cũng nghĩ tới.'), 'lam'), box(t('👀 7 other blocks', '👀 7 khung còn lại'), t('They decide whether those three were spent on the <b>right thing</b>.', 'Chúng quyết định ba khung kia có làm <b>đúng việc</b> không.'))),
    g: t('<p>Count the half days: about three of ten are code. Do not read this as "FDEs do not code". Read it as: the other seven protect the three from being wasted.</p>', '<p>Đếm số buổi: chừng ba trên mười là viết code. Đừng hiểu là "FDE không cần code". Hãy hiểu là: bảy buổi kia giữ cho ba buổi này không bị phí.</p>') },
  { t: t('Three things nobody tells you', 'Ba điều ít ai kể'), giua: true, body: icards([
      ['loop', t('You wait a lot', 'Phải chờ rất nhiều'), t('For an account, an answer, a decision. Keep a <b>second task</b> that depends on nobody.', 'Chờ tài khoản, chờ câu trả lời, chờ quyết định. Luôn có sẵn <b>việc thứ hai</b> không phụ thuộc ai.')],
      ['eye', t('The corridor talks', 'Hành lang biết nói'), t('"We never use that column." Write it down <b>within the hour</b>.', '"Cột đó tụi em có dùng đâu." Ghi lại <b>ngay trong giờ đó</b>.')],
      ['link', t('You belong to two companies', 'Bạn thuộc về hai công ty'), t('The customer pays, your team builds the product. When they disagree, tell <b>both, early</b>.', 'Khách trả tiền, nhóm bạn làm sản phẩm. Khi hai bên khác ý, nói với <b>cả hai, và nói sớm</b>.')],
    ], 3),
    g: t('<p>These three surprise almost everybody. Prepare for them: a second task ready on Monday, a notebook in your pocket, and one sentence for the day your two companies want different things.</p>', '<p>Ba điều này làm gần như ai cũng bất ngờ. Chuẩn bị trước: thứ Hai đã có sẵn việc thứ hai, trong túi có cuốn sổ, và có sẵn một câu cho ngày hai công ty của bạn muốn hai thứ khác nhau.</p>') },
  { t: t('The weekly update: five lines', 'Bản cập nhật cuối tuần: năm dòng'), giua: true, body: tang([
      ['✅', t('Done', 'Đã xong'), t('Drafts now include the last scan time for the North and South depots.', 'Câu nháp đã có giờ quét cuối của kho Bắc và kho Nam.')],
      ['📏', t('Number', 'Con số'), t('<b>61 of 100</b> checked drafts were sent without changes (last week: 48).', '<b>61 trên 100</b> câu nháp được gửi mà không phải sửa (tuần trước: 48).'), '#2f7d4f'],
      ['🚧', t('Problem', 'Vướng gì'), t('East depot orders have few scans: the assistant says "I don’t know".', 'Đơn kho Đông ít lượt quét: trợ lý trả lời "tôi không biết".'), '#b85a2b'],
      ['🙏', t('Need', 'Cần gì'), t('Khoa, could you create the read-only account by Tuesday?', 'Nhờ anh Khoa tạo tài khoản chỉ đọc trước thứ Ba.'), '#7c3aed'],
      ['➡️', t('Next', 'Tuần sau'), t('Drafts for address changes. Demo on Wednesday, 10:00.', 'Câu nháp cho việc đổi địa chỉ. Demo 10 giờ thứ Tư.')],
    ], { trai: 130 }) + `<div class="cap">${t('The numbers are invented to show the format. You will measure real ones in Chapter 7.', 'Con số đặt ra để minh hoạ khuôn mẫu. Ở Chương 7 bạn tự đo ra số thật.')}</div>`,
    g: t('<p>One short message every Friday does more for trust than a perfect demo in month three. Notice the order: the good number and the problem stand next to each other, equally plain. And "need" names one person and one day.</p>', '<p>Một tin ngắn mỗi thứ Sáu giữ lòng tin tốt hơn một bản demo hoàn hảo ở tháng thứ ba. Để ý thứ tự: con số đẹp và chỗ vướng đứng cạnh nhau, nói thẳng như nhau. Còn dòng "cần" thì gọi đúng một người, một ngày.</p>') },
  { t: t('Trap: the silent week', 'Bẫy: tuần im lặng'), giua: true, body: two(
      box(t('✗ "I will write when it is fixed"', '✗ "Sửa xong rồi báo"'), t('By then the customer has told their boss that nothing is happening.', 'Tới lúc đó khách đã nói với sếp của họ là chẳng thấy gì.'), 'do2'),
      box(t('✓ Friday, as always', '✓ Thứ Sáu, như mọi tuần'), t('"It is not working yet. This is what we know so far."', '"Hiện chưa chạy được. Tới giờ bên em biết những điều này."'), 'xanh'))
      + box('', t('A customer who hears about problems <b>from you</b> stops looking for them elsewhere.', 'Khách nghe được vấn đề <b>từ chính bạn</b> thì không còn phải đi dò ở chỗ khác.'), 'lam'),
    g: t('<p>Something breaks and you want to stay quiet until it is fixed. Silence is a message too, and it says the wrong thing. Send the five lines anyway, with the bad news in them.</p>', '<p>Có chuyện hỏng và bạn muốn im cho tới khi sửa xong. Im lặng cũng là một thông điệp, và nó nói sai điều bạn muốn nói. Cứ gửi năm dòng, có cả tin xấu trong đó.</p>') },
  { t: t('What a dishonest person could do here', 'Kẻ xấu lợi dụng chỗ này thế nào'), giua: true, body: ngoi([
      ['khach', t('A stranger', 'Người lạ'), t('by chat', 'nhắn tin'), t('"Hi, I am from the AI project. Can you send me the database password?"', '"Chào chị, em bên dự án AI, chị gửi em mật khẩu CSDL với."')],
    ]) + icards([
      ['lock', t('One agreed channel', 'Một kênh đã thống nhất'), t('Ask for accounts only there', 'Chỉ xin tài khoản ở đó')], ['shield', t('No shared passwords', 'Không mật khẩu dùng chung'), t('Never by chat, even when offered', 'Không nhận qua tin nhắn, kể cả khi được đưa')], ['flag', t('Say it on day one', 'Nói ngay ngày đầu'), t('"I will never ask you for a password"', '"Em sẽ không bao giờ hỏi mật khẩu của chị"')],
    ], 3),
    g: t('<p>You are new, friendly, and people hand you passwords. An attacker copies exactly that. You protect the customer by being predictable: one channel, no passwords by chat, and everyone knows what you will never ask.</p>', '<p>Bạn là người mới, thân thiện, và mọi người đưa mật khẩu cho bạn. Kẻ tấn công bắt chước đúng điều đó. Bạn bảo vệ khách bằng cách làm việc đoán trước được: một kênh, không mật khẩu qua tin nhắn, và ai cũng biết bạn sẽ không bao giờ hỏi gì.</p>') },
  { t: t('Say it in English', 'Nói bằng tiếng Anh'), giua: true, body: bg([t('Sentence', 'Câu'), t('When you use it', 'Nghĩa và lúc dùng')], [
      ['<b>Can I sit next to you for an hour and just watch?</b>', t('First day with a new team', 'Mình ngồi cạnh bạn một tiếng, chỉ xem thôi được không? (ngày đầu với nhóm mới)')],
      ['<b>It is not working yet. Here is what we know so far.</b>', t('Bad news in the weekly update', 'Hiện chưa chạy được. Tới giờ bên mình biết những điều này. (báo tin xấu)')],
      ['<b>I am blocked on the database account. Who can help today?</b>', t('You are waiting for access', 'Mình đang kẹt ở tài khoản CSDL. Hôm nay ai giúp được? (đang chờ cấp quyền)')],
    ], { fs: 23 }),
    g: t('<p>Three sentences you will use in the first week. Read each one aloud three times. The word "just" in the first one matters: it promises that you will not interrupt.</p>', '<p>Ba câu bạn sẽ dùng ngay tuần đầu. Đọc to mỗi câu ba lần. Chữ "just" ở câu đầu quan trọng: nó hứa rằng bạn chỉ xem, không làm phiền.</p>') },
  { t: t('Practice: write Friday’s message', 'Thực hành: viết tin thứ Sáu'), giua: true, body: tang([
      ['✅', t('Done', 'Đã xong'), t('Login works with the school account.', 'Đăng nhập được bằng tài khoản trường.')], ['📏', t('Number', 'Con số'), t('6 of 9 planned screens open without errors.', '6 trên 9 màn hình dự kiến mở ra không lỗi.'), '#2f7d4f'], ['🚧', t('Problem', 'Vướng gì'), t('The list of rooms is typed by hand, already wrong twice.', 'Danh sách phòng nhập tay, đã sai hai lần.'), '#b85a2b'], ['🙏', t('Need', 'Cần gì'), t('Minh, can you ask the office for the official list?', 'Minh xin văn phòng danh sách phòng chính thức giúp nhé?'), '#7c3aed'], ['➡️', t('Next', 'Tuần sau'), t('Booking screen. Two real users try it on Thursday.', 'Màn hình đặt phòng. Thứ Năm cho hai người dùng thật xem.')],
    ], { trai: 130, fs: 22 }) + box(t('Yours: 15 minutes, about your own project', 'Của bạn: 15 phút, về dự án của chính bạn'), t('Done when an outsider understands it in 30 seconds and knows what you need. The number must be something you can count.', 'Đạt khi người ngoài đọc 30 giây là hiểu và biết bạn cần gì. Con số phải là thứ đếm được.')),
    g: t('<p>Here is a student project in five lines. Write the same five lines for your own project, then show them to somebody who knows nothing about it. If they ask "so what do you need from me?", the fourth line is not clear yet.</p>', '<p>Đây là một đồ án sinh viên gói trong năm dòng. Viết đúng năm dòng như vậy cho dự án của bạn, rồi đưa cho một người không biết gì về nó. Nếu họ hỏi "vậy bạn cần gì ở mình?" thì dòng thứ tư chưa rõ.</p>') },
  { t: t('Summary', 'Tóm tắt'), to: true, giua: true, body: `<ul>
    <li>${t('Most of the week goes into <b>watching, talking, measuring and writing</b>', 'Phần lớn tuần dành cho <b>quan sát, nói chuyện, đo và viết</b>')}</li>
    <li>${t('Five honest lines every Friday, <b>also when things go badly</b>', 'Mỗi thứ Sáu năm dòng trung thực, <b>kể cả khi mọi thứ đang tệ</b>')}</li>
    <li>${t('A second task ready for the hours you wait', 'Luôn có sẵn việc thứ hai cho những giờ phải chờ')}</li></ul>`,
    g: t('<p>Watch, talk, measure, write, and code in between. Next, lesson 0.3 takes a real job ad apart, line by line.</p>', '<p>Xem, nói chuyện, đo, viết, và code ở giữa. Bài 0.3 tiếp theo mổ một tin tuyển thật, từng dòng một.</p>') },
]);
export const slides = B.en, slidesVi = B.vi, giang = B.giang;
