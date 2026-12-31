import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 4.1 — Khay hạt tự nảy mầm. Số lấy từ: goc/fa-4-1.vi.txt, mục 1–4 và 6.
export const meta = {so:'4.1',slug:'04-01-sqlmodel-co-ban',web:'fa-4-1-sqlmodel-co-ban',ten:'SQLModel: một model dùng chung cho API và database',en:'SQLModel: one model for API and database',icon:'🌱',moc:'Khay hạt',sau:'4.2 · Session bất đồng bộ',chuong:CH[4],
 bar:[['sprout','Seed tray'],['database','Persistence'],['table','Columns'],['scale','Bad input'],['split','Three roles'],['calculator','Server fee'],['shield','Privacy'],['flag','Practice']],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','giu']],
 hoi:['Có ô trong bảng thì khách được điền à?','Khách chỉ được gửi những trường có trong mẫu nhận.','Mình tách mẫu nhận, bảng và mẫu trả, rồi cho cả ba kế thừa phần chung.']};
const khay=(x,y,labels)=>hop(x,y,labels.length*305+20,220,{v:m.nau,n:'#ffedd6',day:8})+labels.map(([ic,t,color],i)=>hop(x+20+i*305,y+20,285,180,{n:'#fff',v:color})+bt(ic,x+162+i*305,y+82,88,color)+T(x+162+i*305,y+174,t,{c:46,m:color})).join('');
const giong=[['leaf','Variety',m.lam],['hash','Batch',m.lam]];
them('on','Mầm mọc trong túi',[
 '“Bạn xem hộ mình, hạt còn nguyên trong túi mà ai đếm được từng này mầm hay thế?”',
 'Bạn trực ở vườn ươm vừa nhận một khay có sẵn cả kết quả gieo.',
 'Hoá ra mình để người gửi hạt điền luôn phần dành cho người chăm cây.',
 'Mình sẽ sửa đúng lỗi ấy trong ứng dụng tra đơn, để khách gửi được cân nặng mà khỏi tự quyết tiền cước.'],
 bia('Already\nsprouting?', 'SQLModel and the fields we share',bt('sprout',1450,350,245,m.luc)+nv('buddy/ngac',1450,940,410)));
them('khay','Ô nào của ai',[
 'Bạn nhìn dọc khay nhé, đầu mỗi hàng có chỗ ghi tên giống và mã lô để khỏi nhầm hạt.',
 '{1}Cuối hàng có ô đếm mầm và một ô để người chăm ghi riêng xem hạt nào cần theo dõi.',
 '{2}Mình kéo nắp trượt trên khay, chỉ để hở {a}hai ô đầu khi nhận hạt.',
 'Chỗ ghi kết quả vẫn còn nguyên ở dưới, đến ngày kiểm mầm mới dùng.'],
 'Which parts can the sender fill in?',khay(340,260,giong)+b(1,khay(960,260,[['sprout','Sprouts',m.luc],['lock','Notes',m.nau]]))+b(2,md('a',khay(340,635,giong))+hop(960,635,630,220,{n:m.xam})+T(1275,765,'Staff only',{c:58,m:'#fff'})),1);
them('giu','Hết ca rồi còn gì',[
 'Hết ca, bạn trực có thể quên mình vừa nhận giống gì, nhưng hàng hạt vẫn nằm trên khay.',
 'Với ứng dụng tra đơn, danh sách trong chương trình giống trí nhớ của bạn trực, khởi động lại là mất.',
 '{1}Mình gửi dữ liệu sang một chương trình riêng chuyên giữ các bảng, ở đây là {a}PostgreSQL.',
 '{2}Ứng dụng có thể dừng rồi chạy lại và hỏi xem bảng còn những dòng nào.'],
 'The table outlives the app',(()=>{const S=sodo();return S.nut('app',400,520,'App',{loai:'app',w:500,h:300,c:68})+T(400,825,'List starts empty',{c:53,m:m.nau})+b(1,S.nut('db',1510,520,'PostgreSQL',{loai:'db',w:545,h:345,c:64,mk:'a'})+S.day('app','db',{o1:-70,o2:-70,t:'Write',c:48}))+b(2,S.day('db','app',{o1:70,o2:70,t:'Read back',c:48,m:m.luc})+T(1510,825,'Rows persist',{c:53,m:m.luc}))})(),2);
them('dem','Ba lượt ghé',[
 'Để nhìn thấy sự khác biệt, trong lab mình bắt đầu với bảng trống và ghi một lượt ghé mỗi lần chạy.',
 '{1}Lần đầu, danh sách và bảng cùng có một dòng nên nhìn bên nào cũng thấy đúng.',
 '{2}Chạy lần nữa, danh sách vẫn chỉ có một, còn bảng đã lên hai.',
 '{3}Đến lần thứ ba, {a}bảng ghi đủ ba lượt, dù cả ba lần đều là cùng một người ghé.'],
 'One visit per run, starting with an empty table',T(785,278,'List',{c:58,m:m.lam})+T(1110,278,'Table',{c:58,m:m.luc})+cdung([['Run 1',1,m.lam],['Run 1',1,m.luc],['Run 2',1,m.lam],['Run 2',2,m.luc],['Run 3',1,m.lam],['Run 3',3,m.luc,'a']],{h:430,y:830,tu:1}).replace(/data-b="(\d)"/g,(_,n)=>'data-b="'+Math.ceil(n/2)+'"'),2);
them('cot','Từ lớp tới cột',[
 'Quay lại đơn hàng, mình cũng cần một hàng có các ô cố định như hàng hạt ấy.',
 'Để mô tả một dòng bằng một lớp trong Python, mình dùng thư viện SQLModel.',
 '{1}Khi mình đánh dấu lớp đơn hàng là {a}bảng, mỗi trường ứng với một cột.',
 '{2}Tên người nhận là chữ, phí là số nguyên, còn ngày hẹn có thể để trống nếu mình chưa hứa ngày giao.'],
 'A table model maps fields to columns',term(100,235,1310,510,'Python',m.lam,[{b:1,s:'class Parcel(SQLModel, «v#a:table=True»):'},'    __tablename__ = "parcels"','    code: str = Field(primary_key=True)','    receiver: str','    fee: int = 15_000','    promised: date | None = None']).replace('font-size="40"','font-size="44"')+bt('table',1610,480,240,m.luc)+b(2,phan(105,790,1700,145,[['code',1,m.nau],['receiver',1,m.lam],['fee',1,m.luc],['promised',1,TIM]])),3);
them('ghi','Khi nào dòng đi',[
 'Khai xong các cột, mình gom việc cần làm cho một yêu cầu vào một phiên làm việc, gọi là session.',
 '{1}Lúc mình thêm đơn, phiên chỉ ghi nhớ việc phải làm, trong lab chưa có gì gửi sang bảng.',
 '{2}Đến lúc chốt thay đổi, gọi là {a}commit, mình mới thấy lệnh thêm dòng đi qua.',
 '{3}Thú vị là ngay sau đó, chỉ hỏi lại tiền cước thôi mà phiên cũng phải đọc lại dòng vừa ghi.'],
 'Watch when the database actually gets a request',tt([['App','code'],['Session','pencil',m.nau],['Database','database',m.luc]],[[1,2,'add',1],['ghi',2,'Pending',1],[1,2,'commit',2,{mk:'a'}],[2,3,'INSERT',2],[1,2,'Read fee',3],[2,3,'SELECT',3]]),3);
them('luat','Thêm luật cân',[
 'Đọc lại được tiền cước rồi, mình thử thêm vào mẫu đơn một ô để khách khai cân nặng.',
 '{1}Dòng màu vàng ghi rõ kiện phải nặng {a}hơn không và nặng nhất là ba mươi kilôgam.',
 '{2}Để đỡ viết lại từng ô, mình lấy ngay lớp mô tả bảng làm mẫu nhận dữ liệu khách gửi vào.',
 'Trông gọn thật, nhất là khi người duy nhất thử gửi đơn lại là người vừa viết luật.'],
 'The handler takes the table model directly',term(105,255,1330,555,'One class',m.lam,['class Parcel(SQLModel, table=True):','    …',{b:1,s:'    weight_kg: float = «v#a:Field(gt=0, le=30)»'},'…',{b:2,s:'def send(parcel: Parcel):'}]).replace('font-size="40"','font-size="44"')+bt('scale',1610,425,215,m.nau)+b(1,T(1610,650,'0 < kg ≤ 30',{c:55,m:m.nau})),4);
them('doan1','Kiện nhẹ lạ thường',[
 'Giờ bạn thử gửi một đơn đủ tên, đúng mã, riêng cân nặng là âm hai phẩy năm kilôgam.',
 'Ứng dụng sẽ báo sai dữ liệu, lưu cả số âm, hay tự đổi thành số dương?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Trong lab, bảng lưu nguyên số âm vì cách dùng lớp bảng để nhận đơn ở đây bỏ qua phép kiểm cân nặng.',
 'Dòng luật trên màn hình làm mình yên tâm, nhưng chẳng có ai hỏi tới dòng ấy cả.'],
 'What happens to a weight of −2.5 kg?',cau3(hoiH('scale'),455,['Reject the input','Save −2.5 kg','Save 2.5 kg'],1,'researcher/nghi'),4);
them('nam','Mở bảng xem',[
 'Mình mở bảng sau cả năm lần gửi trong lab, thấy bốn dòng, mà chỉ có một đơn bình thường.',
 '{1}Ngoài kiện nhẹ hơn cả lúc chưa đặt lên cân, còn có mã sai và một đơn tự khai đã giao, cước bằng không.',
 '{2}Cơ sở dữ liệu từ chối đơn cuối vì thiếu tên người nhận.',
 'Ứng dụng không xử lý lỗi ghi này nên khách gặp {a}lỗi máy chủ thay vì lời nhắc bổ sung tên.'],
 'Five forms reached the handler in the lab',T(960,295,'4 rows saved',{c:64,m:m.lam})+phan(110,410,1700,190,[['Valid',1,m.luc],['−2.5 kg',1,m.nau,1],['XX-1',1,m.nau,1],['Delivered, fee 0',1,m.nau,1],['Missing name',1,m.do,2]])+b(2,mt(1640,620,1640,735,'',m.do)+md('a',T(1380,845,'500 Internal Server Error',{c:62,m:m.do}))),4);
them('ho','Một hàng mẫu',[
 'Giờ mình kéo nắp khay lại, chỉ để lộ những ô khách cần dùng.',
 '{1}Mã đơn, người nhận và cân nặng nằm trong {a}lớp chung.',
 '{2}Mẫu nhận, lớp bảng và mẫu trả đều lấy lại những trường ấy, cách viết này gọi là kế thừa.',
 'Riêng lớp bảng khai lại mã đơn làm khoá chính và thêm ô ghi chú nội bộ.','Mình gắn mẫu trả vào đường tra đơn để FastAPI lọc bỏ ghi chú.'],
 'Three models inherit the same core fields',(()=>{const S=sodo();return T(960,266,'Code  ·  Receiver  ·  Weight',{c:54,m:m.lam})+b(1,S.nut('base',960,440,'ParcelBase',{w:630,h:180,c:62,m:m.lam,mk:'a'}))+b(2,[['ParcelIn','Check input',m.cam],['Parcel','Store notes',m.nau],['ParcelOut','Show fee',m.luc]].map(([t,p,m],i)=>S.nut(t,360+i*600,810,t,{w:505,h:235,c:58,cp:46,p,m})+S.day('base',t,{tu:'duoi',den:'tren',o1:(i-1)*200,m})).join(''))})(),5);
them('nhan','Chặn cả ô thừa',[
 'Ở đường mới, FastAPI dùng mẫu nhận riêng để kiểm cân nặng trước khi gọi hàm nhận đơn.',
 '{1}Còn nếu khách cân đúng nhưng tiện tay ghi thêm tiền cước thì sao?',
 '{2}Mình yêu cầu mẫu nhận {a}từ chối trường lạ, mà danh sách ô được điền đâu có tiền cước.',
 'FastAPI báo dữ liệu không hợp lệ, mã bốn trăm hai mươi hai, dù mức cước khách khai tình cờ đúng.'],
 'Reject extra fields before saving',term(100,260,1300,375,'Request',m.lam,['class ParcelIn(ParcelBase):',{b:2,s:'    model_config = {"extra": «v#a:"forbid"»}'}]).replace('font-size="40"','font-size="44"')+b(1,bt('coins',1610,375,165,m.cam)+T(1610,565,'fee = 0',{c:60,m:m.nau}))+b(2,banner(745,155,'ban','422 · Extra inputs are not permitted',m.do)),5);
them('cuoc','Cước của kiện hợp lệ',[
 'Khách khai mã đơn, người nhận và cân nặng hai phẩy năm kilôgam.','Máy chủ tính cước thế này nhé.',
 '{1}Mình lấy phần nguyên của cân nặng, được hai, rồi {2}nhân với ba nghìn để ra sáu nghìn đồng.',
 '{3}Cộng thêm mười lăm nghìn đồng ban đầu là {a}hai mươi mốt nghìn đồng.',
 'Khách thấy đúng khoản ấy trên kết quả trả về, còn ghi chú trong bảng vẫn là chuyện riêng của nhân viên.'],
 'The server sets the fee for a 2.5 kg parcel',tinh([['Whole kilos','int(2.5)','2 kg',m.lam],['Weight fee','2 × 3,000','6,000 VND',m.nau],['Total','15,000 + 6,000','21,000 VND',m.luc,'a']],{c:55}),6);
them('doan2','Gửi lại cùng mã',[
 'Khách thấy phí rồi, tắt ứng dụng, mở lại và gửi thêm đơn dùng đúng mã cũ nhưng đổi người nhận.',
 'Máy sẽ tạo thêm dòng, thay tên trên dòng cũ hay báo trùng mã?',
 'Dừng video và đoán nhé.|2.6',
 '{1}Máy báo trùng vì cột mã dùng để phân biệt từng dòng, gọi là khoá chính.',
 'Đổi tên người nhận chẳng đổi được khoá, mà khởi động lại cũng đâu có dọn khay giúp mình.'],
 'Same code, new receiver. What does POST do?',cau3(hoiH('key-round'),455,['Add another row','Replace the receiver','Return 409 Conflict'],2,'builder/ngac'),6);
them('trung','Ai giữ mã',[
 'Để thấy ai quyết định mã đã có người dùng, bạn theo hai lần ghi trong lab nhé.',
 '{1}Lần đầu cơ sở dữ liệu nhận dòng mới, ứng dụng báo đã tạo đơn.',
 '{2}Lần kế tiếp, chính bảng từ chối mã trùng, ứng dụng bắt lỗi và {a}báo xung đột cho khách.',
 'Chỉ hỏi trước xem mã còn trống thì mình mới biết câu trả lời ở lúc hỏi, chưa biết lúc ghi.'],
 'Let the primary key settle a duplicate',tt([['Sender','user'],['API','server',m.nau],['Database','database',m.luc]],[[1,2,'SM-3001',1],[2,3,'Insert',1],[2,1,'201 Created',1,{tra:1,m:m.luc}],[1,2,'SM-3001',2],[2,3,'Insert',2],[3,2,'Duplicate',2,{tra:1,m:m.do}],[2,1,'409 Conflict',2,{tra:1,m:m.do,mk:'a'}]],{c:44}),6);
them('kexau','Một bản sao ngoài ý muốn',[
 'Ghi lỗi cũng phải chọn ô như lúc trả đơn, vì kẻ xấu có thể tìm số điện thoại trong nhật ký.',
 '{1}Trong lab, số ấy xuất hiện cả ở phần giá trị gửi đi lẫn phần mô tả dòng bị từ chối.',
 '{2}Bật chế độ giấu tham số chỉ che được phần đầu, còn {a}chi tiết lỗi do cơ sở dữ liệu gửi về vẫn nguyên.',
 '{3}Mình chỉ ghi loại lỗi, tên bảng và tên cột để còn tìm chỗ sửa.'],
 'Hiding parameters still leaves a copy in DETAIL',T(960,290,'Phone number in the error log',{c:61})+b(1,phan(140,380,1640,145,[['Parameters',1,m.do],['DETAIL',1,m.do]]))+b(2,phan(140,575,1640,145,[['Hidden',1,m.xam],['DETAIL',1,m.do,0,'a']]))+b(3,banner(790,140,'shield-check','Log only the error type, table and column',m.luc)),7);
them('cty','Chọn cách khai',[
 '{1}Lúc xem mã cùng nhau, nhóm làm dịch vụ nhỏ có thể chọn SQLModel để khỏi viết lặp phần chung.',
 'Đổi lại, người soát phải nhìn xem hàm nhận đơn có dùng nhầm lớp bảng hay không.',
 '{2}Khi dự án cần xử lý nhiều quan hệ, nhóm có thể dùng {a}SQLAlchemy để khai bảng riêng.',
 'Phần kiểm dữ liệu giao cho Pydantic, rồi mỗi luật mình thử gửi một giá trị sai xem có bị từ chối thật không.'],
 'Choose how to separate forms from tables',duocMat(['Share common fields','Review input types'],[['SQLAlchemy tables','a'],'Pydantic forms','Test invalid data'],{h1:'SQLModel',h2:'Separate models',ic2:'split',c:47}).replaceAll(m.do,m.lam).replaceAll(m.nenDo,m.nenLam),7);
them('pv','Một lớp có đủ không',[
 '“Em đã khai cân nặng lớn hơn không, sao bảng vẫn có kiện âm?”',
 '{1}Em sẽ xem hàm nhận đơn trước, vì trong ví dụ này mình đã lấy lớp bảng làm mẫu nhận.',
 'Em tách riêng {a}mẫu kiểm đầu vào rồi gửi lại đúng kiện âm ấy để xem có bị chặn không.',
 '{2}Nếu em chỉ đáp là đã viết luật rồi thì người hỏi vẫn đang cầm trên tay một kiện hàng nhẹ đến khó tin.'],
 '“Why did the negative weight get through?”',pvH('scale','Check the input model and retest.','“The rule is there.”'),8);
them('bt','Đến lượt xe tải',[
 'Đến lượt bạn thử với xe tải của hãng giao hàng, bắt đầu bằng cách khoanh những ô người khai được điền.',
 'Bạn tách ghi chú xưởng ra khỏi kết quả rồi thử gửi một biển số hai lần, xem phản hồi khác nhau thế nào.',
 'Bạn lọc xe theo bưu cục Hà Nội xem xe chở khoẻ nhất có đứng đầu không.','Cuối cùng, kiểm xem còn kết nối nào chưa trả nhé.'],
 'Test the truck API',viec('Follow a truck through the system',['Choose the input fields','Hide notes and try a duplicate plate','Check load order and borrowed connections'],'coder/viet'),8);
them('tom','Kéo nắp khay',[
 'Trở lại khay hạt, {1}người trực ra về mà hàng hạt vẫn còn, giống như bảng giữ dữ liệu khi ứng dụng dừng.',
 '{2}Mình khai các trường chung ở lớp gốc rồi {3}tách ô được điền, ô cần lưu và ô được xem.',
 '{4}Còn chuyện trùng mã thì để khoá chính chặn lúc ghi.',
 'Bạn còn nhớ lần mình chỉ nhìn tiền cước mà máy phải hỏi lại cả dòng không?',
 'Nếu mỗi lần chờ đều phải báo trước, lần đọc bất ngờ ấy sẽ ra sao?'],
 'Share the fields and separate the jobs',tom4([['database','Persistence','Rows stay',m.luc,m.nenLuc],['copy','Base class','Share fields',m.lam,m.nenLam],['split','Three roles','In, table, out',m.cam,m.nenCam],['key-round','Primary key','Reject repeats',m.nau,m.nenCam]],'coder/mung','Next: async').replaceAll('font-size="38"','font-size="44"'),8);
