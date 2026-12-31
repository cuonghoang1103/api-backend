import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 1.1 — Tra một bàn hay cả quán? Số lấy từ: goc/fa-1-1.vi.txt, mục 1–4 và lab.
export const meta = {so:'1.1',slug:'01-01-path-query',web:'fa-1-1-path-query',ten:'Tham số path và query',en:'Path and query parameters',icon:'🔎',moc:'Tra đơn',sau:'1.2 · Body request với Pydantic model',chuong:CH[1],
bar:[['search','Lookup'],['map-pin','Path'],['list','Query'],['hash','Values'],['route','Order'],['eye','Silent errors'],['shield','Access'],['flag','Your turn']],lienKet:[],hoi:['Gõ thừa một chữ ở tên tham số lọc kho thì sao?','Có thể vẫn đếm thành công.','Nhưng lại đếm tất cả các kho.']};
const L=(x,y,t,mau=m.xam,c=60)=>T(x,y,t,{m:mau,c,giua:true});
const desk=sodo(), route=sodo();
const slip=(x,t,s,col)=>hop(x,280,700,540,{v:col,day:7})+bt('coffee',x+350,405,150,col)+L(x+350,565,t,col,70)+'<path d="M'+(x+30)+' 640h640" stroke="'+col+'" stroke-dasharray="15 12" stroke-width="5"/>'+L(x+350,730,s);
const recap=(D)=>tom4(D,'coder/mung','Next: body').replaceAll('font-size="38"','font-size="44"');

them('on', 'Đếm hộ bàn này', [
  '“Bàn mình gọi bao nhiêu ly rồi bạn?”',
  'Bạn trực quầy nhìn màn hình rồi hỏi lại xem mình có đi cùng cả trường không.',
  'Mình chỉ ngồi với mấy người bạn, mà máy vừa đếm hết ly của cả quán.',
  'Cùng lần theo câu hỏi gửi tới máy để biết cách tra đúng một đơn và lọc đúng những đơn mình cần nhé.'],
  bia('Which\ntable?', 'Path and query parameters',bt('coffee',1440,350,230,m.cam)+nv('buddy/ngac',1440,945,420)));

them('hai', 'Hai kiểu hỏi', [
  'Bạn thử đứng bên trong quầy một lát nhé.',
  'Khi mình chìa cuống phiếu số ba, bạn tìm đúng lần gọi món mang số ấy.',
  '{1}Còn khi mình chỉ vào {a}bàn số ba, bạn gom mọi lần gọi món của cả bàn, dù mình đã ra quầy mấy lượt.',
  'Vẫn một con số mà lúc thì chọn một phiếu, lúc lại lọc cả tập.'],
  'A ticket number and a filter do different jobs', slip(150,'Ticket 3','One order',m.lam)+b(1,md('a',slip(1070,'Table 3','All matching orders',m.luc))), 1);

them('ma', 'Chỗ điền mã', [
  'Ở hãng giao hàng giả định Sao Mai Express, mỗi đơn cũng có một mã như số in trên cuống phiếu.',
  'Trong địa chỉ tra đơn, mình chừa một chỗ giữa hai dấu ngoặc nhọn rồi đặt tên cho chỗ ấy.',
  '{1}Người gửi thay cả phần trong ngoặc lẫn dấu ngoặc bằng {a}mã cần tra.',
  'Giá trị nằm ngay trên đường dẫn như vậy gọi là tham số path.'],
  'The path holds the parcel code', desk.nut('p',410,525,'/parcels/{code}',{w:590,c:58,h:300,ic:'package',m:m.lam})+b(1,desk.nut('q',1490,525,'SM-9999',{w:520,c:68,h:300,ic:'ticket',mk:'a',m:m.nau})+desk.day('p','q')+L(960,845,'/parcels/SM-9999',m.lam,76)), 2);

them('dang', 'Sai ở đâu', [
  'Ở Sao Mai, mã đơn bắt đầu bằng hai chữ cái cố định, một dấu gạch nối rồi bốn chữ số.',
  '{1}Trong bài thử, chỉ gửi bốn chữ số thì bị báo sai dạng ngay trước khi tìm.',
  '{2}Mã bên dưới qua được bước ấy, nhưng tra trong dữ liệu lại {a}không thấy đơn.',
  'Một bên cần sửa cách viết, bên kia cần kiểm lại mình đang tìm đơn nào.'],
  'Check the format before looking up the code', tt([['Caller','user'],['Format','scan',m.nau],['Parcels','package',m.luc]],[[1,2,'2001'],[2,1,'422 · bad format',1,{m:m.do,tra:true}],[1,2,'SM-9999',2],[2,3,'Look up code',2],[3,1,'404 · not found',2,{tra:true,m:m.nau,mk:'a'}]]), 2);

them('loc', 'Lọc cả tập', [
  'Giờ mình cần gom cả tập như lúc hỏi theo bàn, vì kho Huế muốn xem những đơn đang chờ.',
  'Hai tên đang hiện trong hàm không nằm trong ngoặc nhọn trên đường dẫn.',
  '{1}Ở đây mình gửi {a}mã kho và trạng thái sau dấu hỏi trong địa chỉ, mỗi tên đi cùng một giá trị.',
  'Người ta gọi chúng là tham số query.',
  '{2}Lọc đồng thời cả hai điều kiện thì còn đúng hai mã trên hình.'],
  'Query parameters narrow the list', term(110,240,1090,600,'Python',m.lam,['@app.get("/parcels")','def find(','    «v#a:depot»: Depot | None = None,','    status: str | None = None,','    …','):','    …'])+b(1,L(1510,360,'?depot=HUE',m.lam,54)+L(1510,465,'&status=waiting',m.lam,51))+b(2,L(1510,655,'SM-2016',m.luc,65)+L(1510,760,'SM-2086',m.luc,65)), 3);

them('tran', 'Tờ ghi chú', [
  'Nếu danh sách dài quá, người trực kho chỉ muốn xem vài mã đầu.',
  'Mình khai số mã tối đa cần lấy là số nguyên, ai không nói gì thì lấy nhiều nhất mười mã.',
  '{1}Để giới hạn số mã trả về mỗi lượt, mình gắn thêm {a}ghi chú cho kiểu bằng Annotated.',
  'FastAPI đọc điều kiện trong Query và chỉ nhận giới hạn từ một đến năm mươi, kể cả hai đầu.'],
  'A limit controls how many codes come back', L(960,285,'limit  ·  integer',m.lam,78)+muc(210,475,1500,'Default',10/50,'10 of 50',{c:54,h:110,m:m.lam})+b(1,md('a',L(960,750,'Annotated   ·   Query(ge=1, le=50)',m.nau,66))+L(960,880,'Minimum 1     /     Maximum 50',m.luc,52)), 3);

them('dem', 'Còn ngoài trang', [
  'Bỏ cả hai bộ lọc rồi xin ba mã, sao kết quả lại ghi tìm thấy một trăm hai mươi đơn?',
  'Hàm đếm trước khi cắt danh sách.',
  '{1}Lấy một trăm hai mươi trừ ba, còn {a}một trăm mười bảy đơn nằm ngoài phần gửi về.',
  '{2}Nhờ vậy người trực kho nhìn ba mã đầu vẫn biết còn bao nhiêu đơn chưa xem, khỏi tưởng sắp được về sớm.'],
  'The count includes codes beyond the cut', L(960,295,'120 matches  ·  limit 3',m.lam,74)+phan(160,430,1600,165,[['',3,m.luc],['117 outside the list',117,m.lam,1]])+b(1,md('a',L(960,730,'120 − 3 = 117',m.nau,86)))+b(2,L(960,878,'SM-2001      SM-2002      SM-2003',m.luc)), 3);

them('sai', 'Sửa cùng lúc', [
  'Còn nếu gõ sai mã kho thì sao?',
  'Mình dùng StrEnum để tạo kiểu Depot, liệt kê các mã kho hợp lệ, trong đó có {a}Huế.',
  '{1}Bài thử gửi mã ngoài danh sách, {2}lại xin tới một nghìn dòng.',
  'Máy báo cả hai vị trí sai nên mình sửa một lượt, khỏi chơi trò đoán lỗi tiếp theo.'],
  'One reply points to both invalid values', term(100,240,720,610,'Allowed depots',m.lam,['class Depot(StrEnum):','    HN = "HN"','    «v#a:HUE = "HUE"»','    SG = "SG"'])+b(1,o2(900,260,890,210,'depot=DN','HN, HUE or SG',m.do,{cp:48}))+b(2,o2(900,520,890,210,'limit=1000','Maximum 50',m.do,{cp:48})+L(1345,850,'422  ·  2 errors',m.do)), 3);

them('doan1', 'Năm phẩy không', [
  'Địa chỉ mang toàn chữ, vậy chuyện gì xảy ra khi hàm cần một số nguyên?',
  'Với năm phẩy không và năm phẩy năm, bạn chọn loại cả hai, chỉ nhận số đầu, hay làm tròn cả hai?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Chỉ số đầu được nhận vì bỏ phần lẻ bằng không vẫn giữ nguyên giá trị.',
  'Số còn lại sẽ đổi giá trị nếu làm tròn nên bị từ chối.'],
  'Which strings can become integers here?', cau3(truc(400,290,1120,[[.25,'5.0',m.lam],[.75,'5.5',m.lam]],{c:72}),465,['Neither','Only 5.0','Both, after rounding'],1,'tutor/nghi'), 4);

them('rong', 'Bỏ hẳn hay gửi rỗng', [
  'Nhìn thêm dòng khai số trong hàm thử nhé.',
  '{1}Nếu không gửi tên tham số này, hàm dùng số {a}không làm giá trị mặc định.',
  '{2}Nếu gửi tên tham số mà để trống giá trị, máy lại phải đổi một chuỗi rỗng thành số.',
  'Đổi không được nên máy báo lỗi, dù mình nhìn vào cứ thấy cả hai bên đều chẳng viết số nào.'],
  'An empty string still counts as input', term(160,235,1600,390,'Python',m.lam,['@app.get("/echo")','def echo(','    number: int = «v#a:0»,','    …','):'])+b(1,L(520,775,'Omitted  →  default 0',m.luc,59))+b(2,L(1400,775,'number=  →  422',m.do,59)), 4);

them('ds', 'Lặp tên', [
  'Quay lại trạng thái, mình thử một hàm khác có thể nhận nhiều lựa chọn.',
  '{1}Muốn nhận {a}hai phần tử riêng, người gọi viết tên tham số hai lần, mỗi lần kèm một trạng thái.',
  '{2}Dấu phẩy trông gọn hơn nhưng lại nằm nguyên trong một chuỗi duy nhất.',
  '{3}Mình dùng Query để đọc danh sách từ địa chỉ. Thiếu ghi chú ấy, FastAPI chờ danh sách ở phần thân yêu cầu.'],
  'Repeat the name for each list item', bang2(['Query string','List received'],[['status=waiting&status=lost',"['waiting', 'lost']",m.luc,'a'],['status=waiting,lost',"['waiting,lost']",m.nau]],{tu:1,c:49,cao:480,chia:[.55,.45]})+b(3,banner(765,155,'list','Query() reads this list from the URL',m.lam)), 4);

them('doan2', 'Ai nhận trước', [
  'Quầy có thêm cách hỏi những đơn trễ, dùng một chữ cố định đúng chỗ vẫn điền mã.',
  'Nếu đường nhận mã bất kỳ được viết trước, đường cố định thắng, máy báo trùng, hay đường nhận mã thắng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Đường nhận mã thắng vì máy dừng ở đường khớp đầu tiên, dù nhìn bằng mắt thì dòng sau có vẻ hợp hơn hẳn.'],
  'Which route handles the word late?', cau3(L(960,270,'1   /parcels/{code}',m.lam)+L(960,382,'2   /parcels/late',m.nau),475,['The fixed route','A tie causes an error','The code route'],2,'researcher/nghi'), 5);

them('thu', 'Đổi thứ tự', [
  'Đây là hai đường trong bản thử, chỗ nhận {a}mã đơn chỉ đòi một chuỗi chữ.',
  '{1}Máy vui vẻ báo thành công và nhắc lại chính chữ mình dùng để hỏi đơn trễ.',
  'Nếu kiểm thêm dạng mã như lúc đầu, máy sẽ báo sai dạng ngay trên đường đã chọn, chẳng tìm tiếp đâu.',
  '{2}Bởi vậy mình chuyển đường cố định lên trước đường nhận mã.'],
  'Route selection comes before value checks', term(100,230,1040,660,'Python',m.lam,['@app.get("/parcels/«v#a:{code}»")','def one_parcel(code: str):','    …','@app.get("/parcels/late")','def late():','    …'])+b(1,L(1480,350,'200 OK',m.nau,76)+L(1480,465,'Captured “late”',m.nau,56))+b(2,mt(1480,705,1480,545,'',m.luc)+L(1480,800,'Move /late up',m.luc,56)), 5);

them('go', 'Thừa một chữ', [
  'Nhưng có lần mình chọn đúng đường đếm mà vẫn gặp chuyện như ở quầy nước.',
  '{1}Gõ đúng tên bộ lọc kho thì dữ liệu mẫu có hai mươi mốt đơn ở Huế.',
  '{2}Thêm một chữ vào cuối tên tham số, con số nhảy lên {a}một trăm hai mươi.',
  'Hàm này bỏ qua tên lạ, coi như mình chẳng chọn kho nào, nên cả hai lần đều báo thành công.'],
  'One extra letter drops the depot filter', bieudo([['depot=HUE',21,'21',m.luc],['depott=HUE',120,'120',m.do,'a']],{tu:1,cao:475,c:56})+b(2,banner(780,145,'eye','Both requests return 200 OK',m.nau)), 6);

them('mac', 'Ai cho phép bỏ', [
  'Vì sao thiếu tham số lọc kho mà hàm vẫn đếm được?',
  '{1}Hàm trên có {a}giá trị mặc định, nên khi thiếu tham số, máy biết phải dùng gì thay vào.',
  '{2}Hàm dưới cũng cho phép giá trị đặc biệt tên là None trong phần khai kiểu, nhưng không đặt sẵn giá trị nào.',
  'Thử gọi mà bỏ tham số lọc kho thì máy báo thiếu ngay, chứ chẳng tự điền hộ mình.'],
  'A default makes omission possible', term(100,255,1150,560,'Python',m.lam,['def count(depot: str | None «v#a:= None»):','    …','def count_strange(depot: str | None):','    return count(depot)'])+b(1,L(1510,405,'May omit',m.luc,62))+b(2,L(1510,645,'422 · missing',m.do,54)), 6);

them('cty', 'Đối chiếu tại kho', [
  'Nếu phụ trách xếp ca cho kho Huế, bạn có muốn lấy số của cả công ty để chia việc không?',
  'Ở Sao Mai, mình sẽ nhờ người trực kho xác nhận phạm vi cần đếm.',
  '{1}Nhóm viết phần tra cứu lấy {a}số đơn riêng của Huế trong dữ liệu mẫu làm mốc, {2}rồi thử gõ sai tên tham số.',
  'Chỉ nhìn dòng báo thành công thì hai lần thử giống hệt nhau.'],
  'Check the count before planning a shift', tt([['Depot','warehouse'],['Team','users',m.nau],['API','server',m.luc]],[[1,2,'Hue only'],[2,3,'depot=HUE',1],[3,2,'21 parcels',1,{tra:true,mk:'a'}],[2,3,'depott=HUE',2],[3,2,'120 parcels',2,{tra:true,m:m.do}]]), 7);

them('kexau', 'Biết số phiếu', [
  'Mình quay lại cuống phiếu nhé.',
  'Đọc được số ngay sau số của mình đâu có nghĩa là được xem người kế bên gọi gì.',
  '{1}Kẻ xấu có thể lần theo các mã đơn liên tiếp, mã nào cũng vừa khít mẫu.',
  '{2}Ngoài việc giới hạn danh sách, mình phải kiểm {a}quyền xem từng đơn, kể cả khi mã hợp lệ.'],
  'A valid code proves nothing about ownership', route.nut('u',425,555,'Caller',{ic:'user',w:470,h:285,c:62})+b(1,route.nut('p',1460,380,'SM-2001',{ic:'package',w:530,h:245,c:58,m:m.lam})+route.nut('q',1460,740,'SM-2002',{ic:'lock',w:530,h:245,c:58,m:m.do})+route.day('u','p',{o1:-65})+route.day('u','q',{o1:65}))+b(2,md('a',L(440,845,'Check access',m.luc,58))), 7);

them('pv', 'Phỏng vấn', [
  'Người phỏng vấn hỏi, “Em đã cho phép None trong kiểu rồi, sao bỏ tham số lọc kho vẫn lỗi?”',
  '{1}Em sẽ xem tham số có {a}giá trị mặc định chưa, vì phần khai kiểu chỉ cho biết hàm nhận được giá trị nào.',
  '{2}Nếu em bảo cứ cho phép None là bỏ được tham số, mình thử ngay hàm thứ hai nhé.',
  'Lúc ấy máy sẽ hỏi mã kho trước cả người phỏng vấn.'],
  '“Why does a missing depot trigger an error?”', pvH('search','Check for a default','“The type allows None”',{c:53}), 7);

them('bt', 'Tra theo tài xế', [
  'Giờ bạn thử viết phần tra đơn theo tài xế, với mã bắt đầu bằng chữ cái trên hình rồi tới hai chữ số.',
  'Trước hết thử gửi mỗi một chữ số để xem máy chỉ lỗi ở đâu.',
  'Tiếp theo, lặp tên bộ lọc trạng thái và thay giới hạn, rồi so tổng tìm thấy với số mã nhận về.',
  'Cuối cùng, thử tài xế có mã hợp lệ nhưng chưa có đơn nào nhé.'],
  'Try the driver lookup', viec('Lab  ·  D01',['Check the driver code','Repeat the status key and change the limit','Try a driver with no parcels'],'coder/viet'), 8);

them('tom', 'Đúng bàn rồi', [
  'Ở quầy, {1}số phiếu chỉ một đơn như tham số đường dẫn. {2}Còn hỏi theo bàn thì dùng bộ lọc sau dấu hỏi.',
  '{3}Muốn bỏ qua một tham số truy vấn, mình đặt giá trị mặc định.',
  '{4}Khi hai đường có thể cùng khớp, mình đưa đường cố định lên trước.',
  'Nhưng nếu cần gửi cả tờ gọi món với nhiều dòng chi tiết, mình đặt tờ ấy ở đâu?'],
  'Which orders did we ask for?', recap([['ticket','Path','Pick one',m.lam,m.nenLam],['list','Query','Filter results',m.nau,m.nen],['hash','Default','May omit',m.luc,m.nenLuc],['route','Fixed first','Then variables',m.do,m.nenDo]]), 8);
