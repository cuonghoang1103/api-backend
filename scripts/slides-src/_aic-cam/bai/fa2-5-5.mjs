import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 5.5 — Lỗi phân quyền cấp đối tượng. Số lấy từ: goc/fa-5-5.vi.txt, SM-2052, matrix và try_holes.
export const meta={so:'5.5',slug:'05-05-phan-quyen-cap-doi-tuong',web:'fa-5-5-bola-idor',ten:'Lỗi phân quyền cấp đối tượng (BOLA/IDOR)',en:'Broken object-level authorization (BOLA/IDOR)',chuong:CH[5],icon:'🗄️',moc:'BOLA',sau:'5.6 · Lab 5, ma trận ai được làm gì',
bar:[['archive','Drawers'],['search','Lookup'],['filter','Scope'],['eye','Read'],['pencil','Write'],['grid-2x2','Checks'],['shield','Defence'],['wrench','Repair']],
hoi:['Biết chính xác mã đơn có đủ để xem đơn không?','Phải xét quan hệ giữa người hỏi và đơn ấy.','Rồi còn phải chọn những trường được đọc và được sửa.'],lienKet:[['Thiết kế API','cuongthai.com/courses/api-design','kexau']]};

const caption=(x,y,t,col=m.xam,c=56)=>T(x,y,t,{giua:true,c,m:col});
const drawer=(x,y,num,col)=>hop(x,y,470,240,{v:col,n:'#fffaf2',r:12,day:7})+hop(x+155,y+35,160,32,{n:col,r:12})+caption(x+235,y+155,num,col,65);
them('on','Con dấu bằng đá',[
'“Em gửi một con dấu bằng đá, sao anh lại đưa em cả bộ dao nĩa?” Bạn sinh viên đứng trong kho bảo tàng, hai tay nâng cái khay.',
'Mình nhìn lại số ngăn tủ bạn vừa đọc. Đúng số ấy, đúng bộ dao nĩa ấy, chỉ có người nhận là sai.',
'Sao đăng nhập đúng mà vẫn xem được đơn của người khác? Mình cùng sửa ngay ở bước tìm đơn nhé.'],
bia('Right number,\nwrong owner','Object-level authorization',bt('archive',1450,355,215,m.lam)+nv('buddy/lo',1450,940,430)));

them('ngan','Thiếu một câu hỏi',[
'Trong kho, mình xếp mỗi hiện vật cùng hồ sơ vào một ngăn có số. {1}Bạn sinh viên gửi con dấu ở ngăn hai nhưng lại đọc số ba.',
'Người trông kho nghe rất rõ, còn nhắc lại cho chắc rồi mới kéo ngăn ba.',
'{2}Giá mà thay vì hỏi lại số, mình hỏi thêm {a}ngăn này có thuộc phần bạn được xem không.'],
'A drawer number tells us where to look',
drawer(175,405,'1',m.nhat)+drawer(725,405,'2',m.lam)+drawer(1275,405,'3',m.nau)+b(1,bt('stamp',960,300,135,m.lam)+bt('utensils',1510,300,130,m.nau)+caption(960,728,'Your deposit',m.lam)+caption(1510,728,'Your request',m.nau))+b(2,md('a',caption(960,890,'Who may open drawer 3?',m.do))), 1);

const mismatch=sodo();
them('ten','Đúng người đăng nhập',[
'Giờ mỗi ngăn là một đơn hàng của Sao Mai. {1}Tiệm đồ da đã đăng nhập và có quyền tra đơn, nhưng đơn trên hình lại do {a}tiệm khác gửi.',
'{2}Nếu máy chủ vẫn cho tiệm đồ da xem đơn ấy, mình đã bỏ qua bước kiểm quyền trên từng đối tượng cụ thể.',
'Lỗi ấy gọi là BOLA. Trường hợp dùng mã để lấy hồ sơ ngoài quyền như thế này còn có tên là IDOR.'],
'BOLA lets a valid user reach the wrong object',
mismatch.nut('u',380,465,'C10',{loai:'user',p:'Signed in',w:495,h:315,c:62,cp:48})+b(1,mismatch.nut('p',1500,465,'SM-2052',{ic:'package',p:'Sender C09',m:m.lam,w:530,h:315,c:58,cp:48})+mismatch.day('u','p',{t:'Read parcel',c:48} )+md('a',caption(1500,735,'C09 ≠ C10',m.do)))+b(2,caption(960,885,'BOLA / IDOR',m.do,66)), 1);

them('tim','Đọc chậm từng dòng',[
'Mình đọc cùng bạn đoạn tra đơn trong bản đầu của lab nhé. Hàm có nhận thông tin về người đang hỏi, nhìn qua rất yên tâm.',
'{1}Nhưng tới lúc lấy đơn, máy chỉ dùng {a}mã đơn. {2}Nếu tìm thấy thì trả về toàn bộ hồ sơ, chẳng xét xem ai đang hỏi.',
'Hoá ra mình mời người ta khai tên rất cẩn thận rồi cất luôn tờ khai vào ngăn kéo.'],
'The lookup never uses the signed-in user',
term(105,230,1260,660,'Python · first version',m.lam,['def show(code: str, me: Me, db: Db):',{b:1,s:'    parcel = db.get(Parcel, «v#a:code»)'},{b:2,s:'    if parcel is None:'},{b:2,s:'        …'},{b:2,s:'    return parcel'}])+bt('user',1590,365,145,m.nau)+caption(1590,515,'C10')+b(2,caption(1590,715,'200 OK',m.do,68)+caption(1590,819,'SM-2052',m.do)), 2);

them('tien','Số tiền biến mất',[
'Đọc nhầm đã lộ cả ghi chú nội bộ, thế còn ghi nhầm thì sao?', 'Trong bản lab có lỗi, một tài xế chẳng được giao đơn ấy vẫn sửa được số tiền phải thu.',
'{1}Lúc đầu khách cần trả một trăm hai mươi nghìn đồng khi nhận hàng.',
'{2}Sau lần sửa, số tiền trên đơn về {a}không, dù chẳng có ai quyết định miễn tiền cho khách cả.'],
'An unrelated driver changed the amount due',
caption(960,275,'Lab · SM-2052 · driver D02',m.nau)+bieudo([['Before',120000,'120,000 VND',m.lam],['After',0,'0 VND',m.do,'a']],{y:340,cao:565,w:810,c:54}), 2);

them('doan1','Cất số ngăn đi',[
'Bạn cùng nhóm đề nghị thay số ngăn bằng một mã dài ngẫu nhiên, nhìn qua còn ngại chép chứ đừng nói đoán.',
'Vậy mình đã hết lỗi, chỉ khó đoán mã hơn, hay ai biết mã cũng tự thành chủ?',
'Dừng video và đoán nhé.|2.6',
'{1}Chỉ khó đoán hơn thôi, vì mã có thể nằm trong liên kết được chuyển tay.','Người nhận liên kết đâu tự nhiên thành người gửi hàng.'],
'What changes if drawer IDs are random?',cau3(hoiH('shuffle'),455,['The access bug disappears','Guessing gets harder','Knowing the ID proves ownership'],1,'reviewer/nghi'), 2);

const scope=sodo();
them('loc','Đổi câu hỏi',[
'Thay vì mất công giấu số ngăn, mình đổi cách nhờ người trông kho tìm hồ sơ.',
'{1}Trước hết, chỉ xét những ngăn mà người đang hỏi được xem. {2}Trong phần ấy mới tìm {a}đúng số được yêu cầu.',
'Mình gửi cả hai điều kiện trong cùng một câu hỏi xuống cơ sở dữ liệu.', 'Chương trình khỏi phải cầm hồ sơ người lạ lên rồi mới cất lại.'],
'Ask for the code within the caller’s allowed set',
scope.nut('app',370,485,'API',{loai:'app',w:450,h:285,c:60})+scope.nut('db',1530,485,'Parcels',{loai:'db',w:500,h:330,c:58})+b(1,scope.day('app','db',{t:'Allowed rows',c:49,o1:-65,o2:-65}))+b(2,scope.day('app','db',{t:'AND code matches',c:48,m:m.luc,mk:'a',o1:65,o2:65})+caption(960,825,'One query · both conditions',m.luc)), 3);

them('vai','Mỗi người một phần',[
'Phần được xem thay đổi theo người hỏi, nên mình viết luật một lần để dùng chung.',
'{1}Khách thấy đơn mình gửi, {2}còn tài xế thấy đơn được giao cho mình.',
'{3}Người điều phối nhìn rộng hơn, tới các đơn ở bưu cục mình phụ trách. {4}Riêng quản lý trong lab được xem {a}tất cả.',
'Bạn để ý nhé, cùng một đơn mà người gửi và tài xế đều có lý do chính đáng để mở.'],
'Each role has its own relationship to a parcel',
bang2(['Role','Visible parcels'],[['Customer','Sent by this customer',m.lam],['Driver','Assigned to this driver',m.nau],['Dispatcher','At this depot',TIM],['Manager','All parcels',m.luc,'a']],{tu:1,c:51}).replaceAll('font-size="40"','font-size="44"'), 3);

them('la','Không nhận ra vai trò',[
'Rồi một hôm nhóm đã khai báo quyền cho vai trò mới mà quên sửa luật tra đơn.', 'Chẳng lẽ người mới được xem cả kho trong lúc chờ mình nhớ ra?',
'{1}Ở cuối hàm, nếu chẳng khớp vai trò nào, mình thêm một điều kiện {a}không dòng nào thoả được.',
'{2}Thế là danh sách vẫn rỗng cho tới khi nhóm ghi rõ vai trò ấy được xem gì.'],
'No matching visibility rule means no rows',
term(110,270,1070,530,'Python · visible',m.lam,['    query = select(Parcel)','    match me.role:','        …',{b:1,s:'    return query.where(«v#a:false()»)'}])+drawer(1320,345,'?',m.nhat)+b(2,caption(1555,735,'No rows',m.do,65)), 3);

them('doan2','Nói thật đến đâu',[
'Tiệm đồ da hỏi đơn của tiệm bên cạnh, mà mình biết rõ đơn ấy có thật.', 'Theo luật của lab, mình báo không tìm thấy, xác nhận có nhưng cấm xem, hay gửi tên chủ đơn?',
'Dừng video và đoán nhé.|2.6',
'{1}Trong lab mình báo không tìm thấy vì phần được xem không có đơn ấy. Báo có nhưng cấm xem lại vô tình xác nhận mã đơn là thật.'],
'What should the other shop hear?',cau3(hoiH('message-circle'),455,['404 · Not found','403 · Confirm it exists','The sender’s name'],0,'translator/ngac'), 3);

them('doc','Ngăn đúng vẫn có dòng riêng',[
'{1}Đổi sang đúng tiệm gửi hàng thì tìm thấy đơn rồi. Nhưng trong ngăn ấy có cả dòng ghi chú để nhân viên trao đổi với nhau.',
'{2}Nếu trả nguyên hồ sơ rồi chỉ giấu dòng ấy trên màn hình, máy khách đã nhận được cả ghi chú rồi.',
'{3}Mình muốn ngay trong câu trả lời gửi đi, khách thấy phí vận chuyển còn {a}ghi chú nội bộ ở lại máy chủ.'],
'The sender may see the fee but not the staff note',
tt([['Sender','store'],['API','server'],['Data','database']],[[1,2,'C09 · SM-2052',1],[3,2,'Fee + staff note',1],[2,1,'Full record',2,{rot:true,m:m.do}],['ghi',2,'Omit staff note',3,{mk:'a'}],[2,1,'200 · fee 18,000',3,{tra:true}]]), 4);

them('them','Ngày có thêm cột',[
'Có hai cách chọn dòng để gửi. Mình có thể dặn người trông kho lấy cả hồ sơ ra, nhớ bỏ tờ ghi chú đi.',
'Nhưng mai có thêm tờ khác thì lời dặn ấy đã cũ mất rồi.',
'{1}Trong lab mình ghi hẳn danh sách cho phép, gồm phần chung và {a}phí cho khách. {2}Cột mới chưa được gọi tên thì chưa được gửi ra.'],
'Only fields on the allow-list leave the server',
term(125,235,1660,345,'Python · fields for customers',m.lam,['SHOWN = {',{b:1,s:'    "customer": (*BASE, "«x#a:fee»"),'},'    …','}'])+b(1,caption(490,755,'Base + fee',m.luc)+bt('check',490,879,100,m.luc))+b(2,caption(1410,755,'New column',m.do)+bt('x',1410,879,100,m.do)), 4);

them('ghi','Được xem có được sửa',[
'Lab đã nạp lại dữ liệu nên tiền thu hộ trở về mức ban đầu. Giờ đến lượt tài xế được giao đơn.', 'Để thu hộ, tài xế phải nhìn thấy số tiền, nhưng biết số tiền đâu có nghĩa được sửa.',
'{1}Nếu xin đổi số tiền, tài xế nhận lời từ chối vì {a}trường đó nằm ngoài quyền ghi.',
'{2}Còn khi báo đã giao hàng thì được chấp nhận, và số tiền phải thu vẫn giữ nguyên.'],
'Drivers can report delivery but cannot change COD',
tt([['Driver D07','truck'],['API','server']],[[1,2,'SM-2052 · change COD',1],[2,1,'403 · field forbidden',1,{m:m.do,mk:'a'}],[1,2,'Report delivery',2],[2,1,'200 · delivered · COD 120,000',2,{tra:true}]]), 5);

them('but','Chọn đúng bút',[
'Trong ngăn tủ, mình sẽ đánh dấu những dòng người này được cầm bút sửa. {1}Với tài xế, danh sách ấy trong lab chỉ có {a}trạng thái.',
'{2}Mình lấy danh sách tên trường gửi lên, trừ đi các tên được phép sửa rồi xem còn dư gì không.',
'Nếu còn dư thì từ chối cả yêu cầu, nên đoạn mã ghi trên hình chưa được chạy.'],
'Check every requested field before writing',
b(1,md('a',caption(960,280,'Driver · status only',m.lam)))+term(110,365,1700,265,'Python · after validation',m.lam,['    …',{b:2,s:'    for name, value in wishes.items():'},{b:2,s:'        setattr(parcel, name, value)'}])+b(2,caption(960,715,'{status, cod} − {status} = {cod}',m.nau,63)+caption(960,860,'Forbidden field · skip the write',m.do)), 5);

them('thu','Tìm chỗ bỏ quên',[
'Đọc lại mã, mắt mình rất dễ lướt qua chỗ đáng lẽ phải có một phép kiểm. Trong lab mình nhờ máy thử thay.',
'{1}Với cùng một đơn, mình ghi trước ai được thấy đơn, rồi cho tám trường hợp lần lượt thử đọc.',
'{2}Sau đó thử cả đường sửa với một đối tượng JSON rỗng, để xem ai lọt qua mà không làm thay đổi đơn.'],
'Test the same parcel with eight different callers',
caption(960,285,'SM-2052 · lab callers')+['C09','C10','D07','D02','P01','P02','Q01','No ID'].map((t,i)=>caption(480+i*165,430,t,m.lam,45)).join('')+b(1,caption(240,595,'GET')+luoi(398,510,1320,[[8,m.lam]],{cot:8,n:8}))+b(2,caption(240,803,'PATCH')+luoi(398,720,1320,[[8,m.nau]],{cot:8,n:8})), 6);

them('dem','Đếm lượt lọt',[
'Trong bản đầu, tiệm hàng xóm, tài xế khác và điều phối viên khác bưu cục đều lọt qua khi đọc.',
'{1}Ba trường hợp ấy lại lọt qua khi thử sửa, nên ba cộng ba là {a}sáu lượt thành công ngoài quyền.',
'{2}Sau khi lọc ngay lúc tìm đơn, số lượt ấy về không. Sáu ở đây là số lượt, đâu phải kho mình có đến sáu người lạ.'],
'Three outsiders passed twice in the first version',
caption(960,265,'C10 · D02 · P02',m.nau)+phan(165,390,1590,145,[['GET · 3',3,m.nau],['PATCH · 3',3,m.do,1]])+b(1,md('a',caption(960,670,'3 + 3 = 6 unexpected successes',m.do)))+b(2,caption(960,845,'After filtering · 0',m.luc,68)), 6);

them('rong','Giới hạn của số không',[
'Khoan ăn mừng nhé, trong bảng đã sửa vẫn có một ô khiến mình phải dừng lại.', '{1}Khách gửi đơn gọi đường sửa với một đối tượng JSON rỗng mà vẫn nhận báo thành công.',
'{2}Vì khách không đề nghị đổi trường nào nên cũng chẳng có trường nào vượt quyền.',
'Muốn kiểm tra quyền ghi, mình phải thử {a}một thay đổi cụ thể, như lần thử sửa tiền thu hộ của tài xế.'],
'An empty update cannot prove field permissions',
caption(960,270,'Lab · two different checks')+b(1,caption(510,425,'Sender C09')+caption(510,565,'{ }',m.lam,90)+caption(510,775,'200 · no changes',m.lam))+b(2,caption(1410,425,'Driver D07')+md('a',caption(1410,565,'{"cod": 0}',m.nau,76))+caption(1410,775,'403 · denied',m.do)), 6);

const exportsMap=sodo();
them('kexau','Ngăn tủ đi theo bản xuất',[
'Kẻ xấu có thể lợi dụng chỗ nhóm mình quên kiểm quyền, chẳng hạn lúc xin xuất danh sách đơn của người khác.',
'{1}Trên màn hình mỗi lần chỉ thấy một hồ sơ, còn trong tệp có thể có cả loạt.',
'{2}Mã đơn có thể nằm trong bộ lọc hoặc dữ liệu gửi lên.','Mỗi lần lấy đơn đều phải theo {a}cùng luật, kể cả khi tạo tệp.'],
'Apply the same visibility rule to exports',
exportsMap.nut('one',385,365,'Details',{ic:'package',w:450,h:240,m:m.lam,c:52})+b(1,exportsMap.nut('many',385,770,'Export',{ic:'files',w:450,h:240,m:m.nau,c:52}))+b(2,exportsMap.nut('allowed',1450,565,'Allowed rows',{loai:'db',w:600,h:370,c:56,mk:'a'})+exportsMap.day('one','allowed',{o2:-75})+exportsMap.day('many','allowed',{o2:75})), 7);

them('cty','Khi nhóm thêm đường mới',[
'Ở Sao Mai, mỗi lần thêm cách tra đơn, nhóm mình sẽ ghi trước quan hệ nào cho phép xem rồi để máy kiểm lại.',
'{1}Máy đọc bản mô tả của ứng dụng để tìm những đường có chỗ điền mã đơn. {2}Đường mới theo cách đặt tên đó cũng được thử.',
'{3}Còn chỗ nhận mã theo cách khác thì nhóm cần thêm ca thử riêng, kẻo mình lại tin nhầm vào con số không.'],
'The lab only discovers routes with a code parameter',
hang([['file-text','API description','Find {code}',m.lam],['list-checks','New matching route','Run the checks',m.luc],['filter','Other inputs','Add separate tests',m.nau]],{tu:1}), 7);

them('pv','Phỏng vấn',[
'“Em lấy đơn trước rồi kiểm người gửi ngay sau đó, như vậy có sai không?”',
'{1}Cách ấy có thể đúng nếu em kiểm đủ, nhưng em muốn đưa {a}điều kiện về người gửi vào chính câu tìm đơn của khách.',
'Như vậy em dùng lại được cho danh sách, cũng đỡ lo ghi nhầm dữ liệu vào nhật ký.',
'{2}Nếu chỉ đáp rằng khách đã đăng nhập rồi thì em vẫn chưa nói khách được xem đơn nào.'],
'“Can you check ownership after fetching a row?”',pvH('filter','Filter by sender in the query','“Login is enough”'), 7);

them('bt','Nhận tệp cần sửa',[
'Đến lượt bạn nhận tệp của đồng nghiệp, với mười sáu yêu cầu thử và {1}tám câu trả lời sai trong lab.',
'Bạn chạy lại rồi tìm xem ai đã huỷ đơn trước khi chính chủ kịp huỷ.',
'{2}Tiếp đó sửa các đường bị lỗi, giữ nguyên bài kiểm cho đến khi hết câu trả lời sai.',
'{3}Cuối cùng, tự quyết tài xế có được huỷ đơn đang chờ của mình không rồi ghi rõ luật ấy.'],
'Look for a cancellation that affects a later test',
caption(655,275,'16 requests in the lab',m.nau)+b(1,phan(125,375,1060,125,[['8 correct',8,m.luc],['8 wrong',8,m.do]])+caption(655,600,'Trace the first cancellation'))+b(2,caption(655,735,'Fix the routes · keep the tests',m.lam))+b(3,caption(655,875,'Decide who may cancel',m.nau))+nv('coder/viet',1510,920,535), 8);

them('tom','Đặt khay dao nĩa xuống',[
'{1}Trước khi đưa khay dao nĩa cho ai, mình phải biết người ấy được mở ngăn nào.',
'{2}Trong ngăn, mình chọn đúng dòng được đọc, {3}rồi xét riêng những dòng được sửa.',
'{4}Cuối cùng mình thử cùng một ngăn với nhiều người để tìm chỗ quên kiểm.',
'Giờ mà thêm cả chuyện đơn đang chờ hay đã giao, mình vẽ bảng thế nào để biết ai được làm gì ở từng bước?'],
'Which checks belong on a parcel request?',tom4([['archive','Object','Which parcel?',m.lam,m.nenLam],['eye','Read','Which fields?',m.luc,m.nenLuc],['pencil','Write','Allowed edits',m.nau,m.nenCam],['users','Test','Change callers',m.do,m.nenDo]],'coder/mung','Next: Lab 5').replaceAll('font-size="38"','font-size="44"'), 8);
