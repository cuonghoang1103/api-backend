import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 6.3 — Chuông hẹn lò và dấu theo ngày. Số lấy từ: goc/fa-6-3.vi.txt, count, thrice, zone và try_catch.
export const meta={so:'6.3',slug:'06-03-scheduled-job',web:'fa-6-3-scheduled-job',ten:'Tác vụ chạy định kỳ',en:'Scheduled and periodic jobs',icon:'⏲️',moc:'Lịch chạy',sau:'6.4 · Xử lý lỗi trong tác vụ nền',chuong:CH[6],
 bar:[['bell','Oven timer'],['server','Processes'],['power','Missed run'],['calendar','Daily mark'],['globe','Local date'],['history','Catch up'],['shield','Access'],['flag','Practice']],
 hoi:['Một chuông mà reo hai lần thì sao?','Cùng việc và ngày chỉ được ghi một dấu.','Dấu và các việc phải được lưu cùng nhau.'],lienKet:[['Background Jobs','cuongthai.com/courses/background-jobs','cty']]};
const ghi=(x,y,s,mau=m.xam,c=58)=>T(x,y,s,{m:mau,c,giua:true});
const loNuong=(x,y,k)=>'<g data-hinh="1" transform="translate('+x+' '+y+') scale('+k+')">'+hop(-195,-160,390,320,{v:m.nau,n:m.nenCam,day:10})+hop(-162,-50,324,176,{n:m.toi})+bt('croissant',0,35,135,m.vang)+[-115,0,115].map(a=>tron('timer',a,-105,36,m.nau)).join('')+'</g>';

them('on', 'Ba đôi găng', [
  'Chuông lò vừa reo, ba người trong tiệm đã đeo găng, cùng chìa tay ra đón đúng một khay bánh.',
  'Mình hỏi ai đặt chuông thì cả ba cùng giơ tay, mỗi người còn cầm theo một chiếc đồng hồ.',
  'Tính ra tiệm rất chu đáo, riêng cái khay thì hơi khó xử.',
  'Mình sẽ tìm cách hẹn việc cho cả nhóm, tránh làm trùng và biết lúc nào cần làm bù.'],
  bia('One tray,\nthree timers','Scheduling a daily job',loNuong(1450,365,.85)+nv('builder/ngac',1450,950,420)));

them('hen', 'Một việc không cần khách', [
  'Kể cả khi chẳng có ai mua bánh, đến hẹn vẫn phải có người tới xem lò.',
  'Ở Sao Mai Express, {1}tiệm cần biết số đơn trễ lúc bảy giờ sáng, đâu thể chờ tài xế bấm nút.',
  '{2}Mình cần một cách tự gọi hàm theo lịch.',
  'Công cụ hẹn giờ cho chương trình Python trong lab tên là {a}APScheduler.'],
  'The calendar starts the work', loNuong(410,505,1.3)+b(1,bt('bell-ring',960,465,190,m.cam)+ghi(960,670,'07:00',m.nau,72)+bt('mail',1480,490,235,m.lam)+ghi(1480,690,'Late parcels',m.lam))+b(2,md('a',ghi(960,870,'APScheduler',m.luc,65))), 1);

them('dongho', 'Bật cùng ứng dụng', [
  'Mình gắn đồng hồ vào đoạn chuẩn bị khi ứng dụng bắt đầu chạy, hẹn xong thì {a}bật đồng hồ.',
  '{1}Trong lúc ứng dụng phục vụ khách, cứ hai giây chuông lại reo để mình khỏi ngồi đợi đến sáng.',
  'Thay vì gửi thư thật, mỗi lần reo chỉ ghi một dòng kèm số nhận diện chương trình.',
  '{2}Khi ứng dụng nghỉ, đồng hồ cũng tắt theo.'],
  'Each app starts its own timer', term(110,225,1190,640,'clock.py',m.lam,['@asynccontextmanager','async def lifespan(app: FastAPI):','    clock = BackgroundScheduler()','    …','    «v#a:clock.start()»',{b:1,s:'    yield'},{b:2,s:'    clock.shutdown()'}],{c:49})+b(1,dongho(1570,470,157,1,'2 s',m.cam,{p:'One line'}))+b(2,ghi(1570,845,'App stops',m.do,52)), 1);

them('doan1', 'Cùng xem giờ', [
  'Trong lab, với một tiến trình phục vụ khách, mình đếm được nhiều nhất một dòng trong cùng một giây.',
  'Bật ba tiến trình thì chỉ một bên ghi, có lúc ba dòng cùng giây hay các bên thay phiên nhau?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Trong lab có ba dòng cùng mốc, vì mỗi tiến trình tự bật đồng hồ riêng.',
  'Chẳng chiếc nào biết hai chiếc kia cũng nhận lời nhắc hộ.'],
  'How many lines share the same second?', cau3(hoiH('timer'),460,['Only one writer','Three in one second','Take turns'],1,'buddy/nghi'), 2);

them('nhan', 'Đếm từng chiếc', [
  'Bạn đếm cùng mình từ máy bên trái nhé, mỗi tiến trình là một chiếc chuông.',
  '{1}Một máy có ba tiến trình, thêm máy thứ hai cũng chạy như vậy là hai nhân ba, thành {a}sáu chiếc.',
  '{2}Nếu thay mỗi dòng ghi thử bằng một thư thì cùng một tiệm có thể nhận sáu thư cho một lần hẹn.',
  'Đọc đến thư thứ sáu chắc người ta thuộc cả dòng chào.'],
  'Two servers can ring six times at once', [0,1].map(i=>b(i,vung(135+i*865,295,785,385,'Server '+(i+1),m.lam,{c:46})+[0,1,2].map(j=>bt('bell-ring',290+i*865+j*240,495,155,m.cam)).join(''))).join('')+b(1,md('a',ghi(515,830,'2 × 3 = 6 timers',m.nau,66)))+b(2,ghi(1400,830,'6 possible emails',m.do,59)), 2);

them('lo', 'Lỡ mất lượt', [
  'Giờ mình chuyển từ lịch thử mỗi hai giây sang lịch nhắc mỗi ngày một lần.',
  '{1}Trong ví dụ này mình dừng ứng dụng trước giờ hẹn hai giây, rồi mở lại khi đã quá giờ hẹn năm giây.',
  '{2}Đồng hồ mới chỉ biết nhìn tới lần hẹn tiếp theo vào {a}ngày mai.',
  'Không có tiếng chuông nào báo rằng mình vừa quên reo cả.'],
  'A restart can skip the entire day', truc(285,585,1320,[[0,'06:59:58'],[2/7,'07:00',m.do],[1,'07:00:05']],{c:50})+b(1,phan(285,325,1320,145,[['Down · 2 s',2,m.nau],['Still down · 5 s',5,m.do]]))+b(2,md('a',ghi(960,835,'Next ring tomorrow',m.nau,68))), 3);

them('tach', 'Tách hai câu hỏi', [
  'Mình đặt một chuông chung bên ngoài ứng dụng để việc thêm người bán hàng không làm tăng số chuông.',
  '{1}Trên máy Linux, công cụ gọi lệnh theo giờ có tên là cron.',
  '{2}Chuông báo lúc bắt đầu, còn muốn biết {a}việc hôm nay đã làm chưa thì cả nhóm phải xem cùng một chỗ.',
  'Mình chọn một bảng trong cơ sở dữ liệu.'],
  'One clock calls and one table remembers', (()=>{const S=sodo();return S.nut('c',395,475,'cron',{loai:'cron',w:480,h:310,c:70})+b(1,ghi(395,785,'When?',m.nau,69))+b(2,S.nut('d',1510,475,'Runs',{loai:'db',w:490,h:310,c:66})+S.day('c','d',{t:'Run command',c:49})+md('a',ghi(1510,785,'Already run?',m.luc,63)));})(), 3);

them('dau', 'Một ô cho mỗi ngày', [
  'Trên lịch bên lò, mình dành riêng mỗi hàng cho một việc, mỗi cột cho một ngày.',
  '{1}Đầu hàng ghi nhắc đơn trễ, đầu cột ghi ngày hai mươi tư tháng mười hai, giao nhau ở đúng một ô.',
  '{2}Trong bảng, mình dùng {a}cặp tên việc và ngày làm khoá chính, nghĩa là không thể thêm dòng thứ hai trùng cả hai giá trị.',
  'Sang ngày khác lại có ô riêng.'],
  'A job and a day identify one run', ghi(795,305,'24 Dec',m.lam)+ghi(1425,305,'25 Dec',m.lam)+ghi(295,540,'Late',m.nau,68)+lo(490,380,1240,305,2,0,m.lam)+b(1,tron('check',800,533,92,m.luc))+b(2,md('a',ghi(960,840,'Primary key = work + day',m.luc,68))), 4);

them('kiem', 'Ai được đi tiếp', [
  'Khi được gọi, chương trình thử ghi dấu vào ô ấy ngay, kể cả lúc có người khác cũng vừa tới.',
  '{1}Nếu người đầu lưu thành công, người đến cùng lúc chờ xong sẽ thấy ô đã có dấu.',
  'Cơ sở dữ liệu được dặn bỏ qua lần ghi trùng, nên {a}người không ghi được dấu sẽ dừng ở đây.',
  '{2}Người ghi được mới đi đếm đơn trễ cho từng tiệm.'],
  'Only the caller that inserts the mark proceeds', term(110,230,1700,380,'morning.py',m.lam,['    if not first(db, "late", day):',{b:1,s:'        «v#a:return None»'},{b:2,s:'    late = select(Parcel.sender).where('},'        …','    )'])+b(1,ghi(485,770,'Existing → stop',m.nau,57))+b(2,ghi(1390,770,'New → count parcels',m.luc,55)), 4);

them('doan2', 'Lưu ngay cho chắc', [
  'Mình vừa giành được ô trên lịch và đang định lưu ngay cho chắc.',
  'Bạn chọn lưu dấu trước, gửi hết thư rồi mới nghĩ tới dấu, hay lưu dấu cùng những việc cần gửi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình chọn cách cuối, vì nếu lưu dấu riêng rồi máy tắt, người sau sẽ tưởng việc đã xong.',
  'Còn gửi luôn trước khi lưu thì mình lại có nguy cơ gửi trùng.'],
  'When should the mark become permanent?', cau3(hoiH('calendar-check'),460,['Save the mark first','Send before marking','Save mark and jobs together'],2,'researcher/nghi'), 4);

them('ghi', 'Hẹn gửi chứ chưa gửi', [
  'Vậy trong lúc còn giữ ô, mình đếm các đơn đã quá hẹn mà vẫn đang chờ hoặc đang trên xe.',
  '{1}Mỗi tiệm có đơn trễ được thêm một việc gửi thư, rồi mình {a}lưu chung với dấu ngày.',
  'Nếu giao dịch hỏng thì cả dấu lẫn việc đều không được lưu và mình có thể thử lại.',
  'Mẫu này ghi mã tiệm, còn chương trình gửi bài trước đọc địa chỉ ở trường khác.',
  '{2}Mình phải tra địa chỉ rồi điền đúng trường nhận thư trước khi ghép hai mẫu.'],
  'A single commit saves the mark and the jobs', term(115,230,1690,400,'morning.py',m.lam,['    shops = Counter(db.scalars(late))','    …','        text = f"{number} late on {day}"','        …',{b:1,s:'    «v#a:db.commit()»'}])+b(1,phan(145,730,980,135,[['Day mark',1,m.lam],['Mail jobs',1,m.luc]]))+b(2,mt(1150,800,1320,800)+ghi(1575,800,'shop → to',m.nau)), 4);

them('ba', 'Đọc ba dòng kết quả', [
  'Ngày hai mươi tư tháng mười hai, lần gọi đầu trong lab tạo bảy việc gửi thư, lần sau báo đã làm.',
  '{1}Đổi sang ngày kế tiếp và cho ba chương trình gọi cùng lúc, vẫn chỉ một chương trình tạo {a}bảy việc.',
  '{2}Hai chương trình còn lại đều dừng, {3}không tạo thêm việc nào.',
  'Chữ thư trong kết quả đếm việc vừa tạo, chưa chứng minh gì về hộp thư của khách nhé.'],
  'Three calls create one batch of seven', ghi(960,275,'25 Dec 2026 · concurrent calls',m.lam)+cdung([['Caller A',7,m.luc,'a'],['Caller B',0,m.nau],['Caller C',0,m.nau]],{tu:1,y:820,h:405,sf:v=>v?'7 jobs':'0 jobs',c:52}), 4);

them('gio', 'Chuông theo giờ ai', [
  'Mình còn phải chỉnh chuông theo giờ của tiệm, chứ nhìn thấy số bảy rồi gật đầu là dễ hẹn nhầm lắm.',
  '{1}Nếu máy chủ dùng giờ chuẩn quốc tế gọi là UTC thì bảy giờ trên máy đã là {a}hai giờ chiều ở Huế.',
  '{2}Muốn chuông reo lúc bảy giờ sáng ở Huế, trên chiếc đồng hồ ấy mình cần chọn đúng lúc bắt đầu ngày.',
  'Bánh sáng mà đợi đến chiều thì thành món khác rồi.'],
  '07:00 UTC is already afternoon in Hue', bt('globe',295,460,190,m.lam)+b(1,ghi(730,460,'07:00 UTC',m.lam,64)+mt(960,460,1190,460)+md('a',ghi(1500,460,'14:00 Hue',m.do,68)))+b(2,bt('bell-ring',295,780,170,m.luc)+ghi(730,780,'00:00 UTC',m.lam,64)+mt(960,780,1190,780)+ghi(1500,780,'07:00 Hue',m.luc,68)), 5);

them('ngay', 'Lịch lệch một ô', [
  'Chỉnh được giờ reo rồi, bạn thử chạy tay sớm hơn một tiếng xem sao.',
  '{1}Ở Huế đã là sáu giờ sáng ngày hai mươi tư, còn máy chủ vẫn đang ở ngày hai mươi ba.',
  'Nếu lấy ngày của máy, mình có thể đánh dấu nhầm ô đã dùng hôm qua.',
  '{2}Vì vậy mình chỉ rõ múi giờ của tiệm rồi mới lấy {a}ngày địa phương để ghi dấu.'],
  'Use the shop’s date for the daily mark', term(110,245,1700,300,'morning.py',m.lam,['HOME = ZoneInfo("Asia/Ho_Chi_Minh")','…',{b:2,s:'    today = «v#a:datetime.now(HOME).date()»'}],{c:55})+b(1,ghi(510,745,'Hue · 24 Dec 06:00',m.luc)+ghi(1390,745,'UTC · 23 Dec 23:00',m.nau)), 5);

them('bu', 'Soi những ô còn thiếu', [
  'Đôi khi máy nghỉ cả cuối tuần, nên mình cho phép truyền thẳng ngày cần làm vào chương trình để bù lượt đã lỡ.',
  '{1}Ví dụ trong lab, lần gần nhất có dấu là ngày mười hai, lúc trở lại đã là ngày hai mươi.',
  '{2}Với giới hạn ba ngày gần nhất tính cả ngày trở lại, mình chỉ xét {a}ngày mười tám đến hai mươi.',
  'Có ai muốn mở hộp thư rồi đọc tin nhắc cũ cả tuần đâu.'],
  'Catch up only on recent dates', ghi(960,285,'December · last run on the 12th',m.nau)+b(1,truc(240,550,1430,Array.from({length:9},(_,i)=>[i/8,String(12+i),i>=6?m.luc:m.xam]),{c:52}))+b(2,[6,7,8].map(i=>bt('calendar-check',240+1430*i/8,430,113,m.luc)).join('')+md('a',ghi(960,815,'18 → 19 → 20',m.luc,76))), 6);

them('cty', 'Chọn người giữ chuông', [
  'Ở Sao Mai Express, mình hỏi nhóm vận hành việc này có cần chạy riêng trên từng máy không.',
  '{1}Nếu mỗi tiến trình tự làm mới dữ liệu thường dùng của mình, mỗi bên có chuông riêng lại tiện.',
  '{2}Với thư chung của cả tiệm, nhóm chọn lịch ngoài ứng dụng và {a}kiểm dấu ngày.',
  'Dù thuê dịch vụ hẹn giờ, nhóm vẫn phải tính đến lúc dịch vụ gọi lại cùng một việc.'],
  'Choose the clock by who needs the result', doimay(175,335,1550,260,3)+b(1,[0,1,2].map(i=>bt('bell',288+516*i,703,82,m.cam)+ghi(490+516*i,703,'Local cache',m.nau,46)).join(''))+b(2,md('a',ghi(960,850,'Shared mail → check one daily mark',m.luc,65))), 6);

them('kexau', 'Đừng để ai cũng kéo chuông', [
  'Nếu bất cứ ai ngoài phố cũng kéo được chuông thì cả tiệm cứ phải chạy ra xem lò.',
  '{1}Đường dẫn ẩn khỏi tài liệu vẫn có thể bị gọi liên tục, nên mình ưu tiên chạy lệnh nội bộ.',
  '{2}Nếu phải nhận yêu cầu từ ngoài, mình dùng phương thức POST và {a}kiểm tra mã bí mật trong phần đầu yêu cầu.',
  'Dấu ngày vẫn phải được kiểm riêng.'],
  'A hidden trigger still needs authentication', (()=>{const S=sodo();return S.nut('s',355,470,'Scheduler',{ic:'calendar',w:465,h:255,c:58})+b(1,S.nut('t',1530,470,'Trigger',{ic:'bell',w:440,h:255,c:60,m:m.nau}))+b(2,S.day('s','t',{t:'POST + secret',c:50,mk:'a'})+banner(710,165,'calendar-check','Verify caller and daily mark',m.luc,{c:62}));})(), 7);

them('pv', 'Phỏng vấn', [
  '“Đội mình chỉ có một bộ hẹn giờ rồi, em còn giữ bảng đánh dấu làm gì?”',
  '{1}“Dạ, để lúc gọi bù hay lỡ gọi lại, em vẫn chỉ tạo {a}một đợt việc cho ngày ấy.”',
  '“Thế nếu đang tạo mà máy tắt?”',
  '“Em lưu dấu và việc cùng nhau để nếu hỏng còn làm lại được.”',
  '{2}Còn nói cứ có một chuông là yên tâm thì mình quên mất chuyện người trực cũng có thể bấm tay.'],
  '“Does one scheduler guarantee one run?”', pvH('calendar','One batch per job and date','“One clock is enough”'), 7);

them('bt', 'Thử làm bù', [
  'Bạn viết phần làm bù rồi thử với lịch trắng xem chương trình có chỉ làm việc hôm nay không.',
  'Tiếp đó bạn bỏ trống một tuần, giới hạn ba ngày gần nhất và xem ngày cũ có được làm trước không.',
  'Cuối cùng, cho ngày hai mươi hai gặp lỗi.',
  'Trước khi thử lại, bạn kiểm tra xem ngày trước còn dấu, ngày hỏng chưa có dấu và ngày sau vẫn chờ nhé.'],
  'Can the calendar recover from a failure?', viec('Test one transaction per day',['Start with no marks','Leave a gap and cap it at 3 days','Fail on 22 Dec and try again'],'coder/viet'), 8);

them('tom', 'Khi chuông đã reo', [
  '{1}Thêm người đứng lò có thể thêm chuông, nên việc chung mình hẹn bên ngoài ứng dụng.',
  '{2}Mình lấy ngày của tiệm, {3}lưu dấu cùng các việc phải làm rồi {4}nhìn khoảng trống trên lịch để bù những ngày còn cần.',
  'Chuông reo đúng lúc, người làm đến đủ mà cả mẻ bánh vẫn cháy. Mình thử lại ngay hay dừng để tìm nguyên nhân?'],
  'A ring is only a request to start', tom4([['bell','One timer','Shared work',m.cam,m.nenCam],['globe','Local day','Shop time',m.lam,m.nenLam],['check','One commit','Mark and jobs',m.luc,m.nenLuc],['history','Catch up','Recent dates',m.nau,m.nenCam]],'coder/mung','Next: errors').replaceAll('font-size="38"','font-size="44"'), 8);
