import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 0.9 — Học xong làm được gì và học khoá này thế nào. Số lấy từ: thí nghiệm 1, 2, 3, 4 và mục Ở công ty trong goc/vhl-0-9.vi.txt.
export const meta = {
  so: '0.9', slug: '00-09-bat-dau-hoc-xong', web: 'vhl-0-9-bat-dau-hoc-xong',
  ten: 'Học xong làm được gì và học khoá này thế nào', en: 'A day on duty', icon: '🛠️', moc: 'Vận hành', sau: '0.1 · Phòng lab vận hành', chuong: CH[0],
  bar: [['building', 'First shift'], ['layers', 'Overload'], ['timer', 'Recovery'], ['gauge', 'Private data'], ['activity', 'Practice'], ['shield-check', 'Study plan'], ['users', 'On duty'], ['flag', 'Your turn']],
  hoi: ['Sao lưu đêm nào cũng chạy, vậy đã yên tâm chưa?', 'Mình cần thử khôi phục trên máy riêng và kiểm dữ liệu.', 'Bấm giờ cả lúc kiểm tra ứng dụng để biết bao lâu mới phục vụ lại được.'], lienKet: []
};

const chu = (x,y,t,mau,c=54) => T(x,y,t,{c,m:mau,giua:true});
const nhan = (t,mau=m.nau) => chu(960,875,t,mau,54);
const duong = (D,t,mau=m.luc) => tramB(D,{y:470,r:115,c:50}) + md('a',nhan(t,mau));
const soSanh = (D,t) => bieudo(D,{y:250,cao:528,x:630,w:860,c:50}) + md('a',nhan(t));
const tong = (D,t) => nv('coder/mung',1525,945,455)+noi(1235,225,575,t,{c:46,duoi:1525})+
  D.map(([ic,h,p,mau],i)=>b(i+1,bt(ic,195,310+i*175,115,mau)+
    T(300,310+i*175,h+' · '+p,{a:'start',m:mau,c:50,giua:true,w:900,d:2}))).join('');

them('on', 'Ca trực đầu tiên', [
  'Tối thứ Năm, bạn vừa ngồi xuống cạnh anh trực thì sinh viên báo trang đặt phòng cứ quay vòng.',
  'Bạn hỏi mình được bấm nút nào, anh đưa cho bạn một chiếc đồng hồ và bảo cứ bấm cái này trước.',
  'Mình sẽ cùng bạn đi hết ca trực ấy, xem người mới có thể giúp gì và tập thế nào để lần sau tự xử lý được.'
], bia('Your first shift','Which button can you press?',bt('timer',1440,350,220,m.cam)+nv('coder/nghi',1440,945,430)));

them('cty', 'Ngồi ghế bên cạnh', [
  'Bạn cứ coi đây là lần đầu ngồi trong buồng lái, người có kinh nghiệm cầm lái còn bạn theo dõi đồng hồ.',
  'Ở công ty, {1}người mới được xem số đo và nhật ký hoạt động, rồi {2}đọc hướng dẫn xử lý cùng người trực.',
  'Muốn thử thao tác, bạn {3}sang máy tập riêng, nơi mình có thể thử sai mà {a}sinh viên vẫn đặt được phòng.'
], 'New engineers shadow an experienced colleague',
  duong([['eye','Read metrics',m.lam],['book-open','Follow the guide',TIM],['laptop','Practise separately',m.luc]],'Live bookings stay safe'), 1);

them('do', 'Đo trước khi đoán', [
  'Trên màn hình, bạn thấy {1}số lượt đặt đang tăng, còn {2}thời gian chờ cũng tăng theo.',
  'Anh trực nhờ bạn xem {3}bao nhiêu lượt thực sự nhận được câu trả lời và bao nhiêu lượt hết giờ.',
  'Cả nhóm sẽ dùng {a}những số đo ấy để quyết định có cần bớt việc cho máy không.',
  'Mình cũng từng chăm chú nhìn mỗi cái vòng quay, mà nó quay rất đều.'
], 'Watch demand, delays and failed bookings',
  chu(960,260,'Live booking dashboard',m.xam,60)+
  b(1,`<path data-hinh="1" d="M160 650 V340 M160 650 H1230" stroke="#bdbdbd" stroke-width="6" fill="none"/>`+
    `<path d="M160 605 L425 570 L690 480 L960 435 L1230 355" stroke="${m.lam}" stroke-width="12" fill="none"/>`+chu(1480,355,'Arrivals rising',m.lam,50))+
  b(2,`<path d="M160 630 L425 620 L690 590 L960 520 L1230 490" stroke="${m.cam}" stroke-width="12" fill="none"/>`+chu(1480,490,'Longer waits',m.cam,50))+
  b(3,bt('timer-off',200,760,110,m.do)+chu(550,760,'Count timeouts',m.do,50)+bt('check',1030,760,110,m.luc)+chu(1430,760,'Count replies',m.luc,50)+
    md('a',nhan('Check both before reducing load',m.nau))), 1);

them('cho', 'Bốn chỗ xử lý', [
  'Để hiểu đồng hồ đang báo gì, bạn mở lại bài tập trên máy riêng.',
  'Trong lần thử này, máy có bốn chỗ xử lý song song, mỗi lượt mất một trăm hai mươi phần nghìn giây.',
  'Nhưng {a}cứ mười tám phần nghìn giây lại có một lượt mới, nên {1}hàng chờ cứ dài ra.',
  'Mỗi lần một chỗ trống ra thì đã có thêm người đợi, nên {2}máy không thể xử lý kịp.'
], 'Requests arrive faster than the server can cope',
  chu(960,285,'Four processing slots',m.lam,58)+doimay(930,390,850,260,4)+b(1,lo(120,430,610,200,8,8,TIM)+mt(750,530,915,530,'',TIM))+b(2,chu(420,727,'Growing queue',m.do,54))+md('a',nhan('Every 18 ms · 120 ms per booking')), 2);

them('doan1', 'Nhận hết hay bớt', [
  'Bạn gửi ba mươi sáu lượt, mỗi lượt chỉ chịu chờ đến ba trăm năm mươi phần nghìn giây.',
  'Làm sao để có nhiều phản hồi thành công đúng hạn nhất?', 'Bạn nhận hết, từ chối lượt mới khi đã có tám lượt đang chờ hoặc chạy, hay dừng hẳn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Trong phép thử này mình chọn giới hạn tám, vì nhận hết thì máy còn bận làm cho người đã bỏ cuộc.'
], 'How do we get the most 200 OK replies in time?',
  cau3(hoiH('users'),460,['Accept everything','Cap running and queued at eight','Stop taking bookings'],1,'tutor/nghi'), 2);

them('ket', 'Bớt việc lại xong nhiều hơn', [
  'Trên máy thử, {1}nếu nhận hết thì có hai mươi bốn phản hồi thành công và mười hai lượt hết giờ.',
  'Khi {2}từ chối sớm tám lượt, có hai mươi tám lượt thành công và không ai phải chờ đến hết giờ.',
  'Lấy hai mươi tám trừ hai mươi bốn, bạn có {3}thêm bốn phản hồi thành công đúng hạn.',
  'Đổi lại, {a}tám lượt bị từ chối phải chờ dịp khác.', 'Vậy nên đừng lấy luôn mức tám cho mọi máy nhé.'
], 'Four more 200 OK replies arrived in time',
  phan(140,340,1640,140,[['24 successful',24,m.lam,1],['12 timeouts',12,m.do,1]])+phan(140,565,1640,140,[['28 successful',28,m.luc,2],['8 refused',8,m.cam,2,'a']])+b(3,nhan('28 − 24 = 4 more successes',m.luc)), 2);

them('doi', 'Khi cần đổi bản', [
  'Đến lúc này bạn có thể hỏi, nếu máy bận vì bản mới vừa đưa ra thì sao?',
  'Người trực cần {1}so thời điểm lỗi với lúc đổi bản, rồi {2}kiểm tra xem nhóm dùng bản mới có gặp lỗi nhiều hơn không.',
  'Nếu vượt mức đã định, đội {3}dừng phát hành và quay về bản đang chạy tốt.',
  'Bạn sẽ tập cả {a}cách lùi bản khi còn tỉnh táo, vì lúc báo động ai cũng nhớ nhầm nút.'
], 'A release needs a way back',
  truc(255,740,1400,[[0,'Release'],[0.48,'Errors rise',m.do],[1,'Rollback',m.luc]],{c:48})+
  b(1,bt('package',255,465,220,m.lam)+chu(255,640,'New version',m.lam,46))+
  b(2,bt('trending-up',935,470,270,m.do)+chu(935,640,'Check affected users',m.do,48))+
  b(3,bt('undo-2',1655,465,220,m.luc)+chu(1655,640,'Old version',m.luc,46)+
    md('a',nhan('Stop if errors cross the agreed limit',m.nau))), 2);

them('luu', 'Tệp sao lưu', [
  'Lùi bản giúp bạn lấy lại chương trình cũ, nhưng nếu dữ liệu đã bị ghi đè thì cần một cách khác.',
  'Bạn hỏi anh trực về bản sao lưu, anh chỉ cho bạn dấu báo đêm qua {1}đã chạy xong và một tệp có nội dung.',
  'Nghe yên tâm nhỉ, nhưng muốn biết {a}có lấy lại được lượt đặt hay không, bạn sẽ {2}kiểm gì?'
], 'A backup file is only the first clue',
  bt('file-text',565,505,420,m.lam)+chu(565,800,'Backup file',m.lam,58)+
  b(1,tron('check',745,630,82,m.luc)+chu(565,250,'Nightly job finished',m.luc,50))+
  b(2,bt('database',1380,505,380,m.cam)+tron('circle-help',1380,505,82,m.cam)+
    md('a',chu(1380,800,'Bookings recoverable?',m.nau,54))), 3);

them('doan2', 'Một tệp có nội dung', [
  'Trong bài tập, kho gốc có hai trăm lượt đặt, còn tệp sao lưu nặng sáu trăm sáu mươi lăm byte.',
  'Bạn sẽ tin tệp vì nó có nội dung, xem giờ tạo tệp hay thử khôi phục sang kho trống?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn khôi phục thử, vì ngay cả khi sao lưu nhầm kho trống, tệp vẫn có phần mở đầu và giờ tạo mới tinh.'
], 'Does a 665-byte file contain your bookings?',
  cau3(hoiH('archive'),460,['Trust the file size','Check the timestamp','Restore to an empty database'],2,'researcher/ngac'), 3);

them('phuc', 'Bấm giờ phục hồi', [
  'Khi thử khôi phục từ tệp ấy, {1}bạn chẳng thấy nổi bảng đặt phòng, vì chương trình đã sao lưu nhầm kho.',
  'Đổi sang bản đúng, {2}máy thử phục hồi trong ba mươi ba phần nghìn giây, rồi {3}đếm được đủ hai trăm dòng.', 'Mình còn đối chiếu {a}mã sinh viên ở dòng cuối.',
  'Số đo ấy chỉ dành cho bài tập nhỏ, còn khi đi làm bạn phải bấm giờ cả lúc kiểm tra ứng dụng.',
  'Đồng hồ bấm giờ cũng cần biết lúc nào được nghỉ.'
], 'Restore the data and verify the result',
  tt([['Backup','archive',m.nau],['Test DB','database',m.lam],['Engineer','user',m.luc]],[[1,2,'Wrong file',1],['ghi',2,'Table missing',1,{m:m.do}],[1,2,'Restore in 33 ms',2], [2,3,'200 rows',3,{tra:true}], [3,2,'Check last student ID',3,{mk:'a'}]],{c:48}), 3);

them('ketqua', 'Khi bản sao không cứu được', [
  'Tại sao phải tập kỹ thế, khi công ty đã có hẳn máy phụ?',
  'Năm hai nghìn không trăm mười bảy, {1}một kỹ sư GitLab tưởng đang sửa máy phụ nên xoá nhầm dữ liệu trên máy chính.',
  '{2}Các cách sao lưu tự động đều không dùng được, nên họ phải {3}lấy lại từ một bản chụp cũ.',
  'Họ mất {a}khoảng sáu giờ dữ liệu, và đó là lý do mình muốn thử cả đường lui.'
], 'GitLab had to recover from an older snapshot',
  chu(960,265,'GitLab · 2017',m.nau,60)+
  truc(275,685,1360,[[0,'Older snapshot',m.lam],[1,'Data deleted',m.do]],{c:48})+
  b(1,bt('database-zap',1635,403,170,m.do))+
  b(2,bt('archive-x',965,403,160,m.cam)+chu(965,530,'Backups failed',m.cam,48))+
  b(3,bt('history',275,403,170,m.lam)+phan(275,574,1360,85,[['Unrecoverable changes',1,m.do]],{c:48})+
    md('a',nhan('About 6 hours of data lost',m.do))), 3);

them('nhatky', 'Một dòng để tìm lỗi', [
  'Cuối ca, anh trực nhờ bạn xem lại những gì máy ghi khi sinh viên đặt phòng.',
  'Bạn thấy một dòng ghi cả số điện thoại lẫn số căn cước, dù chỉ cần biết lượt đặt nào bị lỗi.',
  'Bạn có thể {1}che bớt số điện thoại và {2}bỏ số căn cước khỏi dòng ấy.',
  'Nhưng chỉ cần {3}{a}mã sinh viên là vẫn có thể nhận ra người đặt, nên phải giữ kín cả nhật ký.'
], 'A masked log can still identify a student',
  hang([['phone','Phone','Mask most digits',m.cam],['id-card','National ID','Remove from log',m.do],['user','Student number','Still identifiable',m.lam,'a']],{tu:1,c:60,cp:52}), 4);

them('kexau', 'Đường vòng vào dữ liệu', [
  'Nếu ai đó chiếm được máy gom nhật ký, họ có thể {1}đọc những số vừa rồi mà chẳng cần mở kho dữ liệu chính.',
  'Vì vậy mình {2}kiểm tự động xem các trường riêng tư đã được che trước khi ghi chưa, rồi {3}chỉ cấp quyền đọc cho người cần.',
  'Bạn nhớ nhé, {a}che bớt chữ giúp giảm thiệt hại, nhưng nhật ký vẫn phải được bảo vệ.'
], 'A log collector can expose private data',
  bt('server',265,530,230,m.lam)+chu(265,735,'Log collector',m.lam,48)+
  b(1,chu(650,300,'Raw log',m.do,54)+
    o2(535,360,1230,145,'Phone: 0912345678     ID: 001204009876','',m.do,{c:50}))+
  b(2,chu(650,607,'Masked log',m.luc,54)+
    o2(535,665,1230,145,'Phone: ***678     ID: [REDACTED]','',m.luc,{c:50,mk:'a'}))+
  b(3,bt('lock',1520,605,95,m.luc)+chu(1130,605,'Restricted access',m.luc,46)), 4);

them('tap', 'Tập lại một ca', [
  'Hết ca rồi, bạn quay về buồng lái mô phỏng để tự tập lại phần mình chưa dám làm.',
  'Đầu tiên {1}chạy bài mẫu và ghi kết quả, rồi {2}đổi một thông số để xem kim đồng hồ nhích ra sao.',
  'Sau đó mình {3}bấm giờ ngay khi gây lỗi trên máy tập.', 'Bạn ghi lại {a}lúc phát hiện lỗi và lúc dịch vụ chạy lại nhé.',
  'Mình hay quên bấm giờ nhất lúc đang mải sửa cho thật nhanh.'
], 'Practise the same shift in a simulator',
  duong([['play','Run the example',m.lam],['settings','Change one thing',m.cam],['timer','Time recovery',m.luc]],'Record detection and recovery times'), 5);

them('so', 'Ghi kết quả có ngưỡng', [
  'Trong sổ tập, bạn cần ghi cả điều mình muốn đạt lẫn số đo thật.',
  'Ví dụ, {1}đội muốn chuyển sang máy dự phòng trong ba mươi giây, còn {2}lần diễn tập mẫu mất mười tám giây.',
  'Bạn còn {a}mười hai giây dư, nhưng chỉ trong điều kiện của lần tập đó.',
  'Nếu lần sau chậm hơn, bạn có chỗ để bắt đầu tìm nguyên nhân.'
], 'Record the target beside the measured time',
  soSanh([['Target',30,'30 s',m.lam],['Sample drill',18,'18 s',m.luc]],'30 − 18 = 12 seconds to spare'), 5);

them('tuan', 'Chọn nhịp vừa sức', [
  'Nếu tuần nào bạn cũng tập như thế thì bao lâu mới học xong cả khoá?',
  'Mình tạm tính {1}tám mươi tám giờ cho cả khoá, nên {2}học sáu giờ mỗi tuần thì mất khoảng mười lăm tuần.',
  'Còn {3}mười giờ mỗi tuần thì khoảng chín tuần, nhưng bạn phải dành nhiều buổi hơn cho máy tập.',
  'Nếu bận, mình giữ {a}buổi thực hành có bấm giờ và để phần thử thêm sang tuần khác.'
], 'Choose a pace that leaves time for practice',
  b(1,chu(960,270,'Estimated total · 88 hours',m.nau,60))+bieudo([['6 hours a week',15,'15 weeks',m.lam],['10 hours a week',9,'9 weeks',m.cam]],{tu:2,y:340,cao:440,x:650,w:800,c:48})+md('a',nhan('Keep the timed practice',m.luc)), 6);

them('moc', 'Từ bài tập đến ca cuối', [
  'Mỗi tuần bạn đem một phần kết quả về cùng một dự án, chẳng hạn trang đặt phòng LabFlow.',
  '{1}Bạn bắt đầu bằng lời hứa với người dùng, rồi {2}đo sức máy và tập thay đổi khi còn khách.',
  '{3}Khi đã biết phục hồi và bảo vệ dữ liệu, bạn tập gây lỗi có kiểm soát.',
  'Cuối cùng bạn tự điều hành {a}một ngày mở đăng ký giả lập và giải thích vì sao mình quyết định như vậy.'
], 'Each drill contributes to one project',
  bt('folder-open',310,520,270,m.lam)+chu(310,740,'LabFlow',m.lam,56)+
  b(1,bt('target',740,330,120,m.lam)+chu(1130,330,'Promise to users',m.lam,56))+
  b(2,bt('gauge',740,540,120,m.cam)+chu(1130,540,'Capacity tests',m.cam,56))+
  b(3,bt('shield-check',740,750,120,m.luc)+chu(1130,750,'Recovery drills',m.luc,56)+
    md('a',nhan('Final exercise: run registration day',TIM))), 6);

them('pv', 'Bằng chứng mang theo', [
  'Mình hỏi bạn nhé, em lấy gì chứng minh bản sao lưu dùng được?',
  '{1}Em sẽ đưa kết quả khôi phục vào kho trống, thời gian đo được, số dòng và bản ghi cuối để đối chiếu.',
  'Nếu được, em còn cho anh xem ứng dụng chạy trên bản vừa phục hồi.',
  '{2}Chỉ đưa {a}tệp trên đĩa thì chưa đủ, vì lần sao lưu nhầm kho cũng tạo ra một tệp như thế.'
], '“How do you prove the backup works?”',
  pvH('database-backup','Restore, time it and verify the records.','“The file is on disk.”'), 7);

them('bt', 'Chọn buổi tập', [
  'Đến lượt bạn, {1}hạ giới hạn từ tám xuống bốn, rồi so số lượt thành công và số bị từ chối.',
  'Tiếp theo {2}dùng dữ liệu giả để xem nhật ký còn lộ số điện thoại hay không.',
  'Cuối cùng {3}ghi số giờ học thật mỗi tuần và chọn một ngày để {a}tập lại bài vừa làm.',
  'Đến ngày ấy, bạn thử làm trước khi mở hướng dẫn nhé.'
], 'Put three tasks on your practice plan',
  nv('coder/viet',1560,930,520)+chu(600,285,'Your next session',m.nau,62)+b(1,chu(650,465,'Try a limit of four. Count rejections.',m.lam,48))+b(2,chu(650,635,'Check logs with fake phone numbers',m.cam,48))+b(3,md('a',chu(650,815,'Pick a day to repeat the drill',m.luc,48))), 8);

them('tom', 'Ca trực sau', [
  'Hết ca, bạn đã biết {1}đo thời gian chờ, {2}thử lấy lại dữ liệu và {3}giữ thông tin riêng tư khỏi nhật ký.',
  'Còn để tự tay xử lý được, bạn cần {4}tập lại có bấm giờ trên máy riêng.',
  'Mình dựng phòng lab thế nào để bạn tắt máy thử mà sinh viên vẫn đặt được phòng?'
], 'What to take into your next shift',
  tong([['clock','Delays','Check real waits',m.lam],['archive','Backups','Test recovery',m.cam],['lock','Privacy','Protect logs',TIM],['timer','Practice','Time the drill',m.luc]],'Next: your operations lab'), 8);
