import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../vhl.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 11.3 — Mười ô thảm trong võ đường. Số lấy từ: goc/vhl-11-3.vi.txt
export const meta={so:'11.3',slug:'11-03-mau-ben',web:'vhl-11-3-mau-ben',ten:'Mẫu bền vững được chứng minh bằng thí nghiệm: timeout, thử lại có jitter, cầu dao, vách ngăn',en:'Resilience patterns proven by experiment: timeouts, retries with jitter, circuit breakers, bulkheads',icon:'🥋',moc:'Giữ chỗ cho ai',sau:'11.4 · Tải cộng lỗi',chuong:CH[11],
 bar:[['grid-2x2','Mats'],['timer','Timeout'],['repeat','Retries'],['shuffle','Jitter'],['power','Breaker'],['columns-2','Bulkhead'],['shield','Limits'],['flag','Practice']],lienKet:[],hoi:['Bớt lượt gọi là bớt người gặp lỗi à?','Có thể họ bị từ chối ngay từ đầu.','Đếm cả lượt đi và số người lỡ việc.']};
const line=(x,y,t,color=m.xam,c=56)=>T(x,y,t,{m:color,c,giua:true});
const mats=(x,y,size,used,checks=0)=>Array.from({length:10},(_,i)=>{const X=x+i%5*size,Y=y+Math.floor(i/5)*size;const busy=i<used,ok=i>=10-checks,color=busy?m.cam:ok?m.luc:'#ccc';return hop(X,Y,size-12,size-12,{n:busy?m.nenCam:ok?m.nenLuc:'#fafafa',v:color,r:12})+(busy||ok?bt(busy?'hourglass':'check',X+size/2-6,Y+size/2-6,size*.55,color):'')}).join('');

them('on', 'Thảm kín mà chẳng ai tập', [
  'Mười hai giờ trưa, bạn ôm đai bước vào võ đường, thấy kín cả mười ô thảm mà chẳng ai tập.',
  'Ai cũng đang đứng chờ thầy xem giúp một động tác mới.',
  'Sáu đứa mình chỉ muốn ôn bài cũ mà cũng đành đứng ngoài tập nhìn.',
  'Ở LabFlow, mình sẽ thử bốn cách xử lý khi phần gợi ý gặp trục trặc.',
  'Trong hai phép thử, mình còn đếm xem bao nhiêu bạn vẫn xem được phòng đã đặt.'],
  bia('Ten full mats','Four tests for a slow service',mats(1220,255,100,10)+nv('tutor/lo',1460,945,425)));

them('giu', 'Mười chỗ đi đâu', [
  'Một ô thảm giống một chỗ làm việc trong ứng dụng, chẳng hạn một kết nối đang được mượn.',
  '{1}Ngay khi đồng hồ bắt đầu đếm, mười lượt xin gợi ý đã giữ hết chỗ để đợi dịch vụ phía sau trả lời.',
  '{2}Khi đồng hồ chỉ nhịp ba, {a}sáu lượt xem phòng đã đặt cùng tới.',
  'Mỗi lượt xem phòng chỉ cần một nhịp. Còn lượt xin gợi ý cần tới mười hai nhịp.',
  'Trong mô phỏng này, cả sáu lượt xem đều bị từ chối ngay vì hết chỗ, dù bộ xử lý có thể còn rảnh.'],
  'Waiting for suggestions blocks booking checks',
  mats(145,330,190,0)+b(1,mats(145,330,190,10)+line(610,285,'Suggestions · 12 ticks',m.nau)+line(610,830,'Tick 0 · 10 waiting',m.nau))+b(2,line(1480,285,'Checks · 1 tick each',m.lam)+luoi(1230,390,490,[[6,m.do]],{cot:3,n:6})+md('a',line(1480,830,'Tick 3 · 6 turned away',m.do))), 1);

them('han', 'Một lượt dài bao lâu', [
  'Thầy bấm giờ cho từng lượt, tính luôn cả lúc chờ bước lên thảm.',
  '{1}Ví dụ LabFlow có năm trăm phần nghìn giây, đã mất một trăm hai mươi để lấy kết nối.',
  '{2}Chừa tám mươi để dựng và gửi câu trả lời, {3}mình còn {a}ba trăm cho tất cả các lần gọi đi.',
  'Mức trần cho thời gian đợi gọi là hạn chờ, hay timeout.'],
  'The whole operation shares one deadline',
  line(960,295,'Total · 500 ms',m.lam,68)+phan(145,455,1630,160,[['Get · 120',120,m.nau,1],['All attempts · 300',300,m.lam,3],['Send · 80',80,m.luc,2]],{c:46})+b(3,md('a',line(960,800,'500 − 120 − 80 = 300 ms',m.lam,75))), 2);

them('nhip', 'Hết giờ trả thảm', [
  'Thử đặt hạn hai nhịp, mỗi nhịp trong lab là một trăm phần nghìn giây.',
  '{1}Mười lượt gợi ý vốn cần mười hai nhịp, giờ đến nhịp hai thì bị huỷ và trả chỗ ngay.',
  '{2}Vì thế cả sáu lượt tới ở nhịp ba đều kịp xem phòng, {a}mười bạn xin gợi ý vẫn lỡ việc.',
  'Mình cứu được nhóm đến sau mà chưa làm thầy dạy nhanh hơn chút nào.'],
  'Release at tick 2 to make room at tick 3',
  truc(210,610,1500,[[0,'Start'],[.5,'Tick 2'],[.75,'Tick 3'],[1,'Tick 4']],{c:48})+b(1,phan(210,380,750,145,[['10 waiting',2,m.cam]])+md('a',line(510,845,'10 still miss out',m.do)))+b(2,phan(1335,380,375,145,[['6 checks',1,m.luc]])+line(1435,845,'6 finish',m.luc)), 2);

them('doan1', 'Đã trả chỗ chưa', [
  'Bạn nghe chuông hết giờ, nhưng người trên thảm vẫn đang buộc lại đai.',
  'Ngoài mô phỏng, bên gọi đã thôi chờ thì chắc chắn có chỗ, chắc chắn hết chỗ hay cần xem việc còn chạy?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Phải xem việc còn chạy vì bên kia có thể chưa nhận tín hiệu huỷ.',
  'Trả chỗ ngay là giả định của lab, đem ra ngoài phải đo lại.'],
  'The caller stopped waiting. Is the slot free?',
  cau3(hoiH('timer-off'),460,['Definitely free','Definitely occupied','Check active work'],2,'builder/nghi'), 2);

them('lai', 'Cả lớp cùng quay lại', [
  'Bây giờ thầy bảo ai chưa được hướng dẫn thì lát nữa quay lại, và cả lớp cùng nhìn một chiếc đồng hồ.',
  '{1}Trong phép thử mới, một trăm người cùng gọi lúc đầu, gặp lỗi thì gửi lại, gọi là thử lại.',
  '{2}Ai cũng đợi đúng một nhịp, {3}rồi đợi thêm đúng một nhịp nữa.',
  'Dịch vụ nhận {a}ba trăm lượt, trật tự đến mức lần nào cũng đông như nhau.'],
  'Identical waits bring the whole class back',
  cdung([['Tick 0',100,m.lam],['Tick 1',100,m.cam],['Tick 2',100,m.cam]],{tu:1,h:420,c:56,cn:52})+b(3,md('a',line(960,265,'100 + 100 + 100 = 300 calls',m.nau,62))), 3);

them('som', 'Hết lượt quá sớm', [
  'Tiếc nhất là lúc thầy rảnh thì chẳng còn ai, bạn nhìn đồng hồ nhé.',
  '{1}Trong bài thử, mỗi người được gọi nhiều nhất ba lần nên hết nhịp hai là cả lớp đã dùng hết lượt.',
  '{2}Đến {a}nhịp bốn dịch vụ mới trả lời được, lúc ấy chẳng còn ai hỏi nữa.',
  'Thành ra đủ một trăm người thất bại dù chỉ cần quay lại muộn hơn là có cơ hội.'],
  'All fixed retries finish before recovery',
  truc(230,600,1460,[[0,'0'],[.25,'1'],[.5,'2'],[.75,'3'],[1,'4']],{c:50})+b(1,[230,595,960].map(x=>tron('x',x,425,83,m.do)).join('')+line(595,825,'All attempts spent',m.do))+b(2,tron('check',1690,425,83,m.luc)+md('a',line(1490,825,'Ready at tick 4',m.luc))), 3);

them('lech', 'Rút thăm giờ quay lại', [
  'Thầy bèn cho mỗi bạn rút thăm xem phải đợi bao nhiêu nhịp mới được quay lại.',
  '{1}Lần đầu rút từ một đến năm, {2}lần sau từ một đến mười, tính từ lần vừa gặp lỗi.',
  'Nới dần khoảng đợi như thế gọi là lùi dần.',
  'Còn phần {a}ngẫu nhiên giúp các bạn bớt quay lại cùng lúc có tên là jitter.'],
  'Draw a new wait after each failure',
  line(960,270,'Ticks since the latest failure')+b(1,lo(165,410,785,155,5,5,m.lam,{o:['1','2','3','4','5'],c:55})+line(1370,485,'First retry',m.lam))+b(2,lo(165,650,1570,155,10,10,m.cam,{o:Array.from({length:10},(_,i)=>String(i+1)),c:55})+md('a',line(960,890,'Draw again for the next retry',m.nau))), 4);

them('dinh', 'Đếm đợt đông nhất', [
  'Khi đếm đợt quay lại đông nhất, mình bỏ lần gọi đầu vì hôm nào cả lớp cũng tới đông đủ.',
  '{1}Lịch cố định có lúc một trăm lượt thử lại cùng nhịp.',
  '{2}Trong lần mô phỏng dùng cả lùi dần lẫn độ lệch ngẫu nhiên, đỉnh còn {a}hai mươi sáu.',
  '{3}Tổng cộng có hai trăm sáu mươi mốt lượt gọi và bốn người vẫn thất bại.'],
  'Compare retry peaks after the initial wave',
  bieudo([['Fixed',100,'100',m.do],['Backoff + jitter',26,'26',m.luc,'a']],{x:615,w:915,y:300,cao:425,c:52})+line(960,255,'Most retries in one tick')+b(3,line(960,845,'261 calls in all · 4 users still fail',m.lam,64)), 4);

them('tang', 'Ai đang thử lại', [
  'Bốn người vẫn lỡ vì rút thăm đâu bảo đảm lần cuối sẽ trúng lúc thầy rảnh.',
  'Mà lab còn chưa đặt hạn chung, ngoài đời mình chỉ thử lại khi còn giờ và thao tác lặp được an toàn.',
  '{1}Nếu cổng vào gọi ba lần, {2}mỗi lần ứng dụng lại gọi ba lần thì bên dưới có thể nhận tới {a}chín lượt.',
  'Với lệnh ghi, mình giữ nguyên khoá chống trùng.'],
  'Three attempts at each layer can mean nine calls',
  (()=>{const S=sodo();return S.nut('g',300,570,'Gateway',{ic:'split',w:380,h:240,c:52})+b(1,[0,1,2].map(i=>S.nut('a'+i,935,325+i*250,'Attempt '+(i+1),{w:380,h:157,c:48,m:m.lam})+S.day('g','a'+i)).join(''))+b(2,[0,1,2].map(i=>mt(1150,325+i*250,1320,325+i*250)+luoi(1350,262+i*250,375,[[3,m.do]],{cot:3,n:3})).join('')+md('a',line(1540,920,'3 × 3 = 9',m.do,48)))})(), 4);

them('ngat', 'Tạm ngừng nhận', [
  'Nếu thầy báo bận suốt buổi, người phụ trách có thể đứng ngay lối vào xin cả lớp tạm nghỉ.',
  '{1}Trong phần mềm, bộ phận xét kết quả gần đây để cho qua hay chặn lại có tên là cầu dao.',
  '{2}Khi đóng thì cho qua, còn trong thí nghiệm này, sau {a}năm lần lỗi liên tiếp nó mở và từ chối nhanh.',
  'Mở ở đây nghĩa là ngắt, nên mình không gửi thêm việc cho bên đang lỗi.'],
  'Open the circuit after five failed calls',
  line(960,280,'Calls to an unavailable service')+b(1,bt('power',295,510,180,m.lam)+mt(450,510,1430,510,'Closed · calls pass',m.lam,{c:52,dy:-72})+bt('server-off',1600,510,175,m.do))+b(2,luoi(140,720,575,[[5,m.do]],{cot:5,n:5})+md('a',line(1240,780,'5 failures · open and refuse',m.do))), 5);

them('doan2', 'Ai vẫn lỡ buổi', [
  'Một trăm người lần lượt đến, thầy vẫn bận và chẳng có ai dạy thay.',
  'Cầu dao mở sau năm lượt lỗi thì có năm người, chín mươi lăm người hay cả trăm người không học được?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cả trăm nhé, vì những người bị từ chối ngay cũng chưa học được động tác nào.',
  'Năm chỉ là số lượt thật sự đến chỗ thầy.'],
  '100 callers, 5 failures, then fast refusals',
  cau3(hoiH('users'),460,['5 people','95 people','100 people'],2,'buddy/ngac'), 5);

them('thu', 'Tập lại từng ít một', [
  'Thí nghiệm dừng ở đó, còn ngoài đời làm sao biết thầy đã rảnh?',
  '{1}Sau một quãng nghỉ, mình cho vài lượt thăm dò đi qua, trạng thái ấy gọi là nửa mở.',
  '{2}Phải thử {a}đúng việc từng hỏng, vì đọc được gợi ý cũ chưa chứng tỏ dịch vụ đã chạy lại.',
  '{3}Khi đủ bằng chứng để đóng cầu dao, mình vẫn theo dõi nhóm đầu tiên quay lại.'],
  'Probe the operation that failed',
  tt([['Breaker','power'],['Service','server',m.luc]],[['ghi',1,'Rest',0],[1,2,'Limited probes',1],[2,1,'Fresh result',2,{tra:true,mk:'a'}],[1,2,'Watch returning traffic',3]],{c:52}), 5);

them('chia', 'Kẻ vạch trên thảm', [
  'Có cách khác chẳng cần đoán lúc thầy rảnh, là kẻ vạch trên thảm từ đầu buổi.',
  '{1}Mình giới hạn phần tập động tác mới ở bốn ô, cách chia sức phục vụ ấy gọi là vách ngăn.',
  '{2}Trong lab chỉ bốn lượt gợi ý được vào, sáu lượt bị từ chối, nên {a}sáu lượt xem phòng vẫn có chỗ.',
  'Mười người xin gợi ý đều lỡ, kể cả bốn người được vào.'],
  'Reserve space before suggestions can take it',
  line(960,285,'10 slots · no timeout in this test')+mats(145,410,150,10)+line(510,830,'Shared · 0 checks',m.do)+b(1,mats(1060,410,150,4))+b(2,mats(1060,410,150,4,6)+md('a',line(1430,830,'Cap 4 · 6 checks',m.luc))), 6);

them('rong', 'Đừng báo hết phòng', [
  'Bị từ chối ngay ở cửa, bạn muốn nghe thầy đang bận hay nghe mình bảo cả võ đường chẳng có gì để học?',
  '{1}Khi hết chỗ cho gợi ý, ứng dụng trả danh sách rỗng kèm dấu báo {a}tính năng đang gặp trục trặc.',
  '{2}Nhờ dấu ấy, giao diện tránh báo nhầm là hết phòng.',
  'Muốn khẳng định còn phòng thì mình vẫn phải kiểm tra lại.'],
  'An empty suggestion list can mean two things',
  (()=>{const S=sodo();return S.nut('r',355,565,'Empty list',{w:460,h:250,c:58,ic:'list'})+b(1,S.nut('d',1430,375,'Suggestions unavailable',{w:735,h:235,c:50,ic:'triangle-alert',m:m.nau,mk:'a'})+S.day('r','d',{t:'Flag set',c:46}))+b(2,S.nut('e',1430,770,'No rooms left?',{w:735,h:235,c:56,ic:'search',m:m.lam})+S.day('r','e',{t:'Verify first',c:46}))})(), 6);

them('nhieu', 'Vạch này của ai', [
  'Vạch sơn chỉ có hiệu lực trong một phòng tập, sang phòng bên cạnh lại có một vạch riêng.',
  '{1}Nếu mỗi tiến trình cho tối đa bốn lượt gợi ý cùng chạy, {2}mười tiến trình có thể gửi tới {a}bốn mươi lượt đồng thời.',
  'Ở công ty, đội phụ trách dịch vụ phía sau còn phải dành sức cho bên gọi khác.',
  'Mình đem tổng ấy đi hỏi trước khi mở thêm phòng.'],
  'A local cap adds up across processes',
  doimay(135,255,1650,375,10,{cot:5})+b(1,line(960,720,'4 slots per process',m.lam))+b(2,md('a',line(960,875,'10 × 4 = 40 concurrent calls',m.nau,68))), 7);

them('cty', 'Thử chỗ thứ năm', [
  'Đội ứng dụng có một cách kiểm vạch sơn mà chẳng cần gọi cả lớp đến.',
  '{1}Bạn giữ bốn lượt đọc chưa xong, rồi xem lượt thứ năm có báo gợi ý tạm ngừng mà {a}không gọi xuống dưới không.',
  '{2}Cho một lượt đang giữ báo lỗi, đợi xử lý xong rồi thử đưa lượt mới vào.',
  'Nếu không vào được thì có thể mình quên trả thảm khi có lỗi.'],
  'Check admission and release separately',
  lo(200,295,990,180,4,4,m.cam)+b(1,bt('ban',1350,385,130,m.do)+md('a',line(1600,385,'5th call',m.do))+line(960,570,'One read fails and releases its slot'))+b(2,lo(200,685,990,180,4,3,m.cam)+mt(1550,775,1225,775,'',m.luc)+line(1660,775,'New',m.luc)), 7);

them('kexau', 'Ai cho vào lại', [
  'Nếu ai đứng ngoài cũng tự nhận mình là người vào thử thì lúc nào thầy cũng có cả lớp thăm dò.',
  '{1}Kẻ xấu có thể tìm cách ép cầu dao đóng lại hoặc dùng hết lượt thử lại của người khác.',
  '{2}Mình để {a}dịch vụ tự chọn lượt thăm dò và kiểm xem yêu cầu bên ngoài có ép được nó đổi trạng thái không.',
  '{3}Phần thử lại thì giới hạn theo bên gọi và từng thao tác.'],
  'Keep probe decisions inside the service',
  hang([['users','Outside requests','Cannot force a reset',m.do],['shield','Probe control','Service only',m.luc,'a'],['repeat','Retry limits','Per caller and operation',m.lam]],{tu:1,c:56,cp:50}), 7);

them('pv', 'Phỏng vấn', [
  'Dịch vụ đang quá tải, em có cho gọi lại không?',
  '{1}Em xem lỗi có thoáng qua không và các tầng đã thử mấy lần rồi.',
  'Nếu thao tác lặp được an toàn và {a}còn đủ giờ, em giới hạn số lần, cho lệch nhịp rồi đo tải phát sinh.',
  '{2}Nếu cứ thử đến khi được thì chính các lượt thử lại có thể khiến dịch vụ bận mãi.'],
  '“Would you retry during overload?”',
  pvH('timer','Safe to repeat? Time left?','“Retry until it works.”'), 8);

them('bt', 'Đổi lịch tập', [
  'Bạn thử vẽ mười ô thảm, giới hạn gợi ý ở bốn rồi dự đoán số lượt xem phòng được vào.',
  'Sau đó cho dịch vụ hồi phục ở nhịp hai, chạy lại lịch cố định và đếm cả lượt gọi lẫn số người thất bại.',
  'Cuối cùng chọn một bảng phụ của LabFlow, chia chỗ cho nó và viết lời nhắn lúc hết phần được dùng.'],
  'Move recovery earlier and run the test again',
  viec('Redraw the practice floor',['Predict checks with a cap of 4','Recover at tick 2 and count failures','Write a message for a full panel'],'coder/viet'), 8);

them('tom', 'Cuộn thảm', [
  'Cuộn thảm thôi, {1}hết giờ phải kiểm có ai trả chỗ chưa, {2}quay lại thì lệch nhịp và còn đủ thời gian mới thử.',
  '{3}Cầu dao cho bên đang lỗi được nghỉ, còn {4}vách ngăn giữ chỗ cho nhóm khác.',
  'Nếu buổi trưa chỉ có vài người đến tập thì mình có thấy hết tác dụng của những vạch sơn ấy không?',
  'Bài sau mình thử cùng một lỗi lúc vắng và lúc đông.'],
  'Count who still gets to train',
  tom4([['timer','Timeout','Check release',m.lam,m.nenLam],['shuffle','Jitter','Spread retries',m.cam,m.nenCam],['power','Breaker','Pause calls',m.do,m.nenDo],['columns-2','Bulkhead','Reserve slots',m.luc,m.nenLuc]],'coder/mung','Next: load + faults').replaceAll('font-size="38"','font-size="44"'), 8);
