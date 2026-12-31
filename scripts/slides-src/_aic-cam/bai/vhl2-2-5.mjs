import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.5 — Nhật trình chạy thử tuyến mới. Số lấy từ: goc/vhl-2-5.vi.txt, đề bài và mã khởi đầu.
export const meta={so:'2.5',slug:'02-05-lab',web:'vhl-2-5-lab',ten:'🧪 Lab chương 2: Kiểm toán năng lực, headroom, autoscale & FinOps + 🛠 Mốc dự án 2',en:'🧪 Lab 2: LabFlow Capacity, Headroom, Autoscale & FinOps Audit + Milestone 2',icon:'🧪',moc:'Nhật trình chạy thử',sau:'3.1 · Giải phẫu một đỉnh tải',chuong:CH[2],
 bar:[['route','Trial run'],['users','Demand'],['server','Capacity'],['timer','Start time'],['receipt','Spending'],['scale','Compare cuts'],['scan-eye','Evidence'],['flag','Milestone 2']],lienKet:[],
 hoi:['Xe về đúng giờ thì còn phải hỏi gì?','Hỏi xe có dừng đón khách không.','Ghi rõ việc đã thử trước khi cam kết với người dùng.']};
const chu=(x,y,t,col=m.xam,c=55)=>T(x,y,t,{m:col,c,giua:true});
const tuyen=(a,d,c)=>'<path d="M390 535 H1530" stroke="'+m.xam+'" stroke-width="49" stroke-linecap="round"/><path d="M390 535 H1530" stroke="white" stroke-width="5" stroke-dasharray="24 22"/>'+[a,d,c].map(([ic,t,p,col],i)=>{const x=390+570*i;return bLop(i,bt(ic,x,346,178,col)+'<circle cx="'+x+'" cy="535" r="48" fill="white" stroke="'+col+'" stroke-width="10"/><circle cx="'+x+'" cy="535" r="23" fill="'+col+'"/>'+chu(x,680,t,col,57)+chu(x,800,p,col,47))}).join('');
const bLop=(i,s)=>i?b(i,i===2?md('a',s):s):s;

them('on', 'Chuyến thử', [
  '“Sao xe về sớm thế anh?” Mình vừa hỏi vừa mở tờ nhật trình chạy thử.',
  'Cột giờ đón khách trống trơn. Hoá ra bác tài chạy hết tuyến mà chẳng dừng đón ai.',
  'Khi chạy thử LabFlow, làm sao biết mình đã thử đúng việc sinh viên cần?'
],
  bia('The trial\nrun','Lab 2   ·   What did we actually test?',bt('route',1440,355,220,m.lam)+nv('reviewer/nghi',1440,945,410)));

them('de', 'Hai câu hỏi', [
  'Trong tình huống của bài, chỉ còn mười ngày nữa là trường mở đăng ký phòng.',
  '{1}Đội trực muốn biết sáng đó cần bao nhiêu máy để phục vụ sinh viên vào đúng tám giờ.',
  '{2}Còn phòng tài chính hỏi sao số người dùng gần như đứng yên mà {a}tiền thuê tháng rồi đã hơn một nghìn một trăm đô la.',
  'Bạn có một lượt chạy thử qua năm trạm để trả lời cả hai bên.'],
  'Can we open on time and explain the bill?',tuyen(['calendar','10 days','Until registration',m.lam],['server','08:00','How many servers?',m.luc],['receipt','$1,120.50','Sample monthly bill',m.nau]), 1);

them('goc', 'Chưa sửa gì', [
  'Trước khi chỉnh lịch chạy, bạn cần một tờ nhật trình còn nguyên những chỗ trễ.',
  '{1}Trên máy đã có Node và Redis theo hướng dẫn, cứ chạy bản đầu rồi lưu kết quả cả năm cổng kiểm tra.',
  'Thấy trượt hết thì khoan cài lại máy, đề cố tình để vậy đấy.',
  '{2}Giờ bạn sửa trên bản sao rồi so với {a}kết quả gốc.',
  'Bản đầu in sẵn chữ trượt, nên bạn nhớ viết điều kiện chấm từng cổng dựa trên số đo.'],
  'Save the first run before changing anything',(()=>{const S=sodo();return S.nut('s',345,465,'Starter',{ic:'file-code',w:435,h:250,c:60})+b(1,S.nut('l',1560,465,'First run',{ic:'clipboard-x',m:m.do,w:450,h:250,c:57})+S.day('s','l',{t:'Run unchanged',c:48}))+b(2,chu(365,808,'Edit a copy',m.lam,58)+mt(580,808,1190,808)+md('a',chu(1500,808,'Compare logs',m.luc,58)));})(), 1);

them('dem', 'Đếm đúng người', [
  'Ở trạm đầu, người đếm khách có tính cả nhân viên đi kiểm tra bến mỗi lượt không?',
  '{1}Trong gần mười hai nghìn dòng nhật ký do bài tạo ra, bạn tìm những lần máy tự hỏi dịch vụ còn sống không.',
  'Tách cả những lượt quét tự động lúc ba giờ sáng, rồi đếm lại giờ đông nhất.',
  '{2}Bây giờ thu hẹp tầm nhìn xuống từng khoảng {a}mười giây và so tốc độ tính theo giây.'],
  'Who belongs in the forecast?',chu(960,275,'11,700 events in the sample day',m.lam,62)+b(1,bt('activity',285,490,130,m.nau)+chu(605,490,'Health checks',m.nau,54)+bt('bot',1110,490,130,m.nau)+chu(1440,490,'03:00 scans',m.nau,54))+b(2,chu(483,792,'Busiest hour',m.lam,58)+mt(730,792,1070,792)+md('a',chu(1435,792,'Busiest 10 seconds',m.luc,54))), 2);

them('ghi', 'Cùng lúc ấy', [
  'Trong đám đông vừa đếm, có người chỉ xem phòng, có người muốn đặt luôn.',
  '{1}Bạn khoanh đoạn mười giây đông nhất rồi tính xem bao nhiêu phần trăm yêu cầu trong khoảng ấy cần ghi dữ liệu.',
  '{2}Từ tốc độ đỉnh, dùng mức tăng trưởng đề cho để vẽ ba kịch bản cho năm sau.',
  'Bạn nhớ đánh dấu kịch bản {a}kế hoạch, vì lát nữa chính bạn phải phát tải theo nó.'],
  'Keep the write count inside the same window',truc(260,454,1400,[[0,'Start'],[1,'10 seconds']],{c:49})+b(1,chu(960,328,'Writes / all requests in this interval',m.lam,60))+b(2,chu(960,700,'Next year   ·   1.30× growth factor',m.nau,55)+chu(350,853,'Base',m.lam,60)+md('a',chu(960,853,'Plan',m.luc,68))+chu(1550,853,'Storm',m.nau,60)), 2);

them('doan1', 'Hai lượt thử', [
  'Chuyến sau về sớm hơn, nhưng mình vừa đổi xe vừa bỏ bớt điểm dừng.',
  'Bạn sẽ khen xe mới, khen đường ngắn, hay xin thử lại?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình xin thử lại, giữ nguyên các điểm dừng rồi mới đổi xe.',
  'Xe mới trông nhanh thật đấy, nhưng có khi mình chỉ vừa đo được thời gian tiết kiệm nhờ bỏ qua khách.'],
  'New coach, fewer stops. What should we do next?',cau3(hoiH('bus'),460,['Credit the new coach','Credit the shorter route','Run another test'],2,'buddy/nghi'), 3);

them('tran', 'Tính thử trần', [
  'Vậy mình giữ nguyên tuyến và xem một máy ở cổng hai chạy nhanh đến đâu trên giấy.',
  '{1}Máy có bốn chỗ xử lý song song, mỗi lượt mất ba mươi hai phần nghìn giây.',
  'Đổi ra giây rồi lấy bốn chia cho thời gian ấy, {2}ta được {a}một trăm hai mươi lăm lượt mỗi giây.',
  'Đấy là trần lý thuyết, sinh viên phải chờ bao lâu khi xếp hàng thì phép chia chưa nói.'],
  'A theoretical ceiling says little about the wait',chu(960,273,'One server   ·   4 parallel slots',m.lam,59)+luoi(530,370,860,[[4,m.lam]],{cot:4,n:4})+b(1,chu(960,692,'32 ms = 0.032 seconds',m.nau,63))+b(2,md('a',chu(960,862,'4 / 0.032 = 125 requests per second',m.lam,67))), 3);

them('du', 'Để dư khi nào', [
  'Đề cho mình mốc tám mươi lăm lượt mỗi giây trên một máy.',
  'Ở mốc ấy, thời gian trả lời bắt đầu tăng rõ nhưng vẫn kịp hẹn. Mình gọi đó là điểm đầu gối.',
  '{1}Mất một máy rồi, mỗi máy còn lại vẫn phải chừa ba mươi lăm phần trăm công suất ở mốc ấy.',
  'Vậy ban đầu cần bao nhiêu máy?',
  '{2}Khi tải ổn định, mình lấy số lượt mỗi giây nhân với {a}thời gian trả lời trung bình tính bằng giây.',
  'Định luật Little cho mình số lượt trung bình đang chờ hoặc đang được xử lý.'
],
  'How much room remains after a failure?',chu(960,275,'Given knee   ·   85 requests per second per server',m.lam,56)+b(1,phan(180,402,1560,146,[['Planned work',65,m.lam],['35% spare',35,m.luc]])+chu(960,650,'Each surviving server',m.luc,53))+b(2,md('a',chu(960,857,'Little’s law   ·   Waiting + in service',m.nau,59))), 3);

them('mat', 'Ngay lúc rút xe', [
  'Để thử con số vừa tính, cứ cho khách đến theo lịch dù người trước còn chờ.',
  '{1}Mình hẹn ngắt một máy lúc một phẩy một giây.',
  'Theo đồng hồ máy phát tải, mình đợi thêm năm mươi phần nghìn giây rồi mới tính các lượt gửi từ đó trở đi.',
  'Bạn ghi tỉ lệ thành công và số lượt quá hạn nhé.',
  'Mình còn đo mốc thời gian trả lời bao phủ chín mươi chín phần trăm lượt, gọi là p chín mươi chín.',
  '{2}Còn những lượt {a}đang dở lúc ngắt có nằm trong nhóm ấy không?'],
  'Which requests enter the survival check?',truc(260,495,1400,[[0,'Start'],[1.1/2.4,'Stop at 1.1 s'],[1,'End at 2.4 s']],{c:53})+b(1,bt('server-off',820,320,135,m.do)+chu(1320,325,'Sent from 1.15 s',m.luc,54)+chu(960,747,'Targets   ·   ≥99% OK   ·   0 timeouts   ·   p99 ≤120 ms',m.lam,53))+b(2,md('a',chu(960,889,'What about requests already in progress?',m.nau,53))), 3);

them('gioihan', 'Bến còn chỗ không', [
  'Sang trạm thứ ba, mình muốn gọi thêm xe nhưng phải hỏi bến còn chỗ đỗ không, rồi xem còn đủ tiền thuê không.',
  '{1}Bạn thử tìm hai giới hạn tương ứng từ số kết nối cơ sở dữ liệu và ngân sách một ngày.',
  '{2}Bạn thử kéo dài khoảng nghỉ giữa {a}hai lần thêm bớt máy, rồi đếm số lần thay đổi trong cùng mười sáu phút.'],
  'Can the fleet grow within both limits?',(()=>{const S=sodo();return S.nut('s',960,438,'Fleet size?',{ic:'server',w:390,h:260,c:53})+b(1,S.nut('d',334,438,'Connections',{ic:'database',w:445,h:260,c:52,m:m.nau})+S.nut('f',1586,438,'Daily budget',{ic:'coins',w:445,h:260,c:52,m:m.nau})+S.day('d','s',{})+S.day('f','s',{}))+b(2,chu(960,737,'Replay 16 minutes of demand',m.lam,57)+md('a',chu(960,871,'Count changes as you vary the pause',m.luc,54)));})(), 4);

them('nong', 'Mở cửa lúc tám giờ', [
  'Có đủ chỗ đỗ rồi, bạn vẽ lịch từ một giờ trước đến một giờ sau khi mở đăng ký.',
  '{1}Điền lúc bật thêm máy và lúc nạp trước danh sách phòng từng cơ sở vào bộ nhớ đệm Redis.',
  'Mình thử bỏ riêng bước nạp trước rồi đếm số lần Redis thiếu dữ liệu.',
  'Trong hai giây thử tải, bạn đo lại mốc trả lời cho chín mươi chín phần trăm lượt nhé.',
  '{2}Cuối lịch nhớ hẹn giờ {a}hạ máy, chứ xe thuê theo giờ rất kiên nhẫn đợi mình.'],
  'Test the first arrivals with and without warm data',truc(288,560,1344,[[0,'−60 min'],[.5,'08:00'],[1,'+60 min']],{c:53})+b(1,bt('server',300,363,162,m.lam)+bt('layers',575,363,162,m.nau)+bt('door-open',960,363,162,m.luc)+chu(625,826,'2 s test   ·   Compare misses and p99',m.lam,55))+b(2,bt('power',1632,363,162,m.nau)+md('a',chu(1530,826,'Scale down',m.nau,55))), 4);

them('doan2', 'Đo được gì', [
  'Bạn nén thử danh sách phòng, thấy số byte giảm hẳn.',
  'Vậy bạn vừa đo được tiền tháng sau, lượng dữ liệu bớt đi hay số máy có thể tắt?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chỉ vừa đo được lượng dữ liệu bớt đi trên mẫu này.',
  'Tiền tháng sau nghe hấp dẫn hơn, nhưng còn phải biết khách sẽ hỏi danh sách ấy bao nhiêu lần.'],
  'One compressed list. What have we measured?',cau3(hoiH('file-archive'),460,['Next month’s bill','Bytes saved','Servers to retire'],1,'researcher/ngac'), 5);

them('tien', 'Hai cột nhật trình', [
  'Ở trạm bốn, bạn chia trang nhật trình làm hai cột, một bên ghi số đo, bên kia ghi giả định.',
  '{1}Thử nén danh sách bốn mươi phòng rồi ghi kích thước trước và sau vào bên đo được.',
  '{2}Bên giả định, bạn rà năm khoản ẩn trong hoá đơn mẫu và xem mỗi khoản thuộc về ai.',
  'Đừng biến mục tiêu gắn đủ {a}bốn nhãn thành lời khẳng định đã kiểm hết máy thật nhé.'],
  'Separate measurements from assumptions',chu(505,305,'Measured',m.lam,65)+chu(1405,305,'Modelled',m.nau,65)+'<path d="M960 248 V905" stroke="'+m.xam+'" stroke-width="4" stroke-dasharray="12 12"/>'+b(1,bt('file-archive',505,520,200,m.lam)+chu(505,727,'40 rooms',m.lam)+chu(505,845,'Bytes before and after',m.lam,51))+b(2,bt('tags',1405,520,200,m.nau)+chu(1405,727,'5 hidden charges',m.nau)+md('a',chu(1405,845,'4 required tags',m.nau,51))), 5);

them('bao', 'Lần đầu chuông reo', [
  'Đã biết ai phụ trách, giờ thử xem người ấy nhận tin lúc nào.',
  '{1}Mình tính tiền mỗi tháng cho từng nghìn người dùng hoạt động.',
  'Nếu khoản ấy tăng hơn mười phần trăm so với tháng trước thì mình bật cảnh báo.',
  '{2}Rồi phát lại từng ngày chi tiêu, so lúc báo bất thường với lúc chạm ngưỡng ngân sách tháng.',
  'Nhớ ghi ngày chuông reo {a}lần đầu, kẻo ngày mai chuông lại reo thì mình mất dấu hôm qua.'],
  'Which alert reaches the owner first?',bt('bell',960,341,176,m.nau)+b(1,chu(960,535,'Cost per 1,000 active users rises over 10% in a month',m.lam,59))+b(2,chu(490,714,'Daily anomaly',m.luc,56)+chu(1425,714,'80% of budget',m.nau,56)+md('a',chu(960,873,'Record the first alert day for each',m.lam,55))), 5);

them('cat', 'Thử phương án rẻ', [
  'Trạm cuối có hai phương án thuê xe, một bên muốn bỏ luôn xe dự phòng để được giá thấp.',
  '{1}Bạn mang hoá đơn đã rà ở cổng bốn sang đây, đánh dấu khoản có thể giảm và khoản phải giữ để phục hồi.',
  '{2}Cho hai phương án đón khách với cùng nhịp đến rồi so thời gian chờ và tiền ước tính cho mỗi triệu {a}lượt thành công.',
  'Bạn sẽ bảo vệ lựa chọn của mình bằng số nào?'],
  'Test both proposals at the same arrival rate',tt([['Keep reserves','shield',m.luc],['Load test','timer',m.lam],['Cut reserves','scissors',m.do]],[[2,1,'Plan rate',1],[2,3,'Plan rate',1],[1,2,'Wait and $/1M OK',2,{tra:true}],[3,2,'Wait and $/1M OK',2,{mk:'a'}]],{c:47}), 6);

them('phamvi', 'Quay lại điểm dừng', [
  'Riêng phương án giữ dự phòng, bạn tắt một máy trước lượt thử thứ hai, trong lúc Redis vẫn chạy và có sẵn dữ liệu.',
  '{1}Bạn nhớ chiếc xe về sớm vì chẳng dừng đón ai chứ?',
  'Máy phát tải ở đây cũng chỉ hỏi xem còn phòng nào.',
  '{2}Muốn hứa sinh viên đặt được phòng thì mình còn thiếu phép thử {a}ghi dữ liệu, và cũng chưa biết chuyện gì xảy ra khi Redis ngừng chạy.'],
  'A room lookup stops short of a booking',tuyen(['power','Before run 2','One server off',m.nau],['search','Room lookup','Warm Redis',m.lam],['calendar','Booking','Write test pending',m.do]), 6);

them('kexau', 'Chuyến phát sinh', [
  'Còn một kiểu khách khiến chuyến chạy thử khác xa ngày mở cửa.',
  '{1}Kẻ xấu có thể dùng chương trình tự động gửi dồn những yêu cầu tìm kiếm tốn công xử lý, khiến hệ thống cứ thuê thêm máy.',
  '{2}Bạn giới hạn nhịp hỏi ngay cửa vào và giữ {a}trần số máy đã tính.',
  'Những lượt quét tách ra ở trạm đầu vẫn đáng theo dõi riêng vì mình vẫn phải trả tiền xử lý chúng.'],
  'Filtered traffic can still cost money',(()=>{const S=sodo();return S.nut('b',325,481,'Bots',{ic:'bot',m:m.do,w:400,h:260,c:58})+b(1,S.nut('s',1575,481,'More servers',{ic:'server',m:m.nau,w:454,h:260,c:50})+S.day('b','s',{t:'Costly searches',c:52}))+b(2,chu(485,811,'Limit request rates',m.lam,56)+md('a',chu(1430,811,'Cap server count',m.luc,56)));})(), 7);

them('cty', 'Trước ngày mở tuyến', [
  'Ở công ty, đội vận hành hẹn nhóm sản phẩm rà lại nhật trình từ sớm để còn kịp xin nâng hạn mức nếu cần.',
  '{1}Nhóm sản phẩm giải thích vì sao dự kiến đông hơn, còn bạn trực đưa số đo khi thiếu máy ra đối chiếu.',
  '{2}Sau sự kiện, cả nhóm so dự báo với {a}đỉnh thực tế và tiền cho mỗi triệu lượt thành công để sửa kế hoạch lần sau.'],
  'Review the plan before and after opening',truc(315,526,1290,[[0,'Before'],[.5,'Open'],[1,'After']],{c:54})+b(1,bt('users',315,345,151,m.lam)+chu(510,801,'Growth and failure test',m.lam,53))+b(2,bt('chart-line',1605,345,151,m.luc)+md('a',chu(1430,801,'Actual peak and cost',m.luc,53))), 7);

them('pv', 'Phỏng vấn', [
  'Chị thấy bộ xử lý vẫn khá rảnh, sao em chưa dám nhận thêm khách?',
  '{1}Dạ, em muốn biết có bao nhiêu yêu cầu đang chiếm chỗ để {a}chờ dữ liệu về.',
  'Em sẽ xem hàng đợi và đo thời gian chờ của nhóm chậm nhất trước khi kết luận.',
  '{2}Nếu em bảo cứ nhận vì máy còn rảnh, chị sẽ hỏi ngay những người đang chờ lấy phòng đứng ở đâu.'],
  '“CPU looks idle. Can we take more traffic?”',pvH('cpu','Check requests waiting for data','“Low CPU means spare capacity”',{c:53}), 7);

them('moc', 'Đổi tuyến', [
  'Bây giờ bạn mang cách ghi nhật trình ấy sang đề tài của mình để làm mốc dự án hai.',
  '{1}Chẳng hạn, với hệ thống thi, bạn sẽ tìm đoạn đông nhất lúc sinh viên nộp bài và tính tiền theo lượt nộp.',
  '{2}Hãy dùng số đo của chính bạn để nối dự báo với {a}số máy, lịch tăng giảm và bảng chi phí.',
  'Đổi mỗi tên tuyến thì hành khách vẫn đang đi nhầm trường đấy.'],
  'Use evidence from your own project',tuyen(['route','Your service','Choose an event',m.lam],['file-pen','Exam example','Peak submissions',m.nau],['clipboard-check','Your plan','Capacity and cost',m.luc]), 8);

them('bt', 'Nộp nhật trình', [
  'Bạn lưu kết quả trước và sau khi sửa từng cổng nhé.',
  'Mỗi lần chạy, mình ghi cả hệ điều hành và phiên bản Node.',
  'Thử bỏ riêng bước nạp trước xem cổng nào đổi kết quả.',
  'Rồi mình thử ba thay đổi cùng lúc nhé.',
  'Ở cổng hai mình chỉ giữ hai máy, cổng ba bỏ nạp trước, còn cổng năm chọn phương án cắt cả phần dự phòng.',
  'Bạn xem ba cổng nào trượt rồi khôi phục cấu hình để kiểm lại cả năm nhé.',
  'Cuối cùng bạn tự chấm hồ sơ, nhắm đủ mười điểm nhé.',
  'Mình đánh dấu phiên bản có đủ kế hoạch, mã đã sửa và bằng chứng qua cả năm cổng.'],
  'Submit a trial run someone else can verify',viec('Milestone 2   ·   Aim for 10/10',['Save both runs and versions','Test cold Redis, then 3 changes together','Tag the plan, code and evidence'],'coder/viet'), 8);

them('tom', 'Trước khi trả xe', [
  'Lần này mình lật tờ nhật trình ra, thấy đủ cả giờ đón khách lẫn những chỗ chưa kịp thử.',
  'Bạn nhớ {1}đếm đúng lúc đông, {2}thử mất máy và {3}chuẩn bị trước giờ mở cửa.',
  'Khi tính tiền thì {4}so trên những lượt đã làm xong.',
  'Sang chương ba, mình cùng xem chuyện gì xảy ra lúc đông khách nhất nhé.',
  'Vì sao chỉ một người bấm thử lại liên tục cũng khiến cả hàng chờ dài thêm?'],
  'Keep a record of what the trial proves',tom4([['users','Demand','Peak window',m.lam,m.nenLam],['server','Capacity','Lose a server',m.cam,m.nenCam],['timer','Readiness','Warm up early',m.nau,m.nenCam],['coins','Cost','Per success',m.luc,m.nenLuc]],'coder/mung','Next: Inside a spike').replaceAll('font-size="38"','font-size="44"'));
