import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 2.5 — Lab 2: tờ sửa đơn hàng. Số lấy từ: goc/fa-2-5.vi.txt
export const meta = { so:'2.5', slug:'02-05-lab', web:'fa-2-5-lab', ten:'Lab 2: tờ sửa đơn hàng', en:'Lab 2: the change form of a parcel', chuong:CH[2], lienKet:[], icon:'🧵', moc:'Lab 2', sau:'3.1 · Depends căn bản',
  bar:[['shirt','Fitting'],['eye','Card'],['pencil','Edits'],['coins','Edge cases'],['shield','All or nothing'],['power','Startup'],['users','Review'],['flag','Hand in']],
  hoi:['Một ô sai thì những ô đúng được ghi chưa?', 'Chưa, thử vừa cả áo rồi mới may thật.', 'Đọc lại đơn để kiểm chứng.'] };

const chu=(x,y,s,mau=m.xam,c=60)=>T(x,y,s,{c,m:mau,giua:true});
const ao=(x,tam)=>'<g transform="translate('+x+' 280)"><path d="M-90 0 Q0 130 90 0 L300 95 L240 250 L175 225 V450 H-175 V225 L-240 250 L-300 95 Z" fill="#e7f2fa" stroke="#336791" stroke-width="9" stroke-linejoin="round"/><path d="M-237 70 L-180 220 M237 70 L180 220 M-170 415 H170" fill="none" stroke="'+(tam?m.nau:m.luc)+'" stroke-width="11" stroke-dasharray="'+(tam?'24 17':'none')+'"/></g>';

them('on', 'Đường chỉ lỏng', [
  'Khách vừa thử áo xong, mình thấy bạn thợ rút phăng cả đường chỉ ở tay áo.',
  'Mình còn đang tiếc công thì bạn thợ chỉ cho mình xem chỗ tay áo chưa vừa.',
  'Đường chỉ tạm ấy gọi là đường khâu lược.',
  'Trong bài thực hành này, bạn sẽ thử sửa một đơn hàng sao cho sai một chỗ thì đơn cũ vẫn nguyên vẹn.'],
  bia('Try the fit\nbefore sewing','Lab 2 · The parcel change form',bt('shirt',1450,350,245,m.lam)+nv('cuongmini/ngac',1450,940,425)));

them('luoc', 'Bàn thử áo', [
  'Khâu lược là dùng mũi thưa giữ tạm những phần định sửa để khách mặc thử cả chiếc áo.',
  '{1}Nếu một bên chưa vừa, bạn rút chỉ tạm ra, còn {2}khi mọi thứ đều ổn mới may đường chỉ chính thức.',
  'Ở Sao Mai, mình cũng muốn bạn tách rõ {a}lúc thử thay đổi với lúc ghi vào đơn.',
  'Khách có thể dặn nhiều việc trong cùng một lần gửi đấy.'],
  'Test the whole fit before the final seam', ao(500,true)+b(1,chu(500,840,'Temporary stitches',m.nau))+b(2,ten(840,510,1070,510)+ao(1420,false)+md('a',chu(1420,840,'Commit only if valid',m.luc))), 1);

them('duong', 'Nhận đề', [
  'Ở Sao Mai, mỗi ngày có ba mươi người gọi nhờ đổi số, hẹn giờ hoặc dặn cách giao khi vắng nhà.',
  'Trang cho khách tự sửa đang được bạn khác làm, phần bạn là viết hai đường cho trang ấy gọi.',
  '{1}Đường đọc trả về thẻ đơn, còn {2}đường sửa nhận yêu cầu thay đổi một phần rồi trả {a}thẻ sau khi sửa.',
  'Cả hai đều nhận mã gồm tiền tố trên hình và bốn chữ số.'],
  'Read a parcel, then request a partial change', tt([['Page','monitor'],['API','server']],[[1,2,'GET /v1/parcels/{code}',1],[2,1,'200 · current card',1,{tra:1}],[1,2,'PATCH /v1/parcels/{code}',2],[2,1,'200 · updated card',2,{tra:1,mk:'a'}],['ghi',1,'SM- + 4 digits',2]]), 1);

them('the', 'Đếm ô trên thẻ', [
  'Trước khi sửa, mình rủ bạn phác mặt thẻ mà khách sẽ nhận khi đọc thành công.',
  '{1}Ngoài mã và trạng thái, khách thấy người nhận, điện thoại, tiền thu hộ và tổng phải trả gồm cả phí giao.',
  '{2}Thêm ghi chú, khung giờ và cách xử lý khi vắng nhà là vừa {a}chín ô, ba ô cuối có thể là null.',
  'Ghi chú riêng của hãng cứ nằm trong xưởng nhé.'],
  'Return exactly nine public fields', term(115,240,770,660,'Python  ·  card excerpt',m.lam,['class Card(BaseModel):','    …',{b:1,s:'    code: str'},{b:1,s:'    status: str'},{b:1,s:'    receiver: str'},'    …']).replaceAll('font-size="40"','font-size="44"')+b(1,chu(1355,305,'code   status   receiver',m.lam,51)+chu(1355,455,'phone   cod   toPay',m.lam,51))+b(2,chu(1355,605,'note   window   ifAbsent',TIM,51)+md('a',chu(1355,810,'9 public fields',m.luc))), 2);

them('che', 'Nhận ra số của mình', [
  'Riêng ô điện thoại, bạn thử đứng lùi lại xem khách cần thấy bao nhiêu để nhận ra số của mình.',
  '{1}Một số có mười chữ số, mình giữ lại ba chữ số cuối.',
  '{2}Lấy mười trừ ba còn bảy, vậy phần đầu phải hiện đúng {a}bảy dấu sao.',
  'Bạn kiểm cả thẻ đọc lẫn thẻ trả về sau khi sửa nhé. Coi chừng thẻ đầu che kỹ mà thẻ sau lộ nguyên số.'],
  'Reveal only the final three digits', chu(960,305,'10 phone digits',m.lam)+phan(160,440,1600,195,[['*   *   *   *   *   *   *',7,m.nau,2,'a'],['Last 3',3,m.luc,1]],{c:66})+b(2,chu(960,820,'10 − 3 = 7 hidden',m.nau,76)), 2);

them('sau', 'Phần được sửa', [
  'Đến lượt khâu lược, bạn chỉ được đụng vào sáu chỗ trên chiếc áo này thôi.',
  '{1}Tên người nhận, số điện thoại và tiền thu hộ được thay nhưng không được xoá.',
  '{2}Ghi chú, khung giờ và lời dặn khi vắng nhà thì {a}được xoá bằng cách gửi null.',
  'Cả sáu ô đều có thể bỏ qua, nên cứ thấy thiếu là bạn giữ nguyên phần cũ giúp mình.'],
  'Six fields can be omitted, only three can be cleared', chu(960,280,'Omit any field to keep it',m.lam)+b(1,chu(960,445,'Replace only',m.nau)+chu(960,575,'receiver     ·     phone     ·     cod',m.xam,65))+b(2,md('a',chu(960,745,'Replace or clear',m.luc))+chu(960,865,'note     ·     window     ·     ifAbsent',m.xam,65)), 3);

them('gon', 'Thử phần chữ', [
  'Mình đưa bạn hai mẩu chữ giống nhau, mỗi mẩu toàn dấu cách, một để làm tên, một để làm ghi chú.',
  '{1}Sau khi cắt khoảng trắng hai đầu, tên chẳng còn ký tự nào nên không đạt mức tối thiểu là một.',
  '{2}Nhưng với ghi chú, chính kết quả ấy lại mang nghĩa {a}xoá lời cũ.',
  'Nếu còn chữ ở giữa, bạn nhớ giữ khoảng cách giữa các từ trong tên nhé.'],
  'Trim the edges before checking the length', (()=>{const S=sodo();return S.nut('a',420,560,'Spaces only',{w:590,h:300,ic:'scissors',c:62})+b(1,S.nut('n',1480,375,'Reject',{w:595,h:240,c:69,m:m.do})+S.day('a','n',{t:'receiver',c:50}))+b(2,S.nut('m',1480,760,'Clear note',{w:595,h:240,c:64,m:m.luc,mk:'a'})+S.day('a','m',{t:'note',c:50,m:m.luc}))})(), 3);

them('dt', 'Nhìn sát đường may', [
  'Riêng số điện thoại thì có vài thứ ở giữa bạn lại được phép bỏ đi.',
  '{1}Bạn bỏ dấu cách, dấu chấm, gạch nối và ngoặc tròn rồi đổi đầu số quốc tế trên hình về số không.',
  '{2}Sau khi dọn phải còn đúng mười chữ số từ không đến chín, bắt đầu bằng không.','Thử xen một ký tự lạ xem hàm có tiện tay xoá luôn không.',
  'Nếu có thì đường may {a}đẹp quá mức cần thiết rồi đấy.'],
  'After cleanup: exactly 10 digits starting with 0', chu(960,280,'Allowed separators',m.nau)+b(1,chu(960,430,'Space    .    -    (    )',m.lam,78)+chu(960,610,'Leading +84   →   0',m.luc))+b(2,banner(755,165,'x','Reject other characters',m.do,{mk:'a'})), 3);

them('doan1', 'Chấm ở đâu', [
  'Khách gõ hai chấm năm dưới dạng chữ vào ô tiền thu hộ, mà mình biết đề cho dùng dấu chấm.',
  'Bạn nhận hai mươi lăm đồng, nhận hai đồng rưỡi hay từ chối?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Phải từ chối vì tiền tính bằng đồng nguyên, còn sau dấu chấm phân cách phải có đủ ba chữ số.',
  'Xoá dấu trước khi xem nhóm chữ số là mình vừa tự sửa giá hộ khách mất rồi.'],
  'Should the amount “2.5” pass?', cau3(hoiH('coins'),460,['25','2.5','Reject it'],2,'translator/nghi'), 4);

them('tien', 'Đặt sát hai mẫu thử', [
  'Bên cạnh một triệu hai trăm nghìn viết đúng nhóm, bạn đặt thêm một bản chỉ đổi dấu chấm thành dấu phẩy.',
  '{1}Bản thứ hai phải bị chặn dù trông cũng dễ đọc, còn dấu cách tách đúng nhóm thì được.',
  '{2}Thử thêm cả giá trị đúng trong cặp đúng sai, xem có bị tính nhầm thành {a}một đồng không.',
  'Mức trần mặc định của bài là hai mươi triệu đồng.'],
  'Test the closest invalid amount too', chu(960,280,'Default range: 0 to 20,000,000',m.lam)+b(1,chu(960,445,'1.200.000     ✓     1 200 000',m.luc,69)+chu(960,635,'1,200,000     ✗',m.do,69))+b(2,md('a',chu(960,845,'true   →   reject, even for 1 dong',m.do))), 4);

them('hen', 'Đủ cả hai đầu', [
  'Lời hẹn giao cũng cần thử cả cặp như hai tay áo, vì muốn đặt giờ thì khách phải gửi đủ hai đầu.',
  '{1}Với cấu hình mặc định, mỗi đầu là số nguyên từ bảy tới hai mươi mốt, viết thành chữ cũng không nhận.',
  '{2}Bạn đặt thử từ chín tới mười hai, rồi dịch giờ cuối lại gần cho tới khi {a}không đủ hai tiếng.',
  'Lúc ấy lỗi thuộc về cả khung giờ nhé.'],
  'Both hours must fit the delivery window', term(110,225,1700,305,'Python  ·  window fields',m.lam,['class Window(Form):',{b:1,s:'    begin: Hour'},{b:1,s:'    end: Hour'}]).replaceAll('font-size="40"','font-size="44"')+truc(210,705,1500,[[0,'7'],[2/14,'9'],[5/14,'12'],[1,'21']],{c:48})+b(1,ten(425,625,745,625,{m:m.luc}))+b(2,md('a',chu(960,880,'9 to 12 passes. Under 2 hours fails the window check.',m.do,56))), 4);

them('vang', 'Giao cho ai', [
  'Đến lời dặn khi vắng nhà, mình muốn bạn thử nhờ người bảo vệ nhận, hẹn ngày mai, rồi nhờ hàng xóm.',
  '{1}Chỉ lựa chọn cuối mới cần cả tên và số nhà, nên bạn thử bỏ mỗi số nhà xem sao.',
  '{2}Đúng ra khách chỉ phải đọc {a}một lỗi trỏ tới ô còn thiếu trong lời dặn.',
  'Hai lựa chọn không dùng tới cứ để yên, đừng bắt cả khu phố cùng khai tên nhé.'],
  'The absence choice decides which details matter', (()=>{const S=sodo();return S.nut('a',370,540,'ifAbsent',{ic:'house',c:60,w:475,h:315})+S.nut('b',1360,320,'guard   ·   tomorrow',{w:815,h:182,c:55})+S.day('a','b')+b(1,S.nut('n',1360,610,'neighbour',{w:815,h:230,c:52,p:'Name but no house',cp:46,m:TIM})+S.day('a','n'))+b(2,md('a',chu(1130,865,'1 error: ifAbsent.house',m.do)))})(), 4);

them('doan2', 'Rút đường chỉ nào', [
  'Khách viết ghi chú mới rất rõ, nhưng khung giờ gửi cùng lại ngắn quá.',
  'Bạn lưu ghi chú trước, tự kéo dài giờ giao cho đủ, hay giữ nguyên cả đơn?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Giữ nguyên cả đơn nhé, vì khách gửi hai việc trong cùng một lần sửa và một việc chưa đạt.',
  'Nếu đã may thật tay bên này thì lúc thử hỏng tay bên kia, bạn phải ngồi tháo chỉ đấy.'],
  'A good note and a bad window. What sticks?', cau3(hoiH('shirt'),460,['Save the note','Extend the window','Keep the original'],2,'builder/ngac'), 5);

them('thu', 'Chưa đến lúc ghi', [
  'Bạn vẽ thử đường đi của tờ sửa trên giấy trước khi viết hàm nhé.',
  '{1}Mã phải đúng dạng, phần thân phải là một đối tượng JSON. Mọi ô phải hợp lệ rồi mới tìm đơn.',
  '{2}Không tìm thấy thì báo không có đơn. Có đơn nhưng trạng thái khác chờ thì báo xung đột.',
  '{3}Ngay cả tờ sửa trắng tinh cũng phải qua {a}bước kiểm trạng thái ấy.'],
  'Check the entire request before looking up the parcel', tt([['Request','file-text'],['Check','shield'],['Parcels','package']],[[1,2,'Code and body',1],[2,1,'422 if invalid',1,{m:m.do}],[2,3,'Find parcel',2],[3,2,'404 if absent',2,{m:m.do}],[3,1,'409 if not waiting, even for {}',3,{m:m.do,mk:'a'}]]), 5);

them('loi', 'Kiểm đường may bên trong', [
  'Trước khi thử lần sửa thành công, mình muốn bạn cố tình gọi sai phương thức một lần.',
  '{1}Bạn so câu trả lời với lần gọi nhầm đường xem cả hai có đủ tiêu đề, mã trạng thái và lời giải thích không.',
  '{2}Nếu sai ở tờ sửa, mình còn cần một danh sách chỉ rõ {a}mỗi chỗ sai đúng một lần.',
  'Thử cả tình huống gửi dữ liệu mà phần thân chẳng phải một đối tượng nhé.'],
  'Keep one error format across routes',
  chu(960,300,'application/problem+json',m.lam)+b(1,chu(960,470,'405   ·   404   ·   409   ·   422',m.nau)+chu(960,635,'title     status     detail'))+b(2,md('a',chu(960,835,'422 on the form: field + message per error',m.do,53))), 5);

them('ghep', 'Đọc sau khi sửa', [
  'Đơn còn chờ và mọi đường khâu lược đều vừa thì giờ bạn mới may thật.',
  '{1}Thử gửi tiền thu hộ bảy mươi nghìn kèm yêu cầu xoá ghi chú, rồi đọc lại đúng mã đơn ấy.',
  '{2}Bạn cần nhìn thấy tiền mới, ghi chú là null và {a}điện thoại vẫn như cũ trên thẻ.',
  'Cuối cùng, so tổng phải trả với phí giao cộng tiền mới, vì một con số cũ ở đây cũng đủ làm khách gọi lại.'],
  'Read back a successful change', chu(960,285,'PATCH   ·   waiting parcel',m.lam)+b(1,chu(960,440,'{"cod": "70 000", "note": null}',TIM,64))+b(2,phan(135,575,1650,155,[['cod: 70000',1,m.luc],['note: null',1,m.luc],['Same phone',1,m.lam,0,'a']])+chu(960,865,'toPay = fee + 70000',m.nau)), 5);

them('kexau', 'Mũi chỉ thừa', [
  'Một người cố tình nhét thêm ô vào bên trong lời dặn, mong bạn chỉ kiểm những tên nằm ngoài cùng.',
  '{1}Cả cách viết có gạch dưới của ô dặn khi vắng nhà lẫn tên lạ trong khung giờ đều phải bị chặn.',
  '{2}Khi báo lỗi, chỉ rõ tên ô nhưng {a}đừng nhắc lại giá trị gửi tới.',
  'Có câu báo sẵn trích nguyên nhãn sai, nên bỏ phần dữ liệu gốc thôi chưa đủ đâu.'],
  'Reject extra fields even inside a nested form', (()=>{const S=sodo();return S.nut('c',1470,535,'422',{ic:'shield',p:'Unknown field',w:595,h:320,c:78,cp:50,m:m.do})+b(1,S.nut('a',455,350,'if_absent',{w:675,h:190,c:62})+S.nut('b',455,645,'Extra in window',{w:675,h:190,c:56})+S.day('a','c',{o2:-60})+S.day('b','c',{o2:60}))+b(2,md('a',chu(960,880,'Name the field, omit its value',m.luc)))})(), 5);

them('bat', 'Thử trước giờ mở', [
  'Còn một việc phải thử ngay trước lúc mở xưởng, khi chưa có khách nào gửi yêu cầu.',
  '{1}Bạn chạy chương trình kiểm khởi động riêng với mặc định, rồi với mức trần tiền thu hộ viết thành một từ vô nghĩa.',
  '{2}Lần cuối, cho mở lúc hai mươi giờ mà vẫn đóng lúc hai mươi mốt giờ.',
  'Bạn đối chiếu xem máy có từ chối cả hai lần sai, kể cả khi {a}từng giờ đứng riêng vẫn hợp lệ không.'],
  'Try startup separately from HTTP checks', term(115,225,1690,410,'Python  ·  startup probe',m.lam,['    done = subprocess.run(','        …',{b:1,s:'        env=os.environ | values,'},'        capture_output=True,','    )']).replaceAll('font-size="40"','font-size="44"')+b(1,chu(960,710,'Defaults: starts    ·    “many”: does not start',m.lam,54))+b(2,md('a',chu(960,850,'20 → 21   ·   does not start',m.do))), 6);

them('cty', 'Thoả thuận với trang web', [
  'Bạn làm trang đặt hàng không ngồi cạnh để nhìn từng lần mình chạy thử đâu.',
  '{1}Hai bên cùng mở bản mô tả API, đếm chín ô trả về ở cả hai đường và sáu ô có thể gửi để sửa.',
  '{2}Bạn xem thêm bản mô tả có cho xoá nhầm tiền thu hộ không, rồi đối chiếu các lỗi đã hẹn.',
  'Bộ chấm có hỏi tới {a}bản mô tả ấy, nên đừng chờ tới hôm bàn giao mới mở nhé.'],
  'The API description must match both endpoints', md('a',chu(960,270,'/openapi.json',m.lam))+b(1,muc(190,440,1540,'GET and PATCH responses',1,'9 fields',{c:51,h:75})+muc(190,650,1540,'PATCH request',6/9,'6 fields',{c:51,h:75,m:TIM}))+b(2,chu(960,865,'GET: 404    ·    PATCH: 404, 409',m.nau,54)), 7);

them('pv', 'Bộ chấm thấy gì', [
  '“Bộ chấm cho đủ bảy mươi điểm rồi, em dám cho khách dùng chưa?”',
  '{1}“Em còn muốn biết ai có quyền sửa đơn và điều gì xảy ra khi {a}hai thẻ trình duyệt cùng sửa ghi chú.”',
  '“Em sẽ thử xem người sửa trước có biết lời dặn vừa bị ghi đè không.”',
  '{2}Nếu bảo đủ điểm là đã thử hết, mình giao luôn việc của người đọc cho bộ chấm mất rồi.'],
  '“Does a perfect HTTP score prove it works?”', pvH('users','Who wins if two tabs edit?','“Full marks cover it”'), 7);

them('bt', 'Bàn giao', [
  'Bạn có hai tiếng thực hành, mình gợi ý chia việc theo những gì bạn sẽ đem ra đối chiếu.',
  'Trước hết dựng hai đường rồi chạy đủ mười bốn nhóm kiểm, mỗi nhóm năm điểm.',
  'Tiếp theo thử ba cấu hình khởi động, mong thấy một lần chạy được và hai lần bị chặn.',
  'Cuối cùng viết nửa trang về những gì máy chưa kiểm, nhờ một người đọc và xem giúp có luật nào viết lặp không nhé.'],
  'Hand in more than the HTTP score', viec('Lab 2   ·   120 minutes',['HTTP checks: 14 × 5 = 70 points','Startup: one start, two refusals','Review the rules and half a page'],'coder/viet'), 8);

them('tom', 'Thử cả chiếc áo', [
  'Mình đã hiểu vì sao bạn thợ chẳng tiếc đường chỉ lược sau lần thử áo rồi.',
  '{1}Chỉ thử đúng phần được sửa, {2}kiểm cả chiếc áo trước khi may thật, rồi {3}xem lại mặt thẻ mà khách nhận.',
  '{4}Phần máy chưa chấm thì mình nhờ người khác đọc cùng.',
  'Nhưng khi cả đường đọc lẫn đường sửa đều cần tìm đơn, làm sao để viết việc chung ấy một lần với Depends?'],
  'What must be true before the final seam?', tom4([['pencil','Scope','Allowed edits',m.lam,m.nenLam],['shirt','Fit','Check all first',m.cam,m.nenCam],['eye','Card','Read it back',m.luc,m.nenLuc],['users','Review','Beyond tests',m.do,m.nenDo]],'coder/mung','Next: Depends').replaceAll('font-size="38"','font-size="44"'), 8);
