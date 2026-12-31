import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 3.5 — Túi chống nước cho cả chuyến. Số lấy từ: goc/fa-3-5.vi.txt, hợp đồng và thang điểm lab.
export const meta={so:'3.5',slug:'03-05-lab',web:'fa-3-5-lab',ten:'Lab 3: mỗi yêu cầu một session, lúc nào cũng đóng',en:'Lab 3: one session per request, always closed',icon:'🛶',moc:'Lab 3',sau:'4.1 · SQLModel cho API và cơ sở dữ liệu',chuong:CH[3],
 bar:[['sailboat','The trip'],['list','Five routes'],['user','Access'],['database','One session'],['package','The batch'],['save','All or nothing'],['clipboard-check','Grading'],['flag','Your tests']],lienKet:[],
 hoi:['Mười bốn đơn trong một chuyến thì cần mấy lần lưu?','Thành công thì lưu một lần cho cả chuyến.','Thử gây lỗi ở đơn thứ hai rồi đọc lại đơn đầu.']};
const note=(x,y,t,k=m.xam,c=54)=>T(x,y,t,{c,m:k,giua:true});
const pouch=(x,y,col)=>hop(x-155,y-165,310,355,{v:col,n:'#f4f9fb',r:65,day:9})+
 hop(x-170,y-190,340,70,{n:col})+hop(x-45,y-170,90,53,{n:'#fff',v:m.xam,r:12})+bt('clipboard-list',x,y+35,175,col);
const joint=sodo(), gate=sodo(), substitute=sodo();
const stage=(s,id,x,y,t,ic,col)=>s.nut(id,x,y,t,{ic,w:445,h:210,c:51,m:col});

them('on', 'Túi nào lên thuyền', [
  'Cả thuyền đã cầm mái chèo mà bạn phụ trách vẫn đang tìm danh sách.',
  'Mình đứng trên bờ nhìn bạn ấy mở hết túi chống nước này tới túi khác.',
  'Người lên thuyền đã đủ mà giấy điểm danh lại chia làm mấy phần, mỗi phần nằm một nơi.',
  'Trong lab, mình cùng bạn gom các thay đổi của một chuyến giao hàng vào một phiên và kiểm tra xem phiên đã đóng chưa.'],
  bia('Lab 3\nOne trip','One session, always closed',bt('sailboat',1440,335,240,m.lam)+nv('researcher/lo',1440,945,440)));

them('tui', 'Một túi đi theo chuyến', [
  'Lần tới, câu lạc bộ cho mỗi chuyến mượn một túi đựng giấy tờ.',
  'Người kiểm danh sách và người ghi kết quả cùng dùng túi đó, xong chuyến thì trả lại, dù thuyền phải quay về sớm.',
  '{1}Trong lab, chiếc túi là {a}phiên làm việc, được mô phỏng bằng một bàn trong phòng lưu trữ.',
  'Mình sẽ đếm cả số lần mượn lẫn số bàn còn trống khi xong.'],
  'One borrowed bag follows the trip',pouch(395,525,m.lam)+note(395,830,'Trip paperwork',m.lam)+b(1,mt(635,525,1260,525,'Lab model',m.nau,{dy:-65,c:56})+bt('database',1500,510,280,m.luc)+md('a',note(1500,830,'One session',m.luc))), 1);

them('chuyen', 'Cú bấm của tài xế', [
  'Bảy giờ tối ở Sao Mai, tài xế giao xong mười bốn đơn và chỉ bấm xác nhận một lần.',
  '{1}Điều mình lo là tám đơn được ghi nhận, sáu đơn còn lại chưa xong, mà tài xế không biết phải báo lại đơn nào.',
  '{2}Đề bài yêu cầu hoặc ghi nhận {a}trọn chuyến, hoặc chẳng thay đổi đơn nào.',
  'Mình sẽ dùng chính tình huống dở dang ấy để thử chương trình của bạn.'],
  'One tap must cover the whole delivery round',note(960,290,'14 parcels, one request',m.lam,67)+phan(150,415,1620,155,[['8 saved',8,m.do,1],['6 missing',6,m.nhat,1]])+b(2,md('a',note(960,750,'All 14 or none',m.luc,82))+note(960,890,'No partial update')), 1);

them('nam', 'Năm đường', [
  'Trước khi viết, bạn chia năm đường thành hai nhóm theo việc khách muốn làm nhé.',
  'Ba đường chỉ đọc để xem dịch vụ còn chạy không, xem hồ sơ mình hoặc tra một đơn.',
  '{1}Hai đường còn lại {a}làm thay đổi dữ liệu, một đường báo thất lạc và một đường xác nhận cả chuyến giao.',
  'Ghi thành công thì lưu đúng một lần, còn ba đường chỉ đọc thì không lưu.'],
  'Separate reads from writes',bang2(['Read only','Changes data'],[['GET /v1/health','POST /v1/parcels/{code}/lost',m.lam,'a'],['GET /v1/me','POST /v1/deliveries',m.lam],['GET /v1/parcels/{code}','',m.lam]],{chia:[.46,.54],c:48})+b(1,note(1405,820,'One commit per success',m.nau,49)), 2);

them('doan1', 'Ngoại lệ đầu tiên', [
  'Tên bài nói mỗi yêu cầu một phiên, vậy khi khách chỉ hỏi dịch vụ còn chạy không thì sao?',
  'Mình mượn một bàn rồi trả ngay, mượn hai bàn cho chắc hay chẳng mượn bàn nào?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chẳng cần bàn nào vì đây là đường công khai, không cần tra người hay đơn.',
  'Mượn rồi trả ngay vẫn thừa một lượt, giống đi hỏi giờ thuyền chạy mà phải mang túi về.'],
  'How many desks does health need?',cau3(hoiH('heart-pulse'),470,['One, returned at once','Two, just in case','None'],2,'translator/nghi'), 2);

them('ten', 'Chưa đưa thẻ', [
  'Bây giờ khách muốn xem hồ sơ cá nhân, bạn nhìn sự khác nhau giữa hai dòng khai báo nhé.',
  '{1}Đường thứ hai cần nhận người đang hỏi, nên mình phải xem người gọi có gửi thẻ chưa.',
  'Thiếu thẻ thì báo {a}chưa xác thực ngay, chẳng cần lấy bàn.',
  'Còn có thẻ nhưng mã lạ thì phải dò người trong phòng lưu trữ mới biết là lạ.'],
  'No badge means no desk on the profile route',term(105,250,1090,550,'Route signatures',m.lam,['@v1.get("/health")','def health() -> dict[str, bool]:','    …','@v1.get("/me")',{b:1,s:'def who_am_i(me: Me) -> Person:'},'    …'])+b(1,bt('user',1505,370,170,m.nau)+md('a',note(1505,590,'401',m.do,88))+note(1505,745,'0 desks',m.lam)), 3);

them('vai', 'Lỗi nào trước', [
  'Bạn thử cho khách thường gửi tờ khai giao hàng đúng cú pháp JSON nhưng thiếu danh sách mã.',
  'Theo đề, thẻ lạ phải báo chưa xác thực. Với thẻ hợp lệ, mình xét vai trước khi kiểm các trường.',
  '{1}Khách có thẻ hợp lệ vẫn {a}thiếu quyền xác nhận giao.',
  'Với thẻ lạ kèm JSON hỏng cú pháp, bạn thử xem lỗi đọc JSON có xuất hiện trước bước kiểm thẻ không.'],
  'Valid JSON, missing codes: test the role first',tt([['Customer','user'],['Role','users',m.cam],['Form','file',m.lam]],[[1,2,'Missing codes',0],[2,1,'403 Forbidden',1,{m:m.do,mk:'a'}],['ghi',3,'Fields not checked',1]]), 3);

them('kexau', 'Đơn ngoài quyền xem', [
  'Nếu người hỏi đổi mã để dò xem đơn của người khác có thật không, chỉ xét vai vẫn chưa đủ.',
  'Với khách mình so người gửi, với tài xế so người chở, với điều phối so kho, còn quản lý xem được mọi đơn.',
  '{1}Khi vai đã được phép, đơn ngoài quyền xem và đơn không tồn tại đều phải báo {a}không tìm thấy.',
  'Trên từng đường ghi, bạn so cả lời báo lỗi nhé. Chỉ mã đơn trong lời báo được phép khác.'],
  'Protect individual parcels on writes too',stage(gate,'x',395,355,'Hidden','eye-off',m.nau)+stage(gate,'y',395,775,'Missing','search',m.lam)+b(1,stage(gate,'z',1500,565,'404','lock',m.do)+gate.day('x','z')+gate.day('y','z')+md('a',note(1380,820,'Same text except for the code',m.do,48))), 3);

them('the', 'Thông tin được trả', [
  'Khi xem được đơn, khách cũng chỉ cần đúng những gì ghi trên thẻ đơn.',
  '{1}Bạn nhìn hai dòng dành cho từng sự kiện nhé, khách cần biết lúc nào và chuyện gì xảy ra.',
  'Dù lúc ghi mình phải lưu cả người thực hiện, mã người ấy không thuộc {a}hai trường trả ra trong sự kiện.',
  'Bạn còn cần kiểm xem sự kiện cũ nhất đã đứng đầu chưa.'],
  'Return only the fields on the parcel card',term(110,235,845,665,'Card fields',m.lam,['class Card(BaseModel):','    code: str','    receiver: str','    depot: str','    status: str','    driver: str | None','    events: list[Event]'])+b(1,term(1020,235,785,395,'Event fields',m.nau,['class Event(BaseModel):','    at: str','    kind: str']))+b(1,md('a',note(1410,735,'Only at and kind',m.luc))+note(1410,855,'Oldest first')), 3);

them('chung', 'Tìm túi của chuyến', [
  'Bây giờ quay lại chiếc túi của chuyến đi, người kiểm danh sách vừa dùng xong thì người ghi kết quả cần đến.',
  'Trong chương trình, một chỗ cần hỏi thông tin người dùng, chỗ khác lại cần đọc đơn.',
  '{1}Bạn thử vẽ hai nhánh ấy rồi tìm điểm để cả hai cùng xin {a}một bàn.',
  'Gợi ý là xem lại kết quả nào được giữ trong phạm vi một yêu cầu.'],
  'Two lookups can share one desk',stage(joint,'u',1500,355,'Person','user',m.lam)+stage(joint,'p',1500,770,'Parcel','package',m.nau)+b(1,pouch(405,540,m.luc)+ten(1220,355,625,490,{cong:55})+ten(1220,770,625,615,{cong:-55})+md('a',note(405,875,'Same desk',m.luc))), 4);

them('doan2', 'Cả ba cùng đợi', [
  'Ba yêu cầu cùng tới, mỗi yêu cầu đang giữ một bàn để tra người và cùng chờ thêm một bàn để tra đơn.',
  'Với phòng ba bàn có hạn chờ của bài thử, cả ba chạy tiếp, chờ mãi hay có thể cùng hết hạn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cả ba có thể hết hạn, vì chẳng còn bàn trống mà ai cũng đang giữ bàn đầu.',
  'Chính hạn chờ giúp cuộc chờ này có điểm dừng.'],
  'Three desks held, three more requested. What now?',cau3(hoiH('hourglass'),470,['All proceed','Wait forever','All can time out'],2,'buddy/ngac'), 4);

them('het', 'Khi hết bàn', [
  'Tình huống ai cũng giữ thứ người khác cần rồi chờ nhau như thế gọi là khoá chết.',
  'Trong mô phỏng, nếu đợi hết nửa giây vẫn không có bàn, dịch vụ báo tạm thời không phục vụ được.',
  '{1}Theo đề, câu trả lời phải kèm số giây nguyên để khách thử lại, {a}ít nhất một giây.',
  'Bạn cũng cần thử xem một người đang đợi có làm người khác bị giữ chân không.'],
  'Bound the wait and tell callers when to retry',dongho(440,520,225,1,'0.5 s',m.nau,{p:'Desk timeout'})+note(1250,410,'503',m.do,98)+note(1250,565,'Service unavailable',m.do)+b(1,md('a',note(1250,770,'Retry-After ≥ 1 s',m.luc,65))), 4);

them('khai', 'Danh sách mã', [
  'Với tài xế đã qua bước kiểm quyền, mình xét các trường trong tờ khai giao hàng.',
  'Tờ khai chỉ nhận một danh sách từ một tới hai mươi mã dạng chữ, ngoài danh sách ấy không được gửi thêm trường khác.',
  '{1}Tờ khai sai dạng bị báo dữ liệu không hợp lệ.',
  '{2}Bạn thử đưa cùng một mã vào hai lần xem chương trình có {a}từ chối không.',
  'Người lái thuyền đọc tên mình hai lần cũng chẳng khiến mình chèo được bằng bốn tay.'],
  'Reject extra fields and duplicate codes',note(960,315,'1 to 20 strings in codes',m.lam,68)+lo(140,430,1640,150,20,20,m.lam)+b(1,note(960,660,'Extra fields: 422',m.nau))+b(2,banner(755,150,'copy','Same code twice? Reject with 409 or 422',m.do,{mk:'a'})), 5);

them('ghi', 'Hai dấu vết', [
  'Kể cả khi tờ khai đúng, bạn còn phải xem từng đơn có đang trên xe không.',
  'Chỉ từ trạng thái ấy mới được báo giao xong hoặc báo thất lạc, trường hợp khác là xung đột.',
  '{1}Mỗi lần đổi trạng thái hợp lệ phải có {a}một sự kiện cùng loại đi kèm.',
  'Trong dữ liệu đã lưu, mình sẽ tìm cả giờ do bộ chấm đưa vào lẫn mã người thực hiện.'],
  'Each change needs a matching event',note(960,270,'on_truck',m.lam,66)+ten(885,335,460,420)+ten(1035,335,1460,420)+note(460,495,'delivered',m.luc,62)+note(1460,495,'lost',m.nau,62)+b(1,term(110,605,1160,275,'Event time',m.lam,['Now = Annotated[str, Depends(get_now)]'])+md('a',note(1550,685,'Stored event',m.nau,57))+note(1550,795,'kind, at, by',m.lam,48)), 5);

them('hong', 'Làm hỏng giữa chuyến', [
  'Mình muốn bạn thử làm hỏng ở đơn thứ hai sau khi đơn đầu đã được sửa tạm.',
  'Nếu mở ra đọc lại mà đơn đầu vẫn mang thay đổi mới, chương trình đã lưu dở chuyến.',
  '{1}Cách gom các thay đổi để chúng cùng có hiệu lực hoặc cùng bị bỏ gọi là {a}giao dịch.',
  'Cả chuyến thành công mới cần một lần xác nhận lưu, đường chỉ đọc thì chẳng cần lần nào.'],
  'Break the second edit and reread the first',truc(350,535,1220,[[0,'Edit first'],[.5,'Fail on second',m.do],[1,'Read first']],{c:49})+bt('pencil',350,350,135,m.lam)+bt('x',960,350,135,m.do)+bt('search',1570,350,135,m.luc)+b(1,md('a',note(960,820,'One transaction, no partial changes',m.luc,65))), 6);

them('thay', 'Bộ chấm mang gì tới', [
  'Vậy ai sẽ giúp bạn tạo ra đúng sự cố ở đơn thứ hai?',
  'Bộ chấm nạp ứng dụng rồi thay nguồn cấp phòng lưu trữ và nguồn giờ bằng thứ nó kiểm soát được.',
  '{1}Bạn nhớ lần theo cả đường tra người, vì đi thẳng tới danh sách ở ngoài là {a}bỏ qua phòng thử.',
  'Hàm lấy giờ trong mã mẫu trả một mốc cố định. Khi bộ chấm thay hàm, sự kiện phải ghi giờ do bộ chấm cấp.'],
  'The grader replaces the archive and the fixed clock',stage(substitute,'g',365,550,'Grader','clipboard-check',m.nau)+stage(substitute,'a',1470,350,'get_archive','database',m.lam)+stage(substitute,'t',1470,755,'get_now','clock',m.luc)+substitute.day('g','a')+substitute.day('g','t')+b(1,md('a',note(510,840,'Include person lookups',m.do))), 6);

them('dem', 'Đếm sau từng lần', [
  'Thử làm hỏng luôn bước xác nhận lưu, bạn cần thấy lỗi máy chủ và dữ liệu vẫn như cũ.',
  '{1}Kế đến, kiểm tra số bàn sau từng lượt, kể cả khi bị từ chối hoặc chương trình hỏng.',
  'Với các lượt chạy riêng rẽ, mình muốn thấy {a}mọi bàn đều trống sau mỗi lượt.',
  'Đếm một lần lúc cuối dễ bỏ qua câu hỏi chính là lượt nào đã quên trả.'],
  'Check both data and capacity after failure',note(960,305,'Commit fails',m.do,68)+note(960,465,'5xx    Data unchanged',m.nau,65)+b(1,muc(255,700,1410,'After an isolated call',1,'All desks free',{m:m.luc,c:54,mk:'a',h:115})), 6);

them('diem', 'Điểm máy chấm', [
  'Bộ chấm có mười ba nhóm câu hỏi, mỗi nhóm được năm điểm.',
  '{1}Nhân hai số đó với nhau, bạn được tối đa {a}sáu mươi lăm điểm từ phần tự động.',
  '{2}Người đọc còn xem cách tránh lặp phép kiểm, ba bài thử bạn tự viết và nửa trang phân tích.',
  'Đạt đủ điểm máy chấm mà cất bài đi thì hơi sớm, mình vẫn còn việc cho bạn đây.'],
  'The grader covers only part of the work',note(960,300,'13 groups × 5 points',m.lam,68)+phan(125,475,1670,165,[['Auto: 65',65,m.lam,1,'a'],['10',10,m.luc,2],['10',10,m.cam,2],['15',15,m.nau,2]])+b(2,note(960,825,'Review: reuse, tests and analysis',m.nau)), 7);

them('cty', 'Điều máy chưa hỏi', [
  'Khi duyệt ở Sao Mai, mình sẽ nhờ người phụ trách giao hàng cùng đọc một tình huống.',
  'Tài xế báo đã giao đúng lúc điều phối báo thất lạc cùng một đơn, ai sẽ được ghi nhận?',
  '{1}Hoặc máy chủ dừng {a}sau khi lưu nhưng trước khi trả lời, tài xế có bấm lại không?',
  'Nửa trang của bạn nên nói rõ điều gì cần hỏi thêm, vì điểm kiểm tra chưa quyết định hộ nhóm được.'],
  'What if the driver never sees the reply?',tt([['Driver','phone'],['Server','server'],['Archive','database',m.luc]],[[1,2,'Delivered?',0],[2,3,'Commit',1],[3,2,'Saved',1,{tra:true,mk:'a'}],[2,1,'Reply',1,{rot:true,m:m.do}]]), 7);

them('pv', 'Phỏng vấn', [
  '“Em đo thấy cuối bài còn đủ bàn, vậy đã chứng minh mỗi yêu cầu chỉ mượn một bàn chưa?”',
  '{1}Chưa ạ, vì một yêu cầu có thể mượn hai bàn rồi trả đủ cả hai.',
  'Em cần đếm cả {a}số lần mượn trong từng yêu cầu và số bàn trống sau đó.',
  '{2}Nếu em chỉ đáp không rò là đạt thì em bỏ sót nguy cơ nhiều người cùng chờ bàn thứ hai.'],
  '“Does a full return prove a single loan?”',pvH('search','Count loans per request and free desks after.','“No leaks means we passed.”',{c:50}), 7);

them('bt', 'Ba việc để nộp', [
  'Bạn bắt đầu với năm đường và chạy bộ chấm ngay trong dự án, chưa cần bật máy chủ riêng.',
  'Rồi viết ba bài thử có thay dependency, trong đó có một lần phòng lưu trữ hỏng.',
  'Bạn cố ý gây lỗi để mỗi bài thử báo trượt ít nhất một lần, rồi sửa chương trình và chạy lại.',
  'Cuối cùng, dành nửa trang ghi lại điều mà bộ chấm chưa trả lời được.'],
  'Make each test fail before trusting it',viec('Your lab submission',['Build 5 routes and run the grader','Prove 3 tests can fail, then pass','Write half a page on blind spots'],'coder/viet'), 8);

them('tom', 'Thuyền về bờ', [
  '{1}Mỗi chuyến cần giấy tờ thì mượn một túi, mỗi yêu cầu cần dữ liệu thì dùng chung một phiên trong lượt ấy.',
  '{2}Dù quay về sớm vẫn trả đồ, {3}còn kết quả của chuyến phải lưu trọn vẹn.',
  '{4}Mình thử bằng cách thay nguồn dữ liệu rồi gây lỗi.',
  'Sang chương mới, liệu mình có thể dùng cùng một khuôn cho dữ liệu gửi qua mạng và dữ liệu nằm trong bảng không?'],
  'One session for the whole round',tom4([['database','Share','At most one',m.lam,m.nenLam],['undo','Close','Even on failure',m.nau,m.nen],['save','Commit','All or nothing',m.luc,m.nenLuc],['search','Test','Inject faults',m.cam,m.nen]],'coder/mung','Next: SQLModel').replaceAll('font-size="38"','font-size="44"'), 8);
