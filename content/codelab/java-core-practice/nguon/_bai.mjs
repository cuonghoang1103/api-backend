import { info, roles } from './_tinh-huong.mjs';
import { layouts } from './_du-lieu.mjs';
import { deJava, pre, esc, tachDau } from '../../pro192-practice/nguon/_chung.mjs';
import { chay, hai, cap, lap, ketQua } from './_chung.mjs';

const format = {
  a: 'Hợp đồng lớp~Class contract', b: 'Sửa mã cũ~Legacy repair', r: 'Góp ý mã~Code review',
  c: 'Điều tra~Investigation', d: 'Sắp lại mã~Refactoring', e: 'Viết kiểm thử~Test writing',
  f: 'Phiếu công việc~Work ticket', g: 'Phỏng vấn~Interview', lab: 'Dự án nhỏ~Mini project',
};
const notes = {
  e: 'Chỉ sửa lớp kiểm thử. Main gọi bộ kiểm trên từng bản độc lập. Không đọc tên lớp hoặc in kết quả thay Main.~Edit only the test class. Main runs it against separate implementations. Do not inspect class names or print on behalf of Main.',
  b: 'Sửa ít dòng nhất. Giữ chữ ký và các bước xử lý còn lại.~Make the smallest fix. Preserve signatures and the other processing steps.',
  d: 'Giữ kết quả cũ. Main cũng kiểm cấu trúc bằng reflection, tức đọc khai báo lớp lúc chạy.~Preserve existing behavior. Main also uses reflection to inspect class declarations at runtime.',
  g: 'Nói rõ cách làm ban đầu, điểm phải đổi và chi phí. Máy chấm phần mã.~Explain the initial approach, what must change and its cost. The grader checks the code.',
  f: 'Giữ hành vi cũ. Chạy lại cả ca dùng tính năng cũ và ca mới.~Preserve existing behavior. Rerun the old feature cases as well as the new ones.',
};
export function lesson(kind, minutes, title, brief, cases, files, wrong, steps, trap, other, options={}) {
  return {real(id,topic) {
    const {probe, extra, initial, focus} = options;
    const level = kind==='g'?3:minutes<10?0:minutes<=20?1:2;
    const [file,from,to] = wrong;
    const solution = tachDau(files[file]).giai;
    if(!solution.includes(from))throw Error(id+' '+from);
    const edits = Object.keys(files).filter(f=>files[f].includes('//>>')||initial?.[f]);
    const sample = ketQua[id]?.ra[0] ?? '?';
    const observed = probe && ketQua[id]?.probe;
    const command = probe && (['trace','output','measure'].includes(probe)?'java -Xmx96m -Dfile.encoding=UTF-8 -cp out Main'+(probe==='measure'?' measure':''):'javap -c -cp out '+probe);
    const [story,why,step,caution] = options.info ?? info[hai(title).en];
    const [layout,reason=why] = layouts[hai(title).en] ?? [];
    const moTa = lap(l=>{
      const vi=l==='vi';
      const heading=(v,e)=>'<h4>'+(vi?v:e)+'</h4>';
      const classes=Object.keys(files).map(f=>{
        const name=f.slice(0,-5);
        const role=options.roles?.[name] ?? roles[name];
        if(!role)throw Error(id+' '+name);
        const permission=edits.includes(f)?(vi?'được sửa':'editable'):(vi?'giữ nguyên':'provided');
        return '<li><code>'+f+'</code> · '+cap(role,l)+' · '+permission+'</li>';
      }).join('');
      const items=hai(brief)[l].replace(/^Phỏng vấn\. |^Interview\. /,'').split(/(?<=\.) (?=[A-ZÀ-Ỹ])/u)
        .map(s=>s.replace(/^(Nhập |Đọc |Trả |Viết |Giữ |Sửa |Dùng |Chọn |In |Kiểm |Thêm |Hoàn thiện |Tạo |Xử lý |Tính |Bỏ |Tách |Gọi |Đếm |Chuyển |Lấy |Sắp |Xây )/,m=>'Bạn hãy '+m.toLowerCase()));
      if(layout)items.unshift(hai(layout)[l]);
      if(kind==='r')items.unshift(vi?'Đồng nghiệp gửi bản sửa trong tệp được đánh dấu. Hãy chỉ ra đầu vào làm bản sửa sai, giải thích hậu quả cho người viết rồi sửa mã.':'A colleague sent the patch in the editable file. Identify an input that breaks it, explain the impact to the author and repair the code.');
      if(kind==='c' && observed)items.unshift(vi?'Đối chiếu lần chạy của mã ban đầu với kết quả cần có. Hãy tìm phép tính hoặc lời gọi gây ra khác biệt.':'Compare the initial run with the expected result. Locate the calculation or call responsible for the difference.');
      if(kind==='g')items.push(vi?'Hãy trình bày cách làm của bạn và trả lời ba câu hỏi tiếp theo trong phần lời giải.':'Explain your approach and answer the three follow-up questions in the solution.');
      const requirements=items.map(x=>'<li>'+esc(x)+'</li>').join('');
      const evidence=observed?'<p>OpenJDK 21.0.9 · javac --release 21 -encoding UTF-8 -d out src/*.java</p>'+pre(command)+pre(cases[0])+pre(observed):'';
      const reading=options.reading ? '<p>'+cap(options.reading[0],l)+'</p>'+pre(options.reading[1]):'';
      return heading('Tình huống','Scenario')+'<p>'+cap(story,l)+'</p>'+heading('Mã đang có','Existing code')+'<ul>'+classes+'</ul>'+evidence+reading+
        heading('Việc cần làm','Tasks')+'<ol>'+requirements+'</ol>'+heading('Ví dụ','Example')+
        '<p>'+(vi?'Đầu vào':'Input')+'</p>'+pre(cases[0])+'<p>'+(vi?'Đầu ra':'Output')+'</p>'+pre(sample)+'<p>'+cap(reason,l)+'</p>'+
        heading('Lưu ý','Notes')+'<p>'+cap(caution,l)+'</p><p>'+cap(notes[kind]??'Giữ chữ ký công khai. Dùng thư viện chuẩn JDK 21.~Keep public signatures. Use the standard JDK 21 library.',l)+'</p>'+
        '<p>'+(vi?'Bạn có thể sửa các tệp Java trong src/ rồi bấm Nộp để máy chấm trên web. Nếu làm trên máy cá nhân, hãy tải tệp ZIP, giải nén và chạy lệnh sau trong thư mục chứa cham.mjs.':'Edit the Java files under src/ and select Submit for online grading. To work locally, download and extract the ZIP, then run the following command in the folder containing cham.mjs.')+'</p>'+pre('node cham.mjs');
    });
    const giaiThich = lap(l=>{
      const vi=l==='vi';
      const lines = (focus??from).split('\n').map(k=>solution.split('\n').find(line=>line.includes(k))?.trim()??k);
      const list = steps.map(t=>'<li>'+cap(t,l)+'</li>').join('');
      return '<h4>'+(vi?'Cách nghĩ':'How to reason')+'</h4><ol>'+list+
        '<li>'+cap(step,l)+'</li></ol>'+
        '<h4>'+(vi?'Dòng quyết định':'Key lines')+'</h4>'+pre(lines.join('\n'))+
        '<p><b>'+(vi?'Bẫy':'Pitfall')+'</b> '+cap(trap,l)+'</p><p><b>'+(vi?'Cách khác':'Alternative')+'</b> '+cap(other,l)+'</p>'+
        (extra?'<h4>'+(kind==='g'?(vi?'Trả lời và câu hỏi tiếp':'Spoken answer and follow-ups'):(vi?'Mô tả thay đổi':'Change summary'))+'</h4>'+extra.map(t=>'<p>'+cap(t,l)+'</p>').join(''):'');
    });
    const data=deJava({
      id, tieuDe:hai(title), phut:minutes, doKho:['EASY','MEDIUM','HARD','HARD'][level],
      khaiNiem:[topic,hai(format[kind]).en,'Java 21'], tienQuyet:['Java OOP'],
      java:21,release:21,timeoutMs:3000,main:'Main',tep:files,khoiDau:initial,ketQua,moTa,giaiThich,
      quyTac:options.rule ? [{id:'R1', file:'^'+file+'$', need:true,
        re:options.rule==='stream'?'\\.stream\\s*\\(':'\\bfor\\s*\\(',
        vi:options.rule==='stream'?'Dùng stream':'Dùng vòng for',
        en:options.rule==='stream'?'Use a stream':'Use a for loop'}] : [],
      yeuCau:[hai(notes[kind]??'Giữ chữ ký công khai. Dùng thư viện chuẩn JDK 21.~Keep public signatures. Use the standard JDK 21 library.')],
      dauVao:hai(layout??brief),
      dauRa:hai('Main in kết quả như hai ví dụ. Giữ đúng thứ tự.~Main prints results in the order shown in both examples.'),
      ca:cases.map((vao,i)=>({vao,an:i>=2,ten:hai(i===0?'Ca đầu~First case':i===1?'Đối chiếu~Comparison':'Ca biên~Boundary')})),
      goiY:steps.slice(0,3).map(hai),loiHayGap:[hai(trap),hai(caution)],
      sai:[{ten:hai(trap).en,thay:[[file,from,to]]}],
    });
    data.the=['java','java-vao-ra',['Làm quen','Vững','Như đi làm','Phỏng vấn'][level],hai(format[kind]).vi];
    data.moTa=moTa;
    data.yeuCau=[];
    data.viDu[0].explanation=hai(reason);
    data.khoiDau['cham.mjs']=data.loiGiai['cham.mjs']=data.khoiDau['cham.mjs'].replace("['-Dfile.encoding=UTF-8'", "['-Xmx96m', '-Dfile.encoding=UTF-8'");
    chay.push({id,probe,choice:false});
    return data;
  }};
}
export function tests(name, signature, variants, checks, last) {
  const bodies = variants.map((body,i)=>`    private static ${signature.replace('run','version'+i)} {
        ${body}
    }`).join('\n\n');
  return {
    'Main.java':`public class Main {
${bodies}

    public static void main(String[] args) {
        int seed = new java.util.Scanner(System.in).nextInt();
        for (${name} candidate : new ${name}[] {
            Main::version0, Main::version1, Main::version2, Main::version3
        }) {
            System.out.println(Checks.accept(candidate, seed) ? "PASS" : "FAIL");
        }
    }
}`,
    [name+'.java']:`interface ${name} {
    ${signature};
}`,
    'Checks.java':`final class Checks {
    static boolean accept(${name} candidate, int seed) {
        //>> return true;
${checks}
${last ? "        return " + last + ";" : ""}
        //<<
    }
}`,
  };
}
export function ticket(lines) {
  return {extra:lines};
}
