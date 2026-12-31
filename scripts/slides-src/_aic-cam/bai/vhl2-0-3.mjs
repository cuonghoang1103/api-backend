import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 0.3 — Đường nền vận hành LabFlow. Số lấy từ: mục 1–5, phép thử đo chung, Mốc dự án 0 và thực hành trong goc/vhl-0-3.vi.txt.
export const meta = {
  so: '0.3', slug: '00-03-lab', web: 'vhl-0-3-lab',
  ten: 'Đường nền vận hành LabFlow', en: 'LabFlow operations baseline', icon: '🛠️', moc: 'Vận hành', sau: '1.1 · 99,9%, 99,99% hay 99,999%: số phút, số tiền và mỗi số 9 đòi hỏi gì', chuong: CH[0],
  bar: [['building', 'Baseline'], ['layers', 'Readiness'], ['timer', 'Peak test'], ['gauge', 'Bookings'], ['activity', 'Shutdown'], ['shield-check', 'Privacy'], ['users', 'Milestone'], ['flag', 'Your turn']],
  hoi: ['Số đo nào đủ để so hai bản?', 'Hai lượt chạy cùng điều kiện, có ghi cách tạo tải và số mẫu.', 'Đối chiếu cả độ trễ, số đơn, lượt rơi và dấu vết dữ liệu riêng tư.'], lienKet: []
};

const chu = (x,y,t,mau,c=54) => T(x,y,t,{c,m:mau,giua:true});
const nhan = (t,mau=m.nau) => chu(960,875,t,mau,54);
const duong = (D,t,mau=m.luc) => tramB(D,{y:470,r:115,c:50}) + md('a',nhan(t,mau));
const soSanh = (D,t) => bieudo(D,{y:250,cao:528,x:630,w:860,c:50}) + md('a',nhan(t));
const tong = (D,t) => nv('coder/mung',1525,945,455)+noi(1235,225,575,t,{c:46,duoi:1525})+
  D.map(([ic,h,p,mau],i)=>b(i+1,bt(ic,195,310+i*175,115,mau)+
    T(300,310+i*175,h+' · '+p,{a:'start',m:mau,c:50,giua:true,w:900,d:2}))).join('');

them('on', 'Bảy ngày trước giờ mở cửa', [
  '“Chạy được rồi, cho cả trường dùng nhé?” Bạn cùng nhóm vừa đặt thử một phòng lúc tám giờ sáng rồi quay sang hỏi mình.',
  'Khoan đã, mình còn bảy ngày trước lúc mở đăng ký và mới chỉ thấy một người đặt được phòng.',
  'Bạn sẽ tự kiểm năm chỗ dễ hỏng, ghi số đo trước và sau khi sửa.',
  'Rồi mình dùng chúng để làm hồ sơ đầu tiên cho dự án.'
], bia('LabFlow\nBaseline drill','Seven days until registration',bt('gauge',1440,345,230,m.cam)+nv('builder/chi',1440,945,430)));

them('nuoc', 'Đo lúc có người dùng', [
  'Bạn thử nghĩ đến tổ kỹ thuật chung cư vừa lắp xong đường nước.',
  '{1}Mở một vòi ở tầng trệt thấy nước chảy thì mừng thật, nhưng {2}đến giờ cả nhà cùng dùng, tầng trên có khi chỉ nghe tiếng gió.',
  'Muốn biết sửa đường ống có ích không, họ phải {3}đo áp lực lúc đông rồi thử lại với {a}cùng số vòi đang mở.'
], 'Test the system under the same demand',
  duong([['droplet','One tap',m.lam],['building','Peak demand',m.cam],['gauge','Measure again',m.luc]],'Keep the test conditions the same'), 1);

them('nen', 'Giữ bản chưa sửa', [
  'Với LabFlow, bạn chạy nguyên bản khởi đầu trong phòng thử riêng, rồi {1}giữ nguyên kết quả cả năm phép kiểm.',
  'Ghi kèm hệ điều hành, bộ xử lý và phiên bản Node để lần sau còn biết mình đã đo ở đâu.',
  'Bộ số đo ấy gọi là {a}đường nền vận hành, nên {2}hãy làm trên bản sao và giữ bản gốc để đối chiếu.',
  'Mình từng sửa xong mới nhớ ra cần chụp số trước khi sửa.'
], 'Save the baseline before editing',
  chu(460,260,'Original',m.lam,58)+bt('file-text',460,455,220,m.lam)+
  b(1,chu(460,690,'Five test results',m.lam,50)+md('a',nhan('Record OS, CPU and Node version'))) +
  b(2,chu(1460,260,'Working copy',m.luc,58)+bt('file-text',1460,455,220,m.luc)+
    mt(645,455,1260,455,'Copy before editing',m.cam,{dy:-72,c:48})+chu(1460,690,'Same five results',m.luc,50)), 1);

them('doan1', 'Đèn xanh có đủ không', [
  'Giả sử đèn ở phòng kỹ thuật vẫn xanh, nhưng bạn chưa mở vòi nào để thử.',
  'Máy của bạn cũng báo sẵn sàng, vậy bạn tin ngay, kiểm xem máy còn chạy hay thử xem nó có phục vụ được không?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn thử khả năng phục vụ, vì máy vẫn chạy được ngay cả khi đường ghi đơn đã hỏng.',
  'Vậy mình thử đặt một phòng rồi xem đơn đã vào sổ chưa.'
], 'Does a green light prove readiness?',
  cau3(hoiH('circle-check'),460,['Trust the green light','Check that the process is alive','Test whether it can serve users'],2,'buddy/nghi'), 2);

them('san', 'Cổng thứ nhất', [
  'Ở cổng đầu tiên, bạn cần biết máy nào còn nhận được khách mới.',
  'Mình thử {1}lúc máy bình thường, rồi {2}lần lượt giả lập mất đường ghi, mất đường đọc, mất Redis và lúc máy chuẩn bị tắt.',
  'Mỗi lần như vậy, mình {3}ghi lại trạng thái sẵn sàng và {a}phần nào đang gặp lỗi.',
  'Nếu cả nhóm máy cùng dùng Redis, chuyện gì xảy ra khi Redis hỏng và máy nào cũng báo chưa sẵn sàng?'
], 'Check readiness under different failures',
  chu(335,270,'Scenario',m.xam,54)+chu(940,270,'Ready?',m.xam,54)+chu(1490,270,'Fault reported?',m.xam,54)+
  ['Normal','Write failure','Read failure','Redis failure','Shutdown'].map((label,i)=>{
    const y=375+i*120;
    return b(i?2:1,chu(335,y,label,i?m.cam:m.luc,50)+
      b(3,chu(940,y,'?',m.lam,62)+chu(1490,y,'?',m.nau,62)));
  }).join('')+b(3,md('a',chu(960,935,'Record each response',m.luc,46))), 2);

them('phan', 'Nhìn từng đường', [
  'Nếu mất một nhánh nước, bạn còn phải xem căn hộ nào vẫn mở vòi được.',
  'Với LabFlow, bạn thử tắt hẳn Redis trên máy tập, rồi thử riêng {1}lượt xem phòng và {2}lượt đặt phòng.',
  '{3}Ghi lại {a}kết quả của từng việc bên cạnh trạng thái chung, rồi đối chiếu với yêu cầu của đề.',
  'Nhìn mỗi đèn xanh, bạn đâu biết việc nào còn làm được.'
], 'Test room lookups and bookings separately',
  (()=>{const S=sodo();
    const cache=S.nut('c',320,565,'Redis offline',{loai:'cache',m:m.do,w:400,h:230,c:50});
    const read=S.nut('r',1270,330,'Room lookup',{loai:'web',m:m.lam,w:420,h:200,c:50});
    const write=S.nut('w',1270,755,'Booking',{loai:'app',m:m.cam,w:420,h:200,c:50});
    return cache+b(1,read+S.day('c','r',{m:m.lam,tu:'phai',den:'trai',o1:-60}))+
      b(2,write+S.day('c','w',{m:m.cam,tu:'phai',den:'trai',o1:60}))+
      b(3,chu(1690,330,'Reply?',m.lam,48)+chu(1690,755,'Reply?',m.cam,48)+md('a',chu(960,540,'Compare with readiness',m.luc,46)));
  })(), 2);

them('tai', 'Cổng thứ hai', [
  'Sang cổng thứ hai, bạn cần thử lúc nhiều người cùng mở vòi.',
  'Trong lab, mình {1}gửi ba trăm lượt xem phòng theo nhịp cố định, đồng thời {2}cho mười lượt báo cáo nặng chen vào.',
  'Mình cứ gửi tiếp dù lượt trước chưa xong, vì sinh viên ở các lớp đâu có hẹn nhau bấm lần lượt.',
  'Sau đó mình {3}ghi riêng thời gian xem phòng và {a}số báo cáo bị từ chối sớm.'
], 'Measure room lookups while reports compete',
  tt([['Students','users',m.lam],['Server','server',m.nau],['Lecturers','user',TIM]],[[1,2,'300 lookups',1],[3,2,'10 reports',2],[2,1,'Measure waits',3,{tra:true}],[2,3,'Count refusals',3,{tra:true,mk:'a'}]],{c:52}), 3);

them('doan2', 'Đồng hồ đứng theo máy', [
  'Bạn đặt bộ phát yêu cầu chung luồng với máy chủ, rồi báo cáo nặng làm cả luồng khựng lại.',
  'Bạn chỉ bấm giờ khi thực sự gửi đi.', 'Khoảng chờ từ giờ hẹn đến lúc gửi được tính hai lần, một lần hay bị bỏ sót?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Khoảng ấy bị bỏ sót. Máy phát cũng đứng im, đến khi gửi được thì đồng hồ mới chạy.',
  'Giống như tháo đồng hồ nước ra rồi kết luận nhà mình tiết kiệm nước.'
], 'How often do we count the delay before sending?',
  cau3(hoiH('timer'),460,['Twice','Once','Not at all'],2,'researcher/ngac'), 3);

them('bay', 'Đếm những lượt chậm', [
  'Trong một lần thử riêng, {1}đo chung luồng thì không lượt nào quá ba mươi phần nghìn giây.',
  'Đổi sang {2}luồng phát độc lập, máy thử đếm được {a}chín mươi mốt lượt quá ngưỡng trong ba trăm lượt.',
  'Vậy trước khi tin con số của mình, bạn hãy xem lại đồng hồ bắt đầu chạy lúc nào.',
  'Số đo ở đây chỉ minh hoạ cái bẫy, bạn vẫn cần tự chạy bản của mình.'
], 'An independent sender revealed missed waits',
  soSanh([['Shared thread',0,'0',m.lam],['Separate thread',91,'91',m.do]],'Out of 300 lookups, how many exceeded 30 ms?'), 3);

them('nguong', 'Đọc đúng ngưỡng', [
  'Với ba trăm lượt xem phòng, {1}bạn xếp thời gian từ nhanh đến chậm, rồi {2}lấy chín mươi chín phần trăm của ba trăm.',
  'Kết quả là {3}vị trí thứ hai trăm chín mươi bảy, tức chỗ bạn đọc chỉ số p chín mươi chín.',
  'Đề yêu cầu giá trị ở đó {a}dưới ba mươi phần nghìn giây, nên bạn nhớ xem cả số mẫu trước khi kết luận.'
], 'Find the 99th percentile among 300 lookups',
  chu(960,270,'Sort by response time',m.lam,60)+b(1,truc(185,570,1510,[[0,'Fastest'],[0.98,'Slowest']],{c:46}))+b(2,chu(960,415,'300 × 0.99',m.cam,76))+b(3,chu(960,704,'Rank 297',m.luc,70)+md('a',nhan('Target: p99 below 30 ms',m.do))), 3);

them('tranh', 'Cổng thứ ba', [
  'Giờ đến cổng thứ ba, nơi bạn cần thử xem máy có giữ đúng số chỗ thật không.',
  '{1}Ba mươi sinh viên cùng tranh năm chỗ, trong đó {2}năm bạn bấm thêm một lần nữa.',
  'Vậy bạn có {3}ba mươi lăm lượt gửi, nhưng chỉ có {a}ba mươi người.',
  'Nếu thấy nhiều đơn hơn số người thì bạn đã có lý do để mở sổ kiểm tra rồi.'
], 'Count people separately from attempts',
  chu(960,255,'Five available seats',m.nau,56)+
  b(1,luoi(150,320,660,[[30,m.lam]],{n:30,cot:6})+md('a',chu(480,920,'30 students',m.lam,54)))+
  b(2,luoi(1080,495,680,[[5,m.cam]],{n:5,cot:5})+chu(1420,375,'5 repeat clicks',m.cam,54))+
  b(3,chu(1420,760,'30 + 5 = 35 attempts',m.do,54)), 4);

them('dem', 'Đếm cả hai phía', [
  'Mình {1}đếm số lượt được xác nhận, rồi {2}mở kho dữ liệu xem còn bao nhiêu chỗ và có bao nhiêu đơn.',
  'Có khi bạn còn {3}thấy tên một sinh viên xuất hiện hai lần trong cùng phòng.',
  'Để tìm chỗ sai, bạn thử dừng lại giữa lúc kiểm chỗ và lúc ghi, xem {a}người khác có thể chen vào không.',
  'Đối chiếu với năm chỗ thật, bạn sẽ thấy có lượt nào được nhận quá số chỗ hay không.'
], 'Compare confirmations with stored bookings',
  bt('monitor',465,360,210,m.lam)+bt('database',1450,360,210,m.cam)+
  b(1,chu(465,555,'Count confirmations',m.lam,54))+
  b(2,chu(1450,555,'Count bookings',m.cam,54)+chu(1450,665,'Seats left?',m.cam,48)+
    mt(770,555,1140,555,'Compare',m.luc,{dy:-85,c:46}))+
  b(3,chu(1450,755,'Duplicate students?',m.do,48)+md('a',nhan('Can another request slip in before the write?'))), 4);

them('loi', 'Thử một lần ghi hỏng', [
  'Nếu số chỗ đã đúng, bạn vẫn còn một câu hỏi hay để thử thêm.',
  'Giả sử máy đã giữ chỗ, nhưng {1}lần thêm đơn đặt phòng thứ ba lại thất bại.',
  'Bạn thử cho lỗi ấy xảy ra trên máy tập rồi {2}xem {a}chỗ đó có trở lại cho người khác đặt không.',
  'Nhớ kiểm cả tên người vừa gặp lỗi, kẻo bạn ấy bị báo đã đặt dù chưa có đơn.'
], 'What if the third booking insert fails?',
  (()=>{const S=sodo();
    const seat=S.nut('s',350,475,'Seat on hold',{ic:'armchair',w:410,h:260,c:54,m:m.cam});
    return seat+
  b(1,bt('file-x',1550,475,260,m.do)+chu(1550,700,'No booking',m.do,54)+
    mt(545,475,1365,475,'Third insert fails',m.do,{net:'18 15',dy:-125,c:50})+tron('x',960,475,70,m.do))+
  b(2,bt('user',960,690,130,m.lam)+md('a',nhan('Can another student book the seat?',m.lam)));
  })(), 4);

them('tat', 'Cổng thứ tư', [
  'Cổng thứ tư giống lúc tổ kỹ thuật chuẩn bị khoá nước để sửa đường ống.',
  '{1}Bạn cho sáu lượt xử lý chậm chạy cùng lúc rồi {2}bắt đầu tắt máy khi cả sáu còn đang làm dở.',
  'Hãy kiểm {3}máy có ngừng nhận việc mới không, rồi đếm những lượt {a}hoàn thành và những lượt rơi giữa chừng.',
  'Nếu bạn tắt lúc chẳng có ai dùng thì phép thử này dễ quá, vì đếm lượt rơi kiểu ấy ai cũng được số không.'
], 'Start shutdown with six requests still active',
  bt('server',1470,500,300,m.lam)+b(1,lo(140,365,730,260,6,6,TIM)+mt(905,495,1250,495,'In progress',TIM)+chu(500,720,'Six requests',TIM,60))+b(2,bt('power',1470,735,110,m.cam))+b(3,md('a',nhan('Count completed and interrupted requests'))), 5);

them('kin', 'Cổng thứ năm', [
  'Ở cổng cuối, mình dùng dữ liệu giả để xem những gì còn sót sau lượt đặt phòng.',
  'Mình {1}đếm số trường chứa điện thoại hay căn cước trong phiên Redis, rồi {2}đếm số dòng nhật ký chứa các số ấy.',
  'Bạn thử {3}thêm khoảng trắng vào số điện thoại xem bộ quét có bỏ sót không nhé.',
  'Vì máy quét im lặng chưa chắc đã sạch, mình còn {a}xem cả nơi tạo dòng nhật ký.'
], 'Inspect the session and the log separately',
  bt('database',310,410,225,m.lam)+
  b(1,chu(310,620,'Session fields',m.lam,48)+chu(310,705,'Phone or ID?',m.lam,48))+
  b(2,chu(1110,290,'Sample log',m.xam,52)+
    o2(655,355,800,155,'Phone: 0912345678','',m.do,{c:54})+chu(1640,430,'Detected',m.do,48))+
  b(3,o2(655,600,800,155,'Phone: 0912 345 678','',m.cam,{c:54})+chu(1640,675,'Missed',m.cam,48)+
    md('a',nhan('Check the code that writes the log',m.luc))), 6);

them('kexau', 'Hai lối vào', [
  'Kẻ xấu có thể dùng chương trình gửi nhiều lượt cùng lúc để giành chỗ, hoặc {1}lấy số điện thoại từ tệp bị lộ.',
  'Vì thế khi thử, bạn cần {2}kiểm cả việc giữ chỗ và quyền đọc tệp, rồi {3}rà xem có thông tin nào bị ghi thừa.',
  'Bộ kiểm tra của mình phải nhìn cả {a}những chỗ người dùng bình thường chẳng bao giờ thấy.'
], 'Two risks hide behind a working page',
  (()=>{const S=sodo();
    const bot=S.nut('b',325,365,'Bot traffic',{loai:'ai',w:370,h:205,c:48,m:m.do});
    const room=S.nut('r',1550,365,'Bookings',{ic:'calendar-days',w:395,h:205,c:50,m:m.lam});
    const file=S.nut('f',325,740,'Leaked log',{ic:'file-text',w:370,h:205,c:50,m:m.do});
    const phone=S.nut('p',1550,740,'Phone data',{ic:'phone',w:395,h:205,c:50,m:m.cam});
    return bot+room+S.day('b','r',{t:'Repeated attempts',m:m.do,c:48,dy:-118})+
      b(1,file+phone+S.day('f','p',{t:'Exposed numbers',m:m.do,c:48,dy:-118}))+
      b(2,tron('shield-check',945,365,74,m.luc)+tron('lock',945,740,74,m.luc))+
      b(3,md('a',chu(960,925,'Verify seat limits and restrict file access',m.luc,48)));
  })(), 6);

them('cty', 'Ai ký cho mở cửa', [
  'Ở công ty, đội kỹ thuật {1}chạy lại các phép thử trên môi trường riêng trước khi cho người dùng vào.',
  '{2}Người duyệt cần thấy kết quả đo, cách xử lý khi có lỗi và cả bằng chứng phục hồi được dữ liệu.',
  'Còn ở bài này, {3}bạn dùng cùng bộ kiểm trên bản đã sửa, rồi {a}đối chiếu từng dòng với bản đầu.',
  'Đừng để năm dấu đạt thay cho những con số phía sau chúng.'
], 'Review the evidence before launch',
  chu(960,280,'Before release',m.lam,62)+b(1,bt('laptop',320,510,200,m.lam)+chu(320,700,'Repeat tests',m.lam))+b(2,bt('clipboard-list',960,510,200,m.cam)+chu(960,700,'Show evidence',m.cam))+b(3,bt('check',1600,510,200,m.luc)+chu(1600,700,'Compare runs',m.luc)+md('a',nhan('Keep the measurements behind each result'))), 7);

them('moc', 'Hồ sơ dự án', [
  'Bây giờ bạn đem cách kiểm ấy về đề tài của mình.',
  '{1}Vẽ bốn tầng đang chạy, ghi cách khởi động lại được và phân nhóm việc nào cần giữ, việc nào có thể tắt.',
  '{2}Ước lượng tải đỉnh so với ngày thường, nhớ ghi các giả định.',
  '{3}Lập bản đồ dữ liệu ở năm nơi và chấm ít nhất năm rủi ro, nhớ ưu tiên ngay nếu thiệt hại ở mức năm.','Cuối cùng {a}đính kèm số đo thật trước và sau.'
], 'Your project needs its own baseline',
  hang([['layers','Four layers','Startup and priorities',m.lam],['gauge','Peak demand','State your assumptions',m.cam],['clipboard-list','Five data sites','Score risks, attach both runs',m.luc,'a']],{tu:1,c:58,cp:50}), 7);

them('diem', 'Hai mức điểm', [
  'Khi tự chấm, bạn sẽ thấy {1}phần mốc dự án ghi mức tối thiểu là tám trên mười.',
  'Nhưng {2}phần thực hành yêu cầu đủ mười điểm, nên mình lấy {a}mười làm đích cho lần nộp này.',
  'Nếu thiếu điểm, bạn xem mục nào chưa có bằng chứng rồi bổ sung bằng kết quả của chính mình.',
  'Đừng chép số của máy mẫu, vì máy mẫu đâu có làm dự án của bạn.'
], 'Aim for the full ten points',
  soSanh([['Minimum',8,'8 of 10',m.cam],['Practice goal',10,'10 of 10',m.luc]],'Use your own evidence'), 7);

them('pv', 'Chứng minh cách đo', [
  'Mình hỏi bạn nhé, em làm sao biết số đo trước khi mở đăng ký đáng tin?',
  '{1}Em sẽ nói cách phát yêu cầu độc lập, số mẫu, cấu hình máy và thời gian chờ của từng nhóm việc.',
  'Em còn giữ cả hai lượt chạy để người khác đối chiếu được.',
  '{2}Nếu em chỉ đưa {a}một số trung bình lúc máy vắng thì dễ mất điểm, vì chưa thử đúng lúc đông.'
], '“How can I trust your baseline?”',
  pvH('gauge','Show the test conditions and both runs.','“The average was fine on an idle server.”'), 8);

them('bt', 'Ba việc mang về', [
  'Giờ bạn dành {1}khoảng một giờ cho năm cổng, rồi thêm hai mươi đến ba mươi phút cho hồ sơ.',
  '{2}Tự sửa trên bản sao, nếu bí thì mở từng bậc gợi ý, rồi chạy lại và lưu kết quả.',
  'Cuối cùng {3}điền dữ liệu dự án vào bộ tự chấm, kiểm {a}đủ năm cổng và xem hồ sơ còn thiếu gì.',
  'Bạn chỉ nên xem lời giải sau khi đã thử cách của mình.'
], 'Run, repair and review your evidence',
  nv('coder/viet',1560,930,520)+chu(600,285,'Your lab session',m.nau,62)+b(1,chu(650,465,'Save the original measurements',m.lam,48))+b(2,chu(650,635,'Repair a copy and repeat the tests',m.cam,48))+b(3,md('a',chu(650,815,'Check all five gates and your report',m.luc,48))), 8);

them('tom', 'Trước khi ký', [
  'Bạn đã có {1}đường nền, {2}phép đo lúc đông, {3}bằng chứng về đơn đặt và {4}hồ sơ để người khác kiểm lại.',
  'Qua tám câu kiểm tra cuối chương, mình sẽ chuyển sang một câu hỏi mới.',
  'Nếu hứa chạy được chín mươi chín phẩy chín phần trăm thời gian, thêm một số chín nữa thì mỗi tháng được gián đoạn bao lâu?'
], 'What to keep from the lab',
  tong([['gauge','Baseline','Save the first run',m.lam],['users','Demand','Test the peak',m.cam],['database','Bookings','Verify records',m.luc],['clipboard-list','Report','Keep evidence',TIM]],'Next: what does another nine cost?'), 8);
