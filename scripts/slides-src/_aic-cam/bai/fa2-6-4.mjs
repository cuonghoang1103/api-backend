import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 6.4 — Mẻ bánh cháy. Số lấy từ: goc/fa-6-4.vi.txt, naive, night, health và try_better.
export const meta={so:'6.4',slug:'06-04-xu-ly-loi-job',web:'fa-6-4-xu-ly-loi-job',ten:'Xử lý lỗi trong tác vụ nền',en:'Error handling in background work',icon:'🍪',moc:'Thử lại',sau:'6.5 · Lab 6: không tin nào bị mất',chuong:CH[6],
 bar:[['cookie','Burnt batch'],['split','Classify'],['timer','Backoff'],['hand','Claim'],['clock','Lease'],['bell','Alert'],['shield','Limits'],['flag','Try again']],
 hoi:['Vì sao phải đếm trước khi gửi?','Nếu chương trình dừng ngay trong lúc gửi thì không kịp đếm sau.','Lưu lượt thử cùng thời hạn giữ việc.'],lienKet:[['Background Jobs','cuongthai.com/courses/background-jobs','het']]};
const chu=(x,y,t,mau=m.xam,c=58)=>T(x,y,t,{c,m:mau,giua:true});
const khay=(x,y,k,chay=false)=>'<g data-hinh="1" transform="translate('+x+' '+y+') scale('+k+')">'+hop(-235,-155,470,310,{n:'#e8eff5',v:m.lam,day:12})+[-145,0,145].map(dx=>[-70,70].map(dy=>'<circle cx="'+dx+'" cy="'+dy+'" r="58" fill="'+(chay?'#51342b':'#ffcd77')+'" stroke="#ad5d27" stroke-width="6"/>'+bt('cookie',dx,dy,83,chay?'#da9776':m.nau)).join('')).join('')+'</g>';

them('on', 'Mẻ cháy', [
  'Mùi khét vừa bốc lên, thợ bánh đã kéo khay cháy ra, định cho mẻ mới vào chiếc lò vẫn quá nóng.',
  'Mình vội gọi thợ dừng lại, vì tiệm còn thiếu bánh quy chứ đâu có thiếu than.',
  'Nhưng nếu cứ để mẻ hỏng đứng đầu danh sách thì những khách khác chờ đến bao giờ?',
  'Mình sẽ tìm cách cho việc hỏng một cơ hội làm lại mà vẫn để việc khác đi tiếp.'],
  bia('Another\nbatch?','Handling failures in background jobs',khay(1450,365,.88,true)+nv('cuongmini/lo',1450,950,420)));

them('mac', 'Ba khay chờ', [
  'Nhìn hàng khay ở tiệm, mình lấy mẻ cũ nhất chưa xong ra làm trước.',
  '{1}Mẻ đầu ổn, mẻ giữa hỏng mà chưa ai đánh dấu xử lý, nên đổi người làm thì vẫn gặp đúng mẻ giữa.',
  '{2}Ở Sao Mai Express, ba lá thư cũng xếp theo cách ấy.',
  'Chỉ cần lá thứ hai ghi địa chỉ không tồn tại là người mới cứ chọn lại {a}lá thư không thể gửi được.'],
  'The oldest unfinished job keeps coming back', khay(375,460,1)+b(1,khay(960,460,1,true)+khay(1545,460,1))+b(2,chu(375,750,'Sent',m.luc)+md('a',chu(960,750,'Bad address',m.do))+chu(1545,750,'Still waiting',m.nau)), 1);

them('bantruoc', 'Dòng chưa tới', [
  'Đây là đoạn chương trình cũ sau khi đã lấy được việc cần làm.',
  '{1}Mình gọi hàm gửi, rồi định ghi đã xong và lưu lại.',
  '{2}Khi {a}hàm gửi báo lỗi, lượt làm việc dừng ở đó và vòng lặp bên ngoài bắt lỗi để chạy lại.',
  'Hai dòng phía dưới nhìn vẫn rất ngay ngắn, chỉ tiếc là máy chẳng bao giờ đi tới đó với địa chỉ này.'],
  'An exception prevents the final update', term(100,255,1190,560,'naive.py',m.lam,['            if job is None:','                return',{b:1,s:'            «v#a:send(job.data["to"])»'},{b:1,s:'            job.state = "done"'},{b:1,s:'            db.commit()'}],{c:51})+b(2,bt('circle-x',1555,450,210,m.do)+chu(1555,680,'No commit',m.do)), 1);

them('doan1', 'Thử bật lại', [
  'Trong lab, mình gọi lại hàm lấy việc mỗi khi gặp địa chỉ hỏng, tổng cộng bốn lượt.',
  'Theo bạn, lá cuối sẽ được gửi một lần, vẫn chờ, hay cũng bị đánh dấu sai địa chỉ?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Lá cuối vẫn chờ vì cả bốn lượt đều dừng ở lá thứ hai.',
  'Chương trình còn chưa đọc tới địa chỉ cuối thì làm sao biết đúng hay sai.'],
  'What will four starts do for letter three?', cau3(hoiH('rotate-ccw'),460,['Sent once','Still waiting','Marked invalid'],1,'reviewer/nghi'), 1);

them('chia', 'Hỏng ở đâu', [
  'Lúc này mình hỏi người đứng lò một câu thôi, đợi lò nguội bớt thì nướng mẻ mới có khá hơn không?',
  '{1}Nếu nơi nhận chỉ đang bận thì có lý do để chờ rồi thử lại.',
  '{2}Còn địa chỉ không tồn tại thì chờ đến khi bánh nguội cũng chẳng mọc thêm địa chỉ.',
  'Mình {a}tách việc ấy ra để người phụ trách sửa, nhường chỗ cho lá thư đang chờ.'],
  'Will waiting change the outcome?', (()=>{const S=sodo();return S.nut('f',395,568,'Send failed',{ic:'mail',w:510,h:265,c:57})+b(1,S.nut('b',1450,370,'Retry later',{ic:'timer',w:630,h:230,c:61,m:m.lam})+S.day('f','b',{t:'Busy',c:49}))+b(2,S.nut('x',1450,785,'Needs review',{ic:'user',w:630,h:230,c:60,m:m.do,mk:'a'})+S.day('f','x',{t:'Invalid',c:49}));})(), 2);

them('trang', 'Giữ lại mẻ hỏng', [
  'Mình để riêng mẻ cháy để người phụ trách còn xem vì sao hỏng, chứ không lẳng lặng vứt đi.',
  '{1}Trong bảng việc, ngoài trạng thái đang chờ và đã xong còn có trạng thái ngừng thử tự động.',
  '{2}Gặp {a}địa chỉ sai, mình chuyển thẳng sang đó.',
  'Nếu lỗi nằm ở mã của mình, bản sửa sau có thể giúp được nên bài tập cho thử lại có giới hạn.'],
  'A stopped job should remain visible', khay(365,485,1,true)+chu(365,805,'Set aside',m.nau)+b(1,term(685,260,1135,335,'worker.py',m.lam,['        except «v#a:NoSuchAddress» as error:','            …']))+b(2,chu(1310,755,'Bad address → dead',m.do,51)), 2);

them('nghi', 'Đừng thử dồn', [
  'Còn với nơi đang bận, nếu cả nghìn người cùng gọi lại sau mỗi giây thì bên nhận lấy đâu ra lúc nghỉ.',
  '{1}Mình nới dần khoảng cách giữa các lần gọi, cách này thường gọi là {a}backoff.',
  '{2}Trong mô phỏng, sau lần hỏng đầu mình nghỉ một phút, lần kế nghỉ hai phút, rồi bốn, rồi tám.',
  'Càng về sau mình càng ít làm phiền nơi đang bận.'],
  'Give a busy service time to recover', chu(960,285,'Backoff · minutes between attempts',m.nau,57)+b(1,md('a',bt('timer',345,585,245,m.cam)))+b(2,cdung([['Wait A',1,m.lam],['Wait B',2,m.lam],['Wait C',4,m.cam],['Wait D',8,m.nau]],{x:580,w:1170,y:810,h:380,c:46})), 3);

them('moc', 'Đừng nhầm khoảng với mốc', [
  'Bạn đặt ngón tay ở mốc không, khi mình vừa gọi và nhận tin báo bận nhé.',
  '{1}Sau một phút mình gọi lần hai, cộng hai phút nữa thì lần ba ở {a}phút thứ ba.',
  'Trong lab có lá thư đi được ngay lần ấy.',
  '{2}Với nơi cứ báo bận, cộng tiếp bốn rồi tám thì đến phút thứ bảy và mười lăm, đủ năm lần gọi nên mình dừng.'],
  'Five attempts span fifteen minutes', truc(200,555,1500,[0,1,3,7,15].map(t=>[t/15,String(t)]),{c:55})+b(1,[0,1,3].map(t=>bt('mail',200+t*100,405,80,t===3?m.luc:m.lam)).join('')+md('a',chu(520,800,'1 + 2 = 3 min',m.luc)))+b(2,[7,15].map(t=>bt('mail',200+t*100,405,80,m.do)).join('')+chu(1300,800,'3 + 4 + 8 = 15 min',m.do)), 3);

them('lech', 'Khi cùng quay lại', [
  'Có một điều mình cố tình bỏ đi trong mô phỏng để bạn cộng phút cho dễ.',
  '{1}Nếu các việc cùng hỏng và cùng nghỉ đúng từng ấy phút thì đến hẹn cả nhóm lại ùa về một lượt.',
  '{2}Khi chạy thật mình có thể cho mỗi việc chờ thêm một chút {a}ngẫu nhiên, gọi là jitter.',
  'Mỗi khay được xê dịch một chút thôi mà cửa lò đã đỡ đông.'],
  'Spread retries around the scheduled time', chu(405,410,'Same delay',m.do)+chu(405,765,'With jitter',m.luc)+[410,765].map((y,j)=>truc(760,y+98,950)+b(j+1,[0,1,2,3].map(i=>bt('mail',j?930+235*i:850,y+(j?0:42-i*64),60,j?m.luc:m.do)).join(''))).join('')+b(2,md('a',chu(1225,617,'Random extra wait',m.luc,49))), 3);

them('doan2', 'Đếm lúc nào', [
  'Có loại việc vừa gọi đến là cả chương trình dừng đột ngột, không kịp chạy đoạn xử lý lỗi.',
  'Bạn sẽ lưu số lần thử sau khi gửi, trong lúc bắt lỗi, hay ngay trước khi gửi?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Mình lưu trước, vì hai chỗ kia đều có thể chẳng bao giờ tới được.',
  'Đợi lấy bánh ra mới đếm thì lần nào mất điện giữa chừng cũng coi như chưa hề bật lò.'],
  'The process stops inside send. When do we count?', cau3(hoiH('power-off'),460,['After sending','In the exception handler','Before sending'],2,'tutor/nghi'), 4);

them('nhan', 'Mượn khay có hạn', [
  'Trước khi đưa khay vào lò mình ghi đã nhận mẻ này, kèm mốc người khác được quay lại lấy nếu mình chưa báo xong.',
  'Quyền giữ việc trong một khoảng thời gian như vậy gọi là lease.',
  '{1}Trong lab mình tăng số lần thử, đặt hạn sau {a}hai phút rồi lưu ngay.',
  '{2}Kể từ đây, dù chương trình dừng khi gửi, số lần đã thử vẫn còn trong bảng.'],
  'Reserve the job and record the attempt first', term(110,250,1150,570,'worker.py',m.lam,['LEASE = timedelta(minutes=2)','MOST = 5','…',{b:1,s:'    job.tries += 1'},{b:1,s:'    job.due = now + «v#a:LEASE»'},'    …',{b:1,s:'    db.commit()'}])+b(2,dongho(1545,515,183,1,'2 min',m.lam,{p:'Attempt saved'})), 4);

them('gui', 'Khoảng giữa hai lần lưu', [
  'Bạn có để ý sau khi giao khay cho thợ thì mình không cần giữ tay trên dòng việc nữa không?',
  '{1}Lần lưu đầu đã giữ chỗ có hạn nên trong lúc chờ gửi thư mình không để giao dịch nào mở.',
  '{2}Gửi xong mình mới lưu kết quả ở {a}lần thứ hai.',
  'Lúc đó mình có thể đánh dấu xong, hẹn thử lại hoặc dừng hẳn để chờ người xem.'],
  'No database transaction stays open during send', tt([['Database','database',m.luc],['Worker','settings',m.lam],['Mail','mail',m.nau]],[[2,1,'Commit claim',1,{}],[2,3,'Send',1,{}],[3,2,'Result',2,{tra:1}],[2,1,'Commit result',2,{mk:'a'}]],{c:50}), 4);

them('het', 'Năm lần dừng', [
  'Thử theo dõi riêng việc làm chương trình dừng trong lab, bắt đầu từ phút không.',
  '{1}Cứ hết hai phút giữ chỗ, người tiếp theo lại nhận việc, đến phút thứ tám là vừa đủ năm lần gửi thử.',
  '{2}Ở phút thứ mười, chương trình mới thấy đã hết lượt nên {a}ngừng thử mà chẳng gọi gửi lần thứ sáu.',
  'Giữa các lần ấy những lá thư khác vẫn đi được.'],
  'Five crashes do not trigger a sixth send', truc(230,555,1450,[0,2,4,6,8,10].map(t=>[t/10,String(t)]),{c:55})+b(1,[0,1,2,3,4].map(i=>tron('power-off',230+290*i,390,70,m.do)).join(''))+b(2,bt('ban',1680,390,153,m.nau)+md('a',chu(960,820,'Minute 10 · stop before sending',m.nau,63))), 5);

them('ngan', 'Hai người cùng làm', [
  'Nhưng nếu một mẻ làm bình thường đã mất ba phút mà mình chỉ giữ khay hai phút thì sao?',
  '{1}Ngay khi hết hai phút, người khác có thể nhận lại việc dù người đầu vẫn đang làm.',
  '{2}Nếu nhận ngay thì có {a}một phút hai người cùng làm, nên thư có thể đi hai lần.',
  'Mình đặt giới hạn chờ cho từng cuộc gọi rồi chọn hạn giữ dài hơn hẳn lượt chạy hợp lệ lâu nhất.'],
  'A short lease can put two people on one job', chu(960,290,'First worker · 3 minutes',m.lam)+phan(210,390,1500,130,[['Lease · 2 min',2,m.lam],['Still busy',1,m.do]])+b(1,mt(1210,690,1690,690,'Second worker',m.do,{dy:-60,c:48}))+b(2,md('a',chu(960,855,'3 − 2 = 1 minute of overlap',m.nau,64))), 5);

them('do', 'Đếm và đo tuổi', [
  'Mình đếm số việc ngừng thử rồi tìm hạn sớm nhất trong các việc đang chờ.',
  '{1}Trong lab có ba việc ngừng thử, còn việc đang chờ đến hạn lúc mười một giờ mười tám phút đêm.',
  '{2}Kiểm lúc mười một giờ rưỡi, lấy ba mươi trừ mười tám ra {a}mười hai phút trễ.',
  'Nếu hàng rỗng thì chẳng có hạn để trừ, còn hạn ở tương lai sẽ cho số âm.',
  'Cả hai trường hợp đều chưa có việc trễ, nên mình báo độ trễ bằng không.'],
  'How far past due is the earliest deadline?', term(110,240,1700,315,'health.py · overdue example',m.lam,['    …','    waited = now - oldest if oldest else "no time"'],{c:59})+b(1,chu(410,645,'3 stopped',m.do,70)+chu(1260,645,'23:18 → 23:30',m.lam,65))+b(2,md('a',chu(960,760,'30 − 18 = 12 min overdue',m.nau,60)+chu(960,895,'Empty or future only → no overdue jobs',m.luc,53))), 6);

them('cty', 'Ai xem khay riêng', [
  'Ở Sao Mai Express, mình hỏi nhóm trực xem khi có việc ngừng thử thì ai nhận thông báo.',
  '{1}Người trực cần mở được danh sách ấy và nhìn thấy lý do đủ rõ để tìm chỗ sửa.',
  '{2}Sau khi sửa nguyên nhân, người phụ trách mới cho {a}việc đó chạy lại rồi xem kết quả.',
  'Khay cháy cất kỹ đến mức chẳng ai tìm ra thì tiệm chỉ được mỗi cái bếp trông gọn hơn thôi.'],
  'Every stopped job needs an owner', (()=>{const S=sodo();return S.nut('q',385,490,'Stopped jobs',{loai:'db',w:525,h:320,c:55})+b(1,S.nut('p',1490,490,'On call',{ic:'bell',w:535,h:280,c:63})+S.day('q','p',{t:'Alert',c:56,m:m.do}))+b(2,md('a',chu(960,840,'Fix the cause → requeue → verify',m.luc,63)));})(), 6);

them('kexau', 'Một yêu cầu nhân lên', [
  'Khi khách được chọn nơi nhận thông báo, người phá có thể chọn nơi liên tục báo lỗi để mình cứ gọi lại.',
  '{1}Mười nghìn đơn mà mỗi đơn gọi đủ năm lần thì thành {a}năm mươi nghìn lượt gọi, có thể dồn sang máy người khác.',
  '{2}Mình giới hạn số việc đang mở theo khách và tạm ngừng cả nơi nhận nếu lỗi liên tiếp.',
  'Địa chỉ khách đưa cũng phải được kiểm để tránh gọi vào mạng nội bộ.'],
  'Retries multiply traffic to a failing destination', bieudo([['Orders',10000,'10,000',m.lam],['Calls',50000,'50,000',m.do,'a']],{tu:0,w:870,y:245,cao:430,c:55})+b(1,chu(960,715,'10,000 × 5 = 50,000',m.nau,60))+b(2,chu(960,880,'Limit customers and destinations',m.luc,54)), 7);

them('kin', 'Lỗi cũng chứa dữ liệu', [
  'Còn một chỗ người trực rất hay mở là cột ghi lý do hỏng.',
  'Nếu mình chép nguyên lời báo lỗi, trong đó có thể kèm địa chỉ khách hoặc cả mật khẩu dùng để kết nối.',
  '{1}Mình chọn câu ngắn đã soạn sẵn, đủ phân biệt nơi nhận bận với địa chỉ sai.',
  '{2}Với lỗi do mã trong bài tập, mình chỉ giữ {a}tên loại lỗi để còn biết đường tìm.'],
  'Keep secrets out of the error column', bt('eye',330,500,230,m.do)+chu(330,720,'Raw error',m.do)+b(1,mt(530,495,920,495,'Filter',m.nau)+o2(955,325,775,335,'Short reason','Busy or invalid',m.lam,{c:65,cp:54}))+b(2,md('a',chu(1325,810,'Bug → class name only',m.luc,53))), 7);

them('pv', 'Phỏng vấn', [
  '“Có người tự bật lại chương trình mỗi khi hỏng rồi, sao em phải đếm lượt?”',
  '{1}“Dạ, khởi động lại vẫn có thể chọn đúng việc làm máy dừng, nên em {a}lưu lượt trước lúc gửi và đặt hạn giữ.”',
  '“Nếu cứ báo bận thì sao?”',
  '“Em giãn khoảng cách giữa các lần thử rồi báo người trực khi hết lượt.”',
  '{2}Nói cứ thử đến khi được thì có lẽ tiệm phải tuyển riêng một người đứng chờ.'],
  '“Why not just restart the worker?”', pvH('timer','Count first and limit attempts','“Retry until it works”',{c:54}), 7);

them('bt', 'Thử bằng đồng hồ giả', [
  'Bạn thử thay nơi gửi thật bằng một hàm giả biết xin nghỉ sáu trăm giây, rồi xem có ai gọi lại sớm hơn không.',
  'Tiếp theo cho thư hết hạn trong lúc chờ và đếm xem còn cuộc gọi nào sau hạn không.',
  'Cuối cùng bạn sửa nguyên nhân, cho một việc đã ngừng được chạy lại rồi yêu cầu chạy lại lần nữa.',
  'Lần thứ hai có được cấp thêm lượt khi việc đã quay về hàng chờ không?'],
  'Test three ways to stop a retry', viec('Control time in the test',['Respect a 600 s minimum wait','Count sends after expiry','Request a second revival'],'coder/viet'), 8);

them('tom', 'Lấy mẻ mới', [
  '{1}Gặp mẻ hỏng, mình xem chờ thêm có giúp được gì rồi {2}mới hẹn thử thưa dần và có giới hạn.',
  '{3}Trước khi làm phải lưu lượt cùng hạn giữ, {4}còn việc ngừng thử phải có người nhận xử lý.',
  'Nếu mẻ mới đã giao tận tay khách mà mình chưa kịp ghi xong thì sao?',
  'Đến bài thực hành, bạn sẽ thử ngắt máy ngay lúc ấy để tìm cách giữ đủ tin mà không tính tiền trùng.'],
  'What to do with a failed batch', tom4([['split','Classify','Can it recover?',m.cam,m.nenCam],['timer','Backoff','Bound retries',m.lam,m.nenLam],['hand','Lease','Count first',m.luc,m.nenLuc],['bell','Review','Notify staff',m.do,m.nenDo]],'coder/mung','Next: Lab 6').replaceAll('font-size="38"','font-size="44"'), 8);
