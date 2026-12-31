import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.1 — Field validator và model validator. Số lấy từ: goc/fa-2-1.vi.txt
export const meta = { so:'2.1', slug:'02-01-validator', web:'fa-2-1-validator', ten:'Field validator và model validator', en:'Field and model validators', chuong:CH[2], lienKet:[], icon:'✂️', moc:'Kiểm dữ liệu', sau:'2.2 · Kiểu nâng cao',
  bar:[['scissors','Chalk marks'],['phone','One field'],['list','Order'],['clock','Hours'],['calendar','Whole form'],['shield','Safe errors'],['users','Review'],['flag','Practice']],
  hoi:['Hai giờ đều hợp lệ mà sao bị từ chối?', 'Đặt hai mốc cạnh nhau đã.', 'Phải còn ít nhất hai tiếng để giao hàng.'] };

const chu=(x,y,s,mau=m.xam,c=64)=>T(x,y,s,{c,m:mau,giua:true});
const vai=(y)=>hop(190,y,1540,200,{v:m.lam,n:m.nenLam})+'<path d="M215 '+(y+25)+' h1490 m0 150 h-1490" fill="none" stroke="#336791" stroke-width="5" stroke-dasharray="18 14"/>';
const dau=(x,y,t,mau)=>'<path d="M'+x+' '+y+' v140" stroke="'+mau+'" stroke-width="12"/>'+chu(x,y-93,t,mau,54);

them('on', 'Kéo dừng giữa chừng', [
  '“Khoan cắt!” Bạn thợ bên cạnh chặn tay mình ở xưởng may.',
  'Mình vừa kiểm từng dấu phấn trên tấm vải, dấu nào cũng nằm gọn trong phần vải dùng được.',
  'Chỉ có điều cắt từ dấu này đến dấu kia thì chẳng đủ may nổi cái túi.',
  'Cùng mình tìm cách bắt đúng lỗi ấy khi khách hẹn giờ giao hàng nhé.'],
  bia('Both marks\nlook right','Field and model validators',bt('scissors',1450,340,230,m.nau)+nv('builder/ngac',1450,945,435)));

them('dau', 'Đặt thước vào đâu', [
  'Bạn thử che một dấu phấn bằng bàn tay xem.',
  'Mình vẫn biết {1}dấu còn lại có nằm trong mép vải hay không, vì chỉ cần nhìn một chỗ.',
  'Nhưng muốn biết có đủ vải, bạn phải {2}nhấc tay lên rồi đo {a}khoảng cách giữa hai dấu.',
  'Trên phiếu giao hàng của Sao Mai, hai dấu ấy là giờ bắt đầu và giờ kết thúc.'],
  'Check each mark, then measure the gap', vai(390)+b(1,dau(560,420,'Start',m.lam))+b(2,dau(1290,420,'End',m.lam)+mt(580,680,1270,680)+md('a',chu(925,810,'Time available',m.nau))), 1);

them('phone', 'Hai cách ghi', [
  'Trước khi đo khoảng cách, mình thử một ô có thể kiểm riêng, số điện thoại của người nhận.',
  'Bạn đọc số ở dòng trên, mình đọc dòng dưới, đến lúc gọi thì {1}cùng một máy đổ chuông.',
  'Nếu cứ lưu nguyên văn, lần sau tìm bằng cách viết khác có thể chẳng thấy đâu.',
  'Mình muốn nhận nhiều cách ghi nhưng chỉ giữ {a}một cách để tìm.'],
  'Different spellings can hide one phone number', (()=>{const S=sodo();return S.nut('p',460,365,'+84 90-000.0001',{w:670,h:200,c:62,m:TIM})+S.nut('q',460,755,'(090) 0000001',{w:670,h:200,c:62})+b(1,S.nut('r',1460,560,'0900000001',{ic:'phone',w:660,h:320,m:m.luc,c:74,mk:'a'})+S.day('p','r',{o2:-65})+S.day('q','r',{o2:65}))})(), 2);

them('don', 'Giá trị đi ra', [
  'Chỗ này mình viết một hàm nhận chữ rồi bỏ dấu cách, dấu chấm, ngoặc và gạch nối.',
  '{1}Nếu gặp đầu số quốc tế như trên hình, hàm thay phần đầu ấy bằng số không.',
  'Sau khi kiểm đủ mười chữ số và bắt đầu bằng không, mình {2}trả về {a}dãy đã dọn.',
  'Có thể gắn hàm kiểm vào từng trường, gọi là field validator.', 'Ở đây mình dùng AfterValidator để gắn luật vào kiểu, chạy sau khi Pydantic nhận đúng kiểu chữ.'],
  'Return the cleaned digits', term(100,230,1720,535,'Python  ·  one_way',m.lam,['def one_way(text: str) -> str:','    …','    digits = re.sub(r"[ .()-]", "", text)',{b:1,s:'    if digits.startswith("+84"):'},{b:1,s:'        digits = "0" + digits[3:]'},{b:2,s:'    …'},{b:2,s:'    return «x#a:digits»'}]).replaceAll('font-size="40"','font-size="44"')+b(2,chu(960,830,'+84 90-000.0001   →   0900000001',m.luc)), 2);

them('gan', 'Luật đi cùng kiểu', [
  'Mình vừa dọn số cho người nhận, thế còn số của người gửi thì sao?',
  'Thay vì nhớ gọi lại hàm ở từng chỗ, mình {1}gắn hàm vào kiểu chữ bằng một ghi chú có tên {a}Annotated.',
  'Khi Pydantic kiểm dữ liệu gửi vào, cả hai ô điện thoại đều dùng chung luật ấy.',
  '{2}Gặp số quá ngắn, hàm nêu lý do và Pydantic gom lỗi để người điền sửa.'],
  'Carry the rule with the type', tt([['Field','file-text'],['Phone','phone',TIM],['Result','list',m.luc]],[[1,2,'Sender or recipient',1],['ghi',2,'Annotated',1,{mk:'a'}],[2,3,'0900000001',1,{m:m.luc}],[1,2,'12345',2],[2,3,'ValidationError',2,{m:m.do}]]), 2);

them('doan1', 'Tên vô hình', [
  'Ở ô tên, mình yêu cầu ít nhất một ký tự, rồi mới cắt khoảng trắng hai đầu.',
  'Bạn gõ đúng ba dấu cách thì bị từ chối, được giữ cả ba, hay được nhận với tên rỗng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Tên rỗng vẫn lọt qua vì lúc đếm còn đủ ba ký tự, cắt xong chẳng ai đếm lại.',
  'Giờ mình gọi tên khách thì chắc phải nhờ bạn nghe hộ.'],
  'Count first, then trim three spaces. What survives?', cau3(hoiH('scissors'),460,['Rejected','Three spaces','An empty name'],2,'tutor/nghi'), 3);

them('dem', 'Đảo thứ tự', [
  'Mình đổi chỗ hai việc ấy mà vẫn giữ nguyên ba dấu cách để thử.',
  '{1}Cắt xong, cả ba biến mất, nên tới lượt đếm thì {a}không còn ký tự nào.',
  '{2}Bây giờ yêu cầu ít nhất một ký tự mới chặn được cái tên vô hình.',
  'Bạn thấy đấy, muốn biết một luật thực sự kiểm gì, cứ nhìn thứ còn lại ngay lúc luật chạy.'],
  'Trim first so the minimum sees zero', muc(210,320,1500,'Before trimming',1,'3 spaces',{c:54,h:105})+b(1,muc(210,575,1500,'After trimming',0,'0 characters',{c:54,h:105,m:m.do,mk:'a'}))+b(2,chu(960,850,'0 < 1    ·    REFUSED',m.do,76)), 3);

them('truoc', 'Dấu chấm đến sớm', [
  'Có khi đợi tới lúc đã có đúng kiểu lại muộn mất rồi.',
  'Khách viết số tiền thu hộ một triệu hai trăm nghìn có dấu chấm, bước đọc số nguyên liền từ chối.',
  '{1}Mình cần {a}một hàm chạy trước bước ấy, gọi là BeforeValidator.',
  'Vì lúc này thứ gửi tới có thể đã là số, hàm chỉ xử lý dấu chấm nếu đầu vào là chữ.'],
  'Some cleanup has to happen before parsing', term(120,250,1680,335,'Python  ·  input: "1.200.000"',m.lam,[{b:1,s:'def «v#a:no_dots»(value: object) -> object:'},'    …']).replaceAll('font-size="40"','font-size="44"')+phan(170,690,1580,170,[['Plain int: REFUSED',1,m.do],['After cleanup: 1200000',1,m.luc,1]]), 3);

them('gia', 'Cái giá của việc dọn', [
  'Khoan mang hàm xoá dấu chấm ấy đi dùng cho mọi khoản tiền nhé.',
  '{1}Có người gõ hai chấm năm, mình xoá dấu chấm là thành {a}hai mươi lăm, rồi bước đọc số nguyên lại rất hài lòng.',
  '{2}Nếu chỉ nhận dấu phân cách hàng nghìn, mình phải kiểm từng nhóm sau dấu chấm có đúng ba chữ số rồi mới bỏ dấu.',
  'Việc nào đợi được thì kiểm sau khi đã biết kiểu cho dễ.'],
  'A decimal point can disappear too', (()=>{const S=sodo();return S.nut('a',400,455,'“2.5”',{w:460,h:255,c:88})+b(1,S.nut('b',1520,455,'25',{w:460,h:255,c:88,m:m.do,mk:'a'})+S.day('a','b',{t:'Remove every dot',c:52}))+b(2,banner(735,170,'shield','Check groups of three before stripping',m.luc))})(), 3);

them('gio', 'Hai dấu phấn trở lại', [
  'Quay lại tấm vải lúc đầu, mình kẻ một thước giờ dọc theo mép vải.',
  'Ở Sao Mai, {1}mỗi mốc phải là số nguyên từ bảy đến hai mươi mốt, kể cả hai đầu.',
  'Mình đặt tên cho kiểu giờ ấy rồi dùng chung cho cả hai ô.',
  '{2}Đặt dấu đầu ở {a}năm giờ sáng là ra ngoài ngay, chưa cần biết dấu kia nằm đâu.'],
  'Both marks must fall between 7 and 21', term(110,230,1700,350,'Python  ·  Window',m.lam,[{b:1,s:'Hour = Annotated[int, Field(ge=7, le=21)]'},'…','    begin: Hour','    end: Hour']).replaceAll('font-size="40"','font-size="44"')+truc(190,790,1520,[[0,'5',m.do],[.125,'7'],[1,'21']],{c:52})+b(1,phan(380,630,1330,110,[['Allowed hours',1,m.luc]]))+b(2,md('a',chu(190,680,'422',m.do))), 4);

them('tinh', 'Đủ thời gian không', [
  'Với đơn hẹn từ chín giờ tới trưa, cả hai dấu đều nằm trong phần vải dùng được.',
  '{1}Mình lấy mười hai trừ chín, ra {a}ba tiếng để giao hàng.',
  '{2}So với mức tối thiểu hai tiếng thì còn dư một tiếng, nên đơn thử được nhận.',
  'Bạn có thể dịch cả hai dấu cùng một đoạn mà vẫn giữ nguyên khoảng cách, miễn đừng vượt mép nhé.'],
  'The gap must cover at least two hours', vai(405)+dau(350,435,'9',m.lam)+dau(1570,435,'12',m.lam)+b(1,md('a',chu(960,505,'12 − 9 = 3 h',m.lam,80)))+b(2,phan(350,720,1220,160,[['2 h required',2,m.luc],['1 h spare',1,m.nau]])), 4);

them('doan2', 'Đảo hai mốc', [
  'Giờ mình ghi bắt đầu lúc hai mươi mốt giờ, kết thúc lúc chín giờ trên cùng một phiếu.',
  'Bạn sẽ thấy lỗi ở ô đầu, ở cả phiếu hay ở ô cuối?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Lỗi thuộc về cả phiếu vì đứng riêng thì chín giờ vẫn đẹp, hai mươi mốt giờ cũng vậy.',
  'Đổ lỗi cho ô cuối nghe hợp lý, nhưng sửa ô đầu cũng có thể cứu được cuộc hẹn.'],
  'Start at 21, end at 9. Where is the error?', cau3(hoiH('clock'),460,['Start only','The whole form','End only'],1,'buddy/ngac'), 5);

them('cap', 'Nhìn cả phiếu', [
  'Muốn kiểm khoảng cách ấy, mình cần cầm cả phiếu đã có hai giờ hợp lệ trong tay.',
  '{1}Hàm kiểm cả phiếu gọi là model validator, ở đây mình chọn cho chạy sau khi các ô đã đạt.',
  '{2}Nếu giờ cuối trừ giờ đầu chưa đủ hai tiếng, hàm báo lỗi như phiếu ngược giờ ban nãy.',
  'Còn nếu đủ thì nhớ {3}trả lại {a}chính phiếu vừa kiểm để hàm xử lý nhận được.'],
  'Compare the fields only after both pass', term(110,240,1700,490,'Python  ·  Window',m.lam,[{b:1,s:'    @model_validator(mode="after")'},'    def in_order(self) -> Self:',{b:2,s:'        if self.end - self.begin < 2:'},{b:2,s:'            …'},{b:3,s:'        return «x#a:self»'}]).replaceAll('font-size="40"','font-size="44"')+b(2,chu(500,850,'21 → 9    ·    422',m.do))+b(3,chu(1390,850,'9 → 12    ·    200',m.luc)), 5);

them('loi', 'Đọc vị trí lỗi', [
  'Bạn còn nhớ dấu phấn lúc năm giờ sáng nằm ngoài mép vải chứ?',
  '{1}Lần ấy máy chỉ rõ ô bắt đầu vì chưa có giờ đầu đáng tin để đem trừ, nên bước so cặp bị bỏ qua.',
  '{2}Còn ở phiếu ngược giờ, vị trí lỗi dừng tại {a}phần thân yêu cầu.',
  'Nếu giao diện chỉ hiện lỗi dưới từng ô, khách có thể bấm gửi mãi mà chẳng biết cần sửa gì.'],
  'One bad field stops the after check', tt([['Form','file-text'],['Fields','list'],['Pair','clock',TIM]],[[1,2,'5 → 9',1],[2,1,'422 · body.begin',1,{m:m.do}],[1,2,'21 → 9',2],[2,3,'Both in range',2],[3,1,'422 · body',2,{mk:'a',m:m.do}]]), 5);

them('kexau', 'Bản sao đi theo lỗi', [
  'Có một thứ còn tệ hơn việc khách chẳng thấy lời báo lỗi.',
  '{1}Trên phiếu có mật khẩu, chỉ cần điền sai ngày làm hỏng luật chung là cả phiếu có thể đi theo lỗi vào nhật ký.',
  'Người đọc được nhật ký có thể lấy mật khẩu, dù mình đã che mật khẩu trên đối tượng sau khi kiểm.',
  '{2}Ở chỗ xử lý lỗi, mình bỏ {a}dữ liệu đầu vào thô trước khi chuyển tiếp.'],
  'Keep raw input out of error reports', (()=>{const S=sodo();return S.nut('f',420,520,'Form error',{ic:'file-text',p:'Date + password',w:600,h:340,c:62,cp:48})+b(1,S.nut('l',1500,355,'Logs',{ic:'book',w:520,h:250,c:66,m:m.do})+S.day('f','l',{t:'Raw input',c:46,m:m.do}))+b(2,S.nut('s',1500,760,'Safe report',{ic:'shield',w:520,h:250,c:60,m:m.luc})+S.day('f','s',{t:'Drop input',mk:'a',c:46,m:m.luc}))})(), 6);

them('cty', 'Việc ngoài bàn cắt', [
  'Ở xưởng, bạn đặt thước xuống là đo được vải, đâu cần gọi khách tới đứng cạnh.',
  'Nhóm mình ở Sao Mai cũng thống nhất thế khi xem mã cho nhau.',
  '{1}Mình thử riêng luật đo khoảng giờ được.', '{2}Muốn biết đơn có thật hay không, hàm xử lý mới đi {a}tra kho dữ liệu.',
  'Đưa việc tra cứu vào hàm kiểm thì mỗi lần dựng phiếu thử lại phải lo cả chuyện kết nối.'],
  'Checking a form should not query the database', tt([['Test','flask-conical'],['Window','clock'],['Handler','code'],['Store','database']],[[1,2,'Build form',1],[2,1,'Valid gap',1,{tra:1}],[3,4,'Find parcel',2,{mk:'a'}],[4,3,'Lookup result',2,{tra:1}]]), 7);

them('pv', 'Câu hỏi phỏng vấn', [
  'Người phỏng vấn hỏi mình, “Dùng một câu khẳng định để kiểm khoảng giờ cho ngắn được không?”',
  '{1}“Em sẽ chủ động báo lỗi giá trị bằng {a}ValueError để người điền biết vì sao bị từ chối.”',
  '{2}Còn câu “Em dùng assert vì máy em thử thấy báo lỗi” mới kể được nửa câu chuyện.',
  'Khi chạy ở chế độ tối ưu, Python có thể bỏ luôn dòng khẳng định ấy.'],
  '“Can we just use assert?”', pvH('shield','Raise ValueError explicitly','“assert worked for me”'), 7);

them('bt', 'Ba lần thử', [
  'Đến lượt bạn nhận phiếu hẹn lấy hàng vào chủ nhật, từ tám giờ tới trưa.',
  'Bạn thử viết kiểu tiền thu hộ nhận cả cách ghi có dấu cách và chữ đồng ở cuối.',
  'Rồi dựng phiếu hẹn, đổi giờ kết thúc sang một giờ chiều để xem luật giới hạn buổi sáng lên tiếng chưa.',
  'Cuối cùng, nhập cùng một số điện thoại theo hai cách và xem có bắt được số trùng sau khi dọn không nhé.'],
  'Try a Sunday pickup', viec('Start with Sunday, 8 to 12',['Parse a spaced amount with a suffix','Move the end to 13 and check the error','Try two spellings of one phone number'],'coder/viet'), 8);

them('tom', 'Hạ kéo', [
  'Bây giờ mình dám hạ kéo rồi, vì đã biết cần đặt thước vào đâu.',
  '{1}Với từng ô, mình giữ lại giá trị đã dọn và {2}kiểm xem thứ tự dọn rồi đếm có đúng ý không.',
  '{3}Đo khoảng cách thì chờ hai dấu đều hợp lệ, còn {4}báo lỗi thì bỏ phần khai gốc.',
  'Nhưng nếu khách chẳng đánh dấu gì, làm sao phân biệt quên điền với cố ý để trống?'],
  'What should you measure before cutting?', tom4([['phone','One field','Keep clean data',m.lam,m.nenLam],['list','Order','Trim, then count',m.cam,m.nenCam],['clock','Whole form','Check the gap',m.luc,m.nenLuc],['shield','Errors','Drop raw input',m.do,m.nenDo]],'coder/mung','Next: Optional').replaceAll('font-size="38"','font-size="44"'), 8);
