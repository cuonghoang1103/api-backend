import fs from 'node:fs';
import { additional } from './_loi.mjs';
import { strict as assert } from 'node:assert';
import { esc, pre } from '../../pro192-practice/nguon/_chung.mjs';
import { hai, lap } from '../../java-core-practice/nguon/_chung.mjs';

// Lời giải viết tay: loi-giai/*.txt, mỗi đề một khối "=== tag" gồm [vi] và [en].
const giaiTay = new Map();
const thuMuc = new URL('loi-giai/',import.meta.url);
for (const file of fs.readdirSync(thuMuc).filter(f=>f.endsWith('.txt')).sort()) {
  for (const block of fs.readFileSync(new URL(file,thuMuc),'utf8').split(/^=== /m).slice(1)) {
    const match=block.match(/^(\S+)\n\[vi\]\n([\s\S]*?)\n\[en\]\n([\s\S]*)$/);
    assert.ok(match,file+' '+block.slice(0,20));
    const [,tag,vi,en]=match;
    assert.ok(!giaiTay.has(tag),tag);
    giaiTay.set(tag,{vi:vi.trim(),en:en.trim()});
  }
}
// Cất mã ra trước rồi mới xét **đậm**, để chữ đậm bọc được quanh mã và dấu * trong mã giữ nguyên.
const dam = s => {
  const ma=[];
  return esc(s).replace(/`([^`]+)`/g,(_,x)=>'\u0001'+(ma.push(x)-1)+'\u0002')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(\S[^*\u0001]*?)\*/g,'<em>$1</em>')
    .replace(/\u0001(\d+)\u0002/g,(_,n)=>'<code>'+ma[n]+'</code>');
};
// Đoạn cách nhau bằng dòng trống; dòng "- " là gạch đầu dòng; "[code]" là chỗ chèn mã đáp án.
const dung = (text,code) => text.split(/^\[code\]$/m).map(part=>part.trim().split(/\n{2,}/).filter(Boolean).map(block=>{
  const lines=block.split('\n');
  const first=lines.findIndex(l=>l.startsWith('- '));
  if(first<0) return '<p>'+dam(lines.join(' '))+'</p>';
  return (first?'<p>'+dam(lines.slice(0,first).join(' '))+'</p>':'')+'<ul>'+lines.slice(first).map(l=>'<li>'+dam(l.slice(2))+'</li>').join('')+'</ul>';
}).join('')).join(code);

const samples=JSON.parse(fs.readFileSync(new URL('_mau-sql.json',import.meta.url)));
const concepts=new Map(fs.readFileSync(new URL('_khai-niem.txt',import.meta.url),'utf8').trim().split('\n').map(line=>{
  const [key,text]=line.split('|');
  return [key,hai(text)];
}));
const reasoning=new Map(fs.readFileSync(new URL('_lap-luan.txt',import.meta.url),'utf8').trim().split('\n').map(line=>{
  const [key,text]=line.split('|');
  return [key,hai(text)];
}));
const notes = new Map();
for (const n of [3,4,5,6]) {
  const file = new URL('_huong-dan-'+n+'.txt',import.meta.url);
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file,'utf8').trim().split('\n')) {
    const [id,...fields]=line.split('|');
    assert.ok(!notes.has(id),id);
    assert.equal(fields.length,id.includes('-') ? 5 : 1,id);
    notes.set(id,fields.map(hai));
  }
}
const p = s => '<p>'+esc(s)+'</p>';
const h = s => '<h4>'+s+'</h4>';
const pieces = text => text.split(/(?<=[.?!]) (?=[A-ZÀ-Ỹ0-9@])/u);
export function teach(ex,s,key,i,slug,proof) {
  const tag=key+'-'+(i+1);
  if(s.guide) notes.set(tag,s.guide.map(hai));
  assert.ok(notes.has(tag),tag);
  const concept=s.concept?hai(s.concept):concepts.get(tag)??notes.get(key)[0];
  const [scene,question,guide,near,trace]=notes.get(tag);
  const manual=s.type==='manual';
  const java=s.type==='java';
  const choice=s.type==='choice';
  const sql=s.type==='sql-pg';
  const old=ex.moTa;
  const story=hai(s.story);
  const walk=s.walk.map(hai);
  const trap=hai(s.trap), alt=hai(s.alt);
  const request=hai(s.ask);
  const req=lap(l=>pieces(request[l]).map(esc));
  const first=ex.viDu?.[0];
  const sample=first?.output;
  const prompt=lap(l=>{
    const vi=l==='vi';
    const link='<a href="/courses/spring-boot/learn?lessonSlug='+slug+'">'+(vi?'Xem bài học':'Open lesson')+'</a>';
    const intro=p(scene[l])+(['35-2','37-5','42-5','46-1','54-5','55-1','66-1'].includes(tag)?p(story[l]):'')+'<p>'+esc(concept[l])+' '+link+'</p>';


    if(tag==='111-3')req[l].push(vi?'Nếu đổi sang static và A thêm Mic, B thêm Lens, test nào sẽ trượt khi cả hai đều đòi danh sách có đúng một phiếu? Thử đảo thứ tự.':'With a static list, A adds Mic and B adds Lens. Which test fails if both expect exactly one ticket? Reverse their order.');
    if(tag==='34-1')req[l].push(vi?'Nếu hai luồng cùng in, bạn có thể đảm bảo kết quả như lần chạy tuần tự không? Giải thích bằng một cách xen kẽ thao tác.':'Can two simultaneous prints guarantee the sequential result? Explain using one possible interleaving.');
    if(tag==='42-2')req[l].push(vi?'Tự thử trên giấy với tên USB MIC. Hãy đề xuất cách truyền tên nhiều từ mà vẫn giữ kín mã tủ.':'Trace USB MIC on paper. Propose a way to send multiword names without exposing the locker.');
    if(tag==='36-3')req[l].push(vi?'Giả sử tệp có đúng tên nhưng thiếu lab.Desk. Bạn kiểm gì trong JAR trước khi sửa điều kiện trên bean?':'Suppose the filename is correct but lab.Desk is missing. What would you inspect in the JAR before changing the bean condition?');
    if(tag==='64-5')req[l].push(vi?'Đọc ba kế hoạch bên dưới. Hãy giải thích vì sao chỉ mục có thể đúng mà PostgreSQL vẫn quét bảng.':'Compare the three plans below. Explain why PostgreSQL may scan the table even with the correct index.');
    const file=java?' · Task.java → Task.solve':sql?' · query.sql':choice?' · '+(vi?'Chọn một đáp án':'Pick one answer'):tag==='196-2'?' · card.html':' · Desk.java';
    const task=h((vi?'Việc của bạn':'Your task')+file)+'<ul>'+req[l].map(t=>'<li>'+t+'</li>').join('')+'</ul>';
    let material='';
    if (choice && /^sb-(1[567]|2[01]|19)-/.test(slug)) {
      material=pre(s.code);
    } else if (choice) {
      const comparison=s.example ? hai(s.example[1]) : trace;
      const input=s.example && first.input.includes('~') ? hai(first.input)[l] : first.input;
      material=pre(s.code)+h(vi?'Trường hợp đối chiếu':'Comparison case')+pre(input+'\n'+first.output)+p(comparison[l]);
    }
    if (java) {
      const input=s.inputs[0],output=proof?.ra[0]??'';
      material=(s.guide?'':p(hai(s.scope)[l]))+(proof?.observed?pre(proof.observed):'')+
        h(vi?'Thử với dữ liệu này':'Try this input')+pre(input)+pre(output)+p(trace[l]);
    }
    if (sql) {
      const result=samples[tag]??'';
      const example=ex.tests.kiem[0].thu??ex.tests.kiem[0].kiemTra??s.db;
      const value=result.includes('|||')?result.split('|||')[vi?1:0]:result;
      material=pre(s.db)+h(vi?'Kết quả trên dữ liệu mẫu':'Sample result')+
        (example===s.db?'':pre(example))+pre(value)+p(trace[l]);
      if(result) ex.viDu=[{input:example,output:result,explanation:trace}];
    }
    if (manual) {
      const files=Object.keys(ex.khoiDau);
      const map=files.map(f=>{
        const base=f.split('/').at(-1);
        const role={
          'pom.xml':'Maven · JDK 21 · Spring Boot 4.1.2 · JUnit',
          'App.java':vi?'Điểm khởi động của Spring Boot trong gói lab':'Spring Boot entry point in the lab package',
          'application.properties':'127.0.0.1:8090 · desk.days=14',
          'DeskTest.java':guide[l],
          'Desk.java':near[l],
          'form.html':vi?'Hiển thị giá trị và lỗi theo từng ô':'Renders field values and errors',
          'parts.html':vi?'Chứa phần đầu trang dùng chung':'Defines the shared header',
          'card.html':vi?'Ghép phần đầu trang với tên thiết bị':'Combines the header with the device label'
        }[base];
        return '<li><code>'+f+'</code> '+esc(role??(vi?'Tệp SQL áp dụng theo thứ tự phiên bản':'SQL applied in version order'))+'</li>';
      });
      map.sort((a,b)=>Number(b.includes('DeskTest'))-Number(a.includes('DeskTest'))||Number(b.includes('Desk.java'))-Number(a.includes('Desk.java')));
      const verdict=ex.dauRa[l].split(vi?' So kết quả':' Compare the results')[0];
      const observed=old[l].slice(old[l].indexOf(vi?'<h4>Bản đầu':'<h4>Starter'));
      const instructions=tag==='196-2'?(vi?'Mở thư mục chứa pom.xml. Chạy mvn test trước và sau khi sửa card.html. Giữ nguyên DeskTest.java.':'Open the directory containing pom.xml. Run mvn test before and after editing card.html. Leave DeskTest.java intact.'):vi?'IntelliJ hoặc VS Code · Mở thư mục chứa pom.xml · Chạy mvn test trước và sau khi sửa Desk.java · Giữ nguyên DeskTest.java':'IntelliJ or VS Code · Open the folder containing pom.xml · Run mvn test before and after editing Desk.java · Leave DeskTest.java intact';
      const failed=verdict.split('.')[0];
      const firstTest=failed.match(/(?:trượt |Initially )(\w+)/)?.[1];
      const read=vi?'DeskTest.'+firstTest+' · Dòng đỏ đầu tiên cần tìm tên phép kiểm, expected (kỳ vọng) và actual (thực tế) hoặc Caused by (nguyên nhân) nếu Spring dừng sớm':'DeskTest.'+firstTest+' · On the first red line look for the test name and expected versus actual, or Caused by if startup fails';
      material=h(vi?'Tự hỏi trước khi chạy':'Predict before running')+p(question[l])+h(vi?'Mở tệp theo thứ tự này':'Where to start')+'<ol>'+map.join('')+'</ol>'+p(instructions)+p(read)+p(ex.tieuDe[l]+' · '+verdict.replace('. ',' → '))+
        (old[l].includes('H2 2.3.232')?p(vi?'H2 2.3.232 trong bộ nhớ · SQL do Hibernate tạo cho H2':'H2 2.3.232 in memory · Hibernate SQL for H2'):'')+
        observed+p(trace[l])+p(vi?'Kiểm bài · Dán log hoặc ảnh chụp, rồi gửi trợ giảng qua chat kèm tên '+ex.tieuDe.vi:'Check panel · Paste a log or screenshot, then send it to the tutor in chat with the title '+ex.tieuDe.en);
    }
    const decoderNote={
      '97-1':vi?'Bộ đọc JWT trong test chỉ nhận chữ demo và tạo danh tính U1. Khi triển khai thật, bạn cần xác minh chữ ký, nơi phát, bên nhận và thời hạn.':'The test decoder accepts only demo and supplies U1. A deployed decoder must verify the signature, issuer, audience and expiry.',
      'm10-1':vi?'Chuỗi demo đại diện cho U1 trong cả hai lần gọi. Test dùng bộ đọc giả để tập trung vào quyền sở hữu sau bước xác thực.':'The literal demo represents U1 in both calls. The stub decoder isolates ownership checks after authentication.',
      'm12-1':vi?'Cả hai lượt đều dùng danh tính U1 do bộ đọc thử tạo từ demo. Đổi thứ tự để xem kết quả trước có ảnh hưởng đến lần sau không.':'Both requests use U1 from the demo decoder. Reverse the calls to see whether the first result affects the second.'
    }[tag];
    if(decoderNote)material+=p(decoderNote);
    if(tag==='64-5'){
      const plans=fs.readFileSync(new URL('_ke-hoach.txt',import.meta.url),'utf8');
      material+=h(vi?'PostgreSQL 14.19 · Trước chỉ mục, sau chỉ mục, sau khi thêm 10.001 dòng':'PostgreSQL 14.19 · Before indexing, after indexing, after 10,001 more rows')+pre(plans);
    }
    return intro+task+material;
  });
  const explanation=lap(l=>{
    const vi=l==='vi';
    const tay=giaiTay.get(tag);
    if(tay){
      const ma=java?pre(s.body):sql?pre(s.query):manual?pre(sample):'';
      assert.ok(!ma||/^\[code\]$/m.test(tay[l]),tag+' thiếu [code] '+l);
      return dung(tay[l],ma);
    }
    const work=vi?'Đi làm gặp ở đâu':'On the job';
    const evidence=java && proof?.wrongInput ? pre(s.wrong[0]+' → '+s.wrong[1])+pre(proof.wrongInput+'\n'+proof.wrongOutput.trimEnd()+' → '+proof.expected.trimEnd()):'';
    const program=java?pre(s.body):sql?pre(s.query):manual?pre(sample):'';
    const extension={
      '34-1':vi?'Ví dụ, A nối chữ rồi tạm dừng trước khi chuyển sang String. B nối tiếp và đọc AB. Khi A tiếp tục, cả hai đều có thể nhận AB. Nếu A đọc trước khi B nối thì A nhận A. Phép thử tuần tự không đủ để chứng minh an toàn.':'For example, A appends and pauses before converting to String. B appends and reads AB. When A resumes, both can receive AB. If A reads before B appends, A gets A. Sequential testing cannot prove safety.',
      '36-3':vi?'Một tệp đúng tên nhưng thiếu lab.Desk khiến Boot không có ứng viên này để xét. Kiểm nội dung tệp trong JAR trước khi sửa điều kiện tạo chuông. Một phép thử đăng ký trực tiếp có thể xanh trong khi JAR vẫn thiếu danh sách.':'A correctly named file missing lab.Desk leaves Boot without that candidate. Inspect the packaged list before changing the bell condition. Direct registration can pass even when the JAR lacks the list.',
      '42-2':vi?'Nếu tên có khoảng trắng, hãy nhận đối tượng có trường label riêng. Với tên USB MIC, bản công khai cần id 7, label usb mic và số lượt 3. Ánh xạ từng trường sang View để B1 không lọt ra ngoài.':'For names with spaces, accept an object with a separate label field. USB MIC should yield ID 7, label usb mic and count 3. Map fields explicitly into View to keep B1 private.',
      '64-5':vi?'Hai kế hoạch đầu đều ghi Seq Scan rồi Sort. Bốn dòng quá ít để việc đọc chỉ mục có lợi rõ rệt. Sau khi thêm 10.001 phiếu của người khác và cập nhật thống kê bằng ANALYZE, PostgreSQL chọn Index Only Scan. Điều kiện member thu hẹp vùng đọc, còn thứ tự id trong chỉ mục giúp bỏ bước Sort.':'The first two plans use Seq Scan and Sort. Four rows offer little benefit from an index. After adding 10,001 loans for other borrowers and refreshing statistics with ANALYZE, PostgreSQL chooses Index Only Scan. The member condition narrows the scan, and indexed ID order removes the Sort step.'
    }[tag];
    const firstStep=reasoning.get(tag)?.[l]??walk[0][l];
    return h(vi?'Cách nghĩ':'How to reason')+p(firstStep)+p(walk[1][l])+program+p(trace[l])+(extension?p(extension):'')+h(vi?'Khi nào sai':'Where it goes wrong')+p(trap[l])+evidence+
      h(vi?'Cách khác':'Another approach')+p(alt[l])+h(work)+p(story[l]);
  });
  ex.moTa=prompt;
  ex.yeuCau=[];
  ex.goiY=[question,guide,near];
  const second=s.secondMistake ?? additional[tag];
  ex.loiHayGap=[trap,second ? hai(second) : lap(l=>question[l]+' '+guide[l])];
  ex.the=[...new Set(ex.the)];
  if(choice && second) {
    const comparison=hai(s.example[1]);
    const context=s.example[3]?.includes('~') ? hai(s.example[3]) : story;
    ex.viDu=[{input:context,output:comparison,explanation:trace}];
  }
  ex.giaiThich=explanation;
  if(choice)ex.tests.cauHoi[0].giaiThich=explanation.en+'|||'+explanation.vi;
  if(first && !(choice && second))first.explanation=s.example ? hai(s.example[1]) : trace;
  if(java)ex.dauVao=lap(l=>pieces(request[l])[0]);
  return ex;
}
