import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.2 — Kiểu nâng cao: Optional, Union, trường có ràng buộc. Số lấy từ: goc/fa-2-2.vi.txt
export const meta = { so:'2.2', slug:'02-02-kieu-nang-cao', web:'fa-2-2-kieu-nang-cao', ten:'Kiểu nâng cao: Optional, Union, trường có ràng buộc', en:'Advanced types: Optional, Union, constrained fields', chuong:CH[2], lienKet:[], icon:'🏷️', moc:'Kiểu nâng cao', sau:'2.3 · Quản lý cấu hình',
  bar:[['tag','Two tags'],['list','Defaults'],['mail','Choices'],['phone','Errors'],['clock','Constraints'],['shield','Limits'],['users','Decisions'],['flag','Proof']],
  hoi:['Cho phép null có cho phép bỏ ô không?', 'Mình xem có mặc định chưa.', 'Kiểu và mặc định trả lời hai câu khác nhau.'] };

const chu=(x,y,s,mau=m.xam,c=60)=>T(x,y,s,{c,m:mau,giua:true});
const the=(x,y,s,mau)=>'<path d="M'+(x-270)+' '+y+' l90 -82 h455 v164 h-455 Z" fill="white" stroke="'+mau+'" stroke-width="7"/><circle cx="'+(x-170)+'" cy="'+y+'" r="17" fill="'+mau+'"/>'+chu(x+40,y,s,mau);
const boVai=x=>[0,1,2].map(i=>hop(x-350,290+i*119,700,115,{v:m.lam,n:m.nenLam,r:46})).join('')+hop(x-45,272,90,390,{v:m.nau,n:m.nenCam});
const ket=(x,y,yes)=>tron(yes?'check':'x',x,y,51,yes?m.luc:m.do);

them('on', 'Tìm mảnh bìa', [
  'Cả tổ may cúi xuống tìm một mảnh bìa dưới gầm bàn, còn mình thì đang cầm đúng mảnh bìa ấy.',
  'Bạn phụ trách bảo thiếu thẻ ghi màu viền, mình lại thấy có thẻ hẳn hoi, chỉ là khách gạch chéo bảo khỏi may viền.',
  'Chuyện bé thế mà đủ làm cả tổ hiểu khác nhau.',
  'Mình sẽ giúp bạn diễn tả chính xác từng lựa chọn ấy trên tờ khai gửi tới máy chủ.'],
  bia('Where is\nthe tag?','Optional, Union and field constraints',bt('tag',1430,350,235,TIM)+nv('researcher/doc',1430,940,405)));

them('the', 'Điểm khác biệt', [
  'Đây là hai bó vải đang chờ may viền, bạn nhìn vào chỗ buộc dây nhé.',
  '{1}Bó bên trái thiếu hẳn thẻ nên mình chưa biết khách muốn gì.',
  '{2}Bên phải có thẻ gạch chéo, tức là khách đã trả lời rất rõ rằng {a}không lấy viền.',
  'Trên phiếu Sao Mai, thiếu thẻ giống như bỏ qua một ô. Thẻ gạch chéo giống như chủ động gửi giá trị null.'],
  'A missing tag and a crossed tag say different things', boVai(485)+boVai(1435)+b(1,chu(485,825,'Field missing',m.nau))+b(2,the(1435,540,'',TIM)+bt('x',1475,540,145,TIM)+md('a',chu(1435,825,'Explicit null',TIM))), 1);

them('doan1', 'Có được thiếu không', [
  'Tên kiểu tiếp theo nghe rất dễ chịu, cứ như cho mình muốn làm gì cũng được.',
  'Trong mẫu Pydantic này, ô chữ có kiểu Optional và không có mặc định. Bạn được bỏ ô, gửi null hay được cả hai?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Bạn vẫn phải gửi ô ấy, nhưng ngoài chữ thì máy còn nhận cả null.',
  'Còn bỏ cả thẻ đi thì xưởng vẫn phải hỏi bạn cho ra lẽ.'],
  'Optional[str] with no default. What is allowed?', cau3(hoiH('tag'),460,['Omit, no null','Null, no omission','Both allowed'],1,'reviewer/nghi'), 1);

them('hai', 'Đọc từ phải qua', [
  'Mình chỉ cho bạn cách đọc hai dòng khai báo gần như giống hệt nhau này nhé.',
  '{1}Nhìn cuối dòng dưới, mình thấy có sẵn {a}giá trị để dùng khi thiếu, nên người gửi được bỏ qua ô ấy.',
  '{2}Giờ quay lại phần kiểu, cả hai dòng đều cho phép gửi chữ hoặc null. Trong Python, null ứng với None.',
  'Khác nhau đúng chỗ xưởng có sẵn câu trả lời hay chưa.'],
  'Look for a default, then inspect the type', term(130,235,1660,330,'Python  ·  Note',m.lam,['    b: str | None','    …',{b:1,s:'    d: str | None «x#a:= None»'}],{c:60}).replaceAll('font-size="40"','font-size="44"')+b(1,chu(960,680,'Omitted      b: refused      d: ok',m.nau))+b(2,chu(960,855,'Explicit null      b: ok      d: ok',m.luc)), 2);

them('bon', 'Thử theo cột', [
  'Bây giờ bạn dùng một ngón tay che cột cuối của bảng lại xem.',
  '{1}Hai dòng dưới có mặc định nên cho thiếu, kể cả dòng dùng một dấu gạch làm chữ thay thế.',
  '{2}Đổi tay che cột giữa, bạn sẽ thấy {a}hai dòng cho gửi null lại nằm cách nhau.',
  'Riêng dấu gạch kia vẫn là chữ, nên đừng gửi null rồi mong máy tự điền dấu gạch nhé.'],
  'Four combinations, two independent questions', chu(430,290,'Declaration',m.lam)+b(1,chu(1100,290,'Omit?',m.nau))+b(2,md('a',chu(1550,290,'Null?',TIM)))+['a: str','b: str | None','c: str = "-"','d: str | None = None'].map((s,i)=>{const y=425+i*145;return chu(430,y,s,m.xam,51)+b(1,ket(1100,y,i>1))+b(2,ket(1550,y,i%2))}).join(''), 2);

them('nhan', 'Một thẻ chọn cách báo', [
  'Giờ trên thẻ buộc vào bó vải còn có chỗ để khách chọn cách nhận tin khi hàng tới.',
  '{1}Nếu chọn thư điện tử, mình cần địa chỉ nhận thư, còn {2}chọn tin nhắn thì cần số điện thoại.',
  'Hai mẫu thẻ dùng cho cùng một việc mà lại đòi thông tin khác nhau.',
  'Kiểu cho phép nhận {a}một trong nhiều dạng như thế gọi là Union.'],
  'One tag selects the notification channel', (()=>{const S=sodo();return S.nut('n',400,570,'News',{w:480,h:310,ic:'tag',c:76,mk:'a'})+b(1,S.nut('m',1420,380,'Email address',{ic:'mail',w:730,h:270,c:60})+S.day('n','m',{t:'email',c:54}))+b(2,S.nut('s',1420,785,'Phone number',{ic:'phone',w:730,h:270,c:60,m:TIM})+S.day('n','s',{t:'sms',c:54,m:TIM}))})(), 3);

them('mau', 'Giữ đúng chữ trên thẻ', [
  'Cầm hai thẻ cạnh nhau, bạn sẽ thấy ô trên cùng có cùng tên, nghĩa là cách nhận tin.',
  '{1}Ở mẫu nhận thư, ô này phải ghi đúng chữ email.',
  '{2}Ở mẫu còn lại, ô này phải ghi {a}tên viết tắt của tin nhắn. Ô điện thoại cần đủ mười chữ số.',
  'Kiểu ấn định đúng giá trị được ghi như vậy gọi là Literal, giúp mình khỏi nhận một thẻ viết tuỳ hứng.'],
  'Each branch fixes its own tag value', term(110,225,1700,490,'Python  ·  excerpts',m.lam,['class ByMail(BaseModel):',{b:1,s:'    way: Literal["email"]'},{b:1,s:'    to: EmailStr'},'class BySms(BaseModel):',{b:2,s:'    way: Literal["«v#a:sms»"]'},{b:2,s:'    …'}]).replaceAll('font-size="40"','font-size="44"')+b(1,the(505,835,'email',m.lam))+b(2,the(1400,835,'sms',TIM)), 3);

them('doan2', 'Sai một số', [
  'Khách chỉ gửi nhãn tin nhắn và số điện thoại vỏn vẹn hai chữ số.',
  'Với cách ghép thông thường, chưa dặn máy chọn mẫu theo thẻ, bạn đoán máy báo một lỗi, hai lỗi hay ba lỗi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Trong bài thử lại ra ba, vì cả mẫu nhận thư cũng được đem ra xét.',
  'Mình chỉ định sửa số điện thoại mà bỗng phải tự hỏi thư điện tử của mình đã đi đâu.'],
  'Only way="sms" and phone="12". Plain union errors?', cau3(hoiH('phone'),460,['One','Two','Three'],2,'translator/ngac'), 4);

them('cong', 'Đếm lỗi theo mẫu', [
  'Mình tách ba lời phàn nàn ra theo đúng mẫu sinh ra chúng nhé.',
  '{1}Bên nhận thư chê sai cách nhận, rồi chê thiếu địa chỉ, vậy là hai lỗi.',
  '{2}Bên tin nhắn chỉ chê số điện thoại sai dạng, cộng thêm một thành {a}ba lỗi.',
  'Người điền nghe đủ ba câu dễ nghĩ cần bổ sung cả địa chỉ thư mới được nhận tin nhắn.'],
  'Two mail errors plus one phone error make three', term(130,235,1660,250,'Python  ·  plain union',m.lam,['class Plain(BaseModel):','    news: ByMail | BySms'],{c:54}).replaceAll('font-size="40"','font-size="44"')+phan(180,580,1560,150,[['Mail: way + to',2,m.nau,1],['SMS: phone',1,TIM,2]])+b(2,md('a',chu(960,855,'2 + 1 = 3 errors',m.do,75))), 4);

them('chon', 'Đọc nhãn trước', [
  'Xưởng có cách đơn giản hơn, đọc chữ trên thẻ trước rồi chỉ lấy đúng mẫu cần kiểm.',
  'Mình chỉ định ô cách nhận làm {1}nhãn phân biệt, tiếng Anh là discriminator.',
  '{2}Gặp nhãn tin nhắn, máy chỉ kiểm mẫu tin nhắn, nên lần này người gửi nhìn thấy đúng {a}lỗi số điện thoại.',
  'Nếu mẫu đã chọn có nhiều chỗ sai thì vẫn có thể nhận nhiều lỗi nhé.'],
  'Use way to select a single branch', tt([['Request','file-text'],['way','tag',m.nau],['BySms','phone',TIM]],[[1,2,'sms',1],[2,3,'Select BySms',2],['ghi',3,'“12”',2],[3,1,'news.sms.phone',2,{m:m.do,mk:'a'}]]), 4);

them('chim', 'Khách chọn bồ câu', [
  'Thử đến tấm thẻ mình thích nhất trong bài, khách đề nghị báo tin bằng chim bồ câu.',
  '{1}Nếu cứ thử từng mẫu như trước thì cả hai đều chê nhãn, lại thiếu cả địa chỉ lẫn số điện thoại.',
  '{2}Đọc nhãn trước, máy dừng ở {a}một lỗi ở ô nhận tin, vì nhãn lạ nên máy chưa chọn được mẫu.',
  'Mình có thể cất hai mẫu kia đi, còn con chim thì được nghỉ.'],
  'An unknown tag stops selection', the(960,335,'pigeon',m.nau)+b(1,muc(200,560,1520,'Try both forms',1,'4 errors',{c:54,h:95,m:m.do}))+b(2,muc(200,805,1520,'Read the tag first',.25,'1 error at news',{c:54,h:95,m:m.luc,mk:'a'})), 4);

them('rang', 'Luật bên trong mẫu', [
  'Quay về tấm thẻ tin nhắn, vì sao hai chữ số lại bị chê nhỉ?',
  '{1}Ô này có ràng buộc, tức là ngoài chuyện phải là chữ, nội dung còn phải theo một mẫu nhất định.',
  '{2}Vị trí đầu là số không, tiếp theo có {a}chín vị trí nữa, mỗi vị trí nhận một chữ số từ không đến chín.',
  'Điền đủ mười vị trí như ví dụ thì mẫu tin nhắn được nhận.'],
  'A phone constraint checks every digit', chu(960,295,'Phone pattern',m.lam)+b(1,chu(960,435,'^0[0-9]{9}$',TIM,75))+phan(160,560,1600,155,[['0',1,m.nau,1],['9 more digits',9,m.lam,2,'a']])+b(2,chu(960,855,'0900000001   →   BySms',m.luc)), 5);

them('gio', 'Chín giờ ở đâu', [
  'Trên thẻ báo giao còn có giờ, mà mình ghi chín giờ thì bạn bên kia hỏi ngay, chín giờ ở đâu?',
  '{1}Có sẵn một kiểu buộc thời điểm phải kèm {a}thông tin múi giờ, tên là AwareDatetime.',
  '{2}Trong bài thử, cùng ngày ấy và cùng giờ ấy, bỏ phần chênh lệch múi giờ ở cuối đi là bị từ chối.',
  'Mình khỏi tự viết hàm tìm phần còn thiếu.'],
  'A delivery time needs a time zone', (()=>{const S=sodo();return S.nut('a',420,545,'09:00',{w:570,h:320,ic:'clock',p:'24 Dec 2026',c:78,cp:50})+b(1,S.nut('b',1460,370,'Accepted',{w:610,h:240,m:m.luc,c:58})+S.day('a','b',{t:'+07:00',c:54,m:m.luc,mk:'a'}))+b(2,S.nut('c',1460,770,'Refused',{w:610,h:240,m:m.do,c:58})+S.day('a','c',{t:'No offset',c:54,m:m.do}))})(), 5);

them('so', 'Năm viết bằng gì', [
  'Cũng có ô mà mình muốn người gửi chọn đúng kiểu ngay từ đầu, chẳng hạn số lượng.',
  '{1}Khi kiểm số nguyên ở chế độ thường, Pydantic còn đổi giá trị đúng của kiểu luận lý thành số một.',
  '{2}Nếu việc đổi ngầm ấy gây rắc rối, mình chọn kiểu nghiêm hơn là StrictInt.',
  'Khi đó gửi chữ số năm dưới dạng chữ bị từ chối, còn gửi {a}số năm thì được nhận.'],
  'StrictInt rejects a number sent as text', tt([['Value','file-text'],['int','hash'],['StrictInt','shield',TIM]],[[1,2,'True',1],[2,1,'1',1,{tra:1}],[1,3,'“5”',2],[3,1,'REFUSED',2,{m:m.do}],[1,3,'5',2,{mk:'a',m:m.luc}]]), 5);

them('kexau', 'Mẫu gây chậm', [
  'Ngay cả một ô chỉ nhận chữ cũng có thể bị lợi dụng để làm máy bận rộn.',
  'Với mẫu lặp lồng nhau, kẻ xấu gửi chuỗi gần khớp khiến {1}bộ kiểm của Python phải thử rất nhiều cách chia.',
  'Trong bài thử, thêm ít chữ mà thời gian chờ đã tăng rõ rệt.',
  '{2}Nếu tự viết hàm kiểm, mình {a}chặn độ dài trước rồi tránh lồng các phép lặp vào nhau.'],
  'Limit length before a custom pattern check', chu(960,265,'Lab  ·  Python re  ·  seconds',m.nau,55)+b(1,cdung([['18 letters',.0099,m.lam],['20 letters',.0379,m.nau],['22 letters',.1666,m.do]],{y:675,h:285,max:.1666}))+b(2,md('a',chu(960,875,'Limit length before matching',m.luc))), 6);

them('cty', 'Quyết định của nhóm', [
  'Khi xem lại các thẻ, nhóm mình ở Sao Mai hỏi người viết phần xử lý xem họ cần nhận kiểu gì.',
  '{1}Nếu chấp nhận cả số nguyên lẫn chữ thì số năm gửi dưới dạng chữ có thể cứ thế đi tiếp dưới dạng chữ.',
  '{2}Muốn mọi nơi cùng nhận số, nhóm chọn {a}một kiểu đích và thống nhất có cho chuyển đổi hay không.',
  'Chỉ giữ hai mẫu khi thực sự có hai cách nhận tin khác nhau.'],
  'Choose one type when you need one result', chu(960,305,'int | str',m.nau,76)+b(1,phan(180,430,1560,175,[['“5” stays text',1,TIM],['5 stays numeric',1,m.lam]]))+b(2,banner(745,155,'hash','Need a number? Choose one target type',m.luc,{mk:'a'})), 7);

them('pv', 'Hỏi về địa chỉ', [
  'Người phỏng vấn đưa mình một thẻ nhận thư rồi hỏi, “Địa chỉ này qua kiểm tra thì có người đọc thư chứ?”',
  '{1}“Em dùng kiểu kiểm địa chỉ thư có sẵn, gọi là EmailStr, để kiểm {a}hình dạng địa chỉ.”',
  '“Để kiểm tra quyền truy cập hộp thư, em gửi thư rồi chờ người nhận xác nhận.”',
  '{2}Trả lời rằng đã kiểm xong nên chắc có người đọc là hứa hơi nhiều rồi.'],
  '“Will this email reach a reader?”', pvH('mail','Check the format, then verify by mail','“Someone reads it”',{c:54}), 7);

them('bt', 'Thẻ bằng chứng', [
  'Giờ bạn thiết kế thẻ cho người vừa giao hàng, có thể chụp ảnh, xin chữ ký hoặc nhờ hàng xóm nhận hộ.',
  'Trước hết chọn ô phân biệt ba mẫu, rồi thêm trường riêng mà từng mẫu cần.',
  'Tiếp theo, buộc giờ giao có múi giờ và tiền đã thu không âm, tối đa hai chữ số lẻ.',
  'Cuối cùng, thử để tên hàng xóm toàn dấu cách và thiếu số nhà rồi đếm lỗi nhé.'],
  'Test three kinds of delivery proof', viec('Photo, signature or neighbour?',['Tag each proof and add its fields','Constrain time and payment','Try a blank name and no house number'],'coder/viet'), 8);

them('tom', 'Không cần tìm dưới bàn', [
  'Lần sau cả tổ cúi xuống tìm thẻ, mình sẽ giơ tay sớm hơn một chút.',
  '{1}Thiếu thẻ thì xem có mặc định chưa, còn {2}thẻ gạch chéo có hợp lệ hay không thì xem kiểu.',
  '{3}Có nhiều mẫu thì dùng nhãn để chọn, rồi {4}kiểm từng ô bằng ràng buộc phù hợp.',
  'Nếu người điền các ô ấy lại là người chuẩn bị máy chủ, mình lấy cấu hình từ đâu?'],
  'Read the tag before choosing a form', tom4([['tag','Missing','Default?',m.nau,m.nenCam],['x','Null','Allowed type?',m.lam,m.nenLam],['list','Union','Pick by tag',m.luc,m.nenLuc],['clock','Constraint','Check the field',m.do,m.nenDo]],'coder/mung','Next: settings').replaceAll('font-size="38"','font-size="44"'), 8);
