import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 10.2 — Dockerfile production cho FastAPI. Số lấy từ: goc/fa-10-2.vi.txt (pack.py, Dockerfile, rebuild.py, 10-2-inspect)
export const meta={so:'10.2',slug:'10-02-dockerfile-fastapi',web:'fa-10-2-dockerfile-fastapi',ten:'Đóng thùng FastAPI bằng Dockerfile',en:'A production Dockerfile',icon:'📦',moc:'Đóng thùng',sau:'10.3 · Biến môi trường và secret',chuong:CH[10],
bar:[['package-open','Too heavy'],['list-checks','What goes in'],['layers-2','Two stages'],['user','Run it safely'],['layers','Layers'],['file-x','Left behind'],['eye','See-through'],['flag','Practice']],
hoi:['Lỡ chép khoá vào image rồi xoá ở dòng sau thì sao?','Lớp đã tạo ra có sửa lại được không?','Người tải ảnh về có mở được từng lớp không?'],lienKet:[['Docker','cuongthai.com/courses/docker','lop']]};

them('on', 'Thùng nhấc không nổi', [
  '“Một, hai, ba, lên!” Chiếc thùng không nhúc nhích. Hai người khiêng nhà nhìn nhau, rồi mở nắp ra xem.',
  'Bên trong có bộ nồi cần mang đi thật, nhưng còn có cả máy khoan, cuộn băng keo và nguyên cái kệ dùng để đóng thùng.',
  'Đóng gói một ứng dụng cũng dễ thành ra như vậy.', 'Phim này mình viết Dockerfile để thùng vừa đủ đồ, dán nhãn rõ, và không giấu chìa khoá nhà bên trong.'
], bia('Who packed\nthe drill?','A production Dockerfile for FastAPI',bt('package-open',1430,390,320,m.cam)+bt('drill',1690,300,150,m.xam)+nv('translator/lo',1450,945,370)));

them('mayem', 'Máy em chạy được mà', [
  'Có một câu mà nghề nào cũng cười: trên máy em chạy được mà. Vậy thì mình chở luôn cái máy của em đi.',
  '{1}Image là chiếc thùng đã dán kín. Trong đó có Python, có gói đúng phiên bản, có mã của bạn, và {a}một tờ giấy ghi câu lệnh để bật.',
  '{2}Container là chiếc thùng ấy khi đã mở ra và đang chạy. Mở ở máy nào thì đồ bên trong cũng y như nhau.'
], 'An image is packed, a container is running',
  b(1,hop(130,250,760,560,{n:m.nenCam,v:m.cam,day:10,r:26})+T(510,325,'Image',{c:66,m:m.cam})+[['code','Python 3.14'],['package','packages, locked'],['file-code','main.py']].map(([ic,t],i)=>bt(ic,230,430+i*95,74,m.nau)+T(300,430+i*95,t,{c:52,a:'start',giua:true})).join('')+md('a',bt('scroll-text',230,715,74,m.do)+T(300,715,'CMD: how to start',{c:52,a:'start',m:m.do,giua:true})))+b(2,ten(920,530,1060,530,{day:14})+hop(1090,250,740,560,{n:m.nenLuc,v:m.luc,day:10,r:26})+T(1460,325,'Container',{c:66,m:m.luc})+bt('play',1460,520,190,m.luc)+T(1460,720,'open and running',{c:54})), 1);

them('nang', 'Bỏ máy khoan ra', [
  'Dự án có nhiều nhóm gói, trong đó pytest hay bộ soát mã chỉ dùng lúc làm. Ra tới máy chủ thì chẳng ai cần.',
  '{1}Bỏ hết mọi nhóm vào thùng: tám mươi bảy gói, một trăm sáu mươi mega. {2}Bỏ nhóm phát triển ra: {a}còn năm mươi chín gói, bốn mươi mốt mega.',
  'Riêng phần gói nhẹ đi gần bốn lần, nên image kéo về máy chủ nhanh hơn. Đồ ít thì chỗ để kẻ xấu lợi dụng cũng ít hơn.'
], 'The server does not need your test tools',
  cdung([['--all-groups',160,m.do],['--no-dev',41,m.luc,'a']],{tu:1,x:260,w:1400,y:760,h:430,c:68,cn:62,sf:(v)=>v+' MB'})+b(1,T(610,925,'87 packages',{c:54,m:m.do}))+b(2,T(1310,925,'59 packages',{c:54,m:m.luc})), 1);

them('khoa', 'Danh sách dán trên thùng', [
  'Hôm nay đóng một thùng, tháng sau đóng lại, làm sao biết đồ bên trong vẫn y như cũ?',
  '{1}Tệp khoá phiên bản ghi rõ từng gói và từng số hiệu.', '{2}Cờ locked bảo uv {a}cài đúng danh sách ấy, lệch với tệp khai báo thì dừng và báo lỗi.',
  'Thiếu cờ này, hai lần dựng ở hai ngày khác nhau có thể bỏ vào thùng hai bản FastAPI khác nhau.', 'Lúc hỏng thì bạn thề là mình chưa sửa gì cả, và bạn nói đúng.'
], '--locked installs exactly what uv.lock says',
  term(90,225,1740,170,'build',m.lam,['uv sync «v#a:--locked» --no-dev'],{c:66})+(()=>{const S=sodo();return b(1,S.nut('l',400,665,'uv.lock',{ic:'list-checks',w:600,h:280,c:70,p:'every exact version',cp:48,m:m.lam}))+b(2,S.nut('y',1380,535,'Matches: install it',{w:820,h:180,c:60,m:m.luc})+S.day('l','y',{m:m.luc,day:12})+S.nut('n',1380,800,'Differs: stop, error',{w:820,h:180,c:60,m:m.do})+S.day('l','n',{m:m.do,day:12}))})(), 2);

them('tang', 'Chỗ đóng và chỗ gửi', [
  'Muốn máy khoan không lọt vào thùng thì đóng ở một chỗ, gửi đi từ chỗ khác. Dockerfile gọi mỗi chỗ là một tầng.',
  '{1}Tầng đầu là gian đóng đồ, có uv, có mọi dụng cụ, bừa bộn thoải mái.',
  '{2}Tầng sau bắt đầu từ một chiếc thùng trống, và {a}chỉ chép đúng thư mục đã xong sang.',
  '{3}Gian đóng đồ thì bỏ lại, không ai chở nó lên máy chủ.'
], 'Pack in one stage, ship the other',
  (()=>{const S=sodo();return b(1,vung(90,235,800,560,'stage 1: build',m.cam)+S.nut('u',290,400,'uv',{ic:'wrench',w:310,h:200,c:60,m:m.cam})+S.nut('l',670,400,'uv.lock',{ic:'file-text',w:360,h:200,c:58,m:m.cam})+S.nut('a',490,665,'/app',{w:480,h:200,c:62,m:m.nau,p:'.venv + main.py',cp:46}))+b(2,vung(1030,235,800,560,'stage 2: the box',m.luc)+S.nut('p',1430,400,'user app',{w:480,h:200,c:60,m:m.luc,p:'not root',cp:46})+S.nut('b',1430,665,'/app',{w:480,h:200,c:62,m:m.luc,p:'.venv + main.py',cp:46,mk:'a'})+S.day('a','b',{day:14,m:m.luc}))+b(3,T(490,890,'thrown away',{c:58,m:m.do})+T(1430,890,'goes to the server',{c:58,m:m.luc}))})(), 3);

them('mot', 'Tầng một: gian đóng đồ', [
  'Nhìn vào mã cho quen mặt. {1}Dòng đầu chọn Python nào, trên Debian nào. {2}Dòng kế mượn chương trình uv.',
  '{3}Rồi chép đúng hai tệp khai báo vào trước, và cài gói.',
  '{4}Mã của bạn {a}vào sau cùng. Nghe như ngẫu hứng, nhưng thứ tự này sẽ tiết kiệm cho bạn khối thời gian, lát nữa mình mở ra xem.'
], 'Stage 1: tools, packages, then your code',
  term(90,225,1740,690,'Dockerfile',m.cam,[{b:1,s:'FROM «v:python:3.14-slim-trixie» AS build'},{b:2,s:'COPY --from=ghcr.io/astral-sh/uv:0.14.0 /uv /bin/uv'},'WORKDIR /app',{b:3,s:'COPY pyproject.toml uv.lock ./'},{b:3,s:'RUN uv sync --locked --no-dev …'},{b:4,s:'«v#a:COPY main.py ./»'}],{c:56,cach:98}), 3);

them('hai', 'Tầng hai: thùng gửi đi', [
  'Tầng hai mở đầu lại từ một Python sạch. {1}Tạo một người dùng thường, không có quyền gì đặc biệt.',
  '{2}Chép thư mục đã xong từ gian đóng đồ sang. {3}Rồi {a}đổi sang người dùng ấy, từ đây chẳng ai là root nữa.',
  '{4}Dòng cuối là tờ giấy ghi câu lệnh bật.',
  'Kẻ nào chui được vào ứng dụng thì cũng chỉ thành một người khách không có chìa phòng nào.'
], 'Stage 2: copy the result, drop root',
  term(90,225,1740,690,'Dockerfile',m.luc,['FROM python:3.14-slim-trixie',{b:1,s:'RUN useradd --uid 10001 --no-create-home app'},{b:2,s:'COPY --from=build /app /app'},{b:3,s:'«v#a:USER app»'},{b:4,s:'CMD ["uvicorn", "main:app",'},{b:4,s:'     "--host", "0.0.0.0", "--port", "8000"]'}],{c:56,cach:98}), 3);

them('nhan', 'Nhãn thùng ghi cho rõ', [
  'Trên nhãn, bạn ghi Python loại nào? {1}Ghi mỗi chữ mới nhất thì tháng sau nó là một món khác, mà nhãn vẫn y nguyên.',
  '{2}Ghi rõ phiên bản Python và phiên bản Debian thì {a}lần nào dựng cũng cùng một họ.',
  '{3}Còn alpine trông nhỏ gọn thật, nhưng thư viện C bên trong khác, có gói Python phải biên dịch lại. Thùng nhẹ mà xếp đồ cả buổi thì cũng mệt.'
], 'Name the Python and the Debian you mean',
  bang2(['FROM','Next month'],[['python:latest','A different thing',m.do],['python:3.14-slim-trixie','Same Python, same Debian',m.luc,['a',1]],['python:3.14-alpine','Another C library',m.cam]],{tu:1,chia:[.52,.48],c:58}).replaceAll('font-size="40"','font-size="46"'), 4);

them('dieu', 'Mở nắp để khách với tới', [
  'Bài trước mình dặn chỉ nghe ở địa chỉ nội bộ, sao giờ lại ghi địa chỉ mở?',
  'Vì chỗ đứng đã khác. {1}Ở bên trong thùng, địa chỉ nội bộ nghĩa là {a}chỉ chính cái thùng ấy, nên bên ngoài gọi mãi không ai nghe.',
  '{2}Cho nghe mở bên trong thì Docker mới nối vào được.', 'Còn cổng nào lộ ra cho đời thấy thì do chỗ mở cổng của Docker quyết định, mình lo ở bài lên máy chủ.'
], 'Inside the box, 127.0.0.1 means the box itself',
  (()=>{const S=sodo();return b(1,vung(980,230,840,300,'the box',m.do)+S.nut('a',400,380,'Docker',{ic:'box',w:460,h:220,c:62,m:m.nau})+S.nut('u',1400,390,'127.0.0.1',{w:640,h:210,c:62,m:m.do,p:'hears only itself',cp:46,mk:'a'})+S.day('a','u',{m:m.do,net:'18 14',day:11})+tron('x',820,385,52,m.do))+b(2,vung(980,600,840,300,'the box',m.luc)+S.nut('c',400,750,'Docker',{ic:'box',w:460,h:220,c:62,m:m.nau})+S.nut('v',1400,760,'0.0.0.0',{w:640,h:210,c:62,m:m.luc,p:'Docker can reach it',cp:46})+S.day('c','v',{m:m.luc,day:12}))})(), 4);

them('ngoac', 'Lời nhờ dừng lịch sự', [
  'Hai dấu ngoặc vuông quanh câu lệnh bật trông vô hại mà quan trọng.',
  '{1}Có ngoặc, Docker nhờ dừng thì Uvicorn nghe thẳng, làm nốt yêu cầu đang dở rồi mới nghỉ.',
  '{2}Không có ngoặc, một shell đứng xen giữa, và lời nhờ {a}có thể không tới tai Uvicorn.',
  '{3}Lời nhờ mà kẹt lại thì Docker chờ mười giây rồi rút điện. Khách nào đang được trả lời dở thì ráng đoán nốt phần còn lại.'
], 'Brackets let the stop signal arrive',
  tt([['Docker','box',m.nau],['shell','terminal',m.xam],['Uvicorn','server',m.lam]],[[1,3,'CMD ["uvicorn", …]   SIGTERM',1,{m:m.luc}],[3,1,'finishes, then stops',1,{tra:1,m:m.luc}],[1,2,'CMD uvicorn …',2,{m:m.do}],[2,3,'may get stuck',2,{m:m.do,rot:true,mk:'a'}],['ghi',1,'10 s, then killed',3,{m:m.do}]],{c:54,bw:380}), 4);

them('doan1', 'Sửa đúng một chữ', [
  'Docker đóng thùng theo từng lớp, mỗi dòng một lớp. Lớp nào không đổi thì dùng lại lớp cũ.',
  'Bạn chép hết mã vào trước, rồi mới cài gói. Giờ sửa một chữ trong mã rồi dựng lại, những gì phải làm lại?',
  'Chỉ lớp chép mã, từ lớp ấy trở xuống, hay cả thùng từ đầu?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Từ lớp ấy trở xuống. Vậy là mọi gói phải cài lại, chỉ vì một chữ.'
], 'You change one letter. What is built again?',
  cau3(hoiH('layers'),460,['Only the COPY layer','That layer and all below it','The whole image'],1,'reviewer/nghi'), 5);

them('lop', 'Hai thứ tự, hai số phận', [
  'Bài chữ có một chương trình nhỏ giả làm Docker để nhìn cho rõ.',
  '{1}Bên này chép hết trước, cài gói sau. Sửa một chữ là phần cài gói phải chạy lại, lần nào cũng thế.',
  '{2}Bên kia chép hai tệp khai báo, cài gói, rồi mới chép mã. {a}Phần cài gói được giữ nguyên, chỉ mấy lớp mỏng phía dưới làm lại.',
  'Vẫn chừng ấy dòng, chỉ đổi chỗ, mà bạn đỡ được bao nhiêu lần ngồi nhìn thanh tiến độ.'
], 'Same lines, another order',
  (()=>{const cotL=(x,t,c,D,l)=>b(l,T(x+425,275,t,{c:56,m:c})+D.map(([s,g,k],i)=>{const z=o2(x,320+i*118,850,104,s,'',g?m.luc:m.do,{c:48,mk:k});return z;}).join(''));return cotL(90,'slow',m.do,[['FROM python …',1],['COPY . ./',0],['RUN uv sync',0],['CMD',0]],1)+cotL(980,'fast',m.luc,[['FROM python …',1],['COPY uv.lock …',1],['RUN uv sync',1,'a'],['COPY . ./',0],['CMD',0]],2)+b(1,T(515,855,'green: kept   red: again',{c:50}));})(), 5);

them('quytac', 'Thùng xếp cao ở góc nhà', [
  'Nhớ quy tắc này bằng mấy chiếc thùng xếp cao ở góc nhà. Muốn đụng vào thùng dưới đáy thì phải bê hết những thùng bên trên xuống.',
  '{1}Vậy thứ ít đổi thì đặt dưới đáy, như Python và Debian.', '{2}Kế đến là các gói, thỉnh thoảng mới đổi. {3}Còn {a}mã của bạn thì trên cùng, vì ngày nào cũng sửa.',
  'Trong Dockerfile thì đáy là dòng đầu tiên, nên đọc từ trên xuống là từ ít đổi tới hay đổi.'
], 'What changes rarely goes in first',
  [['Python, Debian','rarely',m.nau,1,700],['Packages','sometimes',m.cam,2,490],['Your code','every day',m.do,3,280,'a']].map(([t,p,c,l,y,k])=>b(l,o2(330,y,820,190,t,'',c,{c:72,mk:k})+T(1210,y+95,p,{c:62,a:'start',m:c,giua:true}))).join('')+mt(200,890,200,290,'',m.nhat,{day:12})+T(200,250,'last',{c:46})+T(200,945,'first',{c:46}), 5);

them('ignore', 'Đồ phải để lại nhà', [
  'Lệnh chép hết thì đúng nghĩa là hết, kể cả thứ bạn không muốn.',
  '{1}Thư mục gói trên máy bạn được làm cho Mac hay Windows, bỏ vào thùng Linux thì không dùng được. {a}Xui hơn, nó đè lên bản tốt vừa cài.',
  '{2}Lịch sử Git, tệp cấu hình chứa khoá, dữ liệu tập cũng theo vào luôn.',
  '{3}Tệp dockerignore đặt cạnh Dockerfile là danh sách để lại nhà.', 'Hai dấu sao ở đầu dòng nghĩa là nằm trong thư mục nào cũng bị chặn, chứ không riêng thư mục ngoài cùng.'
], '.dockerignore lists what stays at home',
  b(1,o2(90,250,760,190,'.venv','made for your Mac or Windows',m.do,{c:70,cp:44,mk:'a'}))+b(2,o2(90,470,760,190,'.git','your whole history',m.cam,{c:70,cp:44})+o2(90,690,760,190,'.env files','keys and passwords',m.do,{c:70,cp:44}))+b(3,term(980,250,850,630,'.dockerignore',m.luc,['**/.venv','.git','**/__pycache__','**/*.env','pg','uploads','lessons'],{c:58,cach:78})+ten(860,565,970,565,{day:12})), 6);

them('doan2', 'Chìa khoá rơi vào thùng', [
  'Lỡ tay, bạn chép tệp chứa khoá vào image. Phát hiện ra, bạn viết thêm một dòng xoá tệp ấy ngay bên dưới, rồi đẩy image lên kho.',
  'Người tải image về có đọc được khoá không? Không vì đã xoá, đọc được vì lớp cũ còn nguyên, hay chỉ đọc được khi có quyền root?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Đọc được. Dòng xoá chỉ là một lớp mới ghi rằng tệp ấy ẩn đi, còn lớp trước vẫn giữ nó nguyên vẹn.'
], 'Copied on line 4, deleted on line 5. Is it gone?',
  cau3(hoiH('key-round'),460,['Yes, it was deleted','No, the old layer keeps it','Only root can read it'],1,'cuongmini/nghi'), 7);

them('kexau', 'Xấp giấy trong suốt', [
  'Image chẳng phải két sắt, nó giống một xấp giấy trong suốt. {1}Kẻ xấu tải về, rồi bung từng tờ ra soi.',
  '{2}Tờ thứ tư có khoá, tờ thứ năm che lại, và {a}hắn chỉ việc nhấc tờ thứ năm lên.',
  '{3}Khoá truyền qua tham số lúc dựng cũng lộ, vì lịch sử của image in nó ra thành một dòng.',
  'Kho công khai thì ai cũng tải được, khỏi cần phá cửa.'
], 'Anyone who can pull the image can open every layer',
  [['1 to 3','Python, folder',m.nhat],['4','COPY secret.env',m.do],['5','RUN rm secret.env',m.xam]].map(([n,t,c],i)=>b(i===0?0:i===1?1:2,`<path data-hinh="1" d="M${200+i*40} ${640-i*150} l420 -120 l520 120 l-420 130 z" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-width="7"/>`+T(1180+i*40,645-i*150,n+'  '+t,{c:50,a:'start',m:c===m.nhat?m.xam:c}))).join('')+b(2,md('a',T(660,850,'docker save opens them all',{c:58,m:m.do})))+b(3,T(660,930,'docker history shows ARG and ENV',{c:58,m:m.do})), 7);

them('phong', 'Chìa khoá đi đường khác', [
  'Luật ở đây ngắn: không bí mật nào nằm trong image, dù là tệp, là biến môi trường hay tham số lúc dựng.',
  '{1}Chìa khoá được đưa tận tay lúc ứng dụng khởi động, trên chính máy chủ.',
  '{2}Lỡ có khoá lọt vào rồi thì {a}coi như đã mất, đi thay khoá mới. Xoá image thì chẳng lấy lại được bản người khác đã tải.',
  'Giống đánh rơi chìa nhà trong thùng đồ gửi đi: thay ổ khoá, đừng ngồi chờ thùng quay về.'
], 'No secret in the image, ever',
  b(1,(()=>{const S=sodo();return S.nut('i',360,400,'Image',{ic:'package',w:520,h:270,c:68,p:'no keys inside',cp:48,m:m.lam})+S.nut('c',1010,400,'Container',{ic:'play',w:480,h:270,c:66,p:'starting',cp:48,m:m.luc})+S.nut('k',1610,400,'Keys',{ic:'key-round',w:400,h:270,c:66,p:'on the server',cp:46,m:m.cam})+S.day('i','c',{day:12})+S.day('k','c',{day:12,m:m.cam})})())+b(2,md('a',o2(90,680,1740,200,'It leaked?  Make a new key.  Deleting does not help.','',m.do,{c:60}))), 7);

them('cty', 'Soát thùng trước khi gửi', [
  'Ở Sao Mai Express, mỗi Dockerfile mới đi qua một danh sách ngắn trước khi được gộp.',
  '{1}Phiên bản có ghi rõ chưa? {2}Có đổi khỏi root chưa? {3}Câu lệnh bật có ngoặc chưa? {4}Cài gói có khoá phiên bản chưa, và đứng trước mã chưa?',
  '{5}Cuối cùng là {a}trong thùng có bí mật nào không. Câu này mà trả lời ậm ừ thì không ai cho gửi.'
], 'Five checks before a Dockerfile is merged',
  [['tag','Version named?',m.lam],['user','Not root?',m.nau],['brackets','CMD in brackets?',m.cam],['list-checks','Locked, packages first?',m.luc],['key-round','No secret inside?',m.do,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(i<4?90+(i%2)*880:90,235+Math.floor(i/2)*225,i<4?860:1740,205,t,'',c,{c:60,ic,mk:k}))).join(''), 8);

them('pv', 'Phỏng vấn về Dockerfile', [
  '“Vì sao em chép tệp khoá phiên bản vào trước mã nguồn?”',
  '{1}“Vì Docker dùng lại các lớp cũ cho tới lớp đầu tiên bị đổi.', 'Mã em sửa mỗi ngày, còn gói thì ít đổi, nên {a}đặt gói phía trước thì khỏi cài lại.”',
  '“Còn mật khẩu cơ sở dữ liệu em để đâu trong image?”',
  '{2}“Dạ không để ở đâu trong đó cả. Em đưa vào lúc container khởi động.”'
], '“Why copy uv.lock before the code?”',
  pvH('layers','Layers above the change are reused','“I put the password in ENV”'), 8);

them('bt', 'Người soát thùng', [
  'Bạn viết một hàm đọc Dockerfile rồi chê thẳng thắn.', 'Nó chê sáu điều: không ghi phiên bản, chạy bằng root, câu lệnh đi qua shell, không khoá phiên bản, cài gói quá muộn, và có bí mật bên trong.',
  'Bài thử đưa hai bản. Bản viết vội dính cả sáu. Bản tốt hơn chỉ còn một lời chê, vì có tệp cấu hình lọt vào.',
  'Nói thật, Dockerfile trong phim mới được đối chiếu với tài liệu, bài chữ chưa dựng nó thành image. Máy bạn có Docker thì dựng thử nhé.'
], 'Write a function that complains about a Dockerfile',
  viec('inspect_box.py',['6 complaints, in a fixed order','The hasty one gets all 6','The better one: secret inside'],'coder/viet'), 8);

them('tom', 'Còn chùm chìa khoá', [
  '{1}Gói trước, mã sau. {2}Hai tầng để dụng cụ ở lại nhà. {3}Người dùng thường, câu lệnh có ngoặc. {4}Và không có bí mật nào trong thùng.',
  'Thùng đã dán băng keo, nhẹ tênh, sẵn sàng lên xe.',
  'Chỉ có điều chùm chìa khoá vẫn nằm trong tay bạn. Đưa nó tới nhà mới thế nào mà không ai trên đường nhìn thấy?'
], 'A light box, a clear label, no keys inside',
  tom4([['layers','Order','Packages, then code',m.lam,m.nenLam],['copy','2 stages','Tools stay home',m.cam,m.nenCam],['user','Not root','CMD in brackets',m.luc,m.nenLuc],['key-round','No secrets','In any layer',m.do,m.nenDo]],'coder/mung','Next: secrets').replaceAll('font-size="38"','font-size="44"'), 8);
