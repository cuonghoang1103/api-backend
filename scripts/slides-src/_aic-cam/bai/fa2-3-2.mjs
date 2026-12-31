import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.2 — Bếp đã tắt mà chưa ai trả. Số lấy từ: goc/fa-3-2.vi.txt, mô phỏng Archive.
export const meta={so:'3.2',slug:'03-02-db-session-dep',web:'fa-3-2-db-session-dep',ten:'Tiêm session cơ sở dữ liệu',en:'Injecting a database session',moc:'Session',icon:'🔥',sau:'3.3 · Xác thực bằng dependency',chuong:CH[3],
 bar:[['flame','Camp stoves'],['search','Missing parcel'],['undo','Cleanup'],['clock','Timing'],['save','Commit'],['shield','Limits'],['users','Team choice'],['flag','Exercise']],lienKet:[],
 hoi:['Có dòng đóng phiên rồi, sao vẫn hết chỗ?','Lỗi có thể khiến hàm dừng trước dòng đó.','Bọc chỗ trao phiên bằng with hoặc try và finally.']};
const tag=(x,y,s,mau=m.xam,c=56)=>T(x,y,s,{m:mau,c,giua:true});
const burner=(x,y,taken)=>'<g transform="translate('+x+' '+y+')">'+hop(-175,-60,350,185,{n:taken?'#fde8e0':'#e4f5e9',v:taken?m.do:m.luc,day:10})+
 '<path d="M-135 -92H135 M-100 -92V-60 M100 -92V-60 M-140 130v25 M140 130v25" stroke="#454545" stroke-width="20" stroke-linecap="round"/>'+tron(taken?'x':'check',0,32,63,taken?m.do:m.luc)+'</g>';
const rack=(n,y)=>[400,960,1520].map((x,i)=>burner(x,y,i<n)).join('');
const loan=sodo(), receipt=sodo();

them('on', 'Mì chưa kịp nấu', [
  'Mình bưng nồi mì đi một vòng quanh trại mà chẳng thấy ai đang nấu.',
  'Vậy mà bạn trực lại báo cả ba chiếc bếp đều có người mượn.',
  'Mì của mình đã ngâm đủ lâu để tự mềm, còn bếp vẫn chưa về.',
  'Mình cùng tìm xem vì sao chương trình cũng hết chỗ như vậy và làm cách nào để trả chỗ kể cả khi gặp lỗi.'],
  bia('All stoves\nare out','Who forgot to return one?',bt('cooking-pot',1430,335,235,m.cam)+nv('builder/ngac',1430,945,445)));

them('bep', 'Mượn để dùng', [
  'Ở câu lạc bộ, mỗi nhóm mượn một bếp cho lượt nấu của mình, xong thì trả để nhóm khác mượn.',
  '{1}Trong bài thử, thay ba bếp bằng ba bàn để đọc ghi dữ liệu, bạn sẽ thấy cùng một chuyện.',
  'Khoảng làm việc từ khi mở đến khi đóng gọi là {a}một phiên, hay session.',
  'Con số ba là của mô hình mình đang thử nhé.'],
  'Three stoves stand for three lab desks',rack(0,370)+b(1,[400,960,1520].map(x=>ten(x,555,x,655)+bt('database',x,755,140,m.lam)).join('')+md('a',tag(960,910,'Borrow a desk for one session',m.lam))), 1);

them('lan', 'Lượt nấu bình thường', [
  'Trước khi tìm bếp mất, mình xem thử một lượt mà người mượn có trả.',
  'Đường tra đơn lấy một bàn, rồi dùng bàn để tìm đơn theo mã người gọi gửi tới.',
  '{1}Vì có đơn, chương trình đi tiếp tới dòng {a}trả bàn và báo trạng thái cho khách.',
  'Bạn nhìn số chỗ trống sau lượt gọi nhé, cả ba đã sẵn sàng cho người tiếp theo.'],
  'A successful lookup returns the desk',term(105,240,1100,480,'SM-2002',m.lam,['    desk = archive.desk()','    parcel = desk.parcel(code)','    if parcel is None:','        …',{b:1,s:'    «x#a:desk.close()»'}])+b(1,dongho(1510,455,170,1,'3',m.luc,{p:'Free desks'})+banner(785,150,'check','200 OK     "free desks": 3',m.luc)), 2);

them('lo', 'Bỏ dở', [
  'Nhưng có nhóm mượn bếp xong mới phát hiện quên mang nồi, chạy đi tìm nồi rồi quên luôn bếp.',
  'Khi mã đơn không tồn tại, chương trình cũng bỏ dở giữa chừng như thế.',
  '{1}Hàm báo lỗi không tìm thấy rồi thoát ngay, bỏ qua {a}dòng đóng phiên bên dưới.',
  'Người hỏi nhận đúng thông báo, còn người trực nhìn quanh thấy thiếu một bếp.'],
  'An exception skips the close below it',loan.nut('d',330,555,'Take desk',{w:415,h:220,c:54,ic:'database'})+loan.nut('p',960,555,'Missing',{w:405,h:220,c:54,ic:'search'})+loan.day('d','p')+b(1,loan.nut('e',1570,350,'404',{w:420,h:210,m:m.do,c:60,ic:'x'})+loan.day('p','e',{m:m.do})+loan.nut('c',1570,780,'Close',{mo:true,w:420,h:210,c:54,mk:'a',ic:'undo'})+loan.day('p','c',{net:'14 20',m:m.nhat})+tag(955,845,'Skipped',m.do)), 2);

them('doan1', 'Khách gõ đúng', [
  'Ba khách liên tiếp hỏi cùng một mã không tồn tại trên đường vừa xem, rồi khách kế tiếp gửi mã có thật.',
  'Bạn nghĩ khách cuối nhận được trạng thái đơn, lỗi không tìm thấy hay thông báo dịch vụ tạm thời không dùng được?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Dịch vụ tạm thời không dùng được, vì cả ba bàn đều đang bị giữ.',
  'Mã đúng vẫn chẳng giúp được gì khi chưa có bàn để tra.'],
  'Three misses, then a valid code. What arrives?',cau3(hoiH('package'),470,['200 OK','404 Not Found','503 Service Unavailable'],2,'buddy/nghi'), 2);

them('mat', 'Đếm chỗ trống', [
  'Bắt đầu với ba chỗ, trừ một chỗ cho lần bỏ dở đầu tiên thì còn hai.',
  '{1}Lần kế còn một, thêm lần nữa thì {a}hết sạch, dù chẳng ai đang đọc gì cả.',
  'Kiểu mượn mà không trả làm số chỗ dùng được cứ giảm dần gọi là rò rỉ tài nguyên.',
  'Trong mô phỏng, người đến sau chờ nửa giây rồi mới nhận lỗi hết chỗ.'],
  'Count free desks after each miss',cdung([['Start',3,m.lam],['First',2,m.cam]],{x:125,w:830,y:740,h:390,max:3})+b(1,cdung([['Second',1,m.nau],['Third',0,m.do,'a']],{x:955,w:830,y:740,h:390,max:3})+tag(960,905,'3 - 1 - 1 - 1 = 0 free',m.do)), 2);

them('trao', 'Tạm dừng để trao', [
  'Bạn trực sẽ lo cả việc phát bếp lẫn nhận lại.',
  'Mình dùng Depends để nhờ FastAPI gọi hàm chuẩn bị.',
  'Hàm này mở phiên rồi tạm dừng ở chữ {a}yield để trao phiên cho đường xử lý.',
  '{1}Khi mọi việc suôn sẻ, hàm chuẩn bị chạy tiếp từ chỗ tạm dừng và đóng phiên.',
  'Nghe có vẻ xong rồi, nhưng mình mới thử người có đủ nồi thôi.'],
  'yield pauses while the route uses the desk',term(110,280,915,540,'careless',m.nau,['def careless():','    desk = archive.desk()','    «v#a:yield desk»',{b:1,s:'    desk.close()'}])+mt(1070,565,1720,565,'Desk to route',m.lam,{dy:-75,c:54})+b(1,mt(1720,720,1070,720,'Normal return',m.luc,{dy:82,c:52})), 3);

them('nem', 'Lỗi quay về đâu', [
  'Bạn nhìn chiều mũi tên lúc đường xử lý báo lỗi nhé.',
  'FastAPI đưa lỗi ngược về hàm cho mượn, ngay tại {a}chỗ vừa trao phiên.',
  '{1}Nếu chỉ viết lệnh đóng ở dòng kế tiếp, lỗi làm hàm dừng trước khi chạm tới dòng đó.',
  'Vậy là mình đã chuyển chỗ viết lệnh, còn chiếc bếp thất lạc thì vẫn nằm nguyên ở chỗ cũ.'],
  'The error comes back at yield',tt([['Lender','database'],['Route','code',m.nau]],[[1,2,'yield desk',0],[2,1,'Exception at yield',0,{m:m.do,mk:'a'}],['ghi',1,'Close skipped',1,{m:m.do}]]), 3);

them('boc', 'Dành phần dọn', [
  'Mình cần một chỗ dành riêng cho việc dọn, dù người nấu ăn xong hay bỏ dở.',
  'Python có cách viết cho việc này, bạn đặt đoạn trao phiên trong khối thử chạy, gọi là try.',
  '{1}Rồi mình chuyển lệnh đóng vào phần {a}cuối cùng phải chạy, gọi là finally.',
  'Lỗi vẫn được báo cho người gọi, nhưng chỗ vừa mượn đã có người lo trả.'],
  'finally protects the return',term(110,245,980,650,'careful',m.lam,['def careful():','    desk = archive.desk()','    try:','        yield desk',{b:1,s:'    «x#a:finally:»'},{b:1,s:'        desk.close()'}])+b(1,burner(1470,475,false)+tag(1470,770,'404, still 3 free',m.luc)), 3);

them('gon', 'Viết gọn', [
  'Chiếc bàn mô phỏng đã biết tự trả khi mình bước ra khỏi đoạn dùng bàn.',
  'Nhờ vậy mình có thể dùng {a}with để viết gọn cả phần dọn.',
  '{1}Trong bài thử, ngay cả khi đường xử lý gặp lỗi chia cho không, số bàn trống vẫn trở về ba.',
  'Bạn để ý dòng trao phiên được thụt vào trong nhé, đấy là lúc bàn vẫn đang cho mượn.'],
  'This desk supports a with block',term(200,255,1520,365,'short',m.luc,['def short():','    «x#a:with archive.desk() as desk:»','        yield desk'])+b(1,muc(270,765,1380,'500   Internal Server Error',1,'3 free desks',{c:50,m:m.luc})), 3);

them('do', 'Đo cùng một lỗi', [
  'Để so cho công bằng, mỗi cách viết đều bắt đầu với ba bàn trống và nhận cùng một chuỗi yêu cầu.',
  'Sau lượt thành công, cả ba cách đều còn đủ bàn.',
  '{1}Sau một lỗi không tìm thấy và một lỗi chia cho không, cách đầu chỉ còn một bàn trống.',
  '{2}Cách có phần dọn riêng và {3}cách viết gọn vẫn {a}đủ ba, nên chỉ thử đường chạy tốt thì mình chẳng phân biệt được gì.'],
  'Only the error cases expose the leak',bang2(['Free desks','OK','Missing','Crash'],[['Plain yield','3','2','1',m.do],['finally','3','3','3',m.luc],['with','3','3','3',m.luc,['a',3]]],{chia:[.34,.18,.25,.23],c:54,tu:1}), 3);

them('luc', 'Trả vào lúc nào', [
  'Đã biết cách trả, giờ mình cần biết lúc nào thì bếp rảnh cho người tiếp theo.',
  'Theo mặc định trong bài thử, phải gửi xong câu trả lời mới {a}đóng phiên.',
  '{1}Nếu chọn giữ phiên trong phạm vi hàm xử lý, hàm vừa xong là đóng, rồi mới gửi.',
  'Cả hai lượt đều trả đúng trạng thái đơn, nên mình phải xem thứ tự ghi trong nhật ký mới nhận ra.'],
  'Scope changes when cleanup runs',tag(365,330,'request',m.lam)+truc(300,480,1320,[[0,'Take'],[.32,'Handle'],[.64,'Send'],[1,'Close',m.luc]],{c:48})+md('a',bt('undo',1620,345,130,m.luc))+b(1,tag(365,700,'function',m.nau)+truc(300,825,1320,[[0,'Take'],[.32,'Handle'],[.64,'Close',m.luc],[1,'Send']],{c:48})+bt('undo',1145,695,125,m.luc)), 4);

them('luu', 'Đóng khác lưu', [
  'Bếp rảnh mới cho mình biết người nấu đã trả đồ, còn cơm đã chín chưa lại là chuyện khác.',
  'Tương tự, đóng phiên chỉ trả chỗ và bỏ những sửa đổi chưa lưu trong mô hình này.',
  '{1}Muốn thay đổi trạng thái đơn có hiệu lực, mình cần bước {a}xác nhận lưu, gọi là commit.',
  'Bây giờ mình cố tình làm bước xác nhận ấy hỏng để xem khách nghe tin gì.'],
  'Closing and saving do different jobs',burner(470,440,false)+tag(470,710,'Close',m.luc,75)+tag(470,840,'Return the desk')+b(1,bt('save',1410,465,255,m.lam)+md('a',tag(1410,710,'Commit',m.lam,75))+tag(1410,840,'Keep the edit')), 5);

them('doan2', 'Tin nào đến trước', [
  'Mình để bước lưu sau chỗ trao phiên, vẫn dùng phạm vi mặc định và cho bước lưu thất bại.',
  'Tài xế sẽ thấy báo đã lưu, thấy báo lỗi máy chủ hay không nhận được gì cả?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tài xế thấy báo đã lưu vì câu trả lời đã gửi đi trước.',
  'Lỗi máy chủ xảy ra thật, nhưng đến lúc ấy thì mình đâu sửa được tin đã gửi.'],
  'What does the driver see if a late commit fails?',cau3(hoiH('smartphone'),470,['200 OK, saved','500 Internal Server Error','No response'],0,'translator/ngac'), 5);

them('doc', 'Đọc lại mới biết', [
  'Bạn nhìn lại đúng mã đơn tài xế vừa báo thất lạc trong bài thử.',
  'Điện thoại đã nhận tin thành công, còn việc lưu sau đó lại hỏng bên máy chủ.',
  '{1}Khi hỏi lại, đơn vẫn đang {a}chờ như cũ.',
  'Nếu chỉ nhìn câu trả lời đầu tiên, có lẽ tài xế đã cất điện thoại đi làm việc khác rồi.'],
  'Read SM-2006 back after the failed save',tt([['Driver','phone'],['Server','server',m.nau]],[[1,2,'Mark lost',0],[2,1,'200 OK   "saved"',0,{tra:true}],['ghi',2,'Commit fails',0,{m:m.do}],[1,2,'Read SM-2006',1],[2,1,'200 OK   "waiting"',1,{tra:true,mk:'a'}]]), 5);

them('cty', 'Nhóm chọn một chỗ', [
  'Ở Sao Mai, nhóm viết đường báo thất lạc muốn người duyệt nhìn thấy ngay lúc xác nhận lưu.',
  'Vì thế nhóm đặt bước ấy {a}trong hàm xử lý, sau khi đổi trạng thái và trước khi báo thành công.',
  '{1}Nếu lưu hỏng như trong bài thử, khách nhận lỗi máy chủ.',
  'Đổi lại, người viết mỗi đường có sửa dữ liệu phải nhớ gọi bước lưu.'],
  'Commit before promising success',term(100,280,1110,520,'Inside the route',m.lam,['    desk.change(code, status="lost")','    «v#a:desk.commit()»','    return "saved"'])+b(1,den(1510,235,430,'do')+tag(1510,745,'500',m.do,72)+tag(1510,862,'Commit failed',m.do,50)), 5);

them('kexau', 'Ai đang giữ bếp', [
  'Nếu người lạ cứ hỏi mã không tồn tại ở phiên bản rò rỉ, khách khác có thể hết chỗ để tra.',
  '{1}Bọc phần cho mượn giúp trả chỗ khi lỗi, nhưng người đọc chậm vẫn có thể giữ phiên lâu nếu câu trả lời dài.',
  'Khi gửi không cần phiên nữa, nhóm có thể chọn {a}đóng sớm.',
  'Nếu hết chỗ, mình giới hạn thời gian chờ rồi báo khách thử lại.'],
  'Slow delivery can keep a desk busy',receipt.nut('s',365,430,'Server',{w:440,h:215,c:52,loai:'app'})+receipt.nut('p',1540,430,'Reader',{w:440,h:215,c:52,ic:'phone'})+receipt.day('s','p',{t:'Long response',c:49})+b(1,md('a',tag(960,660,'Release early if sending needs no desk',m.luc))+banner(780,150,'timer','Full after 0.5 s     503     Retry-After: 1',m.nau)), 6);

them('pv', 'Phỏng vấn', [
  '“Em đặt bước lưu sau chỗ trao phiên cho gọn có được không?”',
  '{1}Em sẽ hỏi xem lúc lưu thì câu trả lời đã gửi chưa.',
  'Nếu cả nhóm chọn phạm vi hàm, bước lưu ở phần dọn vẫn có thể chạy {a}trước khi gửi.',
  '{2}Còn nếu em nói cứ để mặc định cũng được thì em đã bỏ qua trường hợp báo thành công dù lưu hỏng.'],
  '“Can commit go after yield?”',pvH('save','With function scope it runs before sending.','“The default is fine too.”',{c:52}), 7);

them('bt', 'Thử báo thất lạc', [
  'Bạn thử viết đường báo thất lạc chỉ cho đơn đang trên xe, rồi ghi ra điều bạn mong thấy trước khi chạy.',
  'Lần đầu, kiểm tra trạng thái và sự kiện mới có được lưu cùng nhau không.',
  'Tiếp đó, báo lại chính đơn ấy để xem có bị từ chối không.',
  'Cuối cùng, cho bước lưu hỏng rồi thử với đơn khác vẫn đang trên xe. Đếm bàn trống sau từng lượt nhé.'],
  'Check the desk count after every call',viec('Predict first, then run',['Check the status and event together','Repeat the same report','Break commit and count free desks'],'coder/viet'), 8);

them('tom', 'Bếp đã về', [
  '{1}Mượn bếp cho một lượt nấu cũng như mở phiên cho một yêu cầu.',
  '{2}Mình bọc chỗ trao phiên để lúc bỏ dở vẫn trả được chỗ.',
  '{3}Mình lưu xong mới báo thành công. {4}Để tìm chỗ rò, mình thử gây lỗi rồi đếm bàn trống.',
  'Bài sau, bạn trực sẽ xem thẻ người tới mượn và kiểm tra cả quyền mượn đồ.'],
  'Three stoves back on the rack',tom4([['flame','Borrow','One request',m.cam,m.nen],['undo','Return','Even on error',m.lam,m.nenLam],['save','Commit','Before success',m.luc,m.nenLuc],['search','Check','Count free desks',m.nau,m.nen]],'coder/mung','Next: identity').replaceAll('font-size="38"','font-size="44"'), 8);
