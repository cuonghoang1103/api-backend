import fs from 'node:fs';
import { teach } from './_day.mjs';
import { strict as assert } from 'node:assert';
import { CAN_GHI, deJava, pre, esc } from '../../pro192-practice/nguon/_chung.mjs';
import { hai, lap, cap } from '../../java-core-practice/nguon/_chung.mjs';
import { xaoCauHoi } from '../../_chung/tracNghiem.mjs';
import { sqlPg, kq, kqAn, sau, chan, duoc } from '../../postgresql-practice/nguon/_chung.mjs';
import { starters } from './_sql.mjs';
import { sample } from './_doi-chieu.mjs';
import { projects } from './_du-an.mjs';
import './_p3.mjs';
import './_p4.mjs';
import './_p5.mjs';
import './_p6.mjs';
import './_p7.mjs';
import './_p8.mjs';
import './_p9.mjs';
import './_p11.mjs';
import './_p4v.mjs';
import './_p5v.mjs';
import './_p6v.mjs';
import course from '../../../courses/spring-boot.mjs';

const json = name => JSON.parse(fs.readFileSync(new URL(name, import.meta.url)));
const evidence = json('_maven.json');
const http = json('_http.json');
const answers = json('_ket-qua.json');
const pair = s => s.includes('~') ? hai(s) : {en:s,vi:s};
const both = s => {const {en,vi}=pair(s);return en+'|||'+vi;};
const para = (s,l) => '<p>'+esc(pair(s)[l])+'</p>';
const levels = ['Làm quen','Vững','Như đi làm','Phỏng vấn'];
const kinds = {
  read:'Đọc mã~Read code', log:'Điều tra~Investigate', fix:'Sửa lỗi~Debug',
  test:'Viết kiểm thử~Write tests', review:'Góp ý mã~Review code', refactor:'Sắp lại mã~Refactor',
  ticket:'Phiếu công việc~Work ticket', interview:'Phỏng vấn~Interview',
  build:'Viết mã~Implement', lab:'Dự án~Project', data:'Dữ liệu bẩn~Dirty input'
};
const main = `import java.util.Scanner;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) {
        var input = new Scanner(System.in, StandardCharsets.UTF_8);
        while (input.hasNextLine()) {
            System.out.println(Task.solve(input.nextLine()));
        }
    }
}
`;
const task = body => `import java.util.*;
import java.time.*;
import java.util.stream.*;

final class Task {
    static String solve(String line) {
${body.trim().replace(/^.+/gm,'        $&')}
    }
}
`;
const seen = (key,side,match) => {
  const rows = evidence[key][side].trace.filter(s=>match.test(s));
  assert.ok(rows.length,key+' '+side+' '+match);
  return rows.map(s=>s.replace(/^OBS /,'').trimEnd()).join('\n');
};
const source = key => projects[key].start['src/main/java/lab/Desk.java'].split('\n\n').slice(2).join('\n\n');

function info(id,topic,level,kind,title,story,ask,walk,trap,alt) {
  const [idea,detail] = walk;
  const name = kinds[kind];
  const text = lap(l=>`<h4>${l==='vi'?'Cách nghĩ':'How to reason'}</h4>`+
    para(idea,l)+para(detail,l)+
    `<h4>${l==='vi'?'Ca dễ sai':'Counterexample'}</h4>`+para(trap,l)+
    `<h4>${l==='vi'?'Lựa chọn khác':'Alternative'}</h4>`+para(alt,l));
  return {
    id,tieuDe:hai(title),doKho:['EASY','MEDIUM','HARD','HARD'][level],
    phut:[10,20,30,40][level],diem:[10,15,25,30][level],
    khaiNiem:[topic,hai(name).en,'Spring Boot 4.1.2'],tienQuyet:['Java 21'],
    the:['spring-boot',levels[level],hai(name).vi,...(kind==='interview'?['interview']:[])],
    moTa:lap(l=>`<p><strong>${cap(name,l)}</strong> · ${cap(story,l)}</p>`+para(ask,l)),
    goiY:[story,idea,detail,alt].map(pair),loiHayGap:[pair(trap),pair(detail)],
    giaiThich:text,dauVao:pair(story),dauRa:pair(ask),
    yeuCau:[pair(ask)]
  };
}
export const choice = (title,story,ask,code,options,walk,trap,alt,kind='read') =>
  ({type:'choice',title,story,ask,code,options,walk,trap,alt,kind});
export const model = (kind,title,story,ask,scope,inputs,body,patch,wrong,walk,trap,alt,opts={}) =>
  ({type:'java',kind,title,story,ask,scope,inputs,body,patch,wrong,walk,trap,alt,opts});
export const spring = (title,story,ask,walk,trap,alt,match=/^OBS /,kind='fix') =>
  ({type:'manual',title,story,ask,walk,trap,alt,match,kind});
export const sql = (title,story,ask,db,query,wrong,checks,walk,trap,alt) =>
  ({type:'sql-pg',kind:'build',title,story,ask,db,query,wrong,checks,walk,trap,alt});
export { seen, source, kq, kqAn, sau, chan, duoc, both };
function change(code, [from,to]) {
  assert.equal(code.split(from).length,2,from);
  return code.replace(from,()=>to);
}
function build(key,topic,s,i) {
  const id='sb-'+key+'-'+(i+1);
  const {type,title,story,ask,walk,trap,alt,kind} = s;
  const level = kind==='lab'?2:kind==='interview'||i===4&&type==='java'?3:i<2?0:i===2?1:2;
  const meta = info(id,topic,level,kind,title,story,ask,walk,trap,alt);
  if(type==='choice') {
    const {code,options} = s;
    assert.equal(new Set(options).size,4,id);
    const proof=s.example??sample[key+'-'+(i+1)];
    assert.ok(proof,id);
    const compare=s.example?proof[0]:[...new Set(seen(...proof.slice(0,3)).split('\n'))].join('\n');
    const [question] = xaoCauHoi([{ma:'q1',de:both(ask),luaChon:options.map((o,n)=>({ma:'abcd'[n],noiDung:esc(both(o))})),dapAn:['a']}]);
    const read = lap(l=>meta.moTa[l]+pre(code)+para('Chọn một phương án rồi chỉ ra dòng mã hoặc dấu vết quyết định kết quả.~Pick one answer and identify the line of code or evidence that decides it.',l));
    const solution=lap(l=>meta.giaiThich[l]+pre(proof[3]+'\n'+compare));
    question.giaiThich=bothHtml(solution);
    const ts=/^21[1-4]$/.test(key) && /\b(const|let|type|function)\b/.test(code);
    const file=ts?(code.includes('<span')?'Desk.tsx':'Desk.ts'):'excerpt.txt';
    return {...meta,moTa:read,ngonNgu:ts?'typescript':'java',phut:level===0?8:15,
      khoiDau:{[file]:code},loiGiai:{[file]:code,'answer.txt':both(options[0])},tests:{loai:'choice',cauHoi:[question]},
      giaiThich:solution,viDu:[{input:proof[3],output:compare,explanation:pair('Ca đối chiếu từ dự án Maven.~Comparison run from the Maven project.')}],
      yeuCau:[pair('Nêu lý do trước khi xem kết quả mẫu.~Give your reasoning before checking the sample result.')],
      rangBuoc:[pair('Một đáp án đúng. Xét đúng cấu hình trong đoạn trích.~One correct answer. Use the configuration shown.')]}
  }
  if(type==='java') {
    const {inputs,scope,opts} = s;
    const code = task(s.body);
    const start = change(code,s.patch);
    const wrong = change(code,s.wrong);
    const sample = answers[id]?.ra?.[0] ?? '';
    const observed = answers[id]?.observed;
    const ca = inputs.map((vao,n)=>({vao,an:n>=2,ten:pair(n===0?'Ca mẫu~Sample':n===1?'Đối chiếu~Comparison':'Ca biên '+n+'~Boundary '+n)}));
    const moTa=lap(l=>meta.moTa[l]+para(scope,l)+
      (observed?pre(observed):'')+pre(inputs[0])+pre(sample)+
      para('Sửa Task.java. Main đọc từng dòng UTF-8 và in chuỗi trả về theo thứ tự. Giữ chữ ký hàm và chạy thử cả hai tệp mẫu trong tests/.~Edit Task.java. Main reads UTF-8 lines and prints each return value in order. Keep the signature and try both sample files in tests/.',l));
    const proof=answers[id];
    const explain=lap(l=>meta.giaiThich[l]+pre(code)+(proof?.wrongInput?
      '<h4>'+(l==='vi'?'Đối chiếu bản cài lỗi':'Faulty implementation compared')+'</h4>'+
      pre(s.wrong[0]+' → '+s.wrong[1])+
      pre(proof.wrongInput)+'<p>'+(l==='vi'?'Kết quả sai':'Faulty result')+'</p>'+pre(proof.wrongOutput)+
      '<p>'+(l==='vi'?'Kết quả đúng':'Expected result')+'</p>'+pre(proof.expected):''));

    const spec = {...meta,moTa,giaiThich:explain,java:21,release:21,main:'Main',timeoutMs:3000,
      tep:{'Main.java':main,'Task.java':code},khoiDau:{'Task.java':start},ca,ketQua:answers,
      dauVao:pair(ask),dauRa:pair('Mỗi dòng nhập cho một dòng kết quả. Giữ đúng chữ hoa, dấu phân cách và thứ tự trong ví dụ.~Write one result per input line, preserving case, delimiters and order as in the examples.'),
      rangBuoc:[pair('JDK 21, thư viện chuẩn. Mỗi dòng tối đa 200 ký tự. Giữ nguyên Main.~JDK 21, standard library. At most 200 characters per line. Keep Main intact.')],
      sai:[{ten:id,thay:[['Task.java',code.trimEnd(),wrong.trimEnd()]]}]};
    const out=deJava(spec);
    if (opts.trace && process.env.PRO192_DUNG) { const last = CAN_GHI.at(-1); last.trace=true; }
    out.the=['java',...meta.the];
    out.viDu[0].explanation=pair(walk[0]);


    return out;
  }
  if(type==='sql-pg') {
    const {db,query,wrong,checks}=s;
    const starter=s.initial??starters[key+'-'+(i+1)];
    assert.ok(starter,id);
    const moTa=lap(l=>meta.moTa[l]+pre(db)+para('Máy chấm nạp lại dữ liệu cho từng kiểm. Viết SQL PostgreSQL trong query.sql. Dùng đúng tên cột và thứ tự trong hợp đồng.~The grader reloads the fixture for each check. Write PostgreSQL in query.sql. Follow the column names and ordering in the contract.',l));
    const kiem=checks.map((check,index)=>typeof check==='string' ?
      (index===0 ? kq(both('Dữ liệu mẫu~Sample rows'),{thuTu:true}) :
        kqAn(both('Dữ liệu mở rộng~More rows'),check,{thuTu:true})) : check);
    return sqlPg({...meta,moTa,csdl:db,luocDo:null,giai:query,kiem,
      khoiDau:starter,saiMau:[wrong,starter],
      rangBuoc:[pair('PostgreSQL. Giữ nguyên setup.sql. Mỗi lần chạy có dữ liệu riêng.~PostgreSQL. Leave setup.sql intact. Each run gets fresh data.')],
      dauVao:pair('Bảng và dữ liệu trong setup.sql.~Tables and rows in setup.sql.'),dauRa:pair(ask),
      tuy:{viDuVao:db}});
  }
  const {start,solved,data}=projects[key];
  const {count,failed}=evidence[key].start;
  const output=seen(key,'solved',s.match);
  const heading=(vi,en,l)=>'<h4>'+(l==='vi'?vi:en)+'</h4>';
  const before=evidence[key].start.trace.filter(v=>s.match.test(v)).map(v=>v.replace(/^OBS /,'').trimEnd()).join('\n');
  const run=pair('Tải ZIP, giải nén và mở thư mục chứa pom.xml trong IntelliJ hoặc VS Code. Dùng JDK 21 và Maven 3.9. Chạy mvn test trước và sau khi sửa. Trong Kiểm bài, dán các dòng OBS bỏ tiền tố hoặc ảnh chụp chúng để đối chiếu. Gửi log hoặc ảnh cho trợ giảng qua chat kèm tên đề. Giữ nguyên các phép kiểm.~Extract the ZIP and open the folder containing pom.xml in IntelliJ or VS Code. Use JDK 21 and Maven 3.9. Run mvn test before and after editing. In the check panel, paste the OBS lines without the prefix or a screenshot of them for comparison. Send the log or screenshot with the exercise title to the tutor in chat. Keep the checks intact.');
  const expect = pair(`Ban đầu trượt ${failed.join(', ')}. Sau khi sửa, ${count}/${count} đạt, không bỏ qua ca nào. So kết quả bên dưới. Thứ tự giữa các test có thể khác.~Initially ${failed.join(', ')} fail. After the fix, ${count}/${count} pass with no skips. Compare the results below. Test order can vary.`);
  const dbNote='Dùng H2 2.3.232 trong RAM. SQL do Hibernate sinh theo dialect H2. Chưa kiểm hành vi khoá, kiểu dữ liệu hay kế hoạch chạy trên PostgreSQL.~Uses H2 2.3.232 in memory. Hibernate emits SQL for the H2 dialect. PostgreSQL locking, types and plans are outside these checks.';
  const moTa=lap(l=>meta.moTa[l]+para(run[l],l)+para(expect[l],l)+(data?para(dbNote,l):'')+
    (before?heading('Bản đầu','Starter',l)+pre(before):'')+
    heading('Sau khi sửa','After the fix',l)+pre(output)+
    (http[key]?heading('Gọi trên máy cục bộ','Local requests',l)+http[key].map(pre).join(''):''));
  return {...meta,ngonNgu:'java',moTa,dangBai:kind==='lab'?'project':'practice',phut:kind==='lab'?60:30,
    khoiDau:start,loiGiai:solved,tests:{loai:'manual'},yeuCau:[pair(ask)],
    dauVao:pair('Dự án Maven và dữ liệu trong DeskTest.java.~Maven project and fixtures in DeskTest.java.'),
    dauRa:expect,rangBuoc:[pair('Spring Boot 4.1.2 · Java 21 · mvn test'),...(data?[pair(dbNote)]:[])],
    viDu:[{input:'mvn test',output,explanation:expect}],
    giaiThich:lap(l=>meta.giaiThich[l]+pre(output)+pre(Object.keys(solved).filter(f=>start[f]!==solved[f]).map(f=>solved[f].split("\n\n").slice(2).join("\n\n")).join("\n")))};
}
const bothHtml = s=>s.en+'|||'+s.vi;
export function lesson(url,ds) {
  const slug=url.split('/').at(-1).slice(0,-4);
  const section=course.sections.findIndex(s=>s.lessons.some(l=>l.slug===slug));
  const item=course.sections[section].lessons.find(l=>l.slug===slug);
  const key=slug.startsWith('sb-moc-') ? 'm'+slug.split('-').at(-1) : slug.split('-').slice(1,3).join('');
  const name=item.title.split('|||')[1].replace(' — ',' ');
  const ten=key.startsWith('m') ? section+'.'+(section===3?9:section===4?7:section===5?6:section===8?6:section===9?8:section===12?6:section===13?5:7)+' '+name.replace('🛠 ','') : name;
  const topic=item.title.split('|||')[0].replace(/^\d+\.\d+ — /,'');
  const de=ds.map((s,i)=>{
    const projectKey=s.projectKey??key;
    return teach(build(projectKey,topic,s,i),s,key,i,slug,answers['sb-'+key+'-'+(i+1)]);
  });
  return {slug,ten,khoa:'spring-boot',ngonNgu:'java',de};
}
