import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 6.2 — Hai cột sổ giao ca. Số lấy từ: goc/fa-6-2.vi.txt, hai phép thử crash và try_reports.
export const meta={so:'6.2',web:'fa-6-2-khi-can-queue',slug:'06-02-khi-can-queue',ten:'Khi nào cần hàng đợi thật',en:'When you need a real queue',moc:'Giao ca',icon:'📒',chuong:CH[6],sau:'6.3 · Tác vụ chạy định kỳ',
 bar:[['book-open','Handover'],['power','Shutdown'],['database','Save both'],['lock','Claim work'],['rotate-ccw','Recovery'],['scale','Choose'],['shield','Permissions'],['flag','Reports']],
 hoi:['Có sổ rồi còn gửi trùng được không?','Có, nếu thư đi rồi mà chưa kịp ghi xong.','Khoá dòng chỉ ngăn hai người cùng giữ dòng ấy một lúc.'],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','khoa']]};
const nhan=(x,y,t,mau=m.xam,c=60)=>T(x,y,t,{m:mau,c,giua:true});
const soCa=(x,y,k)=>'<g data-hinh="1" transform="translate('+x+' '+y+') scale('+k+')">'+hop(-235,-160,470,320,{v:m.nau,n:m.nenCam,day:12})+[-90,0,90].map((dy,i)=>hop(-170,dy-8,235,16,{n:m.nau})+hop(112,dy-29,58,58,{v:m.lam,r:8})+(i? '':bt('check',141,dy,54,m.luc))).join('')+'</g>';

them('on', 'Lời dặn đi theo người', [
  'Bạn giao ca vừa đạp xe khỏi tiệm thì mình nhớ ra còn một hộp bánh chưa biết phải giao cho ai.',
  'Mình lật sổ, thấy ghi bánh đã gói, còn ô dặn giao hàng thì trống trơn.',
  'Tên khách đang đi xe đạp xa dần cùng người nhớ nó.',
  'Mình sẽ thử đổi người giữa chừng để xem nên ghi việc ở đâu và khi nào mới được đánh dấu xong.'],
  bia('Who takes\nover?','A queue that survives a restart',soCa(1450,360,.83)+nv('reviewer/doc',1450,955,430)));

them('nho', 'Rời quầy', [
  'Chạy theo hỏi thì chắc vẫn kịp, nhưng tiệm khó tuyển người theo tiêu chuẩn chạy nhanh hơn xe đạp.',
  '{1}Ở Sao Mai Express, danh sách gửi thư cũng đang đi theo chương trình nhận đơn vì chỉ nằm trong bộ nhớ.',
  '{2}Chương trình dừng đột ngột thì {a}việc còn dở biến mất.',
  'Mình thử đếm xem mất bao nhiêu nhé.'],
  'What leaves with the person on duty?', (()=>{const S=sodo();return soCa(380,465,1)+nhan(380,765,'No instructions',m.nau,53)+b(1,S.nut('p',1450,465,'In memory',{loai:'app',w:595,h:325,c:62})+mt(670,465,1100,465,'Only here',m.cam))+b(2,md('a',nhan(1450,765,'Stop → list lost',m.do,62)));})(), 1);

them('thu', 'Thử hai cách dừng', [
  'Trong lab, mình báo hai mươi đơn đã giao, nghỉ một phần mười giây sau mỗi lượt và đếm phản hồi thành công.',
  '{1}Lượt đầu mình báo cho máy dừng để máy còn làm nốt, lượt sau mình ngắt hẳn khi máy đang chạy.',
  '{2}Cả hai lần mình đều bật lại rồi mới {a}đếm thư.',
  'Đếm mỗi câu trả lời thì mình chỉ biết chuyện ở quầy.'],
  'Count replies first and letters later', term(110,230,1700,385,'crash.py',m.lam,['    for number in range(20):','        …','        fine += answer.is_success','        time.sleep(0.1)'],{c:51})+b(1,nhan(480,760,'Graceful / forced',m.nau)+mt(800,760,1060,760))+b(2,md('a',nhan(1430,760,'Count after restart',m.lam,54))), 2);

them('doan1', 'Đếm hộp thư', [
  'Khi cho máy làm nốt, mình đếm được đủ hai mươi thư, vậy lúc ngắt đột ngột thì sao?',
  'Hộp thư sẽ trống, vẫn đủ vì máy đã báo thành công, hay chỉ có một phần số thư?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Trong lần thử này, chỉ mười một lá kịp gửi trước khi máy dừng.',
  'Khởi động lại chỉ cho mình một chương trình mới, làm sao chương trình ấy nhớ được lời dặn chưa ghi?'],
  '20 successes in each run. Same inbox?', cau3(hoiH('power'),460,['Empty','All 20 letters','Some but not all'],2,'builder/nghi'), 2);

them('thieu', 'Chín ô trống', [
  'Mỗi chấm ở đây là một lần tài xế nhìn thấy báo thành công trên điện thoại.',
  '{1}Mình tô xanh từng chấm có thư tương ứng rồi lấy hai mươi trừ mười một, còn {a}chín chỗ trống.',
  '{2}Khi được phép dừng từ từ, máy chủ trong lab ngừng nhận thêm rồi hoàn tất cả danh sách.',
  'Mình không thể trông chờ lần nào cũng được báo trước như vậy.'],
  'Nine letters are missing after the forced stop', luoi(155,325,700,[],{n:20,cot:5})+b(1,luoi(155,325,700,[[11,m.luc]],{n:20,cot:5})+md('a',nhan(1340,450,'20 − 11 = 9 missing',m.do,72)))+b(2,nhan(1340,705,'Graceful stop · 20 sent',m.luc,57)), 2);

them('cap', 'Ghi cùng lượt', [
  'Trở lại cuốn sổ giao ca, mình muốn cứ thấy chữ đã gói là phải thấy luôn lời dặn giao hộp bánh ấy.',
  '{1}Ở ứng dụng, mình đổi trạng thái đơn rồi thêm việc gửi thư vào bảng việc trong cơ sở dữ liệu.',
  '{2}Hai thay đổi nằm trong {a}cùng một giao dịch, nghĩa là lưu được cả đôi hoặc chẳng lưu thay đổi nào.',
  'Lưu xong mình mới trả lời tài xế.'],
  'Save the delivery and the task together', term(115,230,1690,405,'main.py',m.lam,['def delivered(code: str, db: Db):','    …',{b:1,s:'    parcel.status = "delivered"'},{b:1,s:'    …'},{b:2,s:'    «v#a:db.commit()»'}])+b(1,phan(165,705,1590,120,[['Parcel · delivered',1,m.lam],['Job · send mail',1,m.cam]]))+b(2,nhan(960,900,'One transaction',m.luc,52)), 3);

them('bang', 'Sổ ở lại tiệm', [
  'Giờ mình đặt sổ ở chỗ cả hai ca đều mở ra xem được.',
  'Danh sách những việc còn chờ nằm ngoài chương trình nhận đơn như thế gọi là hàng đợi.',
  '{1}Trong ví dụ này, bảng việc nằm ở PostgreSQL.',
  '{2}Một chương trình riêng chuyên lấy việc ra làm gọi là {a}worker.', 'Dù quầy nhận đơn nghỉ, người làm vẫn tra được sổ miễn là cơ sở dữ liệu còn hoạt động.'],
  'A separate program reads the jobs table', (()=>{const S=sodo();return S.nut('a',320,530,'API',{loai:'app',w:400,h:260,c:66})+b(1,S.nut('d',960,530,'Jobs',{loai:'db',w:475,h:350,c:69})+S.day('a','d')+nhan(960,845,'PostgreSQL',m.luc))+b(2,S.nut('w',1595,530,'Worker',{loai:'worker',w:405,h:260,c:58,mk:'a'})+S.day('w','d'));})(), 3);

them('dong', 'Viết gì vào sổ', [
  'Người giao bánh cần biết hộp nào phải mang đi, chứ chép hết chuyện khách từng mua gì thì hết sổ trước khi hết ca.',
  '{1}Mỗi dòng việc cho biết loại việc và {a}dữ liệu cần dùng.',
  'Nếu cần địa chỉ mới nhất, mình ghi mã đơn để lúc làm tra lại, tránh giữ thêm bản sao thông tin riêng.',
  '{2}Riêng thư trong lab ghi sẵn lời báo vì muốn kể đúng sự kiện lúc giao.'],
  'Write just enough to do the job', term(100,255,970,520,'tables.py',m.lam,['class Job(Base):','    __tablename__ = "jobs"','    …',{b:1,s:'    kind: Mapped[str]'},{b:1,s:'    «v#a:data»: Mapped[dict]'}],{c:49})+b(1,bt('search',1440,350,135,m.lam)+nhan(1440,490,'Look up by code',m.lam,51))+b(2,bt('mail',1440,655,140,m.cam)+nhan(1440,820,'Fixed event text',m.nau,51)), 3);

them('khoa', 'Ngón tay giữ dòng', [
  'Bây giờ có hai người cùng mở sổ, người đầu đặt tay lên dòng chưa xong đầu tiên.',
  '{1}Trong cơ sở dữ liệu, giữ riêng một dòng khi đang làm như vậy gọi là khoá dòng.',
  '{2}Người tiếp theo được dặn {a}bỏ qua dòng đang khoá và lấy việc kế tiếp chưa ai giữ.',
  'Tên tiếng Anh trên hình chính là lời dặn ấy, nhờ vậy chẳng ai phải đứng đợi người kia nhấc tay.'],
  'A second worker skips the busy row', nhan(420,395,'Worker A',m.lam)+nhan(420,690,'Worker B',m.nau)+b(1,mt(610,395,920,395)+o2(950,295,710,200,'Row 1 · locked','',m.lam,{ic:'lock',c:57}))+b(2,mt(610,690,920,690)+o2(950,590,710,200,'Row 2 · claimed','',m.nau,{ic:'hand',c:56})+md('a',nhan(960,895,'SKIP LOCKED',m.luc,57))), 4);

them('xong', 'Dấu xác nhận', [
  'Khi đã giữ dòng, người làm gửi thư trước rồi mới ghi thời điểm hoàn tất.',
  '{1}Mình cần {a}lưu thay đổi này thì ca tiếp mới biết nên bỏ qua dòng nào.',
  '{2}Nếu chương trình dừng giữa chừng, kết nối đứt thì cơ sở dữ liệu nhả khoá.',
  'Lúc đó người khác có thể lấy lại dòng còn dở, giống như khi bàn tay vừa rời trang giấy.'],
  'Mark the row only after sending', term(110,245,1700,345,'worker.py',m.lam,['    …','    job.done = datetime.now(UTC)',{b:1,s:'    «v#a:db.commit()»'},'    return True'],{c:54})+b(1,nhan(500,770,'Commit → done',m.luc))+b(2,nhan(1360,770,'Disconnect → unlock',m.nau,56)), 4);

them('lai', 'Chỉ bật lại người làm', [
  'Để xem sổ có ở lại không, lần này mình ngắt cả chương trình nhận đơn lẫn chương trình gửi thư trong lab.',
  '{1}Vẫn hai mươi lần báo thành công nhưng mới có mười lá trong hộp.',
  '{2}Chỉ bật lại chương trình gửi thư, đợi bốn giây rồi đếm thì thấy {a}đủ hai mươi lá khác nhau.',
  'Chẳng có tài xế nào phải quay xe về bấm lại.'],
  'The queue outlives both processes', bieudo([['Both stopped',10,'10 letters',m.nau],['Worker +4 s',20,'20 distinct',m.luc,'a']],{c:50,w:870}), 5);

them('doan2', 'Thử ngắt đúng chỗ', [
  'Lần này mình đợi cho thư vào hộp rồi ngắt chương trình gửi thư ngay trước lúc lưu dấu hoàn tất.',
  'Khi người mới mở sổ, thư ấy sẽ được bỏ qua, có thể được gửi thêm lần nữa, hay bị lấy ra khỏi hộp?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Có thể gửi thêm đấy, vì ngón tay chỉ giữ chỗ trong lúc làm.',
  'Người mới nhìn vào ô trống thì đâu biết chuyện bên hộp thư.'],
  'What if the letter is already in the inbox?', cau3(hoiH('mail-check'),460,['Skip it','Possibly send again','Remove the first letter'],1,'translator/ngac'), 5);

them('khe', 'Khoảng hở', [
  'Mình tách hai mốc ra để bạn thấy rõ khoảng hở nhỏ xíu mà phiền này.',
  '{1}Sau mốc gửi, bên nhận đã có thư, nhưng phải qua mốc lưu thì bên sổ mới có dấu xong.',
  '{2}Dừng giữa hai mốc rồi làm tiếp có thể tạo {a}thư trùng.',
  'Nếu tiếp tục xử lý được, mỗi việc sẽ được thử ít nhất một lần, còn đúng một lần thì chưa chắc.'],
  'The inbox and the book disagree', truc(270,535,1370,[[0,'Sent',m.lam],[1,'Committed',m.luc]],{c:56})+b(1,bt('mail',270,360,170,m.lam)+bt('book-open',1640,360,170,m.luc))+b(2,tron('power',955,535,78,m.do)+md('a',nhan(960,805,'Restart here → possible duplicate',m.do,68))), 5);

them('chon', 'Khi nào sổ đáng công', [
  'Nếu thiếu một dòng thống kê cũng chẳng sao, mình vẫn thích danh sách nhỏ có sẵn vì đỡ phải trông thêm chương trình.',
  '{1}Còn việc đi kèm thay đổi đơn mà không được quên thì dùng bảng chung giúp mình {a}lưu cả hai cùng lúc.',
  '{2}Cái giá là phải có người trông chương trình lấy việc.',
  'Cuốn sổ tốt đến mấy cũng không tự đứng dậy đi giao bánh được.'],
  'How much does a missing job cost?', soCa(415,505,1.1)+nhan(415,815,'Optional? In memory',m.nau,49)+b(1,nhan(1310,365,'Save both together',m.lam,64)+md('a',phan(875,450,870,140,[['Parcel',1,m.lam],['Job',1,m.luc]])))+b(2,nhan(1310,795,'Run a worker too',m.nau)), 6);

them('tram', 'Hai nơi ghi', [
  'Khi phải chia nhiều loại việc cho nhiều máy theo độ ưu tiên, nhóm có thể cân nhắc công cụ như Celery.',
  '{1}Lúc ấy thường có thêm một nơi trung chuyển việc để các máy tới nhận.',
  '{2}Nếu mình lưu đơn rồi mới gửi việc sang nơi kia, chương trình có thể dừng {a}giữa hai lần ghi.',
  'Mình lại gặp đúng cái ô bỏ trống ở đầu phim, lần này vì lời dặn nằm ở sổ khác.'],
  'Two separate writes leave another gap', tt([['API','server',m.lam],['Database','database',m.luc],['Broker','inbox',m.nau]],[[1,2,'Save parcel',0,{}],[2,1,'Saved',1,{tra:1,m:m.luc}],['ghi',1,'Crash',2,{m:m.do,mk:'a'}],['ghi',3,'No job',2,{m:m.do}]],{c:55}), 6);

them('kexau', 'Ai được ghi sổ', [
  'Bạn thử nghĩ xem ai ghi được vào sổ giao ca thì có thể giao những việc gì cho nhân viên.',
  '{1}Một dòng giả có thể sai khiến chương trình, nên mình chỉ nhận dữ liệu JSON đơn giản và {a}loại việc cho phép.',
  '{2}Người làm kiểm lại từng trường, dùng tài khoản chỉ đủ quyền cần thiết.',
  'Nơi trung chuyển cũng phải nằm ngoài tầm truy cập trực tiếp từ mạng công cộng.'],
  'Treat a job as untrusted input', (()=>{const S=sodo();return S.nut('j',365,465,'Job data',{w:470,h:255,ic:'file-text',c:62})+b(1,S.nut('w',1510,465,'Worker',{loai:'worker',w:490,h:255,c:62})+S.day('j','w',{t:'Allowed types',c:48,mk:'a'}))+b(2,banner(710,160,'shield','Validate fields · Restrict access',m.luc,{c:62}));})(), 7);

them('cty', 'Chọn chỗ thử dừng', [
  'Ở Sao Mai Express, mình đề nghị nhóm vận hành thử dừng máy ở hai chỗ trước khi đổi cách gửi thư.',
  '{1}Người phụ trách đơn đối chiếu số đơn đã giao với số việc đã lưu để tìm {a}việc bị thiếu.',
  '{2}Rồi nhóm gửi thư đếm cả số thư lẫn số nội dung khác nhau để phát hiện gửi trùng.',
  'Nhìn mỗi con số tổng, có khi một lá gửi hai lần lại che mất một lá chưa gửi.'],
  'What should the team test before switching?', truc(300,500,1330,[[0,'Save parcel'],[.5,'Send mail'],[1,'Mark done']],{c:52})+b(1,bt('power',630,350,140,m.do)+md('a',nhan(545,800,'Check missing jobs',m.nau,56)))+b(2,bt('power',1300,350,140,m.do)+nhan(1370,800,'Check duplicates',m.lam,56)), 7);

them('pv', 'Phỏng vấn', [
  '“Em có sẵn cách gửi sau khi trả lời rồi, thêm bảng làm gì?”',
  '{1}“Dạ, nếu tiệm cần từng thư, em lưu việc cùng thay đổi của đơn để {a}người sau còn làm tiếp khi máy dừng.”',
  '“Thế có khoá dòng là đủ tránh trùng chưa?”',
  '“Em vẫn phải tính trường hợp thư đi trước lúc lưu dấu xong.”',
  '{2}Nếu em hứa mỗi thư chỉ đến một lần thì chỉ cần ngắt đúng chỗ là lời hứa hỏng ngay.'],
  '“Why keep jobs in the database?”', pvH('book-open','Resume from saved jobs','“Locks guarantee one email”',{c:54}), 7);

them('bt', 'Báo cáo cần chờ', [
  'Tới bạn làm sổ nhận yêu cầu báo cáo cho từng bưu cục nhé.',
  'Khi nhận yêu cầu, bạn trả ngay mã việc và địa chỉ tra cứu tiến độ.',
  'Tiếp đó, bạn đếm đơn theo trạng thái rồi cất kết quả ngay trong dòng việc.',
  'Thử hỏi lần lượt cùng một kho hai lần khi còn chờ, rồi so mã với lần hỏi sau khi xong.',
  'Nếu hai yêu cầu đến cùng lúc, cả hai có thể cùng thấy chưa có việc và tạo hai báo cáo, nên hãy lấy khoá của kho rồi mới nhìn.'],
  'Let the caller come back for a report', viec('A report for one depot',['Return 202 and a status URL','Store counts on the job','Compare job IDs before and after'],'coder/viet'), 8);

them('tom', 'Sổ vẫn mở', [
  '{1}Lời dặn không được mất thì ghi vào sổ để lại tiệm.',
  '{2}Mình lưu việc cùng thay đổi của đơn, rồi {3}người đến sau bỏ qua dòng đang có người giữ.',
  '{4}Thư đi trước dấu xong nên vẫn phải tính chuyện gửi trùng.',
  'Còn việc kiểm lò phải ghi vào sổ đúng hẹn ngay cả khi quầy vắng khách. Ai sẽ nhắc tiệm đây?'],
  'Leave the next shift a usable record', tom4([['book-open','Persist','Keep the job',m.cam,m.nenCam],['database','Together','One commit',m.lam,m.nenLam],['lock','Skip busy','Take next row',m.luc,m.nenLuc],['copy','Duplicates','Mind the gap',m.do,m.nenDo]],'coder/mung','Next: timers').replaceAll('font-size="38"','font-size="44"'), 8);
