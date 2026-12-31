import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 8.3 — CORS cho frontend chạy trên trình duyệt. Số lấy từ: goc/fa-8-3.vi.txt
export const meta={so:'8.3',slug:'08-03-cors',web:'fa-8-3-cors',ten:'CORS cho frontend chạy trên trình duyệt',en:'CORS for a browser frontend',icon:'🖥️',moc:'Quyền đọc',sau:'8.4 · Giới hạn tần suất',chuong:CH[8],
bar:[['monitor','Screen'],['mouse-pointer-click','Cancel'],['send','Preflight'],['list','Permissions'],['bug','Errors'],['shield','Cookies'],['users','Setup'],['flag','Practice']],
hoi:['Không đọc được thì đơn còn nguyên chứ?','Có thể đơn đã bị huỷ.','Kiểm tra nhật ký trước khi gửi lại.'],lienKet:[['Web Security','cuongthai.com/courses/web-security','kexau']]};

them('on', 'Người giữ màn hình', [
  'Bạn đi cùng ghé mắt vào máy đọc thẻ lên tàu bay của mình thì màn hình vừa tắt.',
  'Nhân viên an ninh bảo đã nhận được câu trả lời, chỉ là chưa được phép cho người đi cùng xem.',
  'Mình chợt nhớ trang tra đơn cũng báo lỗi dù máy chủ đã trả lời.',
  'Mình sẽ tìm xem ai giữ kết quả và cách cho đúng trang đọc được.'
], bia('Who gets\nto read it?','CORS for a browser frontend',bt('scan-line',1430,325,260,m.lam)+nv('translator/ngac',1430,940,435)));

them('mat', 'Hai phía màn hình', [
  'Trong ví dụ sân bay này, bạn đi cùng nhờ người giữ màn hình hỏi giúp.',
  '{1}Nơi tra thẻ gửi kết quả về cho người giữ màn hình.',
  '{2}Nếu thiếu lời cho phép, người đi cùng vẫn {a}không nhìn thấy gì.',
  'Đặt trang web vào vai người nhờ hỏi, bạn sẽ thấy người có quyền che màn hình chính là trình duyệt.'
], 'Receiving a reply and showing it are separate',
  tt([['Page','file',m.nau],['Browser','monitor',m.lam],['API','server',m.luc]],[[1,2,'Ask',0,{}],[2,3,'Look up',1,{}],[3,2,'Result',1,{tra:1,m:m.luc}],[2,1,'Hidden',2,{rot:true,m:m.do,mk:'a'}]],{c:54}), 1);

them('nguon', 'So ba phần', [
  'Trình duyệt dựa vào đâu để nhận ra trang nào đang hỏi?',
  'Nó ghép {1}cách kết nối, tên máy và cổng thành một bộ, gọi là nguồn gốc của trang.',
  '{2}Hai tên trong bài thử cùng dẫn về một máy, nhưng chỉ cần phần tên khác là {a}nguồn đã khác.',
  'Bạn đổi riêng cổng cũng gặp chuyện tương tự.'
], 'An origin has three parts',
  T(960,285,'One machine',{c:66})+b(1,phan(150,365,1620,155,[['http',1,m.lam],['localhost',2,m.nau],['8000',1,m.lam]],{c:60}))+b(2,phan(150,590,1620,155,[['http',1,m.lam],['Loopback IP',2,m.do,0,'a'],['8000',1,m.lam]],{c:60})+T(960,890,'Different host → different origin',{c:60,m:m.do})), 1);

them('bon', 'Thử cùng trang', [
  'Mình mở cùng một trang qua từng tên để thử.',
  '{1}Khi cùng nguồn với dịch vụ, trang đọc được cả trạng thái đơn lẫn thông báo máy chủ gặp lỗi.',
  '{2}Đổi tên ở thanh địa chỉ, cả bốn lần thử đều báo {a}không lấy được dữ liệu.',
  'Nếu chỉ nhìn màn hình, mình dễ tưởng máy chủ vừa xin nghỉ nguyên ca.'
], 'Four identical errors hide different outcomes',
  bang2(['Page origin','What the page sees'],[['Same as API','200 delivered · 500 Internal Server Error',m.luc],['Other host','4 × Failed to fetch',m.do,'a']],{tu:1,c:55}).replaceAll('font-size="40"','font-size="44"'), 2);

them('doan1', 'Nút huỷ', [
  'Trong bốn lần báo lỗi có lượt gửi yêu cầu huỷ đơn đơn giản từ trang khác nguồn.',
  'Trình duyệt chặn trước khi gửi, gửi thẳng yêu cầu huỷ hay chỉ gửi câu hỏi xin phép?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Trình duyệt gửi thẳng yêu cầu huỷ tới máy chủ, rồi che câu xác nhận vì thiếu quyền đọc.',
  'May mà mình chưa nhanh tay bấm thêm lần nữa.'
], '“Failed to fetch”. Was the cancel request sent?',
  cau3(hoiH('mouse-pointer-click'),460,['Nothing sent','Cancel request sent directly','Only a preflight'],1,'builder/nghi'), 2);

them('huy', 'Tìm vết ở máy chủ', [
  'Để kiểm tra, mình tìm {1}{a}dòng huỷ trong nhật ký phía máy chủ.',
  'Đường này ghi trạng thái đã huỷ rồi mới trả chữ xác nhận.',
  '{2}Ngay cả lần chỉ đọc đơn, máy chủ cũng trả thành công mà trang vẫn không thấy kết quả.',
  'Màn hình tắt đâu có nghĩa là người tra thẻ chưa làm gì.'
], 'The cancellation reached the server',
  term(110,235,1700,375,'Cancel request',m.lam,['@app.post("/parcels/{code}/cancel")','def cancel(code: str):',{b:1,s:'    PARCELS[code]["status"] = "cancelled"'},{b:1,s:'    return "cancelled"'}])+b(1,md('a',T(960,740,'POST /parcels/SM-2020/cancel',{c:58,m:m.nau})))+b(2,T(960,875,'GET /parcels/SM-2001    ·    200 hidden',{c:58,m:m.do})), 2);

them('truoc', 'Hỏi trước', [
  'Lượt gửi lời dặn khác nguồn có khai loại nội dung là JSON.',
  '{1}Lần này trình duyệt hỏi trước xem có được gửi như thế không, gọi là preflight.',
  '{2}Máy chủ trong bản đầu báo không hỗ trợ cách hỏi ấy nên {a}lời dặn chưa hề tới nơi.',
  'Bạn có tìm cả buổi cũng chỉ thấy câu hỏi xin phép.'
], 'This cross-origin JSON POST needs a preflight',
  tt([['Browser','monitor',m.lam],['Server','server',m.nau]],[[1,2,'OPTIONS /notes',1,{}],[2,1,'405 Method Not Allowed',2,{tra:1,m:m.do}],['ghi',1,'No POST sent',2,{m:m.do,mk:'a'}]],{c:54}), 3);

them('luat', 'Ai thực thi', [
  'Vậy làm sao để người giữ màn hình biết được phép cho ai xem?',
  '{1}Máy chủ ghi nguồn được phép đọc vào phần đầu phản hồi, còn trình duyệt đối chiếu rồi mới cho trang đọc.',
  'Cách chia sẻ giữa các nguồn này gọi là CORS.',
  '{2}Chương trình trên một máy khác vẫn có thể gọi thẳng API, vì nó đâu nhờ {a}trình duyệt đọc hộ.'
], 'CORS is enforced by the browser',
  (()=>{const S=sodo();return S.nut('api',1480,565,'API',{loai:'app',w:460,h:240,c:68})+b(1,S.nut('b',450,370,'Browser',{loai:'web',p:'Checks permission',w:630,h:235,c:60,cp:46,mk:'a'})+S.day('api','b',{m:m.luc}))+b(2,S.nut('c',450,775,'Direct client',{ic:'terminal',p:'No browser check',w:630,h:235,c:58,cp:46,m:TIM})+S.day('c','api',{m:TIM}))})(), 3);

them('gan', 'Danh sách được phép', [
  'Giờ mình gắn lớp có sẵn của FastAPI sau các lớp tự viết để nó đứng ngoài các lớp ấy.',
  '{1}Trong cấu hình, mình chép đúng giá trị trình duyệt gửi lên, gồm cả cổng đang dùng.',
  '{2}Thêm {a}dấu gạch chéo ở cuối là mất khớp. Hàm đọc danh sách trong bài tập bắt lỗi đó ngay khi nạp cấu hình.',
  'Mình từng chăm chút cho địa chỉ trông đủ cả đường dẫn, hoá ra thừa đúng một nét.'
], 'Match the origin exactly',
  term(110,220,1700,425,'FastAPI',m.lam,['    app.add_middleware(','        CORSMiddleware,',{b:1,s:'        allow_origins=read_pages(text),'},'        …','    )'])+b(1,T(960,760,'http://localhost:8000    ✓',{c:60,m:m.luc}))+b(2,md('a',T(960,890,'http://localhost:8000/    mismatch',{c:58,m:m.do}))), 4);

them('doi', 'Hai chiều thông tin', [
  'Khớp tên rồi, mình còn phải tách hai chiều ở màn hình.',
  '{1}Chiều đi, trang muốn gửi thêm thông tin xác thực thì mình cho phép tên trường ấy.',
  '{2}Chiều về, dù máy chủ đã ghi thời gian chờ, trang muốn đọc được vẫn cần mình {a}mở cho xem trường đó.',
  'Muốn đọc cả mã yêu cầu thì mình cần thêm trường đó vào danh sách trên hình.'
], 'Sending a header and reading one differ',
  term(110,225,1700,325,'CORS options',m.lam,[{b:1,s:'        allow_headers=["authorization"],'},'        …',{b:2,s:'        «v#a:expose_headers»=["retry-after"],'}])+bt('monitor',235,760,160)+bt('server',1670,760,160)+b(1,mt(380,690,1530,690,'Authorization',m.lam,{dy:-50,c:50}))+b(2,mt(1530,905,380,905,'Retry-After',m.luc,{dy:-55,c:50})), 4);

them('nho', 'Giữ lời cho phép', [
  'Với ghi chú ban nãy, giờ máy chủ đã đồng ý cho gửi.',
  'Trình duyệt ghi nhớ quyền gửi chứ đâu cần học thuộc lời dặn của khách.', '{1}Trong ví dụ, thời hạn ghi nhớ là sáu trăm giây.',
  '{2}Chia cho sáu mươi, mình được {a}mười phút.',
  'Trong khoảng ấy, nếu quyền ấy vẫn áp dụng, trình duyệt có thể bỏ qua lượt hỏi trước.'
], 'The browser can remember a preflight result',
  term(120,220,1680,310,'Allowed preflight',m.lam,['    allow_methods=["GET", "POST"],','    allow_headers=["authorization"],',{b:1,s:'    max_age=600,'}])+b(1,T(960,635,'OPTIONS /notes    200',{c:54,m:m.luc}))+b(2,phan(160,695,1600,100,Array.from({length:10},(_,i)=>['60 s',1,i%2?m.lam:TIM]))+md('a',T(960,910,'600 / 60 = 10 min',{c:62}))), 4);

them('doan2', 'Đọc được ba lần', [
  'Giờ trang đã đọc được đơn và ghi chú, riêng lần làm máy chủ gặp lỗi vẫn bị báo thiếu quyền đọc.',
  'Mình nên mở cho mọi nguồn, xem nhật ký máy chủ hay tăng thời gian ghi nhớ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Xem nhật ký trước. Nếu lớp ngoài tạo phản hồi lỗi thì ngay cả nguồn được phép cũng có thể thiếu dòng cho đọc.'
], 'Only the crash is hidden. Where do you look?',
  cau3(hoiH('bug'),460,['Allow everyone','Inspect server logs','Remember permission longer'],1,'researcher/nghi'), 5);

them('loi', 'Đặt chỗ bắt lỗi', [
  'Nhớ phản hồi thiếu mã ở cuối bài trước chứ?',
  '{1}Lần này nhóm đặt thêm một lớp bắt lỗi phía trong, để biến lỗi chia cho không thành phản hồi báo trục trặc.',
  '{2}Khi đi ra, phản hồi ấy qua lớp gắn quyền rồi mới về trình duyệt.',
  'Trang được phép đọc thấy {a}lỗi thật, còn phép chia vẫn phải sửa nhé.'
], 'Make the error response inside the CORS layer',
  tt([['Browser','monitor',m.lam],['CORS','shield',m.luc],['no_crash','bug',m.nau]],[[1,2,'GET /boom',0,{}],[2,3,'Pass on',1,{}],['ghi',3,'Catch error',1,{m:m.do}],[3,2,'500',2,{tra:1}],[2,1,'500 + CORS',2,{tra:1,m:m.luc,mk:'a'}]],{c:46}), 5);

them('sai', 'So nguồn lạ', [
  'Để chắc rằng mình chỉ mở màn hình cho đúng người, mình thử thêm một nguồn lạ.',
  '{1}Với cùng đường gây lỗi, công cụ gọi trực tiếp nhận cùng trạng thái ở cả hai lượt.',
  '{2}Nhưng chỉ phản hồi dành cho nguồn trong danh sách có {a}dòng cho phép đọc.',
  'Giờ bạn thấy vì sao chạy lệnh thành công vẫn chưa đủ rồi đấy.'
], 'One crash, two different views',
  bang2(['GET /boom','HTTP','Allow-Origin'],[['localhost', '500','Present',m.luc,'a'],['prizes.example','500','Missing',m.do]],{tu:1,c:58,chia:[.42,.2,.38]}).replaceAll('font-size="40"','font-size="44"'), 5);

them('sao', 'Dấu sao', [
  'Nếu chỉ hỏi giờ mở cửa công khai, mình chẳng ngại cho cả sân bay nhìn màn hình.',
  '{1}Dữ liệu công khai như vậy, không kèm thông tin đăng nhập, có thể dùng dấu sao cho mọi nguồn.',
  '{2}Nhưng khi trình duyệt mang theo dấu đăng nhập lưu sẵn, gọi là cookie, mình cần ghi {a}đích danh từng nguồn được tin cậy.'
], 'Public hours and private data need different rules',
  (()=>{const S=sodo();return S.nut('q',375,555,'What data?',{w:500,h:240,ic:'monitor',c:56})+b(1,S.nut('p',1390,365,'Public hours',{w:750,h:235,p:'No credentials · *',c:60,cp:52,m:m.lam})+S.day('q','p'))+b(2,S.nut('c',1390,770,'Explicit origins',{w:750,h:235,p:'With cookies',c:60,cp:52,m:m.luc,mk:'a'})+S.day('q','c'))})(), 6);

them('kexau', 'Trang trúng thưởng', [
  'Trong bài thử, dịch vụ vừa cho phép mọi nguồn bằng dấu sao, vừa bật quyền gửi kèm thông tin đăng nhập.', 'Một khách đang đăng nhập mở trang báo trúng thưởng.',
  '{1}Trang lạ xin gửi kèm dấu đăng nhập và trình duyệt lần này cho gửi.',
  '{2}Trình duyệt không chấp nhận dấu sao ở lượt này. Nhưng thư viện lại điền {a}chính tên nguồn lạ vào phản hồi.',
  'Thế là trang lạ đọc được cả địa chỉ.'
], 'Reflecting an unknown origin can expose a profile',
  tt([['Prize page','gift',m.do],['Browser','monitor',m.lam],['API','server',m.nau]],[[1,2,'Use cookies',1,{}],[2,3,'/me + cookie',1,{}],[3,2,'Origin echoed',2,{mk:'a',tra:1,m:m.do}],[2,1,'Address visible',2,{tra:1,m:m.do}]],{c:47}), 6);

them('chan', 'Không đoán theo đuôi', [
  'Ở đây, dấu đăng nhập được đặt ở chế độ cho phép gửi cả khi trang gọi thuộc một nơi khác.',
  '{1}Nếu dùng chế độ hạn chế hơn như trên hình, lượt gọi giữa hai trang trong ví dụ này không mang theo dấu ấy.',
  '{2}Dù vậy, khi cho phép gửi kèm, mình vẫn so trọn nguồn.',
  'Chỉ nhìn phần đuôi thì cái tên {a}thừa vài chữ ở đầu cũng có thể lọt qua.'
], 'A similar name is still a different origin',
  T(960,310,'Cross-site fetch',{c:65})+b(1,T(960,460,'SameSite=Lax    ·    no cookie sent',{c:58,m:m.lam}))+b(2,bt('check',310,645,110,m.luc)+T(1020,670,'https://tradon.example',{c:66,m:m.luc})+bt('x',310,830,110,m.do)+md('a',T(1020,855,'https://eviltradon.example',{c:66,m:m.do}))), 6);

them('cty', 'Một nguồn có đủ không', [
  'Khi nhóm giao diện đề nghị thêm tên, mình hỏi có thể dùng chung một nguồn không.',
  '{1}Ở Sao Mai Express, nhóm có thể để máy đứng trước đưa trang web cho khách và chuyển các lượt tra đơn vào trong.',
  '{2}Ngay lúc phát triển, hai cổng khác nhau cũng có thể dùng cách chuyển tiếp ấy.',
  'Trình duyệt chỉ thấy {a}một nguồn, mình đỡ giữ thêm danh sách.'
], 'A shared origin can avoid CORS entirely',
  (()=>{const S=sodo();return S.nut('b',305,560,'Browser',{loai:'web',w:370,h:230,c:54})+b(1,S.nut('p',930,560,'One origin',{loai:'app',w:465,h:230,c:58,mk:'a'})+S.day('b','p')+S.nut('w',1580,358,'/  Page',{w:395,h:180,c:56,m:m.nau})+S.nut('a',1580,735,'/api',{w:395,h:180,c:60,m:m.luc})+S.day('p','w')+S.day('p','a'))+b(2,T(690,875,'Dev proxy    ·    5173 → 8000',{c:54,m:m.lam}))})(), 7);

them('pv', 'Câu hỏi phỏng vấn', [
  '“Giờ chỉ trang của mình được đọc, vậy máy khác hết gọi được rồi chứ em?”', '{1}“Máy khác vẫn gọi trực tiếp được, vì {a}trình duyệt mới là bên thi hành quy tắc này.',
  'Ngay trên trình duyệt, nút huỷ đơn cũng có thể đã gửi thành công.”', '{2}Nếu em bảo máy chủ từ chối mọi yêu cầu khác nguồn thì nhật ký huỷ đơn sẽ bác ngay.'
], '“Does CORS protect my API from other machines?”',
  pvH('monitor','The browser controls page access','“Other machines are blocked”'), 7);

them('bt', 'So hai tên gần giống', [
  'Bạn thử đọc danh sách nguồn từ cấu hình và kiểm tra xem tên lặp có được bỏ đi không.',
  'Sau đó, cố ý thêm một dấu gạch chéo cuối tên để xem chương trình báo đúng mục chưa.',
  'Cuối cùng, so một nguồn đúng với một nguồn gần giống. Trang nào đọc được lỗi và thời gian chờ khi dịch vụ bận?'
], 'Test both the allowed page and a lookalike',
  viec('Check the allowlist',['Read duplicate entries','Try a trailing slash','Compare /boom and /busy'],'coder/viet'), 8);

them('tom', 'Màn hình bật lại', [
  '{1}Người giữ màn hình là trình duyệt, {2}có lần hỏi trước, có lần gửi rồi mới che kết quả.',
  '{3}Mình cho đúng nguồn đọc và {4}kiểm tra cả đường về của phản hồi lỗi.',
  'Nhưng nếu một chương trình cứ gọi thẳng đến mức người khác phải đứng chờ, làm sao chia lượt cho công bằng?'
], 'Who decides what the page sees?',
  tom4([['monitor','Browser','Enforces CORS',m.lam,m.nenLam],['send','Preflight','Sometimes first',m.cam,m.nenCam],['list','Origins','Exact names',m.luc,m.nenLuc],['bug','Errors','Check headers',m.do,m.nenDo]],'coder/mung','Next: limits').replaceAll('font-size="38"','font-size="44"'), 8);

