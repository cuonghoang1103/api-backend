import { M, T, hop, bt, tron, so, nv, ten, noi, viec, b, md, cau3, tom4, ln, term, the1, hang, cot, banner, bia, bang2, tramB, TIM, taoCanh, sodo, vien, vung, muc, tinh, duocMat, bieudo, truc, khuc, CH, hoiH, hangT, pvH, cdung, dothi, tt, lo, o2, mt, vong, cay, doimay, luoi, dongho, den, phan } from '../fa.mjs';
const m = M; export const { canh, them } = taoCanh();
// Bài 13.2 — Tìm nút thắt: pool, luồng, SQL, JSON. Số lấy từ: goc/fa-13-2.vi.txt (look.py, one.py, doctor.py)
export const meta={so:'13.2',slug:'13-02-nut-that',web:'fa-13-2-nut-that',ten:'Ai đang giữ cái vá',en:'Find the bottleneck',icon:'🍜',moc:'Chỗ hẹp',sau:'13.3 · Hết bàn, xin lỗi khách',chuong:CH[13],
bar:[['chef-hat','The narrow place'],['route','The path'],['gauge','Four gauges'],['stethoscope','Read like doctors'],['flask-conical','Change one thing'],['calculator','Calculate'],['user-x','He looks too'],['flag','Practice']],
hoi:['Phở ra chậm, thuê thêm người bưng nhé?','Người bưng đang chờ ai?','Một người chan nước dùng. Vậy phải sửa ở đâu trước?'],lienKet:[['PostgreSQL','cuongthai.com/courses/postgresql','bangbenh'],['Performance','cuongthai.com/courses/performance-load-testing','little']]};

them('on', 'Thuê thêm bốn người bưng', [
  'Quán phở đông quá, phở ra chậm. Ông chủ quyết đoán thuê thêm bốn người bưng bê, đồng phục mới, chụp ảnh đăng lên mạng.',
  'Phở vẫn ra chậm y như cũ. Chỉ khác là giờ có thêm bốn người đứng chờ, rất đẹp.',
  'Trong bếp có đúng một người chan nước dùng. Trước khi thuê thêm ai, hãy đi dọc cái hàng, tới đúng chỗ nó bắt đầu.'
], bia('Four more waiters,\nsame slow soup','Find the bottleneck',bt('chef-hat',1420,370,320,m.nau)+bt('hourglass',1690,340,150,m.do)+nv('builder/lo',1450,945,370)));

them('daychuyen', 'Đường đi của một bát phở', [
  'Một yêu cầu trong ngôi nhà của bạn đi qua bốn chỗ. {1}Vòng lặp, một cho mỗi tiến trình. {2}Bốn mươi luồng, như bốn mươi người bưng.',
  '{3}Năm đường dây tới cơ sở dữ liệu, như năm cái vá. {4}Và {a}PostgreSQL, bếp chính, chỉ có một.',
  'Bể kết nối, tiếng Anh là connection pool, chính là cái giá treo năm cái vá ấy. Ai cần thì lấy, xong thì treo lại.'
], 'Four places on the way',
  (()=>{const S=sodo();return [['Loop','1','repeat',m.lam],['Threads','40','users',m.nau],['Pool','5','cable',m.cam],['PostgreSQL','1','database',m.do]].map(([t,p,ic,c],i)=>b(i+1,S.nut('n'+i,280+i*453,500,t,{ic,w:350,h:300,c:60,m:c,p:'× '+p,cp:62,mk:i===3?'a':undefined})+(i?S.day('n'+(i-1),'n'+i,{day:13}):''))).join('')+T(960,790,'5 ladles on the rack: the connection pool',{c:58,m:m.cam})})(), 1);

them('omcho', 'Chờ chỗ sau, ôm chỗ trước', [
  'Có một chuyện làm mọi thứ rối tung. {1}Người bưng đứng chờ cái vá thì {2}vẫn chiếm chỗ của mình, không bưng cho ai khác được.',
  '{3}Nên khi bếp chậm, vá hết, rồi người bưng cũng hết, {a}và nhìn đâu cũng thấy đầy.',
  'Chỗ đầy là dấu vết, chưa phải thủ phạm. Đoán mò lúc này thì trúng được một, trật được ba.'
], 'A slow kitchen fills everything before it',
  b(1,muc(200,330,1520,'Threads',.96,'38 of 40',{m:m.nau,c:56,h:90}))+b(2,muc(200,560,1520,'Pool',.98,'4.9 of 5',{m:m.cam,c:56,h:90}))+b(3,muc(200,790,1520,'PostgreSQL',1,'slow here',{m:m.do,c:56,h:90,mk:'a'})), 2);

them('dongho', 'Bốn cái đồng hồ', [
  'Không đoán thì đặt đồng hồ. Khoá có sẵn một tệp nhỏ, gắn vào ứng dụng bằng một dòng. {1}Cứ hai mươi phần nghìn giây nó nhìn một lần.',
  '{2}Nó đếm luồng bận, đường dây bận, {3}bộ xử lý làm việc bao nhiêu, và {a}mỗi yêu cầu gửi mấy câu hỏi xuống cơ sở dữ liệu, mất bao lâu.',
  'Nó chỉ dài bảy mươi dòng, bạn nên đọc. Ông thợ sửa đồng hồ nào cũng mở nắp ra xem trước.'
], 'A clock at every place',
  b(1,term(90,235,1740,200,'main.py',m.lam,['gauges.«v:install»(app, engine)'],{c:64}))+b(2,o2(90,490,560,340,'threads','busy, of 40',m.nau,{c:66,cp:54})+o2(680,490,560,340,'pool','busy, of 5',m.cam,{c:66,cp:54}))+b(3,o2(1270,490,560,160,'cpu','',m.lam,{c:66})+o2(1270,670,560,160,'sql, sql_ms','',m.do,{c:62,mk:'a'})), 3);

them('bonduong', 'Bốn đường chậm', [
  'Bài chữ dựng bốn đường, mỗi đường chậm một kiểu. {1}Một đường tra cân nặng rồi gọi điện hỏi giá đối tác. {2}Một đường chỉ gọi điện.',
  '{3}Một đường lục mười sự kiện trong bảng bốn trăm nghìn dòng. {4}Một đường {a}gửi ba nghìn đơn cùng lúc.',
  'Tám mươi người cùng kéo tới. Thử ghi ra giấy xem mỗi đường cạn thứ gì trước, rồi hẵng xem tiếp.'
], '4 routes, 80 people at once',
  [['phone','/price','one small query, then a call',m.nau],['phone-call','/quote','only the call, 30 ms',m.cam],['search','/history','10 rows out of 400,000',m.do],['file-json','/all','3,000 parcels as JSON',m.lam,'a']].map(([ic,t,p,c,k],i)=>b(i+1,o2(150,235+i*176,520,154,t,'',c,{c:60,ic,mk:k})+T(730,235+i*176+77,p,{c:58,a:'start',giua:true}))).join(''), 3);

them('doan1', 'Vá hết mà bếp rảnh', [
  'Đường hỏi giá: năm đường dây bận sạch. Nhưng câu hỏi xuống cơ sở dữ liệu chưa tới một phần nghìn giây, và bộ xử lý gần như ngủ.',
  'Vá thì hết mà bếp thì rảnh. Chuyện gì đang xảy ra?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Người bưng cầm cái vá trên tay, đứng gọi điện hỏi giá hành. Vá có làm gì đâu, nhưng chẳng ai mượn được.'
], '/price: pool 4.9 of 5, sql_ms 0.8, cpu 0.13. Why?',
  cau3(hoiH('soup'),460,['Connections are held during the call','The database is too slow','Python computes too much'],0,'cuongmini/nghi'), 4);

them('ketqua', 'Bốn bệnh nhân', [
  'Bảng thật đây. {1}Hỏi giá: đường dây đầy, câu hỏi thì nhanh. {2}Báo giá: chỉ có luồng đầy.',
  '{3}Lịch sử: mỗi câu hỏi mất hơn mười ba phần nghìn giây. {4}Tất cả: {a}bộ xử lý chạm trần.',
  'Bốn đường đều có luồng gần đầy. Nhìn mỗi cột ấy thì cả bốn bệnh nhân cùng một toa thuốc, và ba người sẽ uống nhầm.'
], '80 users for 2 seconds, on the lesson’s laptop',
  bang2(['Route','pool','threads','cpu','sql_ms'],[['/price','4.9','38.3','0.13','0.8',m.nau],['/quote','0.0','39.6','0.29','0.0',m.cam],['/history','4.9','39.0','0.44','13.4',m.do],['/all','0.0','39.1','1.0','0.0',m.lam,['a',3]]],{tu:1,chia:[.28,.18,.18,.18,.18],c:62}).replaceAll('font-size="40"','font-size="46"'), 4);

them('docbacsi', 'Đọc từ cuối dây chuyền', [
  'Bác sĩ không đọc bảng từ trái qua phải. {1}Chỗ sau làm đầy chỗ trước, nên đọc từ cuối: hỏi cơ sở dữ liệu trước tiên.',
  '{2}Rồi tới đường dây, {3}rồi bộ xử lý, {4}{a}cuối cùng mới tới luồng.',
  'Sửa đúng chỗ đầy nằm cuối dây, mấy chỗ trước thường tự vơi. Như thông cái bồn: chẳng ai bắt đầu từ vòi nước.'
], 'Ask the end of the chain first',
  (()=>{const S=sodo();return [['Threads','users',m.nau],['CPU','cpu',m.lam],['Pool','cable',m.cam],['SQL','database',m.do]].map(([t,ic,c],i)=>S.nut('n'+i,280+i*453,430,t,{ic,w:340,h:250,c:62,m:c})+(i?S.day('n'+(i-1),'n'+i,{day:9}):'')).join('')+[3,2,1,0].map((i,k)=>b(k+1,i===0?md('a',so(4,280,700,62,m.nau)):so(k+1,280+i*453,700,62,[m.nau,m.lam,m.cam,m.do][i]))).join('')+ten(1640,850,280,850,{m:m.xam,day:12})+T(960,925,'read in this order',{c:54})})(), 4);

them('bangbenh', 'Bệnh nào thuốc nấy', [
  '{1}Quá nhiều câu hỏi cho một câu trả lời: bệnh hỏi lắt nhắt, tải gộp là khỏi. {2}Một câu hỏi lâu: xem kế hoạch chạy, thêm chỉ mục.',
  '{3}Đường dây đầy mà câu hỏi nhanh: treo cái vá lại sớm. {4}Bộ xử lý chạm trần: tính ít đi. {5}{a}Chỉ có luồng đầy: họ đang chờ người khác.',
  'Còn không gì đầy cả thì đừng sửa gì ở đây. Hàng người đang ở chỗ khác.'
], 'The first match wins, from top to bottom',
  [['sql > 10','too many questions','selectinload',m.do],['sql_ms ≥ 10','a slow question','EXPLAIN, index',m.do],['pool full','held too long','give it back early',m.cam],['cpu ≥ 0.9','computing','compute less',m.lam],['threads full','waiting for others','await, or more threads',m.nau]].map(([t,p,s,c],i)=>b(i+1,o2(100,225+i*142,440,126,t,'',c,{c:54,mk:i===4?'a':undefined})+T(590,225+i*142+63,p,{c:54,a:'start',giua:true})+T(1150,225+i*142+63,s,{c:54,a:'start',giua:true,m:c}))).join(''), 4);

them('traved', 'Treo cái vá lại trước', [
  'Chữa đường hỏi giá bằng cách nào? {1}Mã cũ gọi điện khi vẫn còn đang trong khối giữ đường dây.',
  '{2}Mã mới: hỏi cân nặng xong {a}thì ra khỏi khối, đường dây về bể, rồi mới gọi điện.',
  'Khác nhau có một lần thụt dòng. Bốn dấu cách, và lát nữa bạn sẽ thấy chúng đáng giá bao nhiêu.'
], 'One indentation, a very different shop',
  b(1,term(90,235,1740,330,'before: calling with the ladle in hand',m.do,['with engine.connect() as db:','    weight = weight_of(db, code)','    «d:return partner(weight)»   «l:# 30 ms on the phone»'],{c:58,cach:84}))+b(2,term(90,610,1740,330,'after: hang it back first',m.luc,['with engine.connect() as db:','    weight = weight_of(db, code)','«x#a:return partner(weight)»'],{c:58,cach:84})), 5);

them('doan2', 'Tăng bể cho đường lịch sử', [
  'Đường lịch sử cũng có bể đầy: năm trên năm. Diễn đàn nào cũng bảo: đầy thì tăng. Ta tăng lên hai mươi, gấp bốn.',
  'Đường này nhanh lên mấy lần?',
  'Dừng video và đoán nhé.|2.6',
  '{1}Một phẩy ba. Giờ hai mươi người cùng lục một cái tủ, chen vai nhau, nên ai cũng lâu hơn.'
], '/history: pool 5 → 20. How much faster?',
  cau3(hoiH('cable'),460,['4 times','2 times','1.3 times'],2,'tutor/nghi'), 5);

them('bangsau', 'Mỗi lần đổi một thứ', [
  'Bài chữ đổi sáu thứ, mỗi lần chỉ một, đo cả bốn đường. {1}Tăng bể: chỉ cứu đường hỏi giá.',
  '{2}Trả đường dây sớm: {a}hỏi giá nhanh gần tám lần mà không tốn đồng nào.', '{3}Thêm chỉ mục: chỉ cứu lịch sử. {4}Trang nhỏ lại: chỉ cứu đường gửi tất cả.',
  '{5}Và bốn tiến trình: cứu được ba, riêng lịch sử thì gần như đứng yên.'
], 'How many times faster? 1.0 means nothing',
  (()=>{const H=['price','quote','history','all'],R=[['pool 5 → 20',[4.0,1.0,1.3,1.0],1],['back early',[7.9,1.0,0.9,1.0],2],['index',[1.0,1.0,4.5,1.0],3],['50, not 3000',[1.0,1.0,1.0,2.8],4],['4 workers',[4.2,1.8,1.1,1.8],5]];const X=(j)=>640+j*300;return H.map((h,j)=>T(X(j)+140,265,'/'+h,{c:54,m:m.nau})).join('')+R.map(([t,V,l],i)=>b(l,T(590,300+i*128+58,t,{c:54,a:'end',giua:true})+V.map((v,j)=>{const g=v>=1.5,x=T(X(j)+140,300+i*128+58,v.toFixed(1),{c:g?64:50,m:g?'#fff':m.nhat,giua:true});return `<rect data-hinh="1" x="${X(j)}" y="${300+i*128}" width="280" height="114" rx="16" fill="${g?m.luc:'#eeeeee'}"/>`+(i===1&&j===0?md('a',x):x)}).join(''))).join('')})(), 5);

them('muoisau', 'Mười sáu buổi chiều', [
  'Cả bảng có hai mươi bốn ô. {1}Mười sáu ô gần như chẳng xảy ra gì, dù thay đổi nào nghe cũng rất có lý.',
  '{2}Mỗi ô là một buổi chiều làm việc. {a}Đo trước thì bạn chỉ mất tám buổi, và cả tám đều có ích.',
  'Sửa trúng rồi thì nút thắt dời sang chỗ khác, lúc nào cũng vậy. Hết vá thì tới lượt thiếu người bưng.'
], '24 good ideas, 16 of them useless here',
  luoi(160,300,900,[[24,'#c9ced2']],{n:24,cot:6})+b(1,luoi(160,300,900,[[8,'#c9ced2'],[16,m.do]],{n:24,cot:6})+T(1450,400,'16',{c:130,m:m.do})+T(1450,480,'changed almost nothing',{c:50}))+b(2,luoi(160,300,900,[[8,m.luc],[16,m.do]],{n:24,cot:6})+md('a',T(1450,700,'8',{c:130,m:m.luc}))+T(1450,780,'really helped',{c:50})), 5);

them('little', 'Tính, đừng đoán', [
  'Cần bao nhiêu đường dây? Có một định luật dễ thương: {1}số người trong phòng bằng số người tới mỗi giây, nhân thời gian mỗi người ở lại.',
  '{2}Giữ đường dây ba mươi lăm phần nghìn giây, có năm đường, thì {a}nhiều nhất chừng một trăm bốn mươi lượt mỗi giây.',
  'Phép đo ra một trăm ba mươi sáu. Không bộ xử lý nào trên đời đổi được con số đó, dù bạn mua loại đắt nhất.'
], 'Little’s law: in the room = arrivals × stay',
  b(1,o2(90,250,480,230,'in the room','',m.cam,{c:62})+T(630,365,'=',{c:96,giua:true})+o2(690,250,520,230,'per second','',m.lam,{c:62})+T(1270,365,'×',{c:96,giua:true})+o2(1330,250,500,230,'seconds','each one stays',m.nau,{c:62,cp:48}))+b(2,T(960,640,'5  =  ?  ×  0.035',{c:88})+md('a',T(960,790,'5 / 0.035 ≈ 140 per second',{c:80,m:m.luc}))+T(960,890,'measured: 136',{c:58})), 6);

them('tinhnguoc', 'Mười bốn cái, hay chưa tới một', [
  'Tính ngược lại cũng được. Muốn bốn trăm lượt mỗi giây. {1}Giữ ba mươi lăm phần nghìn giây thì cần mười bốn đường dây.',
  '{2}Trả sớm, chỉ giữ hai phần nghìn giây, thì {a}chưa cần tới một đường.',
  'Mua cho đủ mười bốn cái vá, hay dặn nhau đừng cầm vá đi gọi điện? Câu dặn thì miễn phí.'
], '400 per second: how many connections?',
  b(1,T(480,280,'held 35 ms',{c:60,m:m.do})+luoi(170,340,620,[[14,m.do]],{n:14,cot:5})+T(480,820,'14',{c:110,m:m.do}))+b(2,T(1440,280,'held 2 ms',{c:60,m:m.luc})+luoi(1378,340,124,[[1,m.luc]],{n:1,cot:1})+md('a',T(1440,820,'0.8',{c:110,m:m.luc}))), 6);

them('worker', 'Bốn người bưng, một đầu bếp', [
  'Chạy bốn tiến trình là phản xạ của nhiều người. {1}Nó sinh ra để tính toán: thêm tiến trình là thêm nhân xử lý.',
  '{2}Đường hỏi giá cũng nhanh, nhưng vì mỗi tiến trình mang theo bể riêng, thành hai mươi đường dây.',
  '{3}Còn câu hỏi chậm thì {a}đứng yên. Việc nằm ở PostgreSQL, mà bếp chỉ có một. Đúng chuyện ông chủ quán ở đầu bài.'
], '4 workers, but only one PostgreSQL',
  (()=>{const S=sodo();return b(1,doimay(110,270,760,560,4,{cot:2,m:m.lam,chu:()=>'worker'})+T(490,910,'4 times the CPU',{c:54,m:m.lam}))+b(2,T(1010,480,'pool × 4',{c:54,m:m.cam})+ten(890,540,1140,540,{m:m.cam,day:16}))+b(3,S.nut('p',1480,540,'PostgreSQL',{ic:'database',w:620,h:360,c:72,m:m.do,p:'still just one',cp:54,mk:'a'}))})(), 6);

them('cty', 'Nhóm Sao Mai dời hàng người', [
  'Nhóm Sao Mai thấy bể đầy, tăng bể thật mạnh tay. Số đo nhích lên một chút, cả nhóm đập tay nhau.',
  '{1}Rồi cơ sở dữ liệu đuối. {2}Hàng người đâu có biến mất, {a}nó dọn sang đứng trong bếp, chắn luôn lối của phần mềm kế toán.',
  '{3}Hôm sau họ thêm một dòng chỉ mục, trả bể về như cũ. Hàng người tan. Dòng ấy ngắn hơn cả tin nhắn chúc mừng.'
], 'The queue did not go, it moved',
  (()=>{const S=sodo();return b(1,S.nut('a',330,400,'Your API',{ic:'server',w:440,h:260,c:62,m:m.lam,p:'a bigger pool',cp:52})+S.nut('d',1010,400,'PostgreSQL',{ic:'database',w:480,h:260,c:62,m:m.do,p:'out of breath',cp:52})+S.day('a','d',{day:20,m:m.do}))+b(2,S.nut('k',1610,400,'Accounting',{ic:'calculator',w:420,h:260,c:58,m:m.nau,p:'also waiting',cp:50,mk:'a'})+S.day('k','d',{day:11,m:m.nau,net:'16 14'}))+b(3,term(90,660,1740,210,'the real fix',m.luc,['CREATE INDEX by_parcel ON «x:events (parcel)»'],{c:62}))})(), 6);

them('kexau', 'Hắn cũng lập cái bảng này', [
  'Kẻ xấu đứng ngoài cũng lập đúng cái bảng ấy. {1}Địa chỉ nào tốn hắn một dòng lệnh, {2}{a}mà tốn bạn một phần mười giây tính toán?',
  'Hắn không cần cơn lũ nào cả. {3}Ba cái máy tính xách tay, gọi đúng một đường, là đủ.',
  'Tìm kiếm mơ hồ, xuất dữ liệu, xin một trăm nghìn dòng: thực đơn ưa thích. Khách gọi một ly trà đá rồi nhờ hầm cả nồi xương.'
], 'Cheap for him, expensive for you',
  b(1,muc(200,340,1520,'His cost',.02,'one line',{m:m.do,c:58,h:100}))+b(2,muc(200,580,1520,'Your cost',.95,'0.1 s of CPU',{m:m.lam,c:58,h:100,mk:'a'}))+b(3,T(960,820,'search %a%  ·  export  ·  ?limit=100000',{c:60,m:m.nau})+T(960,900,'3 laptops are enough',{c:54})), 7);

them('phong', 'Biết trước hắn', [
  'Phòng thế nào? {1}Biết đường đắt nhất của mình trước hắn, lập bảng chỉ mất một phút.',
  '{2}Trang có trần, xin bao nhiêu cũng chỉ được chừng ấy. {3}Giới hạn theo người gọi. {4}{a}Và trang đồng hồ không bao giờ trả lời người lạ.',
  'Còn một cái trần chung cho cả nhà nữa. Cái đó hay tới mức được hẳn một bài riêng.'
], 'Know your most expensive route first',
  [['list-ordered','Find the most expensive route',m.lam],['ruler','A maximum page size',m.nau],['user-check','A limit for each caller',m.cam],['lock','/gauges is not for strangers',m.do,'a']].map(([ic,t,c,k],i)=>b(i+1,o2(150,235+i*172,1620,152,t,'',c,{c:60,ic,mk:k}))).join(''), 7);

them('pv', 'Phỏng vấn: API chậm, thêm tiến trình nhé', [
  '“API chậm. Em thêm bốn tiến trình là xong chứ?”',
  '{1}“Dạ em xem số đo trước. {a}Nếu bộ xử lý chạm trần thì thêm có ích. Nếu câu hỏi xuống cơ sở dữ liệu chậm thì thêm cũng như không.”',
  '“Bể kết nối đầy thì tăng bể?”',
  '{2}“Dạ, em xem ai đang giữ đường dây. Có khi chỉ cần trả sớm hơn, trước khi gọi ra ngoài.”'
], '“It is slow. Shall we add workers?”',
  pvH('stethoscope','Measure first: CPU, SQL, pool, threads','“Yes, more workers, bigger pool”'), 8);

them('bt', 'Vị bác sĩ của máy chủ', [
  'Bạn viết một hàm nhận các số đo, trả về chẩn đoán đầu tiên khớp, theo đúng thứ tự từ cuối dây chuyền.',
  'Viết xong thì cố tình đổi chỗ hai luật, chạy lại, xem bệnh nhân nào uống nhầm thuốc. Đó là lúc bạn hiểu vì sao có thứ tự.',
  'Rồi gắn đồng hồ vào dự án của bạn, dồn tải lên đường chậm nhất, đổi đúng một thứ, đo ba trước ba sau.'
], 'Write the doctor, then swap two rules',
  viec('doctor.py',['suspect(told, pool=5, threads=40)','Swap two rules: who gets the wrong medicine?','Your slowest route: change one thing'],'coder/viet'), 8);

them('tom', 'Một cái vá, treo đúng chỗ', [
  '{1}Chỗ đầy là dấu vết, chưa phải thủ phạm. {2}Đọc từ cuối dây chuyền.', '{3}Mỗi lần đổi một thứ. {4}Thêm tiến trình thì giúp tính toán, không giúp câu hỏi chậm.',
  'Quán phở cho bốn người mới đi nấu nước dùng. Phở ra ào ào, ông chủ lại chụp ảnh.',
  'Nhưng rồi quán lên báo, và hôm sau cả nghìn người kéo tới.', 'Bếp nào cũng có sức tối đa. Tới lúc đó thì nói gì với người thứ một nghìn?'
], 'Hang the ladle back, then count again',
  tom4([['footprints','Full = a trace','not the cause',m.lam,m.nenLam],['arrow-left','Last place first','SQL, pool, CPU',m.cam,m.nenCam],['flask-conical','One change','then measure',m.luc,m.nenLuc],['cpu','Workers','for computing only',m.do,m.nenDo]],'coder/mung','Next: saying no').replaceAll('font-size="38"','font-size="44"'), 8);
