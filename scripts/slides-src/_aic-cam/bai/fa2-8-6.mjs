import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.6 — Cache với Redis. Số lấy từ: goc/fa-8-6.vi.txt, look, race, herd, answers và try_it.
export const meta={so:'8.6',slug:'08-06-cache-redis',web:'fa-8-6-cache-redis',ten:'Cache với Redis',en:'Caching with Redis',icon:'🏷️',moc:'Cache',sau:'8.7 · Lab 8: ảnh giao hàng',chuong:CH[8],
  bar:[['archive','Shared notes'],['clock','Lifetime'],['trash-2','Invalidation'],['users','Demand'],['message-square','Answers'],['lock','Privacy'],['server','Outage'],['flag','Practice']],
  lienKet:[['Redis','cuongthai.com/courses/redis','phien']],
  hoi:['Xoá bản đếm cũ rồi mà sao lại thấy bảy kiện?','Một người đã đếm xong trước lúc mình xoá.','Lúc quay về, người ấy còn ghi được vào ngăn đang dùng không?']};
const txt=(x,y,s,mau=m.xam,c=56)=>T(x,y,s,{c,m:mau,giua:true});
const drawer=(x,y,title,val,color,step,key)=>hop(x,y,650,310,{n:'#fafafa',v:color,day:7,r:32})+hop(x+200,y+28,250,22,{n:color,r:10})+txt(x+325,y+117,title,color,52)+b(step,key?md(key,txt(x+325,y+229,val,color,76)):txt(x+325,y+229,val,color,76));

them('on', 'Đếm bằng mắt nhắm', [
  '“Đừng mở ngăn ấy, để mình đoán, vẫn còn bảy chiếc!” Bạn trực chỗ giữ hành lý tạm ở sân bay tròn mắt nhìn mình.',
  'Mình đâu có tài đếm va li xuyên tường, mình vừa xem con số ở mặt ngăn kéo thôi.',
  'Đúng lúc đó có thêm một chiếc được gửi vào.',
  'Ta thử giữ lại câu trả lời để đỡ đếm đi đếm lại, rồi tìm cách tránh trả lời sai nhé.'],
  bia('Still seven?', 'Caching answers with Redis',bt('archive',1460,352,255,m.nau)+nv('translator/ngac',1460,945,440)));

them('ngan', 'Ngăn chung', [
  'Trong phòng giữ hành lý, mỗi ca tự nhét kết quả vào túi thì ca khác vẫn phải đếm từ đầu.',
  '{1}Cất bản kết quả ở ngăn chung để người sau dùng lại, đó là cách mình dùng bộ nhớ đệm, hay cache.',
  '{2}Ở Sao Mai, nhiều tiến trình dùng chung {a}Redis. Redis giữ dữ liệu trong bộ nhớ và tự bỏ mục hết hạn.'],
  'Share the tally across workers', (()=>{const S=sodo();return S.nut('a',420,365,'Worker A',{loai:'app',w:510,h:250,c:56})+S.nut('b',420,785,'Worker B',{loai:'app',w:510,h:250,c:56})+b(1,S.nut('s',1440,570,'Shared tally',{ic:'archive',w:650,h:320,c:60,m:m.luc})+S.day('a','s')+S.day('b','s'))+b(2,md('a',txt(1440,850,'Redis',m.luc,72)));})(), 1);

them('tra', 'Đúng ngăn mới lấy', [
  'Trên bảng thống kê đơn của Sao Mai, mỗi bưu cục có một ngăn riêng.',
  '{1}Muốn tìm đúng ngăn, ta ghép tên ứng dụng, tên bảng và mã bưu cục thành {a}khoá tra cứu.',
  '{2}Tìm không thấy bản lưu thì mới đếm và cất kết quả cho lần sau, đó là một lần trượt.',
  '{3}Nếu tìm thấy, mình dùng lại ngay, gọi là một lần trúng.'],
  'Look up the depot before counting', term(110,225,1700,458,'Cache-aside',m.lam,[{b:1,s:'    key = «v#a:f"tradon:board:{depot}"»'},{b:1,s:'    note = await store.get(key)'},{b:2,s:'    if note is None:'},{b:2,s:'        numbers = await count(depot)'},{b:3,s:'    …'}],{cach:72}).replace('font-size="40"','font-size="44"')+b(2,txt(505,818,'Miss → Count',m.nau,62))+b(3,txt(1400,818,'Hit → Reuse',m.luc,62)), 1);

them('nhanh', 'Bốn lượt hỏi', [
  'Bạn nhìn bốn lần hỏi liên tiếp trong lần đo của bài nhé.',
  '{1}Lượt đầu hỏi Huế phải đếm nên mất khoảng nửa giây, {2}hai lượt sau cũng hỏi Huế đều chưa tới một phần nghìn giây.',
  '{3}Đến Hà Nội thì lại phải {a}đếm từ đầu, vì mình vừa đổi ngăn.',
  'Bài dùng bản mô phỏng trên cùng máy, nên đừng lấy tốc độ ấy hẹn với khách khi còn phải đi qua mạng.'],
  'A different depot needs its own count', bang2(['Depot','Lookup','Lab time'],[['HUE','Miss','510.3 ms',m.nau],['HUE','Hit','0.3 ms',m.luc],['HUE','Hit','0.2 ms',m.luc],['HN','Miss','503.4 ms',m.nau,'a']],{tu:1,chia:[.29,.31,.4],c:52}).replaceAll('font-size="40"','font-size="44"').replaceAll('data-b="3"','data-b="2"').replaceAll('data-b="4"','data-b="3"'), 1);

them('han', 'Hạn của con số', [
  'Kết quả nhanh ấy đáng giữ trong bao lâu?',
  '{1}Bản đếm của bài được giữ {a}sáu mươi giây kể từ lúc ghi, thời hạn ấy gọi là TTL.',
  '{2}Bảng treo tường có thể chậm một chút. Tài xế thu tiền mà nhìn nhầm số cũ thì phiền.',
  'Với khoản phải thu, mình bỏ qua ngăn tạm và hỏi thẳng nguồn dữ liệu.'],
  'A cached count has a lifetime', bt('timer',380,493,285,m.cam)+b(1,md('a',txt(380,735,'TTL = 60 s',m.nau,62))+phan(730,325,1000,155,[['Board · reuse allowed',60,m.luc]]))+b(2,txt(1230,645,'Payment due',m.do,64)+txt(1230,798,'Read the source',m.xam,60)), 2);

them('xoa', 'Lúc nào tháo số?', [
  'Nếu bảng cần đổi ngay khi có thêm kiện, mình tháo bản đếm cũ xuống lúc nào?',
  '{1}Trước hết cơ sở dữ liệu phải xác nhận đã ghi thay đổi, bước đó gọi là commit.',
  '{2}Sau đó mình mới {a}xoá bản lưu để lần hỏi tới phải đếm lại nếu ngăn còn trống.',
  'Xoá sớm quá thì người khác có thể thấy ngăn trống và đếm lúc số gốc còn chưa đổi.'],
  'Commit first, then invalidate the cache', tt([['App','server'],['Database','database',m.luc],['Redis','archive',m.nau]],[[1,2,'Update',1],[2,1,'Commit OK',1,{tra:true}],[1,3,'Delete cached count',2,{mk:'a'}],['ghi',3,'Empty',2]]), 3);

them('doan1', 'Sau khi xoá', [
  'Một người đếm được bảy rồi đang quay về ngăn kéo, đúng lúc số thật tăng thành tám.',
  'Mình đã ghi xong thay đổi rồi xoá bản lưu, vậy khi người đếm về, ngăn sẽ trống, ghi bảy hay ghi tám?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Ngăn lại ghi bảy, vì mình chỉ xoá được thứ đang nằm trong ngăn.',
  'Tay người đang về vẫn cầm kết quả cũ.'],
  'A reader is on the way back. What gets saved?', cau3(hoiH('archive'),445,['Empty','7 parcels','8 parcels'],1,'reviewer/nghi'), 3);

them('cham', 'Lần ghi đến muộn', [
  'Mình tua chậm cuộc chạy đua trong lab nhé.',
  '{1}Người đọc lấy số bảy ở đầu đoạn này, rồi sau một phần mười giây, {2}bên ghi đổi thành tám và xoá bản lưu.',
  '{3}Đến mốc hai phần mười giây người đọc mới cất số bảy, và lúc ấy {a}hạn giữ mới bắt đầu.',
  'Cái đồng hồ chạy đúng từng giây mà bảng vẫn sai ngay từ đầu.'],
  'An old count can land after deletion', truc(280,580,1360,[[0,'0 s'],[.5,'0.1 s'],[1,'0.2 s']],{c:52})+b(1,bt('eye',280,335,152,m.lam)+txt(280,493,'Read 7',m.lam))+b(2,bt('trash-2',960,335,152,m.nau)+txt(960,493,'8 · Delete',m.nau))+b(3,bt('archive',1640,335,152,m.do)+txt(1640,493,'Save 7',m.do)+md('a',txt(960,831,'TTL starts at the late write',m.do,66))), 3);

them('phien', 'Đổi ngăn', [
  'Lần thử kế tiếp, số thật đang là tám, mình cho người đếm nhớ {1}số ngăn đang dùng trước khi rời phòng.',
  '{2}Khi số thật lên chín và đã ghi xong, mình chuyển sang ngăn mới bằng cách {a}tăng số phiên bản.',
  'Người về muộn cứ việc cất số tám vào ngăn cũ.',
  '{3}Ngăn mới vẫn trống cho đến khi lượt đọc tiếp theo đi đếm và ghi chín.'],
  'Pick the edition before counting', term(115,225,1690,340,'After commit',m.lam,['async def change_numbered():',{b:2,s:'    await store.«v#a:incr("edition:HUE")»'}]).replace('font-size="40"','font-size="44"')+b(1,drawer(170,610,'Edition 0','8',m.nau,2))+b(2,ten(850,765,1065,765)+drawer(1100,610,'Current edition','None → 9',m.luc,3)), 3);

them('nhieu', 'Năm mươi lượt cùng trượt', [
  'Đổi phiên bản giúp tránh đọc nhầm số cũ. Sang thí nghiệm khác, năm mươi lượt cùng hỏi khi ngăn trống thì sao?',
  '{1}Trong thí nghiệm, cả năm mươi lượt đều thấy trống trước khi có ai kịp ghi kết quả.',
  '{2}Hàm mô phỏng truy vấn phải đếm {a}năm mươi lần để ai cũng nhận cùng số bảy.',
  'Hiện tượng nhiều lượt cùng trượt rồi cùng làm lại việc ấy gọi là stampede.'],
  'One expiry can trigger 50 counts', txt(960,293,'50 simultaneous requests',m.nau,64)+b(1,luoi(180,375,880,[[50,m.do]],{n:50,cot:10}))+b(2,md('a',txt(1430,486,'50 counts',m.do,70))+txt(1430,668,'Same answer',m.xam,54)+txt(1430,798,'7',m.luc,96)), 4);

them('but', 'Một tay cầm bút', [
  'Ở phòng giữ đồ, mình để đúng một cây bút cạnh ngăn kéo, ai lấy được bút thì đi đếm trước.',
  '{1}Trong Redis, ta xin quyền ấy bằng lệnh chỉ ghi nếu chỗ giữ bút đang trống, nhờ tuỳ chọn NX.',
  '{2}Xin xong phải {a}nhìn lại ngăn, vì người trước có thể vừa cất kết quả rồi trả bút.',
  'Chưa lấy được bút thì chờ rồi thử lại. Hết số lần thử mà ngăn vẫn trống thì tự đi đếm.'],
  'Claim the pen, then check the drawer again', tt([['Worker','server'],['Redis','archive',m.nau]],[[1,2,'SET NX · 10 s',1],[2,1,'Claim result',1,{tra:true}],[1,2,'Read again',2,{mk:'a'}],[2,1,'Count available',2,{tra:true}],[1,2,'Release if held',2]]), 4);

them('bot', 'Bao nhiêu lần đếm?', [
  'Lần chạy ấy có {1}năm mươi lượt đếm ban đầu. {2}Trừ một lượt khi dùng bút, mình bớt được {a}bốn mươi chín lượt đếm.',
  '{3}Quyền giữ bút cũng hết hạn sau mười giây, phòng khi tiến trình giữ bút dừng đột ngột.',
  'Nếu quá hạn, người khác có thể lấy bút. Khi trả bút, mình kiểm tra quyền sở hữu và chỉ xoá khoá của mình trong cùng một bước.',
  'Kết quả một lần đếm ấy đâu phải lời hứa cho mọi lần chạy.'],
  'How many counts did the pen save?', bieudo([['Plain',50,'50',m.do],['With pen',1,'1',m.luc]],{cao:400,c:56})+b(2,md('a',txt(960,718,'50 − 1 = 49 fewer counts',m.luc,68)))+b(3,txt(960,875,'Pen lifetime: 10 s',m.nau)), 4);

them('doan2', 'Câu hỏi giống hệt', [
  'Giờ mình giữ cả câu trả lời của mô hình ngôn ngữ để bớt tiền mỗi lần hỏi.',
  'An hỏi “Hàng của tôi đâu rồi?”, Bo hỏi y hệt, mà mình chỉ dùng câu hỏi làm khoá.',
  'Bo sẽ thấy đơn của Bo, thấy đơn của An, hay được hỏi lại mã đơn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bo thấy đơn của An, vì chương trình mở đúng ngăn cũ mà chẳng hề hỏi lại mô hình.'],
  'Two customers ask “Where is my parcel?”', cau3(hoiH('message-square'),445,['Bo sees Bo’s parcel','Bo sees An’s parcel','Bo must enter a code'],1,'builder/ngac'), 5);

them('du', 'Đổi dữ kiện đổi ngăn', [
  'Ta cần ghi thêm gì ngoài câu hỏi lên mặt ngăn kéo?',
  '{1}Trước hết là mô hình nào đang trả lời và phiên bản của lời hướng dẫn mình đưa cho mô hình.',
  '{2}Tiếp đến là {a}dữ kiện của đúng khách và đơn hàng, rồi mới tới câu hỏi.',
  'Ví dụ chỉ có tên, mã đơn và địa chỉ. Nếu câu trả lời phụ thuộc trạng thái đơn, mình thêm cả trạng thái vào khoá.'],
  'Key the answer by every input it depends on', term(110,230,1700,272,'Answer key',m.lam,[{b:1,s:'MODEL, PROMPT = "sao-mai-small", "v3"'},{b:2,s:'…'}]).replace('font-size="40"','font-size="44"')+b(2,md('a',txt(960,556,'+ facts + question',m.lam,44))+drawer(165,605,'An','SM-2001',m.lam,2)+drawer(1100,605,'Bo','SM-2052',m.luc,2)), 5);

them('gia', 'Tiết kiệm thật không?', [
  'Ở lần thử với bốn câu hỏi, mô hình giả đếm số lượt phải trả tiền.',
  '{1}Chỉ nhìn câu hỏi tốn hai lượt mà lại lộ đơn. {2}Giữ đủ đầu vào tốn ba lượt vì Bo gõ hơi khác.',
  '{3}Vẫn giữ đủ dữ kiện nhưng sửa chữ hoa, khoảng trắng và dấu cuối câu thì còn {a}hai lượt.',
  'Lần này hai khách vẫn thấy đúng đơn của mình.'],
  'Four questions, three ways to build a key', cdung([['Question only',2,m.do],['Exact inputs',3,m.lam],['Normalised',2,m.luc,'a']],{tu:1,y:770,h:440,c:62,cn:52})+b(3,txt(960,924,'Paid calls in the simulation',m.nau,48)), 5);

them('giong', 'Một chữ đổi ý', [
  'Nhưng từ chỗ sửa khoảng trắng đến chỗ coi hai câu na ná là một thì xa lắm nhé.',
  '{1}“Tôi còn huỷ được không?” và “Tôi hết huỷ được rồi à?” nghe rất giống nhau, nhưng thử đáp có xem.',
  '{2}Với chuyện riêng của khách, mình không dùng lại câu trả lời chỉ vì câu hỏi {a}gần nghĩa.',
  'Câu bị lỗi hoặc đứt giữa chừng cũng chẳng đáng cất.'],
  'Similar wording can change the meaning', bt('message-square',960,328,176,m.cam)+b(1,txt(960,508,'“Can I still cancel?”',m.lam,68)+txt(960,665,'“Is it too late to cancel?”',m.nau,68))+b(2,banner(783,154,'x','No similarity matching for private data',m.do,{mk:'a'})), 5);

them('kexau', 'Còn ngăn phía ngoài', [
  'Kẻ xấu có khi chỉ cần hỏi đúng một câu quen thuộc là đọc được địa chỉ của khách khác.',
  '{1}Cho lưu công khai thì máy trung gian có thể dùng riêng địa chỉ trang làm khoá, dù mình đã chia ngăn theo người.',
  '{2}Mình dặn rõ đây là {a}phản hồi riêng, không được lưu.',
  'Trong Redis mình cũng chọn dạng dữ liệu văn bản JSON để tránh chạy mã lạ khi đọc bản lưu.'],
  'Private replies need protection on the way back', tt([['Client','monitor'],['Proxy','server',m.nau],['API','server',m.luc]],[[1,2,'GET /me',1],[2,3,'GET /me',1],[3,2,'private, no-store',2,{tra:true,mk:'a'}],[2,1,'Private profile',2,{tra:true}],['ghi',2,'No saved copy',2]]), 6);

them('mat', 'Nếu ngăn kéo kẹt', [
  'Lỡ ngăn kéo kẹt thì sao, mình đóng luôn phòng giữ hành lý à?',
  '{1}Bảng của Sao Mai vẫn có thể tự đếm nếu cơ sở dữ liệu còn đủ sức.',
  '{2}Mình giới hạn cả lúc nối lẫn lúc chờ dữ liệu, rồi khi gặp lỗi Redis thì {a}quay về nguồn.',
  'Không giới hạn thời gian thì cả nhóm cứ đứng kéo ngăn, trong khi va li vẫn ở ngay bên cạnh.'],
  'A Redis outage need not stop the board', (()=>{const S=sodo();return S.nut('a',420,560,'Board',{loai:'app',w:485,h:315,c:66})+S.nut('r',1450,370,'Redis offline',{loai:'cache',w:555,h:240,c:54,hong:true})+b(1,S.nut('d',1450,777,'Database',{loai:'db',w:555,h:280,c:58}))+b(2,S.day('a','r',{m:m.do,net:'15 12'})+S.day('a','d',{m:m.luc})+md('a',txt(478,850,'Count directly',m.luc,53)));})(), 7);

them('cty', 'Tập lúc mất Redis', [
  'Nếu là người phụ trách bảng ở Sao Mai, mình sẽ hỏi nhóm vận hành một câu trước khi cho dùng thật.',
  '{1}Khi tắt bộ đệm trong môi trường thử, nguồn dữ liệu có gánh nổi các lượt hỏi dồn đến không?',
  '{2}Mình còn thử lúc hết kết nối cho mượn, vì có cách cấu hình báo lỗi ngay, có cách cho {a}xếp hàng chờ.',
  'Còn bảng được cũ bao lâu thì phải hỏi người dùng bảng.'],
  'Test the fallback under load', bt('database',440,510,310,m.lam)+b(1,txt(440,782,'Cache off',m.nau,64)+txt(1280,307,'Pool exhausted',m.xam,62))+b(2,txt(1280,486,'Fail immediately',m.do)+lo(895,594,770,130,5,5,m.cam)+md('a',txt(1280,820,'Or wait in line',m.luc))), 7);

them('pv', 'Phỏng vấn', [
  '“Em đã xoá sau khi ghi thành công, sao bảng lại hiện số cũ?”',
  '{1}Em sẽ tìm lượt đọc đã lấy số trước lúc ghi nhưng lại cất kết quả sau lúc xoá.',
  'Em cho lượt đọc chọn {a}phiên bản trước khi đếm. Bên ghi đổi phiên bản sau khi ghi thành công và vẫn đặt hạn cho bản cũ.',
  '{2}Nếu em chỉ rút ngắn hạn, số sai vẫn có thể hiện ra, dù trong thời gian ngắn hơn.'],
  '“Why did the stale count come back?”', pvH('archive','Pick edition before counting','“Just shorten the TTL”',{c:54}), 8);

them('bt', 'Thử với ngăn trống', [
  'Đến lượt bạn làm bộ đệm dùng chung rồi cho năm mươi lượt cùng hỏi một khoá, xem hàm tạo kết quả chạy mấy lần.',
  'Tiếp theo, thử tra đơn không tồn tại. Kết quả phải khác số không và chỉ được lưu tối đa năm giây.',
  'Cuối cùng, thử cho Redis ngừng trả lời ngay trong lúc tính, xem người gọi còn nhận được kết quả không.'],
  'Test missing data and missing Redis', viec('Exercise the shared cache',['50 concurrent calls on one key','Missing vs zero · check the TTL','Lose Redis during the calculation'],'coder/viet'), 8);

them('tom', 'Trước khi kéo ngăn', [
  'Lần sau nghe mình đoán bảy chiếc, bạn cứ hỏi mình vừa mở ngăn nào nhé.',
  '{1}Dùng lại kết quả thì đặt hạn, {2}ghi xong mới xoá hoặc đổi phiên bản.',
  '{3}Khi nhiều người hỏi cùng lúc, ta chia nhau dùng một cây bút và {4}chỉ trả lời đúng người có quyền xem.',
  'Giờ thử ghép các bước lại, từ lúc tài xế gửi ảnh giao hàng đến lúc chính tài xế lấy ảnh về.'],
  'Which answer may we reuse?', tom4([['timer','Set a TTL','Limit reuse',m.lam,m.nenLam],['archive','Commit','Then invalidate',m.cam,m.nenCam],['pen','One pen','Check again',m.luc,m.nenLuc],['lock','Privacy','Include the user',m.do,m.nenDo]],'coder/mung','Next: photos').replaceAll('font-size="38"','font-size="44"'), 8);
