import {build} from './_chung.mjs';

const pkg = JSON.stringify({
  name:'repair-intake',private:true,type:'module',scripts:{dev:'vite',build:'vite build',test:'node --test schema.test.js'},
  dependencies:{react:'19.3.0','react-dom':'19.3.0','react-hook-form':'7.53.0',zod:'3.23.8','@hookform/resolvers':'3.9.0'},
  devDependencies:{vite:'5.4.21'}
},null,2);
const app = `import React from 'react';
import {createRoot} from 'react-dom/client';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {schema} from './schema';

function App() {
  const [saved, setSaved] = React.useState('');
  const {register, handleSubmit, formState:{errors}} = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {code:'', amount:''}
  });
  return (
    <form onSubmit={handleSubmit(data => setSaved(data.code+' · '+data.amount))}>
      <label>Mã kiện<input {...register('code')} /></label>
      {errors.code && <p role="alert">{errors.code.message}</p>}
      <label>Số hộp<input {...register('amount')} /></label>
      {errors.amount && <p role="alert">{errors.amount.message}</p>}
      <button>Lưu</button>
      <output>{saved || 'Chưa lưu'}</output>
    </form>
  );
}

createRoot(document.getElementById('root')).render(<App />);`;
const rules = `import {z} from 'zod';

export const schema = z.object({
  code: z.string().trim().min(3, 'Mã cần 3 ký tự'),
  amount: z.string().trim().regex(/^[1-9][0-9]*$/, 'Nhập số hộp nguyên dương')
    .transform(Number).pipe(z.number().max(8, 'Tối đa 8 hộp'))
});`;
const tests = `import test from 'node:test';
import assert from 'node:assert/strict';
import {schema} from './src/schema.js';

test('clean values',()=>{
  assert.deepEqual(schema.parse({code:' K10 ',amount:'3'}),{code:'K10',amount:3});
});
test('reject padding and invalid counts',()=>{
  for(const code of [' AB ','  ']){
    assert.equal(schema.safeParse({code,amount:'1'}).success,false);
  }
  for(const amount of ['0','02','2.5','9','']){
    assert.equal(schema.safeParse({code:'K10',amount}).success,false);
  }
});`;
export function lab() {
  const solution = {'src/App.jsx':app,'src/schema.js':rules,'schema.test.js':tests,'package.json':pkg,
    'index.html':'<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nhập hàng</title><div id="root"></div><script type="module" src="/src/App.jsx"></script></html>'};
  const start = {...solution,'src/schema.js':"import {z} from 'zod';\nexport const schema = z.object({code:z.string(),amount:z.string()});",
    'src/App.jsx':app.replace('resolver: zodResolver(schema),','').replace("mode: 'onTouched'","mode: 'onSubmit'")};
  const wrong = {...solution,'src/schema.js':rules.replace('.trim().min','.min')};
  return build('project','VS Code: validating a packing form with React Hook Form and Zod~Kiểm form đóng gói bằng React Hook Form và Zod trong VS Code',
    {start,solution,wrong,excerpt:'resolver: zodResolver(schema),\nmode: "onTouched",',roles:{
      'src/App.jsx':'Form and entry point.~Form và điểm vào.',
      'src/schema.js':'Input rules.~Quy tắc đầu vào.',
      'schema.test.js':'Checks the schema independently of the browser.~Kiểm schema riêng với trình duyệt.',
      'package.json':'Pinned packages and commands.~Phiên bản gói và lệnh chạy.',
      'index.html':'Mount point.~Nơi gắn ứng dụng.'
    }},
    'The warehouse team wants to share one validation rule between the form and a later service. The current screen accepts a blank code and a fractional quantity.~Nhóm kho muốn dùng chung luật kiểm giữa form và dịch vụ sau này. Màn hình hiện nhận cả mã trống lẫn số hộp lẻ.',
    ['Open the folder in VS Code. With Node 22.22 or newer, run npm install and npm run dev. Open the local URL printed by Vite.~Mở thư mục trong VS Code. Dùng Node 22.22 trở lên, chạy npm install rồi npm run dev. Mở địa chỉ cục bộ Vite in ra.',
     'Connect the Zod schema with zodResolver. Use onTouched so the first error appears when focus leaves a field.~Nối schema Zod bằng zodResolver. Dùng onTouched để lỗi đầu tiên hiện khi người dùng rời ô.',
     'Trim the code and require three characters. Accept only decimal digits for a quantity from 1 through 8 without leading zeros. Submit the quantity as a number.~Bỏ khoảng trắng hai đầu mã và yêu cầu tối thiểu ba ký tự. Số hộp phải là số nguyên từ 1 đến 8, không có số 0 ở đầu. Khi gửi, chuyển số hộp thành kiểu số.',
     'Check that AB, 2.5 and 9 fail in their own fields. A valid save shows the cleaned code and count. Run npm test for both schema tests, then npm run build and check that Vite writes dist.~Thử AB, 2.5 và 9. Mỗi giá trị phải báo lỗi ở đúng ô. Khi lưu thành công, form hiện mã đã làm sạch và số hộp. Chạy npm test để kiểm hai ca schema rồi chạy npm run build và kiểm tra thư mục dist.'],
    ['The clerk enters “ K10 ” and 3 and presses Lưu.~Nhân viên nhập “ K10 ” và số 3 rồi bấm Lưu.','The output reads K10 · 3.~Dòng kết quả hiện K10 · 3.'],
    'This is a manual local lab. The web grader does not provide these packages.~Bài này tự kiểm trên máy. Máy chấm web không có các gói cần dùng.',
    ['Follow the input names back to register. The field names must match the schema keys because the resolver reports errors under those names.~Theo dõi tên từng ô trong register. Tên ô phải khớp với khóa trong schema vì bộ nối dùng tên đó để trả lỗi cho đúng trường.',
     'Start with the code rule. The length test needs the trimmed string, so a padded two-letter label must still fail when focus moves away.~Xét quy tắc mã kiện trước. Phép kiểm độ dài cần chuỗi đã cắt. Khi nhân viên rời ô, mã chỉ có hai chữ vẫn phải báo lỗi dù họ thêm khoảng trắng.',
     'For amount, check the original spelling before converting to a number. A decimal point fails the pattern, while nine reaches the numeric maximum check.~Với số hộp, hãy kiểm cách viết trước khi đổi sang số. Dấu chấm thập phân khiến chuỗi trượt mẫu, còn số 9 đi tới bước kiểm giới hạn trên.',
     'Connect the resolver to handleSubmit. A valid submission passes transformed data to the callback. An invalid attempt leaves the last result intact.~Nối bộ kiểm với handleSubmit. Khi dữ liệu hợp lệ, hàm lưu nhận giá trị đã chuyển đổi. Nếu lần gửi sau sai, kết quả cũ vẫn còn trên màn hình.',
     'Checking length before trimming accepts a padded AB. Try that input and press Tab to reproduce this mistake before checking the successful case.~Nếu kiểm độ dài trước khi cắt, form sẽ nhận mã AB có dấu cách ở hai đầu. Hãy thử mã này rồi nhấn Tab để phát hiện lỗi trước khi thử trường hợp thành công.',
     'Use onSubmit for a form where validation should wait until the user tries to save. Here a clerk needs feedback as soon as they leave an invalid field.~Dùng onSubmit khi người dùng chỉ muốn xem lỗi lúc lưu. Trong bài này, nhân viên cần biết ô nào sai ngay khi họ chuyển sang ô khác.'],
    [],{manual:true,lead:'These settings connect the rules to the first blur.~Hai tùy chọn sau nối bộ kiểm với thời điểm người dùng rời ô lần đầu.'});
}
