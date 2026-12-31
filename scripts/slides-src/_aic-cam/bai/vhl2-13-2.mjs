import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 13.2 — Hai màn phụ đề. Số lấy từ: goc/vhl-13-2.vi.txt, lịch gửi và hai lượt chạy mẫu.
export const meta={so:'13.2',slug:'13-02-chay-tai',web:'vhl-13-2-chay-tai',ten:'Chạy giờ cao điểm: tải, một lần deploy canary và một migration ngay trong lúc có lưu lượng',en:'Run the peak: load, a canary deploy and a live migration under traffic',icon:'🎬',moc:'Bản mới giữa giờ cao điểm',sau:'13.3 · Buổi diễn tập có bấm giờ',chuong:CH[13],
  bar:[['captions','Two screens'],['chart-column','Peak'],['timer','Minute table'],['split','Canary'],['pause','Hold or stop'],['table','Live migration'],['search','Evidence'],['flag','Your turn']],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','index']],
  hoi:['Tỷ lệ cài cho bản mới có đúng bằng tỷ lệ lượt đặt?','Phải đếm riêng các lượt đặt.','Mỗi mã thứ tư mới có lượt ghi, trong khi việc chia nhóm lại phụ thuộc mã.']};
const cap=(x,y,s,col=m.xam,c=56)=>T(x,y,s,{m:col,c,giua:true});
const screen=(x,name,line,col)=>hop(x,290,700,370,{n:'#222838',v:col,day:10})+bt('captions',x+350,398,125,'#fff')+cap(x+350,555,line,'#fff',72)+cap(x+350,735,name,col,58);

them('on', 'Một góc khán phòng', [
  'Đúng giờ mở màn, một bạn ở dãy ghế bên trái kéo tay mình hỏi sao diễn viên cứ tự giới thiệu mãi.',
  'Mình nhìn sang màn phụ đề bên phải, câu chuyện đã đi được một đoạn rồi.',
  'Hoá ra màn bên trái vẫn chiếu câu đầu tiên, mà đó lại là màn vừa đổi chương trình.',
  'Khi LabFlow đang đông người đặt phòng, làm sao biết có nên cho thêm người dùng bản mới?'],
  bia('Still on\nline one', 'A release during peak traffic',bt('captions',1460,350,240,m.nau)+nv('translator/lo',1460,945,400)));

them('man', 'Ngồi thử cả hai bên', [
  'Người điều khiển phụ đề thử hỏi cả hội trường xem ai còn đọc được chữ.',
  '{1}Đa số giơ tay, kể cả bạn bên trái, vì chữ vẫn rõ lắm, chỉ có điều chẳng chịu đổi.',
  '{2}Mình xin xem {a}cùng một câu ở cùng một thời điểm trên hai màn.',
  'Lúc ấy mới thấy bên phải đã tới lời chào tạm biệt mà bên trái vẫn còn rất vui được gặp bạn.'],
  'Compare the same line on both screens', screen(140,'Trial screen','Hello!',m.do)+b(1,bt('hand',960,465,150,m.cam))+b(2,screen(1080,'Original screen','Goodbye!',m.lam)+md('a',cap(960,860,'Same cue, different words',m.nau,66))), 1);

them('tach', 'Giữ nguyên hai thứ còn lại', [
  'Muốn tìm đúng nguyên nhân, mình không đổi cả máy chiếu lẫn tập phụ đề ngay lúc khán giả ùa vào.',
  '{1}Với LabFlow, trước hết bạn chạy riêng một lượt tăng tải để biết khi đông thì hệ thống ra sao.',
  '{2}Lần khác thử đưa bản mới vào, rồi {3}dành một lần riêng để {a}đổi cấu trúc dữ liệu khi vẫn có người gọi.',
  'Tốn thêm thời gian, nhưng mình biết phải so với lần nào.'],
  'Separate the tests while traffic keeps flowing', cap(960,270,'Traffic in every run',m.nau,60)+[ ['Load only',m.xam],['Release',m.lam],['Schema change',TIM] ].map(([t,col],i)=>b(i+1,cap(380,420+i*210,t,col,52)+truc(710,465+i*210,1030)+[4,12,24,24,6].map((v,j)=>hop(760+j*194,465+i*210-5*v,115,5*v,{n:col,r:6})).join('')+(i===2?md('a',bt('table',1750,790,95,col)):''))).join(''), 1);

them('dinh', 'Nhịp gọi mỗi giây', [
  'Ta bắt đầu với lượt chạy đầu tiên, lúc chưa ai thay gì cả.',
  '{1}Đến đỉnh, cứ mỗi giây bãi tập lên lịch hai mươi bốn lượt xem phòng.',
  '{2}Cứ bốn lượt xem thì thêm một lượt đặt, lấy hai mươi bốn chia bốn ra sáu.',
  '{3}Cộng thêm một lượt kiểm tra nữa là {a}ba mươi mốt lượt mỗi giây, nên chỉ đếm lượt xem thì mình đánh giá thấp lượng việc phải làm.'],
  'Peak traffic includes bookings and checks', cap(960,280,'Planned calls per second',m.nau,62)+b(1,luoi(145,395,640,[[24,m.lam]],{cot:6,n:24})+cap(465,885,'24 lookups',m.lam))+b(2,cap(1300,435,'24 / 4 = 6 bookings',m.luc,62))+b(3,cap(1300,605,'+ 1 check',TIM,62)+md('a',cap(1300,805,'31 calls/s',m.nau,85))), 2);

them('nam', 'Năm phút trên máy gửi', [
  'Giữ nhịp ấy một phút, lấy ba mươi mốt nhân sáu mươi được {1}một nghìn tám trăm sáu mươi lượt.',
  '{2}Trong hai lần chạy của bài lab, cả hai phút cao nhất đều ghi được {a}đúng số đó, kể cả lượt lỗi.',
  '{3}Bạn so cả đoạn đi lên lẫn đoạn hạ xuống với lịch định gửi nhé.',
  'Mấy cột này giúp kiểm máy gửi, chưa nói được sinh viên đặt phòng có suôn sẻ hay không.'],
  'Check all five minutes against the schedule', cap(400,275,'Lab attempts',m.lam,60)+b(1,cap(1310,275,'31 × 60 = 1,860',m.nau,66))+cdung([['Min 1',360,m.lam],['Min 2',960,m.lam],['Min 3',1860,m.nau],['Min 4',1860,m.nau,'a'],['Min 5',510,m.lam]],{tu:2,mot:true,y:785,h:380,c:46,cn:52})+b(3,cap(960,921,'Compare with scheduled traffic',m.luc,46)), 2);

them('doan1', 'Phút đầu thiếu dòng', [
  'Phút đầu dự kiến có ba trăm sáu mươi lượt, nhưng tệp của bạn ít dòng hơn, những dòng đã có đều đẹp.',
  'Bạn công bố đạt mục tiêu, tìm lượt còn thiếu hay tính luôn phần thiếu là lỗi máy chủ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tìm phần thiếu trước, vì có thể chính máy gửi chưa theo kịp lịch.',
  'Chấm đạt thì bỏ quên người đang chờ, còn đổ cho máy chủ thì chưa có bằng chứng.'],
  'Fewer than 360 rows in minute one. Now what?', cau3(hoiH('file-search'),460,['Declare success','Investigate the gap','Blame the server'],1,'coder/nghi'), 2);

them('phut', 'Lượt vắt qua ranh phút', [
  'Có câu phụ đề bắt đầu trước lúc đổi cảnh, sang cảnh sau mới hết.',
  '{1}Một lượt đặt cũng có thể vắt qua hai phút như thế, mình xếp nó vào {a}phút bắt đầu ở bên gọi.',
  '{2}Chờ lấy đủ kết quả rồi đối chiếu tổng với tệp gốc, giữ cả lỗi đường truyền dù chẳng nhận được mã trả lời.',
  'Nếu bỏ mấy lượt về muộn thì bảng lại đẹp nhờ chính những người phải chờ lâu.'],
  'Keep late finishes in their starting minute', truc(210,710,1490,[[.25,'First minute'],[.75,'Next minute']],{c:56})+'<path d="M955 245 V705" stroke="#888" stroke-width="7" stroke-dasharray="18 15"/>'+b(1,mt(535,515,1350,515,'',m.lam)+md('a',cap(535,380,'Started here',m.lam,64))+cap(1350,380,'Finished here',TIM,60))+b(2,cap(960,895,'Keep transport errors too',m.nau,56)), 3);

them('nhom', 'Nhìn từng màn', [
  'Trong từng phút, mình tách lượt gọi theo việc sinh viên làm và nhãn phiên bản nhận được.',
  'Lượt nào thiếu nhãn thì mình vẫn giữ, để riêng vào nhóm chưa biết.',
  '{1}Cùng phút cao điểm, so lượt đặt bên mới với {a}lượt đặt bên cũ, chứ so với lượt xem phòng thì dễ nhầm.',
  '{2}Mỗi bên mình ghi tổng lượt, số lượt tốt và tỷ lệ đạt.',
  '{3}Rồi mình xem chín mươi lăm phần trăm lượt mất bao nhiêu mili giây trở xuống.',
  'Nhóm trống thì ghi chưa có bằng chứng.'],
  'Compare versions at the same load', bang2(['Same minute','Original','Trial'],[['Booking','Old build','New build',m.lam,['a',1]],['Compare','Good / total','Good / total',m.luc],['Latency','p95 in ms','p95 in ms',TIM]],{tu:1,chia:[.34,.33,.33],c:54,cao:570}).replaceAll('font-size="40"','font-size="46"')+cap(960,855,'No version label? Keep as unknown',m.nau,48)+b(3,cap(960,925,'Empty group? No evidence',m.xam,46)), 3);

them('canary', 'Chiếu thử ở một bên', [
  'Giờ mới đến lúc đổi chương trình chiếu phụ đề ở một bên khán phòng.',
  '{1}Đưa một phần lưu lượng sang bản mới để quan sát trước khi mở rộng, đó là cách phát hành {a}canary.',
  '{2}Trong bãi tập, hai nhãn phiên bản đều dùng chung một kho và mình có thể bật lỗi riêng bên mới.',
  'Còn nếu dùng LabFlow, bạn giữ mã nhận diện của cả hai bản dựng thật để tra lại.'],
  'A canary sends some traffic to a trial version', (()=>{const S=sodo();return S.nut('r',310,560,'Traffic',{loai:'lb',w:360,h:250,c:56})+S.nut('o',935,370,'Original',{loai:'app',w:420,h:245,c:60})+S.day('r','o')+b(1,S.nut('n',935,780,'Canary',{loai:'app',w:420,h:245,m:TIM,c:60,mk:'a'})+S.day('r','n',{m:TIM}))+b(2,S.nut('d',1580,560,'Shared DB',{loai:'db',w:430,h:260,c:54})+S.day('o','d')+S.day('n','d')+cap(1580,855,'Simulated builds',m.nau,48));})(), 4);

them('doan2', 'Tỷ lệ đặt thật', [
  'Bạn chọn tỷ lệ cho bản mới rồi nhìn thấy rất nhiều lượt xem đã đi qua đó.',
  'Tỷ lệ lượt đặt bên mới chắc chắn bằng mức đã chọn, luôn cao hơn hay phải đếm riêng mới biết?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình đếm riêng vì chương trình chỉ đặt phòng ở mỗi mã thứ tư.',
  'Nút chỉnh tỷ lệ đâu có hứa sẽ chia đều từng loại việc cho mình.'],
  'Does the configured share apply to bookings?', cau3(hoiH('percent'),460,['An exact match','Always higher','Count bookings separately'],2,'buddy/ngac'), 4);

them('ma', 'Các mã được chọn', [
  'Mình đánh dấu những lượt đặt trên một đoạn ngắn để bạn đếm thử nhé.',
  '{1}Cứ đến mã thứ tư thì có thêm lượt đặt, còn mức mình chọn cho bản mới là mười phần trăm.',
  '{2}Bãi tập lấy {a}phần dư khi chia mã cho một trăm, rồi chọn bản mới nếu phần dư nhỏ hơn mười.',
  'Trong ba mã có dấu, bạn thấy mấy lượt đặt vào bản mới?',
  '{3}Có hai lượt đấy, mã bốn và mã tám, còn mã mười hai vẫn vào bản cũ.'],
  'Which bookings reach the trial version?',
  cap(960,270,'Lookup IDs',m.lam,62)+Array.from({length:12},(_,i)=>so(i+1,190+i*139,410,55,m.lam)).join('')+
  b(1,cap(315,560,'Booking IDs',m.luc,56)+[4,8,12].map(n=>bt('bookmark',190+(n-1)*139,560,110,m.luc)).join('')+cap(960,728,'Trial setting: 10%',TIM,60))+
  b(2,md('a',cap(960,800,'Trial if ID mod 100 < 10',TIM,60)))+
  b(3,[4,8,12].map(n=>cap(190+(n-1)*139,650,n<10?'Trial':'Original',n<10?TIM:m.lam,46)).join('')+cap(960,905,'2 of 3 bookings reach the trial',m.luc,58)), 4);

them('cty', 'Ai quyết định mở rộng', [
  'Ở công ty, trước khi phát hành, nhóm ghi cách quay lại, ai quyết định mở tiếp và cần thấy bằng chứng gì.',
  '{1}Mẫu ít thì có thể giữ nguyên tỷ lệ để quan sát, nhưng phải định trước {a}lúc nào thì hết thời gian chờ.',
  '{2}Đặt sai phòng cần một giới hạn riêng, vì chờ thêm cũng có nghĩa là thêm người có thể gặp lỗi.',
  'Nếu cả bản cũ xấu đi, người quyết định còn phải xem lại những gì hai bên dùng chung.'],
  'Set the decision rules before rollout', cap(960,275,'Decision owner and minimum evidence',m.lam,60)+b(1,den(300,385,420,'vang')+cap(710,480,'Small sample',m.nau)+md('a',cap(710,630,'Set a deadline',m.nau)))+b(2,den(1120,385,420,'do')+cap(1520,480,'Wrong room',m.do)+cap(1520,630,'Safety limit',m.do)+cap(960,890,'Both worse? Check shared dependencies',m.xam,48)), 5);

them('moc', 'Câu cuối của màn thử', [
  'Bạn ra hiệu ngừng chiếu bên trái rồi, nhưng câu phụ đề đang hiện còn phải chạy nốt.',
  '{1}Khi thử bản mới chạy bình thường rồi thử lúc có lỗi, bạn ghi mốc quan sát đầu tiên và lúc quyết định.',
  '{2}Sau đó tìm lúc {a}lượt cuối trên bản mới kết thúc, kể cả khi nó bắt đầu từ trước quyết định dừng.',
  'Nhớ giữ tiêu chí ban đầu để sau này mình không vô tình đổi đề khi chấm bài.'],
  'A stop decision and the last finish can differ', truc(260,610,1400,[],{c:48})+b(1,bt('eye',300,450,155,m.lam)+cap(300,710,'First sign',m.lam)+bt('pause',960,450,155,m.nau)+cap(960,710,'Decision',m.nau))+b(2,bt('flag',1590,450,155,m.luc)+md('a',cap(1590,710,'Last finish',m.luc))+mt(700,322,1590,322,'Last trial request',TIM,{dy:-73,c:46})+cap(960,880,'Preserve the original stop rules',TIM,54)), 5);

them('cot', 'Thêm chỗ ghi chú', [
  'Trở lại tập phụ đề, giờ mình thêm chỗ ghi chú bên cạnh mỗi câu mà chương trình chiếu cũ vẫn đọc được.',
  '{1}Với bảng đặt phòng, bạn thử thêm cột cho phép để trống khi các lượt gọi vẫn tới.',
  'Thay đổi cấu trúc dữ liệu như thế gọi là migration.',
  '{2}Mình cho chương trình cũ {a}đọc lại lượt đặt trước đó rồi thử ghi tiếp mà không điền cột mới.'],
  'Can the old program still read and write?', (()=>{const S=sodo();return S.nut('a',370,505,'Old build',{loai:'app',w:480,h:295,c:64})+hop(1100,250,690,450,{n:m.nenLam,v:m.lam})+cap(1445,330,'Bookings',m.lam,62)+cap(1445,465,'ID and room',m.lam,52)+b(1,cap(1445,615,'Optional note',TIM,54))+b(2,md('a',mt(1070,365,645,365,'Read',m.luc,{dy:-62,c:54}))+mt(645,580,1070,580,'ID + room',m.lam,{dy:-62,c:54})+cap(960,835,'Verify old bookings and new writes',m.luc,62));})(), 6);

them('index', 'Tìm câu theo phòng', [
  'Nếu liên tục phải tìm câu có tên phòng, mình muốn có mục tra theo phòng ngay trong tập phụ đề.',
  '{1}Trong bãi tập, tạo mục tra như vậy là tạo chỉ mục thật trên SQLite.',
  '{2}Trong lúc bận tạo, chương trình có thể {a}chậm trả lời những lượt khác, nên bạn so thời gian ngay trước và sau lệnh.',
  'Bảng nhỏ chạy nhanh chưa cho biết bảng lớn trên PostgreSQL sẽ phải chờ bao lâu.'],
  'Building an index can delay live calls', tt([['Caller','user',m.nau],['Service','server',m.lam],['SQLite','database',m.luc]],[[1,2,'Before',0],[2,3,'Build by_room',1],[1,2,'Live request',2],[2,1,'Possible delay',2,{m:m.do,tra:true,mk:'a'}],[1,2,'After',2]],{c:50}), 6);

them('kiem', 'Đèn báo đã xong', [
  'Nhìn cờ báo đã có chỉ mục cũng giống nhìn thấy mục tra ở cuối tập phụ đề.',
  '{1}Nó chưa cho biết lúc thêm mục ấy có câu nào bị bỏ qua hay chương trình có dùng tới nó không.',
  '{2}Trên LabFlow, bạn ghi thời gian chờ khoá, các thao tác hỏng và kiểm tra chỉ mục có hợp lệ không.',
  'Rồi xem {a}kế hoạch truy vấn để biết máy đã chọn cách tìm nào.'],
  'A schema flag cannot tell you the waiting time', bt('table',350,450,230,m.lam)+cap(350,675,'Index exists',m.lam)+b(1,bt('timer',960,450,230,m.nau)+cap(960,675,'Waits and errors',m.nau))+b(2,bt('search',1540,450,230,m.luc)+md('a',cap(1540,675,'Query plan',m.luc))+cap(960,875,'Check validity before trusting the flag',m.xam,56)), 6);

them('kexau', 'Đúng chữ sai ý', [
  'Còn một cách qua mặt người chỉ kiểm xem màn có hiện chữ hay không.',
  '{1}Nếu kẻ xấu điều khiển được bản thử, họ có thể trả đúng mã phòng kèm một số đếm sai mà phép kiểm sơ bộ vẫn cho qua.',
  '{2}Bạn cần {a}đối chiếu số ấy với những lượt đặt đã ghi nhận.',
  'Bãi tập chưa quản lý sức chứa nên mình cũng chưa thể lấy kết quả này để bảo đảm phòng không quá chỗ.'],
  'A plausible reply can hide a wrong count', tt([['Trial','split',TIM],['Checker','search',m.lam],['Bookings','database',m.luc]],[[1,2,'Room and count',1],['ghi',2,'Fields present',1,{}],[2,3,'Check recorded rows',2,{mk:'a'}],[3,2,'Count differs',2,{tra:true,m:m.do}]],{c:46}), 7);

them('pv', 'Phỏng vấn', [
  'Cả hai bản cùng chậm khi đông người, em có mở rộng luôn vì bản mới chẳng kém bản cũ không?',
  '{1}Em sẽ đối chiếu với giới hạn đã viết và xem {a}lượt đặt ở cùng mức tải trong lần chưa thay gì.',
  'Nếu chưa đủ bằng chứng, em giữ tỷ lệ trong hạn cho phép rồi quyết theo kế hoạch.',
  '{2}Hai bản chậm như nhau vẫn có thể cùng trễ hẹn. Sinh viên bên nào cũng phải chờ.'],
  '“Both versions slowed down. Roll forward?”', pvH('gauge','Compare with the peak before rollout','“Equally slow is fine”',{c:53}), 7);

them('bt', 'Ba lần chạy', [
  'Đến lượt bạn, chạy một đợt cao điểm rồi đối chiếu tổng từng phút với tệp gốc.',
  'Trong lần thử phát hành, bạn ghi trước ngưỡng dừng rồi so tỷ lệ lượt đặt thực tế lúc bình thường và lúc có lỗi.',
  'Cuối cùng, khi vẫn có người gọi, thử thêm cột rồi tạo chỉ mục, ghi mốc riêng cho từng việc.',
  'Mỗi lần nhớ lưu hồ sơ dưới tên khác, kẻo kết quả mới nhất cũng là kết quả duy nhất.'],
  'Keep evidence from each run', viec('Use a fresh filename each time',['Reconcile the peak by minute','Log trial shares and decisions','Time both schema changes'],'coder/viet'), 8);

them('tom', 'Hai bên cùng đọc được', [
  'Giờ hai bên khán phòng đã đọc được cùng một câu, mình mới yên tâm chuyển cảnh.',
  '{1}Kiểm máy gửi có theo kịp lịch rồi {2}so cùng một việc giữa hai phiên bản.',
  '{3}Giữ tiêu chí dừng đã chọn và {4}thử cho bản cũ đọc và ghi khi đổi cấu trúc.',
  'Nhưng nếu đang diễn mà máy chính bỗng ngừng trả lời, bạn mất bao lâu để nhận ra và phục hồi?'],
  'When should the next group see the change?', tom4([['timer','Traffic','Check the pace',m.lam,m.nenLam],['split','Versions','Same journey',m.luc,m.nenLuc],['pause','Decision','Stop rules',m.do,m.nenDo],['table','Schema','Old reads and writes',m.nau,m.nenCam]],'coder/mung','Next: timed drill').replaceAll('font-size="38"','font-size="44"'), 8);
