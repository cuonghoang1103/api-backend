import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { deJava, esc, pre } from '../../pro192-practice/nguon/_chung.mjs';
import { xaoCauHoi } from '../../_chung/tracNghiem.mjs';

export const khoa = 'java-core-chuyen-sau';
export const track = 'java-core-practice';
export const cache = new URL('_ket-qua.json', import.meta.url);
const ketQua = fs.existsSync(cache) ? JSON.parse(fs.readFileSync(cache)) : {};
export const chay = [];
export { hai, lap, cap, ketQua };
function snippet(source) {
  return source.replaceAll('; ', ';\n').replace(/\b(if|for|while)\(/g,'$1 (')
    .replace(/([\w)>"])([+*]|==|!=|=|->|<(?=\d)|-(?=\d|[ab]\)))(?=[\w("'{-])/g,'$1 $2 ')
    .replace(/,(?=\S)/g,', ').replace(/\)\{/g,') {')
    .replace(/for \(([^;]+);\s*i < (\d+);\s*i\+\+\) /g,'for ($1; i < $2; i++)\n    ')
    .replace(/\{ (.*?;)\s*\}/g,'{\n    $1\n}')
    .replace(/\{ (\w+\+\+;)\n(return .*?;) \}/g,'{\n    $1\n    $2\n}')
    .replace(/\{\n    public int hashCode\(\) \{\n    return 1;\n\}/,'{\n    public int hashCode() {\n        return 1;\n    }')
    .replace('i++)\n    {', 'i++) {')
    .replace(/(try|catch \(LinkageError e\)) \{\n    (.*)\n\}/g,'$1 {\n        $2\n    }')
    .replace('k -> {calls++;\nreturn null;}', 'k -> {\n    calls++;\n    return null;\n}')
    .replace('k -> {\n    calls++;\n    return null;\n}', 'k -> {\n        calls++;\n        return null;\n    }')
    .replace('static String load() { calls++;\nreturn "new";\n}', 'static String load() {\n    calls++;\n    return "new";\n}')
    .replace('}\n    catch', '} catch')
    .replace('double a = -0.0, b = 0.0;', 'double a = -0.0;\ndouble b = 0.0;')
    .replace('int a = Integer.MIN_VALUE, b = 0;', 'int a = Integer.MIN_VALUE;\nint b = 0;')
    .replace('a-b','a - b').replace('b-a','b - a');
}
function needed(source) {
  const out = [];
  for(const name of ['Arrays','ArrayList','List','HashMap','HashSet','LinkedHashMap','Locale','ConcurrentHashMap','WeakReference','ReferenceQueue','Reference','StandardCharsets']) {
    if(!new RegExp('\\b'+name+'\\b').test(source))continue;
    const pkg = name==='StandardCharsets'?'java.nio.charset':name==='ConcurrentHashMap'?'java.util.concurrent':
      name.includes('Reference')?'java.lang.ref':'java.util';
    out.push('import '+pkg+'.'+name+';');
  }
  return out.length?out.join('\n')+'\n\n':'';
}
const dang = {
  q: 'Đọc mã, đoán kết quả~Predict the output',
  log: 'Tìm nguyên nhân~Diagnose a failure',
  ham: 'Viết hàm hoặc lớp~Implement a method or class',
  sua: 'Sửa lỗi~Debug a failure',
  ban: 'Làm sạch dữ liệu~Clean up input',
  test: 'Viết kiểm thử~Write a test',
  tach: 'Sắp lại mã~Refactor',
  xem: 'Góp ý mã~Code review',
  phieu: 'Phiếu công việc~Work ticket',
  pv: 'Phỏng vấn~Interview',
  duan: 'Dự án nhỏ~Mini project',
};
const bac = ['Làm quen', 'Vững', 'Như đi làm', 'Phỏng vấn'];
function hai(s) {
  const [vi, en, ...thua] = s.split('~');
  if (!en || !vi || thua.length) throw Error(s);
  return { vi, en };
}
const lap = fn => ({ vi: fn('vi'), en: fn('en') });
const cap = (s,l) => esc(hai(s)[l]);
const ket = s => s.includes('~') ? s.split('~').reverse().join('|||') : s;
const bam = x => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,16);
const imports = `import java.util.*;
import java.util.concurrent.*;
import java.lang.ref.*;
import java.math.*;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
`;
const indent = (s, n) => s.trim().replace(/^.+/gm, ' '.repeat(n)+'$&');
const main = `import java.util.Scanner;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in, StandardCharsets.UTF_8);
        while (in.hasNextLine()) {
            System.out.println(Task.solve(in.nextLine()));
        }
    }
}
`;
const code = body => imports + '\nfinal class Task {\n    static String solve(String line) {\n' + indent(body,8) + '\n    }\n}\n';
export const q = (title, context, body, wrong, steps, trap, other, opts={}) =>
  ({kind: opts.kind ?? 'q', title, context, body, wrong, steps, trap, other, opts, choice:true});
export const b = (kind,title,context,task,steps,trap,other,inputs,body,wrong,start,opts={}) =>
  ({kind,title,context,task,steps,trap,other,inputs,body,wrong,start,opts});
export function moduleOf(url, ten, topic, ds) {
  const slug = url.split('/').pop().slice(0,-4);
  const de = ds.map((s,i) => {
    const {kind, title, context, task, steps, trap, other, inputs, body, wrong, start, opts, choice} = s;
    const id = slug+'-'+(i+1);
    if(s.real) return s.real(id, topic);
    const level = kind==='duan' ? 2 : i<2 ? 0 : i<4 ? 1 : i===ds.length-1 ? 3 : 2;
    const [first, second] = steps.split(' / ');
    const tieuDe = hai(title);
    const common = {
      id,tieuDe,doKho:['EASY','MEDIUM','HARD','HARD'][level],
      phut: kind==='duan' ? 60 : [15,18,23,28,33,38,45][i],
      diem: kind==='duan' ? 30 : [10,10,15,20,25,30,30][i],
      khaiNiem:[topic,hai(dang[kind]).en,'Java 21'],
      tienQuyet:['Java OOP'],the:['java-core',bac[level],hai(dang[kind]).vi],
      goiY:[first, second, other].map(hai),
      loiHayGap:[hai(trap),lap(l=>l==='vi'?'Chỉ thử ví dụ đầu. Hãy đổi dữ liệu và kiểm lại từng bước.':'Checking only the first example. Change the input and trace each step again.')],
    };
    const explain = lap(l=>`<h4>${l==='vi'?'Cách nghĩ':'How to reason'}</h4><ol><li>${cap(first,l)}</li><li>${cap(second,l)}</li></ol>
<p><b>${l==='vi'?'Bẫy':'Pitfall'}</b> ${cap(trap,l)}</p>
<p><b>${l==='vi'?'Cách khác':'Alternative'}</b> ${cap(other,l)}</p>`);
    const intro = l => `<p><strong>${cap(dang[kind],l)}</strong> · ${cap(context,l)}</p>`;
    if (choice) {
      const source = snippet(body);
      if(opts.sample) opts.sample = snippet(opts.sample);
      const src = (opts.pkg?'package '+opts.pkg+';\n':'')+needed(source+(opts.members??'')+(opts.sample??''))+'public class Main {\n'+(opts.members?indent(snippet(opts.members),4)+'\n':'')+'    public static void main(String[] args) {\n'+indent(source,8)+'\n    }\n}\n';
      const hash = bam([src,opts.flags,opts.sample]);
      const data = ketQua[id];
      if (data?.bam!==hash && !process.env.PRO192_DUNG) throw Error(id+' chưa đo');
      const out = data?.ra[0]?.trimEnd() ?? '?';
      const answer = opts.answer ?? out;
      chay.push({id,src,hash,flags:opts.flags,choice:true,answer,diagnosis:!!opts.answer,pkg:opts.pkg,sample:opts.sample});
      const ask = opts.ask ?? 'Chọn dòng kết quả. Bỏ qua dấu cách cuối dòng.~Choose the output line. Ignore trailing spaces.';
      const [cau] = xaoCauHoi([{ma:'q1',de:ket(ask),luaChon:[answer,...wrong].map((v,i)=>({ma:'abcd'[i],noiDung:esc(ket(v))})),dapAn:['a']}]);
      const moTa = lap(l=>intro(l)+`<p>${cap(ask,l)} ${l==='vi'?'Hãy dự đoán trước khi chạy. Mã dùng JDK 21.':'Predict before running the code. Use JDK 21.'}</p>`+pre(src)+(opts.answer?pre(out):'')+(opts.flags?pre('java -Xmx96m '+opts.flags.join(' ')+' Main'):''));
      const giaiThich = lap(l=>`<p>${l==='vi'?'Kết quả thực tế':'Observed output'}</p>`+pre(out)+explain[l]);
      cau.giaiThich = giaiThich.en+'|||'+giaiThich.vi;
      const example = opts.answer ? {input:out,output:hai('Chọn nguyên nhân~Select the cause'),explanation:hai('Dựa vào dấu vết để chọn một phương án.~Use the evidence to select one option.')} :
        {input:opts.sample,output:data?.ra[1]??'?',explanation:hai('Ví dụ đối chiếu. Đặt đoạn này vào main thay cho thân hàm trong đề.~For comparison, replace the main body with this snippet.')};
      return {...common,phut:level===0?8:level===1?12:18,the:['java-core',level===0?bac[0]:bac[1],hai(dang[kind]).vi],ngonNgu:'java',moTa,giaiThich,
        yeuCau:[hai('Chọn một phương án. Giải thích bằng lời vì sao phương án gần nhất sai.~Choose one option. Explain aloud why the closest alternative fails.')],
        dauVao:hai('Mã có sẵn trong Main.java. Không cần nhập.~Main.java contains all data. No input needed.'),
        dauRa:hai(ask),rangBuoc:['JDK 21 · javac --release 21'],
        viDu:[example],
        khoiDau:{'Main.java':src},loiGiai:{'Main.java':src},
        tests:{loai:'choice',cauHoi:[cau]}};
    }
    const tep = { 'Main.java': opts.main ?? main, [opts.full ? opts.file : 'Task.java']: opts.full ? body : code(body), ...opts.files };
    const file = opts.file ?? 'Task.java';
    const [find,replace] = wrong;
    if (!tep[file]?.includes(find)) throw Error(id+' thiếu '+find);
    const khoiDau = {...opts.initial};
    if (start) khoiDau[file] = start instanceof Array ? tep[file].replace(...start) : opts.full ? start : code(start);
    else if (!opts.initial) khoiDau[file] = code('// TODO\nreturn "?";');
    if (khoiDau[file]===tep[file]) throw Error(id+' starter trùng');
    const edit = Object.keys(khoiDau).join(', ');
    const ca = inputs.map((vao,n)=>({vao, an:n>=2, ten: n===0?hai('Ví dụ đầu~First example'):n===1?hai('Đối chiếu~Comparison'):hai('Ca biên~Boundary case')}));
    const error = opts.trace ? ketQua[id]?.loi : null;
    const moTa = lap(l=>intro(l)+`<p>${cap(task,l)}</p>`+
      (error?`<p>${l==='vi'?'Lần chạy mã ban đầu trên OpenJDK 21.0.9. Số dòng có thể đổi khi sửa tệp.':'Initial run on OpenJDK 21.0.9. Line numbers may change after edits.'}</p>`+pre(error):'')+
      `<p>${l==='vi'?'Sửa':'Edit'} <code>${edit}</code>. ${l==='vi'?'Đọc ví dụ bên dưới. Chạy thử trong IDE bằng lớp Main, rồi so từng dòng với tệp tests/1.out.':'See the examples below. Run Main in your IDE and compare each line with tests/1.out.'}</p>`);
    const req = opts.main ? [] : [hai('Mỗi dòng là một ca. Trả về một chuỗi từ Task.solve. Main in kết quả theo thứ tự nhập.~One case per line. Return a string from Task.solve. Main prints results in input order.')];
    if (kind==='pv' || kind==='xem') req.push(hai('Trước khi sửa, nói rõ một ca phản ví dụ và điều kiện khiến mã sai. Máy chỉ so kết quả in.~Before editing, explain a counterexample and the condition that triggers the bug. The grader checks printed results only.'));
    const spec = {...common,java:21,release:21,timeoutMs:3000,ketQua,main:'Main',tep,khoiDau,ca,moTa,yeuCau:req,
      dauVao:hai(opts.in ?? 'Một hoặc nhiều dòng theo mô tả. Mỗi dòng tối đa 200 ký tự.~One or more lines as described. Each line has at most 200 characters.'),
      dauRa:hai(opts.out ?? 'Một dòng kết quả cho mỗi dòng nhập. Xem hai ví dụ.~One result line per input line. See both examples.'),
      rangBuoc:[hai('Chỉ dùng thư viện chuẩn. Giữ lớp Main và chữ ký hàm.~Use only the standard library. Keep Main and the method signature.')],
      khoiDauLoi:opts.compile,giaiThich:explain,sai:[{ten:hai(trap).en,thay:[[file,find,replace]]}]};
    const result = deJava(spec);
    result.the = ['java','run-locally',...common.the];
    result.khoiDau['cham.mjs'] = result.loiGiai['cham.mjs'] = result.khoiDau['cham.mjs'].replace("['-Dfile.encoding=UTF-8'", "['-Xmx96m', '-Dfile.encoding=UTF-8'");
    chay.push({id,trace:opts.trace,compile:opts.compile,choice:false});
    return result;
  });
  return {slug,ten,khoa,ngonNgu:'java',de};
}
