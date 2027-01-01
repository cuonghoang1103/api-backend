import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.6 — Đổi bản mới mà không rơi yêu cầu nào. Số lấy từ: goc/fa-10-6.vi.txt (switch.py, leave.py, three_states.py, try_it.py)
export const meta={so:'10.6',slug:'10-06-doi-ban-khong-roi',web:'fa-10-6-doi-ban-khong-roi',ten:'Đổi bản mới mà không rơi khách nào',en:'Zero-downtime releases',icon:'🔁',moc:'Đổi xe',sau:'11.1 · Phòng chat có trí nhớ',chuong:CH[10],
bar:[['refresh-cw','Stop, start'],['users','One by one'],['git-compare','Two trucks'],['hand','Say goodbye'],['radio','Never ends'],['table','Two columns'],['shield','Known hole'],['flag','Practice']],
hoi:['Bản mới đã sẵn sàng rồi mới tắt bản cũ, sao vẫn có hai khách bị từ chối?','Lúc bản cũ vừa tắt, ô cửa đang nghĩ gì?','Bản cũ nên báo trước cho ai?'],lienKet:[['Deploy VPS','cuongthai.com/courses/deploy-vps','reload']]};

them('on', 'Xe cũ đi, xe mới chưa tới', [
  '“Khoan, xe chạy mất rồi hả? Tôi còn cầm tiền trên tay mà!” Hàng khách đứng chưng hửng giữa vỉa hè.',
  'Nhóm bán hàng muốn đổi sang chiếc xe mới. Họ cho xe cũ lăn bánh trước, rồi mới gọi xe mới tới.',
  'Đưa bản mới lên máy chủ kiểu ấy thì khách cũng gặp đúng cảnh này.', 'Phim này mình đổi xe ngay giữa lúc đông mà không ai phải đứng chờ, và mình sẽ đếm thật để chứng minh.'
], bia('The old truck left.\nThe new one is late.','Zero-downtime releases',bt('truck',1420,370,320,m.nau)+bt('clock-alert',1690,340,150,m.do)+nv('builder/ngac',1450,945,370)));

them('tatbat', 'Tắt rồi bật, và cái hố ở giữa', [
  'Bài chữ thuê bốn vị khách chăm chỉ, hỏi liên tục không nghỉ, rồi đổi bản. {1}Cách đầu tiên ai cũng nghĩ ra: tắt bản cũ, {2}bật bản mới.',
  '{3}Giữa hai việc đó là hơn một giây trống. {a}Bốn trăm lẻ một lần hỏi gặp cửa đóng.',
  'Ứng dụng này chỉ cần một giây để dậy. Ứng dụng lớn có khi hai mươi giây, đủ để khách mở trang của đối thủ.'
], 'Stop, then start: a gap in the middle',
  truc(130,720,1640,[],{})+T(950,790,'time',{c:50})+b(1,khuc(130,400,1640,190,0,.38,'version 1',m.nau))+b(2,khuc(130,400,1640,190,.66,1,'version 2',m.luc))+b(3,`<rect data-hinh="1" x="760" y="400" width="444" height="190" rx="14" fill="${m.nenDo}" stroke="${m.do}" stroke-width="5" stroke-dasharray="18 14"/>`+T(982,515,'nobody',{c:58,m:m.do})+md('a',T(982,335,'401 turned away',{c:66,m:m.do}))+T(982,650,'over 1 s',{c:50,m:m.do})), 1);

them('tungcai', 'Thay từng người một', [
  'Cách thứ hai: trên xe có nhiều người làm thì thay từng người. {1}Uvicorn gọi một worker mới vào, {2}chờ nó sẵn sàng, rồi mới cho một worker cũ về.',
  '{3}Làm vậy tới hết. Kết quả: {a}không ai bị từ chối.',
  'Cách này đơn giản, đủ dùng cho một máy chủ nhỏ.', 'Nhưng khi bộ thư viện cũng đổi thì nó chịu, mà muốn lùi lại cũng phải đi thêm một vòng.'
], 'Rolling restart: one new in, one old out',
  b(1,doimay(110,310,440,420,2,{cot:1,moi:[],m:m.nau,chu:(i)=>'v1'})+T(330,800,'old, old',{c:52}))+b(2,ten(590,520,720,520,{day:13})+T(970,275,'one in, one out',{c:52,m:m.cam})+doimay(750,310,440,420,2,{cot:1,moi:[0],m:m.nau,chu:(i)=>i===0?'v2':'v1'})+T(970,800,'new, old',{c:52}))+b(3,ten(1230,520,1360,520,{day:13})+doimay(1390,310,440,420,2,{cot:1,moi:[0,1],m:m.nau,chu:()=>'v2'})+T(1610,800,'new, new',{c:52})+md('a',T(960,915,'0 turned away',{c:66,m:m.luc}))), 2);

them('haixe', 'Hai chiếc xe đậu cạnh nhau', [
  'Cách thứ ba là đem hẳn xe mới tới đậu cạnh xe cũ. {1}Ô cửa phía trước biết cả hai xe, {2}và cứ hỏi từng xe đã sẵn sàng chưa.',
  '{3}Xe mới sẵn sàng thì ô cửa đưa khách sang. {a}Xe cũ còn nguyên đó, nên muốn lùi lại chỉ là quay đầu.',
  'Người trong nghề gọi kiểu này là xanh lam và xanh lục. Hai màu thôi, chứ xe sơn màu gì cũng chạy.'
], 'Blue-green: two full versions behind one gate',
  (()=>{const S=sodo();return S.nut('k',250,560,'Guests',{ic:'users',w:320,h:230,c:60,m:m.nau})+b(1,S.nut('g',800,560,'Gate',{ic:'store',w:340,h:230,c:66,m:m.cam})+S.day('k','g',{day:12})+S.nut('b',1500,360,'Version 1',{ic:'truck',w:480,h:240,c:62,m:m.lam,mk:'a'})+S.nut('n',1500,760,'Version 2',{ic:'truck',w:480,h:240,c:62,m:m.luc}))+b(2,S.day('g','b',{m:m.lam,day:10,net:'16 14'})+T(1110,340,'ready?',{c:50,m:m.lam})+T(1110,825,'ready?',{c:50,m:m.luc}))+b(3,S.day('g','n',{m:m.luc,day:14}))})(), 3);

them('doan1', 'Xe mới xong rồi, tắt xe cũ', [
  'Xe mới đã sẵn sàng, ô cửa đã nhận ra nó. Giờ mình tắt ngang xe cũ, không nói gì với ai.',
  'Bốn vị khách vẫn đang hỏi không ngơi. Lần này có bao nhiêu lần bị từ chối?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Hai. Ít thật, nhưng chưa phải số không, và hai vị khách ấy đâu có quan tâm bạn đã cố gắng cỡ nào.'
], 'The new one is ready. We just stop the old one.',
  cau3(hoiH('git-compare'),460,['Zero','Two','A few hundred'],1,'cuongmini/ngac'), 3);

them('thoang', 'Ô cửa chưa kịp biết', [
  'Hai lần ấy rơi ở đâu? {1}Xe cũ đi rồi, {2}mà ô cửa chưa kịp hỏi lại, nên trong một thoáng nó {a}vẫn tưởng xe cũ còn đó.',
  '{3}Nó đưa khách tới chỗ trống, và khách nhận mã năm không hai.',
  'Như bạn chuyển nhà mà quên nhắn người giao hàng. Anh ấy vẫn chạy tới địa chỉ cũ, bấm chuông, rồi đứng tần ngần.'
], 'For a moment the gate still believes in the old one',
  tt([['Guest','user',m.nau],['Gate','store',m.cam],['Version 1','truck',m.lam]],[['ghi',3,'gone',1,{m:m.do}],['ghi',2,'still on my list',2,{mk:'a'}],[1,2,'GET',3],[2,3,'here is a guest',3,{m:m.do}],[2,1,'502',3,{m:m.do,tra:1}]],{c:52,bw:440}), 3);

them('chao', 'Chào trước rồi hãy đi', [
  'Cách chữa rất lễ phép. {1}Xe cũ báo chưa sẵn sàng trước, dù nó vẫn làm việc ngon lành.',
  '{2}Ô cửa thấy vậy thì thôi không đưa khách mới tới. {3}Xe cũ làm nốt mấy món đang dở, {a}rồi mới tắt máy.',
  'Chuyện không nhận thêm mà vẫn làm cho xong có tên là rút dần. Đây là lần hiếm hoi nói dối về sức khoẻ mà được khen.'
], 'Leave the list first, leave the house later',
  truc(430,770,1360,[],{})+T(1110,840,'time',{c:50})+T(90,400,'version 1',{c:56,a:'start',giua:true,m:m.lam})+T(90,610,'version 2',{c:56,a:'start',giua:true,m:m.luc})+khuc(430,340,1360,120,0,.4,'serving',m.lam)+khuc(430,550,1360,120,.05,.3,'starting',m.nhat)+khuc(430,550,1360,120,.3,.4,'',m.luc)+b(1,`<path data-hinh="1" d="M974 290 V730" stroke="${m.do}" stroke-width="7" stroke-dasharray="16 12"/>`+T(974,265,'“not ready”',{c:56,m:m.do}))+b(2,khuc(430,550,1360,120,.4,1,'every new guest',m.luc))+b(3,khuc(430,340,1360,120,.4,.68,'finishing',m.cam)+md('a',T(1400,418,'then stop',{c:56,a:'start',m:m.nau}))), 4);

them('ketqua', 'Đếm lại bốn cách', [
  'Đặt bốn lần thử cạnh nhau. {1}Tắt rồi bật: bốn trăm lẻ một lần bị từ chối. {2}Thay từng worker: không.',
  '{3}Hai bản, tắt ngang: hai. {4}Hai bản, chào trước: {a}không.',
  'Chỉ thêm một giây lịch sự mà con số về không. Lịch sự trong nghề này đo được, và nó rẻ tới mức không làm thì hơi kỳ.'
], 'Guests turned away, four ways to switch',
  (()=>{const N=['Stop, start','One by one','Just stopped','Goodbye first'],V=[401,0,2,0],C=[m.do,m.luc,m.cam,m.luc];return [0,1,2,3].map(i=>b(i+1,cdung(N.map((t,j)=>j===i?[t,V[i],C[i],i===3?'a':undefined]:['',.0001,m.luc]),{tu:0,y:830,h:480,max:401,c:64,cn:52,sf:(v)=>v===.0001?'':v}))).join('')})(), 4);

them('reload', 'Đồ nghề ngoài đời', [
  'Với Nginx thật, bạn sửa danh sách phía sau rồi bảo nó nạp lại. {1}Nó {a}để các câu trả lời đang dở chạy nốt.',
  '{2}Trong Kubernetes thì tin sắp đi và lệnh dừng được phát cùng lúc, dễ rơi khách.', 'Uvicorn có sẵn một cờ cho chuyện đó: nhận lệnh dừng rồi vẫn tiếp khách thêm năm giây.',
  'Tên cờ là lame duck, con vịt què. Nghe tội nghiệp, mà con vịt ấy cứu được khối người.'
], 'The same idea in Nginx and Kubernetes',
  term(90,225,1740,620,'two everyday tools',m.lam,[{b:1,s:'«l:# Nginx: edit the upstream list, then»'},{b:1,s:'«v#a:nginx -s reload»'},'',{b:2,s:'«l:# Kubernetes: keep serving 5 s after the signal»'},{b:2,s:'uvicorn main:app «v:--timeout-lame-duck 5»'}],{c:58,cach:96}), 4);

them('doan2', 'Vị khách không chịu về', [
  'Uvicorn vốn chờ các câu trả lời đang dở rồi mới dừng. Bản báo cáo mất hai giây thì được làm cho xong.',
  'Nhưng có một vị khách đang mở bảng trực tiếp, thứ chảy mãi không có hồi kết. Bạn không đặt hạn nào cả. Bản cũ ở lại bao lâu?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tới khi có người giết nó. Vị khách ấy không làm gì sai, chỉ là không ai bảo khi nào thì hết chuyện.'
], 'A live stream never ends. When does the old one stop?',
  cau3(hoiH('radio'),460,['After about 2 seconds','When the guest gets bored','Only when somebody kills it'],2,'translator/ngac'), 5);

them('han', 'Đặt hạn cho lời tạm biệt', [
  'Bài chữ đo thật. {1}Báo cáo hai giây thì xong trong hai giây, có hạn hay không cũng vậy.',
  '{2}Bảng trực tiếp không có hạn thì kéo tới giây thứ tám, lúc bị giết. {3}Đặt hạn ba giây thì {a}đúng ba giây là dừng.',
  '{4}Vị khách xem bảng bị cắt, nhưng trình duyệt tự nối lại và gặp ngay bản mới. Có khi họ chỉ thấy màn hình chớp một cái.'
], 'Short work finishes, endless work gets a deadline',
  term(90,225,1740,520,'uv run leave.py',m.nau,[{b:1,s:'/v1/report                2 s  «x:"all rows"»'},{b:1,s:'/v1/report  deadline 3    2 s  «x:"all rows"»'},{b:2,s:'/v1/live                  «d:8 s»  killed'},{b:3,s:'/v1/live    deadline 3    «v#a:3 s»  cut'}],{c:58,cach:100})+b(4,o2(90,780,1740,150,'--timeout-graceful-shutdown 3','',m.luc,{c:60,ic:'timer'})), 5);

them('nguoigiet', 'Người đi giết phải kiên nhẫn', [
  'Còn một cái đồng hồ nữa, nằm ngoài ứng dụng. {1}Docker gửi lệnh dừng, rồi chờ một lúc, {2}hết giờ là giết thẳng tay.',
  '{3}Vậy thời gian chờ của Docker {a}phải dài hơn hạn bạn đặt cho Uvicorn.',
  'Đặt ngược thì hạn của bạn thành vô nghĩa: đang gói nốt ổ bánh cuối đã bị kéo ra khỏi xe, tay còn cầm túi giấy.'
], 'The killer must wait longer than your deadline',
  (()=>{const X=t=>330+t*42;return truc(330,730,1440,[],{})+T(90,390,'Uvicorn',{c:56,a:'start',giua:true,m:m.luc})+T(90,580,'Docker',{c:56,a:'start',giua:true,m:m.do})+b(1,khuc(330,520,1440,120,0,30/34.3,'waits: stop_grace_period 30 s',m.nhat)+T(X(0),800,'stop',{c:52,a:'start'}))+b(2,tron('skull',X(30)+66,580,60,m.do)+T(X(30)+40,800,'30 s',{c:52,m:m.do}))+b(3,md('a',khuc(330,330,1440,120,0,3/34.3,'3 s',m.luc))+T(X(3)+40,410,'finished long before',{c:54,a:'start',m:m.luc}))})(), 5);

them('bang', 'Hai xe, một kho đồ', [
  'Hai bản chạy cạnh nhau thì vẫn dùng một cơ sở dữ liệu. Bản hai muốn đổi tên cột người nhận.',
  '{1}Giữ bảng cũ: bản một chạy, bản hai hỏng. {2}Đổi hẳn sang cột mới: bản hai chạy, bản một hỏng.',
  '{3}Chỉ khi bảng {a}có cả hai cột thì cả hai bản cùng chạy. Như hai người bạn cùng phòng, muốn yên thì cứ để hai cái kệ.'
], 'Only the wide table works for both versions',
  bang2(['Table','Version 1','Version 2'],[['Old column','ok','500',m.nau],['New column only','500','ok',m.cam],['Both columns','ok','ok',m.luc,['a',0]]],{tu:1,chia:[.44,.28,.28],c:60}).replaceAll('font-size="40"','font-size="46"'), 6);

them('batuoc', 'Rộng ra trước, thu hẹp sau', [
  'Vậy thứ tự là thế này. {1}Trước hết mở rộng bảng, thêm cột mới.', '{2}Rồi mới đưa mã mới lên, và bản mới {a}ghi cả hai cột để còn đường lùi. Một việc nền chép các hàng cũ sang cột mới.',
  '{3}Vài tuần sau, khi không ai cần lùi nữa, mới bỏ cột cũ.',
  'Bước đổi bảng chạy đúng một lần, tách riêng khỏi lúc khởi động. Bốn worker mà cùng nhào vào đổi một cái bảng thì vui phải biết.'
], 'Expand, release, and contract weeks later',
  (()=>{const S=sodo();return b(1,S.nut('a',330,400,'1. Expand',{ic:'columns-2',w:480,h:280,c:62,m:m.lam,p:'add the column',cp:48}))+b(2,S.nut('b',960,400,'2. Release',{ic:'rocket',w:480,h:280,c:62,m:m.luc,p:'write both',cp:48,mk:'a'})+S.day('a','b',{day:13}))+b(3,S.nut('c',1590,400,'3. Contract',{ic:'scissors',w:480,h:280,c:62,m:m.cam,p:'drop the old one',cp:48})+S.day('b','c',{day:13,net:'18 14'})+T(1275,615,'weeks later',{c:54,m:m.cam}))})()+b(1,term(90,700,1740,240,'step 1, run once, before the release',m.lam,['ALTER TABLE parcels «x:ADD COLUMN receiver_name text»;','ALTER TABLE parcels ALTER COLUMN receiver «v:DROP NOT NULL»;'],{c:50,cach:76})), 6);

them('laai', 'Báo xong mà vẫn xe cũ', [
  'Có cái bẫy này rất đau: nhật ký báo xong, trang vẫn chạy, bạn vui vẻ đóng máy. Mà ngoài kia vẫn là bản cũ.',
  '{1}Vậy cho ứng dụng tự khai nó là ai, kèm mã của lần sửa đặt vào lúc dựng.', '{2}Bước cuối cùng của mỗi lần đưa lên là {a}hỏi bản đang trả lời, rồi so với bản mình vừa đưa.',
  'Khớp thì mới được khoe. Không khớp thì may mà bạn hỏi trước khi khách hỏi.'
], 'Ask the live app who it is',
  (()=>{const S=sodo();return b(1,S.nut('w',400,420,'I just released',{ic:'rocket',w:600,h:280,c:58,m:m.lam,p:'commit A',cp:50})+S.nut('l',1500,420,'GET /v1/version',{ic:'radio-tower',w:660,h:280,c:58,m:m.nau,p:'commit ?',cp:50}))+b(2,md('a',T(935,440,'same?',{c:72,m:m.do}))+o2(150,680,780,220,'Same: done','',m.luc,{c:62,ic:'check'})+o2(990,680,780,220,'Different: old version','',m.do,{c:58,ic:'triangle-alert'}))})(), 6);

them('kexau', 'Tám tiếng biết trước cái lỗ', [
  'Kẻ xấu cũng đọc lịch sử sửa mã của bạn, nhất là với dự án mở.', '{1}Mười giờ sáng hắn thấy một dòng: sửa lỗi thiếu kiểm quyền ở đường hoàn tiền.',
  '{2}Sáu giờ chiều bản vá mới lên. {3}Suốt {a}tám tiếng, hắn biết chính xác cái lỗ nằm ở đâu, do chính bạn chỉ cho.',
  '{4}Và nếu bản cũ còn đậu cạnh bản mới thì cái lỗ cũng còn đậu ở đó.'
], 'The commit tells him exactly where to look',
  truc(200,650,1500,[],{})+b(1,tron('git-commit-horizontal',260,650,56,m.cam)+T(260,780,'10:00',{c:58})+T(110,330,'fix: missing permission check on /v1/refunds',{c:56,a:'start',m:m.cam}))+b(2,tron('rocket',1560,650,56,m.luc)+T(1560,780,'18:00',{c:58}))+b(3,khuc(330,480,1160,120,0,1,'',m.do)+md('a',T(910,560,'8 hours, hole known',{c:58,m:'#fff'})))+b(4,T(960,905,'Old version still running = hole still open',{c:58,m:m.do})), 7);

them('phong', 'Vá trước, giải thích sau', [
  'Cách phòng cho bản vá bảo mật thì khác ngày thường. {1}Đưa lên trước, rồi mới viết lời giải thích.',
  '{2}Đường đưa lên phải ngắn, một lệnh, vài phút, {a}và được tập vào những ngày yên ả.',
  '{3}Tắt bản cũ ngay, lần này không lịch sự nữa.', '{4}Rồi khoá luôn đường lùi về nó, kẻo ai đó tốt bụng quay lại bản hôm qua là mời cái lỗ về theo.'
], 'A security fix follows different manners',
  [['rocket','Release first, explain later',m.luc],['timer','One command, rehearsed on quiet days',m.lam,'a'],['power-off','Stop the old version at once',m.do],['lock','Block the way back to it',m.cam]].map(([ic,t,c,k],i)=>b(i+1,o2(190,235+i*172,1540,152,t,'',c,{c:60,ic,mk:k}))).join(''), 7);

them('cty', 'Đổi xe thành chuyện nhàm chán', [
  'Ở nhóm Sao Mai, đưa bản mới lên là việc chán nhất tuần, và họ tự hào vì thế.',
  '{1}Bản mới bật lên, có vài giây để báo sẵn sàng. {2}Sẵn sàng thì bản cũ chào rồi đi.', '{3}Không sẵn sàng thì {a}tắt bản mới, bản cũ chạy tiếp như chưa có gì.',
  'Khách không hay biết trong cả hai trường hợp. Hồi hộp thì để dành cho bóng đá.'
], 'A failed release should change nothing',
  (()=>{const S=sodo();return b(1,S.nut('n',330,540,'New version',{ic:'truck',w:480,h:260,c:58,m:m.lam,p:'ready in time?',cp:48}))+b(2,S.nut('y',1300,340,'Yes: old says goodbye',{w:940,h:200,c:60,m:m.luc,p:'then it stops',cp:50})+S.day('n','y',{m:m.luc,day:13}))+b(3,S.nut('x',1300,740,'No: stop the new one',{w:940,h:200,c:60,m:m.cam,p:'the old one never noticed',cp:50,mk:'a'})+S.day('n','x',{m:m.cam,day:13}))})(), 8);

them('pv', 'Phỏng vấn: đổi bản giữa giờ', [
  '“Em đưa bản mới lên giữa giờ đông khách thế nào để không ai thấy lỗi?”',
  '{1}“Dạ, em bật bản mới trước, chờ nó sẵn sàng. Rồi {a}cho bản cũ ra khỏi danh sách trước, làm nốt việc dở, rồi mới tắt.”',
  '“Nếu lần đó có đổi tên cột trong bảng?”',
  '{2}“Dạ, em thêm cột mới trước, ghi cả hai cột, vài tuần sau mới bỏ cột cũ. Lúc nào cũng còn đường lùi.”'
], '“How do you release at the busiest hour?”',
  pvH('repeat','Ready first, off the list, finish, then stop','“Rename the column and restart quickly”'), 8);

them('bt', 'Bốn lần đưa lên, hai lần hỏng', [
  'Bạn viết lớp cửa hàng: bật bản mới ở chỗ trống, chờ nó sẵn sàng, đổi khách sang, rồi tắt bản cũ.',
  'Bài thử có bốn bản: hai bản tốt, một bản không bao giờ sẵn sàng, một bản bật lên là ngã.',
  'Khách vẫn hỏi suốt lúc đó, và số lần bị từ chối phải là không.', 'Nhớ xoá tờ giấy báo nghỉ của lần trước, kẻo người mới vừa tới đã bị đuổi về.'
], 'Four releases, two broken, nobody turned away',
  viec('release.py',['Shop.bring_out(app) → True or False','Not ready in 4 s? Keep the old one','turned away: 0'],'coder/viet'), 8);

them('tom', 'Khách chẳng hay biết gì', [
  '{1}Bản mới sẵn sàng trước, bản cũ ra khỏi danh sách, rồi mới tắt. {2}Đặt hạn cho việc dừng, và người đi giết chờ lâu hơn hạn đó.', '{3}Bảng thì rộng ra trước, thu hẹp sau. {4}Cuối cùng, hỏi xem ngoài kia đang là bản nào.',
  'Xe đã đóng gói, có khoá, có ô cửa, có sổ, và đổi được giữa trưa.',
  'Đồ nghề đủ cả rồi. Giờ gom hết lại để dựng một thứ người ta dùng thật: một phòng chat nhớ được bạn vừa nói gì.'
], 'Nobody in the queue noticed',
  tom4([['repeat','Order','ready, list, stop',m.luc,m.nenLuc],['timer','Deadline','3 s, killer waits',m.do,m.nenDo],['columns-2','Expand first','contract later',m.lam,m.nenLam],['radio-tower','Who are you?','/v1/version',m.cam,m.nenCam]],'coder/mung','Next: a chat').replaceAll('font-size="38"','font-size="44"'), 8);
