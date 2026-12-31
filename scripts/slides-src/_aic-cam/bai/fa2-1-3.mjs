import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.3 — Nhãn ly quay ra ngoài. Số lấy từ: goc/fa-1-3.vi.txt, mục 1–4 và thực hành.
export const meta={so:'1.3',slug:'01-03-nhan-ly',web:'fa-1-3-response-model',ten:'Response model và serialize dữ liệu',en:'Response models and serialization',icon:'🏷️',moc:'Nhãn ly',sau:'1.4 · Mã trạng thái HTTP và HTTPException',chuong:CH[1],
bar:[['tag','Label'],['eye','Exposure'],['printer','Output model'],['list','Pages'],['plus','New fields'],['triangle-alert','Bad data'],['lock','Privacy'],['flag','Your turn']],hoi:['Không vẽ ghi chú lên trang thì đủ chưa?','Chưa, khách đã nhận cả gói dữ liệu.','Phải lọc trước khi gửi.'],lienKet:[]};
const txt=(x,y,s,col=m.xam,c=58)=>T(x,y,s,{c,m:col,giua:true});
const cup=(x,y,k,words,color)=>'<g data-hinh="1" transform="translate('+x+' '+y+') scale('+k+')"><path d="M-230 40H230L180 565Q180 590 150 590H-150Q-180 590 -180 565Z" fill="#fff2dc" stroke="#b85a2b" stroke-width="10"/>'+hop(-255,0,510,55,{n:m.nau})+hop(-180,190,360,245,{v:color,n:'#fff'})+bt('tag',0,257,84,color)+txt(0,366,words,color,k<.8?92:52)+'</g>';
const print=sodo(), fail=sodo();

them('on', 'Xoay chiếc ly', [
  'Mình xoay ly trà tìm chỗ cắm ống hút thì đọc được lời nhắn dành cho nhân viên quầy.',
  'Trên nhãn ghi rõ khách này hay đổi món phút chót.',
  'Mình vừa định đổi sang cà phê, đọc xong lại thôi.',
  'Làm thế nào để máy vẫn giữ được ghi chú cho nhân viên mà chỉ gửi cho khách những dòng khách được xem?'],
  bia('Just turn\nthe cup', 'Response models and serialization',cup(1440,205,.5,'Note',m.do)+nv('translator/ngac',1440,952,394)));

them('xoay', 'Nhãn đã giao', [
  'Lúc đưa ly, bạn trực quầy đã cẩn thận quay dòng ghi chú vào phía trong.',
  '{1}Nhưng quầy đưa mình cả chiếc ly, nhãn vẫn dính nguyên trên thành ly.',
  '{2}Vậy nên mình chỉ cần xoay cổ tay là {a}đọc được.',
  'Trên một trang tra đơn cũng thế, phần mình nhìn thấy ban đầu có thể ít hơn phần máy đã gửi đến trình duyệt.'],
  'Turning the label away still gives it to the customer', cup(470,260,1,'Staff note',m.do)+b(1,mt(785,535,1135,535,'Hand over',m.nau,{dy:-70,c:53})+cup(1460,260,1,'Staff note',m.do))+b(2,md('a',txt(1460,922,'Still readable',m.do,52))), 1);

them('ro', 'Lấy cả dòng', [
  'Ở bản thử đầu tiên của Sao Mai, hàm lấy {a}toàn bộ các dòng đơn hàng rồi trả thẳng về.',
  '{1}Chương trình đếm trong bài nhận được một trăm hai mươi đơn, mỗi đơn có mười bốn trường, tức là mười bốn ô dữ liệu.',
  '{2}Đếm riêng những ô ghi chú nội bộ đã điền, mình thấy mười sáu ô.',
  'Chẳng ai phải xin riêng phần ghi chú, vì hàm gửi kèm sẵn rồi.'],
  'This endpoint sends every field in each row', term(95,240,1030,620,'Python',m.lam,['@app.get("/parcels")','def everything():','    return «v#a:list(PARCELS.values())»'])+b(1,txt(1480,335,'120 parcels',m.nau,64)+txt(1480,480,'14 fields each',m.nau,57))+b(2,txt(1480,715,'16 notes',m.do,80)), 2);

them('thay', 'Hai nơi nhìn', [
  'Bạn thử lần theo một dòng từ máy chủ sang trình duyệt nhé.',
  '{1}Khi câu trả lời tới máy khách, trình duyệt đã có {a}các ghi chú, kể cả chuyện một cửa hàng còn nợ cước.',
  '{2}Sau đó trang tra đơn mới chọn những dòng cần vẽ lên màn hình.',
  'Chỗ mình cần sửa nằm trước lúc gửi, vì đến lúc trang chọn chữ thì chiếc ly đã ở tay khách rồi.'],
  'A hidden note has already reached the browser', tt([['API','server'],['Browser','monitor',m.nau],['Page','monitor',m.luc]],[[1,2,'Full rows'],['ghi',2,'16 notes',1,{m:m.do,mk:'a'}],[2,3,'Selected fields',2],['ghi',3,'No notes shown',2,{m:m.luc}]]), 2);

them('in', 'Chọn chữ để in', [
  'Ở quầy, mình sẽ thiết kế riêng mẫu nhãn dán lên ly, chọn trước từng dòng được phép in.',
  '{1}Trong chương trình cũng có một {a}mẫu dành riêng cho câu trả lời, gọi là response model.',
  '{2}Mẫu tra một đơn ở đây chọn sáu trường.',
  'Hàm vẫn có thể đọc cả dòng, còn FastAPI dựa vào mẫu để kiểm dữ liệu và chỉ gửi các trường đã chọn.'],
  'Choose the label fields before printing', print.nut('row',385,520,'Parcel row',{w:460,h:300,loai:'db',c:60,p:'14 fields',cp:50})+b(1,print.nut('label',1470,520,'PublicParcel',{w:585,h:300,ic:'printer',c:62,m:m.luc,mk:'a'})+print.day('row','label'))+b(2,txt(960,835,'Response model   ·   6 fields',m.luc,72)), 3);

them('sauo', 'Chọn sáu ô', [
  'Mình đọc thử mẫu này như đọc bản nháp trước khi in nhé.',
  '{1}Khách tra được mã và trạng thái đơn, cùng tên người nhận, {a}quận, cân nặng và tiền thu hộ.',
  '{2}Có quận đấy, nhưng không có tên đường, điện thoại hay lời nhắn nội bộ.',
  'Nếu chỉ nghe bảo đã ẩn địa chỉ, mình rất dễ bỏ sót chuyện tên quận vẫn được gửi đi.'],
  'The lookup includes the district but omits the street', term(120,230,965,695,'Python',m.lam,['class PublicParcel(BaseModel):','    code: str','    receiver: str','    «v#a:district: str»','    weight_kg: float','    cod: int','    …'])+b(1,txt(1440,342,'SM-2001',m.luc,72)+txt(1440,462,'delivered',m.luc,64))+b(2,bt('lock',1440,625,120,m.nau)+txt(1440,762,'Street, phone, note',m.nau,53)+txt(1440,850,'stay private',m.nau,53)), 3);

them('bot', 'Tính số ô', [
  'Mình đặt cả dòng dữ liệu lên một thanh để bạn nhìn thấy phần nào đi ra.',
  '{1}Trong mười bốn trường ban đầu, mẫu giữ lại sáu trường cho khách tra.',
  '{2}Lấy mười bốn trừ sáu thì có {a}tám trường nằm ngoài câu trả lời cho mỗi đơn.',
  'Tám trường ấy vẫn ở chỗ lưu dữ liệu, nên nhân viên không phải viết lại ghi chú mỗi lần khách tra đơn.'],
  'How many fields stay off each label?', txt(960,285,'14 fields per row',m.lam,75)+phan(150,435,1620,190,[['6 included',6,m.luc,1],['8 omitted',8,m.nau,2,'a']],{c:62})+b(2,txt(960,825,'14 − 6 = 8',m.nau,90)), 3);

them('doi', 'Từ đối tượng tới chữ', [
  'Bây giờ trong hàm mình có một đối tượng của Python, còn khách cần dữ liệu đọc được ở đầu bên kia.',
  '{1}Sau khi kiểm theo mẫu, máy chuyển phần đã chọn sang dạng gửi đi được, ở đây là {2}{a}JSON.',
  'Việc chuyển ấy gọi là serialization.',
  'Chẳng hạn cân nặng trong chương trình đi ra thành một cặp tên và số như bạn đang thấy.'],
  'Serialization turns the selected data into JSON', tt([['Function','code'],['FastAPI','server',m.nau],['Caller','user',m.luc]],[[1,2,'Dictionary'],['ghi',2,'Check model',1],[2,3,'JSON',2,{mk:'a',m:m.luc}],['ghi',3,'"weight_kg": 2.5',2,{m:m.luc}]]), 3);

them('doan1', 'Hàm trả gì', [
  'Hàm trả từ điển. Mình muốn FastAPI lọc đầu ra mà không khai sai kiểu trả về với công cụ kiểm kiểu.',
  'Nên khai hàm trả thẳng đối tượng mẫu, khai kiểu rộng rồi chỉ rõ mẫu đầu ra, hay bỏ hẳn mẫu?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn cách thứ hai vì từ điển chưa phải đối tượng của lớp đã hứa.',
  'Cách đầu có thể khiến công cụ kiểm kiểu báo lỗi, còn cách cuối bỏ mất bước lọc.'],
  'Which choice filters output and fits a dictionary?', cau3(txt(960,320,'return PARCELS[code]',m.lam,74),460,['Claim it returns PublicParcel','Use Any and set response_model','Drop the output model'],1,'tutor/nghi'), 3);

them('kieu', 'Hai lời khai', [
  'Chữ {a}Any trên hình để ngỏ kiểu mà hàm trả về.',
  '{1}Ở chỗ đăng ký đường tra đơn, mình vẫn chỉ rõ mẫu đầu ra để máy biết cần lấy ô nào trong từ điển.',
  '{2}Còn nếu chính hàm đã tạo và trả đúng đối tượng mẫu thì mình ghi luôn lớp đó làm kiểu trả về.',
  'Cách sau giúp trình soạn thảo nhắc mình khi viết nhầm, nên dùng được thì mình thích dùng hơn.'],
  'Tell FastAPI the output shape separately', term(120,235,1110,555,'Python',m.lam,[{b:1,s:'@app.get('},{b:1,s:'    "/parcels/{code}",'},{b:1,s:'    «x:response_model=PublicParcel»'},{b:1,s:')'},'def one_parcel(code: str) -> «v#a:Any»:','    return PARCELS[code]'])+txt(1520,325,'Dictionary',m.nau,52)+b(1,mt(1520,395,1520,593)+txt(1520,680,'PublicParcel',m.luc,57))+b(2,txt(960,891,'Already a model? Use the return type.',m.lam,55)), 3);

them('cuoi', 'Hai mã cuối', [
  'Giờ quầy nhận yêu cầu tra nhiều đơn cùng lúc, mỗi đơn vẫn cần đúng mẫu nhãn cũ.',
  'Trong ví dụ, các đơn đã được xếp theo mã.',
  '{1}Mình bỏ qua một trăm mười tám dòng đầu rồi xin hai dòng.',
  '{2}Bạn nhìn hai chấm cuối, đó là {a}hai mã còn lại trong danh sách.',
  'Câu trả lời vẫn báo tổng là một trăm hai mươi để người xem biết mình đã tới cuối.'],
  'Skip 118 rows and take the last two', txt(960,270,'120 rows sorted by code',m.lam,66)+luoi(140,362,528,[[118,'#bfcbd5'],[2,m.luc]],{cot:12,n:120})+b(1,txt(1250,450,'offset 118     limit 2',m.nau,63))+b(2,md('a',txt(1250,640,'SM-2119   SM-2120',m.luc,68))+txt(1250,807,'total 120',m.lam,58)), 4);

them('trang', 'Một trang nhiều nhãn', [
  'Để đưa hai đơn ấy lên cùng một trang, chẳng lẽ mình phải vẽ lại mẫu nhãn từ đầu?',
  'Mình viết mẫu chung cho cả trang, chừa một chỗ để điền kiểu của từng phần tử trong {a}danh sách.',
  '{1}Với trang đơn hàng, mình điền mẫu trả đơn vào chỗ đó.',
  'Chung quanh danh sách còn có tổng số đơn, giới hạn mỗi lần lấy và số dòng bỏ qua ở đầu.'],
  'One page model can hold different item types', term(110,230,920,690,'Python',m.lam,['class Page[T](BaseModel):','    items: «v#a:list[T]»','    total: int','    limit: int','    offset: int'])+b(1,txt(1430,335,'Page[PublicParcel]',m.lam,55)+cup(1430,412,.88,'Parcel',m.luc)), 4);

them('doan2', 'Kế toán thêm cột', [
  'Kế toán vừa thêm một cột lợi nhuận, còn mình chưa kịp sửa chương trình.',
  'Cách nào sẽ gửi cả lợi nhuận cho khách, xoá mỗi ghi chú, chỉ in mã và trạng thái, hay cả hai?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cách xoá mỗi ghi chú làm lộ cột mới vì mọi thứ khác vẫn đi qua.',
  'Mẫu chỉ cho phép hai ô thì chẳng có chỗ in thêm lợi nhuận.'],
  'A profit column appears. Which label leaks it?', cau3(txt(960,320,'New field     profit',m.nau,75),460,['Remove only the note','Print only code and status','Both leak it'],0,'researcher/ngac'), 5);

them('sot', 'Hai kiểu quên', [
  'Để nhìn rõ, bài thử rút mẫu xuống còn mã và {a}trạng thái, thay vì sáu ô khi nãy.',
  '{1}Bên xoá ghi chú có thêm đúng một cái tên lạ trong kết quả.',
  '{2}Bên liệt kê những gì được phép in thì nhãn vẫn như cũ.',
  'Đổi lại, nếu khách cần thêm một ô thật, nhóm phải xem xét rồi thêm vào mẫu, chứ máy không tự in giúp.'],
  'Choose what may leave before new fields arrive', term(100,245,995,590,'Smaller example',m.lam,['class PublicParcel(BaseModel):','    code: str','    «v#a:status: str»'])+b(1,txt(1455,335,'Remove note',m.do)+txt(1455,455,'+ profit',m.do,74))+b(2,txt(1455,640,'SM-2001',m.luc,64)+txt(1455,758,'delivered',m.luc,64)), 5);

them('hong', 'Chữ bị thiếu', [
  'Có lần khách chẳng đòi thêm ô nào mà máy vẫn không in được nhãn.',
  'Trong bản thử, mình cố ý làm mất một chữ cái ở trạng thái đã giao của một đơn.',
  '{1}Mẫu lần này quy định cả {a}những trạng thái được phép, nên dù ô vẫn có chữ, máy cũng dừng lại.',
  '{2}Bạn thử so với dòng viết đúng bên dưới xem mất chữ nào nhé.'],
  'A bad stored status fails the output check', fail.nut('s',385,520,'delivred',{m:m.nau,w:485,h:305,c:62,loai:'db',p:'SM-2002',cp:52})+b(1,fail.nut('v',1475,520,'Status check',{w:570,h:300,c:57,hong:true,mk:'a',ic:'search'})+fail.day('s','v'))+b(2,txt(960,835,'Expected spelling    delivered',m.luc,62)), 6);

them('loiai', 'Lỗi của ai', [
  'Khách gửi đúng mã rồi, bảo khách sửa lại thì sửa chỗ nào bây giờ?',
  '{1}Trong bản thử, phần xử lý lỗi ghi vào nhật ký rằng {a}ô trạng thái của câu trả lời bị hỏng.',
  '{2}Khách nhận lỗi máy chủ vì dữ liệu trả ra sai. Lỗi đầu vào mới là chuyện khách cần sửa.',
  'Nhờ vậy nhóm biết chỗ cần kiểm mà chẳng phải phát tán một trạng thái viết sai sang các chương trình khác.'],
  'Report the server fault and log the field', tt([['Caller','user'],['API','server',m.lam],['Log','file-text',m.nau]],[[1,2,'SM-2002'],[2,3,'response · status',1,{mk:'a'}],[2,1,'500 · server error',2,{m:m.do,tra:true}]]), 6);

them('cty', 'Ba bản riêng', [
  'Ở Sao Mai, khi nhóm muốn thêm một ô, mình sẽ rủ người duyệt mã hỏi xem ai cần ô ấy.',
  '{1}Khách điền những ô nhóm cho phép trên tờ khai. {2}Phần lưu riêng còn có ghi chú của nhân viên và cước do máy chủ tính sẵn.',
  '{3}Còn trên {a}nhãn giao khách, nhóm chỉ chọn phần cần cho việc tra đơn.',
  'Dùng chung một mẫu cho cả ba chỗ thì tiện lúc viết, nhưng rất dễ in nhầm.'],
  'One parcel needs three different sets of fields', bang2(['Model or row','What belongs here?'],[['NewParcel','Customer input',m.lam],['Stored row','Staff notes and fees',m.nau],['PublicParcel','Approved output',m.luc,'a']],{tu:1,c:55}), 7);

them('kexau', 'Chỉ cần đọc', [
  'Người tò mò chỉ cần xoay chiếc ly để đọc phần nhãn quay vào trong.',
  '{1}Nếu câu trả lời đã chứa ghi chú, người nhận có thể xem dữ liệu trình duyệt nhận được dù trang chỉ hiện mã đơn.',
  '{2}Vì vậy nhóm cần khai mẫu cho từng đường trả dữ liệu và kiểm {a}gói gửi đi.',
  'Đường nào quên lọc vẫn có thể làm lộ phần riêng.'],
  'Review what each endpoint actually sends', tt([['API','server'],['Caller','user',m.nau],['Screen','monitor',m.luc]],[[1,2,'Unfiltered reply'],['ghi',2,'Read note',1,{m:m.do}],[2,3,'Show code only',1],[1,2,'Filtered reply',2,{m:m.luc,mk:'a'}]]), 7);

them('pv', 'Phỏng vấn', [
  'Người phỏng vấn hỏi, “Em biết ghi chú là riêng tư rồi, sao không xoá mỗi ghi chú?”',
  '{1}Em chọn trước những trường được gửi, vì khi kế toán thêm cột thì {a}cột mới vẫn ở bên trong cho tới khi nhóm duyệt.',
  '{2}Nếu em chỉ xoá ghi chú, em phải biết trước mọi cột sẽ có trong tương lai.',
  'Em chưa dám hứa chuyện ấy với phòng kế toán.'],
  '“Why not remove the private fields?”', pvH('tag','New fields stay private','“Just delete the note”',{c:52}), 7);

them('bt', 'Bảng ở sảnh', [
  'Đổi người xem sang bất kỳ ai đứng ở sảnh kho, bạn sẽ chọn những gì để đưa lên bảng?',
  'Thử làm một dòng có mã, quận, trạng thái và dấu báo trễ.',
  'Sau đó xem câu trả lời thật để kiểm tra có lọt tên người nhận không.',
  'Cuối cùng, thử tìm một đường cố tình thiếu mẫu trong bản mô tả.',
  'Phép kiểm chỉ thấy các đường có mặt ở đó.'],
  'Test the depot board as a visitor', viec('A public board for one depot',['Choose four fields and omit names','Inspect the response in the browser','Find a route with no output model'],'coder/viet'), 8);

them('tom', 'Giao nhãn nào', [
  'Lần này mình xoay ly thoải mái rồi.',
  '{1}Khách có thể đọc những gì đã gửi, nên {2}quầy chọn trước các ô được in.',
  '{3}Máy chuyển dữ liệu đã kiểm sang dạng gửi đi được, {4}còn nếu đầu ra sai mẫu thì khách nhận thông báo lỗi máy chủ.',
  'Nhưng lúc khách chỉ cần biết đơn đã tạo xong hay còn chờ, làm sao báo ngay mà khỏi đọc hết nội dung?',
  ''],
  'Check the label before handing over the cup', tom4([['eye','Visibility','Can be read',m.lam,m.nenLam],['tag','Allowlist','Choose fields',m.nau,m.nen],['code','Serialize','Send JSON',m.luc,m.nenLuc],['triangle-alert','Bad output','Server fault',m.do,m.nenDo]],'coder/mung','Next: status').replaceAll('font-size="38"','font-size="44"'), 8);
