import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.7 — Sổ thử món của ca tối. Số lấy từ: goc/fa-1-7.vi.txt, hợp đồng và bảng điểm.
export const meta={so:'1.7',slug:'01-07-lab',web:'fa-1-7-lab',ten:'Lab 1: trang tra đơn của Sao Mai Express',en:'Lab 1: the tracking page of Sao Mai Express',icon:'📒',moc:'Lab 1',sau:'2.1 · Field validator và model validator',chuong:CH[1],
 bar:[['book-open','Taste test'],['list','List'],['search','Lookup'],['plus','Create'],['trash-2','Cancel'],['activity','Checks'],['clipboard-list','Score'],['flag','Lab']],
 lienKet:[['Testing','cuongthai.com/courses/testing','cham']],hoi:['Bộ chấm cho đủ sáu mươi lăm điểm thì đã biết chắc điều gì?', 'Ứng dụng vượt qua những tình huống bộ chấm đã hỏi.', 'Còn phải đọc luật nghiệp vụ và tự tìm những trường hợp chưa được hỏi.']};
const note=(x,y,t,color=m.xam,c=56)=>T(x,y,t,{c,m:color,giua:true});
const page=(title)=>hop(155,244,1610,660,{n:'#fffaf0',v:m.nau,day:7})+Array.from({length:7},(_,i)=>hop(117,305+i*88,99,25,{n:m.nau,r:12})).join('')+note(960,327,title,m.nau,62)+'<path d="M260 403 H1680 M260 560 H1680 M260 719 H1680" stroke="#e3c9ae" stroke-width="5"/>';
them('on','Trang sổ còn trắng',[
'Trong cuốn sổ thử món bạn phụ quầy vừa đưa mình, trang nào cũng có dấu đạt, riêng trang cuối còn trắng.',
'Mình hỏi đã thử trà không đường chưa, bạn phụ quầy lật sổ rồi bảo trong sổ có ai hỏi đâu.',
'Tối nay bạn làm trang tra đơn cho Sao Mai Express. Bộ chấm cũng chỉ hỏi những gì đã ghi sẵn.',
'Mình sẽ cùng bạn đọc đề và tìm cách thử cả trang còn trắng ấy.'],
bia('The last\nblank page','Lab 1 · Sao Mai Express tracking',bt('book-open',1440,325,220,m.nau)+nv('tutor/doc',1440,948,448)));
them('so','Ghi trước khi nếm',[
'Trong sổ thử món, mỗi dòng ghi rõ mình muốn thử gì, mong nhận được gì và khi nào quán phải từ chối.',
'{1}Ví dụ mình muốn trà không đường thì lúc nếm phải thấy trà không ngọt.',
'{2}Tra mã có thật thì phải nhận đúng đơn. {3}Mã đúng dạng mà không có đơn thì phải được báo {a}không tìm thấy.',
'Những điều người bên ngoài có thể dựa vào như vậy hợp thành hợp đồng của bài.'],
'Write down what an outsider should observe',
page('Tasting notebook')+b(1,note(575,480,'Unsweetened tea')+note(1305,480,'No sweetness',m.luc))+b(2,note(575,640,'Known code')+note(1305,640,'Matching parcel',m.luc))+b(3,note(575,805,'No matching parcel')+md('a',note(1305,805,'404 · Not found',m.do))), 1);
them('cham','Chạy khi chưa làm xong',[
'Mình mời bạn chạy bộ chấm ngay khi mới có đường hỏi sức khoẻ trong đoạn khởi đầu.',
'{1}Trong lần chạy mẫu, máy hỏi danh sách đơn, {2}nhận báo không tìm thấy, rồi ghi {a}không điểm cho phần chấm tự động.',
'Máy chỉ hỏi từ bên ngoài, chẳng nhìn cách bạn viết bên trong, nên đây gọi là kiểm thử hộp đen.',
'Được không điểm mà lại mừng, vì giờ mình biết bắt đầu từ dòng nào.'],
'The starter answers health but has no list yet',
term(105,238,1040,480,'Starter',m.lam,['@app.get("/v1/health")','def health() -> dict[str, bool]:','    return {"ok": True}'])+b(1,note(1490,779,'uv run check_lab1.py',m.lam,46)+note(1490,365,'GET /v1/parcels',m.lam,55))+b(2,note(1490,545,'404, not 200',m.do,65)+md('a',note(615,850,'0 of 65 points',m.nau,77))), 1);
them('sau','Sáu việc cần thử',[
'Lật sang trang mới, mình dành sáu dòng, mỗi dòng cho một việc mà bộ chấm có thể yêu cầu.',
'{1}Trước hết là xem danh sách và tra riêng một đơn, rồi {2}tạo đơn và huỷ đơn.',
'{3}Hai dòng cuối dành cho việc lấy nhãn vận chuyển và hỏi máy chủ còn trả lời kịp không.',
'Bạn để ý nhé, xem danh sách và tạo đơn dùng {a}cùng địa chỉ, chỉ khác việc mình yêu cầu.'],
'Six operations share a few paths under /v1',
(()=>{const S=sodo();return S.nut('root',332,567,'/v1',{w:386,h:230,c:70,loai:'app'})+b(1,S.nut('a',1230,326,'GET /parcels   ·   GET /parcels/{code}',{w:1120,h:170,c:49,m:m.lam})+S.day('root','a'))+b(2,S.nut('p',1230,573,'POST /parcels   ·   DELETE /parcels/{code}',{w:1120,h:170,c:48,m:m.luc,mk:'a'})+S.day('root','p'))+b(3,S.nut('l',1230,822,'GET /parcels/{code}/label   ·   GET /health',{w:1120,h:170,c:48,m:m.nau})+S.day('root','l'))})(), 1);
them('chin','Đếm cả những gì thừa',[
'Ở dòng đầu, mình xem danh sách chưa lọc rồi đếm số đơn và số mục trên mỗi đơn.',
'{1}Lần chạy mẫu cần mười dòng, mỗi dòng đúng {a}chín mục như trên hình.',
'{2}Trang được hiện tên quận huyện, còn địa chỉ cụ thể và điện thoại phải ở lại bên trong.',
'Có lần mình chỉ đếm đủ chín đã định đánh dấu đạt, suýt quên xem có đúng chín cái tên cần thiết không.'],
'Check the names of all nine public fields',
note(960,265,'Default page in the lab · 10 rows',m.nau)+b(1,['code','receiver','district','depot','weight_kg','fee','cod','status','promised'].map((t,i)=>{const x=387+i%3*555,y=410+Math.floor(i/3)*147;return bt('check',x-193,y,70,m.luc)+note(x+30,y,t,m.lam,54)}).join('')+md('a',note(1610,265,'9 fields',m.luc,48)))+b(2,note(960,890,'Private · phone and street address',m.do,58)), 2);
them('loc','Thử một trang hẹp',[
'Để thử lọc, bạn chọn bưu cục rồi lặp lại mục trạng thái để chọn nhiều giá trị.',
'{1}Trong nhóm đơn khớp, sổ yêu cầu xếp theo mã, bỏ qua số dòng bạn chọn rồi mới lấy một trang.',
'{2}Bạn có thể xin từ một đến năm mươi dòng, ban đầu máy không bỏ qua dòng nào.',
'{3}Thử đặt {a}giới hạn bằng không hoặc gõ nhầm tên lựa chọn, cả hai đều phải được báo dữ liệu không hợp lệ.'],
'Filter and sort before taking a page',
note(960,289,'depot=HUE&status=on_truck&status=returned',m.lam,54)+b(1,lo(160,401,1600,144,10,10,m.lam,{c:45,o:Array.from({length:10},(_,i)=>String(i+1))})+note(960,640,'Example · matches in code order',m.lam))+b(2,note(960,748,'limit 1–50    ·    offset starts at 0',m.luc))+b(3,md('a',note(960,884,'limit 0 or unknown key    →    422',m.do))), 2);
them('doan1','Đếm trước hay sau',[
'Trong ví dụ của mình, có mười đơn khớp, bạn bỏ qua hai dòng đầu rồi chỉ xin ba dòng.',
'Vậy ô tổng số đơn trên trang phải ghi ba, tám hay mười?',
'Dừng video và đoán nhé.|2.6',
'{1}Phải ghi mười, vì cả mười đơn đều khớp điều kiện tìm.',
'Ba chỉ là số đơn đang thấy, còn tám là số còn lại sau khi bỏ qua hai dòng đầu.'],
'10 matches, offset 2, limit 3. What is total?',cau3(hoiH('list'),460,['3 displayed','8 left','10 matched'],2,'cuongmini/nghi'), 2);
them('trang','Khoanh phần được xem',[
'Mình chia mười đơn khớp thành ba phần, bạn xem phần nào được đưa lên trang nhé.',
'{1}Hai đơn đầu bỏ qua, {2}ba đơn tiếp theo nằm trên trang, {3}còn năm đơn cuối để lần sau xem.',
'Giờ nhìn lại bản mô tả trang, chỗ chứa {a}các dòng đang xem nằm riêng với chỗ ghi tổng.',
'Khi thử trang khác, bạn giữ nguyên điều kiện tìm rồi so hai con số ấy nhé.'],
'The page moves while the match count stays put',
term(115,215,1020,447,'Page fields',m.lam,['class ParcelList(BaseModel):','    «x#a:items»: list[PublicParcel]','    total: int','    limit: int','    offset: int'])+note(1470,340,'total = 10',m.lam,66)+b(2,note(1470,536,'3 items',m.luc,65))+phan(130,750,1660,151,[['Skip 2',2,m.xam,1],['Show 3',3,m.luc,2],['5 later',5,m.lam,3]],{c:56}), 2);
them('mot','Theo dấu một đơn',[
'Để tra một đơn, bạn thử mã thiếu chữ số, rồi thử mã đúng dạng mà không có đơn.',
'Lần đầu phải báo sai dữ liệu, lần sau mới là không tìm thấy.',
'{1}Với mã có thật, bạn so thời điểm và loại sự kiện với dữ liệu mẫu.',
'{2}Việc cũ nhất đứng đầu, còn đơn mới tạo phải có {a}danh sách sự kiện rỗng.',
'Thiếu hẳn mục lịch sử thì chưa đạt, vì thiếu khác với rỗng.'],
'An empty history still has an events field',
term(105,252,814,510,'Event fields',m.lam,['class Event(BaseModel):',{b:1,s:'    at: str'},{b:1,s:'    kind: str'}])+note(1375,254,'SM- + 4 digits',m.lam,52)+truc(1060,506,670,[[.17,'Oldest'],[.79,'Latest']],{c:46})+b(1,bt('clock',1175,381,121,m.nau)+bt('clock',1590,381,121,m.lam))+b(2,md('a',note(1378,710,'New parcel    events: []',m.luc,54)))+note(960,892,'422 · Wrong format       404 · No match',m.nau,49), 3);
them('tao','Thử sát giới hạn',[
'Giờ đến dòng tạo đơn, mình thử sát hai đầu mỗi giới hạn, như lúc thử món ít đường nhất và nhiều đường nhất.',
'{1}Tên người nhận, điện thoại, địa chỉ và quận huyện đều có độ dài quy định trên hình.',
'{2}Mình còn phải chọn bưu cục và khai cân nặng {a}lớn hơn không, tối đa ba mươi kilôgam.',
'{3}Tiền thu hộ phải là số nguyên trong khoảng trên hình, nếu bỏ qua thì mặc định là không đồng.'],
'Try both ends of every new parcel limit',
note(960,267,'Required unless a default is shown',m.nau)+b(1,note(500,424,'receiver   1–80',m.lam)+note(1380,424,'phone   8–15',m.lam)+note(500,558,'address   3–120',m.lam)+note(1380,558,'district   2–40',m.lam))+b(2,note(500,704,'depot   HN, HUE, SG',m.luc,52)+md('a',note(1380,704,'0 < weight_kg ≤ 30',m.luc)))+b(3,note(960,872,'cod   0–20,000,000 VND · default 0',m.nau)), 4);
them('cuoc','Tự tính trước khi so',[
'Trước khi gửi đơn hợp lệ, mình ghi cước dự kiến vào sổ để khỏi bị con số máy trả về thuyết phục.',
'{1}Phí ban đầu là mười lăm nghìn đồng, rồi cộng ba nghìn đồng cho mỗi {a}kilôgam tròn.',
'{2}Bạn thử hai mức cân lẻ trên hình, tự tính rồi đối chiếu với dòng đơn vừa tạo.',
'{3}Mình kiểm trạng thái đang chờ và địa chỉ tra đơn. Ngày hẹn phải cách ngày gốc của bài đúng ba ngày.'],
'Predict the fee before sending the parcel',
page('POST /v1/parcels')+b(1,md('a',note(960,480,'15,000 VND + 3,000 per full kg',m.lam)))+b(2,note(960,642,'0.4 kg    ·    2.5 kg',m.nau,62))+b(3,note(960,801,'201    ·    Location    ·    waiting    ·    TODAY + 3 days',m.luc,49)), 4);
them('doan2','Lần gửi bị từ chối',[
'Mình gửi một đơn hợp lệ, một đơn thiếu số điện thoại rồi một đơn hợp lệ nữa, không ai khác tạo đơn lúc đó.',
'Số cuối bằng số đầu cộng một, cộng hai hay dùng lại số đầu?',
'Dừng video và đoán nhé.|2.6',
'{1}Cộng một thôi, vì lần bị từ chối không lưu đơn và cũng không được tiêu mất mã.',
'Cộng hai nghe hợp lý nếu cứ mỗi lần bấm gửi mình lại phát một số.'],
'Valid, rejected, valid. Which number comes last?',cau3(hoiH('hash'),460,['First + 1','First + 2','First again'],0,'reviewer/nghi'), 4);
them('huy','Huỷ rồi tra lại',[
'Khi tạo đơn, mình lấy số lớn nhất từng cấp cộng một, kể cả khi đơn mang số lớn nhất đã bị huỷ.',
'{1}Chỉ đơn đang chờ mới được huỷ và khi thành công thì phần thân trả về phải rỗng.',
'{2}Tra lại đúng mã ấy, mình phải nhận thông báo không tìm thấy.',
'{3}Mình tạo tiếp một đơn để chắc rằng máy {a}không cấp lại mã vừa huỷ.',
'{4}Còn nếu đơn đã lên xe thì yêu cầu huỷ xung đột với trạng thái hiện tại.'],
'Cancellation removes the parcel but reserves its code',
tt([['Tester','search'],['API','server',m.nau]],[[1,2,'DELETE waiting parcel',1],[2,1,'204 · no body',1,{tra:true}],[2,1,'Lookup again · 404',2,{tra:true,m:m.nau}],[2,1,'Next creation · new code',3,{tra:true,mk:'a'}],[2,1,'Cancel on truck · 409',4,{tra:true,m:m.do}]],{c:46}), 5);
them('kexau','Đừng chép lại dữ liệu',[
'Có người cố tình nhét dữ liệu riêng vào ô sai để xem trang báo lỗi có chép nguyên văn ra ngoài không.',
'{1}Mình thử gửi nhiều mục sai, thiếu hoặc lạ cùng lúc, rồi tìm tên từng mục và lời giải thích tương ứng.',
'{2}Cả phần giải thích chung lẫn danh sách lỗi đều {a}không được nhắc lại giá trị đã gửi.',
'{3}Nếu phần thân không phải JSON, máy cũng phải từ chối mà không cấp mã đơn.'],
'Name every bad field without quoting its value',
(()=>{const S=sodo();return S.nut('form',405,439,'Bad input',{w:524,h:248,c:60,ic:'file-text',m:m.nau})+b(1,S.nut('err',1400,439,'field + message',{w:712,h:248,c:58,ic:'list',m:m.lam})+S.day('form','err',{t:'422',c:54}))+b(2,md('a',note(960,688,'No submitted values in detail or errors',m.do)))+b(3,note(960,857,'Non-JSON body    →    422    ·    No code used',m.nau,54))})(), 5);
them('loi','Cùng một kiểu từ chối',[
'Vẫn ở trang thử lỗi, bạn thử đi nhầm đường rồi thử dùng sai cách gọi trên một đường có thật.',
'{1}Cả hai lần, mình cần cùng kiểu nội dung báo lỗi và đủ ba mục như trên hình.',
'{2}Con số trong thân phải khớp mã trả về, còn khi dùng sai cách gọi thì phải giữ {a}danh sách cách gọi được phép.',
'Mình cũng đọc lời giải thích để xem máy có nói rõ lý do từ chối không.'],
'Even unknown paths need the same problem format',
term(116,260,840,525,'Common problem fields',m.nau,['class Problem(BaseModel):',{b:1,s:'    title: str'},{b:1,s:'    status: int'},{b:1,s:'    detail: str'}])+b(1,note(1380,363,'application/problem+json',m.lam,49)+note(1380,523,'404 · Unknown path',m.nau,54))+b(2,note(1380,680,'405 · Wrong method',m.do,54)+md('a',note(1380,838,'Keep Allow',m.luc,64))), 5);
them('nhan','Thử đúng lúc bận',[
'Đến hai dòng cuối, mình thử cùng lúc, vì sổ còn đòi quán trả lời kịp ngay giữa lúc bận nhất.',
'{1}Trước tiên đối chiếu mã đơn và nhãn vận chuyển với kết quả từ hàm tạo nhãn có sẵn.',
'{2}Trong khi in ba mươi nhãn, mình hỏi sức khoẻ máy chủ, câu trả lời phải về trong {a}một giây.',
'Đợi in xong mới hỏi thì mình vừa bỏ qua đúng lúc cần thử nhất.'],
'Check health while 30 labels are printing',
note(480,272,'GET parcel label',m.lam)+b(1,note(480,412,'code + label',m.luc))+b(2,lo(123,519,712,300,30,30,m.lam,{cot:10})+note(480,900,'30 labels in progress',m.lam,48)+dongho(1360,519,222,1,'1 s',m.luc,{mk:'a',p:'Health deadline',c:94,cp:56})+note(1360,918,'200    ·    ok: true',m.luc,48)), 6);
them('giay','So cả bản mô tả',[
'Bạn đặt bản mô tả tự sinh cạnh sổ thử, như thể sắp giao sổ cho người chưa từng vào quán.',
'{1}Đường nào trả nội dung khi thành công thì cần mô tả đủ tên các mục. Riêng huỷ thành công thì không có thân.',
'{2}Cả ba đường nhận mã đơn cần ghi trường hợp không tìm thấy, {3}riêng đường huỷ còn phải nêu {a}lỗi xung đột.',
'Chạy đúng rồi mà quên ghi, bên viết trang vẫn có thể bị bất ngờ.'],
'OpenAPI should cover success and expected failures',
note(960,276,'/openapi.json',m.lam,70)+b(1,note(960,414,'Describe response fields · 204 has no body',m.luc))+['Lookup','Cancel','Label'].map((t,i)=>note(415+545*i,561,t,m.xam)+b(2,note(415+545*i,700,'404',m.nau,73))).join('')+b(3,md('a',note(960,850,'409',m.do,76))), 6);
them('cty','Đổi người chấm',[
'Khi bàn giao cho đồng đội, mình đưa cả kết quả máy chấm lẫn phần luật để người khác đọc riêng.',
'{1}Mười ba nhóm câu hỏi, mỗi nhóm năm điểm, nhân lên được {a}sáu mươi lăm điểm.',
'{2}Người đọc dành mười lăm điểm cho khả năng thử riêng luật cước, mã và huỷ đơn mà không cần gọi qua mạng.',
'{3}Cách đặt tên và bỏ dòng thừa được năm điểm, {4}còn mười lăm điểm nằm ở nửa trang bạn tự viết.'],
'The automated checks are only part of the score',
note(960,307,'13 groups × 5 points',m.lam,73)+phan(130,460,1660,174,[['65 automated',65,m.lam,1,'a'],['15 rules',15,m.luc,2],['5',5,m.nau,3],['15 notes',15,TIM,4]],{c:49})+b(3,note(960,811,'5 points · naming and clarity',m.nau)), 7);
them('sot','Trang trắng có thật',[
'Quay lại món trà không đường nhé, mình không thể biết vị của món chưa từng nếm, dù sổ đầy dấu đạt.',
'{1}Trong lần thử độc lập kể ở bài này, một AI cài mười sáu lỗi mà không xem bộ chấm.',
'{2}Bộ chấm lúc ấy bắt được mười một, tức là {a}bỏ sót năm.',
'Bộ chấm sau đó đã được bổ sung, nên mình không dùng lần thử ấy để đoán tỉ lệ bắt lỗi cho bài của bạn.'],
'An independent trial exposed five blind spots',
note(960,278,'Earlier independent trial',m.nau)+b(1,luoi(176,353,540,[[16,m.xam]],{cot:4,n:16})+note(1270,446,'16 faults introduced',m.xam))+b(2,luoi(176,353,540,[[11,m.luc],[5,m.do]],{cot:4,n:16})+note(1270,627,'11 detected',m.luc,65)+md('a',note(1270,815,'16 − 11 = 5 missed',m.do,60))), 7);
them('pv','Phỏng vấn',[
'“Bộ chấm cho em đủ điểm rồi, em còn thử gì nữa?”',
'{1}Dạ, em muốn biết khi {a}hai người cùng huỷ một đơn thì từng người nhận được gì và cuối cùng đơn còn không.',
'Em sẽ gửi hai yêu cầu cùng lúc, ghi cả hai câu trả lời rồi tra lại mã ấy.',
'{2}Nếu em nói máy chấm đủ rồi thì khỏi thử, em vẫn chưa trả lời được chuyện hai người cùng huỷ.'],
'“What would you test after a perfect score?”',pvH('users','Cancel twice at once, then look up the code','“The score is enough”',{c:51}), 8);
them('bt','Một buổi tối của bạn',[
'Bạn dành hai giờ cho bài này nhé, cứ bắt đầu bằng sáu đường trong sổ và sửa từ dòng đầu tiên chưa đạt.',
'{1}Chạy lại đến khi đủ sáu mươi lăm điểm, rồi {2}viết nửa trang về ba điều bộ chấm chưa thấy và cách bạn sẽ thử.',
'Ngoài chuyện cùng huỷ, bạn nghĩ thêm xem ai đang hỏi và điều gì xảy ra khi máy chủ khởi động lại.',
'{3}Cuối cùng, nhờ một người khác đọc nửa trang ấy.'],
'Finish the API and hand over your test notes',
nv('coder/viet',1520,950,485)+note(703,288,'120 minutes · six operations',m.nau,63)+['Run the checks · aim for 65/65','Half a page · 3 gaps and how to test','Ask someone to read it'].map((s,i)=>b(i+1,so(i+1,190,467+i*181,48,m.cam)+T(285,467+i*181,s,{a:'start',giua:true,c:54}))).join(''), 8);
them('tom','Ghi thêm vào sổ',[
'{1}Trước khi viết mã, mình ghi rõ điều người dùng có thể trông đợi, {2}rồi thử cả lần được nhận lẫn lần bị từ chối.',
'{3}Mình tách phần luật để người khác kiểm riêng và {4}chừa một trang cho những điều máy chưa hỏi.',
'Trang cuối giờ đã có món trà không đường rồi đấy.',
'Sang chương sau, nếu một điều kiện cần nhìn nhiều mục cùng lúc, mình kiểm riêng từng mục hay kiểm cả mẫu dữ liệu?'],
'Leave room for tests the marker never runs',tom4([['book-open','Contract','Start here',m.nau,m.nen],['search','Test','Both outcomes',m.lam,m.nenLam],['list','Rules','Test separately',m.luc,m.nenLuc],['pen','Add cases','Beyond points',m.cam,m.nenCam]],'coder/mung','Next · Validators'), 8);

// Nâng cỡ chữ phụ của cửa sổ mã và thẻ tóm tắt trong riêng bài này.
for (const {slide} of canh) {
  slide.than = slide.than.replace(/font-size="(?:38|40)"/g, 'font-size="44"');
}
