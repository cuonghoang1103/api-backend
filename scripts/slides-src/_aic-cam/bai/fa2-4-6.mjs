import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.6 — Tờ kiểm cuối ngày dời luống. Số lấy từ: goc/fa-4-6.vi.txt, hợp đồng và thang điểm lab.
export const meta={so:'4.6',slug:'04-06-lab',web:'fa-4-6-lab',ten:'Lab 4: Tra Đơn trên PostgreSQL',en:'Lab 4: the parcels on PostgreSQL',icon:'📋',moc:'Dời luống',sau:'5.1 · Đăng nhập với OAuth2PasswordBearer',chuong:CH[4],
  bar:[['clipboard-check','Moving day'],['database','Tables'],['list','Reads'],['package','New parcel'],['truck','Pickup'],['check','Delivery'],['calculator','Scoring'],['flag','Your tests']],
  lienKet:[['Testing','cuongthai.com/courses/testing','bt']],
  hoi:['Danh sách đúng rồi, còn kiểm gì nữa?', 'Đếm số lần hỏi kho khi đổi độ dài trang.', 'Rồi thử đi thẳng vào bảng và cho nhiều người cùng ghi.']};

const ghi=(x,y,t,mau=m.xam,c=56)=>T(x,y,t,{c,m:mau,giua:true});
const luong=(x,y,mau)=>hop(x,y,575,136,{n:m.nen,v:mau,r:45})+[92,222,352,482].map(dx=>bt('leaf',x+dx,y+68,84,mau)).join('');
them('on','Chưa được đánh dấu xong',[
  'Tờ kiểm vừa đủ dấu tích thì mình nhờ người dời luống tìm lại một cây khách đã đặt.',
  'Người dời luống cứ lật đi lật lại ảnh chụp ở vườn cũ.',
  'Ảnh thì đủ cả, riêng cây cần tìm lại chưa biết nằm đâu.',
  'Trong lab này, mình cùng kiểm xem Tra Đơn có dùng PostgreSQL và giữ đúng lời hứa với khách không nhé.'],
  bia('Moving day','Lab 4 · Parcels on PostgreSQL',bt('clipboard-check',1450,335,214,m.luc)+nv('researcher/doc',1450,947,455)));

them('kiem','Đi dọc luống mới',[
  'Ở vườn mới, mình chia tờ kiểm theo việc có thể tự tay thử, bắt đầu từ chỗ đặt từng luống.',
  '{1}Kế đến thử tìm cây theo mã, rồi {2}theo một chuyến xe từ lúc nhận đến lúc giao.',
  'Bên Tra Đơn cũng vậy, bạn thay chỗ lưu giả bằng {a}cơ sở dữ liệu thật.',
  'Mỗi dấu tích cần một bằng chứng, nên mình sẽ dùng câu hỏi của bộ chấm để chỉ đường cho bạn.'],
  'Check the new site from storage to delivery',
  luong(135,255,m.luc)+luong(135,480,m.luc)+luong(135,705,m.luc)+bt('database',930,320,104,m.luc)+md('a',ghi(1300,320,'Real tables',m.luc,65))+b(1,bt('search',930,547,104,m.lam)+ghi(1350,547,'Find by code',m.lam,60))+b(2,bt('truck',930,774,104,m.nau)+ghi(1350,775,'Follow a delivery',m.nau,55)), 1);

them('thu','Dành riêng vườn thử',[
  'Trước khi thử, bạn dành riêng một khu cho việc dời đi dời lại, vì bộ chấm sẽ xoá dữ liệu nhiều lần.',
  'Mình làm trong thư mục mới của lab, dùng đúng địa chỉ kết nối mà dự án cấp cho thư mục đó.',
  '{1}Bộ chấm tự nạp lại dữ liệu mẫu vào PostgreSQL.','Bạn {a}không cần tự bật máy chủ web.',
  'Mình thích thử được nhiều lần, miễn sao luống vừa dọn hôm qua đừng là luống đem ra thử.'],
  'The grader repeatedly resets the lab database',
  (()=>{const s=sodo();return s.nut('g',365,470,'Grader',{loai:'app',w:460,h:260,c:58})+s.nut('d',1510,470,'Lab only',{loai:'db',w:515,h:315,c:58})+s.day('g','d',{t:'Reset',o1:-62,o2:-62,m:m.do,c:52})+b(1,s.day('g','d',{t:'Reload data',o1:70,o2:70,m:m.luc,c:47})+banner(734,170,'server','No separate web server needed',m.lam,{mk:'a'}));})(), 1);

them('nen','Ai dựng luống',[
  'Trên tờ kiểm, mình tách việc dựng luống khỏi việc mở cổng đón khách.',
  'Bạn chuẩn bị phần khai báo bảng cho Alembic đọc, rồi {1}khởi tạo nơi giữ các bước đổi bảng.',
  'Lệnh này chỉ chuẩn bị chỗ viết, bạn còn phải viết và thử các bước ấy theo cả hai chiều.',
  '{2}Ứng dụng phải mở được khi kho còn trống và {a}không tự tạo bảng nào.'],
  'Migrations build the tables. Startup leaves them alone.',
  term(115,230,1180,300,'Setup',m.lam,[{b:1,s:'$ uv run alembic init migrations'},{b:1,s:'…'}]).replaceAll('font-size="40"','font-size="44"')+bt('folder',1550,380,192,m.nau)+b(2,ghi(960,650,'Empty database at startup')+md('a',ghi(960,823,'0 tables created by the app',m.luc,72))), 2);

them('ba','Lần theo một dòng',[
  'Để kiểm luống đã dựng, mình chọn một đơn rồi lần xem ai gửi, ai chở và ai ghi từng lần thay đổi.',
  'Bạn cần bảng người và bảng đơn, {1}rồi thêm bảng sự kiện để giữ lịch sử.',
  'Mỗi sự kiện phải chỉ về {a}đúng đơn và một người có thật trong bảng người.',
  '{2}Khi thử, bạn đổi một mã tham chiếu sang mã chưa có xem bảng có chặn không nhé.'],
  'An event needs both a parcel and a person',
  (()=>{const s=sodo();return s.nut('p',410,365,'People',{loai:'db',w:470,h:238,c:60})+s.nut('d',1490,365,'Parcels',{loai:'db',w:470,h:238,c:60})+s.day('d','p',{t:'Sender / driver',c:48})+b(1,s.nut('e',960,798,'Events',{loai:'db',w:450,h:232,c:56})+s.day('e','d',{tu:'phai',den:'duoi',t:'Parcel',mk:'a',c:46})+s.day('e','p',{tu:'trai',den:'duoi',t:'Author',c:46}))+b(2,ghi(960,562,'Reject missing links',m.do,46));})(), 2);

them('doan1','Đi thẳng vào luống',[
  'Bạn đã chặn đơn có cân nặng bằng không ở cổng rồi, giờ bộ chấm bỏ qua cổng và ghi thẳng vào bảng.',
  'Bảng nên nhận vì ứng dụng không kiểm tra, tự sửa cân nặng, hay từ chối?',
  'Dừng video và đoán nhé.|2.6','{1}Phải từ chối vì đề yêu cầu chính bảng chặn cân nặng từ không trở xuống.','Luật ở cổng đâu có chạy trong lần thử này.',
  'Bạn thử thêm phí âm, mã đơn trùng và trạng thái ngoài danh sách để kiểm nốt những luật ở bảng.'],
  'A direct insert has zero weight. What should happen?',cau3(hoiH('scale'),465,['Accept the direct write','Adjust the weight','Reject the row'],2,'builder/nghi'), 2);

them('cong','Cổng mở có nghĩa gì',[
  'Qua được ba nhóm kiểm đầu, mình mới thử mở cổng, lúc này khách chỉ hỏi chương trình có đang chạy không.',
  'Với đường kiểm tra này, ứng dụng {a}không được gửi truy vấn nào đến cơ sở dữ liệu.',
  '{1}Bởi vậy thấy câu trả lời tốt ở đây chưa chứng minh mình tìm được đơn trong kho mới.',
  'Cứ như bạn đứng ngoài nghe tiếng mở cổng rồi đánh dấu đã tìm thấy cây vậy.'],
  'The health route must make zero database queries',
  term(110,234,1060,430,'Health',m.lam,['@app.get("/v1/health")','def health() -> dict[str, bool]:','    «x:return {"ok": True}»']).replaceAll('font-size="40"','font-size="44"')+md('a',ghi(1480,420,'0 queries',m.luc,68))+b(1,banner(743,175,'search','Test parcel lookup separately',m.nau)), 3);

them('trang','Bắt đầu sau mã cuối',[
  'Muốn tìm cây thì mình đi dọc luống theo mã, hết một trang mình khoanh mã cuối vừa xem.',
  '{1}Trang kế bắt đầu {a}sau mã đã khoanh, nên đừng đưa chính mã đó trở lại đầu trang.',
  'Danh sách đơn cho lọc theo kho và trạng thái, bình thường lấy hai mươi dòng, nhiều nhất một trăm.',
  '{2}Bạn thử thêm đơn có mã xếp trước mã vừa khoanh xem lượt đi này có bỏ sót đơn mới không.'],
  'The next page starts strictly after the last code',
  truc(145,572,1610,[[.2,'Earlier'],[.5,'SM-2020',m.nau],[.81,'Later',m.luc]],{c:51})+bt('bookmark',950,425,166,m.nau)+b(1,md('a',ghi(1450,270,'Next page',m.luc,60))+ten(1060,420,1720,420,{m:m.luc}))+b(2,bt('plus',467,423,118,m.do)+ghi(960,840,'What if a new code sorts before the bookmark?',m.do,54)), 3);

them('the','Hai sự kiện trùng giờ',[
  'Trên danh sách, khách cần mã, người nhận, trạng thái, tên cửa hàng và loại sự kiện mới nhất.',
  '{1}Mở thẻ đơn thì khách lại muốn xem cả lịch sử theo giờ, mỗi lần có thời điểm và loại sự kiện.',
  '{2}Nếu hai lần trùng giờ, bạn cần biết {a}lần nào ghi trước để xếp trước.',
  'Tìm thử trong đề xem con số tự tăng ở bảng sự kiện có giúp phân biệt được không.'],
  'Equal timestamps need a second ordering rule',
  term(110,222,770,590,'List row',m.lam,['class Line(BaseModel):','    code: str','    receiver: str','    status: str','    shop: str','    «v:last: str»']).replaceAll('font-size="40"','font-size="44"')+b(1,ghi(1360,302,'Card history',m.lam,63)+bt('clock',1170,480,138,m.nau)+bt('clock',1560,480,138,m.nau)+ghi(1365,642,'Same timestamp'))+b(2,md('a',ghi(1365,802,'Earlier entry first',m.luc,49))), 3);

them('dem','Đếm lượt quay lại',[
  'Nếu cứ gặp một cây lại quay về hỏi riêng tên người gửi thì hết luống chắc mình cũng hết giờ làm.',
  '{1}Bộ chấm đếm số lần hỏi cơ sở dữ liệu, mỗi lần lấy danh sách được {a}tối đa ba câu, dù trang dài hay ngắn.',
  '{2}Lấy thẻ đơn cũng vậy, còn {3}phần thống kê kho được tối đa hai câu và phải để PostgreSQL đếm.',
  'Bạn thử thay độ dài trang rồi so số câu nhé.'],
  'Count queries as the page grows',
  ghi(960,282,'Query limits per request')+cdung([['List',3,m.lam,'a'],['Card',3,TIM],['Depot totals',2,m.luc]],{tu:1,y:846,h:400,w:1550,x:175,c:54,cn:52}), 3);

them('doan2','Kho không có tên',[
  'Bạn thử cùng một mã kho không tồn tại khi lọc danh sách và khi hỏi thống kê.',
  'Cả hai cùng báo lỗi, cả hai cùng trả rỗng, hay chỉ danh sách báo lỗi?',
  'Dừng video và đoán nhé.|2.6','{1}Chỉ danh sách từ chối vì bộ lọc chỉ nhận những mã kho đã định.',
  'Thống kê vẫn trả đủ năm trạng thái với số đếm bằng không.','Tổng cước của các đơn đã giao cũng bằng không.'],
  'An unknown depot goes to two routes. Who rejects it?',cau3(hoiH('warehouse'),465,['Both reject it','Both return empty results','Only the list rejects it'],2,'translator/ngac'), 3);

them('moi','Theo một đơn mới',[
  'Giờ bạn nhận một đơn mới ở vườn, mình lấy ngay đơn ấy làm mốc để so các lần kiểm tiếp theo.',
  'Bạn thử một đơn đúng ba mươi kilôgam rồi một đơn nặng hơn một chút, mỗi đơn dùng một mã mới.',
  '{1}Đơn hợp lệ phải có trạng thái chờ và {a}một sự kiện tạo đơn do người gửi ghi.',
  '{2}Gửi lại mã đã nhận thì phải báo xung đột, không thêm đơn thứ hai.'],
  'A new parcel starts waiting with one creation event',
  tt([['Sender','store',m.nau],['Service','server',m.lam],['Database','database',m.luc]],[[1,2,'30 kg',0],[2,3,'waiting + created',1,{mk:'a'}],[2,1,'201 + card',1,{tra:true}],[1,2,'Repeat code',2],[2,1,'409 Conflict',2,{tra:true,m:m.do}]]), 4);

them('kexau','Khách tự bớt cước',[
  'Thử đổi vai nhé, một khách cố tình ghi thêm cước bằng không vào yêu cầu tạo đơn, ngoài những ô được hỏi.',
  '{1}Đề chỉ cho gửi đúng các ô đã định, nên ứng dụng phải {a}từ chối cả yêu cầu có ô thừa.',
  '{2}Với đơn hợp lệ, bên mình mới tính cước từ mười lăm nghìn đồng cộng ba nghìn cho mỗi kilôgam tròn.',
  'Bảng cấm phí âm vẫn cho qua số không, bạn thấy vì sao cần kiểm cả hai nơi rồi đấy.'],
  'A customer cannot supply the delivery fee',
  ghi(960,290,'New parcel request')+phan(140,386,1640,174,[['Required fields',3,m.lam],['fee = 0',1,m.do]])+b(1,md('a',ghi(960,679,'Extra field → 422',m.do,66)))+b(2,ghi(960,855,'Server fee: 15,000 + 3,000 per whole kg',m.luc,56)), 4);

them('xe','Xe chỉ có sáu chỗ',[
  'Đến lúc chuyển cây lên xe, hai người cùng đến bên xe, mỗi người mang theo một chậu.',
  'Ví dụ xe đã có năm chậu, mỗi người đếm riêng đều thấy {a}còn một chỗ.',
  '{1}Nếu chỉ giữ từng chậu thì hai người chẳng phải chờ nhau và xe có thể nhận đến bảy.',
  '{2}Với giới hạn sáu đơn đang trên xe, bạn tìm xem mọi lượt lấy hàng của cùng tài xế có chung dòng nào.'],
  'Different parcels can compete for the same last place',
  ghi(960,288,'Example: 5 on board',m.lam,62)+lo(205,374,1510,194,6,5,m.lam)+md('a',ghi(960,665,'6 − 5 = 1 free',m.luc,62))+b(1,ghi(960,788,'5 + 2 = 7',m.do,60))+b(2,ghi(960,908,'Which row do both pickups share?',m.nau,48)), 5);

them('giu','Ai cần chờ ai',[
  'Khi tìm được dòng chung, bạn thử vẽ thêm người chỉ muốn ghi một sự kiện của tài xế ấy.',
  'Để chắc người ghi có thật, cơ sở dữ liệu cần kiểm tra dòng của tài xế qua liên kết gọi là khoá ngoài.',
  '{1}Khoá quá chặt trên dòng tài xế có thể bắt {a}cả việc ghi sự kiện chờ theo.',
  '{2}Mình muốn hai lượt lấy hàng phải đợi nhau mà vẫn cho phép kiểm tra liên kết ấy.'],
  'A pickup lock should still allow reference checks',
  (()=>{const s=sodo();return s.nut('d',1490,510,'Driver',{loai:'db',w:515,h:302,c:60})+s.nut('p',360,345,'Pickup',{ic:'truck',w:430,h:230,c:55})+s.day('p','d',{t:'Other pickup waits',o2:-65,c:46})+b(1,s.nut('e',360,711,'Event',{ic:'pencil',w:430,h:225,m:TIM,c:55,mk:'a'})+s.day('e','d',{t:'Check driver ID',c:47,o2:70,m:m.luc}))+b(2,ghi(1350,845,'Allow this check',m.luc,54));})(), 5);

them('chuyen','Thiếu một mã trong chuyến',[
  'Dòng cuối của tờ kiểm chuyến xe là xác nhận giao cả lượt, từ một đến hai mươi mã đơn.',
  'Bạn thử cho một mã không tồn tại vào giữa các đơn đang trên xe.',
  '{1}Phải báo không tìm thấy, còn nếu đơn có thật nhưng chưa ở trên xe thì báo xung đột.',
  '{2}Cả hai lần mình đều mở lại đơn đầu xem {a}trạng thái và lịch sử có còn nguyên không.'],
  'One bad code must leave the entire round unchanged',
  ghi(960,275,'Delivery round')+phan(135,372,1650,155,[['On truck',1,m.lam],['Missing',1,m.do],['On truck',1,m.lam]])+b(1,ghi(960,645,'Missing → 404     •     Wrong state → 409',m.nau,56))+b(2,banner(760,155,'undo-2','0 status changes and 0 new events',m.luc,{mk:'a'})), 6);

them('dong','Cho các lượt gặp nhau',[
  'Khi cả chuyến hợp lệ, mỗi đơn phải chuyển sang đã giao và có sự kiện do tài xế của đơn ấy ghi.',
  'Thế còn hai chuyến có mã chung xếp ngược nhau thì sao?',
  '{1}Nhớ chuyện hai người giữ chậu chờ nhau, mình thử đối chiếu {a}thứ tự giữ các dòng ở cả hai lượt.',
  '{2}Bộ chấm làm chậm từng lần sửa để tăng cơ hội gặp nhau, rồi kiểm xem còn giao dịch nào bỏ ngỏ không.'],
  'Crossed deliveries test more than the response',
  ghi(340,342,'Round A',m.lam)+ghi(340,566,'Round B',TIM)+b(1,md('a',ghi(855,342,'Code A',m.lam,62))+ten(1030,342,1320,342)+ghi(1500,342,'Code B',TIM,62)+ghi(855,566,'Code B',TIM,62)+ten(1030,566,1320,566)+ghi(1500,566,'Code A',m.lam,62))+b(2,banner(750,166,'search','Check for open transactions',m.nau)), 6);

them('diem','Chấm tờ kiểm',[
  'Mình cộng điểm trên tờ kiểm cuối ngày nhé, bộ chấm có mười ba nhóm, mỗi nhóm năm điểm.',
  '{1}Mười nhóm đầu là năm mươi, ba nhóm còn lại thêm mười lăm, vừa đủ {a}sáu mươi lăm điểm máy chấm.',
  '{2}Phần người đọc còn mười điểm cho cách đổi bảng, mười cho bài thử và mười lăm cho nửa trang nhận xét.',
  'Vậy là máy báo đủ rồi mà mình vẫn còn bài để nộp.'],
  'A perfect automated score is only part of the lab',
  term(110,240,890,325,'Target',m.lam,['$ uv run check_lab4.py','…',{b:1,s:'«x#a:65 of 65 points»'}]).replaceAll('font-size="40"','font-size="44"')+ghi(1420,316,'13 groups × 5',m.lam,58)+b(1,ghi(1420,480,'50 + 15 = 65',m.luc,62))+b(2,phan(135,674,1650,159,[['Grader 65',65,m.luc],['10',10,m.nau],['10',10,m.lam],['15',15,TIM]])+ghi(960,920,'Review: migration, tests, written analysis',m.xam,46)), 7);

them('cty','Bàn giao vườn mới',[
  'Nếu bạn là người nhận bàn giao ở công ty, có lẽ bạn cũng muốn đi xem vài luống trước khi ký.',
  '{1}Trong lab, người duyệt sẽ hỏi bạn định đổi bảng thế nào nếu đã có {a}năm triệu đơn.',
  '{2}Nhóm làm bộ chấm đã thử hai cách viết khác nhau đều đạt đủ điểm tự động.',
  'Vì vậy bạn có thể chọn cách viết mình hiểu và giải thích cho người duyệt biết máy còn bỏ sót gì.'],
  'Review the migration against an existing workload',
  ghi(960,283,'Reviewer’s question')+b(1,md('a',ghi(960,427,'What if 5 million parcels already exist?',m.nau,65)))+b(2,bieudo([['SQLAlchemy',65,'65 / 65',m.lam],['SQLModel',65,'65 / 65',m.luc]],{y:528,cao:398,tu:0,c:51,w:915})), 7);

them('pv','Phỏng vấn sau buổi dời luống',[
  '“Danh sách của em hỏi kho đúng ba lần, vậy khi có một triệu đơn em còn lo gì?”',
  '{1}“Em muốn xem {a}mỗi lần lấy về bao nhiêu dữ liệu, nhất là khi danh sách chỉ cần loại sự kiện cuối.',
  'Em cũng muốn thử lật trang trong lúc có đơn mới để biết khách có thể bỏ sót đơn nào.”',
  '{2}Nếu em chỉ đưa bảng điểm thì người hỏi vẫn chưa biết em đã kiểm hai chuyện ấy chưa.'],
  '“Three queries. What could still cost us?”',pvH('search','Check data volume and page gaps','“I got full marks”'), 8);

them('bt','Ba việc trước khi đóng cổng',[
  'Trước khi đóng cổng, bạn chạy bộ chấm ở khu thử đến khi đủ điểm.','Rồi bạn viết ba phép thử riêng, có một phép cho nhiều người gọi cùng lúc.',
  'Bạn thử cố ý bỏ một chỗ khoá xem phép thử nào phát hiện được.',
  'Mình chỉ tin một phép thử khi đã thấy nó bắt đúng lỗi, rồi chạy qua sau khi sửa.',
  'Cuối cùng viết nửa trang về những gì tờ kiểm chưa cho bạn biết.'],
  'Make each of your own tests fail before it passes',viec('Before handoff',['Run the grader in the lab','Write 3 tests including a race','Explain blind spots in half a page'],'coder/viet'), 8);

them('tom','Một câu còn thiếu ở cổng',[
  '{1}Tờ kiểm dời luống của mình bắt đầu từ luật ngay tại bảng, rồi {2}đếm số lượt hỏi khi tra đơn.',
  '{3}Lúc lấy hàng phải giữ được giới hạn trên xe, {4}lúc giao thì cả chuyến cùng xong hoặc cùng huỷ.',
  'Mình đã tìm lại được cây khách đặt, nhưng còn một câu chưa hề hỏi ở cổng.',
  'Người đang tới nhận là ai, và mình sẽ cho họ đăng nhập bằng cách nào?'],
  'The last check before opening the gate',tom4([['database','Tables','Enforce rules',m.luc,m.nenLuc],['list','Reads','Count queries',m.lam,m.nenLam],['truck','Pickup','At most six',m.nau,m.nenCam],['check','Delivery','All or nothing',TIM,m.nenLam]],'coder/mung','Next: login').replaceAll('font-size="38"','font-size="44"'), 8);
