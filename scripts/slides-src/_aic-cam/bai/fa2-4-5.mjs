import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.5 — Một chậu, hai lời hứa. Số lấy từ: goc/fa-4-5.vi.txt, lab đặt chỗ, sửa đơn và ví.
export const meta={so:'4.5',slug:'04-05-hai-nguoi-cung-bam',web:'fa-4-5-hai-nguoi-cung-bam',ten:'Hai người cùng bấm một lúc',en:'Two people press at the same moment',icon:'🪴',moc:'Tranh chấp',sau:'4.6 · Lab 4: Tra Đơn trên PostgreSQL',chuong:CH[4],
  bar:[['shopping-cart','One pot'],['clock','The gap'],['check','One statement'],['lock','Row locks'],['pencil','Versions'],['repeat','Deadlock'],['shield','Payments'],['flag','Wallet']],
  lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','giu'],['API Design','cuongthai.com/courses/api-design','kexau']],
  hoi:['Bảng báo hết chỗ, sao vẫn nhận quá số?', 'Hai người có thể cùng đọc một rồi cùng ghi không.', 'Đếm cả lời xác nhận lẫn số dư.']};

const viet=(x,y,t,mau=m.xam,c=58)=>T(x,y,t,{giua:true,c,m:mau});
const chau=(x,y)=>bt('flower-2',x,y-98,210,m.luc)+'<path d="M'+(x-105)+' '+y+' h210 l-30 135 h-150Z" fill="#b85a2b"/>'+hop(x-126,y-18,252,49,{n:m.cam,r:12});
them('on','Hai người đến lấy',[
  'Hai vị khách cùng chìa điện thoại cho mình xem, cả hai màn hình đều báo đặt được chậu hoa cuối cùng.',
  'Cả hai đều đến đúng hẹn, còn chậu hoa vẫn rất kiên định với con số một.',
  'Bạn bán hàng mở máy kiểm lại, số chậu còn bán được đúng bằng không.',
  'Mình sẽ lần theo hai cú bấm để tìm cách chỉ hứa với một người nhé.'],
  bia('One pot,\ntwo buyers','When bookings overlap',chau(1450,390)+nv('buddy/lo',1450,947,380)));

them('tua','Tua lại trước khi bán',[
  'Khi khách còn ở nhà, mỗi lượt đặt trên điện thoại đến tay một bạn bán hàng khác nhau.',
  'Cả hai bạn đều nhìn về {a}cùng một chậu trên kệ và đều thấy còn hàng.',
  '{1}Rồi mỗi bạn quay đi tính giá trước khi đánh dấu đã bán.',
  '{2}Chính khoảng từ lúc nhìn đến lúc đánh dấu cho phép lời hứa thứ hai chen vào.'],
  'Both sellers see the same pot before either sells it',
  chau(960,450)+bt('phone',330,365,160,m.lam)+bt('phone',1590,365,160,TIM)+ten(450,385,760,385,{m:m.lam})+ten(1470,385,1160,385,{m:TIM})+md('a',viet(960,680,'1 available',m.luc))+b(1,viet(330,590,'Work out price',m.lam,49)+viet(1590,590,'Work out price',TIM,49))+b(2,banner(773,153,'clock','Seen by both, reserved by neither',m.nau)), 1);

them('doc','Đọc cùng một số',[
  'Ở Sao Mai Express, thay chậu cuối cùng bằng chỗ cuối của chuyến nhận hàng buổi tối, mình gặp đúng chuyện đó.',
  '{1}Lượt đầu đọc thấy một chỗ, rồi {2}lượt sau cũng đọc được {a}một trước khi ai kịp ghi.',
  '{3}Mỗi bên tự lấy một trừ một và cùng ghi không.',
  'Kết quả phụ thuộc vào lúc hai lượt chen nhau như vậy gọi là tranh chấp.'],
  'Two reads of one lead to two writes of zero',
  tt([['Shop A','store',m.lam],['Slots','database',m.luc],['Shop B','store',TIM]],[[2,1,'1 left',1,{m:m.lam}],[2,3,'1 left',2,{m:TIM,mk:'a'}],[1,2,'1 − 1 = 0',3,{m:m.lam}],[3,2,'1 − 1 = 0',3,{m:TIM}]]), 2);

them('ma','Khoảng hở trong mã',[
  'Bạn xem dòng kiểm tra, nếu hết chỗ thì chương trình đã từ chối ngay rồi.',
  'Nhưng {1}trong lab mình cho mỗi lượt {a}nghỉ năm mươi phần nghìn giây để thay cho lúc tính giá.',
  '{2}Hết nghỉ, chương trình trừ trên số đã đọc rồi lưu và báo thành công.',
  'Nếu cứ thử từng khách một, bạn sau đọc đúng số không nên mình dễ tưởng đoạn này ổn.'],
  'The check happens before the pause',
  term(105,222,1090,702,'Lab',m.lam,['    slot = db.get(Slot, "evening")','    if slot.places == 0:','        return False',{b:1,s:'    «v#a:time.sleep(0.05)»'},{b:2,s:'    slot.places -= 1'},{b:2,s:'    db.commit()'},{b:2,s:'    return True'}]).replaceAll('font-size="40"','font-size="44"')+b(1,dongho(1500,460,174,1,'0.05 s',m.nau,{c:60}))+b(2,viet(1500,770,'Both can win',m.do,58)), 2);

them('doan1','Đoán số trên bảng',[
  'Trong lần thử của bài, hai mươi lượt cùng tranh một chỗ và cả hai mươi đều báo đặt được.',
  'Bạn đoán số chỗ còn lại trên bảng là âm mười chín, bằng không hay vẫn bằng một?',
  'Dừng video và đoán nhé.|2.6','{1}Bằng không, vì mỗi lượt ghi kết quả tự tính từ cùng số một.',
  'Âm mười chín là khi mình trừ nối tiếp đủ hai mươi lần mà cứ cho trừ tiếp dù đã hết.'],
  '20 confirmations for 1 place. What is left?',cau3(hoiH('calculator'),460,['−19 places','0 places','1 place'],1,'tutor/nghi'), 2);

them('hua','Đếm lời hứa',[
  'Thử đếm từ phía tài xế xem, trong lab có hai mươi lời hứa lấy hàng mà chuyến ấy chỉ còn một chỗ.',
  '{1}Mình dành một chỗ cho một đơn, vậy hai mươi trừ một còn {a}mười chín lời hứa vượt sức chuyến xe.',
  '{2}Số dư vẫn đẹp đến mức luật cấm số âm cũng cho qua.',
  'Chắc tài xế muốn mình gửi kèm mười chín lời xin lỗi.'],
  'Count confirmations as well as places left',
  luoi(125,265,680,[[1,m.luc],[19,m.do]],{cot:5,n:20})+viet(1330,317,'Lab: 20 bookings',m.lam,62)+b(1,md('a',viet(1330,517,'20 − 1 = 19 extra',m.do,62)))+b(2,viet(1330,690,'0 left',m.luc,80)+viet(1330,840,'0 ≥ 0 still passes',m.xam,52)), 2);

them('gd','Đã có giao dịch',[
  'Có bạn bảo gom việc của từng khách vào một giao dịch, để việc nào hỏng thì huỷ cả lượt.',
  'Thật ra trong lab mỗi lượt đã có giao dịch riêng rồi.',
  '{1}Ở mức mặc định của PostgreSQL, đọc bình thường vẫn để cho lượt khác {a}sửa dòng ấy trước khi mình ghi.',
  '{2}Giống như nhìn chậu từ xa đâu có nghĩa là mình đã giữ chậu cho khách.'],
  'A normal read does not reserve a row',
  truc(170,585,1560,[[.1,'A reads'],[.5,'B writes',TIM],[.9,'A writes',m.lam]],{c:48})+bt('eye',326,392,150,m.lam)+b(1,md('a',bt('pencil',950,392,150,TIM))+bt('pencil',1574,392,150,m.lam))+b(2,banner(760,150,'database','READ COMMITTED allows this gap',m.nau)), 2);

them('mot','Chỉ bán nếu còn',[
  'Ở vườn, mình nhờ người ngay cạnh kệ nhấc chậu giao cho khách nếu chậu còn đó, làm liền một lượt.',
  '{1}Trong bảng cũng vậy, mình gộp điều kiện còn chỗ với phép trừ vào {a}cùng một câu lệnh.',
  '{2}Sau khi lượt đầu chốt thành công, lượt sau phải xét lại điều kiện trên số mới.',
  'Không còn chỗ thì chẳng dòng nào được sửa cho lượt sau.'],
  'Test availability inside the update',
  (()=>{const s=sodo();return s.nut('db',1460,550,'Evening',{loai:'db',w:540,h:290,c:60})+s.nut('a',355,355,'Shop A',{ic:'store',w:430,h:230,c:54})+b(1,s.day('a','db',{t:'If > 0, subtract 1',c:46,o2:-72,m:m.luc,mk:'a'})+viet(1460,820,'1 → 0',m.luc,74))+b(2,s.nut('b',355,770,'Shop B',{ic:'store',w:430,h:230,c:54,m:TIM})+s.day('b','db',{t:'0 fails the test',c:48,o2:72,m:m.do}));})(), 3);

them('doan2','Số không của người thắng',[
  'Giờ mình nhờ bảng trả lại số chỗ còn sau khi trừ, nếu có dòng được sửa.',
  'Mình nhận về một dòng có số chỗ còn lại bằng không rồi chốt thành công.','Vậy mình đặt được chỗ cuối, bị từ chối hay phải thử lại?',
  'Dừng video và đoán nhé.|2.6','{1}Bạn đặt được chỗ cuối, vì bảng vừa sửa một dòng và trả về số chỗ còn lại.',
  'Người không đặt được chẳng nhận về dòng nào, nên đừng thấy số không mà vội xin lỗi khách nhé.'],
  'One row returned with 0 places left. Did you book?',cau3(hoiH('ticket'),460,['Yes, the last place','No, sold out','Try again'],0,'reviewer/ngac'), 3);

them('ve','Đọc kết quả đúng cách',[
  'Nhìn dòng trả lời ở cuối nhé, chương trình hỏi có nhận về giá trị nào không.',
  '{1}Trong lab lần này chỉ {a}một lượt thành công, bảng vẫn báo hết chỗ như trước.',
  '{2}Đặt hai lần thử cạnh nhau mới thấy cùng số dư mà số lời hứa khác hẳn.',
  'Khi viết gọn được điều kiện vào câu sửa, mình ưu tiên cách này vì khỏi giữ chỗ trong lúc tính ở ngoài.'],
  'A returned zero is different from no row',
  term(110,224,1260,320,'Conditional update',m.lam,['    db.commit()','    «v:return left is not None»',{b:1,s:'in_one_go    booked:  «x#a:1»   places left: 0'}]).replaceAll('font-size="40"','font-size="44"')+b(1,bt('circle-check',1590,386,175,m.luc))+b(2,bieudo([['Read first',20,'20 yes',m.do],['Conditional',1,'1 yes',m.luc]],{tu:0,y:585,cao:330,c:50})), 3);


them('giu','Giữ chậu trong tay',[
  'Còn nếu phải xem xét qua mấy bước ngắn trong Python thì bạn nhấc chậu khỏi kệ, quyết xong mới buông tay.',
  '{1}Đọc và giữ quyền sửa trên dòng như vậy gọi là {a}khoá dòng.',
  '{2}Trong lab, lượt muốn khoá cùng dòng phải chờ lượt đầu chốt thành công rồi mới thấy hết chỗ.',
  'Bạn mà vừa ôm chậu vừa gọi hỏi giá bên khác thì khách phía sau cũng được nghe nhạc chờ cùng bạn.'],
  'Lock the row only for a short decision',
  tt([['A','store',m.lam],['Slot','database',m.luc],['B','store',TIM]],[[1,2,'Read and lock',1,{mk:'a'}],[3,2,'Request lock',2,{m:TIM}],['ghi',3,'Wait',2,{m:m.nau}],[1,2,'Commit',2],[2,3,'0 left',2,{tra:true}]]), 4);

them('mat','Địa chỉ bị đổi ngược',[
  'Ôm chậu mấy phút đợi khách sửa địa chỉ thì lâu quá.','Nếu hai người cùng sửa đơn thì sao?',
  'Hai người cùng mở đơn giao chậu đến nhà số mười một.',
  '{1}Người đầu sửa thành số mười bảy, người sau thêm ghi chú rồi gửi nguyên mẫu cũ.',
  '{2}Nếu cứ nhận, địa chỉ lại về {a}số mười một, thế là mất lần sửa đầu.'],
  'Saving a whole stale form can undo an address change',
  viet(960,290,'Both see house 11',m.lam,65)+b(1,o2(130,445,710,240,'New address','House 17',m.luc,{cp:54})+o2(1080,445,710,240,'Old form + note','House 11',TIM,{cp:54})+ten(870,560,1040,560))+b(2,banner(770,155,'undo-2','Without a check: back to house 11',m.do,{mk:'a'})), 5);

them('ban','Gửi kèm số bản',[
  'Mình ghi số phiên bản lên đơn, ai mở đơn thì mang số ấy về cùng địa chỉ.',
  '{1}Trong lab, lần sửa địa chỉ đưa đơn từ bản một lên bản hai.',
  '{2}Người gửi ghi chú còn cầm bản một nên khi so với bản đang lưu, chương trình báo {a}xung đột và mời tải lại.',
  'Bạn có thời gian đọc địa chỉ mới trước khi quyết định ghi gì tiếp.'],
  'The form carries the version the editor saw',
  term(106,225,1130,490,'Save',m.lam,['    if parcel.version != form.version:','        raise changed',{b:2,s:'…'},{b:2,s:'«d#a:409 Conflict»'}]).replaceAll('font-size="40"','font-size="44"')+viet(1500,315,'Form: v1',TIM)+b(1,viet(1500,490,'Saved: v2',m.luc))+b(2,viet(1500,655,'1 ≠ 2',m.do,75)+banner(770,155,'refresh-cw','Reload before applying the note',m.nau)), 5);

them('khe','Còn một khe rất ngắn',[
  'Có một lúc ngay cả mẫu vừa so khớp cũng có thể cũ đi, đó là sau khi so nhưng trước khi ghi.',
  '{1}Vì vậy mình cấu hình cho SQLAlchemy xét cả số phiên bản {a}ngay lúc sửa dòng qua đối tượng.',
  '{2}Nếu ai vừa sửa trước khiến dòng không còn khớp, thư viện báo lỗi để chương trình cũng trả lời xung đột.',
  'Mình so lúc nhận mẫu để bắt bản cũ, rồi so lúc ghi để bắt lần sửa chen ngang.'],
  'Check again when the write reaches the row',
  truc(160,565,1570,[[.08,'Open'],[.55,'Compare'],[.89,'Write']],{c:48})+viet(660,350,'Editing for minutes',m.lam,55)+b(1,md('a',viet(1450,350,'Final check',m.nau,56))+bt('search',1557,460,100,m.nau))+b(2,banner(763,165,'shield','Version changed in between? Return 409',m.do)), 5);

them('vong','Ai sẽ buông tay',[
  'Mình quay lại quầy bán cây, lần này hai khách muốn đổi chậu cho nhau.',
  'Mỗi bạn bán hàng giữ một chậu và {1}chờ bạn kia buông chậu còn lại mới chịu buông tay.',
  'Khi hai giao dịch giữ hai dòng rồi chờ nhau như vậy, mình gọi đó là {a}khoá chết.',
  '{2}PostgreSQL phát hiện vòng chờ thì huỷ một giao dịch để bên kia đi tiếp.'],
  'Each holds a row the other needs',
  viet(425,280,'A holds',m.lam)+viet(1490,280,'B holds',TIM)+chau(425,560)+chau(1490,560)+b(1,mt(610,440,1300,440,'A waits for B',m.do,{dy:-58,c:49,mk:'a'})+mt(1300,598,610,598,'B waits for A',m.do,{dy:65,c:49}))+b(2,banner(775,152,'undo-2','PostgreSQL rolls one transaction back',m.nau)), 6);

them('thu','Cùng đi từ một đầu kệ',[
  'Bên bị huỷ có thể làm lại cả giao dịch, nhưng mình thích cho cả hai bạn lấy chậu từ cùng một đầu kệ hơn.',
  'Trong lab chuyển chỗ, dù chuyển theo chiều nào mình cũng lấy các dòng {a}theo thứ tự tên.',
  '{1}Người sau có thể phải đợi ngay dòng đầu mà chưa giữ dòng thứ hai.',
  '{2}Bạn xem kết quả khi xếp lại, cả hai lượt đều xong.'],
  'Take both rows in a consistent order',
  term(110,235,1250,385,'Lab',m.lam,['$ uv run crossed.py',"crossed: ['DeadlockDetected', 'ok']",{b:2,s:"«x:sorted:  ['ok', 'ok']»"}]).replaceAll('font-size="40"','font-size="44"')+md('a',viet(1590,440,'A → B',m.lam,68))+b(1,phan(145,736,1630,156,[['Wait for A',1,m.nau],['Take A',1,m.lam],['Then B',1,TIM]])), 6);

them('kexau','Một phiếu giảm giá',[
  'Chẳng cần hai khách khác nhau mới có chuyện, một người có thể cố tình gửi nhiều lượt cùng dùng một phiếu giảm giá.',
  'Mình kiểm tra phiếu còn dùng được và đánh dấu đã dùng trong cùng một lệnh.',
  '{1}Với thanh toán, bên gọi giữ nguyên mã thanh toán khi gửi lại yêu cầu.','Bảng chỉ nhận {a}một lần cho mỗi mã.',
  '{2}Giới hạn số lượt gửi giúp giảm sức ép, còn luật chống ghi trùng nằm ngay ở bảng.'],
  'Repeated requests must not create duplicate payments',
  (()=>{const s=sodo();return s.nut('u',365,490,'Buyer',{loai:'user',w:420,h:265,c:55})+s.nut('p',1510,490,'Payments',{loai:'db',w:520,h:300,c:58})+b(1,s.day('u','p',{o1:-78,o2:-78,t:'First key',m:m.luc,c:47})+s.day('u','p',{o1:78,o2:78,t:'Same key',m:m.do,c:47})+md('a',viet(1510,745,'Unique key',m.luc)))+b(2,viet(470,830,'Limit request rates',m.nau));})(), 7);

them('cty','Chọn cách giữ chỗ',[
  'Khi duyệt tính năng đặt chỗ ở công ty, mình hỏi nhóm xem khách phải đợi ai.',
  '{1}Nếu chỉ cần biết còn hàng, nhóm gộp kiểm tra vào lúc trừ, còn phải tính vài bước ngắn thì cân nhắc khoá dòng.',
  '{2}Đợi người sửa đơn thì dùng số phiên bản để khách khác còn làm việc được.',
  '{3}Trước khi nhận bàn giao, mình muốn thấy {a}hai mươi lượt cùng thử giành chỗ cuối.'],
  'Choose by what has to happen before the write',
  bang2(['Decision','Safeguard'],[['Stock or short steps','Conditional update or lock',m.lam],['Human edits','Version check',TIM],['Release test','20 concurrent requests',m.luc,'a']],{tu:1,c:48}).replaceAll('font-size="40"','font-size="44"'), 7);

them('pv','Phỏng vấn ở quầy',[
  '“Em cho anh xem số chỗ còn lại bằng không, vậy đủ chứng minh chỉ có một người đặt được chưa?”',
  '{1}“Chưa ạ, em sẽ đếm thêm {a}số lần báo thành công khi nhiều người cùng đặt.',
  'Hai lượt cùng đọc một vẫn có thể cùng ghi không, nên em muốn thử khi hai lượt đang chạy song song.”',
  '{2}Nếu chỉ nói em có giao dịch rồi thì chính bản lỗi đầu phim cũng có đấy.'],
  '“Does zero prove there was only one booking?”',pvH('calculator','Count successes under contention','“I used a transaction”'), 8);

them('bt','Hai ví cùng số dư',[
  'Bạn thử viết phần thanh toán sao cho trừ tiền và ghi khoản trả phải cùng thành công hoặc cùng bị huỷ.',
  'Bắt đầu với hai ví mỗi ví một trăm, mỗi lượt trả ba mươi, thử cách hỏi trước ghi sau.',
  'Ở ví đầu, bạn gửi đồng thời hai mươi lượt với các mã khác nhau.','Ở ví sau, bạn cũng gửi đồng thời hai mươi lượt nhưng dùng chung một mã.',
  'Sửa xong, bạn đối chiếu số dư và số khoản đã ghi qua năm lần chạy liên tiếp nhé.'],
  'Can both wallets survive five runs in a row?',viec('Start at 100 each, pay 30',['Try reading before writing','20 distinct keys, then one shared key','Check balances and payment count'],'coder/viet'), 8);

them('tom','Một lời hứa thôi',[
  '{1}Chậu cuối trên kệ thì mình vừa kiểm vừa lấy, {2}còn cần giữ chậu để quyết thì chỉ giữ thật ngắn.',
  '{3}Ai cần thời gian sửa đơn cứ mang theo số phiên bản, và {4}lúc thử mình đếm cả lời hứa với khách.',
  'Giờ mang những lần thử ấy sang Tra Đơn nhé.',
  'Khi nhiều người cùng tạo đơn trên PostgreSQL với một mã, bao nhiêu người sẽ nhận được lời xác nhận?'],
  'One pot should mean one promise',tom4([['check','Stock','Test and take',m.luc,m.nenLuc],['lock','Locks','Keep them brief',m.nau,m.nenCam],['pencil','Edits','Check versions',TIM,m.nenLam],['users','Tests','Count successes',m.lam,m.nenLam]],'coder/mung','Next: Lab 4').replaceAll('font-size="38"','font-size="44"'), 8);
