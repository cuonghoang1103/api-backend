import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 13.3 — Đặt trần, và từ chối cho tử tế. Số lấy từ: goc/fa-13-3.vi.txt (evening.py, door.py, wall.py, again.py, try_it.py)
export const meta={so:'13.3',slug:'13-03-tu-choi-tu-te',web:'fa-13-3-tu-choi-tu-te',ten:'Quán hết bàn, xin lỗi khách',en:'Set a ceiling, and refuse politely',icon:'🚪',moc:'Nói không',sau:'13.4 · Trước và sau',chuong:CH[13],
bar:[['newspaper','In the paper'],['printer','One evening'],['table','Three houses'],['door-open','The door'],['brick-wall','The last wall'],['alarm-clock','Come back when'],['user-x','Five seats'],['flag','Practice']],
hoi:['Đông quá thì cứ nhận hết, ai chờ được thì chờ, không tốt sao?','Khách chờ tối đa bao lâu thì bỏ về?','Một giây. Vậy bát phở nấu xong ở giây thứ hai là cho ai?'],lienKet:[['System Design','cuongthai.com/courses/system-design','canhcua'],['Redis','cuongthai.com/courses/redis','cty']]};

them('on', 'Ông chủ không biết nói không', [
  'Quán phở lên báo. Mười cái bàn, hai trăm người xếp hàng, và ông chủ thì hiền quá, không nỡ từ chối ai.',
  'Ông nhận hết, nấu theo đúng thứ tự. Bát phở của vị khách đầu hàng ra lò thì ông ấy đã về nhà, ăn mì gói, đánh răng xong.',
  'Bếp đỏ lửa cả buổi tối, và gần như chẳng ai được ăn. Lòng tốt mà thiếu một câu xin lỗi thì mệt vậy đó.'
], bia('Ten tables,\n200 guests','Set a ceiling, and refuse politely',bt('door-open',1420,370,320,m.nau)+bt('users',1690,340,150,m.do)+nv('buddy/lo',1450,945,370)));

them('buoitoi', 'Dựng lại buổi tối ấy', [
  'Bài chữ dựng quán bằng mã. {1}Năm máy in nhãn, mỗi nhãn năm phần trăm giây, vậy nhiều nhất một trăm nhãn mỗi giây.',
  '{2}Tám mươi người mỗi giây thì êm ru, quán nào cũng phục vụ đủ.', '{3}Rồi {a}hai trăm người mỗi giây kéo tới, và ai chờ quá một giây là cúp máy.',
  'Cạnh đó có vài người chỉ hỏi hàng tới đâu rồi. Họ chẳng cần nhãn nào, nhớ họ nhé.'
], '5 printers × 20 per second = 100. No more',
  b(1,doimay(110,250,560,250,5,{cot:5,m:m.lam,chu:()=>''})+T(390,570,'5 printers',{c:58,m:m.lam})+T(390,640,'0.05 s each',{c:50}))+b(2,cdung([['at first',80,m.luc],['',0.001,m.luc]],{x:850,y:860,w:960,h:560,max:200,c:64,cn:52,tran:100,trant:'can do: 100',sf:()=>''})+T(1090,740,'80 / s',{c:54,m:'#fff',giua:true}))+b(3,cdung([['',0.001,m.do],['then',200,m.do,'a']],{x:850,y:860,w:960,h:560,max:200,c:64,cn:52,sf:v=>v>1?v+' / s':''})), 2);

them('doan1', 'Năm trăm bốn mươi tám nhãn', [
  'Quán không có trần, hai trăm người mỗi giây, trong năm giây. Máy in chạy hết công suất, ra năm trăm bốn mươi tám nhãn.',
  'Bao nhiêu nhãn có người còn đứng đó để nhận?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Một trăm sáu mươi ba. Hai phần ba số nhãn là in cho người đã cúp máy từ lâu.'
], '548 labels printed. How many were received?',
  cau3(hoiH('printer'),460,['163','365','548'],0,'coder/nghi'), 2);

them('banha', 'Ba quán, cùng một buổi tối', [
  '{1}Không trần: nhận được một trăm sáu mươi ba, và người hỏi thăm cũng bị vạ lây.',
  '{2}Hàng dài vô tận: cứu được người hỏi thăm, còn nhãn vẫn vậy. {3}Có cánh cửa: {a}in bao nhiêu có người nhận bấy nhiêu, gấp gần ba.',
  'Quán nói không nhiều nhất lại là quán có nhiều người được ăn nhất. Nghe ngược đời, nhưng số liệu nói thế.'
], '200 per second, on the lesson’s laptop',
  bang2(['House','printed','received','p95','/track failed'],[['no ceiling','548','163','968 ms','38 of 50',m.do],['endless line','546','158','952 ms','0',m.cam],['a door','465','465','173 ms','0',m.luc,['a',2]]],{tu:1,chia:[.25,.165,.18,.18,.225],c:56}).replaceAll('font-size="40"','font-size="44"'), 3);

them('valay', 'Vì sao người hỏi thăm bị vạ', [
  'Người hỏi hàng tới đâu có cần máy in đâu, sao cũng chết? {1}Vì cả bốn mươi luồng đều đang đứng chờ máy in.',
  '{2}Họ tới quầy hỏi một câu dễ ợt, {a}mà không còn người bưng nào rảnh để trả lời.',
  'Hàng dài vô tận thì đỡ hơn: người ta đứng chờ mà không ôm luồng. Nhưng chờ tới lượt thì cũng đã bỏ về rồi.'
], '40 threads wait for the printers',
  b(1,luoi(140,280,900,[[5,m.cam],[35,m.do]],{n:40,cot:8})+T(590,890,'5 print, 35 only wait',{c:58,m:m.do}))+b(2,o2(1160,330,640,240,'/track','“Where is my parcel?”',m.lam,{c:68,cp:48,ic:'user'})+md('a',T(1480,700,'nobody is free',{c:64,m:m.do}))+T(1480,790,'38 of 50 failed',{c:56})), 3);

them('biquyet', 'Chỉ còn hai lựa chọn', [
  'Toàn bộ bí quyết nằm trong một câu. {1}Quá sức rồi thì bạn không thể phục vụ tất cả nữa.',
  '{2}Chỉ còn được chọn: {a}phục vụ một số người, hay không ai cả.',
  'Nghề này gọi đó là cắt bớt tải. Một câu xin lỗi ngay ở cửa tử tế hơn nhiều so với một tiếng hy vọng ngoài hành lang.'
], 'Some of them, or none of them',
  T(960,280,'too many for everybody',{c:66,m:m.nau})+b(1,ten(860,340,560,480,{m:m.luc,day:12})+ten(1060,340,1360,480,{m:m.do,day:12}))+b(2,o2(140,510,780,300,'Serve some','“sorry” to the others, at once',m.luc,{c:72,cp:50,ic:'check',mk:'a'})+o2(1000,510,780,300,'Serve none','“yes” to all, too late',m.do,{c:72,cp:50,ic:'x'})), 3);

them('canhcua', 'Cánh cửa của quán', [
  'Cánh cửa hoạt động thế này. {1}Còn bàn thì mời vào ngay. {2}Hết bàn thì đứng hàng, hàng ngắn thôi.',
  '{3}Hàng đầy, hoặc chờ quá lâu, thì nghe câu xin lỗi, {a}kèm lời hẹn lúc nào nên quay lại.',
  'Mã của câu ấy là năm không ba. Nó nói: chúng tôi hết chỗ, bạn chẳng làm gì sai cả.'
], 'Seats, a short line, and an honest “sorry”',
  (()=>{const S=sodo();return S.nut('g',270,340,'Guest',{ic:'user',w:320,h:230,c:62,m:m.nau})+S.nut('d',800,340,'The door',{ic:'door-open',w:400,h:230,c:62,m:m.cam})+S.day('g','d',{day:13})+b(1,S.nut('s',1520,340,'Served',{ic:'soup',w:460,h:230,c:66,m:m.luc,p:'5 places',cp:52})+S.day('d','s',{day:14,m:m.luc}))+b(2,S.nut('l',800,770,'The line',{ic:'users',w:400,h:230,c:62,m:m.lam,p:'10 people',cp:52})+S.day('d','l',{day:12,m:m.lam})+S.day('l','s',{day:12,m:m.luc,net:'16 14'}))+b(3,S.nut('n',1520,770,'503, sorry',{ic:'hand',w:460,h:230,c:62,m:m.do,p:'Retry-After',cp:52,mk:'a'})+S.day('l','n',{day:12,m:m.do}))})(), 4);

them('macua', 'Cánh cửa bằng mã', [
  'Trong mã, cánh cửa là một dependency. {1}Hỏi trước: hết chỗ và hàng cũng đầy thì từ chối ngay.',
  '{2}Còn không thì đứng chờ một chỗ, có hạn giờ. {3}Có chỗ thì nhường cho việc chạy, {a}xong là trả chỗ, kể cả khi việc sập giữa chừng.',
  'Nó là hàm bất đồng bộ, nên người xếp hàng không ôm luồng nào. Đứng ngoài hiên, không chiếm ghế.'
], 'A dependency with a memory',
  term(90,225,1740,700,'door.py · inside __call__',m.cam,[{b:1,s:'if self.places.«v:locked()» and self.waiting >= self.line:'},{b:1,s:'    raise self.full()          «l:# 503 + Retry-After»'},{b:2,s:'async with asyncio.«v:timeout(self.patience)»:'},{b:2,s:'    await self.places.acquire()'},{b:3,s:'try:'},{b:3,s:'    yield                      «l:# your route works»'},{b:3,s:'finally:'},{b:3,s:'    «x#a:self.places.release()»'}],{c:49,cach:78}), 4);

them('baso', 'Ba con số của cánh cửa', [
  'Cửa cần ba con số. {1}Bao nhiêu chỗ: chỗ hẹp nhất chở được bao nhiêu thì bấy nhiêu, ở đây là năm máy in.',
  '{2}Hàng dài mấy người: mức chờ còn dễ chịu nhân số việc xong mỗi giây, ra mười.',
  '{3}Kiên nhẫn bao lâu: {a}ngắn hơn hẳn lúc khách bỏ cuộc. Khách chờ một giây, cửa chỉ cho chờ ba phần mười giây.'
], 'Door(places=5, line=10, patience=0.3)',
  [['armchair','places','5','what the narrowest place can carry',m.luc],['users','line','10','0.1 s of waiting × 100 per second',m.lam],['timer','patience','0.3 s','much shorter than the guest’s 1 s',m.cam]].map(([ic,t,n,p,c],i)=>b(i+1,o2(110,235+i*236,1700,212,'','',c,{ic})+T(330,235+i*236+106,t,{c:62,a:'start',m:c,giua:true})+(i===2?md('a',T(760,235+i*236+106,n,{c:76,m:c,giua:true})):T(760,235+i*236+106,n,{c:76,m:c,giua:true}))+T(910,235+i*236+106,p,{c:48,a:'start',giua:true}))).join(''), 4);

them('giomua', 'Gió giật và mưa dầm', [
  'Sao hàng lại ngắn? {1}Hàng đợi chống được gió giật: mười người tới cùng một lúc, lát sau là vơi.',
  '{2}Nó không chống được mưa dầm. Người tới nhiều hơn người ra thì {a}hàng nào rồi cũng đầy.',
  'Lúc ấy kéo hàng dài thêm chỉ làm mọi người chờ lâu thêm. Giống xây hành lang rộng hơn cho quán, mà bếp vẫn chừng ấy cái nồi.'
], 'A line helps in a gust, never in steady rain',
  dothi([['a gust',m.luc,[[0,0],[.06,2],[1.6,0],[5,0]],1,'',-34],['steady rain',m.do,[[0,0],[5,10]],2,'a']],{x:270,y:800,w:1150,h:460,mx:5,my:10,tx:'time',ty:'people waiting',c:52})+T(845,910,'a sketch, not a measurement',{c:46,m:m.nhat}), 4);

them('buctuong', 'Bức tường cuối cùng', [
  'Uvicorn có sẵn một cái trần, chẳng phải viết gì. {1}Bật lên là nó chặn, và nó chặn tất cả.',
  '{2}Nhãn bị từ chối hơn một nửa, còn người hỏi thăm thì {a}bốn mươi lăm trên năm mươi, dù họ chẳng tốn gì.',
  '{3}Câu hỏi sức khoẻ cũng bị từ chối. Bộ chia tải tưởng máy này chết, đẩy khách sang máy bên. Rồi máy bên cũng đuối theo.'
], 'It works, and it hits everybody',
  b(1,term(90,235,1740,200,'a ceiling for the whole house',m.nau,['uvicorn main:app «v:--limit-concurrency 20»'],{c:62}))+b(2,T(120,560,'labels',{c:56,a:'start',giua:true})+phan(420,500,1380,120,[['470',470,m.luc],['503: 530',530,m.do]],{c:50})+T(120,720,'/track',{c:56,a:'start',giua:true})+phan(420,660,1380,120,[['5',5,m.luc],['503: 45',45,m.do]],{c:50,mk:'a'})+md('a',''))+b(3,T(960,890,'/health/ready says 503 too: “this machine is dead”',{c:54,m:m.do})), 5);

them('datdau', 'Tường cao, cửa thấp', [
  'Vậy dùng cả hai, mỗi thứ một chỗ. {1}Bức tường đặt thật cao, chỉ để khỏi cạn bộ nhớ.',
  '{2}Còn cửa thì đặt trước những đường đắt tiền, thấp hơn hẳn, {a}sao cho không bao giờ chạm tới tường.',
  '{3}Hỏi thăm và hỏi sức khoẻ đi lối bên cạnh. Nhà hàng nào mà chẳng có lối riêng cho người chỉ ghé lấy tương ớt.'
], 'Doors for expensive routes, one high wall',
  (()=>{const S=sodo();return b(1,vung(90,250,1740,680,'the wall: very high',m.xam))+b(2,S.nut('d1',470,420,'Door',{ic:'door-open',w:280,h:200,c:58,m:m.cam,mk:'a'})+S.nut('r1',1250,420,'/label',{ic:'printer',w:480,h:200,c:60,m:m.lam})+S.day('d1','r1',{day:12})+S.nut('d2',470,640,'Door',{ic:'door-open',w:280,h:200,c:58,m:m.cam})+S.nut('r2',1250,640,'/ask the model',{ic:'bot',w:480,h:200,c:56,m:m.lam})+S.day('d2','r2',{day:12}))+b(3,ten(200,840,1000,840,{m:m.luc,day:12})+T(1400,840,'/track  ·  /health',{c:58,m:m.luc,giua:true}))})(), 5);

them('doan2', 'Hai giây nữa quay lại nhé', [
  'Hai trăm người cùng tới, mỗi giây phục vụ được hai mươi. Bạn bảo mọi người bị từ chối: hai giây nữa quay lại nhé.',
  'Tới lúc ai cũng được ăn, tổng cộng có bao nhiêu lượt gõ cửa?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Một nghìn một trăm. Cứ hai giây, cả đám lại có mặt đông đủ trước cửa, như đã hẹn.'
], '200 people, 20 per second, “back in 2 s”. Knocks?',
  cau3(hoiH('alarm-clock'),460,['About 200','About 400','1,100'],2,'translator/nghi'), 6);

them('bacauhen', 'Ba câu hẹn', [
  '{1}Hẹn cùng một giờ thì sinh ra sóng: một nghìn một trăm lượt gõ, và giữa hai đợt bếp lại ngồi chơi.',
  '{2}Hẹn ngẫu nhiên từ một tới mười giây thì còn chưa tới bốn trăm.', '{3}Phát số như quầy bán thịt, {a}ai cũng biết thật thà lượt mình, thì xong trong mười giây.',
  'Phần lớn dịch vụ chỉ cần câu hẹn ngẫu nhiên là đủ. Lời hẹn tốt là lời hẹn không hẹn cả làng cùng lúc.'
], 'How often did they knock?',
  bieudo([['back in 2 s',1100,'1,100 · 19 s',m.do],['random, 1 to 10 s',387,'387 · 20 s',m.cam],['your number',380,'380 · 10 s',m.luc,'a']],{x:640,w:760,c:52,y:240,cao:560})+T(960,880,'knocks · seconds until everybody is served',{c:50}), 6);

them('haima', 'Hai câu từ chối khác nhau', [
  'Có hai mã từ chối, đừng dùng lẫn. {1}Bốn hai chín: bạn tới nhiều quá, chậm lại chút.',
  '{2}Năm không ba: {a}chúng tôi hết chỗ, bạn chẳng làm gì sai.',
  '{3}Còn khi chính bạn là người gọi: nghe theo lời hẹn, mỗi lần hỏng lại chờ lâu hơn, thử vài lần rồi thôi.', 'Gõ cửa một quán đóng cửa suốt đêm thì hàng xóm gọi công an.'
], 'Whose fault is it?',
  b(1,o2(110,250,830,330,'429','“you come too often”',m.cam,{c:110,cp:56,ic:'user'}))+b(2,o2(980,250,830,330,'503','“we are full, not your fault”',m.lam,{c:110,cp:54,ic:'store',mk:'a'}))+b(3,term(90,660,1740,250,'when you are the caller',m.nau,['wait = «v:Retry-After», or longer each time','plus something random, and stop after a few tries'],{c:54,cach:84})), 6);

them('tucuu', 'Tự cứu trước khi sập', [
  'Trước khi phải nói không, còn vài cách bớt nặng. {1}Bớt thứ có thì đẹp: danh sách không kèm bản đồ, báo cáo của hôm qua.',
  '{2}Việc không gấp thì cho vào hàng việc nền, đáp: đã nhận, lát xem sau. {3}Cái chờ nào cũng phải có hồi kết.',
  '{4}Và {a}đếm mỗi lần từ chối. Mười lần một ngày là cửa đang làm việc. Mười lần mỗi phút là quán cần mở chi nhánh.'
], 'Before you have to say no',
  [['image-off','Leave out the nice extras',m.lam],['inbox','202: “got it, look here later”',m.nau],['timer','Every wait has an end',m.cam],['chart-column','Count every 503',m.luc,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:62,ic,mk:k}))).join(''), 6);

them('cty', 'Quán vắng mà vẫn đuổi khách', [
  'Nhóm Sao Mai viết cánh cửa đầu tiên, cho hàng dài bằng không: ai không có bàn thì mời về. {1}Rồi quán trống trơn, và không ai vào được.',
  '{2}Họ chỉ hỏi: số người đang chờ đã bằng độ dài của hàng chưa. {a}Chưa ai chờ, hàng cũng dài bằng không, bằng nhau rồi, mời về.',
  '{3}Phải hỏi còn bàn không đã. Và hai tiến trình là hai cánh cửa, nên số chỗ phải chia đôi.'
], 'Empty restaurant, “sorry, we are full”',
  b(1,T(960,270,'5 free tables, 0 guests, answer: 503',{c:62,m:m.do}))+b(2,term(90,340,1740,220,'line = 0',m.do,['if self.waiting >= self.line:     «d#a:# 0 >= 0 is true»'],{c:58}))+b(3,term(90,620,1740,290,'ask for a free table first',m.luc,['if self.«x:places.locked()» and','        self.waiting >= self.line:'],{c:58,cach:88})), 6);

them('kexau', 'Một người ngồi hết năm bàn', [
  'Một cái trần chung là món quà cho kẻ muốn khoá người khác ở ngoài.', '{1}Hắn gửi năm yêu cầu thật chậm, {a}ngồi kín năm bàn, gọi năm ly nước lọc.',
  '{2}Cánh cửa của bạn thì lễ phép xin lỗi từng vị khách tử tế, đúng y như bạn đã lập trình.',
  'Hắn không cần phá cửa. Hắn dùng chính sự lịch sự của quán.'
], 'He takes all 5 places, and stays',
  (()=>{const S=sodo();return b(1,doimay(110,260,1120,270,5,{cot:5,m:m.do,hong:[0,1,2,3,4],chu:()=>'him'})+md('a',T(670,610,'5 slow requests, 1 person',{c:58,m:m.do})))+b(2,[0,1,2].map(i=>o2(1310,250+i*200,500,176,'503','“sorry, full”',m.lam,{c:62,cp:46,ic:'user'})).join('')+T(670,780,'and everybody else goes home',{c:56}))})(), 7);

them('phong', 'Mỗi người một hai bàn', [
  'Phòng thế nào? {1}Giới hạn theo người gọi đứng trước cánh cửa. {2}Mỗi người đã đăng nhập {a}chỉ được giữ một hai chỗ cùng lúc.',
  '{3}Và cánh cửa đứng trước mọi việc tốn kém: trước khi mở phiên cơ sở dữ liệu, trước khi đọc một tệp lớn.',
  'Chẳng quán nào nấu xong bát phở rồi mới nhìn xem còn bàn hay không.'
], 'First the caller, then the door, then the work',
  (()=>{const S=sodo();return b(1,S.nut('a',330,480,'Limit per caller',{ic:'user-check',w:470,h:270,c:52,m:m.cam,p:'429',cp:56}))+b(2,S.nut('b',930,480,'The door',{ic:'door-open',w:470,h:270,c:62,m:m.lam,p:'1 or 2 places each',cp:46,mk:'a'})+S.day('a','b',{day:14}))+b(3,S.nut('c',1540,480,'The work',{ic:'chef-hat',w:470,h:270,c:62,m:m.luc,p:'database, big body',cp:46})+S.day('b','c',{day:14}))+T(960,800,'nothing expensive before the door',{c:60})})(), 7);

them('pv', 'Phỏng vấn: quá tải thì làm gì', [
  '“Khách tới gấp đôi sức chịu của hệ thống. Em làm gì?”',
  '{1}“Dạ, em từ chối sớm một phần để phục vụ được phần còn lại: {a}số chỗ có hạn, hàng ngắn, chờ có giờ, kèm lời hẹn.”',
  '“Sao không cho xếp hàng hết?”',
  '{2}“Dạ, họ bỏ về trước khi tới lượt, còn mình thì làm việc cho người đã đi mất. Hàng dài chỉ giúp được lúc đông vài giây.”'
], '“Twice as many guests as you can serve?”',
  pvH('door-open','Refuse some early, serve the rest well','“Accept everybody, they can wait”'), 8);

them('bt', 'Tự đóng một cánh cửa', [
  'Đóng bài lại rồi tự viết cánh cửa. Còn chỗ thì vào ngay, kể cả khi hàng bằng không. Hết chỗ thì chờ có hạn, còn lại thì xin lỗi.',
  'Bài thử có mấy ca hiểm: việc sập giữa chừng, và người cúp máy khi đang xếp hàng. Chỗ của họ phải được trả lại.',
  'Rồi đặt một cánh cửa trước câu hỏi gửi cho mô hình trong dự án của bạn. Số chỗ tính bằng định luật của hôm trước, đừng đoán.'
], 'Write the door, then hang it in your project',
  viec('door.py',['Door(places, line, patience)','A crash or a hang-up gives the place back','Your project: a door before the model'],'coder/viet'), 8);

them('tom', 'Một câu xin lỗi đúng lúc', [
  '{1}Nói không cho nhanh còn hơn nói có mà quá muộn. {2}Hàng ngắn, đặt trước chỗ hẹp nhất.', '{3}Hẹn giờ quay lại, đừng hẹn cả làng một giờ. {4}Mỗi người một hai chỗ.',
  'Ông chủ quán giờ đứng ở cửa, cười rất tươi: “Hết bàn rồi anh ơi, mười phút nữa anh ghé nhé!”',
  'Người ta vẫn quay lại. Giờ ta mang cả ba bài, cái thước, cái vá và cánh cửa, vào quán của chính bạn.', 'Trước và sau khác nhau bao nhiêu, bạn dám cá không?'
], 'A quick “sorry” beats a late “yes”',
  tom4([['zap','A quick no','beats a late yes',m.lam,m.nenLam],['users','A short line','before the narrow place',m.cam,m.nenCam],['alarm-clock','Retry-After','not the same for all',m.luc,m.nenLuc],['user-check','1 or 2 places','per person',m.do,m.nenDo]],'coder/mung','Next: the lab').replaceAll('font-size="38"','font-size="44"'), 8);
