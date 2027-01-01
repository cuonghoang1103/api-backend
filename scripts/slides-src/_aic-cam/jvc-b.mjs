// Java Core 5–7. Dùng lại các trang chuẩn của JVC, vẽ phần mô phỏng trong cùng khung cam.
import { lesson as standard } from './jvc.mjs';
import { M, T, ten, hop, nen, trang, lamBo } from './khuon.mjs';

const { lam: blue, luc: green, nau: hot, do: red, xam: ink, toi: dark } = M;
const each = (rows, draw) => rows.map(draw).join('');
const text = (x,y,s,w,m=ink,c=46,a='middle') => T(x,y,s,{w,m,c,a,giua:true});
const panel = (x,y,w,h,m) => hop(x,y,w,h,{n:nen(m),v:m,day:4});
const tag = (x,y,w,h,s,m,c=46) => hop(x,y,w,h,{n:m,r:15}) + text(x+w/2,y+h/2,s,w-24,'white',c);
const edge = (x,y,X,Y,m=blue) => ten(x,y,X,Y,{m,day:9});
const path = (d,m=blue) => `<path d="${d}" fill="none" stroke="${m}" stroke-width="7" stroke-linejoin="round"/>`;
const dot = (x,y,m,r=16) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${m}"/>`;
const note = s => text(960,878,s,1680,hot,46);

// Các lớp lồng nhau, đi từ giao diện công khai xuống dữ liệu nó giữ.
function inside(rows) {
  const dy=548/rows.length;
  return each(rows,(row,i)=>{
    const [name,detail]=row.split('/'), y=220+dy*i, x=115+98*i;
    const m=[blue,ink,hot,green][i];
    return panel(x,y,1920-2*x,790-y,m) + text(x+44,y+dy/2,name,630,m,46,'start') +
      text(1190,y+dy/2,detail,Math.min(860,1400-2*x),ink,40) +
      (i<rows.length-1?edge(x+48,y+dy-8,x+48,y+dy+66,m):'');
  });
}

// Rãnh dọc theo từng đối tượng. Mũi tên nằm dưới lời gọi, đi đúng chiều gửi.
function sequence([actors,...rows]) {
  const names=actors.split('/'), X=i=>315+i*1290/(names.length-1);
  return each(names,(s,i)=>path(`M${X(i)} 320 V792`,M.vien)+tag(X(i)-215,215,430,106,s,[blue,ink,green,hot][i]))+
    each(rows,(row,i)=>{
      const [from,to,...rest]=row.split('/'), x=X(+from), end=X(+to), y=345+(i+1)*434/rows.length;
      const d=Math.sign(end-x), m=d>0?blue:hot;
      return (Math.abs(from-to)>1 ? hop((x+end)/2-406,y-93,812,70) : "")+dot(x,y,m)+edge(x+d*12,y,end-d*8,y,m)+
        text((x+end)/2,y-55,rest.join('/'),Math.abs(x-end)-20,m,44);
    });
}

// Tách một nguồn thành hai phần rồi ghép lại. Hai nhánh có trạng thái riêng.
function merge([source,a,b,out,upper,lower]) {
  return tag(100,411,395,178,source,blue)+tag(1425,411,395,178,out,green)+
    each([a,b],(s,i)=>{
      const y=340+i*320, m=i?hot:blue;
      return edge(516,466+68*i,696,y,m)+panel(720,y-119,480,238,m)+
        text(960,y-42,s,456,m,48)+text(960,y+53,i?lower:upper,450,ink,40)+edge(1224,y,1402,466+68*i,green);
    });
}

// Giữ cả khoảng trắng có trong kết quả javap.
function consoleView(rows) {
  const h=528/rows.length;
  return hop(105,211,1710,586,{n:dark})+each(rows,(row,i)=>{
    const [s,gloss]=row.split(':::'), y=240+(i+.5)*h;
    return T(150,y,s,{a:'start',mono:true,dam:false,giua:true,d:1,c:44,w:gloss?1120:1610,m:i&&!s.startsWith('java ')?'white':'#ffd784'})+
      (gloss?tag(1310,y-43,459,86,gloss,green,40):'');
  });
}

// Đổi x trong finally không đụng tới ô đã lưu.
function returns([step]) {
  const k=+step;
  return hop(110,220,704,554,{n:dark})+each(['2: iload_0','3: istore_1','4: iconst_2','5: istore_0','6: iload_1','7: ireturn'],(s,i)=>{
    const y=284+i*85;
    return (k===Math.floor(i/2)?hop(134,y-40,655,80,{n:hot,r:8}):'')+
      T(209,y,s,{mono:true,a:'start',giua:true,c:49,m:'white'});
  })+each(['Local x','Saved result','Caller'],(s,i)=>{
    const y=309+i*191, m=[1,0,2][k]===i?hot:blue;
    return text(1110,y,s,465,m)+tag(1370,y-70,380,140,[k?'2':'1','1',k===2?'1':'Waiting'][i],m,54);
  });
}

// Thước byte có thể tô một đoạn liên tục và chỉ vào một biên.
function tape(values,y,first,last,m=hot) {
  const dx=1512/values.length;
  return each(values,(v,i)=>tag(204+i*dx,y,dx-8,146,v,i>=first&&i<last?m:blue,54));
}

function flush([step]) {
  const k=+step;
  return each(['OutputStreamWriter','BufferedOutputStream','ByteArrayOutputStream'],(s,i)=>{
    const y=235+i*194, m=k===i?hot:blue, full=i===(k===2?2:0);
    return text(412,y+74,s,601,m,44)+panel(743,y,698,145,m)+
      each(Array(9).fill(0),(_,j)=>hop(767+j*73,y+24,60,97,{r:7,n:full?m:'white'}))+
      text(1634,y+74,full?'33 bytes':'0 bytes',305,m)+
      (i===2?'':edge(1090,y+151,1090,y+186,k===2?hot:blue));
  });
}

function bytes([hex,first,last,a,b]) {
  const values=hex.split(' '), x=204+756*(Number(first)+Number(last))/values.length;
  return text(960,285,a,1590,blue,54)+tape(values,413,+first,+last)+
    edge(x,647,x,574,hot)+text(960,725,b,1600,ink,48);
}

// Các vạch trỏ vào BIÊN, không vào giữa ô. Phần xám nằm ngoài miền dữ liệu đang xét.
function buffer([step]) {
  const k=+step, p=[8,0,5,3][k], limit=[16,8,8,16][k];
  const base=k===3?'he!':'CTCache!', x=i=>160+100*i, px=x(p), lx=x(limit);
  return text(960,249,['put("CTCache!")','flip()','get five bytes','compact()'][k],900,blue,52)+
    text(Math.max(252,px),343,'Position '+p,415,hot)+edge(px,383,px,436,hot)+
    each([...base.padEnd(16)],(s,i)=>{
      const m=s===' '?M.nenXam:k===2&&i<p?ink:k===3||k===2?hot:blue;
      return tag(x(i)+3,448,94,141,s,m,56);
    })+edge(lx,652,lx,599,green)+text(Math.min(1640,lx),699,'Limit '+limit,320,green)+
    text(376,699,'Capacity 16',475,ink)+
    text(960,770,['Eight bytes written','Eight bytes readable','Three unread bytes','Thirteen free slots'][k],1000,hot,44);
}

// Theo dõi riêng một máy khách, phân biệt đăng ký với sự kiện trả về.
function reactor([step]) {
  const k=+step;
  const states=[
    ['Listener','OP_ACCEPT','Accept'],
    ['Client','OP_READ','Reply'],
    ['Client','READ + WRITE','Resume'],
    ['Client','READ + WRITE','Finish write'],
  ];
  // Đường trên chọn khoá sẵn sàng. Đường dưới xử lý và cập nhật đăng ký cho lần kế.
  const [channel,interest,action]=states[k];
  const box=(x,y,title,value,active)=>{
    const m=active?hot:blue;
    return panel(x,y,491,212,m)+text(x+245,y+53,title,465,m,44)+tag(x+18,y+101,455,94,value,m,48);
  };
  return box(112,231,'Channel',channel,k===0)+
    box(713,231,'Interest set',interest,k===2)+
    box(1314,231,'Selected key',['Acceptable','Readable','Writable','Writable'][k],k===1)+
    edge(626,337,691,337)+edge(1227,337,1292,337)+edge(1559,464,1559,549,hot)+
    box(1314,569,'Handle event',action,k===3)+
    box(713,569,'Connection state',['Client added','BULK received','Bytes pending','Queue empty'][k],false)+
    box(112,569,'Next step',['OP_READ','Try write','READ + WRITE','OP_READ'][k],false)+
    edge(1293,675,1229,675)+edge(692,675,627,675)+edge(357,547,357,464)+
    text(960,506,'Remove key from selected set',882,hot,44);
}

// Minh hoạ phần đã ghi và phần còn trong bộ đệm đầu hàng, không theo tỉ lệ.
function output([step]) {
  const k=+step, m=k===2?green:hot;
  return text(485,265,'Connection queue',690,blue)+text(1430,265,'Socket send buffer',750,blue)+
    panel(114,354,730,282,blue)+panel(1076,354,730,282,green)+
    each(Array(7).fill(0),(_,j)=>{
      const sent=k===2||k===1&&j<3;
      return hop(145+j*96,389,85,209,{r:9,n:sent?'white':m})+
        hop(1107+j*96,389,85,209,{r:9,n:sent?green:'white'});
    })+edge(879,492,1041,492,m)+
    text(479,721,['Head ready','Keep the suffix','Head removed'][k],700,ink)+
    tag(1080,663,722,116,k===1?'OP_WRITE on':'OP_WRITE off',m);
}

// Đường đi của hai đối số: ngưỡng được giữ sẵn, chuỗi chỉ đến khi gọi test.
function lambda([step]) {
  const k=+step;
  return hop(110,223,744,563,{n:dark})+
    each([['Link','invokedynamic #20'],['Capture','arg$1 = 5'],['Invoke','test("jvc-6-1")']],([a,b],i)=>{
      const y=316+184*i;
      return (i===k?hop(129,y-78,706,161,{n:hot}):'')+text(182,y-31,a,580,'#ffd784',40,'start')+
        T(182,y+32,b,{mono:true,giua:true,a:'start',c:48,m:'white'});
    })+tag(1070,227,626,117,'Predicate factory',k===0?hot:blue)+edge(1383,356,1383,415)+
    panel(958,433,850,352,blue)+text(1383,492,'Predicate implementation',785,blue)+
    tag(995,551,370,102,k>0?'int 5':'Field',k===1?hot:blue)+
    tag(1404,551,370,102,k===2?'jvc-6-1':'Input',k===2?hot:ink)+
    text(1383,718,k===2?'Length check passes':k===0?'Ready to capture':'Waiting for test',737,k===2?hot:ink);
}

// wrapSink đi ngược, còn accept chuyển từng phần tử xuôi theo chuỗi.
function sinks([step]) {
  const k=+step;
  return text(960,251,'Build from the terminal end',1450,ink,48)+edge(1680,324,252,324,hot)+
    each(['Source','flatMap','filter','findFirst'],(s,i)=>{
      const x=100+446*i, m=3-i===k?hot:3-i<k?green:blue;
      return tag(x,398,376,119,s,m)+text(x+188,608,['Groups','Emit codes','Match A-3','Keep first'][i],382,m,44)
        +(i?edge(x-59,457,x-11,457,blue):'');
    })+edge(252,698,1680,698)+text(960,761,'Values move toward the result',1450,blue,44);
}

function stream([step]) {
  const k=+step;
  return each(['A','B','C'],(g,i)=>{
    const y=229+i*142;
    return text(221,y+54,'Group '+g,251,i?ink:blue,44)+each([1,2,3,4,5],j=>{
      const x=400+(j-1)*284, used=!i&&j<=Math.min(k+1,3), focus=used&&j===k+1;
      const m=focus?hot:used?(j===3?green:ink):M.nhat;
      return used?tag(x,y,242,108,g+'-'+j,m,52):panel(x,y,242,108,m)+text(x+121,y+54,'–',200,ink);
    });
  })+tag(127,683,478,114,'flatMap',blue)+
    tag(715,683,490,114,k===3?'Cancel':k===2?'Match':'Reject',k===3?red:hot)+
    tag(1315,683,478,114,k>=2?'Result A-3':'No result yet',k>=2?green:ink)+
    (k===3?edge(693,740,624,740,red)+edge(1294,740,1224,740,red):
      edge(624,740,693,740,hot)+(k===2?edge(1224,740,1294,740,green):''));

}

function splits([first,second]) {
  return each([first,second],(s,i)=>{
    const [name,l,r]=s.split('/'), total=Number(l)+Number(r), w=1560*l/total, y=245+i*298;
    return text(175,y+34,name,740,ink,49,'start')+text(1725,y+34,total+' items',650,ink,42,'end')+
      tag(175,y+97,w-4,149,l,blue,54)+tag(175+w+4,y+97,1556-w,149,r,green,54)+edge(175+w,y+12,175+w,y+87,hot);
  });
}

function windows([values]) {
  const nums=values.split(' ');
  return tape(nums,252,3,6)+each([0,3,6],(idx,i)=>{
    const size=Math.min(3,nums.length-idx),x=204+216*idx,w=216*size,m=[blue,hot,green][i];
    return path(`M${x+10} 421 v40 h${w-28} v-40`,m)+edge(x+w/2,468,x+w/2,581,m)+
      tag(x+12,612,w-32,151,nums.slice(idx,idx+size).join(', '),m,54);
  });
}

// Một hàng dữ liệu, hai hướng duyệt. Nhãn JDK chỉ là chuỗi trong ví dụ.
function reverse([step]) {
  const k=+step, end=k===2?1764:k===-1?1104:1434;
  const data=['JDK 11','JDK 17','JDK 21','JDK 25','JDK 27'];
  return text(960,257,'Original collection',1140,blue,50)+edge(k===-1?487:157,343,end,343,blue)+
    each(data,(s,i)=>{
      const x=156+330*i;
      return (i===4&&k<2)||(k===-1&&(i===0||i===3))?'':tag(x,407,298,168,s,i===4||k===0&&(i===0||i===3)?hot:blue,52);
    })+(k>0?edge(end,655,157,655,k===1?hot:green):'')+
    text(960,747,['Two initial elements','One insertion at each end','Read the same storage from the right','The view now starts with JDK 27'][k+1],1580,k>=0?hot:ink,48);
}

// Hai mô-đun đọc API. Tra cứu dịch vụ lúc chạy là một bước riêng.
function modules([step]) {
  const k=+step;
  return panel(591,203,738,246,blue)+text(960,263,'ct.cache.api',650,blue,53)+
    tag(622,328,318,89,'CacheClient',blue,44)+tag(977,328,320,89,'CacheStore',blue,44)+
    panel(119,557,623,204,blue)+panel(1178,557,623,204,green)+
    text(431,619,'ct.cache.cli',562,blue,48)+text(1489,619,'ct.cache.memory',562,green,48)+
    text(431,704,'Main',562,ink)+text(1489,704,'InMemoryStore',562,ink)+
    edge(445,536,581,390,k===0?hot:blue)+text(339,413,'requires',340,k===0?hot:blue,46)+
    edge(1469,536,1342,390,k===1?hot:green)+text(1590,413,'requires',340,k===1?hot:green,46)+
    tag(755,478,411,90,['exports','provides','uses'][k],hot)+
    (k===2?ten(1232,461,1301,542,{m:hot,cong:0,day:9})+text(938,640,'ServiceLoader',415,hot,44):'');
}

// Khuôn JVM đặt trần 96M cho đồ thị heap. Dung lượng trên đĩa lấy mốc là bộ JDK đầy đủ.
function disk(rows) {
  const full=parseFloat(rows[0].split('/')[1]);
  return each(rows,(row,i)=>{
    const [name,value]=row.split('/'), m=[blue,green,hot][i], y=273+i*204;
    return text(352,y+64,name,491,m)+hop(645,y,842,128,{n:M.nenXam})+
      hop(645,y,842*parseFloat(value)/full,128,{n:m,r:12})+text(1650,y+64,value,260,m,52);
  });
}

// Cùng một JAR với các lớp thay thế theo phiên bản. Mỗi lần chỉ nạp một HexEncoder.
function archive([step]) {
  const k=+step;
  return panel(100,212,1100,579,blue)+text(650,283,'Multi-Release: true',974,blue,48)+
    each(['Base entry','META-INF/versions/17','META-INF/versions/21'],(s,i)=>{
      const y=404+i*144,m=i===k?hot:blue;
      return tag(146,y-58,664,116,s,m,46)+text(1006,y,'Major '+[52,61,65][i],335,m);
    })+edge(1226,404+k*144,1387,543,hot)+text(1611,346,'Java '+[8,17,21][k],420,hot,56)+
    tag(1411,461,404,164,'HexEncoder',hot)+text(1610,722,'One definition',418,ink,44);
}

// Xuất bản ảnh chụp: tên công khai trỏ vào dữ liệu cũ cho đến khi đổi tên thành công.
function snapshot([step]) {
  const k=+step;
  const file=(x,name,ready,m)=>panel(x,241,566,515,m)+text(x+283,323,name,542,m,49)+
    each(Array(5).fill(0),(_,i)=>hop(x+52,409+61*i,462,36,{n:ready?m:M.vien,r:8}));
  return file(145,'ctcache.snapshot',true,k===2?hot:blue)+
    (k===2?text(1493,506,'Temporary name removed',540,ink,50):
      file(1210,'Temporary file',k===1,k===1?hot:ink))+
    text(960,361,['Write','force(true)','Move'][k],432,hot,49)+
    (k===2?edge(1171,508,741,508,hot):edge(954,508,1177,508,hot))+
    text(960,656,['New data','45 bytes','New data'][k],423,ink);
}

// Cấu hình của từng tiến trình kiểm thử trong ma trận minh hoạ.
function matrix() {
  const rows=[
    ['Java 17','Default','Default','Default'],
    ['Java 21','Default','Default','Default'],
    ['Java 21 strict','Disabled','Disabled','Disallowed'],
    ['Java 25','Disabled','Default','Unavailable'],
  ];
  return each(['Test job','Finalization','Dynamic agents','Security Manager'],(s,i)=>{
    const x=116+426*i;
    return text(x+204,266,s,405,blue,44)+each(rows,(row,j)=>{
      const y=343+j*112,m=i===0?blue:row[i]==='Default'?ink:hot;
      return tag(x,y,407,98,row[i],m,44);
    });
  });
}

const drawings = {
  inside, sequence, merge, term:consoleView, returns, flush, bytes, snapshot,
  buffer, reactor, output, lambda, sinks, stream, splits, windows, reverse,
  modules, disk, archive, matrix,
};
const chapters = {5:'I/O',6:'Streams',7:'Versions'};

export function lesson(key,title,pages) {
  // Mảng thưa giữ đúng số trang và tiến độ khi ghép hai nhóm hình.
  const regular = new Array(pages.length), custom = new Array(pages.length);
  pages.forEach(([kind,t,tip,...args],i)=>{
    const draw=drawings[kind];
    if (!draw) regular[i]=pages[i];
    else custom[i]=trang(t,`<g data-hinh="1">${draw(args)}${note(tip)}</g>`,{buoc:Math.ceil(i*5/(pages.length-1))});
  });
  const {deck,slides}=standard(key,title,regular);
  const bai=key.slice(5).replace('-','.'), chuong=chapters[bai[0]];
  const extra=lamBo({khoa:'Java Core',duong:'courses/java-core-chuyen-sau',chuong,bai,
    chang:['book-open','list','clock','users','flag'].map(icon=>[icon])},custom);
  const css=slides[0].body.split('</style>')[0]+'</style>';
  return {deck,slides:pages.map((_,i)=>{
    const page=slides[i]??extra[i];
    const body=slides[i]?page.body.replace('Java Core · JVM','Java Core · '+chuong):
      css+page.body.replace('x="960" y="1053.0"','x="1390" y="1053.0"')
        .replace('x="68" y="27"','x="68" y="33"').replace(/font-size="(25|30|36)"/g,'font-size="44"');
    return {...page,body};
  })};
}
