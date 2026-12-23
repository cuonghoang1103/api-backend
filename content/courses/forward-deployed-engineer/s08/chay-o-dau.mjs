/** 8.1 — Bốn chỗ để chạy, mỗi chỗ cấm điều gì; hỏi cái máy bằng một chương trình, hỏi con người những điều máy không biết. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-8-1-chay-o-dau', chuong: 8, so: '8.1',
  en: 'Where will it run?', vi: 'Nó sẽ chạy ở đâu?',
  moTa: 'Four places, what each one forbids, a small program that asks the machine, and the questions that only Khoa can answer.|||Bốn chỗ, mỗi chỗ cấm điều gì, một chương trình nhỏ hỏi cái máy, và những câu chỉ anh Khoa trả lời được.',
  L: (t, en) => `
<p class="lead">${t(
    'It is Thursday, 7 January, one day before the acceptance of lesson 7.5. Everything works on your laptop. On Monday it has to work at Co Trang, when your laptop is closed. So: on which machine, exactly?',
    'Hôm nay là thứ Năm, 7/1, một ngày trước buổi nghiệm thu ở bài 7.5. Trên máy bạn thì mọi thứ đều chạy. Thứ Hai nó phải chạy ở Cò Trắng, lúc máy bạn đang gập. Vậy chính xác là trên máy nào?')}</p>
${cl('info', `<p>${t(`This chapter does not teach deployment from zero. Artifacts, swapping versions, HTTPS and backups of a server are in ${cs('deploy-vps', 'deploy-0-1-bon-buoc', 'Deploying to a VPS')}, containers in ${cs('docker', 'dk-0-1-van-de', 'Docker')}. Here you learn what is different when the machine, the rules and the button belong to somebody else.`, `Chương này không dạy triển khai từ đầu. Tạo tác, tráo bản, HTTPS, sao lưu một máy chủ thì có ở khoá ${cs('deploy-vps', 'deploy-0-1-bon-buoc', 'Deploy lên VPS')}, container thì ở khoá ${cs('docker', 'dk-0-1-van-de', 'Docker')}. Ở đây bạn học phần khác đi khi cái máy, luật lệ và cái nút bấm đều là của người khác.`)}</p>`)}

<h3>${t('One plant, four places', 'Một chậu cây, bốn chỗ để')}</h3>
<p>${t('You give somebody a plant. On your balcony you water it yourself, but they have to visit it. In their garden there is light, and a gardener with his own opinions. In their office somebody must remember the water in the holidays. Under the stairs it is free, dark, and in March somebody throws it away while cleaning. The plant is the same. What you have to agree on is different each time.', 'Bạn tặng ai đó một chậu cây. Để ở ban công nhà bạn thì bạn tự tưới, nhưng họ phải tới thăm. Để trong vườn nhà họ thì có nắng, và có ông làm vườn với ý kiến riêng. Để ở văn phòng họ thì phải có người nhớ tưới dịp lễ. Để dưới gầm cầu thang thì khỏi tốn gì, tối om, và tháng ba có người dọn dẹp quăng nó đi. Cây thì vẫn vậy. Điều phải thống nhất thì mỗi chỗ một khác.')}</p>
${bang([t('Place', 'Chỗ chạy'), t('Good', 'Được gì'), t('What it forbids or costs', 'Cấm gì, tốn gì'), t('Who is called at night', 'Ban đêm gọi ai')], [
    [t('Your cloud', 'Đám mây của bạn'), t('You can repair at any time', 'Lúc nào cũng tự sửa được'), t('Their customers’ messages leave the company. You own the bill, the risk and the pager', 'Lời nhắn của khách họ đi ra khỏi công ty. Hoá đơn, rủi ro và cái điện thoại reo đêm là của bạn'), t('you, also after the contract', 'bạn, kể cả khi hết hợp đồng')],
    [t('Their cloud', 'Đám mây của họ'), t('Their account, their rules, easy to hand over', 'Tài khoản của họ, luật của họ, dễ bàn giao'), t('Somebody there has to know the cloud. Rights are given by request, and take days', 'Bên họ phải có người biết dùng. Quyền phải xin, và chờ mấy ngày'), t('their cloud team, if there is one', 'nhóm đám mây của họ, nếu có')],
    [t('<strong>Their server in the office</strong>', '<strong>Máy chủ ở văn phòng họ</strong>'), t('Next to the database, nothing leaves the house', 'Nằm cạnh CSDL, không gì đi ra ngoài'), t('No new software, perhaps no internet, nobody at night', 'Không cài thêm gì, có khi không có internet, đêm không có ai'), t('the IT person, Khoa', 'anh Khoa')],
    [t('A computer under a desk', 'Cái máy dưới gầm bàn'), t('Works today', 'Hôm nay là chạy được'), t('Somebody unplugs it to charge a phone', 'Có người rút điện để sạc điện thoại'), t('nobody', 'không ai')],
  ])}
<p>${t('Co Trang decided for the third. The tickets contain names and phone numbers, the database stands there already, and Khoa can see the machine from his chair. The price: his rules. No new software, no Docker, and no internet except the addresses that you ask for, as in lesson 4.3.', 'Cò Trắng chọn chỗ thứ ba. Phiếu có tên và số điện thoại, CSDL vốn nằm sẵn ở đó, và anh Khoa ngồi ghế là nhìn thấy cái máy. Đổi lại là luật của anh: không cài thêm gì, không Docker, không internet, trừ đúng những địa chỉ bạn xin, như ở bài 4.3.')}</p>

<h3>${t('Ask the machine', 'Hỏi cái máy')}</h3>
<p>${t('"Which Python do you have?" Khoa does not know, and he should not have to. Send him a program that he can read in two minutes. It only reads and prints. Save as <code>hoi_may.py</code>:', '"Máy anh có Python mấy?" Anh Khoa không biết, và anh không cần phải biết. Hãy gửi một chương trình mà anh đọc hai phút là hiểu. Nó chỉ xem và in ra. Lưu thành <code>hoi_may.py</code>:')}</p>
${py(CODE['hoi_may.py'])}
${bash('python3 hoi_may.py')}
<p>${t('Your output will look different, that is the point. This one comes from a real Linux machine, inside a corner of it that has no network:', 'Máy bạn sẽ in ra khác, và đó chính là mục đích. Kết quả dưới đây lấy từ một máy Linux thật, trong một góc riêng không có mạng:')}</p>
${ra(OUT['8_may_linux'])}
${en ? '<p class="ghi-chu">In order: operating system · Python · SQLite · free disk · can write here · runs as administrator (yes: use a normal account) · port 8098 free · reaches the model’s address (no) · proxy · time on this machine, with distance to UTC · Docker.</p>' : ''}
${bang([t('Line', 'Dòng'), t('What you do with it', 'Bạn làm gì với nó')], [
    [t('Python 3.14, or 3.9, or none', 'Python 3.14, hay 3.9, hay không có'), t('Test on that version, not on yours', 'Thử trên đúng bản đó, đừng thử trên bản của bạn')],
    [t('runs as administrator', 'quyền quản trị'), t('Ask for a normal account. A page that handles strangers’ text must not own the machine', 'Xin một tài khoản thường. Trang mà chữ của người lạ đi qua thì không được làm chủ cả máy')],
    [t('model address: no', 'không ra được địa chỉ mô hình'), t('Send the firewall request today, not on Monday', 'Gửi lời xin mở tường lửa ngay hôm nay, đừng đợi thứ Hai')],
    [t('time on this machine', 'giờ trên máy'), t('"Looks right." Look at this line once more. We will come back to it', '"Nhìn cũng đúng." Hãy nhìn dòng này thêm lần nữa. Rồi mình sẽ quay lại với nó')],
  ])}

<h3>${t('Ask Khoa', 'Hỏi anh Khoa')}</h3>
<p>${t('The machine does not know its own habits. These eight questions take twenty minutes. Write down the answers in his words.', 'Cái máy không biết thói quen của chính nó. Tám câu này mất hai mươi phút. Ghi câu trả lời đúng theo lời anh.')}</p>
${chu(t(`Where it will live                                   with Khoa, 7 January

1. When does this server restart, and who decides?     Sunday nights, updates. By itself.
2. What happens in a power cut?                        UPS for 20 minutes, then dark.
3. Does it start again by itself? What about mine?     Itself yes. Mine: must be added.
4. When may I never touch it?                          7:00 to 8:00, delivery lists.
5. What is backed up, where to, and who last           "Every night." Restored: never.
   restored something?
6. Who else can log in here?                           Khoa, and the software company.
7. When you are ill, who does this?                    ... Nobody. Good question.
8. How do I give you a new version?                    USB stick or email. Khoa installs.`, `Nó sẽ sống ở đâu                                    cùng anh Khoa, 7/1

1. Máy này khi nào khởi động lại, ai quyết?          Đêm Chủ nhật, cập nhật. Tự nó.
2. Mất điện thì sao?                                 Có bộ lưu điện 20 phút, rồi tắt.
3. Có tự bật lại không? Còn trang của em?            Máy thì có. Trang thì phải khai thêm.
4. Lúc nào em tuyệt đối không được đụng vào?         7:00 tới 8:00, in danh sách giao.
5. Cái gì được sao lưu, cất ở đâu, lần gần nhất       "Đêm nào cũng có." Khôi phục: chưa
   khôi phục thử là khi nào?                         lần nào.
6. Còn ai vào được máy này?                          Anh Khoa, và hãng phần mềm.
7. Anh ốm thì ai làm?                                ... Không ai. Câu này hay.
8. Có bản mới thì em đưa cho anh bằng cách nào?       USB hoặc email. Anh Khoa cài.`))}
<p>${t('Two answers are worth gold. Number 1: whatever you build must survive a Sunday night without you. Number 5: nobody knows whether the backup works. That is not your job, and you say it in your next report anyway, politely, because your tool lives on the same disk.', 'Có hai câu trả lời quý như vàng. Câu 1: thứ bạn dựng phải tự sống qua đêm Chủ nhật mà không có bạn. Câu 5: chưa ai biết bản sao lưu có dùng được không. Đó không phải việc của bạn, nhưng bạn vẫn nói ra trong báo cáo tới, thật nhẹ nhàng, vì công cụ của bạn nằm trên cùng cái đĩa đó.')}</p>
${bay(t('Trap — "just for the pilot, on my server".', 'Bẫy — "chạy thử thôi mà, để tạm trên máy em".'), t(
    'Nothing lives longer than a temporary solution. In June your private server still runs a delivery company, nobody has signed anything about the data on it, and you are the night shift. If the right place is not ready, move the date, not the data.',
    'Không gì sống lâu bằng giải pháp tạm. Tới tháng sáu, máy riêng của bạn vẫn đang gánh một công ty giao hàng, chưa ai ký giấy gì về dữ liệu nằm trên đó, và bạn là ca trực đêm. Chỗ đúng mà chưa sẵn sàng thì dời ngày, đừng dời dữ liệu.'))}
${cl('info', `<p>${t(`Choosing between a hosted platform, one server and Kubernetes for your own product: ${cs('deploy-vps', 'deploy-14-3-paas-vps-kubernetes', 'lesson 14.3 of the VPS course')}.`, `Chọn giữa nền tảng có sẵn, một máy chủ và Kubernetes cho sản phẩm của chính bạn: ${cs('deploy-vps', 'deploy-14-3-paas-vps-kubernetes', 'bài 14.3 của khoá VPS')}.`)}</p>`)}
${cauAnh([
    ['When may I never touch this machine?', 'Lúc nào thì em tuyệt đối không được đụng vào máy này?', 'First question about any customer server', 'Câu hỏi đầu tiên về bất kỳ máy chủ nào của khách'],
    ['It only reads and prints. Please look through it first.', 'Nó chỉ xem rồi in ra. Anh đọc qua trước giúp em.', 'You ask somebody to run your script', 'Khi nhờ người khác chạy script của mình'],
    ['When you are ill, who does this?', 'Anh ốm thì ai làm việc này?', 'A team of one', 'Khi cả đội chỉ có một người'],
  ], en)}
${tap(en, t('a place for the clinic', 'chỗ chạy cho phòng khám'), 20, `<p>${t('The clinic has two computers at the reception, one of them always on, no server, an internet line that fails about once a month, and a nephew who "knows computers". Choose one of the four places for the reminder tool. Name two things it forbids and the person who is called at night.', 'Phòng khám có hai máy tính ở quầy, một máy lúc nào cũng bật, không có máy chủ, mạng chừng mỗi tháng rớt một lần, và một người cháu "rành máy tính". Chọn một trong bốn chỗ cho công cụ nhắc lịch. Nêu hai điều chỗ đó cấm, và tên người bị gọi lúc nửa đêm.')}</p>`,
    t('the person you named has said yes.', 'người bạn nêu tên đã gật đầu.'),
    `<p>${t('Their cloud: a small account in the name of the clinic, paid with the clinic’s card. Reminders go out even when the line at the reception is dead. Forbidden: patient names in the free trial of a tool nobody has checked, and access through your private account. At night: nobody, and that is acceptable if a missed reminder only means a phone call in the morning. Write that sentence down and let the owner sign it.', 'Đám mây của họ: một tài khoản nhỏ đứng tên phòng khám, trả bằng thẻ của phòng khám. Tin nhắc vẫn đi dù mạng ở quầy đang rớt. Điều cấm: tên bệnh nhân nằm trong bản dùng thử của một công cụ chưa ai kiểm, và vào bằng tài khoản riêng của bạn. Ban đêm: không gọi ai, và chấp nhận được, nếu sót một tin nhắc chỉ có nghĩa là sáng ra gọi một cuộc điện thoại. Viết câu đó ra và nhờ chủ phòng khám ký.')}</p>`)}
${thuatNgu([
    ['On-premises', t('On the customer’s own machine, in their building', 'Chạy trên máy của khách, trong nhà của khách')],
    [t('Maintenance window', 'Maintenance window (giờ được đụng vào)'), t('The hours in which changes are allowed', 'Khung giờ cho phép thay đổi')],
    ['UPS', t('A battery that keeps a server alive for some minutes', 'Bộ lưu điện, giữ máy chủ sống thêm mấy phút')],
  ], en)}
${tomTat([
    t('The place decides who is called at night.', 'Chỗ chạy quyết định ban đêm ai bị gọi.'),
    t('Let a program ask the machine, and ask the person yourself.', 'Để chương trình hỏi cái máy, còn con người thì bạn tự hỏi.'),
    t('Nothing lives longer than a temporary solution.', 'Không gì sống lâu bằng giải pháp tạm.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-8-2-cai-khong-mang', t('8.2 installing without internet', '8.2 cài ở nơi không có internet'))}.</p>`,
});
