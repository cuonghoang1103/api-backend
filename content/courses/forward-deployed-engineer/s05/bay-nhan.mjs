/** 5.2 — Bảng nhãn là hợp đồng viết cùng chị Hạnh và là phần chính của lời hỏi; câu trả lời ngoài bảng; vì sao 14/14 chưa phải tin vui. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, TAI, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-5-2-dau-ra-co-cau-truc', chuong: 5, so: '5.2',
  en: 'Seven labels that seven people understand', vi: 'Bảy nhãn mà bảy người hiểu giống nhau',
  moTa: 'A table of labels written with Hanh’s team becomes the heart of the prompt. Rules first, the model for the rest, and an answer outside the table goes to a person.|||Bảng nhãn viết cùng nhóm chị Hạnh trở thành phần chính của lời hỏi. Luật trước, phần còn lại hỏi mô hình, và câu trả lời ngoài bảng thì chuyển cho người.',
  L: (t, en) => `
<p class="lead">${t(
    'In lesson 2.2 the rules sorted {{luat2}} of 50 tickets, and all {{luat2_sai}} mistakes had the label KHAC, "something else". The rules knew that they did not know. That is the perfect place for a model. But first: do Linh, Mai and Hanh agree what the labels mean?',
    'Ở bài 2.2, luật xếp đúng {{luat2}} trên 50 phiếu, và cả {{luat2_sai}} chỗ sai đều mang nhãn KHAC. Luật biết là mình không biết. Đó là chỗ hoàn hảo cho một mô hình. Nhưng trước hết: Linh, Mai và chị Hạnh có hiểu các nhãn giống nhau không?')}</p>

<h3>${t('Sorting the laundry', 'Phân loại đồ giặt')}</h3>
<p>${t('Ask four flatmates to sort the laundry into "light", "dark" and "delicate". The red shirt with white stripes lands in three different baskets. The washing machine is not the problem. Somebody has to decide about striped shirts, once, and write it on the basket.', 'Nhờ bốn người ở chung phân loại đồ giặt thành "màu sáng", "màu tối" và "đồ mỏng". Cái áo đỏ sọc trắng nằm trong ba cái giỏ khác nhau. Lỗi không ở máy giặt. Phải có người quyết về áo sọc, một lần, rồi viết lên giỏ.')}</p>

<h3>${t('Half an hour with the team', 'Nửa tiếng cùng cả nhóm')}</h3>
<p>${t('Bring the ten messages that the rules could not sort. Everybody labels them alone, then you compare. You only talk about the ones where people disagree. In lesson 1.7 one of them already made you hesitate: "is anybody there?", with an order code. Hanh decides: whoever writes a code wants to know about the parcel. That decision goes into the table, <code>nhan-7.csv</code>:', 'Mang theo mười lời nhắn mà luật không xếp được. Ai cũng tự gán một mình, rồi mới so. Chỉ bàn về những câu mọi người gán khác nhau. Ở bài 1.7, có một câu đã làm bạn phân vân: "có ai ở đó không vậy", kèm mã đơn. Chị Hạnh quyết: đã ghi mã thì là muốn hỏi đơn. Quyết định đó vào bảng, <code>nhan-7.csv</code>:')}</p>
${chu(CODE['nhan-7.csv'])}
${en ? '<p class="ghi-chu">Columns: label, meaning, example, who decided. The labels: where is my order · cash on delivery · change of address · cancel or return · damaged or lost · prices · something else ("greetings, thanks, praise or complaints about a driver, everything that is left").</p>' : ''}
<p>${t('It is the same idea as the mapping table in lesson 3.4: people decide what a word means, and a name stands next to it. The new thing is that this file is also the most important part of your prompt. When Hanh changes a line, the behaviour of the model changes, and she did not have to touch any code.', 'Vẫn là ý của bảng quy đổi ở bài 3.4: người quyết một chữ nghĩa là gì, và có tên đứng cạnh. Điều mới là tệp này cũng là phần quan trọng nhất trong lời hỏi mô hình. Chị Hạnh đổi một dòng thì mô hình đổi cách làm, mà chị không phải đụng tới code.')}</p>

<h3>${t('One door to the model', 'Một cửa duy nhất tới mô hình')}</h3>
<p>${t(`Save as <code>mo_hinh.py</code>. It has two modes. In the <strong>practice mode</strong>, the default, it does not call anybody: it looks up the answer in <code>cau-ghi-san.json</code> from the <a href="${TAI}">customer folder</a>. These are real answers of a real model, recorded on 23 December 2026, just as you recorded real answers in lesson 4.1. So this chapter costs nothing and needs no account.`, `Lưu thành <code>mo_hinh.py</code>. Nó có hai chế độ. Ở <strong>chế độ tập</strong>, cũng là mặc định, nó không gọi cho ai: nó tra câu trả lời trong <code>cau-ghi-san.json</code> của <a href="${TAI}">bộ hồ sơ khách</a>. Đó là câu trả lời thật của một mô hình thật, ghi lại ngày 23/12/2026, y như bạn đã ghi câu trả lời thật ở bài 4.1. Vì vậy cả chương này không tốn tiền, không cần tài khoản.`)}</p>
${py(CODE['mo_hinh.py'])}
<p>${t(`With <code>FDE_MO_HINH=that</code> plus the address and key of a provider, the same program calls a live model. We tested that path only against a stand-in on our own machine, so try it with one message first. If you change the prompt in practice mode, there is no recorded answer, and the program says so. Then paste the prompt into CuongMini and look at the answer yourself. How such a call is built is explained in ${cs('llm-apps', 'llm-1-1-cau-truc-message', 'the structure of a message')}.`, `Với <code>FDE_MO_HINH=that</code> cùng địa chỉ và khoá của một nhà cung cấp, vẫn chương trình đó gọi mô hình thật. Đường này bọn mình mới thử với một máy đóng thế, nên hãy thử một câu trước đã. Ở chế độ tập mà bạn đổi lời hỏi thì không có câu ghi sẵn, và chương trình sẽ nói vậy. Khi đó, dán lời hỏi vào CuongMini rồi tự xem câu trả lời. Một lời gọi được ghép thế nào thì xem bài ${cs('llm-apps', 'llm-1-1-cau-truc-message', 'cấu trúc message')}.`)}</p>

<h3>${t('Rules first, then the model, then a person', 'Luật trước, rồi mô hình, rồi con người')}</h3>
<p>${t('You need <code>tu_khoa.py</code>, version 2, from lesson 2.2. Save the following as <code>phan_loai.py</code>:', 'Cần có <code>tu_khoa.py</code> bản 2 của bài 2.2. Lưu đoạn sau thành <code>phan_loai.py</code>:')}</p>
${py(CODE['phan_loai.py'])}
${bash('python3 phan_loai.py')}
${ra(OUT['phan_loai.py'])}
${en ? '<p class="ghi-chu">đúng = right. Last lines: rules {{m_luat}} of {{m_luat}}, model {{m_mh}} of {{m_mh}}, both together 50 of 50. The last column is the reason the model gives.</p>' : ''}
<p>${t('Look at <code>doc_nhan</code>. It does not trust the answer. Is it JSON? Is the label in the table? If not, the ticket gets <code>KHONG_RO</code>, "unclear", and goes to a person. The model may say <code>KHONG_RO</code> itself, too. Give a model a decent way to say "I do not know", or it will invent something to please you.', 'Nhìn hàm <code>doc_nhan</code>. Nó không tin câu trả lời. Có phải JSON không? Nhãn có trong bảng không? Không thì phiếu mang nhãn <code>KHONG_RO</code> và chuyển cho người. Chính mô hình cũng được phép ghi <code>KHONG_RO</code>. Hãy cho mô hình một cách tử tế để nói "tôi không biết", không thì nó sẽ bịa cho vừa lòng bạn.')}</p>

<h3>${t('50 of 50. Why you should not celebrate', '50 trên 50. Vì sao chưa nên ăn mừng')}</h3>
<p>${t('Who wrote the examples in the table? You and Hanh, after you had read exactly these ten difficult messages. That is a student who saw the exam questions the evening before. The result proves that the table is clear. It does not prove that the model will do well tomorrow.', 'Ai viết các ví dụ trong bảng? Bạn và chị Hạnh, sau khi đã đọc đúng mười lời nhắn khó này. Như học sinh được xem đề từ tối hôm trước. Kết quả này chứng tỏ cái bảng rõ ràng. Nó không chứng tỏ ngày mai mô hình sẽ làm tốt.')}</p>
<p>${t('Two messages from a day that nobody looked at while writing the table:', 'Hai lời nhắn của một ngày mà lúc viết bảng chưa ai xem tới:')}</p>
${bang([t('Message', 'Lời nhắn'), t('The model said', 'Mô hình ghi'), t('Your verdict?', 'Bạn thấy sao?')], [
    [t('"bao gio ting ting vay em {{don_ting}}" (when does it go <em>ting ting</em>, dear?)', '"bao gio ting ting vay em {{don_ting}}"'), '<code>DON_O_DAU</code>', t('Wrong. "Ting ting" is the sound of money arriving on the phone: COD', 'Sai. "Ting ting" là tiếng tiền về điện thoại: COD')],
    [t('"{{don_dian}} khach don nha roi, qua Di An giup nha" (the customer has moved, please go to Di An)', '"{{don_dian}} khach don nha roi, qua Di An giup nha"'), '<code>KHONG_RO</code>', t('A pity, it is a change of address. But it was honest, and a person will see it', 'Tiếc, đây là đổi địa chỉ. Nhưng nó thành thật, và sẽ có người xem')],
  ])}
<p>${t('The second mistake costs a few seconds. The first one sends the shop an answer about a parcel although it asked for its money. In Lab 5 you will run this whole day, and in Chapter 7 you measure properly, with tickets that nobody has seen. Until then your sentence to Dung is: "It looks promising on the examples. We do not know yet."', 'Lỗi thứ hai tốn vài giây. Lỗi thứ nhất trả lời cho shop về đơn hàng, trong khi họ hỏi tiền. Ở Lab 5 bạn sẽ chạy trọn ngày này, còn ở Chương 7 bạn đo cho đàng hoàng, trên những phiếu chưa ai xem. Từ giờ tới đó, câu nói với anh Dũng là: "Trên ví dụ thì có vẻ tốt. Tụi em chưa biết chắc."')}</p>
${bay(t('Trap — the eighth label.', 'Bẫy — nhãn thứ tám.'), t(
    'After a week somebody wants a label for "angry", one for "VIP" and one for "Facebook". Each new label makes the borders blurry for everybody, people and model. Ask one question: which work would be done differently because of it? "Angry" may be sent to Hanh, so it could be a separate yes/no field. "Facebook" changes nothing. Leave it out.',
    'Một tuần sau, có người muốn thêm nhãn "đang giận", nhãn "khách lớn", nhãn "Facebook". Thêm nhãn nào là ranh giới mờ thêm với tất cả, cả người lẫn mô hình. Hỏi một câu thôi: có nhãn đó thì việc gì sẽ được làm khác đi? "Đang giận" thì có thể chuyển chị Hạnh, vậy nó nên là một ô có/không riêng. "Facebook" thì chẳng đổi gì. Bỏ.'))}
${cl('info', `<p>${t(`<strong>Foundations:</strong> ${cs('llm-apps', 'llm-4-2-json-schema', 'JSON schemas')} and ${cs('llm-apps', 'llm-4-3-xu-ly-loi-format', 'wrong formats')} show how providers can force the form of an answer. Even then you check the content yourself: a schema guarantees a valid label, not the right one.`, `<strong>Phần nền:</strong> bài ${cs('llm-apps', 'llm-4-2-json-schema', 'JSON schema')} và ${cs('llm-apps', 'llm-4-3-xu-ly-loi-format', 'xử lý lỗi định dạng')} chỉ cách buộc nhà cung cấp trả đúng dạng. Dù vậy bạn vẫn phải tự kiểm nội dung: lược đồ bảo đảm nhãn hợp lệ, không bảo đảm nhãn đúng.`)}</p>`)}
${cauAnh([
    ['Let us each label these ten alone first, and then compare.', 'Mỗi người tự gán mười câu này trước, rồi mình so nhé.', 'Starting the half hour with the team', 'Mở đầu nửa tiếng với cả nhóm'],
    ['What would you do differently if this label existed?', 'Có nhãn này thì mình làm khác đi chỗ nào ạ?', 'Somebody asks for one more label', 'Khi có người đòi thêm nhãn'],
    ['It did well on examples it had seen. That is not a measurement.', 'Nó làm tốt trên ví dụ đã thấy. Đó chưa phải là đo.', 'Somebody wants to announce 100%', 'Khi có người muốn khoe 100%'],
  ], en)}
${tap(en, t('teach it "ting ting"', 'dạy nó chữ "ting ting"'), 20, `<p>${t('Change one line of <code>nhan-7.csv</code> so that the money message gets the right label. Then ask CuongMini with the complete new prompt (print <code>HE_THONG</code>) and this message. Before you change it, write down which other messages might now go wrong.', 'Sửa một dòng trong <code>nhan-7.csv</code> để lời nhắn hỏi tiền ra đúng nhãn. Rồi hỏi CuongMini bằng nguyên lời hỏi mới (in <code>HE_THONG</code> ra) cùng lời nhắn này. Trước khi sửa, ghi lại xem những lời nhắn nào khác có thể vì vậy mà sai.')}</p>`,
    t('you can name one message that your change could break.', 'bạn nêu được một lời nhắn mà chỗ sửa của bạn có thể làm hỏng.'),
    `<p>${t('In the line COD add: "also when they ask when the money arrives (ting ting)". Possible victim: "when does my parcel arrive, I must transfer money to the buyer today". Every repair needs the old examples again, which is why Chapter 7 keeps them in a set that runs automatically.', 'Ở dòng COD, thêm: "kể cả hỏi bao giờ tiền về (ting ting)". Câu có thể bị hỏng theo: "bao giờ hàng tới, hôm nay mình phải chuyển tiền cho khách". Lần sửa nào cũng cần chạy lại các ví dụ cũ, nên Chương 7 cất chúng thành một bộ chạy tự động.')}</p>`)}
${thuatNgu([
    [t('Label', 'Label (nhãn)'), t('One of a fixed list of names for a kind of ticket', 'Một tên trong danh sách cố định, chỉ loại phiếu')],
    ['Prompt', t('The text that tells the model its task', 'Đoạn chữ nói cho mô hình biết phải làm gì')],
    [t('Leakage', 'Leakage (lộ đề)'), t('The test examples were already used while building', 'Ví dụ dùng để kiểm đã được dùng lúc xây')],
  ], en)}
${tomTat([
    t('The table of labels is a contract, and it is the prompt.', 'Bảng nhãn là hợp đồng, và cũng là lời hỏi.'),
    t('Rules, then model, then a person. "Unclear" is a good answer.', 'Luật, rồi mô hình, rồi con người. "Không rõ" là một câu trả lời tốt.'),
    t('A result on examples you have seen is not a measurement.', 'Kết quả trên ví dụ đã thấy thì chưa phải là đo.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-5-3-goi-cong-cu', t('5.3 one tool, one order', '5.3 một công cụ, một đơn hàng'))}.</p>`,
});
