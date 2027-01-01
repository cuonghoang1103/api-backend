import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 11.2 — Stream phản hồi AI trong lúc vẫn lưu lại. Số lấy từ: goc/fa-11-2.vi.txt (plug.py, finish.py, five.py, try_it.py)
export const meta={so:'11.2',slug:'11-02-stream-va-luu',web:'fa-11-2-stream-va-luu',ten:'Vừa chảy từng từ, vừa lưu lại',en:'Streaming while saving',icon:'🎙️',moc:'Người chép',sau:'11.3 · Chạy thử cả chương trình',chuong:CH[11],
bar:[['pen-line','The scribe'],['timer','How often'],['list-ordered','Which order'],['plug','Pool'],['square','Stop'],['power','Power cut'],['user-x','500 chats'],['flag','Practice']],
hoi:['Hai kết nối, năm người nghe, ai bị rớt?','Mỗi người nghe giữ kết nối bao lâu?','Vậy trả lại kết nối lúc nào thì vừa?'],lienKet:[['LLM Apps','cuongthai.com/courses/llm-apps','dung']]};

them('on', 'Mất điện giữa đoạn ứng tác', [
  'Phụt! Đèn tắt giữa đoạn kèn ứng tác hay nhất buổi tập. “Cậu chép được tới đâu rồi?” “Mình tính nghe hết bài rồi chép một lượt.”',
  'Thế là mất trắng, vì ứng tác thì không ai chơi lại y như cũ được.',
  'Mô hình AI cũng nói một lần rồi thôi.', 'Phim này mình đặt cạnh nó một người chép nhạc, vừa nghe vừa ghi, để rút phích lúc nào cũng còn gần hết bài.'
], bia('The lights went out.\nWhat did you save?','Streaming while saving',bt('plug-zap',1420,370,310,m.do)+bt('music',1690,340,150,m.cam)+nv('researcher/lo',1450,945,370)));

them('nguoichep', 'Người viết ngồi giữa', [
  'Trong dự án có một nhân vật mình gọi là người viết.', '{1}Nó nghe mô hình nói từng từ, {2}chuyển ngay cho những ai đang nghe, {3}và {a}thỉnh thoảng ghi phần đã có vào bảng.',
  'Nó phải trả lời ba câu hỏi. Bao lâu ghi một lần? Lúc hết bài thì làm gì trước? Và người nghe được cầm gì trong tay?',
  'Nghe đơn giản. Câu thứ hai trông hiền lành nhất, mà lại hay cắn nhất.'
], 'One writer: hears, passes on, and saves',
  (()=>{const S=sodo();return S.nut('w',960,520,'Writer',{ic:'pen-line',w:440,h:260,c:68,m:m.cam})+b(1,S.nut('m',290,520,'Model',{ic:'brain',w:380,h:240,c:62,m:m.nau})+S.day('m','w',{day:13}))+b(2,S.nut('l',1620,340,'Listeners',{ic:'headphones',w:420,h:220,c:58,m:m.lam})+S.day('w','l',{day:12,m:m.lam})+T(1220,330,'every word',{c:48,m:m.lam}))+b(3,S.nut('d',1620,740,'Table',{ic:'database',w:420,h:220,c:58,m:m.luc,mk:'a'})+S.day('w','d',{day:12,m:m.luc})+T(1190,770,'now and then',{c:48,m:m.luc}))})(), 1);

them('doan1', 'Rút phích ở giây một phẩy bảy', [
  'Bài chữ cho máy nói ba trăm từ, mỗi giây chừng một trăm, rồi rút phích sau một phẩy bảy giây.', 'Ghi từng từ một thì cứu được một trăm ba mươi tư từ.',
  'Giờ ghi thưa hơn hẳn, nửa giây một lần. Cứu được bao nhiêu từ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Một trăm hai mươi hai. Thưa hơn hẳn mà chỉ mất thêm có mười hai từ trong lần đo đó.'
], 'Every word saves 134. Twice a second saves how many?',
  cau3(hoiH('plug'),460,['None','About 60','122'],2,'tutor/nghi'), 2);

them('baluu', 'Ba cách ghi, đặt cạnh nhau', [
  'Nhìn cả hai con số thì thấy ngay nên chọn gì. {1}Đợi hết rồi ghi: một lần ghi, mất điện thì còn số không.',
  '{2}Ghi từng từ: ba trăm lần ghi, còn một trăm ba mươi tư từ. {3}Nửa giây một lần: {a}tám lần ghi, còn một trăm hai mươi hai.',
  'Gần như giữ được mọi thứ mà cơ sở dữ liệu nhẹ việc đi mấy chục lần. Lâu lắm mới có một món hời thật.'
], 'Eight writes keep almost as much as three hundred',
  bang2(['Save','Writes','Left after the plug'],[['At the end','1','0',m.do],['Every word','300','134',m.cam],['Twice a second','8','122',m.luc,['a',1]]],{tu:1,chia:[.4,.24,.36],c:62}).replaceAll('font-size="40"','font-size="46"'), 2);

them('dongho', 'Ghi theo đồng hồ', [
  'Bí quyết là nhìn đồng hồ, không đếm từ. {1}Có từ mới tới, mà đã quá nửa giây từ lần ghi trước, thì ghi tất cả phần đang có.',
  'Mô hình nói nhanh cỡ nào thì {a}mỗi giây cũng chỉ ghi chừng hai lần, và mất điện chỉ mất chừng nửa giây chữ.',
  '{2}Mỗi lần là ghi đè cả đoạn. Vài trăm từ thì vô hại, chứ cả cuốn sách thì nên tách thành nhiều hàng.'
], 'Save by the clock, not by the word',
  b(1,term(90,235,1740,390,'speaker.py',m.lam,['text += word','«v:if now - last > 0.5:»','    db.execute("UPDATE answer SET text = %s", [text])','    last = now'],{c:58,cach:82})+md('a',T(960,720,'however fast it speaks: about 2 saves a second',{c:58,m:m.luc})))+b(2,o2(260,780,1400,150,'A few hundred words: fine.  A book: use more rows','',m.cam,{c:52})), 2);

them('doan2', 'Nốt cuối cùng', [
  'Mô hình nói xong từ cuối. Bạn có hai việc: lưu trạng thái xong vào bảng, và báo cho điện thoại là xong.',
  'Bạn báo trước, vì muốn khách vui sớm. Điện thoại nghe chữ xong là nạp lại cuộc trò chuyện ngay. Nó thấy trạng thái gì?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Vẫn đang viết. Tin báo chạy nhanh hơn lần ghi, nên khách thấy một câu trả lời đã xong mà bảng thì cãi là chưa.'
], '“Done” is announced first. What does the reload show?',
  cau3(hoiH('bell'),460,['done','writing','an error'],1,'cuongmini/nghi'), 3);

them('thutu', 'Vào sổ trước, hô xong sau', [
  'Nhìn trên dòng thời gian cho rõ. {1}Báo xong trước, điện thoại chạy tới hỏi bảng, bảng đáp đang viết.',
  '{2}Đảo lại: ghi vào bảng trước, rồi mới báo. {a}Điện thoại nạp lại và thấy xong thật.',
  'Khác nhau có hai dòng đổi chỗ. Người chép nhạc giỏi cũng vậy, nốt cuối nằm trên giấy rồi mới buông bút xuống bàn.'
], 'Save first, then say “done”',
  tt([['Phone','smartphone',m.nau],['Writer','pen-line',m.cam],['Table','database',m.lam]],[[2,1,'done!',1,{m:m.do}],[1,3,'reload',1,{m:m.do}],[3,1,'still writing',1,{m:m.do,tra:1}],[2,3,'save: done',2,{m:m.luc}],[2,1,'done!',2,{m:m.luc}],[3,1,'reload says done',2,{m:m.luc,tra:1,mk:'a'}]],{c:50,bw:440}), 3);

them('luubaoquen', 'Lưu, báo, quên', [
  'Vậy kết thúc một câu trả lời luôn có ba bước. {1}Lưu chữ và trạng thái. {2}Báo người nghe. {3}Rồi {a}quên câu trả lời trong bộ nhớ.',
  'Quên không phải vô tâm. Từ lúc đó ai tới hỏi thì đọc trong bảng, bộ nhớ khỏi phình ra.',
  '{4}Còn một khe hẹp: có người hỏi bảng từ trước bước một, rồi hỏi bộ nhớ sau bước ba.', 'Không thấy trong bộ nhớ thì đọc lại bảng thêm lần nữa.'
], 'Three steps, always in this order',
  (()=>{const S=sodo();return b(1,S.nut('a',330,420,'1. Save',{ic:'database',w:460,h:270,c:66,m:m.lam,p:'text and state',cp:48}))+b(2,S.nut('b',960,420,'2. Tell',{ic:'bell',w:460,h:270,c:66,m:m.cam,p:'the listeners',cp:48})+S.day('a','b',{day:13}))+b(3,S.nut('c',1590,420,'3. Forget',{ic:'eraser',w:460,h:270,c:66,m:m.luc,p:'free the memory',cp:48,mk:'a'})+S.day('b','c',{day:13}))+b(4,o2(250,720,1420,170,'Not in memory? Read the row again','',m.do,{c:60,ic:'rotate-ccw'}))})(), 3);

them('pool', 'Hai ổ cắm, năm người nghe', [
  'Trước khi cho nghe, bạn hỏi bảng: câu trả lời này có phải của người này không? Hỏi thì phải mượn một kết nối trong kho.',
  '{1}Kho có hai kết nối, năm người nghe cùng tới. Hai người đầu {a}cầm luôn kết nối tới khi dòng chảy hết.',
  '{2}Ba người còn lại đợi một giây rồi nhận lỗi năm trăm. Như hai cậu cắm sạc điện thoại rồi ngủ quên, cả phòng nhìn ổ cắm mà thương mình.'
], 'Two connections, five listeners, three errors',
  b(1,md('a',o2(110,250,680,210,'2 connections','held until the end',m.lam,{c:60,cp:50,ic:'plug'})))+b(2,o2(800,250,1020,210,'3 listeners wait 1 s','nothing left to borrow',m.do,{c:60,cp:50,ic:'hourglass'}))+b(1,doimay(110,560,680,260,2,{cot:2,m:m.luc,chu:()=>'200'}))+b(2,doimay(800,560,1020,260,3,{cot:3,hong:[0,1,2],chu:()=>'500'})), 4);

them('traday', 'Hỏi xong thì trả lại', [
  'Câu hỏi đó mất một chớp mắt, còn dòng chảy có khi cả phút. {1}Bài về phạm vi đã cho bạn chiếc chìa: đặt phạm vi là hàm.',
  'Kết nối được trả lại {a}ngay trước từ đầu tiên. {2}Vẫn hai kết nối, năm người nghe đều được hai trăm.',
  'Kho thường có mười lăm kết nối. Lỗi này nằm im cho tới người nghe thứ mười sáu, đúng ngày đông khách nhất.'
], 'Give it back before the first word',
  b(1,term(90,235,1740,300,'main.py',m.luc,['def given_back(','    db: Session = Depends(get_db, «v#a:scope="function"»)):'],{c:56,cach:92}))+T(960,625,'/v1/given-back',{c:56,m:m.nau})+b(2,doimay(110,660,1700,250,5,{cot:5,m:m.luc,chu:()=>'200'})), 4);

them('dung', 'Nút dừng biết chờ', [
  'Khách bấm dừng. {1}API ra dấu cho người viết, {2}rồi {a}đợi người viết ghi nốt những gì đã nghe.',
  '{3}Ghi xong mới trả lời khách rằng đã dừng. Trả lời ngay thì điện thoại nạp lại một cuộc vẫn còn đang viết.',
  'Nhạc trưởng nắm tay lại là cả dàn im, nhưng cây kèn vẫn được thở ra cho hết hơi. Lịch sự với kèn chút.'
], 'Signal, wait for the last save, then 204',
  tt([['Phone','smartphone',m.nau],['API','server',m.lam],['Writer','pen-line',m.cam]],[[1,2,'DELETE',1],[2,3,'cancel()',1,{m:m.do}],['ghi',3,'save: failed, stopped',2,{mk:'a'}],[3,2,'finished',2,{m:m.cam,tra:1}],[2,1,'204',3,{m:m.luc,tra:1}]],{c:50,bw:440}), 5);

them('laluucuoi', 'Lần ghi cuối là bất khả xâm phạm', [
  'Có người bấm dừng hai lần, và cú thứ hai rơi trúng lúc đang ghi lần cuối. {1}Huỷ đúng lúc đó thì mất luôn trạng thái.',
  '{2}Vậy người viết {a}cắm một lá cờ trước lần ghi cuối. Từ lá cờ trở đi, không ai được huỷ nữa.',
  'Bài thử hay bỏ sót chỗ này, vì có ai rảnh đâu mà bấm dừng hai lần? Có đấy, là khách của bạn.'
], 'After the flag, nobody may cancel',
  (()=>truc(200,640,1500,[],{})+khuc(200,430,1500,130,0,.6,'writing words',m.cam)+khuc(200,430,1500,130,.66,.92,'last save',m.luc)+T(420,300,'stop 1',{c:56,m:m.lam})+T(420,370,'allowed',{c:50,m:m.lam})+b(1,T(1390,300,'stop 2',{c:56,m:m.do})+tron('x',1390,375,40,m.do))+b(2,md('a',bt('flag',1140,495,130,m.do)+T(1140,725,'flag: no more cancelling',{c:56,m:m.do})))+T(960,860,'Without it, the state is lost',{c:56,m:m.nau}))(), 5);

them('khoidong', 'Sáng hôm sau dọn sổ', [
  'Mất điện thật thì không còn ai để ghi câu kết. {1}Việc đó để cho lần khởi động sau, trước vị khách đầu tiên.',
  '{2}Mọi hàng còn ghi đang viết đều {a}chuyển thành hỏng, lý do là bị ngắt. Khách mở ra thấy phần đã nói, kèm một lời thật thà.',
  '{3}Cách này chỉ đúng khi có một tiến trình. Có hai thì tiến trình mới dậy sẽ đóng dấu hỏng lên câu trả lời mà bạn nó còn đang viết.'
], 'The next start writes the missing ending',
  b(1,term(90,235,1740,330,'lifespan, before the first guest',m.lam,[{b:2,s:'UPDATE messages'},{b:2,s:'SET state = «d#a:\'failed\'», reason = «d:\'interrupted\'»'},{b:2,s:'WHERE state = \'writing\''}],{c:58,cach:84}))+b(3,o2(90,640,840,240,'1 process','correct',m.luc,{c:64,cp:52,ic:'check'})+o2(990,640,840,240,'2 processes','fails live answers',m.do,{c:64,cp:52,ic:'triangle-alert'})), 6);

them('tacvu', 'Người viết bốc hơi', [
  'Đây là cái bẫy hiếm mà ác. {1}Bạn bật người viết thành một tác vụ rồi không giữ lại gì trong tay.',
  'Python chỉ nắm tác vụ một cách lỏng lẻo, nên thứ không ai nhớ tới {a}có thể bị dọn đi giữa lúc đang làm.',
  '{2}Chữa bằng cách giữ nó trong chính đối tượng đang chứa các từ.', 'Lỗi này không bao giờ xảy ra lúc bạn nhìn, giống hệt con mèo làm vỡ bình hoa.'
], 'Keep a reference, or the task may vanish',
  b(1,term(90,240,1740,240,'risky',m.do,['asyncio.create_task(write(…))   «l#a:# nobody holds it»'],{c:54}))+b(2,term(90,590,1740,240,'safe',m.luc,['answer.task = «x:asyncio.create_task(write(…))»'],{c:54})), 6);

them('kexau', 'Năm trăm cuộc, một giây', [
  'Kẻ xấu để ý: không ai nghe thì câu trả lời vẫn được viết tới cuối. {1}Hắn mở năm trăm cuộc, mỗi cuộc hỏi một câu rồi cúp máy.',
  '{2}Năm trăm câu trả lời cùng chạy, {a}bạn trả tiền cho tất cả, còn hắn tốn một giây.',
  '{3}Rồi hắn xoá hết các cuộc ấy. Nếu bạn đếm từ bằng cách cộng tin nhắn còn lại, thì sổ hắn sạch bong.'
], 'He hangs up, and you pay for 500 answers',
  b(1,luoi(110,260,700,[[500,m.do]],{n:500,cot:25})+T(460,880,'500 questions, 1 second',{c:52,m:m.do}))+b(2,md('a',o2(960,300,860,240,'You pay','for every word of 500 answers',m.cam,{c:66,cp:50,ic:'coins'})))+b(3,o2(960,610,860,240,'He deletes the chats','counted from messages: 0',m.do,{c:60,cp:50,ic:'trash-2'})), 7);

them('phong', 'Đếm ở nơi từ sinh ra', [
  'Cách phòng: {1}người viết đếm từ ngay lúc nghe, vào một bảng riêng gồm người, ngày và số từ. {2}Ghi cùng giao dịch với đoạn chữ.',
  '{3}Xoá cuộc trò chuyện {a}không trả lại từ nào.',
  '{4}Vẫn còn lọt: năm trăm câu cùng lúc thì chưa từ nào kịp được đếm.', 'Nên đặt thêm hạn mức thứ hai, mỗi người chỉ được mấy câu trả lời cùng lúc.'
], 'Two limits: words per day, answers at once',
  [['calculator','Count words in the writer, in their own table',m.lam],['link','Same transaction as the text',m.nau],['trash-2','Deleting a chat gives nothing back',m.do,'a'],['layers','Limit answers being written at once',m.luc]].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:58,ic,mk:k}))).join(''), 7);

them('cty', 'Người rút phích có tên', [
  'Ở nhóm Sao Mai, có hẳn một người được giao việc rút phích máy thử.', '{1}Đang trả lời dở thì giết tiến trình, {2}bật lại, {3}rồi mở cuộc trò chuyện ra xem.',
  'Chữ còn gần đủ, trạng thái ghi rõ bị ngắt, {a}và cuộc ấy hỏi tiếp được ngay. Đạt cả ba mới tính là xong.',
  'Công việc đáng mơ ước đấy chứ, được phá đồ mà vẫn có lương.'
], 'Kill it on purpose, then look',
  (()=>{const S=sodo();return b(1,S.nut('a',330,420,'Kill',{ic:'plug-zap',w:440,h:260,c:66,m:m.do,p:'mid-answer',cp:48}))+b(2,S.nut('b',960,420,'Start again',{ic:'power',w:440,h:260,c:62,m:m.cam})+S.day('a','b',{day:13}))+b(3,S.nut('c',1590,420,'Open the chat',{ic:'message-square',w:460,h:260,c:56,m:m.luc})+S.day('b','c',{day:13}))+b(3,md('a',o2(150,690,1620,190,'text kept   ·   “interrupted”   ·   ready for a new question','',m.luc,{c:52})))})(), 8);

them('pv', 'Phỏng vấn: kho kết nối cạn', [
  '“Trang chat có mười sáu người nghe thì bắt đầu lỗi năm trăm. Em nghi chỗ nào?”',
  '{1}“Dạ, em xem mỗi dòng chảy có giữ kết nối cơ sở dữ liệu không. {a}Kiểm quyền xong phải trả lại, trước từ đầu tiên.”',
  '“Sao không tăng kho lên một trăm?”',
  '{2}“Dạ, tăng kho thì lỗi dời sang người thứ một trăm lẻ một. Nguyên nhân là giữ mà không dùng.”'
], '“At 16 listeners we get errors. Where do you look?”',
  pvH('plug','A stream must not hold a connection','“Make the pool bigger”'), 8);

them('bt', 'Bốn cái kết, một người viết', [
  'Bạn viết hàm người viết: nhận dòng từ, ghi theo đồng hồ, và cuối cùng ghi đúng một lần nữa với trạng thái kết thúc.',
  'Bài thử có bốn cái kết: nói xong, im lặng, đứt dây, và bị bấm dừng. Cả bốn đều phải trả về trạng thái kèm lý do.',
  'Đúng rồi thì cắm nó vào dự án. Từ đó mỗi lần mất điện, bạn chỉ thở dài đúng nửa giây.'
], 'One writer, four endings',
  viec('writer.py',['write(words, save, every)','done · silent · cut_off · stopped','Exactly one last save, with the reason'],'coder/viet'), 8);

them('tom', 'Bài nhạc còn nguyên', [
  '{1}Ghi theo đồng hồ, nửa giây một lần. {2}Lưu, báo, quên, đúng thứ tự đó. {3}Người nghe không giữ kết nối nào. {4}Đếm từ ngay nơi chúng sinh ra.',
  'Từng bè giờ đã chơi đúng phần mình, và có người chép lại.',
  'Nhưng ghép cả dàn thì sao? Ba mươi người nghe, tám cú bấm, một lần rút phích, tất cả trong một buổi. Ai ngồi nghe và chấm điểm đây?'
], 'Every part can now play its own line',
  tom4([['timer','By the clock','twice a second',m.lam,m.nenLam],['list-ordered','Save, tell, forget','in this order',m.cam,m.nenCam],['plug','No connection','while listening',m.luc,m.nenLuc],['calculator','Count words','in the writer',m.do,m.nenDo]],'coder/mung','Next: full test').replaceAll('font-size="38"','font-size="44"'), 8);
