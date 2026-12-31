import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.5 — Bảng ngoài cửa đổi tên món. Số lấy từ: goc/fa-1-5.vi.txt, mục 1–4.
export const meta = { so:'1.5', slug:'01-05-openapi-versioning', web:'fa-1-5-openapi-versioning', ten:'OpenAPI trong thực tế: tài liệu tự sinh, đánh phiên bản API và sinh client có kiểu', en:'OpenAPI in practice: the generated docs, API versioning and generating typed clients', icon:'📋', moc:'OpenAPI', sau:'1.6 · def hay async def', chuong:CH[1],
 bar:[['printer','Menu'],['file-text','Docs'],['search','Compare'],['split','Versions'],['code','Types'],['users','Review'],['lock','Access'],['flag','Practice']], lienKet:[['API Design','cuongthai.com/courses/api-design','doi']],
 hoi:['Đổi tên trường trả về có làm hỏng trang cũ không?', 'Có thể, vì trang vẫn đọc tên cũ.', 'So hai bản mô tả và kiểm kiểu trên trang trước khi gộp mã.'] };
const label=(x,y,s,color=m.xam,c=60)=>T(x,y,s,{c,m:color,giua:true});
them('on','Món biến mất',[
'Bạn cùng lớp dò hết thực đơn vừa in hôm thứ hai rồi quay sang mình. “Trà đào của mình đâu rồi?”',
'Mình chỉ vào dòng đào ngâm pha trà, còn bạn cứ nhất quyết tìm đúng chữ trà đào.',
'Đến thứ ba, trang tra đơn của Sao Mai cũng tìm hụt như thế, ngay chỗ hiện tiền thu hộ.',
'Mình sẽ dùng bản mô tả tự sinh để bắt lỗi đổi tên và giữ cho trang cũ vẫn đọc được tiền.'],
bia('Where did the\nprice go?', 'OpenAPI, versions and typed clients',bt('printer',1460,335,225,m.cam)+nv('translator/ngac',1460,944,445)));
them('in','Máy in nhìn vào đâu',[
'Ở quán mình, người pha sửa danh sách món trên máy thì bảng ngoài cửa được in lại theo danh sách ấy.',
'{1}Máy in chép được tên món, nhưng đâu có ai mời máy nếm trà.',
'{2}Tương tự, từ những gì mình khai trong mã, FastAPI tạo ra bản mô tả mà cả máy cũng đọc được.',
'Chuẩn để ghi đường gọi, thứ cần gửi và thứ nhận về ấy có tên là {a}OpenAPI.'],
'The menu comes from the list you declare',
bt('coffee',360,427,190,m.nau)+label(360,620,'Peach tea',m.nau)+b(1,mt(580,440,805,440)+bt('printer',960,440,210,m.cam)+mt(1110,440,1310,440)+'<path d="M1370 350 L1550 230 L1730 350" fill="none" stroke="#b85a2b" stroke-width="9"/>'+hop(1330,345,445,300,{v:m.nau,n:m.nen})+label(1550,430,'MENU',m.nau)+label(1550,555,'Tea with peach',m.xam,50))+b(2,label(360,832,'Declarations',m.lam)+mt(600,832,750,832)+label(960,832,'FastAPI',m.cam)+mt(1160,832,1310,832)+md('a',label(1550,832,'OpenAPI',m.luc))), 1);
them('doc','Đọc từ phía trang tra đơn',[
'Đứng ngoài cửa, bạn cần biết tên món để tìm đúng dòng. {1}Trang tra đơn cũng cần biết phải gửi mã đơn vào đâu.',
'{2}Mở phần mô tả câu trả lời thành công, mình thấy ba mục bắt buộc, gồm mã đơn, trạng thái và tiền thu hộ.',
'{3}Nhìn kỹ mục cuối nhé, tiền là {a}số nguyên, còn mã đơn mới là chuỗi chữ.',
'Đây mới là lời hứa trên tài liệu. Hàm mẫu thực ra chỉ báo không tìm thấy đơn.'],
'Read the request and the promised reply',
tt([['Page','monitor',m.nau],['OpenAPI','file-text',m.lam]],[[1,2,'GET /v1/parcels/{code}',1],[2,1,'200 schema · code, status, cod',2,{tra:true}],['ghi',1,'cod: integer',3,{mk:'a',m:m.luc}]],{c:58}), 2);
them('doan1','Chỗ trống trên bảng',[
'Một hàm tra đơn cứ chạy tới thân hàm là báo không tìm thấy, nhưng mình chưa khai lỗi đó.',
'Tài liệu tự sinh sẽ chỉ ghi lỗi ấy, ghi cả lỗi lẫn thành công, hay bỏ sót lỗi ấy?',
'Dừng video và đoán nhé.|2.6',
'{1}Đáp án cuối, vì máy dựa vào khai báo phản hồi, không suy ra lỗi từ lệnh trong hàm.',
'Dù hàm chỉ làm mỗi việc báo lỗi, mình vẫn cần khai riêng lỗi đó.'],
'What will the docs say about an undeclared 404?',cau3(hoiH('file-text'),460,['Only 404','404 and success','No 404 entry'],2,'buddy/nghi'), 2);
them('giay','Hai danh sách khác nhau',[
'Mình lấy {p}bản mô tả ngay từ ứng dụng rồi lật tới từng đường tra đơn.',
'{1}Đường đầu chỉ liệt kê thành công và lỗi dữ liệu đầu vào, dù hàm luôn báo không tìm thấy.',
'{2}Ở đường sau, mình đã khai thêm trường hợp không tìm thấy đơn trong phần mô tả các câu trả lời.',
'Bây giờ {a}lỗi thiếu đơn đã có hẳn một dòng để người viết trang biết mà chuẩn bị.'],
'Declaring the missing parcel adds a 404 entry',
md('p',label(960,306,'paper = app.openapi()',m.lam,68))+b(1,label(490,475,'GET /parcels/{code}',m.nau,53))+b(2,label(1390,475,'GET /v1/parcels/{code}',m.lam,53))+
b(1,label(490,640,'quiet',m.nau)+label(490,791,'200      422',m.xam,78))+b(2,label(1390,640,'get_parcel',m.lam)+label(1120,791,'200',m.xam,78)+md('a',label(1390,791,'404',m.luc,78))+label(1660,791,'422',m.xam,78)), 2);
them('loi','Có ghi là có trả không',[
'Có dòng báo hết trà trên thực đơn rồi, liệu người pha có báo đúng như thế khi hết trà thật không?',
'{1}Mẫu lỗi mình vừa khai hứa trả đủ tiêu đề, mã lỗi và lời giải thích.',
'{2}Khai mẫu như vậy chưa khiến hàm tự tạo đủ các mục ấy.',
'Vì thế mình thử tra một mã không tồn tại rồi so {a}nội dung nhận được với mẫu, kể cả khi mã lỗi đã đúng.'],
'Test the error body against the promise',
term(105,270,890,570,'Declared error',m.nau,['class Problem(BaseModel):',{b:1,s:'    title: str'},{b:1,s:'    status: int'},{b:1,s:'    detail: str'}])+b(2,bt('search',1420,397,175,m.lam)+label(1420,585,'404',m.nau,88)+md('a',label(1420,744,'All fields present?',m.lam))), 2);
them('doi','Vì sao mất tiền',[
'Giờ quay lại thứ hai, lúc mình sửa tên mục tiền thu hộ cho dễ hiểu hơn.',
'{1}Máy chủ gửi tiền dưới tên mới, nhưng trang cũ vẫn tìm đúng tên đã biến mất.',
'{2}Kết quả là người nhận hàng thấy chữ {a}không xác định đứng trước đơn vị tiền.',
'Mình đọc tên mới thấy rõ nghĩa hẳn, còn người cần trả tiền thì chẳng rõ phải chuẩn bị bao nhiêu.'],
'The old page can no longer find the amount',
(()=>{const S=sodo();return S.nut('api',350,485,'API',{loai:'app',w:430,h:260,c:62})+S.nut('web',1550,485,'Old page',{loai:'web',w:460,h:260,c:62})+b(1,S.day('api','web',{t:'cash',c:62,m:m.lam})+label(1550,722,'Looks for cod',m.do))+b(2,md('a',label(960,873,'undefined',m.do,80)))})(), 3);
them('them','Nhìn từ phía gửi',[
'Đổi tên ở câu trả lời đã gây rắc rối, còn thêm một mục vào câu hỏi thì sao?',
'{1}Trong lần sửa này, người tạo đơn phải gửi thêm số điện thoại, trong khi trang cũ chỉ gửi tên người nhận và cân nặng.',
'{2}Còn ô đánh dấu quà tặng đã có {a}giá trị mặc định.',
'Khi trang cũ bỏ qua cả hai mục, yêu cầu bị từ chối vì thiếu số điện thoại.'],
'The old request can omit only one new field',
term(105,265,915,605,'New request model',m.lam,['class NewParcel(BaseModel):','    receiver: str','    weight_kg: float',{b:1,s:'    phone: str'},{b:2,s:'    gift: bool = «x#a:False»'}])+label(1440,315,'Old page sends',m.lam)+label(1440,440,'receiver, weight_kg',m.xam,52)+b(1,tron('x',1160,625,55,m.do)+label(1490,625,'Missing phone',m.do))+b(2,tron('check',1160,795,55,m.luc)+label(1490,795,'Gift optional',m.luc)), 3);
them('dem','Đếm chỗ phải sửa',[
'Giờ mình đặt cả ba thay đổi lên cùng một hàng để xem có bao nhiêu chỗ làm hỏng cách gọi cũ.',
'{1}Bên gửi vướng một chỗ vì bị đòi thêm số điện thoại. {2}Bên nhận vướng một chỗ vì mất tên cũ của tiền thu hộ.',
'{3}Một cộng một là {a}hai chỗ phải xử lý trong lần sửa này.',
'Người dùng cần tạo được đơn, rồi còn phải đọc được tiền nữa.'],
'Three edits break two parts of the old page',
label(960,300,'Changes to the parcel API',m.lam)+phan(130,465,1660,170,[['phone required',1,m.do,1],['cod removed',1,m.nau,2],['gift optional',1,m.luc,3]],{c:54})+b(3,md('a',label(960,815,'1 request + 1 reply = 2 breaks',m.do,76))), 3);
them('loichung','Hai cách ghi cùng khoản tiền',[
'Nếu cần đổi hẳn cách ghi tiền, quán có thể treo hai bản thực đơn cạnh nhau, vẫn pha trà ở cùng một nơi.',
'{1}Ở Sao Mai, mình gom các đường gọi theo phiên bản, mỗi nhóm có phần đầu địa chỉ riêng.',
'{2}Cả hai cùng dùng {a}một hàm tìm đơn, rồi mỗi nhóm trình bày kết quả theo cách của mình.',
'Nhờ thế lúc sửa cách tìm đơn, mình chỉ phải sửa ở một nơi.'],
'Both versions call the same lookup',
(()=>{const S=sodo();return S.nut('core',1450,570,'look_up',{loai:'app',w:540,h:310,c:72,mk:'a'})+b(1,S.nut('old',450,380,'/v1/parcels/{code}',{w:650,c:53,h:210,m:m.nau})+S.nut('new',450,780,'/v2/parcels/{code}',{w:650,c:53,h:210,m:m.luc}))+b(2,S.day('old','core',{m:m.nau})+S.day('new','core',{m:m.luc}))})(), 4);
them('tien','Cùng một đơn qua hai bản',[
'Đây là lần thử hai phiên bản, bạn nhìn cùng một mã đơn trên cả hai lượt nhé.',
'{1}Bản đầu trả thẳng số tiền hai trăm năm mươi nghìn đồng dưới tên cũ.',
'{2}Bản sau gói con số ấy cùng {a}đơn vị tiền vào chung một mục, khác với ví dụ chỉ đổi tên lúc trước.',
'Khoản phải thu vẫn thế, nhưng trang cũ đâu biết phải mở thêm một mục để lấy số tiền.'],
'One parcel, two ways to read the amount',
label(960,290,'GET    /v1/parcels/SM-2001    ·    /v2/parcels/SM-2001',m.lam,51)+b(1,term(105,400,810,535,'v1',m.lam,['{','  "code": "SM-2001",','  "cod": 250000','}']))+b(2,term(970,400,845,535,'v2',m.luc,['{','  "code": "SM-2001",','  "cash_on_delivery": {','    "amount": 250000,','    "currency": «x#a:"VND"»','  }','}'])), 4);
them('doan2','Vết gạch ngang',[
'Mình đánh dấu bản đầu là sắp bỏ, thế là trang tài liệu gạch ngang đường tra đơn cũ.',
'Trang cũ gọi lại thì vẫn chạy, tự chuyển sang bản mới, hay bị từ chối?',
'Dừng video và đoán nhé.|2.6',
'{1}Vẫn chạy, vì dấu gạch chỉ nhắc người đọc tài liệu.',
'Máy gọi đâu có đứng ngoài cửa ngắm bảng mỗi sáng, nên cũng chẳng tự chuyển sang bản mới.'],
'What happens after marking v1 deprecated?',cau3(hoiH('history'),460,['The old call still works','It switches to v2','The API refuses it'],0,'builder/nghi'), 4);
them('chuyen','Lúc nào gỡ bản cũ',[
'Muốn gỡ thực đơn cũ, trước tiên mình phải biết còn ai đang dựa vào bản ấy.',
'{1}Ngay trong câu trả lời của bản đầu, mình gửi kèm đường dẫn tới bản kế tiếp để bên gọi biết chỗ chuyển.',
'{2}Trong lúc chờ, nhóm vẫn phải chăm cả hai phiên bản và theo dõi lượt gọi cũ.',
'{3}Chỉ khi {a}không còn ai dùng bản đầu, nhóm mới tính chuyện gỡ.'],
'Keep v1 while callers move to v2',
truc(210,710,1500,[[.12,'Link to v2'],[.5,'Watch v1 traffic'],[.88,'Retire v1']],{c:52})+b(1,bt('link',390,490,165,m.nau))+b(2,bt('activity',960,490,165,m.lam)+label(960,286,'Maintain both versions',m.lam))+b(3,bt('archive',1530,490,165,m.luc)+md('a',label(1490,875,'No v1 callers',m.luc,54))), 4);
them('kieu','Để máy đọc thực đơn',[
'Quay lại lúc đổi tên mục tiền thu hộ nhé. Làm sao báo cho người viết trang ngay từ thứ hai?',
'{1}Mình lưu bản mô tả rồi dùng công cụ trên hình để sinh phần khai báo kiểu cho trang viết bằng TypeScript.',
'{2}Máy biết mã đơn là chữ và tiền dưới tên mới là {a}số.',
'Ở đây mới sinh phần mô tả dữ liệu, người viết trang vẫn phải dùng kiểu ấy khi đọc đơn.'],
'Generate the types used by the page',
bt('file-text',375,405,185,m.cam)+label(375,580,'openapi.json',m.nau)+b(1,mt(570,410,1260,410,'openapi-typescript',m.lam,{dy:-75,c:54})+bt('code',1500,405,180,m.luc)+label(1500,580,'api.d.ts',m.luc))+b(2,term(300,665,1320,276,'PublicParcel · generated excerpt',m.lam,['            code: string;','            cash: «x#a:number»;'])), 5);
them('goiy','Đoán gần đúng',[
'Khi mình chạy kiểm tra kiểu, trang vẫn đang đọc tên cũ của khoản tiền.',
'{1}Máy chỉ đúng chỗ sai vì trong kiểu vừa sinh không còn mục đó nữa.',
'{2}Rồi máy nhiệt tình gợi ý lấy mã đơn thay cho tiền, vì hai tên viết gần giống nhau.',
'{3}May mà mình còn nhớ khách cần biết {a}số tiền, chứ cầm mã đơn ra trả thì hơi khó.'],
'The checker spots the old name but guesses wrong',
tt([['Page','monitor'],['Checker','search',m.lam]],[[1,2,'p.cod',1],[2,1,'TS2551 · no cod',1,{m:m.do,tra:true}],[2,1,"Did you mean 'code'?",2,{m:m.nau,tra:true}],['ghi',1,'cash: number',3,{m:m.luc,mk:'a'}]],{c:56}), 5);
them('ten','Tên để gọi',[
'Ngoài tên từng mục, bản mô tả còn cho mỗi thao tác một tên riêng để công cụ sinh mã bên gọi có thể dùng.',
'Tên ấy gọi là {a}operationId. Bạn thấy tên thao tác ngay cạnh đường tra đơn trong bản in.',
'{1}Ở ví dụ đầu, mình bảo FastAPI lấy tên hàm cho gọn.',
'{2}Đổi lại, nếu hai hàm trùng tên, công cụ sẽ khó phân biệt hai thao tác, nên mình phải giữ tên riêng cho từng hàm.'],
'Short operation names must stay unique',
md('a',label(960,270,'operationId',m.lam,72))+term(110,380,1060,400,'Naming rule',m.nau,['def short_name(route) -> str:',{b:1,s:'    return route.name'}])+b(1,mt(1190,578,1340,578)+label(1575,578,'get_parcel',m.luc,62))+b(2,label(960,886,'One distinct name per operation',m.nau)), 5);
them('cty','So trước khi gộp',[
'Ở nhóm làm trang tra đơn, mình sẽ lưu bản mô tả cùng mã trong Git để người duyệt nhìn được cả hai bản.',
'{1}Trước khi gộp mã, máy tự so xem có đường gọi nào biến mất hay có mục nào mới bị bắt buộc.',
'{2}Nhưng phép so nhỏ trong bài còn bỏ sót những thay đổi như thu hẹp danh sách trạng thái.',
'{3}Người duyệt cần xem lại {a}những giá trị trang cũ xử lý được.'],
'Review the contract before merging code',
(()=>{const S=sodo();return S.nut('a',355,366,'Previous',{w:440,h:210,ic:'file-text',m:m.nau,c:56})+S.nut('b',355,765,'Proposed',{w:440,h:210,ic:'file-text',m:m.lam,c:56})+b(1,S.nut('c',1020,566,'Compare',{w:430,h:250,ic:'search',c:56})+S.day('a','c')+S.day('b','c'))+b(2,label(1020,853,'Missed limits?',m.do,54))+b(3,S.nut('r',1600,566,'Review',{w:390,h:250,ic:'users',m:m.luc,c:56})+S.day('c','r')+md('a',label(1600,853,'Allowed values',m.luc,50)))})(), 6);
them('kexau','Bảng cất rồi',[
'Quán cất bảng ngoài cửa, người đã nhớ tên món vẫn biết quán từng bán gì.',
'{1}Kẻ xấu cũng có thể thấy địa chỉ cũ trong mã chạy trên trình duyệt rồi gọi thẳng vào bản bị bỏ quên.',
'{2}Nếu chỉ dùng nội bộ, mình có thể ẩn tài liệu, nhưng từng đường vẫn phải {a}kiểm quyền người gọi.',
'{3}Mình dùng chính danh sách đường đã in để thử quyền cả trên bản cũ.'],
'Hidden docs leave old routes reachable',
tt([['Caller','user',m.do],['Old API','server',m.nau]],[[1,2,'Direct request to v1',1],['ghi',2,'Check access',2,{mk:'a',m:m.luc}],[2,1,'Refuse unauthorised calls',2,{tra:true,m:m.do}],['ghi',1,'Test both versions',3,{m:m.lam}]],{c:50}), 7);
them('pv','Phỏng vấn',[
'“Em chỉ thêm một trạng thái đơn vào câu trả lời, sao bên viết trang lại lo?”',
'{1}Dạ, trang cũ có thể chỉ biết hiển thị năm trạng thái, mỗi trạng thái ứng với một dòng chữ.',
'Gặp {a}trạng thái thứ sáu, trang có thể chẳng hiện gì, nên em sẽ thử trang cũ với giá trị mới trước.',
'{2}Nếu em trả lời cứ thêm là an toàn, em đã quên hỏi trang làm gì khi gặp chữ lạ.'],
'“Can one extra status break a client?”',pvH('search','Try the sixth status on the old page','“Adding is always safe”',{c:53}), 8);
them('bt','Đến lượt bạn',[
'Bạn thử mở rộng phép so cho các lựa chọn gửi kèm đường tra đơn nhé.',
'Đầu tiên, tìm xem lựa chọn nào trước đây bỏ trống được mà giờ bị bắt buộc.',
'Rồi cho máy phát hiện một bưu cục vừa biến mất khỏi danh sách nơi được phép chọn.',
'Cuối cùng, chạy bộ ví dụ và so hai dòng đóng bưu cục với mở thêm bưu cục, xem dòng nào bị báo lỗi.'],
'Which old requests will stop working?',viec('Check the query parameters',['Find a newly required option','Detect a removed depot','Compare a closure with an opening'],'coder/viet'), 8);
them('tom','Nhìn lại bảng',[
'{1}Máy in thực đơn chép điều mình khai, nên lỗi ghi trên bảng vẫn cần được thử thật.',
'{2}So hai bản trước khi gộp mã giúp mình thấy chỗ trang cũ có thể hỏng.',
'{3}Khi phải đổi, mình giữ hai cách trình bày trên cùng một hàm tra cứu, {4}rồi sinh kiểu để trang phát hiện tên sai.',
'Bảng đã đúng rồi, sao một người pha đứng chờ nước sôi lại khiến cả trăm người phải đợi?'],
'Keep the page working as the API changes',tom4([['printer','Declare','Test errors too',m.nau,m.nen],['search','Compare','Before merging',m.lam,m.nenLam],['split','Version','Share the lookup',m.cam,m.nenCam],['code','Generate','Check page types',m.luc,m.nenLuc]],'coder/mung','Next up  ·  Waiting'), 8);

// Nâng cỡ chữ phụ của cửa sổ mã và thẻ tóm tắt trong riêng bài này.
for (const {slide} of canh) {
  slide.than = slide.than.replace(/font-size="(?:38|40)"/g, 'font-size="44"');
}
