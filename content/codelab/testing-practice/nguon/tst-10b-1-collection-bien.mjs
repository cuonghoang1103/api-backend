/** Testing · 10B.1 — Collection, environment, năm tầng biến: 6 câu tình huống · bảng "giá trị nào được gửi" (đáp án tính bằng mã) · viết replaceIn · dò URL viết cứng trong collection v2.1. */
import { cs, jsBai, modun, q, bang1, c, pre } from './_pm.mjs';

const de1 = cs({
  ten: { en: 'Collection, environment, scope: where does each thing belong?', vi: 'Collection, environment, tầng biến: thứ gì đặt ở đâu?' },
  kho: 'EASY', phut: 10,
  en: 'Your team keeps the LabFlow Lite collection in git and runs it on three machines. Choose where each value belongs and what the tool will do.',
  vi: 'Nhóm bạn giữ collection LabFlow Lite trong git và chạy trên ba nơi. Chọn chỗ đặt cho từng giá trị và đoán đúng việc công cụ sẽ làm.',
  cau: [
    q('c1', [`The API runs on ${c('localhost:43180')} for you, on another host for staging and on a third one in CI. Where does ${c('baseUrl')} go?`, `API chạy ở ${c('localhost:43180')} trên máy bạn, ở máy chủ khác cho staging và máy thứ ba trong CI. Đặt ${c('baseUrl')} ở đâu?`],
      ['In one environment file per machine', 'In the collection variables, edited before each run', 'In a global variable shared by the whole workspace', 'In the pre-request script of the first request'],
      ['The requests are the same everywhere, only the place changes. One environment per place means nobody edits the collection. A global leaks into every other collection of the workspace.', 'Request ở đâu cũng như nhau, chỉ nơi chạy thay đổi. Mỗi nơi một environment thì không ai phải sửa collection. Biến global tràn sang mọi collection khác của workspace.']),
    q('c2', [`A test script saves the id of the new booking so that later requests can use ${c('{{bookingId}}')}. Which call fits this collection only, also when somebody sends the requests one by one with the Send button?`, `Test script lưu id của lượt đặt mới để các request sau dùng ${c('{{bookingId}}')}. Lời gọi nào chỉ ảnh hưởng tới collection này, và vẫn đúng khi có người bấm Send từng request?`],
      [c("pm.collectionVariables.set('bookingId', b.id)"), c("pm.variables.set('bookingId', b.id)"), c("pm.globals.set('bookingId', b.id)"), c("pm.request.set('bookingId', b.id)")],
      ['A collection variable is stored with the collection, so it is still there when the next request is sent by hand. pm.variables.set lives only until the end of one run: it works in Newman, but after a single Send it is gone. A global would work too, but it leaks into every other collection of the workspace. pm.request.set does not exist.', 'Biến collection được lưu cùng collection nên request sau gửi bằng tay vẫn thấy. pm.variables.set chỉ sống tới hết một lượt chạy: trong Newman thì được, còn bấm Send một lần là mất. Biến global cũng chạy được nhưng tràn sang mọi collection khác của workspace. pm.request.set không tồn tại.']),
    q('c3', ['In which order does Postman run the requests of a collection that has folders?', 'Collection có nhiều folder thì Postman chạy request theo thứ tự nào?'],
      ['From top to bottom, folder after folder', 'All folders at the same time, one thread each', 'In alphabetical order of the request names', 'GET requests first, then the ones that change data'],
      ['That is why the folders are called 0 Setup, 1 Auth, 2 Bookings: login must come before the requests that need the token.', 'Vì thế các folder mang tên 0 Setup, 1 Auth, 2 Bookings: đăng nhập phải đứng trước các request cần token.']),
    q('c4', [`Somebody deletes ${c('baseUrl')} from the staging environment. A forgotten global with the same name still holds an old host. What happens?`, `Ai đó xoá ${c('baseUrl')} khỏi environment staging. Một biến global cùng tên bị bỏ quên vẫn giữ địa chỉ máy chủ cũ. Chuyện gì xảy ra?`],
      ['The requests silently go to the old host', 'Postman stops and asks for the missing value', 'The requests are sent to localhost by default', 'The run fails because two scopes used the same name'],
      ['The global was harmless only because a stronger scope hid it. When that scope is gone, the global becomes the winner, and nothing tells you.', 'Biến global vô hại chỉ vì có tầng mạnh hơn che nó. Tầng đó mất đi là global thắng, và không có gì báo cho bạn biết.']),
    q('c5', ['What does Supertest (Chapter 5) need that a Postman collection does not?', 'Supertest (Chương 5) cần thứ gì mà collection Postman không cần?'],
      ['The app object, imported from the source code', 'A server that is already running and reachable by URL', 'A person who clicks the Send button', 'An account on a cloud service'],
      ['Supertest tests from inside, so it must be able to import the app. A collection needs only a URL; the API may be written in Java or .NET by another company.', 'Supertest test từ bên trong nên phải import được app. Collection chỉ cần một URL; API có thể do công ty khác viết bằng Java hay .NET.']),
    q('c6', [`${c('newman run')} finishes with 41 green assertions and 1 red one. What does the CI job see?`, `${c('newman run')} kết thúc với 41 assertion xanh và 1 đỏ. Job CI thấy gì?`],
      ['Exit code 1, so the step fails', 'Exit code 0, because most assertions are green', 'Exit code 42, the number of assertions', 'No exit code; CI has to read the table'],
      ['One failed assertion is enough for exit code 1. CI looks only at that number.', 'Một assertion đỏ là đủ để mã thoát bằng 1. CI chỉ nhìn con số đó.']),
  ],
  goiY: [['Ask "does this value change when I run on another machine?" If yes, it belongs to an environment.', 'Hỏi "chạy ở máy khác thì giá trị này có đổi không?" Có thì nó thuộc về environment.'], ['The narrower the scope, the stronger it is; the weakest one only wins when nobody else defines the name.', 'Tầng càng hẹp càng mạnh; tầng yếu nhất chỉ thắng khi không tầng nào khác định nghĩa tên đó.']],
  loi: [['Putting baseUrl in the collection "for now": the first person who runs it from a laptop writes into the customer’s UAT data.', 'Đặt baseUrl trong collection "tạm vậy": người đầu tiên chạy từ laptop sẽ ghi vào dữ liệu UAT của khách.'], ['Using globals to pass values between requests: another collection with the same variable name overwrites them.', 'Dùng global để chuyền giá trị giữa các request: collection khác trùng tên biến sẽ ghi đè.']],
  kn: ['environment', 'collection variable', 'global', 'exit code'],
});

/* ── đề 2: đáp án tính bằng chính luật năm tầng ── */
const TANG = ['local', 'data', 'environment', 'collection', 'global'];
const thang = (o) => TANG.map((t) => o[t]).find((v) => v !== undefined);
const HANG = [
  { global: 'G1', collection: 'C1' },
  { global: 'G2', collection: 'C2', environment: 'E2' },
  { collection: 'C3', environment: 'E3', data: 'D3' },
  { global: 'G4' },
  { environment: 'E5', data: 'D5', local: 'L5' },
  { global: 'G6', local: 'L6' },
  { global: 'G7', data: 'D7' },
  { collection: 'C8', local: 'L8', environment: 'E8' },
];
const de2 = cs({
  ten: { en: 'Which value is really sent? Eight variables, five scopes', vi: 'Giá trị nào thật sự được gửi? Tám biến, năm tầng' },
  kho: 'EASY', phut: 8, loai: 'table',
  en: `Each row is one variable. The columns show the value it has in each scope; an empty cell means the scope does not define it. Fill in the value that ${c('{{name}}')} becomes when the request is sent.`,
  vi: `Mỗi hàng là một biến. Các cột ghi giá trị của nó ở từng tầng; ô trống nghĩa là tầng đó không định nghĩa. Điền giá trị mà ${c('{{name}}')} trở thành lúc gửi request.`,
  bang: [bang1('b1', ['Fill the last column.', 'Điền cột cuối.'],
    [{ ma: 'global', ten: 'global' }, { ma: 'collection', ten: 'collection' }, { ma: 'environment', ten: 'environment' }, { ma: 'data', ten: 'data row' }, { ma: 'local', ten: 'local' }, { ma: 'sent', ten: 'sent value' }],
    HANG.map((h) => ({ o: Object.fromEntries(['global', 'collection', 'environment', 'data', 'local'].map((t) => [t, h[t] ?? ''])), a: { sent: thang(h) } })),
    ['Read each row from the strongest scope to the weakest: local, data, environment, collection, global. The first one that has a value wins. The lesson measured the same order with four Newman runs.', 'Đọc mỗi hàng từ tầng mạnh nhất tới yếu nhất: local, data, environment, collection, global. Tầng đầu tiên có giá trị là thắng. Bài học đã đo đúng thứ tự này bằng bốn lượt Newman.'])],
  goiY: [['Cover the global column with your hand first: it can only win when every other cell is empty.', 'Che cột global trước đã: nó chỉ thắng khi mọi ô khác trống.'], ['A row of the data file beats the environment, but a value set by pm.variables.set beats the data row.', 'Một dòng của tệp dữ liệu thắng environment, nhưng giá trị đặt bằng pm.variables.set thắng dòng dữ liệu.']],
  loi: [['Thinking "global" means the most powerful. In Postman it is the weakest scope.', 'Tưởng "global" là mạnh nhất. Trong Postman nó là tầng yếu nhất.'], ['Choosing the last value that was set. The scope decides, not the time.', 'Chọn giá trị được đặt sau cùng. Tầng quyết định, không phải thời điểm.']],
  kn: ['variable scope', 'local', 'data row'],
});

const de3 = jsBai({
  ten: { en: 'Write replaceIn: fill {{variables}} the way Postman does', vi: 'Viết replaceIn: điền {{biến}} đúng như Postman' },
  kho: 'MEDIUM', phut: 20,
  en: `<p>Write ${c('replaceIn(text, scopes)')}. ${c('scopes')} is an object that may have the keys ${c('global')}, ${c('collection')}, ${c('environment')}, ${c('data')}, ${c('local')}; each holds plain ${c('{ name: value }')} pairs. Replace every ${c('{{name}}')} by the value of the strongest scope that defines it.</p>
<p>Two details decide whether your version behaves like the real one: a name that no scope defines stays in the text exactly as written, braces included, and a value such as ${c('0')} or an empty string is still a value. (Postman also fills variables inside a value; here one pass is enough.)</p>`,
  vi: `<p>Viết ${c('replaceIn(text, scopes)')}. ${c('scopes')} là object có thể có các khoá ${c('global')}, ${c('collection')}, ${c('environment')}, ${c('data')}, ${c('local')}; mỗi khoá giữ các cặp ${c('{ tên: giá trị }')}. Thay mọi ${c('{{tên}}')} bằng giá trị của tầng mạnh nhất có định nghĩa tên đó.</p>
<p>Hai chi tiết quyết định bản của bạn có giống bản thật không: tên không tầng nào định nghĩa thì giữ nguyên trong chuỗi, cả ngoặc nhọn; và giá trị như ${c('0')} hay chuỗi rỗng vẫn là một giá trị. (Postman còn điền tiếp biến nằm trong giá trị; ở đây thay một lượt là đủ.)</p>`,
  yc: [['Return the new text.', 'Trả về chuỗi mới.'], ['Scopes may be missing; do not throw.', 'Có thể thiếu vài tầng; không được ném lỗi.']],
  dau: `// Strongest first / tầng mạnh nhất đứng trước
const ORDER = ['local', 'data', 'environment', 'collection', 'global'];

function replaceIn(text, scopes) {
  // TODO: only the environment is used so far
  return text.replace(/\\{\\{([^{}]+)\\}\\}/g, (all, name) => scopes.environment[name]);
}
`,
  giai: `// Strongest first / tầng mạnh nhất đứng trước
const ORDER = ['local', 'data', 'environment', 'collection', 'global'];

function replaceIn(text, scopes) {
  return text.replace(/\\{\\{([^{}]+)\\}\\}/g, (all, name) => {
    for (const scope of ORDER) {
      const values = scopes[scope];
      // ask "is it defined?", not "is it truthy?": 0 and '' are real values
      if (values && Object.prototype.hasOwnProperty.call(values, name)) return String(values[name]);
    }
    return all; // unknown name: Postman sends the braces as they are
  });
}
`,
  cases: [
    { goi: "replaceIn('{{baseUrl}}/api/bookings/{{bookingId}}', { environment: { baseUrl: 'http://localhost:43180' }, collection: { bookingId: 7 } })" },
    { goi: "replaceIn('who={{who}}', { global: { who: 'global' }, collection: { who: 'collection' }, environment: { who: 'environment' }, data: { who: 'data' } })" },
    { goi: "replaceIn('/api/bookings/{{bookingID}}', { collection: { bookingId: 7 } })", moTa: ['A misspelt name stays as it is', 'Tên gõ sai thì giữ nguyên'] },
    { goi: "replaceIn('seats={{seats}}&note={{note}}', { collection: { seats: 20, note: 'x' }, data: { seats: 0, note: '' } })", moTa: ['0 and empty text are values', '0 và chuỗi rỗng là giá trị'] },
    { goi: "replaceIn('{{a}}{{b}}{{a}}', { local: { a: 1 }, global: { a: 9, b: 2 } })", an: true },
    { goi: "replaceIn('no variables here', {})", an: true },
    { goi: "replaceIn('key={{api-key}}', { environment: { 'api-key': 'k1' } })", an: true, moTa: ['A hyphen in the name', 'Tên có gạch nối'] },
    { goi: "replaceIn('pay {{price}}', { data: { price: '5$&$1' } })", an: true, moTa: ['A value with $ signs', 'Giá trị có dấu $'] },
    { goi: "replaceIn('{{toString}}', { environment: { x: 1 } })", an: true, moTa: ['A name that every JavaScript object inherits is still undefined here', 'Tên mà mọi object JavaScript đều thừa kế vẫn là chưa định nghĩa'] },
  ],
  sai: [
    ['thứ tự tầng đảo ngược', "['local', 'data', 'environment', 'collection', 'global']", "['global', 'collection', 'environment', 'data', 'local']"],
    ['kiểm truthy: mất số 0', 'if (values && Object.prototype.hasOwnProperty.call(values, name))', 'if (values && values[name])'],
    ['tên lạ thành chuỗi rỗng', 'return all;', "return '';"],
    ['chỉ nhận chữ và số trong tên', '([^{}]+)', '(\\w+)'],
    ['thay bằng chuỗi: $& bị hiểu là đoạn khớp', 'return String(values[name]);', "return all.replace(all, String(values[name]));"],
    ['dùng toán tử in', 'Object.prototype.hasOwnProperty.call(values, name)', 'name in values'],
  ],
  goiY: [['Loop over ORDER and return at the first scope that has the name.', 'Lặp qua ORDER và return ngay ở tầng đầu tiên có tên đó.'], ['The callback of String.replace receives the whole match first. Returning it leaves the text unchanged.', 'Hàm truyền cho String.replace nhận cả đoạn khớp ở tham số đầu. Trả lại nó là giữ nguyên chuỗi.']],
  loi: [['Testing the value with if (values[name]): seats = 0 is skipped and the weaker scope wins, so the boundary case "0 seats" is never sent.', 'Kiểm giá trị bằng if (values[name]): seats = 0 bị bỏ qua, tầng yếu hơn thắng, và ca biên "0 chỗ" không bao giờ được gửi.'], ['Replacing an unknown name by an empty string: the URL becomes /api/bookings/, which is another endpoint, and the mistake is harder to see.', 'Thay tên lạ bằng chuỗi rỗng: URL thành /api/bookings/, một endpoint khác, và lỗi càng khó thấy.']],
  gt: ['The order of the array is the rule of the lesson. An unknown name is left alone on purpose: you can then find the braces in the log and know which variable was misspelt.', 'Thứ tự trong mảng chính là luật của bài học. Tên lạ được để nguyên là có chủ ý: nhờ vậy bạn thấy cặp ngoặc nhọn trong log và biết biến nào bị gõ sai.'],
  kn: ['variable substitution', 'scope order', 'hasOwnProperty'],
});

const de4 = jsBai({
  ten: { en: 'The customer’s collection has hosts typed by hand: find them all', vi: 'Collection của khách có địa chỉ máy chủ gõ tay: tìm cho hết' },
  kho: 'HARD', phut: 30,
  en: `<p>A customer sends ${c('Booking_API_v3.postman_collection.json')}. Before anybody presses Run you want a list of the requests whose URL does not start with a variable: those go to the customer's UAT server whatever environment you choose.</p>
<p>Write ${c('hardCodedHosts(collection)')}. In a v2.1 file an entry of ${c('item')} is a folder when it has its own ${c('item')} array, otherwise it is a request. ${c('request.url')} is a string, or an object with the text in ${c('raw')}. Return one object per suspicious request, in file order:</p>
${pre('{ path: "2 Bookings / Create booking", host: "api-uat.customer.example" }')}
<p>${c('path')} joins the folder names and the request name with ${c('" / "')}. ${c('host')} is what stands between ${c('//')} and the next ${c('/')}, ${c('?')} or the end, port included. A URL that starts with ${c('{{')} is fine.</p>`,
  vi: `<p>Khách gửi ${c('Booking_API_v3.postman_collection.json')}. Trước khi có ai bấm Run, bạn cần danh sách các request có URL không bắt đầu bằng biến: chúng sẽ đi thẳng vào máy chủ UAT của khách dù bạn chọn environment nào.</p>
<p>Viết ${c('hardCodedHosts(collection)')}. Trong tệp v2.1, một phần tử của ${c('item')} là folder nếu chính nó có mảng ${c('item')}, không thì là request. ${c('request.url')} là chuỗi, hoặc object có chữ nằm trong ${c('raw')}. Trả một object cho mỗi request đáng ngờ, theo thứ tự trong tệp:</p>
${pre('{ path: "2 Bookings / Create booking", host: "api-uat.customer.example" }')}
<p>${c('path')} nối tên các folder và tên request bằng ${c('" / "')}. ${c('host')} là đoạn nằm giữa ${c('//')} và dấu ${c('/')}, ${c('?')} kế tiếp hoặc cuối chuỗi, kể cả cổng. URL bắt đầu bằng ${c('{{')} là ổn.</p>`,
  yc: [['Folders can be nested to any depth.', 'Folder có thể lồng nhau bao nhiêu tầng cũng được.'], ['Do not modify the collection.', 'Không sửa collection.']],
  dau: `function hardCodedHosts(collection) {
  const found = [];
  // TODO: this only looks at the first level and only at string URLs
  for (const entry of collection.item) {
    if (entry.request && !String(entry.request.url).startsWith('{{')) found.push({ path: entry.name, host: entry.request.url });
  }
  return found;
}
`,
  giai: `function hardCodedHosts(collection) {
  const found = [];
  function walk(items, parents) {
    for (const entry of items) {
      const path = [...parents, entry.name];
      if (entry.item) {          // a folder: go one level deeper
        walk(entry.item, path);
        continue;
      }
      const url = typeof entry.request.url === 'string' ? entry.request.url : entry.request.url.raw;
      const m = /^https?:\\/\\/([^/?]+)/i.exec(url);
      if (m && !m[1].startsWith('{{')) found.push({ path: path.join(' / '), host: m[1] });
    }
  }
  walk(collection.item, []);
  return found;
}
`,
  cases: [
    { goi: "hardCodedHosts({ item: [{ name: 'Health', request: { url: '{{baseUrl}}/api/health' } }, { name: 'Login', request: { url: 'https://api-uat.customer.example/api/login' } }] })" },
    { goi: "hardCodedHosts({ item: [{ name: '2 Bookings', item: [{ name: 'Create booking', request: { url: { raw: 'http://10.0.0.5:8080/api/bookings?dry=1', host: ['10', '0', '0', '5'] } } }] }] })", moTa: ['A URL object inside a folder, with a port', 'URL dạng object trong folder, có cổng'] },
    { goi: "hardCodedHosts({ item: [{ name: 'Setup', item: [] }, { name: 'A', item: [{ name: 'B', item: [{ name: 'deep', request: { url: 'https://old.example' } }] }] }] })", moTa: ['An empty folder, two levels deep, no path after the host', 'Folder rỗng, sâu hai tầng, sau host không có đường dẫn'] },
    { goi: "hardCodedHosts({ item: [{ name: 'scheme typed, host in a variable', request: { url: 'https://{{host}}/api' } }, { name: 'q', request: { url: { raw: 'https://x.example?a=1' } } }] })", an: true },
    { goi: "hardCodedHosts({ item: [] })", an: true },
    { goi: "hardCodedHosts({ item: [{ name: 'F', item: [{ name: '1', request: { url: 'http://a.example/x' } }, { name: 'G', item: [{ name: '2', request: { url: 'http://b.example/x' } }] }, { name: '3', request: { url: 'http://c.example/x' } }] }] })", an: true },
  ],
  sai: [
    ['không đi vào folder lồng', 'walk(entry.item, path);', 'for (const e of entry.item) if (e.request) walk([e], path);'],
    ['quên URL dạng object', "typeof entry.request.url === 'string' ? entry.request.url : entry.request.url.raw", 'String(entry.request.url)'],
    ['host dính query', '([^/?]+)', '([^/]+)'],
    ['mất tên folder', 'const path = [...parents, entry.name];', 'const path = [entry.name];'],
  ],
  goiY: [['A function that calls itself for folders handles every depth. Pass the names of the parents along.', 'Một hàm tự gọi lại chính nó cho folder sẽ xử lý được mọi độ sâu. Truyền theo tên các folder cha.'], ['The regular expression ^https?://([^/?]+) takes the host with its port and stops at the path or the query.', 'Biểu thức ^https?://([^/?]+) lấy host kèm cổng và dừng ở đường dẫn hoặc query.']],
  loi: [['Assuming url is always a string: Postman exports an object with raw, host, path and query as soon as the URL has parameters.', 'Cho rằng url luôn là chuỗi: hễ URL có tham số là Postman xuất ra object gồm raw, host, path và query.'], ['Reporting https://{{host}}/api: only the scheme is typed by hand, the host still comes from the environment.', 'Báo cả https://{{host}}/api: chỉ phần giao thức gõ tay, máy chủ vẫn lấy từ environment.']],
  gt: ['The collection is a tree, so the function follows it with recursion. After the list is empty, move the host to an environment and commit both files: from then on the choice of environment really decides where the requests go.', 'Collection là một cây nên hàm đi theo nó bằng đệ quy. Khi danh sách đã rỗng, đưa địa chỉ máy chủ vào environment rồi commit cả hai tệp: từ đó, chọn environment nào thì request mới thật sự đi tới đó.'],
  kn: ['collection v2.1', 'folder tree', 'recursion', 'environment'],
});

export default modun('tst-10b-1-collection-bien', '10B.1 Postman from zero: collections, environments, scopes', [de1, de2, de3, de4]);
