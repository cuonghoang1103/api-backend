import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.2 — Ai được điền ô tiền? Số lấy từ: goc/fa-1-2.vi.txt, mục 1–4 và lab.
export const meta={so:'1.2',slug:'01-02-to-khai',web:'fa-1-2-pydantic-model',ten:'Body request với Pydantic model',en:'Request bodies with Pydantic models',icon:'📝',moc:'Tờ khai',sau:'1.3 · Response model và serialize dữ liệu',chuong:CH[1],
bar:[['clipboard','Order form'],['package','Body'],['map-pin','Address'],['calculator','Fee'],['eye','Conversion'],['shield','Extra fields'],['search','Checks'],['flag','Your turn']],hoi:['Ai điền tiền cước?','Máy chủ tự tính.','Khách chỉ gửi dữ liệu được phép chọn.'],lienKet:[]};
const label=(x,y,t,col=m.xam,c=58)=>T(x,y,t,{c,m:col,giua:true});
const inside=sodo(),extra=sodo();
const sheet=(x,y,w,h,t,col)=>hop(x,y,w,h,{v:col,day:6,n:'#fffaf3'})+hop(x+w/2-85,y-18,170,40,{n:col,r:15})+label(x+w/2,y+95,t,col,64);
const field=(x,y,t,col)=>bt('square-pen',x,y,78,col)+label(x+260,y,t,col,51);

them('on', 'Một dòng viết tay', [
  'Bạn thu ngân nhấc tờ gọi món lên soi dưới đèn vì cuối tờ có dòng chữ “miễn phí”.',
  'Quán sắp đóng cửa, mà mình đâu nghe ai báo có khuyến mãi.',
  'Nhìn kỹ thì nét chữ giống hệt chữ mình vừa ghi tên món.',
  'Mình sẽ cùng bạn làm một tờ khai để máy kiểm từng ô và biết phần nào phải dành riêng cho quầy.'],
  bia('Who sets\nthe fee?', 'Request bodies with Pydantic models',bt('clipboard',1440,340,225,m.lam)+nv('reviewer/doc',1440,945,430)));

them('to', 'Hai người viết', [
  'Lúc gọi món, mình chọn đồ uống rồi ghi số ly vào ô in sẵn.',
  '{1}Nếu tờ giấy còn thừa một khoảng, mình có thể viết thêm điều ước vào đấy, chẳng hạn như dòng cuối kia.',
  '{2}Nhưng quầy có cách {a}tính tiền riêng, nên người thiết kế tờ khai phải chọn trước những ô nào khách được điền.',
  'Đơn gửi hàng cũng vậy.'],
  'Customers choose items and the counter sets prices', sheet(190,255,770,640,'Order',m.nau)+field(325,505,'Drink',m.lam)+field(325,645,'Quantity',m.lam)+b(1,field(325,785,'Free?',m.do)+bt('x',830,785,85,m.do))+b(2,tron('calculator',1420,470,155,m.luc)+md('a',label(1420,740,'Counter total',m.luc,68))), 1);

them('than', 'Đặt tờ khai ở đâu', [
  'Khi có đơn mới, Sao Mai cần cả tên người nhận, địa chỉ chia nhiều dòng rồi cả cân nặng.',
  'Nếu viết hết sau dấu hỏi thì phần địa chỉ gửi yêu cầu sẽ rất khó đọc.',
  '{1}Mình dành hẳn một phần bên trong yêu cầu để đặt tờ khai đã điền, gọi là phần thân.',
  'Ở đây các ô được viết thành từng cặp tên và giá trị theo dạng JSON.'],
  'The request body carries the completed form', label(960,280,'POST   /parcels',m.nau,74)+b(1,hop(185,400,1550,475,{v:m.lam,n:'#f1f7ff'})+label(960,496,'Request body  ·  JSON',m.lam,64)+phan(250,605,1420,162,[['Receiver',1,m.lam],['Address',1,TIM],['Weight',1,m.luc]])), 2);

them('mau', 'Bản mẫu', [
  'Để máy biết tờ khai cần những ô nào, mình viết một lớp mô tả tờ khai, gọi là model.',
  'Thư viện Pydantic cho mình một lớp nền tên là BaseModel để khai từng ô và kiểm dữ liệu.',
  '{1}Khi thấy {a}kiểu tờ khai này ở tham số của hàm, FastAPI đọc phần thân.',
  'Nếu kiểm xong mà hợp lệ, trong hàm mình lấy được cân nặng dưới dạng số.'],
  'A model tells FastAPI what to read', term(110,260,1030,590,'Python',m.lam,['class NewParcel(BaseModel):','    …','@app.post("/parcels")','def send(parcel: «v#a:NewParcel»):','    …'])+b(1,label(1480,360,'JSON body',m.lam,64)+ten(1480,440,1480,610,{m:m.luc})+label(1480,720,'parcel.weight_kg',m.luc,49)+label(1480,817,'2.5',m.luc,74)), 2);

them('long', 'Ô chứa tờ nhỏ', [
  'Trên tờ gọi món giao tận nơi, phần địa chỉ thường có nhiều ô nhỏ hơn.',
  'Mình cũng muốn tách riêng đường và quận để khi thiếu quận thì khách khỏi dò lại cả dòng dài.',
  '{1}Vì thế mình viết một mẫu nhỏ cho {a}địa chỉ rồi dùng chính mẫu ấy làm kiểu của ô địa chỉ trên tờ khai lớn.',
  'Bạn nhìn hai khung nằm trong nhau bên phải nhé.'],
  'An address has fields of its own', sheet(270,255,1380,640,'NewParcel',m.nau)+field(410,510,'receiver',m.lam)+field(410,680,'depot',m.lam)+b(1,hop(950,420,610,400,{v:TIM})+md('a',label(1255,505,'Address',TIM,66))+field(1055,620,'street',TIM)+field(1055,735,'district',TIM)), 3);

them('loi', 'Dấu bút đỏ', [
  'Giờ thử nộp tờ khai chỉ ghi đường mà quên quận.',
  'Bạn trực quầy sẽ khoanh đúng ô còn thiếu, còn máy gửi lại đường đi đến ô ấy.',
  'Từ phần thân, {1}mình mở mục địa chỉ rồi {2}tìm đến ô {a}quận ở bên trong.',
  'Nhờ vị trí ghi trong lỗi, trang web có thể gạch đỏ đúng chỗ để khách thêm quận mà giữ nguyên tên đường.'],
  'A missing district has a precise location', inside.nut('a',390,495,'body',{ic:'file-text',w:405,h:225,c:60,m:m.lam})+b(1,inside.nut('b',960,495,'address',{w:421,h:225,c:60,m:TIM,ic:'map-pin'})+inside.day('a','b'))+b(2,inside.nut('c',1530,495,'district',{w:410,c:60,h:225,hong:true,mk:'a'})+inside.day('b','c')+label(960,815,'body.address.district   ·   Field required',m.do,60)), 3);

them('bon', 'Một lần trả lại', [
  'Tờ khai thử còn nhiều vết bút đỏ hơn thế.',
  '{1}Tên người nhận để trống, quận thì thiếu, {2}cân nặng lại viết bằng dấu phẩy và tiền nhờ thu hộ là số âm.',
  '{3}Máy trả về {a}cả bốn lỗi trong cùng một lần vì mỗi ô đều có điều kiện để kiểm.',
  'May thật, chứ mỗi lượt ra quầy sửa một ô thì chắc bạn giữ xe cũng thuộc mặt mình.'],
  'One rejected form reports four problems', luoi(180,310,540,[[4,m.do]],{cot:2,n:4})+b(1,label(1260,320,'receiver  ·  empty',m.do)+label(1260,455,'district  ·  missing',m.do))+b(2,label(1260,590,'weight_kg  ·  "2,5"',m.do)+label(1260,725,'cod  ·  −1',m.do))+b(3,md('a',label(1260,875,'422  ·  4 errors',m.nau,65))), 3);

them('can', 'Hai đầu khác nhau', [
  'Mình sửa từng chỗ, bắt đầu bằng cân nặng vì còn phải tính cước.',
  '{1}Kiện phải nặng hơn không và tối đa ba mươi kilôgam. Vì vậy đầu trái để rỗng, đầu phải tô kín.',
  '{2}Mình ghi hai điều kiện ấy ngay cạnh kiểu số bằng {a}Field.',
  'Sau này nhìn vào ô cân nặng là bạn biết ngay hai đầu có được tính hay không.'],
  'Weight must be positive and can reach 30 kg', label(960,290,'Weight in kilograms',m.lam,70)+truc(240,565,1440,[[0,'0',m.do],[1,'30',m.luc]],{c:56})+b(1,'<circle cx="240" cy="565" r="18" fill="white" stroke="#c0392b" stroke-width="8"/><circle cx="1680" cy="565" r="20" fill="#2f7d4f"/>'+label(240,440,'gt',m.do)+label(1680,440,'le',m.luc))+b(2,md('a',label(960,810,'Field(gt=0, le=30)',m.lam,74))), 4);

them('tinh', 'Máy tính cước', [
  'Tờ khai đúng trong bài ghi hai phẩy năm kilôgam, mà cách tính cước mẫu chỉ lấy số kilôgam tròn.',
  '{1}Mình lấy hai nhân ba nghìn đồng, được sáu nghìn đồng tiền theo cân nặng.',
  '{2}Cộng thêm mười lăm nghìn đồng ban đầu là {a}hai mươi mốt nghìn đồng.',
  'Bạn thấy đấy, chẳng cần in ô tiền cước cho mình điền mà quầy vẫn thu được tiền.'],
  'Only whole kilograms count in this example', label(960,270,'2.5 kg   →   2 whole kilograms',m.lam,68)+phan(180,415,1560,155,[['15,000',15000,m.lam],['6,000',6000,m.nau,1]])+b(1,label(960,695,'2 × 3,000 = 6,000',m.nau,63))+b(2,md('a',label(960,855,'15,000 + 6,000 = 21,000 VND',m.luc,72))), 4);

them('doan1', 'Đổi giúp được không', [
  'Cùng một cân nặng ấy, mình thử gửi dưới dạng chữ trong mẫu đơn giản của bài.',
  'Máy nhận cả hai cách viết, chỉ nhận cách dùng dấu chấm, hay từ chối cả hai vì đều là chữ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ cách viết dùng dấu chấm đổi được thành số ở đây.',
  'Dấu phẩy rất quen với mình nhưng máy không tự đoán, nên trang nhập liệu cần đổi trước khi gửi.'],
  'Which weight strings will the sample accept?', cau3(label(960,325,'"2.5"      "2,5"',m.lam,87),465,['Both strings','Only the one with a dot','Neither string'],1,'buddy/nghi'), 5);

them('mat', 'Phần lẻ bị mất', [
  'Nhưng đổi được cách viết không có nghĩa là máy được phép sửa luôn số tiền.',
  'Trong mẫu thử, tiền thu hộ phải là {a}số nguyên.',
  '{1}Bảy nghìn phẩy không thì bỏ phần lẻ vẫn còn nguyên bảy nghìn, {2}chứ bảy nghìn phẩy năm mà làm thế là mất tiền.',
  'Mẫu từ chối giá trị thứ hai, nên người gửi phải tự quyết định ghi bao nhiêu.'],
  'An integer field cannot keep a fractional amount', term(115,255,880,590,'Simplified form',m.lam,['class Form(BaseModel):','    …','    cod: «v#a:int» = 0'])+b(1,label(1410,390,'7000.0  →  7000',m.luc,62))+b(2,label(1410,660,'7000.5  →  refused',m.do,55)), 5);

them('trang', 'Một cái tên trắng xoá', [
  'Đến ô tên người nhận thì máy lại dễ tính quá.',
  '{1}Trong mẫu thử đơn giản, người gửi gõ ba dấu cách, máy thấy đúng là {a}một chuỗi nên nhận.',
  '{2}Đem tờ giấy ấy ra quầy, mình cứ nhìn mãi chỗ đáng lẽ có tên để gọi khách.',
  'Muốn có tên dùng được, mình còn phải xử lý khoảng trắng, chứ kiểm kiểu chữ thôi vẫn chưa đủ.'],
  'A string can contain nothing but spaces', label(960,290,'receiver',m.lam,74)+[0,1,2].map(i=>hop(550+i*280,400,235,200,{v:m.lam})+label(667+i*280,500,'space',m.lam,50)).join('')+b(1,md('a',label(960,735,'Accepted as text',m.luc,65)))+b(2,label(960,870,'Who gets the parcel?',m.nau)), 5);

them('doan2', 'Điều ước', [
  'Còn dòng miễn phí đầu phim thì sao nhỉ?',
  'Mẫu ban đầu không có ô cước. Nếu đơn hợp lệ có thêm cước bằng không, máy miễn cước, từ chối hay bỏ qua ô thừa?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mặc định máy bỏ qua ô lạ, vì mẫu chỉ lấy những ô đã khai.',
  'Khách thấy đơn được nhận dễ tưởng điều ước đã thành, còn quầy vẫn tính tiền như cũ.'],
  'A valid form gets one extra field. What happens?', cau3(label(960,325,'"fee": 0',m.nau,87),465,['Free shipping','Reject the form','Ignore the extra field'],2,'builder/ngac'), 6);

them('cam', 'Bút đỏ cho ô lạ', [
  'Nếu mình muốn khách biết ngay dòng đó không được phép ghi, mình đổi quy định của mẫu.',
  'Trong lớp cha tự viết, mình đặt chế độ {a}cấm ô thừa rồi cho mẫu nhận đơn mới kế thừa lớp này.',
  '{1}Bây giờ bài thử với mẫu rút gọn báo lỗi ngay tại ô cước trong phần thân.',
  'Khách có thể bỏ dòng ấy và gửi lại, khỏi chờ tới lúc thanh toán mới biết.'],
  'Reject extra fields at the point of entry', term(100,230,1290,495,'Python',m.lam,['class Strict(BaseModel):','    …','','class NewParcel(Strict):','    …'])+md('a',label(745,838,'ConfigDict(extra="forbid")',m.lam,60))+b(1,tron('x',1610,425,108,m.do)+label(1610,625,'body.fee',m.do,55)+label(1610,750,'422',m.do,78)), 6);

them('loc', 'Quay lại lỗi gõ', [
  'Quy định ấy cũng sửa được lỗi gõ tên bộ lọc kho ở bài trước.',
  'Mình gom các ô lọc vào một mẫu cấm ô thừa, rồi dùng Query để chỉ chỗ đọc là phần sau dấu hỏi.',
  '{1}Viết dư một chữ thì lần này máy {a}chỉ đích danh tên lạ.',
  '{2}Gõ đúng tên tham số, chọn kho Huế và xin hai mã thì máy tìm thấy hai mươi mốt đơn, gửi về hai mã.'],
  'The same rule can protect query filters', tt([['Caller','user'],['Filters','list',m.nau],['Search','search',m.luc]],[[1,2,'depott=HUE'],[2,1,'422 · depott',1,{tra:true,m:m.do,mk:'a'}],[1,2,'depot=HUE&limit=2',2],[2,3,'Valid filters',2],[3,1,'21 found  ·  2 codes',2,{tra:true}]]), 6);

them('nhan', 'Khai đúng loại', [
  'Có lúc mình dò hết các ô vẫn chẳng hiểu sai ở đâu, vì máy còn chưa đọc được tờ khai.',
  '{1}Trong bài thử, nội dung viết đúng nhưng phần đầu yêu cầu lại giới thiệu đây là văn bản thường.',
  'Máy chuyển nguyên dãy byte cho phần kiểm tra, trong khi mẫu cần một nhóm ô có tên.',
  '{2}Vì vậy khi gửi, mình kiểm cả dòng báo {a}loại nội dung để máy đọc đúng dạng.'],
  'The content type changes how the body is read', extra.nut('j',375,575,'JSON',{w:450,c:72,h:320,m:m.lam,ic:'file-text'})+b(1,extra.nut('t',1450,385,'Plain text',{w:650,c:55,h:265,p:'422',cp:53,m:m.do})+extra.day('j','t',{o1:-65}))+b(2,extra.nut('v',1450,775,'application/json',{w:650,c:54,h:250,p:'Read as JSON',cp:48,m:m.luc,mk:'a'})+extra.day('j','v',{o1:65})), 7);

them('kexau', 'Ai sửa được gì', [
  'Dòng miễn phí hơi buồn cười, còn nếu người gửi tự ghi luôn là hàng đã giao thì sao?',
  '{1}Chép nguyên mọi ô vào nơi lưu đơn có thể cho khách sửa cả phần chỉ nhân viên được phép quyết.',
  'Người ta gọi lỗi ấy là gán hàng loạt.',
  '{2}Mỗi việc cần mẫu riêng chỉ nhận ô khách được điền và {a}từ chối ô thừa. Mình xác định người gửi qua đăng nhập.'],
  'A submitted field must never grant new rights', tt([['Caller','user'],['Form','clipboard',m.lam],['Storage','database',m.luc]],[[1,2,'status: delivered'],[2,3,'Blind copy',1,{m:m.do}],[1,2,'sender: C05',2],[2,1,'Reject extras',2,{tra:true,mk:'a'}]]), 7);

them('cty', 'Hai chiều nhận', [
  'Ở Sao Mai, khi duyệt tờ khai mình sẽ hỏi nhóm phụ trách thanh toán xem dữ liệu đi từ đâu đến.',
  '{1}Với phiếu khách điền, từ chối ô lạ giúp {a}bắt lỗi sớm, đổi lại khách phải sửa rồi gửi lại.',
  '{2}Khi đọc phản hồi của dịch vụ thanh toán, nhóm có thể bỏ qua ô mới để vẫn đọc được phần quen thuộc.'],
  'Choose an extra field policy for each source', duocMat(['Reject unknown fields',['Catch mistakes early','a']],['Ignore new fields','Keep reading known ones'],{h1:'Customer input',h2:'Payment reply',ic1:'clipboard',ic2:'credit-card',c:50}), 7);

them('pv', 'Phỏng vấn', [
  'Người phỏng vấn hỏi, “Nhận một từ điển cho nhanh, sao em còn viết lớp riêng?”',
  '{1}Em muốn lúc khách quên quận, máy báo ngay {a}ô quận trong địa chỉ trước khi hàm tính phí chạy.',
  '{2}Nếu em nhận từ điển mà chẳng kiểm các ô, hàm có thể đến lúc cần quận mới vấp lỗi thiếu khoá.',
  'Lúc ấy khách lại chẳng biết cần sửa ô nào.'],
  '“Why not accept a dictionary?”', pvH('map-pin','Point to the missing district','“Any object will do”',{c:51}), 7);

them('bt', 'Báo giá', [
  'Đến lượt bạn nhận một tờ xin báo giá cho từ một đến hai mươi kiện.',
  'Bạn thử tách phần chung của cả đơn khỏi cân nặng và dấu chọn hàng dễ vỡ của từng kiện.',
  'Rồi thêm một ô lạ ở ngoài và một ô lạ bên trong để xem cả hai có bị từ chối không.',
  'Cuối cùng, trước khi thử kiện thứ hai quá cân, bạn viết ra vị trí lỗi mình dự đoán nhé.'],
  'Test a quote with several parcels', viec('Quote for 1 to 20 parcels',['Define the outer form and each item','Try an extra field at each level','Predict the location for item two'],'coder/viet'), 8);

them('tom', 'Tờ khai sạch', [
  'Mình nộp lại tờ gọi món đã xoá dòng miễn phí nhé.',
  '{1}Phần thân mang tờ khai, {2}còn mẫu quy định từng ô nhận gì.',
  '{3}Nếu sai, vị trí lỗi giúp mình sửa đúng chỗ.',
  '{4}Quầy từ chối ô thừa để khách chỉ quyết phần của khách.',
  'Giờ quầy đã có cả thông tin nội bộ, làm sao in nhãn giao cho khách mà chẳng lộ những dòng riêng ấy?'],
  'Which boxes belong on the form?', tom4([['file-text','Body','Send the form',m.lam,m.nenLam],['clipboard','Model','Check each field',m.nau,m.nen],['map-pin','Location','Show the error',m.luc,m.nenLuc],['lock','Extras','Reject on input',m.do,m.nenDo]],'coder/mung','Next: output').replaceAll('font-size="38"','font-size="44"'), 8);
