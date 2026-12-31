import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.5 — Đề kiểm toán và hồ sơ dự án. Số lấy từ: mục 1–5, kết quả bản khởi đầu và yêu cầu Mốc dự án 1.
export const meta = {
  so:'1.5', slug:'01-05-lab', web:'vhl-1-5-lab',
  ten:'🧪 Lab chương 1: Kiểm toán SLO, tốc độ đốt & phụ thuộc + 🛠 Mốc dự án 1',
  en:'🧪 Lab 1: LabFlow SLO, Burn-Rate & Dependency Audit + Milestone 1',
  icon:'🧪', moc:'Mốc dự án 1', chuong:CH[1],
  sau:'2.1 · Dự báo tải từ dữ liệu thật: mùa vụ, tăng trưởng, tỉ lệ đỉnh/trung bình',
  bar:[['file-pen-line','The contract'],['timer','Feasibility'],['list-filter','Measurement'],['siren','Alerts'],['lock','Release checks'],['server','Isolation'],['folder-open','Milestone'],['flag','Evidence']],
  lienKet:[['Observability','cuongthai.com/courses/observability-monitoring','chuong'],['Redis','cuongthai.com/courses/redis','hangdoi']],
  hoi:['Chạy qua cả năm cổng là xong mốc dự án chưa?', 'Bạn còn phải viết hợp đồng cho đề tài của mình và tự chấm hồ sơ.', 'Giữ kết quả trước và sau để người khác kiểm tra lại được.'] };

them('on','Chỗ ký còn trống',[
  'Bạn vừa định ký bản cam kết của LabFlow thì phòng đào tạo nhắc còn đúng mười bốn ngày nữa là mở đăng ký.',
  'Ngay trên bản ấy, đội hứa hệ thống gần như lúc nào cũng chạy, mà bên dưới chẳng có số đo nào.',
  'Mình cũng từng đọc tới chỗ ký nhanh hơn đọc phần phải chịu trách nhiệm.',
  'Lần này mình cùng bạn kiểm tra năm điều trước khi ký, rồi làm hồ sơ cho chính dự án của bạn.'
],
  bia('Before you\nsign','LabFlow reliability audit',bt('signature',1430,365,245,m.nau)+nv('translator/doc',1430,945,400)));

them('hoso','Năm ô kiểm',[
  'Bạn chia bản cam kết thành năm ô, mỗi ô có một phép thử để người khác kiểm lại được.',
  '{1}Đầu tiên là lời hứa có khả thi không, rồi {2}cách đo có phản ánh chuyện sinh viên gặp không.',
  '{3}Tiếp theo là cảnh báo, {4}quyền phát hành khi hết ngân sách và {5}khả năng giữ việc chính khi dịch vụ phụ treo.',
  'Mình gọi mỗi ô là một cổng, vì {a}thiếu bằng chứng thì chưa đánh dấu đạt.'],
  'Five checks stand between you and a signature',
  bt('clipboard-list',960,315,165,m.nau)+
  tramB([['timer','Feasibility',m.cam],['list-filter','Measurement',m.lam],['siren','Alerts',m.do],['lock','Releases',TIM],['server','Isolation',m.luc]],{y:590,r:88,c:46})+
  md('a',T(960,875,'Evidence for every check',{c:60,m:m.nau})),1);

them('truoc','Ghi nguyên bản',[
  'Bài chữ chỉ trích vài đoạn mã thôi. Bạn lấy tệp khởi đầu đầy đủ trong bộ mã thực hành nhé.', 'Mình chạy nguyên tệp ấy trong môi trường thử đã chuẩn bị từ bài đầu khoá.',
  '{1}Máy thử báo trượt cả năm cổng, nên nếu bạn cũng thấy vậy thì cứ bình tĩnh, mình đang cần đúng bản này.',
  '{2}Bạn lưu nguyên đầu ra cùng hệ điều hành, bộ xử lý và {a}phiên bản Node, rồi {3}sao chép mã sang bản riêng để sửa.'],
  'Keep the failed run as your baseline',
  bt('file-code',300,505,245,m.lam)+T(300,735,'Full starter file',{c:50})+
  b(1,ten(470,500,735,500)+bt('clipboard-x',930,505,240,m.do)+T(930,735,'0 of 5 passed',{c:57,m:m.do}))+
  b(2,md('a',T(960,890,'Save output, OS, CPU and Node version',{c:55,m:m.nau})))+
  b(3,ten(1115,500,1390,500,{m:m.luc})+bt('file-pen-line',1570,505,245,m.luc)+T(1570,735,'Working copy',{c:54})),1);

them('phut','Đọc con số trước chữ ký',[
  'Ở ô đầu, bản nháp hứa {1}chín mươi chín phẩy chín chín phần trăm thời gian đặt phòng vẫn hoạt động.',
  'Bạn đổi sang phút bằng cách {2}nhân số phút trong ba mươi ngày với phần gián đoạn cho phép.',
  '{3}Bạn chỉ có {a}hơn bốn phút cho cả tháng. Nếu hệ thống ngừng hẳn, bạn cần dữ liệu gì để đếm số sinh viên gặp lỗi?'],
  'The draft leaves just over four minutes',
  tinh([['Draft SLO','100% − 99.99%','0.01%',m.cam],['30 days','30 × 24 × 60','43,200 min'],['Downtime','43,200 × 0.0001','4.32 min',m.do,'a']],{c:52,chia:[0.3,0.4]}),2);

them('doan1','Thời gian cho ai',[
  'Bạn thấy thời gian sửa tay trong bản đầu là mười ba phút, rồi muốn biết đội mình có đủ thời gian sửa một vụ không.',
  'Bạn so với khoản nào, một là cả tháng, hai là toàn bộ phút hỏng cho phép, ba là phần còn lại sau các khâu bắt buộc?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn ba, vì khoản thứ hai còn phải dành cho cả những lần bên khác lỡ hẹn.'],
  'Which allowance should cover our recovery time?',
  cau3(hoiH('timer'),460,['The entire month','All allowed downtime','Time left after dependencies'],2,'buddy/nghi'),2);

them('so','Thử đổi một giả định',[
  'Bạn vẽ lại đường đặt phòng rồi đánh dấu {1}khâu nào bắt buộc, khâu nào có thể làm sau và {2}những khâu nào cùng hỏng khi một máy ngừng.',
  '{3}Với mục tiêu ba số chín, bạn kiểm tra phần dành cho đội mình có dương và lớn hơn thời gian phục hồi trung bình không.',
  'Nhớ thử lại với {a}một giả định khác về cơ sở dữ liệu, vì số trong lab chưa phải cam kết của nhà cung cấp.'],
  'Check the promise against the actual design',
  (()=>{const S=sodo();return S.nut('u',300,530,'Booking',{ic:'calendar-check',w:350,h:210,c:54,m:m.lam})+
  b(1,S.nut('d',950,365,'Required?',{loai:'db',w:385,h:205,c:52})+S.nut('e',950,755,'Can wait?',{ic:'mail',w:385,h:205,c:54,m:m.cam})+S.day('u','d',{o1:-55})+S.day('u','e',{o1:55}))+
  b(2,S.nut('h',1590,365,'Shared host?',{loai:'app',w:390,h:210,c:51})+S.day('d','h'))+
  b(3,md('a',T(1510,710,'Vary DB availability',{c:53,m:m.nau}))+T(1510,825,'Check recovery time',{c:47,m:m.lam})+T(335,855,'Target: 99.9%',{c:53,m:m.lam}));})(),2);

them('loc','Ai được tính',[
  'Ở ô thứ hai, bản đầu báo gần chín mươi tám phẩy năm phần trăm, nhưng mình muốn biết những lượt nào đã được tính vào đó.',
  'Bạn mở {1}một nghìn sáu trăm hai mươi dòng nhật ký, rồi {2}thử tìm một lượt đặt phòng, một lượt máy tự kiểm tra và một lượt quét tự động.',
  'Nếu cả ba cùng được tính, bạn sẽ giải thích {a}con số trên cho sinh viên thế nào?'],
  'Who is represented in the first report?',
  T(960,295,'Starter availability: 98.46%',{c:64,m:m.cam})+
  b(1,bt('logs',315,550,240,m.lam)+T(315,785,'1,620 rows',{c:55}))+
  b(2,bt('calendar-check',790,530,175,m.luc)+T(790,745,'Booking',{c:50})+bt('heart-pulse',1170,530,175,m.cam)+T(1170,745,'Health check',{c:50})+bt('bot',1570,530,175,m.do)+T(1570,745,'Scanner',{c:50}))+
  md('a',T(960,900,'Which rows belong in the denominator?',{c:52,m:m.nau})),3);

them('doan2','Lỗi nhanh',[
  'Một bạn bấm đặt phòng, máy báo lỗi nội bộ sau chỉ một trăm tám mươi phần nghìn giây.',
  'Với hạn ba trăm phần nghìn giây, lượt ấy thuộc nhóm nào?',
  'Một là trả lời tốt và nhanh, hai là lỗi dù trả lời nhanh, ba là bỏ khỏi mẫu vì chẳng đặt được phòng.',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chọn hai, vì bạn ấy có yêu cầu hợp lệ và chẳng ai muốn nhận lỗi nhanh hơn cả.'],
  'A server error arrives in 180 ms',
  cau3(hoiH('server-off'),460,['Good and fast','Fast failure','Exclude the attempt'],1,'builder/ngac'),3);

them('duoi','Bốn đoạn nhật ký',[
  'Sau khi chốt lượt hợp lệ, bạn xem bốn đoạn nhật ký có đông khách như nhau không.',
  '{1}Bản đầu tính mốc p chín mươi chín cho từng đoạn rồi lấy trung bình.',
  'Mốc ấy còn gọi là phân vị thứ chín mươi chín.',
  'Vậy giờ vắng cũng ngang giờ đông à?',
  '{2}Bạn thử gom thời gian chờ của {a}tất cả lượt đặt hợp lệ rồi tính lại nhé.',
  'Lần này, chín mươi chín phần trăm số lượt đã xong trong bao lâu?'
],
  'Do four intervals deserve equal weight?',
  T(960,305,'Four intervals of booking traffic',{c:60})+
  b(1,lo(160,415,1600,180,4,4,m.lam,{o:['Window A','Window B','Window C','Window D'],c:52})+T(960,705,'Starter mean of p99: 355.5 ms',{c:65,m:m.cam}))+
  b(2,md('a',T(960,880,'Pool all valid booking times, then find p99',{c:55,m:m.luc}))),3);

them('hangdoi','Thư đã tới chưa',[
  'Bản đầu nhận thư rất nhanh, nhưng {1}ba trong hai mươi bốn việc rơi vào hàng lỗi.',
  'Bạn kiểm tra {2}từ lúc nhận tới lúc hoàn tất, rồi xem {a}việc chờ lâu nhất đã nằm đó bao lâu.',
  'Lab cho ba trăm năm mươi phần nghìn giây, còn thư thật có hạn riêng.',
  'Bạn cần ít nhất chín mươi chín phần trăm việc xong đúng hạn, hàng lỗi trống và thời gian chờ cũng trong hạn ấy.'],
  'Acceptance and completion have separate clocks',
  tt([['Booking','calendar-check',m.lam],['Queue','list',m.cam],['Worker','server',m.luc]],
  [[1,2,'24 jobs',1,{}],[2,1,'Accepted',1,{tra:true}],['ghi',2,'3 failed in starter',1,{m:m.do}],[2,3,'Longest wait?',2,{mk:'a'}],[3,2,'Within 350 ms?',2,{tra:true}]],{c:48}),3);

them('chuong','Chuyện lúc ba giờ sáng',[
  'Đến ô cảnh báo, bạn có nhật ký bốn mươi tám giờ và ba lần cần kiểm tra kỹ.',
  '{1}Lúc ba giờ sáng chỉ có hai mươi lượt mà bốn lượt lỗi, rồi {2}một đợt lỗi lớn kéo dài mười hai phút.',
  '{3}Cuối cùng là {a}lỗi rỉ rả suốt sáu giờ, nên bạn thử ghi trước khi nào muốn gọi trực và khi nào muốn để người ta ngủ.'],
  'Replay three incidents from 48 hours of logs',
  T(960,305,'Which incidents deserve a page?',{c:59})+
  b(1,dongho(370,585,165,4/20,'4 / 20',m.cam,{c:64,p:'03:04',cp:54}))+
  b(2,dongho(960,585,165,0.15,'15%',m.do,{c:74,p:'12 minutes',cp:54}))+
  b(3,dongho(1550,585,165,0.008,'0.8%',m.lam,{c:74,p:'6 hours',cp:54,mk:'a'})),4);

them('moc','Đo lúc bật và lúc tắt',[
  'Bạn thử cả cặp cảnh báo nhanh lẫn cặp báo lỗi kéo dài, rồi đánh dấu {1}lúc lỗi bắt đầu và lúc hệ thống hồi phục.',
  'Bên dưới, bạn ghi lúc cảnh báo bật và tắt.',
  'Với đợt lỗi lớn, {2}đề cho tối đa sáu phút để phát hiện và {3}tối đa năm phút để im sau hồi phục.',
  'Lúc vắng khách, bạn thử xem {a}số lượt tối thiểu có làm mình bỏ qua cả sự cố thật không, rồi nghĩ tới lượt dò độc lập.'],
  'Time the alert against the incident',
  truc(220,595,1470,[[0,'Start'],[0.62,'Recovery'],[1,'Later']],{c:50})+
  b(1,khuc(220,395,1470,115,0,0.62,'Incident',m.do)+T(960,300,'Test both alert rules',{c:56}))+
  b(2,T(455,780,'Detect within 6 min',{c:54,m:m.cam}))+
  b(3,T(1370,780,'Clear within 5 min',{c:54,m:m.luc}))+
  md('a',T(960,920,'Check traffic floors and independent probes',{c:52,m:m.nau})),4);

them('dong','Một dòng cấu hình',[
  'Đến ô phát hành, bạn nhận năm đề nghị trong lúc {1}ngân sách đang âm mười hai phần trăm.',
  'Một người bảo chỉ sửa một dòng cấu hình, còn người khác xin ngoại lệ bảo mật.',
  '{2}Bạn đọc chính sách rồi tự viết dự đoán cho từng đề nghị, kể cả trường hợp {a}người gửi tự nhận mình có quyền duyệt.',
  'Sau khi chạy, bạn kiểm tra sổ xem cả năm quyết định có lý do rõ ràng không, kể cả những lần từ chối.'],
  'Which changes qualify during a freeze?',
  T(960,305,'Five requests, five audit entries?',{c:60})+
  b(1,den(350,370,475,'do')+T(350,920,'Budget: −12%',{c:55,m:m.do}))+
  b(2,bt('file-cog',950,545,220,m.cam)+T(950,780,'Configuration',{c:52})+bt('shield-question',1510,545,220,m.lam)+md('a',T(1510,780,'Approval claim',{c:52}))),5);

them('tai','Khách tới đều',[
  'Đến ô cuối, bạn để máy tạo tải độc lập gửi {1}bốn mươi lượt xem phòng, cách nhau hai mươi lăm phần nghìn giây.',
  'Trong lúc đó, {2}dịch vụ gợi ý treo {a}hơn nửa giây, còn ứng dụng chỉ có sáu chỗ xử lý.',
  'Bạn thử tính xem cần bao nhiêu chỗ nếu cứ đợi đủ thời gian ấy, rồi đối chiếu với số lượt bị từ chối ở bản đầu.'],
  'Requests keep arriving during the stall',
  T(960,295,'Open load test',{c:60})+
  b(1,bt('users',330,535,205,m.cam)+T(330,760,'40 requests',{c:55})+mt(480,530,845,530,'Every 25 ms',m.cam))+
  b(2,lo(915,420,825,240,6,6,m.do,{ten:'6 slots',c:52})+md('a',T(1310,785,'Suggestions stall for 650 ms',{c:51,m:m.do})))+
  T(960,915,'How many slots would waiting require?',{c:52,m:m.nau}),6);

them('doi','Hai đồng hồ',[
  'Lần này bạn thử đặt hai đồng hồ cạnh nhau, {1}một cái tính giờ chờ gợi ý, {2}cái kia tính giờ khách chịu đợi.',
  'Nếu {a}khách bỏ đi trước thì nhánh dự phòng còn kịp giúp ai không?',
  'Khi chạy lại, bạn cần ít nhất chín mươi chín phần trăm lượt lấy được danh sách.',
  'Đồng thời, chín mươi lăm phần trăm lượt phải hoàn tất trước mốc một trăm năm mươi phần nghìn giây.'],
  'Which deadline comes first?',
  bt('clock',960,305,155,m.nau)+
  b(1,T(960,510,'How long will you wait for suggestions?',{c:59,m:m.cam}))+
  b(2,muc(180,735,1560,'Client deadline',1,'500 ms',{c:52,m:m.lam,h:90,mk:'a'}))+T(960,920,'Targets: SLI ≥ 99% and p95 < 150 ms',{c:50,m:m.luc}),6);

them('doc','Đọc và ghi riêng',[
  'Rồi bạn cho cơ sở dữ liệu chính ngừng trong môi trường thử và tự đặt hai câu hỏi.',
  '{1}Sinh viên còn xem được lịch nào và làm sao biết {a}lịch ấy mới tới đâu?',
  '{2}Nếu bạn ấy bấm đặt, hệ thống có báo đúng việc vừa xảy ra không?',
  'Bạn giữ cả hai phản hồi, vì chỉ nhìn mã thành công thì chưa biết khách có được phòng thật hay chưa.'],
  'Check reads and writes separately',
  tt([['Student','user',m.nau],['LabFlow','server',m.lam],['Database','database',m.do]],
  [['ghi',3,'Offline',0,{m:m.do}],[1,2,'View rooms',1,{}],[2,1,'Age of data?',1,{tra:true,mk:'a'}],[1,2,'Book a room',2,{}],[2,1,'Was it saved?',2,{tra:true,m:m.do}]],{c:49}),6);

them('kexau','Thử người phá rối',[
  'Trước khi ký, mình muốn bạn thử nghĩ như người tìm cách làm hỏng lời hứa ấy.',
  '{1}Nếu kẻ xấu nhắm vào dịch vụ phụ đang chậm, liệu khách thật còn chỗ xử lý không?',
  '{2}Bạn kiểm tra giới hạn tần suất ở cửa vào và {a}số lượt được phép chờ bên trong, rồi xem việc chính có chạy khi tải tăng không.'],
  'Test protection at the edge and inside the app',
  (()=>{const S=sodo();return S.nut('u',300,515,'Traffic',{loai:'user',w:330,h:210,c:56})+
  b(1,S.nut('f',955,515,'Entry',{ic:'shield',w:360,h:210,c:56,m:m.cam})+S.day('u','f'))+
  b(2,S.nut('a',1590,515,'App',{loai:'app',w:350,h:210,c:56})+S.day('f','a')+T(955,800,'Rate limit',{c:53,m:m.cam})+md('a',T(1590,800,'Slot limit',{c:53,m:m.lam})));})(),6);

them('cty','Ai nhận trách nhiệm',[
  'Khi các phép thử đã có bằng chứng, bạn mới quay lại chỗ ký trên bản cam kết.',
  'Ở công ty, {1}nhóm sản phẩm cùng nhóm kỹ thuật chốt mức phục vụ, rồi {2}đội vận hành chịu trách nhiệm theo dõi.',
  '{3}Lãnh đạo cùng ký để xử lý bất đồng, còn bạn cần ghi rõ {a}ai được mở lại phát hành và họ dựa vào số liệu nào.'],
  'Four roles share the responsibility',
  bt('signature',960,315,180,m.nau)+
  b(1,T(480,545,'Product',{c:62,m:m.cam})+T(1440,545,'Engineering',{c:62,m:m.lam}))+
  b(2,T(480,695,'Operations',{c:62,m:m.luc}))+
  b(3,T(1440,695,'Sponsor',{c:62,m:m.nau})+md('a',T(960,890,'Who can lift the freeze, and on what evidence?',{c:52}))),7);

them('duan','Đổi sang đề tài của bạn',[
  'Giờ lấy đề tài bạn đã đăng ký, vì bê nguyên số liệu LabFlow sang thì dễ có bản cam kết rất đẹp cho nhầm khách.',
  '{1}Bạn chọn ít nhất ba hành trình, trong đó có {a}một việc chạy nền, rồi ghi cách đo và mục tiêu riêng.',
  '{2}Sau đó liệt kê ít nhất năm phụ thuộc, kiểm tra hợp đồng thật và ghi rõ cách xử lý khi từng bên hỏng.'],
  'Build the contract for your own project',
  T(960,300,'Milestone 1',{c:68,m:m.nau})+
  b(1,bt('route',460,535,215,m.lam)+T(460,750,'3 or more journeys',{c:56,m:m.lam})+md('a',T(460,865,'Include background work',{c:48})))+
  b(2,bt('network',1440,535,215,m.luc)+T(1440,750,'5 or more dependencies',{c:56,m:m.luc})+T(1440,865,'Use actual agreements',{c:48})),7);

them('pv','Phỏng vấn lúc ký',[
  'Em thấy báo cáo đẹp rồi thì có ký luôn được không?',
  '{1}Em sẽ chọn một lượt khách gặp lỗi và lần theo {a}dữ liệu gốc để xem báo cáo có tính đúng lượt ấy không.',
  'Sau đó em mới xem cả nhóm có đủ thời gian xử lý khi hệ thống trục trặc không.',
  '{2}Nếu chỉ nhìn biểu đồ xanh thì mình có thể bỏ sót những lượt hỏng chưa được tính.'
],
  '“Would you sign based on a green dashboard?”',
  pvH('file-search','Trace a failed request back to the raw evidence.','“Green means we can sign.”',{c:53}),8);

them('bt','Nộp bằng chứng',[
  'Bạn dành khoảng một giờ để sửa năm cổng, rồi thêm khoảng nửa giờ cho hồ sơ dự án.',
  'Bạn thử bỏ giới hạn số lượt tối thiểu xem chuông ban đêm có reo không, rồi bật lại giới hạn và kiểm tra đủ năm cổng.',
  'Lúc tự chấm hồ sơ, bạn để kết quả bản đầu và bản đã sửa cạnh nhau, kèm bản cam kết đã ký.',
  'Mức tối thiểu là tám điểm, còn mình nhắm tới mười điểm trên mười nhé.'],
  'Your turn',
  viec('Finish the audit',['Try the night alert without the traffic floor','Restore the floor and check all five gates','Save both runs with the signed contract'],'coder/viet'),8);

them('tom','Bản cam kết của bạn',[
  'Trước khi ký, mình {1}đổi lời hứa ra phút, {2}đếm đúng lượt của khách, {3}thử cả lúc hỏng và {4}giữ lại kết quả.',
  'Qua đủ năm cổng, bạn xem hồ sơ đã có chữ ký và kết quả trước, sau khi sửa chưa nhé.',
  'Nếu hồ sơ đạt ít nhất tám điểm thì bạn hoàn thành mốc dự án một.',
  'Ngày mở đăng ký có thể đông hơn hẳn ngày thường.',
  'Mở sổ lượt đặt năm ngoái ra, bạn sẽ nhìn vào giờ nào để dự báo đỉnh năm nay?'
],
  'What supports your signature?',
  tom4([['timer','Promise','Check the minutes',m.cam,m.nenCam],['users','Measure','Count real attempts',m.lam,m.nenLam],['flask-conical','Test','Simulate failures',m.do,m.nenDo],['file-check','Evidence','Both runs + signatures',m.luc,m.nenLuc]],'coder/mung','Milestone 1: ≥ 8/10'));
