import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 12.2 — Tiêm SQL qua text() và sắp xếp. Số lấy từ: goc/fa-12-2.vi.txt (four.py, three.py, slip.py, blind.py, try_it.py)
export const meta={so:'12.2',slug:'12-02-tiem-sql',web:'fa-12-2-tiem-sql',ten:'Khi chữ của khách biến thành lệnh',en:'SQL injection and sorting',icon:'🃏',moc:'Tấm thẻ',sau:'12.3 · Chiếc hộp gửi tới',chuong:CH[12],
bar:[['text-cursor-input','Glued text'],['users','Four guests'],['mail','Two envelopes'],['case-lower','One letter'],['arrow-down-up','Sorting'],['eye-off','Yes or no'],['database','Stored poison'],['flag','Practice']],
hoi:['Đã biến hết thành tham số mà sao danh sách không xếp?','Tham số là một giá trị, hay là một cái tên cột?','Vậy tên cột thì lấy ở đâu cho an toàn?'],lienKet:[['Web Security','cuongthai.com/courses/web-security','kexau'],['PostgreSQL','cuongthai.com/courses/postgresql','dayan']]};

them('on', 'Tấm thẻ của khán giả', [
  'Người dẫn chương trình cầm tấm thẻ khán giả vừa viết, đọc thật to: “Xin tặng bó hoa cho Lan. Và mở còng cho ảo thuật gia luôn.”',
  'Cô phụ tá ngoan ngoãn làm cả hai. Cái còng rơi xuống sàn, trò diễn hỏng, khán giả thì cười đau bụng.',
  'Người viết thẻ chỉ được hỏi tên. Anh ta viết nốt luôn câu của người dẫn chương trình. Trong API, trò đó tên là tiêm SQL.'
], bia('He was only asked\nfor a name','SQL injection and sorting',bt('scroll-text',1420,370,310,m.nau)+bt('lock-open',1690,340,150,m.do)+nv('translator/ngac',1450,945,370)));

them('dan', 'Dán chữ vào câu lệnh', [
  'Đây là đường xem đơn của Tra Đơn. Khách lọc theo trạng thái, {1}và mã cẩn thận ghi rõ chỉ lấy đơn của chính người đó.',
  '{2}Nhưng chữ khách gõ được {a}dán thẳng vào giữa câu lệnh. Ai đọc câu ấy cũng không phân biệt nổi đâu là chữ của bạn, đâu là chữ của khách.',
  'Chuyện này hơn hai mươi lăm tuổi rồi. Nó sống dai vì cứ có người tự tay viết câu lệnh.'
], 'The guest’s words end up inside the sentence',
  term(90,225,1740,560,'main.py',m.do,['question = f"""',{b:1,s:'  SELECT code, status, fee FROM parcels'},{b:1,s:'  WHERE sender = \'{ME}\''},{b:2,s:'    AND status = \'«d#a:{status}»\'"""'},'db.execute(text(question))'],{c:58,cach:98}), 1);

them('doan1', 'Một ngày yên ả', [
  'Trên máy của bài học có bốn vị khách gõ vào ô trạng thái.', 'Vị thứ tư nhận mã hai trăm, không có đơn nào hiện ra. Nhật ký trông rất hiền.',
  'Chuyện gì vừa xảy ra với một trăm hai mươi đơn hàng trong bảng?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Cả một trăm hai mươi đơn đều có tiền cước bằng không. Anh ta chẳng cần xem câu trả lời, anh ta chỉ cần câu lệnh chạy.'
], 'The log says: 200, 0 rows. What happened?',
  cau3(hoiH('scroll-text'),460,['Nothing, no parcel matched','One parcel was changed','All 120 parcels are free now'],2,'cuongmini/nghi'), 2);

them('bonkhach', 'Bốn vị khách, bốn tấm thẻ', [
  '{1}Vị thứ nhất gõ đúng trạng thái, thấy hai đơn của mình. {2}Vị thứ hai thêm một điều luôn đúng, thấy cả một trăm hai mươi đơn.',
  '{3}Vị thứ ba dán thêm một câu hỏi khác, {a}và thư điện tử của mọi người hiện ra trong cột trạng thái.',
  '{4}Vị thứ tư dán thêm một lệnh sửa. Cùng một ô nhập, bốn kết cục, và ô ấy chỉ định hỏi trạng thái thôi mà.'
], 'Same box, four endings',
  bang2(['The guest writes','Rows','What he gets'],[['a real status','2','his own parcels',m.luc],['+ something always true','120','everybody’s parcels',m.cam],['+ a second question','23','email addresses',m.do,['a',2]],['+ a second command','0','120 fees set to 0',m.do]],{tu:1,chia:[.42,.16,.42],c:54}).replaceAll('font-size="40"','font-size="46"'), 2);

them('visao', 'Vì sao rào chắn bị nhảy qua', [
  'Rõ ràng có điều kiện chủ đơn mà? {1}Trong SQL, và thì dính chặt, hoặc thì lỏng hơn.',
  '{2}Khách thêm chữ hoặc cùng một điều luôn đúng, thế là {a}cả vế đầu bị gạt sang một bên.',
  'Giống câu mẹ dặn: con làm bài xong và rửa bát thì được chơi, hoặc hôm nay trời đẹp. Trời thì hôm nào chẳng đẹp.'
], 'AND binds tighter than OR',
  (()=>{const S=sodo();return b(1,vung(110,260,980,330,'AND',m.lam)+o2(150,350,430,190,'mine','sender = C01',m.lam,{c:62,cp:46})+o2(620,350,430,190,'status','= …',m.lam,{c:62,cp:46}))+b(2,T(1190,450,'OR',{c:76,m:m.do})+o2(1300,350,500,190,'always true','every row',m.do,{c:60,cp:48})+md('a',luoi(130,640,1100,[[120,m.do]],{n:120,cot:24}))+T(1560,720,'120 of 120',{c:64,m:m.do,giua:true})+T(1560,800,'“mine” is ignored',{c:52,giua:true}))})(), 2);

them('haiphong', 'Hai phong bì riêng', [
  'Cách chữa không phải là soi chữ của khách, mà là đừng để nó vào trong câu. {1}Câu lệnh đi trong một phong bì, có chừa một chỗ trống.',
  '{2}Chữ của khách đi trong phong bì thứ hai, {a}tới nơi chỉ được đọc như một cái tên, không bao giờ như mệnh lệnh.',
  '{3}Người dẫn chương trình nhận thẻ rồi, nhưng cô phụ tá đã có kịch bản riêng. Còng vẫn khoá, hoa vẫn tặng.'
], 'The sentence and the value travel apart',
  (()=>{const S=sodo();return b(1,S.nut('a',430,350,'WHERE status = :status',{ic:'mail',w:760,h:240,c:54,m:m.lam,p:'the sentence',cp:48}))+b(2,S.nut('b',430,720,'any words at all',{ic:'mail-open',w:760,h:240,c:56,m:m.cam,p:'the value',cp:48,mk:'a'}))+b(3,S.nut('d',1460,535,'PostgreSQL',{ic:'database',w:560,h:290,c:66,m:m.luc,p:'just a word to compare',cp:44})+S.day('a','d',{day:13,m:m.lam})+S.day('b','d',{day:13,m:m.cam}))})(), 3);

them('bacach', 'Ba cách viết cho đúng', [
  'Có ba cách, cùng một việc. {1}Đặt tên chỗ trống bằng dấu hai chấm. {2}Để ORM lo, như bạn vẫn làm từ chương về bảng.',
  '{3}Và cách mới của Python ba chấm mười bốn: chuỗi mẫu, bắt đầu bằng {a}chữ t.',
  'Đem vị khách thứ hai ra thử lại, cả ba cách đều cho không đơn nào. Anh ta gõ sai trạng thái, vậy thôi, hết phép.'
], 'Three spellings, one idea: 20 rows, and 0 for guest 2',
  b(1,term(90,225,1740,210,'by name',m.lam,['text("… WHERE status = «v::status»"), {"status": status}'],{c:50}))+b(2,term(90,460,1740,210,'by ORM',m.nau,['select(Parcel.code).where(«v:Parcel.status == status»)'],{c:50}))+b(3,term(90,695,1740,210,'by t-string',m.luc,['tstring(«x#a:t»"… WHERE status = {status}")'],{c:50})), 3);

them('motchu', 'An toàn cách nhau một chữ cái', [
  'Chữ t và chữ f nằm sát nhau trên bàn phím.', '{1}Chữ f dán mọi thứ thành một chuỗi, mất dấu vết. {2}Chữ t giữ câu và giá trị riêng ra.',
  '{3}May là hàm nhận chữ t {a}từ chối thẳng chữ f. Còn hàm text thì đưa gì cũng nhận, dễ tính tới mức nguy hiểm.',
  'Mắt người đọc lướt qua một chữ cái rất dễ. Nên chỗ này đừng trông vào mắt.'
], 'f glues, t keeps them apart',
  b(1,o2(90,240,850,260,'f"… {status}"','one string, glued',m.do,{c:66,cp:52}))+b(2,o2(980,240,850,260,'t"… {status}"','sentence + values',m.luc,{c:66,cp:52}))+b(3,term(90,580,1740,300,'give the wrong one',m.lam,['tstring(f"…")   «v#a:ArgumentError»','text(f"…")      «d:runs, says nothing»'],{c:60,cach:96})), 4);

them('ruff', 'Con chó đánh hơi giấy dán', [
  'Để máy canh giùm. {1}Công cụ Ruff có sẵn trong dự án, và nó có một luật chuyên tìm câu lệnh dán chuỗi.',
  '{2}Nó chỉ đúng dòng, đúng cột, {a}không mệt, không nể ai, kể cả người viết là trưởng nhóm.',
  'Cho nó chạy mỗi lần đẩy mã lên. Thám tử nào chẳng có một con chó đánh hơi, con này lại không rụng lông.'
], 'Ruff rule S608 finds glued SQL',
  term(90,235,1740,480,'terminal',m.lam,[{b:1,s:'uv run ruff check --select «v:S608» slip.py'},'',{b:2,s:'slip.py:«v:5:12»: S608 Possible SQL injection'},{b:2,s:'slip.py:«v:7:13»: S608 Possible SQL injection'},{b:2,s:'«d#a:Found 2 errors.»'}],{c:58,cach:82}), 4);

them('doan2', 'Biến luôn tên cột thành tham số', [
  'Hiểu rồi, vậy cái gì của khách cũng cho đi phong bì riêng. Khách muốn xếp theo tiền cước, bạn gửi chữ tiền cước như một tham số.',
  'Danh sách hiện ra thế nào?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Không lỗi, mà cũng chẳng xếp gì cả. Cơ sở dữ liệu nhận một chữ cố định, hàng nào cũng như hàng nào, nên nó để nguyên.'
], 'ORDER BY :column, with column = "fee"',
  cau3(hoiH('arrow-down-up'),460,['Sorted by fee','An error','No error, not sorted'],2,'reviewer/nghi'), 5);

them('tencot', 'Giá trị và cái tên', [
  '{1}Nhìn hai dòng này: gửi như tham số thì hai mươi bảy nghìn đứng trước mười lăm nghìn, lộn xộn. {2}Dán thẳng tên cột thì xếp gọn gàng.',
  '{a}Tên cột là một phần của câu, không phải giá trị, nên phong bì thứ hai không chở được.',
  'Nguy hiểm ở chỗ này: có người thấy sai thứ tự, bực, rồi sửa bằng cách dán chuỗi. Chạy đẹp luôn. Và cửa mở toang.'
], 'A parameter carries values, never names',
  b(1,T(130,300,'as a parameter',{c:56,a:'start',m:m.do})+[27,51,21,27,18,51].map((n,i)=>o2(130+i*285,340,260,140,n+'k','',m.do,{c:62})).join(''))+b(2,T(130,590,'glued in',{c:56,a:'start',m:m.cam})+[15,15,18,18,18,21].map((n,i)=>o2(130+i*285,630,260,140,n+'k','',m.cam,{c:62})).join('')+md('a',T(960,870,'sorted, and wide open',{c:60,m:m.do}))), 5);

them('mu', 'Trò gật và lắc', [
  'Trang này chỉ hiện mã đơn và tiền cước, vậy dán chuỗi thì lộ được gì? {1}Có trò ảo thuật đoán lá bài mà khán giả chỉ gật hoặc lắc.',
  '{2}Kẻ xấu cài một câu hỏi vào chỗ sắp xếp: nếu đúng thì xếp xuôi, nếu sai thì xếp ngược. {3}{a}Thứ tự chính là cái gật đầu.',
  'Trang không lộ chữ nào, mà nó vẫn trả lời. Trò này gọi là tiêm mù.'
], 'The order of the list is a nod',
  tt([['Attacker','user-x',m.do],['Your page','list-ordered',m.lam]],[['ghi',1,'thinks of a question',1],[1,2,'is it true?',2,{m:m.do}],[2,1,'sorted up: yes',3,{tra:1,mk:'a'}],[1,2,'and this?',3,{m:m.do}],[2,1,'sorted down: no',3,{tra:1,m:m.cam}]],{c:52,bw:460}), 6);

them('motram', 'Một trăm mười tám câu hỏi', [
  'Gật với lắc thì chậm lắm nhỉ? {1}Mỗi câu hỏi bỏ đi một nửa số chữ cái còn lại, vài câu là trúng một chữ.',
  '{2}Trên máy bài học, {a}một trăm mười tám câu là đọc xong địa chỉ thư của người quản lý. Chương trình làm trong vài giây.',
  'Nên câu trang này có hiện gì đâu mà lo không phải lý do. Thám tử phá án bằng đúng những cái gật đầu như thế.'
], 'Each question throws half the letters away',
  b(1,cdung([['start',95,m.nau],['1',48,m.nau],['2',24,m.nau],['3',12,m.nau],['4',6,m.nau],['5',3,m.nau]],{x:130,y:760,w:900,h:430,max:100,c:56,cn:52})+T(580,900,'letters still possible',{c:52,m:m.nau}))+b(2,md('a',o2(1160,330,640,240,'118 questions','one whole email address',m.do,{c:64,cp:46}))+o2(1160,640,640,200,'a few seconds','for a small script',m.cam,{c:60,cp:48})), 6);

them('danhsach', 'Khách chọn, khách không nói tên', [
  'Lối ra gọn lắm: khách không được viết tên cột, khách chọn trong thực đơn của bạn.',
  '{1}Bên trái là chữ khách được dùng, bên phải là cột thật. {2}Không có trong thực đơn {a}thì từ chối, mã bốn hai hai.',
  'Danh sách này gọi là danh sách cho phép. Ở quán ăn cũng vậy, bạn gọi món theo thực đơn, chứ có ai vào bếp tự bật bếp đâu.'
], 'An allow list: words on the left, columns on the right',
  term(90,225,1740,600,'sorting.py',m.luc,['COLUMNS = {',{b:1,s:'    "«v:fee»":    Parcel.fee,'},{b:1,s:'    "«v:weight»": Parcel.weight_kg,'},'}',{b:2,s:'if name not in COLUMNS:'},{b:2,s:'    raise «d#a:ValueError»      «l:# the route answers 422»'}],{c:58,cach:88}), 6);

them('kexau', 'Thuốc độc cất trong tủ', [
  'Kẻ xấu thích những chỗ không phải ô tìm kiếm. {1}Hắn đặt tên tài khoản của mình là một mẩu lệnh.', 'Bạn lưu cái tên ấy rất đúng cách, bằng tham số.',
  '{2}Ba tháng sau, một chương trình báo cáo chạy lúc nửa đêm, lấy tên ra {a}và đem dán các tên lại với nhau.',
  'Thuốc vào bằng cửa chính, phát tác ở phòng sau, đúng lúc cả nhà đang ngủ.'
], 'Stored safely, glued three months later',
  tt([['Attacker','user-x',m.do],['Your app','server',m.lam],['Table','database',m.luc],['Night report','moon',m.nau]],[[1,2,'my name is …',1,{m:m.do}],[2,3,'saved, correctly',1],['ghi',3,'3 months pass',1],[4,3,'give me the names',2,{m:m.nau}],['ghi',4,'glues them in',2,{m:m.do,mk:'a'}]],{c:46,bw:390}), 7);

them('phong', 'Của mình mà vẫn lạ', [
  '{1}Giá trị lấy từ cơ sở dữ liệu của mình cũng lạ y như giá trị ngoài phố, vì ngày xưa người ngoài viết nó.',
  '{2}Không dán chuỗi ở bất cứ đâu, {a}kể cả trong đoạn mã chỉ mình dùng, chạy một lần rồi bỏ.',
  '{3}Và cho con chó đánh hơi quét cả thư mục phụ. Mã chạy một lần có tật xấu là sống rất thọ.'
], 'Values from your own table are strangers too',
  [['database','A value from the table is a stranger too',m.lam],['link-2-off','No glued SQL, not even in small scripts',m.do,'a'],['scan-search','S608 checks every folder, in CI',m.luc]].map(([ic,t,c,k],i)=>b(i+1,o2(160,250+i*230,1600,195,t,'',c,{c:62,ic,mk:k}))).join(''), 7);

them('dayan', 'Sợi dây an toàn thứ hai', [
  'Lỡ có chỗ sót thì sao? Diễn viên đi dây vẫn đeo dây bảo hiểm.', '{1}Tài khoản của ứng dụng chỉ được đọc và ghi trên bảng của nó, {a}không vứt được bảng.',
  '{2}Câu lệnh nào chạy quá lâu thì cắt. {3}Và ô tìm kiếm phải tước phép của ký tự phần trăm, không thì gõ mỗi nó là ra tất cả.',
  'Không cái nào thay được phong bì riêng, chúng chỉ giúp cú ngã bớt đau.'
], 'If one hole is left, make the fall short',
  [['lock-keyhole','Smaller account','SELECT, INSERT, UPDATE, DELETE only',m.lam,'a'],['timer-off','statement_timeout','long questions are cut',m.cam],['percent','contains(word, autoescape=True)','% is just a sign again',m.luc]].map(([ic,t,p,c,k],i)=>b(i+1,o2(160,235+i*236,1600,212,t,p,c,{c:60,cp:50,ic,mk:k}))).join(''), 7);

them('cty', 'Người đi rửa chuỗi', [
  'Nhóm Sao Mai từng có bản vá thế này: {1}xoá hết dấu nháy trong chữ của khách. Trông hợp lý, ai cũng gật.',
  '{2}Nhưng chỗ sắp xếp và chỗ con số {a}có cần dấu nháy nào đâu. Lỗ còn nguyên, lại thêm khách tên có dấu nháy bị sửa tên.',
  '{3}Ai giữ danh sách ký tự cấm là đang thi với những người cả ngày chẳng làm gì khác. Đừng rửa câu, đưa vị khách ra khỏi câu.'
], 'Washing the text is a race you lose',
  b(1,term(90,235,1740,170,'the “fix”',m.do,['status.replace("\'", "")'],{c:60}))+b(2,o2(90,470,850,250,'ORDER BY …','needs no quotes at all',m.do,{c:62,cp:50,mk:'a'})+o2(980,470,850,250,'a number','needs no quotes either',m.do,{c:62,cp:50}))+b(3,T(960,840,'Do not wash it. Take the guest out of the sentence.',{c:58,m:m.luc})), 8);

them('pv', 'Phỏng vấn: xếp theo cột khách chọn', [
  '“Khách chọn cột để sắp xếp. Em chống tiêm SQL ở chỗ đó thế nào?”',
  '{1}“Dạ, tên cột không làm tham số được, nên em dùng danh sách cho phép: {a}chữ của khách chỉ để tra ra cột thật.”',
  '“Lỡ dán chuỗi thì sao, trang đó đâu hiện gì nhạy cảm?”',
  '{2}“Dạ, thứ tự vẫn trả lời được có hay không.', 'Hỏi đủ nhiều câu có hay không thì đọc ra được thứ mà tài khoản cơ sở dữ liệu ấy nhìn thấy.”'
], '“The user picks the sort column. Is that safe?”',
  pvH('list-checks','Look the word up in an allow list','“ORM protects us everywhere”'), 8);

them('bt', 'Viết thực đơn sắp xếp', [
  'Bạn viết hàm đọc phần sắp xếp trên địa chỉ: tối đa ba tên, có dấu trừ đứng trước là giảm dần.',
  'Tên lạ, tên rỗng, tên lặp lại, quá ba tên thì từ chối.', 'Và luôn thêm mã đơn vào cuối, không thì các đơn cùng giá đổi chỗ cho nhau giữa hai trang.',
  'Bài thử có mười câu xấu, phải từ chối đủ mười. Rồi tìm trong dự án mình xem còn chỗ nào dán chuỗi.'
], 'order("-fee,weight"), and 10 of 10 refused',
  viec('sorting.py',['order(words): up to 3 known names','code is always the last tie-breaker','10 bad inputs, 10 refused'],'coder/viet'), 8);

them('tom', 'Tấm thẻ chỉ còn cái tên', [
  '{1}Giá trị đi phong bì riêng. {2}Tên cột thì chọn trong danh sách của bạn.', '{3}Chỉ riêng thứ tự cũng kể được bí mật. {4}Đồ trong tủ mình cũng là đồ lạ.',
  'Khách hết viết nốt được câu của bạn.',
  'Nhưng khách còn gửi được thứ khác, lớn hơn một dòng chữ: một chiếc hộp gói kín, và một tờ giấy nhờ bạn đi lấy đồ giùm.', 'Bạn có mở không?'
], 'Now the card is only a name',
  tom4([['mail','Two envelopes','sentence + value',m.lam,m.nenLam],['list-checks','Allow list','for names',m.luc,m.nenLuc],['arrow-down-up','Order talks','yes or no',m.cam,m.nenCam],['database','Stored values','strangers too',m.do,m.nenDo]],'coder/mung','Next: files').replaceAll('font-size="38"','font-size="44"'), 8);
