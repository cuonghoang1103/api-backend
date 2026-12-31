import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.4 — Serialize: model_dump, alias, trường tính toán. Số lấy từ: goc/fa-2-4.vi.txt
export const meta = { so:'2.4', slug:'02-04-serialize-json', web:'fa-2-4-serialize-json', ten:'Serialize: model_dump, alias, trường tính toán', en:'Serialization: model_dump, aliases, computed fields', chuong:CH[2], lienKet:[], icon:'📄', moc:'Xuất dữ liệu', sau:'2.5 · Lab tờ sửa đơn hàng',
  bar:[['copy','Carbon copy'],['plus','Total'],['file-text','JSON'],['type','Names'],['pencil','Changes'],['shield','Permissions'],['users','Interview'],['flag','Practice']],
  hoi:['Sửa ghi chú mà sao mất số điện thoại?', 'Bản chép có thể mang theo giá trị mặc định.', 'Chỉ chép những ô mà khách thực sự gửi.'] };

const chu=(x,y,s,mau=m.xam,c=60)=>T(x,y,s,{c,m:mau,giua:true});
const phieu=(x,t,n,p,mau,k)=>hop(x+18,285,670,600,{n:'#e1e5ed'})+hop(x,265,670,600,{v:mau})+chu(x+335,355,t,mau,56)+chu(x+335,480,'Note',m.nhat,46)+(k?md(k,chu(x+335,560,n,mau)):chu(x+335,560,n,mau))+chu(x+335,695,'Phone',m.nhat,46)+chu(x+335,780,p,mau)+'<path d="M'+(x+45)+' 415 h580 m-580 205 h580" stroke="'+mau+'" stroke-width="5" stroke-dasharray="12 10"/>';

them('on', 'Một bản in kỳ lạ', [
  'Hai liên phiếu sửa áo nằm trước mặt mình. Bạn thợ may nhờ mình tìm xem ai đã xoá số điện thoại.',
  'Liên khách viết có đúng một dòng dặn sửa tay áo, vậy mà liên chuyển xuống xưởng lại mất số để gọi khách.',
  'Mình lật tờ giấy than lên, thấy chẳng có vết bút nào ở ô ấy.',
  'Mình sẽ chỉ bạn cách chuyển dữ liệu ra ngoài mà vẫn giữ đúng ý người viết.'],
  bia('Who erased\nthe number?','Serialization and partial updates',bt('copy',1450,360,230,m.lam)+nv('reviewer/ngac',1450,940,410)));

them('lien', 'Vết bút', [
  'Ở Sao Mai cũng có một đơn như vậy, khách chỉ dặn người giao bấm chuông hai lần.',
  '{1}Mình đặt liên sửa lên trên bản đang lưu, nhấc lớp giấy than lên xem khách đã đặt bút vào đâu.',
  'Chỉ {a}dòng ghi chú có nét mới, còn số điện thoại trên bản cũ vẫn cần dùng.',
  '{2}Chép xong lời dặn, mình vẫn phải gọi được cho khách bằng số ấy.'],
  'Only one field carries a pen stroke', phieu(150,'Change slip','ring twice','',m.lam,'a')+b(1,bt('pencil',955,495,135,m.nau))+b(2,phieu(1080,'Wanted result','ring twice','0000200500',m.luc)), 1);

them('goc', 'Chép gì ra ngoài', [
  'Trước khi tìm chỗ chép nhầm, mình lấy hoá đơn của một kiện hàng để bạn xem cách tạo từng liên.',
  '{1}Trong chương trình, tiền vẫn là số dùng để tính toán, thời điểm vẫn mang thông tin múi giờ.',
  '{2}Còn liên gửi ra ngoài cần cách viết mà nơi nhận đọc được.',
  'Việc chuyển dữ liệu từ đối tượng sang {a}dạng có thể gửi đi gọi là tuần tự hoá.'],
  'The same bill has several useful representations', (()=>{const S=sodo();return S.nut('b',400,580,'Bill',{w:480,h:310,ic:'file-text',c:74})+b(1,S.nut('p',1440,380,'Python',{p:'Decimal, datetime',w:720,h:265,c:65,cp:50,m:m.lam})+S.day('b','p',{t:'Work with',c:50}))+b(2,S.nut('j',1440,775,'JSON',{p:'Amounts as text',w:720,h:265,c:65,cp:50,m:m.luc,mk:'a'})+S.day('b','j',{t:'Send',m:m.luc,c:50}))})(), 1);

them('tien', 'Cộng tiền trước khi chép', [
  'Trên hoá đơn này mình có phí giao hai mươi mốt nghìn và tiền thu hộ hai trăm năm mươi nghìn phẩy năm.',
  '{1}Cộng phần nguyên trước, mình được hai trăm bảy mươi mốt nghìn.',
  '{2}Giữ cả phần lẻ thì số khách cần trả là {a}hai trăm bảy mươi mốt nghìn phẩy năm.',
  'Nếu cứ bắt bạn thợ chép lại cả tổng mỗi lần đổi phí, sớm muộn cũng có liên quên sửa.'],
  'The total follows the two charges', phan(210,245,1500,130,[['Fee',21000,m.nau],['Cash on delivery',250000,m.lam]],{c:46})+b(1,chu(960,475,'21000 + 250000 = 271000',m.xam,73))+b(2,chu(960,655,'271000 + 0.50',m.nau)+md('a',chu(960,850,'To pay: 271000.50',m.luc,85))), 2);

them('tong', 'Dòng tự cộng', [
  'Có cách để người viết khỏi phải nhớ chuyện sửa tổng trên từng liên.',
  '{1}Mình viết phép cộng ngay trong mẫu hoá đơn rồi đánh dấu đây là trường tính toán.',
  '{2}Khi xuất hoá đơn, chương trình lấy phí và tiền thu hộ hiện có để tạo ra {a}dòng tổng.',
  'Khách không cần điền tổng lần nữa, còn mình cũng bớt một ô phải ngồi dò xem có khớp không.'],
  'Compute the total when making a copy', term(110,235,1700,465,'Python  ·  Bill',m.lam,[{b:1,s:'    «v:@computed_field»'},'    @property','    def to_pay(self) -> Decimal:','        return self.fee + self.cod']).replaceAll('font-size="40"','font-size="44"')+b(2,md('a',chu(960,830,"'to_pay': Decimal('271000.50')",m.luc))), 2);

them('doan1', 'Từ điển gửi được chưa', [
  'Mình vừa lấy hoá đơn ra thành một từ điển theo cách mặc định rồi đưa cho bộ ghi JSON chuẩn của Python.',
  'Bạn đoán bộ ghi tự đổi tiền thành chữ, làm tròn tiền hay báo lỗi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Lần này máy báo lỗi, vì từ điển vẫn giữ nguyên kiểu số thập phân dùng để tính tiền.',
  'Có sẵn từng ô rồi mà bộ ghi vẫn chưa biết viết một ô trong số đó thế nào.'],
  'Can the standard JSON encoder handle this copy?', cau3(hoiH('file-text'),460,['Convert to text','Round the amount','Raise an error'],2,'buddy/nghi'), 3);

them('dump', 'Hai liên cùng là từ điển', [
  'Bạn nhìn hai lần mình gọi cùng một hàm để lấy dữ liệu ra thành từ điển nhé.',
  '{1}Lần đầu mình vẫn cầm số thập phân Decimal để tính tiếp trong chương trình.',
  '{2}Lần sau mình chọn chế độ JSON, vẫn được một từ điển nhưng tiền đã thành {a}chữ, giữ cả phần lẻ.',
  'Cách thứ hai hợp khi mình chuẩn bị ghi dữ liệu vào tệp.'],
  'JSON mode changes the values inside the dictionary', term(110,240,1700,315,'Python  ·  model_dump',m.lam,[{b:1,s:'print(bill.model_dump())'},{b:2,s:'print(bill.model_dump(mode="«v:json»"))'}]).replaceAll('font-size="40"','font-size="44"')+b(1,chu(960,675,"Decimal('271000.50')",m.lam))+b(2,md('a',chu(960,855,"'271000.50'",m.luc,73))), 3);

them('chuoi', 'Một liên đã viết xong', [
  'Nếu muốn cầm luôn cả liên đã viết xong dưới dạng một chuỗi, bạn nhìn lần gọi tiếp theo.',
  '{1}Kết quả là {a}đoạn chữ JSON hoàn chỉnh, trong đó thời điểm cũng đã thành chữ có phần chênh lệch múi giờ.',
  '{2}Còn khi trả đối tượng theo mẫu phản hồi của bài, mình cứ để FastAPI lo bước chuyển đổi.',
  'Đỡ phải ngồi gõ từng dấu ngoặc cho đẹp rồi lại đếm xem thiếu bên nào.'],
  'JSON text is different from a JSON-ready dictionary', tt([['Bill','file-text'],['JSON text','type',TIM]],[[1,2,'model_dump_json()',1,{mk:'a'}],['ghi',1,'Time with offset',1],[1,2,'2026-12-24T09:00:00+07:00',1]],{cao:500})+b(2,banner(745,160,'send','FastAPI handles the response conversion',m.luc)), 3);

them('ten', 'Hai tiêu đề cho một ô', [
  'Có một thứ trên liên khách nhận trông khác liên trong xưởng dù cùng nói về cân nặng.',
  '{1}Khi đọc thuộc tính trong Python, mình dùng tên có gạch dưới. Trang đặt hàng viết hoa chữ đầu của từ tiếp theo.',
  'Mình cho ô ấy một {2}tên dùng bên ngoài gọi là {a}alias. Với cấu hình này, lúc tạo đối tượng trong Python mình cũng phải dùng tên ngoài.',
  'Thử gửi hai phẩy năm kilôgam, mình nhận lại đúng cân nặng dưới tên mà trang đặt hàng đang dùng.'],
  'Keep one field and give it an external name', bt('code',460,370,175,m.lam)+bt('monitor',1460,370,175,m.luc)+b(1,chu(460,580,'weight_kg',m.lam,75))+b(2,mt(745,580,1175,580,'alias',m.nau,{dy:-65,c:53})+md('a',chu(1460,580,'weightKg',m.luc,75))+chu(960,835,'201 Created    ·    weightKg: 2.5',m.luc)), 4);

them('cty', 'Chốt cách gọi', [
  'Ở Sao Mai, nhóm làm trang đặt hàng và nhóm viết máy chủ chốt tên trên liên khách ngay từ đầu.',
  '{1}Trong ví dụ này, nếu gửi tên có gạch dưới thì máy vừa báo thiếu tên đã hẹn, vừa báo thừa tên lạ.',
  '{2}Hơi nghiêm thật, nhưng thử để khách điền cả hai tên với hai cân nặng khác nhau xem.',
  'Lúc ấy mình còn phải họp thêm để chọn xem {a}cân nào mới đúng.'],
  'A public field gets one agreed spelling', (()=>{const S=sodo();return S.nut('w',415,470,'weight_kg',{w:585,h:260,c:67})+b(1,S.nut('r',1450,330,'Missing weightKg',{w:730,h:205,c:54,m:m.do})+S.nut('e',1450,610,'Extra weight_kg',{w:730,h:205,c:54,m:m.do})+S.day('w','r')+S.day('w','e'))+b(2,md('a',chu(960,855,'One spelling, one weight',m.luc)))})(), 4);

them('tai', 'Số biến mất', [
  'Giờ mình lật lại liên sửa lúc đầu, khách chỉ dặn bấm chuông hai lần thôi mà.',
  '{1}Trong mẫu sửa cũ, cả hai ô đều có mặc định là None. Chép cả mẫu thì mình mang theo cả ô điện thoại.',
  '{2}Đặt liên ấy lên đơn đang lưu thì {a}số điện thoại biến mất.',
  'Giấy than ở xưởng còn biết chừa chỗ khách chưa viết, còn mình vừa chép cả chỗ trống.'],
  'Copying defaults can overwrite an untouched field', term(110,235,1700,360,'Python  ·  Change',m.lam,['class Change(BaseModel):','    note: str | None = None',{b:1,s:'    phone: str | None = «v:None»'}]).replaceAll('font-size="40"','font-size="44"')+b(2,phan(170,705,1580,155,[['Before: 0000200500',1,m.lam],['After: phone = None',1,m.do,0,'a']])), 5);

them('doan2', 'Lọc hết ô rỗng', [
  'Mình sửa nhanh bằng cách loại mọi ô có giá trị None trước khi chép lên đơn.',
  'Khách chủ động gửi null để xoá số điện thoại. Vậy số cũ mất đi, còn nguyên hay máy báo lỗi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Số cũ còn nguyên vì mình vừa bỏ luôn lời yêu cầu xoá của khách.',
  'Cách chữa tưởng ngon lành lúc nãy lại khiến khách phải giữ một số chẳng muốn dùng nữa.'],
  'Drop every None. Can a customer clear the phone?', cau3(hoiH('eraser'),460,['Erased','Kept','Error'],1,'tutor/nghi'), 5);

them('vet', 'Chép theo nét bút', [
  'Muốn giống giấy than, mình phải nhìn xem khách đã đặt bút ở đâu, chứ nhìn màu mực cuối cùng chưa đủ.',
  '{1}Pydantic nhớ những trường được gửi, nên mình có thể yêu cầu loại riêng những trường chưa được đặt giá trị.',
  '{2}Khách chỉ sửa ghi chú thì số cũ còn nguyên, còn gửi rõ ý xoá số thì {a}lệnh xoá vẫn đi qua.',
  'Điểm bất tiện là mỗi lần chép đều phải nhớ bật lựa chọn này.'],
  'Keep fields that the sender actually supplied', tt([['Change','pencil'],['Dump','copy'],['Parcel','package']],[[1,2,'exclude_unset=True',1],[1,2,'Note only',2],[2,3,'Keep phone',2,{m:m.luc}],[1,2,'phone: null',2],[2,3,'Clear phone',2,{mk:'a',m:TIM}]]), 5);

them('vang', 'Dấu riêng cho ô vắng', [
  'Với tiền thu hộ, khách được bỏ qua ô này nhưng không được gửi null để xoá tiền.',
  '{1}Mẫu trong bài dùng dấu riêng tên là MISSING cho ô vắng, khi xuất dữ liệu ô ấy tự biến mất.',
  '{2}Nếu khách gửi số không thì đó lại là {a}một số tiền mới hợp lệ.',
  '{3}Còn gửi null thì máy báo sai kiểu số nguyên.'],
  'A missing amount is different from zero', term(115,225,1690,287,'Python  ·  Change',m.lam,['class Change(BaseModel):','    …',{b:1,s:'    cod: Cod | «v:MISSING» = MISSING'}]).replaceAll('font-size="40"','font-size="44"')+b(1,chu(960,590,'Omitted   →   no change',m.lam))+b(2,md('a',chu(960,730,'0   →   200 OK',m.luc)))+b(3,chu(960,865,'null   →   422',m.do)), 5);

them('ba', 'Đọc ý khách', [
  'Bạn thử làm người nhận liên sửa, lần này chỉ nhìn ô ghi chú nhé.',
  '{1}Không nhắc tới ghi chú thì giữ nguyên. {2}Gửi null thì xoá lời cũ. {3}Có lời nhắn mới thì chép đúng lời ấy.',
  'Cách yêu cầu máy chủ {a}sửa một phần như vậy gọi là PATCH.',
  'Riêng chuyện cho xoá hay không còn tuỳ từng ô, như khoản tiền mình vừa xem.'],
  'Three instructions for a partial update', md('a',chu(960,295,'PATCH   ·   note',m.lam,70))+[['{}','Keep',m.lam],['{"note": null}','Clear',m.do],['{"note": "ring twice"}','Replace',m.luc]].map(([s,t,col],i)=>{const y=470+i*190;return b(i+1,chu(550,y,s,col,58)+ten(1010,y,1300,y,{m:col})+chu(1560,y,t,col))}).join(''), 5);

them('kexau', 'Ai được đặt bút', [
  'Nếu đặt giấy than phủ kín mọi ô trên liên gốc, bạn có dám đưa bút cho người lạ không?',
  '{1}Nếu mẫu sửa nhận cả phí và trạng thái, kẻ xấu có thể đổi luôn hai ô ấy khi mình chép cả mẫu.',
  '{2}Mình làm liên riêng cho từng việc, chỉ chừa những ô người ấy được sửa và {a}từ chối tên lạ.',
  'Lúc này lớp giấy than mới thật sự chép đúng phần được phép.'],
  'A change form limits what can be overwritten', (()=>{const S=sodo();return S.nut('s',410,545,'Change form',{ic:'copy',w:560,h:320,c:61})+b(1,S.nut('r',1500,375,'Fee, status',{w:560,h:240,c:56,m:m.do}))+b(2,S.nut('n',1500,780,'Note',{w:560,h:235,c:61,m:m.luc})+S.day('n','s',{t:'Allowed',m:m.luc,c:50,o2:65})+ten(1205,375,1090,375,{m:m.do})+tron('x',1000,375,61,m.do)+md('a',chu(993,255,'Reject extras',m.do,48)))})(), 6);

them('kiem', 'Bản sao có được kiểm lại', [
  'Có bạn bảo cứ chép trước, đến lúc tạo bản sao chắc máy sẽ kiểm lại giúp mình.',
  '{1}Thao tác sao chép trên hình không kiểm lại phần cập nhật. Tiền viết bằng chữ cũng có thể lọt qua.',
  '{2}Mình cho phần thay đổi đi qua {a}mẫu kiểm riêng trước rồi mới dùng để tạo bản mới.',
  'Lúc ấy mới yên tâm cất liên gốc đi để đối chiếu.'],
  'Validate changes before copying', tt([['Caller','user'],['Change','shield'],['Copy','copy']],[[1,3,'Unchecked update',1,{m:m.do}],['ghi',3,'model_copy',1],[1,2,'Validate first',2,{m:m.luc,mk:'a'}],[2,3,'Checked values',2,{m:m.luc}]]), 6);

them('pv', 'Câu hỏi về tiền', [
  'Người phỏng vấn nhìn liên hoá đơn rồi hỏi, “Sao tiền lại gửi dưới dạng chữ, bên em cộng bằng gì?”',
  '{1}“Em vẫn cộng bằng số thập phân trong chương trình, rồi mới chuyển sang chữ để {a}giữ phần lẻ khi gửi.”',
  '“Nếu em cứ để trình duyệt đọc thành số thực thì có khoản không biểu diễn được chính xác.”',
  '{2}Còn bảo số thực nào cũng chính xác thì mình mất điểm ngay.'],
  '“Why send a decimal amount as text?”', pvH('plus','Decimal inside, text outside','“A float is exact”'), 7);

them('bt', 'Liên sửa của tài xế', [
  'Bạn làm hồ sơ tài xế và một liên sửa riêng. Liên này chỉ cho sửa điện thoại, biệt danh và mức cân tối đa.',
  'Bạn thử quy định chỉ biệt danh được xoá rồi tính tên hiển thị khi thiếu biệt danh.',
  'Tiếp theo, gửi mức cân bằng tên bên ngoài rồi đổi sang tên có gạch dưới để so kết quả.',
  'Cuối cùng, đặt hai hồ sơ cạnh nhau xem bản cũ có còn nguyên không nhé.'],
  'Make a new driver profile and keep the original', viec('A separate slip for driver changes',['Clear a nickname and check the label','Compare maxKg with max_kg','Check the original after copying'],'coder/viet'), 8);

them('tom', 'Liên nào gửi đi', [
  'Giờ mình có thể gọi lại cho khách mà vẫn nhớ bấm chuông hai lần.',
  '{1}Chọn dạng xuất phù hợp với nơi nhận, rồi {2}để hoá đơn tự tính tổng từ các khoản hiện có.',
  '{3}Tên ô bên ngoài theo đúng thoả thuận, còn {4}liên sửa chỉ chép những gì khách đã viết và được phép sửa.',
  'Sang bài thực hành, bạn thử làm trọn tờ sửa đơn, để xem các lựa chọn này phối hợp ra sao nhé.'],
  'What should reach the other copy?', tom4([['copy','Output','Python or JSON',m.lam,m.nenLam],['plus','Total','Compute it',m.cam,m.nenCam],['type','Alias','Public name',m.luc,m.nenLuc],['pencil','PATCH','Only edits',m.do,m.nenDo]],'coder/mung','Next: Lab 2').replaceAll('font-size="38"','font-size="44"'), 8);
