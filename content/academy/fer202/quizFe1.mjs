/**
 * FER202 · English FE-style MCQ bank (Ch1–Ch8) — appended to each chapter quiz by FER202.mjs. Soạn 21/11/2026.
 * Văn phong bắt chước câu FE thật (xem chuaQuiz.mjs). Câu hỏi + đáp án tiếng Anh; giải thích 'EN|||VI'.
 * Code answers verified by running (node for plain JS; vitest + jsdom + React Testing Library / renderToStaticMarkup
 * on react 18.3.1, react-bootstrap 2, prop-types; json-server 0.17.4 for the URL question).
 */
const BANK = {
  /* ───────────── Chapter 1 — Overview & Setup ───────────── */
  ch1: [
    {
      question: 'Which command creates a new React project using Create React App?',
      options: [
        'npx create-react-app my-app',
        'npm install create-react-app my-app',
        'npm create vite@latest my-app -- --template react',
        'npx react-scripts create my-app',
      ],
      correctIndex: 0, points: 1,
      explanation: 'npx create-react-app my-app downloads the generator, creates the my-app folder and installs React. npm install only adds packages to the current project. npm create vite@latest builds a Vite project, a different tool that many new projects use. react-scripts only knows start, build, test and eject. Some past exams print this command as "npm create-react-app my-app"; pick that option there, but on a real machine npm rejects it, so type npx.|||npx create-react-app my-app tải trình tạo dự án, tạo thư mục my-app rồi cài React. npm install chỉ thêm gói vào dự án đang mở. npm create vite@latest tạo dự án Vite, một công cụ khác mà nhiều dự án mới đang dùng. react-scripts chỉ có start, build, test và eject. Vài đề cũ in lệnh này là "npm create-react-app my-app"; gặp thì chọn phương án đó, còn trên máy thật npm sẽ báo lỗi nên hãy gõ npx.',
    },
    {
      question: 'What is the difference between "dependencies" and "devDependencies" in package.json?',
      options: [
        'dependencies are installed per project, devDependencies globally on your machine',
        'dependencies are needed at runtime, devDependencies for developing and building',
        'dependencies keep exact versions, devDependencies keep ranges that can be updated',
        'dependencies are used while coding, devDependencies when users run the app',
      ],
      correctIndex: 1, points: 1,
      explanation: 'Packages the app needs when it runs, such as react and react-dom, go in dependencies. Tools used to develop and build, such as Vite, ESLint or testing libraries, go in devDependencies (npm install -D). Both groups are installed into the project, not globally. Both can use version ranges, while exact versions are recorded in package-lock.json. Saying devDependencies are for users running the app reverses the two roles.|||Gói ứng dụng cần khi chạy, như react và react-dom, nằm ở dependencies. Công cụ để phát triển và build, như Vite, ESLint hay thư viện test, nằm ở devDependencies (npm install -D). Cả hai nhóm đều được cài vào dự án, không cài toàn cục. Cả hai đều có thể ghi khoảng phiên bản, còn phiên bản chính xác nằm trong package-lock.json. Nói devDependencies dành cho lúc người dùng chạy app là đảo ngược hai vai trò.',
    },
    {
      question: 'In the package.json below, what happens when you run "npm start"?',
      code: `{
  "name": "my-app",
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test"
  }
}`,
      codeLang: 'javascript',
      options: [
        'It runs the build script, which writes an optimized bundle into build/',
        'It installs the dev dependencies, then opens the app in a browser',
        'It runs the start script, which starts the local development server',
        'It runs the test script, which starts the test runner in watch mode',
      ],
      correctIndex: 2, points: 1,
      explanation: 'npm start is short for npm run start, so it executes the command stored under scripts.start. In a Create React App project that is react-scripts start, a development server with hot reload at http://localhost:3000. Writing the optimized bundle into build/ is npm run build. Running the tests is npm test. Installing packages is npm install, which npm start does not do for you. Vite projects name this script dev, so there you type npm run dev.|||npm start là cách viết ngắn của npm run start, nên nó chạy lệnh ghi ở scripts.start. Với dự án Create React App, đó là react-scripts start: server phát triển có hot reload tại http://localhost:3000. Tạo bundle tối ưu vào build/ là việc của npm run build. Chạy test là npm test. Cài gói là việc của npm install, npm start không tự làm. Dự án Vite đặt tên script này là dev, nên ở đó gõ npm run dev.',
    },
    {
      question: 'What is the main purpose of package-lock.json?',
      options: [
        'It records exact installed versions so installs can be reproduced',
        'It declares the allowed version ranges that you want npm to install',
        'It stores a copy of package code so installs can work without network',
        'It freezes dependencies so npm update cannot change their versions',
      ],
      correctIndex: 0, points: 1,
      explanation: 'package-lock.json records the exact resolved dependency tree, so teammates and other machines can get the same versions. Commit it to Git. The version ranges you want, such as ^19.0.0, are declared in package.json. The lock file holds metadata, not the package code itself. It does not freeze the project for good: npm update can move to newer versions within the ranges and rewrite the lock file.|||package-lock.json ghi lại đúng cây dependency đã cài, nhờ đó đồng đội và máy khác nhận được cùng phiên bản. Nên commit file này lên Git. Khoảng phiên bản bạn muốn, như ^19.0.0, được khai báo trong package.json. File lock chứa thông tin mô tả, không chứa mã của gói. Nó cũng không đóng băng dự án: npm update vẫn có thể lên bản mới hơn trong khoảng cho phép và ghi lại file lock.',
    },
    {
      question: 'You clone a Create React App project from GitHub and run "npm start", but get "react-scripts: command not found". What is the most likely fix?',
      options: [
        'Run npm init -y, since the clone needs a new package.json',
        'Reinstall Node.js, since react-scripts is a built-in part of Node',
        'Run npm install, since the clone does not include node_modules',
        'Run npm run build, since react-scripts is created by the first build',
      ],
      correctIndex: 2, points: 1,
      explanation: 'node_modules is listed in .gitignore, so a fresh clone has no installed packages, including react-scripts. npm install reads package.json and the lock file and installs them, after which npm start works. npm run build also needs react-scripts, so it would fail too. The cloned repo already has its package.json. react-scripts is a separate npm package, not part of Node.js. In a Vite project the message is "vite: command not found", and the fix is the same.|||node_modules nằm trong .gitignore nên bản clone mới chưa có gói nào, kể cả react-scripts. npm install đọc package.json và file lock rồi cài các gói, sau đó npm start sẽ chạy. npm run build cũng cần react-scripts nên cũng sẽ lỗi. Repo clone về đã có sẵn package.json. react-scripts là một gói npm riêng, không nằm trong Node.js. Ở dự án Vite, thông báo là "vite: command not found" và cách sửa y như vậy.',
    },
    {
      question: 'Which sequence correctly pushes a brand-new local project to an empty GitHub repository for the first time?',
      options: [
        'git clone <url> → git add . → git commit -m "init" → git branch -M main → git remote add origin <url> → git push origin main',
        'git init → git add . → git commit -m "init" → git branch -M main → git remote add origin <url> → git push -u origin main',
        'git init → git branch -M main → git remote add origin <url> → git pull origin main --rebase → git push -u origin main',
        'git config --global user.name "<name>" → git add . → git commit -m "init" → git branch -M main → git push -u <url> main',
      ],
      correctIndex: 1, points: 1,
      explanation: 'Create the repository, stage the files, commit, name the branch main, link the remote, then push. git branch -M main matters because some Git setups still start on master, and then pushing main fails. The -u flag sets the upstream, so later you can type just git push. Cloning creates a separate folder without your project files, and its origin already exists. Pulling from an empty repository finds no main branch, and nothing has been committed yet. Setting user.name only records who you are; without git init there is no repository to add files to.|||Bạn khởi tạo repo, đưa file vào staging, commit, đặt tên nhánh là main, gắn remote rồi push. Cần git branch -M main vì có máy Git vẫn mở đầu bằng nhánh master, khi đó push main sẽ báo lỗi. Cờ -u đặt upstream nên lần sau chỉ cần git push. Clone tạo ra một thư mục riêng không có file dự án của bạn, và origin ở đó đã có sẵn. Pull từ repo rỗng thì không tìm thấy nhánh main, mà bạn cũng chưa commit gì. Đặt user.name chỉ khai báo bạn là ai; chưa git init thì chưa có repo để add file vào.',
    },
    {
      question: 'json-server is started with the command below. Which URL returns only the course whose id is 2?',
      code: `// db.json
{ "courses": [ { "id": 1, "title": "React" }, { "id": 2, "title": "Redux" } ] }

// terminal
npx json-server --watch db.json --port 9999`,
      codeLang: 'javascript',
      options: [
        'http://localhost:3000/courses/2',
        'http://localhost:9999/db.json/courses/2',
        'http://localhost:9999/courses/2',
        'http://localhost:9999/api/courses?id=2',
      ],
      correctIndex: 2, points: 1,
      explanation: 'json-server turns each top-level key of db.json into a resource, so /courses/2 returns the single course object with id 2, on port 9999 as set by --port. Port 3000 is the default, which the command overrides. db.json is the data source file and does not appear in the URL path. No /api prefix exists because none was configured. Also, a query such as ?id=2 filters the list, so it gives back an array rather than one object.|||json-server biến mỗi khoá cấp gốc của db.json thành một resource, nên /courses/2 trả về đúng một object khoá học có id 2, ở cổng 9999 do --port chỉ định. Cổng 3000 là mặc định nhưng lệnh đã đổi sang cổng khác. db.json là file nguồn dữ liệu, không nằm trong đường dẫn URL. Không có tiền tố /api vì chưa hề cấu hình. Ngoài ra, query như ?id=2 là lọc danh sách nên kết quả là một mảng, không phải một object.',
    },
    {
      question: 'Which of the following is NOT true about React?',
      options: [
        'React builds a UI from small components that you can reuse',
        'React is declarative, so you describe the UI for a given state',
        'React uses a virtual DOM to find which real DOM nodes need updating',
        'React is a full framework with a built-in router and HTTP client',
      ],
      correctIndex: 3, points: 1,
      explanation: 'The false statement is that React is a full framework with a built-in router and HTTP client. React is a UI library: routing comes from packages such as React Router, and HTTP calls use fetch or axios. The other statements are true. Reusable components are how React UIs are built. Its declarative style means you describe the result and React updates the DOM. The virtual DOM is compared between renders so that React changes the real nodes that differ.|||Phát biểu sai là React là một framework đầy đủ, có sẵn router và HTTP client. React là thư viện UI: định tuyến đến từ gói như React Router, còn gọi HTTP thì dùng fetch hoặc axios. Các phát biểu còn lại đều đúng. UI trong React được dựng từ các component tái sử dụng. Kiểu khai báo nghĩa là bạn mô tả kết quả, còn React cập nhật DOM. Virtual DOM được so sánh giữa các lần render để React sửa đúng những node thật có khác biệt.',
    },
    {
      question: 'What does the code below in src/main.jsx do?',
      code: `import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);`,
      codeLang: 'javascript',
      options: [
        'It replaces the body of index.html with the App component\'s root element',
        'It renders the App component inside the element with id="root" in index.html',
        'It copies the App component\'s markup into the id="root" element at build time',
        'It creates a new element with id="root" in index.html and renders App inside it',
      ],
      correctIndex: 1, points: 1,
      explanation: 'index.html already contains a div with id="root". document.getElementById finds it, createRoot turns it into a React root, and render mounts the App tree inside it. This is the API introduced in React 18. The code runs in the browser, so it does not copy markup at build time. getElementById looks up an existing element and does not create one. The rest of the body is not replaced, because React manages the content of the chosen element.|||index.html đã có sẵn một thẻ div mang id="root". document.getElementById tìm thẻ đó, createRoot biến nó thành React root, rồi render gắn cây component App vào bên trong. Đây là API có từ React 18. Đoạn code chạy trong trình duyệt nên không phải là chép markup lúc build. getElementById chỉ tìm phần tử đã có chứ không tạo mới. Phần còn lại của body không bị thay thế, vì React quản lý nội dung của phần tử được chọn.',
    },
    {
      question: 'After running "npm run build" in a project made with Create React App, where is the optimized production output placed by default?',
      options: ['build/', 'public/', 'dist/', 'node_modules/.cache/'],
      correctIndex: 0, points: 1,
      explanation: 'react-scripts build writes the optimized production files to build/. public/ is an input folder for static files such as index.html, which are copied into the output. dist/ is the default output folder of Vite, not of Create React App. node_modules/.cache/ keeps files that make the next build faster, not the output you deploy.|||react-scripts build ghi các file production đã tối ưu vào build/. public/ là thư mục đầu vào chứa file tĩnh như index.html, được chép sang thư mục output. dist/ là thư mục output mặc định của Vite, không phải của Create React App. node_modules/.cache/ giữ các file giúp lần build sau nhanh hơn, không phải bản để triển khai.',
    },
  ],

  /* ───────────── Chapter 2 — ES6 for React ───────────── */
  ch2: [
    {
      question: 'What is logged to the console?',
      code: `const a = [1, 2, 3];
const b = a;
b.push(4);
console.log(a.length);`,
      codeLang: 'javascript',
      options: ['3', '4', 'undefined', 'TypeError'],
      correctIndex: 1, points: 1,
      explanation: 'b = a copies the reference, not the array, so both names point to the same array. After b.push(4), reading a.length gives 4. Expecting the old length assumes that b is a separate copy, which would need something like [...a]. undefined is wrong because length is a normal property of every array. No TypeError occurs, since const forbids reassigning a, not changing the contents of the array.|||b = a chép tham chiếu chứ không chép mảng, nên hai tên cùng trỏ tới một mảng. Sau b.push(4), đọc a.length sẽ được 4. Nghĩ rằng độ dài vẫn như cũ là do tưởng b là bản sao riêng, muốn vậy phải viết như [...a]. undefined sai vì length là thuộc tính có sẵn của mọi mảng. Không có TypeError, vì const cấm gán lại a chứ không cấm thay đổi nội dung mảng.',
    },
    {
      question: 'What is logged to the console?',
      code: `const user = { name: 'An', address: { city: 'HN' } };
const copy = { ...user };
copy.address.city = 'DN';
console.log(user.address.city);`,
      codeLang: 'javascript',
      options: ['HN', 'DN', 'undefined', 'An error is thrown'],
      correctIndex: 1, points: 1,
      explanation: 'Spread makes a shallow copy, so copy.address and user.address point to the same object. Assigning copy.address.city therefore also changes what user sees, and DN is logged. HN would require the nested object to be copied too, as in { ...user, address: { ...user.address } }. No error is thrown because const does not stop you from changing object properties. The result is not undefined because address and city are both carried over and city holds a value.|||Spread chỉ chép nông, nên copy.address và user.address cùng trỏ tới một object. Vì vậy gán copy.address.city cũng làm đổi dữ liệu mà user nhìn thấy, và console in ra DN. Muốn in ra HN thì phải chép cả object lồng bên trong, ví dụ { ...user, address: { ...user.address } }. Không có lỗi nào vì const không cấm sửa thuộc tính của object. Kết quả cũng không phải undefined vì address và city đều được mang sang và city có giá trị.',
    },
    {
      question: 'What is printed by the code below?',
      code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i));
}`,
      codeLang: 'javascript',
      options: ['0 1 2', '3 3 3', 'Error', '0 0 0'],
      correctIndex: 1, points: 1,
      explanation: 'var is function-scoped, so all three callbacks share one i. They run after the loop has finished, when i is already 3. With let, each iteration gets its own i and the output is 0 1 2. Expecting an error assumes i disappears when the loop ends, but a var variable still exists outside the loop block. Printing zeros assumes the callbacks keep the starting value. Counting from 0 to 2 assumes each callback captures its own copy of i, which var does not do.|||var có phạm vi hàm nên cả ba callback dùng chung một biến i. Chúng chạy sau khi vòng lặp đã xong, lúc đó i là 3. Dùng let thì mỗi vòng có i riêng và in ra 0 1 2. Nghĩ rằng sẽ báo lỗi là tưởng i biến mất khi vòng lặp kết thúc, nhưng biến khai báo bằng var vẫn tồn tại bên ngoài khối lặp. In toàn số 0 là tưởng callback giữ giá trị ban đầu. Đếm từ 0 đến 2 là tưởng mỗi callback chụp một bản i riêng, điều var không làm.',
    },
    {
      question: 'What is the result of the expression below?',
      code: `[3, 1, 10, 2].sort();`,
      codeLang: 'javascript',
      options: ['[1, 2, 3, 10]', '[10, 3, 2, 1]', '[1, 10, 2, 3]', '[3, 1, 10, 2]'],
      correctIndex: 2, points: 1,
      explanation: 'Without a comparator, sort() converts the values to strings and orders them ascending, so "10" comes before "2" and the result is [1, 10, 2, 3]. The array does not stay [3, 1, 10, 2] because sort() reorders the original array in place and returns it. [1, 2, 3, 10] needs a numeric comparator such as (a, b) => a - b. [10, 3, 2, 1] is wrong because the default order is not descending.|||Khi không có hàm so sánh, sort() đổi các giá trị thành chuỗi rồi xếp tăng dần, nên "10" đứng trước "2" và kết quả là [1, 10, 2, 3]. Mảng không giữ nguyên [3, 1, 10, 2] vì sort() sắp xếp lại ngay trên mảng gốc rồi trả về chính nó. Muốn ra [1, 2, 3, 10] phải truyền hàm so sánh số như (a, b) => a - b. [10, 3, 2, 1] sai vì thứ tự mặc định không phải giảm dần.',
    },
    {
      question: 'What is logged to the console?',
      code: `const { title: t, price = 10 } = { title: 'React' };
console.log(t, price);`,
      codeLang: 'javascript',
      options: ['React 10', 'null 10', 'React undefined', 'title 10'],
      correctIndex: 0, points: 1,
      explanation: 'title: t reads the property title and stores its value in a variable named t, so t is \'React\'. The object has no price, so the default 10 is used. Printing the word title assumes t holds the property name instead of its value. Getting null assumes the renamed variable finds nothing in the object. Getting undefined for price ignores the default, which applies when the value is missing or undefined.|||title: t đọc thuộc tính title và lưu giá trị của nó vào biến tên t, nên t là \'React\'. Object không có price nên giá trị mặc định 10 được dùng. In ra chữ title là tưởng t giữ tên thuộc tính thay vì giá trị. Ra null là tưởng biến đã đổi tên không tìm được gì trong object. Ra undefined cho price là bỏ quên giá trị mặc định, thứ được dùng khi giá trị bị thiếu hoặc là undefined.',
    },
    {
      question: 'Find the bug: make(1) is expected to return { id: 1 } but returns undefined. How do you fix it?',
      code: `const make = (id) => { id };
console.log(make(1)); // undefined`,
      codeLang: 'javascript',
      options: [
        'Drop the parentheses around the parameter name: const make = id => { id };',
        'Wrap the object literal in parentheses: const make = (id) => ({ id });',
        'Write the property out in full inside braces: const make = (id) => { id: id };',
        'Add the async keyword before the parameter: const make = async (id) => { id };',
      ],
      correctIndex: 1, points: 1,
      explanation: 'After =>, a { starts a function body, so id is just a statement and nothing is returned. Parentheses turn the braces into an object expression that is returned implicitly. Adding async makes the call return a Promise that resolves to undefined. Dropping the parentheses around the parameter changes nothing about the body. Writing id: id inside the same braces is still a function body, where id: is read as a label.|||Sau =>, dấu { mở thân hàm, nên id chỉ là một câu lệnh và hàm không trả về gì. Bọc ngoặc tròn để cặp ngoặc nhọn thành biểu thức object được return ngầm. Thêm async khiến lời gọi trả về một Promise resolve ra undefined. Bỏ ngoặc quanh tham số không thay đổi gì ở thân hàm. Viết id: id trong cặp ngoặc đó vẫn là thân hàm, và id: bị hiểu là một nhãn (label).',
    },
    {
      question: 'Which array methods return a NEW array and leave the original unchanged? (Choose 2 answers)',
      options: ['push()', 'map()', 'sort()', 'filter()'],
      correctIndex: 1, correctIndexes: [1, 3], points: 1,
      explanation: 'map and filter build new arrays, which is why React state updates use them; push and sort change the array in place.|||map và filter tạo mảng mới, vì vậy cập nhật state React hay dùng chúng; push và sort sửa trực tiếp mảng gốc.',
    },
    {
      question: 'Header.js contains the exports below. Which import statement is correct?',
      code: `// Header.js
export default function Header() { /* ... */ }
export const VERSION = '1.0';`,
      codeLang: 'javascript',
      options: [
        "import { Header, VERSION } from './Header.js';",
        "import Header, VERSION from './Header.js';",
        "import Header, { VERSION } from './Header.js';",
        "import * as Header, { VERSION } from './Header.js';",
      ],
      correctIndex: 2, points: 1,
      explanation: 'The default export is imported without braces under any name, while the named export VERSION goes inside { } with its exact name. A namespace import (* as) cannot be combined with a { } list in one statement, so that line is a SyntaxError. Putting Header inside the braces asks for a named export called Header, which this file does not have. Writing VERSION after the comma without braces is also invalid syntax.|||Export default được import không có ngoặc nhọn và đặt tên tuỳ ý, còn named export VERSION phải nằm trong { } và đúng tên. Không thể gộp namespace import (* as) với danh sách { } trong cùng một câu lệnh, nên viết vậy bị SyntaxError. Đặt Header vào trong ngoặc nhọn là đòi một named export tên Header, mà file này không có. Viết VERSION sau dấu phẩy mà không có ngoặc cũng là sai cú pháp.',
    },
    {
      question: 'In what order are the letters printed?',
      code: `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');`,
      codeLang: 'javascript',
      options: ['A B C D', 'A D B C', 'A D C B', 'A C D B'],
      correctIndex: 2, points: 1,
      explanation: 'Synchronous code runs first, printing A and D. Next come microtasks such as promise callbacks, printing C, and then timers (macrotasks), printing B even with a 0 ms delay. A D B C is wrong because a 0 ms timer still waits behind the pending promise callback, although setTimeout was called earlier. A C D B is wrong because then() does not run its callback immediately, even on a resolved promise. A B C D treats all four lines as synchronous.|||Code đồng bộ chạy trước, in A và D. Tiếp theo là microtask như callback của promise, in C, rồi mới tới timer (macrotask), in B dù độ trễ là 0 ms. A D B C sai vì timer 0 ms vẫn phải chờ sau callback promise đang đợi, dù setTimeout được gọi trước. A C D B sai vì then() không chạy callback ngay, kể cả khi promise đã resolve. A B C D là coi cả bốn dòng đều chạy đồng bộ.',
    },
    {
      question: 'What does calling f() return?',
      code: `async function f() {
  return 5;
}
const r = f();`,
      codeLang: 'javascript',
      options: ['The number 5, returned right away', 'undefined until the function is awaited', 'A Promise that resolves to 5', 'A function that returns 5'],
      correctIndex: 2, points: 1,
      explanation: 'An async function returns a Promise, and the value after return becomes its resolved value. Use await f() or f().then(v => ...) to get 5. You do not get the plain number right away, even though the body has no await. The result is not undefined either, because a Promise object is handed back at once. It is not a function, since f() has already called f.|||Hàm async trả về một Promise, và giá trị sau return trở thành giá trị resolve của nó. Muốn lấy 5 thì dùng await f() hoặc f().then(v => ...). Bạn không nhận ngay số 5 trần, dù thân hàm không có await. Kết quả cũng không phải undefined, vì một object Promise được trả về ngay. Nó không phải hàm, vì viết f() là đã gọi f rồi.',
    },
  ],

  /* ───────────── Chapter 3 — JSX & Rendering ───────────── */
  ch3: [
    {
      question: 'What is rendered when count is 0?',
      code: `const count = 0;
return (
  <div>
    {count && <p>You have {count} messages</p>}
  </div>
);`,
      codeLang: 'javascript',
      options: [
        '<div></div>',
        '<div>0</div>',
        '<div><p>You have 0 messages</p></div>',
        '<div>false</div>',
      ],
      correctIndex: 1, points: 1,
      explanation: 'The && operator returns its left value when that value is falsy, so 0 && <p> evaluates to 0, and React renders the number 0 as text. The result is not the boolean false, and even false would not be printed. The div is not empty because 0, unlike false, null and undefined, is displayed. The paragraph is never produced since the right side is skipped. Use count > 0 && ... or a ternary.|||Toán tử && trả về chính giá trị bên trái khi giá trị đó là falsy, nên 0 && <p> cho kết quả 0, và React vẽ số 0 thành chữ. Kết quả không phải boolean false, mà kể cả false cũng không được in ra. Thẻ div không rỗng vì 0 vẫn được hiển thị, khác với false, null và undefined. Đoạn văn không được tạo vì vế phải bị bỏ qua. Cách đúng là dùng count > 0 && ... hoặc toán tử ba ngôi.',
    },
    {
      question: 'With the classic JSX transform, what does the JSX below compile to?',
      code: `<h1 className="title">Hi</h1>`,
      codeLang: 'javascript',
      options: [
        'document.createElement("h1", "title", "Hi")',
        'React.createElement("h1", { className: "title" }, "Hi")',
        '"<h1 class=\\"title\\">Hi</h1>" (an HTML string)',
        'new HTMLHeadingElement({ className: "title" })',
      ],
      correctIndex: 1, points: 1,
      explanation: 'The classic transform turns JSX into React.createElement(type, props, ...children), which returns a React element: a plain JavaScript object describing the UI. The newer automatic runtime calls jsx() with the same idea. JSX does not become an HTML string. It does not compile to new HTMLHeadingElement either, since that builds no React element and browsers reject calling this constructor directly. document.createElement makes a real DOM node and takes no class name or text this way. React DOM creates the DOM nodes later, when it renders the element.|||Classic transform biến JSX thành React.createElement(type, props, ...children). Lệnh này trả về một React element, tức object JavaScript thuần mô tả giao diện. Automatic runtime mới hơn gọi jsx() với cùng ý tưởng. JSX không biến thành chuỗi HTML. Nó cũng không biên dịch thành new HTMLHeadingElement, vì cách đó không tạo React element và trình duyệt không cho gọi trực tiếp constructor này. document.createElement thì tạo node DOM thật và không nhận tên class hay nội dung chữ theo kiểu này. Việc tạo node DOM do React DOM làm sau đó, khi render element.',
    },
    {
      question: 'How would you correctly convert the following HTML to JSX?',
      code: `<label for="email" class="form-label">Email</label>
<input type="text" style="color: red">`,
      codeLang: 'html',
      options: [
        '<label name="email" className="form-label">Email</label><input name="text" style={{ textColor: "red" }} />',
        '<label htmlFor="email" className="form-label">Email</label><input type="text" style={{ color: "red" }} />',
        '<label for={"email"} class={"form-label"}>Email</label><input type={"text"} style={"color: red;"}></input>',
        '<label htmlFor="email" htmlClass="form-label">Email</label><input htmlType="text" htmlStyle={{ color: "red" }} />',
      ],
      correctIndex: 1, points: 1,
      explanation: 'In JSX, for becomes htmlFor, class becomes className, style takes an object, and input must be closed. In style, the outer braces mean JavaScript and the inner braces are the object. Wrapping each HTML value in braces is not a conversion: for and class keep their HTML names, and React rejects a string style. Adding the html prefix everywhere is wrong because only for is renamed that way; htmlClass, htmlType and htmlStyle are not React props. Using name and textColor changes the meaning: the label loses its for link, the input loses its type, and textColor is not a CSS property.|||Trong JSX, for đổi thành htmlFor, class đổi thành className, style nhận một object, và input phải được đóng. Ở style, ngoặc nhọn ngoài nghĩa là JavaScript, ngoặc trong là object. Chỉ bọc từng giá trị HTML trong ngoặc nhọn thì chưa phải chuyển đổi: for và class vẫn là tên kiểu HTML, và React báo lỗi với style là chuỗi. Thêm tiền tố html khắp nơi là sai vì chỉ có for đổi tên kiểu đó; htmlClass, htmlType, htmlStyle không phải prop của React. Dùng name và textColor làm đổi nghĩa: label mất liên kết for, input mất type, và textColor không phải thuộc tính CSS.',
    },
    {
      question: 'Why does the component below fail to compile?',
      code: `function Article() {
  return <h1>Title</h1><p>Body</p>;
}`,
      codeLang: 'javascript',
      options: [
        'Because a <p> element is not allowed to come right after an <h1>',
        'Because sibling JSX elements need one enclosing parent or Fragment',
        'Because a component that returns JSX must be written as a class',
        'Because the two elements after return need a semicolon between them',
      ],
      correctIndex: 1, points: 1,
      explanation: 'A component returns one value, and each JSX element compiles to its own function call, so two elements side by side are not a valid expression. Wrap them in <div>...</div> or <>...</>. A <p> after an <h1> is ordinary HTML. Function components can return JSX without any class syntax. A semicolon between the elements would end the return statement and would not join them.|||Component trả về một giá trị, mà mỗi phần tử JSX được biên dịch thành một lời gọi hàm riêng, nên hai phần tử đứng cạnh nhau không tạo thành biểu thức hợp lệ. Hãy bọc chúng trong <div>...</div> hoặc <>...</>. Thẻ <p> đứng sau <h1> là HTML bình thường. Function component trả về JSX được, không cần cú pháp class. Thêm dấu chấm phẩy giữa hai phần tử sẽ kết thúc lệnh return chứ không gộp chúng lại.',
    },
    {
      question: 'Which expression inside JSX renders something visible on the screen?',
      options: ['{false}', '{null}', '{0}', '{undefined}'],
      correctIndex: 2, points: 1,
      explanation: 'false, null and undefined render nothing; numbers (including 0) render as text.|||false, null, undefined không vẽ gì; số (kể cả 0) được vẽ ra chữ.',
    },
    {
      question: 'Which of the following is NOT allowed directly inside JSX curly braces { }?',
      options: [
        'A ternary: {isLoggedIn ? <Logout /> : <Login />}',
        'A logical AND: {items.length > 0 && <List />}',
        'A function call: {formatPrice(price)}',
        'An if statement: {if (isLoggedIn) { <Logout /> }}',
      ],
      correctIndex: 3, points: 1,
      explanation: 'Curly braces accept EXPRESSIONS only. if/for are statements — use them before return, or use a ternary/&& inside JSX.|||Ngoặc nhọn chỉ nhận BIỂU THỨC. if/for là câu lệnh — đặt trước return, hoặc dùng ba ngôi/&& trong JSX.',
    },
    {
      question: 'What is the correct way to write a comment inside JSX markup?',
      options: ['<!-- comment -->', '// comment', '{/* comment */}', '{{/* comment */}}'],
      correctIndex: 2, points: 1,
      explanation: 'Inside JSX markup, JavaScript must sit in an expression container, so a comment is written as {/* ... */}. With double braces, the inner pair becomes an empty object, and React cannot render an object as a child. The <!-- --> form belongs to HTML and is a syntax error in JSX. A bare // between tags is not treated as a comment and shows up as text on the page.|||Trong vùng markup của JSX, code JavaScript phải nằm trong ngoặc biểu thức, nên chú thích được viết là {/* ... */}. Nếu dùng hai lớp ngoặc nhọn, lớp trong thành một object rỗng, mà React không vẽ được object làm phần tử con. Dạng <!-- --> là của HTML và gây lỗi cú pháp trong JSX. Dấu // đặt trơ giữa các thẻ không được coi là chú thích mà hiện thành chữ trên trang.',
    },
    {
      question: 'What does the code below render?',
      code: `const nums = [1, 2, 3, 4, 5];
return (
  <ul>
    {nums.filter((n) => n % 2).map((n) => <li key={n}>{n * 10}</li>)}
  </ul>
);`,
      codeLang: 'javascript',
      options: [
        'Five <li> items: 10, 20, 30, 40, 50',
        'Two <li> items: 20, 40',
        'Three <li> items: 10, 30, 50',
        'Three <li> items: 1, 3, 5',
      ],
      correctIndex: 2, points: 1,
      explanation: 'n % 2 is 1 (truthy) for odd numbers, so filter keeps 1, 3, 5; map multiplies each by 10.|||n % 2 bằng 1 (truthy) với số lẻ nên filter giữ 1, 3, 5; map nhân mỗi số với 10.',
    },
    {
      question: 'A developer writes the component below, but the text "Card" never appears. What is wrong?',
      code: `function card() {
  return <div>Card</div>;
}

export default function App() {
  return <card />;
}`,
      codeLang: 'javascript',
      options: [
        'The card function lacks export default, so App cannot use it in the same file',
        'Lowercase <card /> is read as an HTML tag, so the component name needs a capital C',
        'A self-closing <card /> skips the function body, so it must be written <card></card>',
        'A function component cannot return a <div> at its root, so it needs a Fragment',
      ],
      correctIndex: 1, points: 1,
      explanation: 'JSX treats a lowercase tag as a built-in DOM element, so <card /> creates an unknown, empty <card> element and the card function is never called. Rename it to Card and use <Card />. Returning a <div> from a function component is perfectly valid. Export is needed to use something from another file, not within the same one. <card /> and <card></card> mean the same thing in JSX.|||JSX coi thẻ viết thường là phần tử DOM có sẵn, nên <card /> tạo ra một phần tử <card> lạ, rỗng, còn hàm card không hề được gọi. Đổi tên thành Card và dùng <Card />. Function component trả về <div> là hoàn toàn hợp lệ. Export cần khi dùng ở file khác, còn trong cùng file thì không cần. <card /> và <card></card> có nghĩa giống nhau trong JSX.',
    },
    {
      question: 'You map a list and need to return two sibling elements per item without an extra wrapper <div>. Which syntax lets you give the group a key?',
      options: [
        '<React.Fragment props={{ key: item.id }}>...</React.Fragment>',
        '<React.Fragment key={item.id}>...</React.Fragment>',
        '<key={item.id}>...</>',
        '<React.Fragment data-key={item.id}>...</React.Fragment>',
      ],
      correctIndex: 1, points: 1,
      explanation: 'A Fragment groups sibling elements without adding a DOM node, and its long form accepts a key: <React.Fragment key={item.id}>, or <Fragment key={item.id}> imported from react. The short syntax <>...</> takes no attributes, so putting key inside those brackets is a syntax error. data-key is a different prop name, so React does not treat it as the key. Passing props={{ key: item.id }} just creates a prop called props and leaves the Fragment without a key.|||Fragment gom các phần tử ngang hàng mà không thêm node vào DOM, và dạng đầy đủ của nó nhận được key: <React.Fragment key={item.id}>, hoặc <Fragment key={item.id}> import từ react. Cú pháp ngắn <>...</> không nhận thuộc tính, nên nhét key vào cặp ngoặc đó là lỗi cú pháp. data-key là một tên prop khác nên React không coi nó là key. Viết props={{ key: item.id }} chỉ tạo ra một prop tên là props, còn Fragment vẫn không có key.',
    },
  ],

  /* ───────────── Chapter 4 — Bootstrap & React-Bootstrap ───────────── */
  ch4: [
    {
      question: 'How many cards are displayed per row on a large screen (≥ 992px)?',
      code: `<div class="row">
  <div class="col-sm-6 col-lg-3">Card 1</div>
  <div class="col-sm-6 col-lg-3">Card 2</div>
  <div class="col-sm-6 col-lg-3">Card 3</div>
  <div class="col-sm-6 col-lg-3">Card 4</div>
</div>`,
      codeLang: 'html',
      options: ['1', '2', '3', '4'],
      correctIndex: 3, points: 1,
      explanation: 'From lg up col-lg-3 applies: 12 / 3 = 4 per row. From sm to md col-sm-6 gives 2 per row; below sm the columns stack (1 per row).|||Từ lg trở lên áp col-lg-3: 12 / 3 = 4 thẻ một hàng. Từ sm tới md là col-sm-6 nên 2 thẻ; dưới sm các cột xếp chồng (1 thẻ).',
    },
    {
      question: 'Which Bootstrap 5 classes hide an element on screens smaller than md and show it as a block from md upward?',
      options: ['d-md-none d-block', 'd-none d-md-block', 'hidden-sm visible-md', 'invisible md:visible'],
      correctIndex: 1, points: 1,
      explanation: 'd-none hides the element at every width, and d-md-block overrides it with display: block from md (≥ 768px) upward, following Bootstrap\'s mobile-first approach. hidden-sm and visible-md are not Bootstrap 5 classes. md:visible is Tailwind syntax, and invisible hides an element visually while it still takes up space. d-md-none d-block does the reverse: the element shows below md and is hidden from md upward.|||d-none ẩn phần tử ở mọi độ rộng, còn d-md-block ghi đè thành display: block từ mốc md (≥ 768px) trở lên, đúng kiểu mobile-first của Bootstrap. hidden-sm và visible-md không phải class của Bootstrap 5. md:visible là cú pháp của Tailwind, còn invisible chỉ làm phần tử không nhìn thấy được nhưng nó vẫn chiếm chỗ. d-md-none d-block cho kết quả ngược lại: hiện khi nhỏ hơn md và ẩn từ md trở lên.',
    },
    {
      question: 'What is the difference between .container and .container-fluid in Bootstrap 5?',
      options: [
        '.container is 100% wide, while .container-fluid gets a max-width at each breakpoint',
        '.container has a responsive max-width per breakpoint, while .container-fluid is 100% wide',
        '.container keeps one fixed width on all screens, while .container-fluid is 100% wide',
        '.container has side padding and centering, while .container-fluid has no side padding',
      ],
      correctIndex: 1, points: 1,
      explanation: '`.container` is 100% wide on extra-small screens, then takes a max-width that grows by breakpoint: 540, 720, 960, 1140 and 1320px. `.container-fluid` spans the full width at every size. Giving the max-width to the fluid class swaps the two. `.container` does not keep a single width, since its max-width changes with the screen. Both classes have horizontal padding, so padding is not what sets them apart.|||`.container` rộng 100% ở màn rất nhỏ, sau đó có max-width tăng theo breakpoint: 540, 720, 960, 1140 và 1320px. `.container-fluid` rộng toàn phần ở mọi kích thước. Nói bản fluid mới có max-width là đảo ngược hai class. `.container` không giữ một độ rộng duy nhất, vì max-width của nó đổi theo màn hình. Cả hai class đều có padding ngang, nên padding không phải điểm khác nhau.',
    },
    {
      question: 'Which command installs React-Bootstrap together with the Bootstrap stylesheet it needs?',
      options: [
        'npm install react-bootstrap',
        'npm install react-bootstrap bootstrap',
        'npm install bootstrap-react bootstrap-css',
        'npm install react-bootstrap bootstrap-icons',
      ],
      correctIndex: 1, points: 1,
      explanation: 'You need two packages: `react-bootstrap` for the components and `bootstrap` for the stylesheet. Then import the CSS once: `import "bootstrap/dist/css/bootstrap.min.css"`. `bootstrap-icons` is an icon set, not Bootstrap\'s main stylesheet. Installing `react-bootstrap` alone does not give you the CSS you are meant to import. `bootstrap-react` and `bootstrap-css` are not the official package names.|||Bạn cần hai gói: `react-bootstrap` cho component và `bootstrap` cho stylesheet. Sau đó import CSS một lần: `import "bootstrap/dist/css/bootstrap.min.css"`. `bootstrap-icons` là bộ icon, không phải stylesheet chính của Bootstrap. Cài mỗi `react-bootstrap` thì chưa có file CSS cần import. `bootstrap-react` và `bootstrap-css` không phải tên gói chính thức.',
    },
    {
      question: 'Which CSS classes does the React-Bootstrap Button below render on the <button> element?',
      code: `import { Button } from 'react-bootstrap';

<Button variant="outline-danger" size="sm">Delete</Button>`,
      codeLang: 'javascript',
      options: [
        'btn danger outline small',
        'btn btn-danger btn-outline btn-small',
        'btn btn-outline-danger btn-sm',
        'button-outline-danger button-sm',
      ],
      correctIndex: 2, points: 1,
      explanation: 'variant becomes btn-<variant> and size becomes btn-<size>; the output is <button type="button" class="btn btn-outline-danger btn-sm">.|||variant thành btn-<variant>, size thành btn-<size>; kết quả là <button type="button" class="btn btn-outline-danger btn-sm">.',
    },
    {
      question: 'Which pair of props controls whether a React-Bootstrap <Modal> is open and what happens when the user clicks its close button or the backdrop?',
      options: ['open and onClose', 'visible and onCancel', 'show and onHide', 'isOpen and toggle'],
      correctIndex: 2, points: 1,
      explanation: 'In React-Bootstrap, the show prop is a boolean, usually from state, that decides whether the Modal is open. onHide is called when the user clicks the close button or the backdrop, or presses Esc, and you typically set that state to false there. isOpen with toggle, open with onClose, and visible with onCancel are naming styles you may meet in other UI libraries or custom components. React-Bootstrap\'s Modal does not use any of these pairs to control opening and closing.|||Trong React-Bootstrap, prop show là giá trị boolean, thường lấy từ state, quyết định Modal có mở hay không. onHide được gọi khi người dùng bấm nút đóng, bấm vào nền mờ hoặc nhấn Esc, và bạn thường đặt state đó về false tại đây. Các cặp isOpen với toggle, open với onClose, visible với onCancel là kiểu đặt tên có thể gặp ở thư viện UI khác hoặc component tự viết. Modal của React-Bootstrap không dùng cặp nào trong số đó để điều khiển việc đóng mở.',
    },
    {
      question: 'In React-Bootstrap, which prop marks a Form.Control as invalid (red border) and makes the sibling <Form.Control.Feedback type="invalid"> visible?',
      options: ['error', 'isInvalid', 'validated={false}', 'variant="danger"'],
      correctIndex: 1, points: 1,
      explanation: 'isInvalid adds the is-invalid class to the control, which gives it a red border and lets Bootstrap display the invalid feedback element that follows it. error is not a Form.Control prop for this, although some other UI libraries use that name. validated belongs to Form, not to an individual control, and setting it to false does not mark any field as invalid. variant="danger" is how you color components such as Button or Alert, not how you flag a bad input.|||isInvalid thêm class is-invalid vào ô nhập, làm ô có viền đỏ và cho phép Bootstrap hiện phần tử báo lỗi nằm sau nó. error không phải prop của Form.Control cho việc này, dù một số thư viện UI khác có dùng tên đó. validated là prop của Form chứ không phải của từng ô nhập, và đặt nó là false thì không đánh dấu ô nào là không hợp lệ. variant="danger" là cách tô màu cho component như Button hay Alert, không dùng để báo ô nhập bị lỗi.',
    },
    {
      question: 'Which Tailwind CSS class string gives an element 1rem padding on all sides and a medium blue background?',
      options: ['padding-4 background-blue', 'p-4 bg-blue-500', 'pad-1 bg-blue', 'p-1rem blue-bg-500'],
      correctIndex: 1, points: 1,
      explanation: 'In Tailwind\'s default scale, p-4 means padding on all sides of 4 × 0.25rem = 1rem, and bg-blue-500 is a medium blue background, following the bg-color-shade pattern. p-1rem puts a CSS unit where a scale step belongs, and blue-bg-500 has the parts in the wrong order. padding-4 and background-blue spell out CSS property names that Tailwind abbreviates. pad-1 is not a padding utility, and bg-blue lacks the shade that the default palette requires.|||Theo thang mặc định của Tailwind, p-4 là padding cả bốn phía bằng 4 × 0,25rem = 1rem, còn bg-blue-500 là nền xanh tông giữa, theo mẫu bg-màu-sắc độ. p-1rem đặt đơn vị CSS vào chỗ đáng lẽ là bậc của thang, còn blue-bg-500 thì sai thứ tự các phần. padding-4 và background-blue viết nguyên tên thuộc tính CSS trong khi Tailwind dùng dạng viết tắt. pad-1 không phải class padding, còn bg-blue thiếu sắc độ mà bảng màu mặc định yêu cầu.',
    },
    {
      question: 'How many cards are displayed per row on a tablet screen (≥ 768px) in the code below?',
      code: `<Row xs={1} md={3}>
  {cards.map((c) => (
    <Col key={c.id}>
      <Card>{c.title}</Card>
    </Col>
  ))}
</Row>`,
      codeLang: 'javascript',
      options: ['1 card per row', '4 cards in a row', '3 cards per row', 'All in one row'],
      correctIndex: 2, points: 1,
      explanation: '`<Row xs={1} md={3}>` sets the number of columns per row, producing `row-cols-1 row-cols-md-3`. From 768px up, each row holds 3 cards. Extra cards wrap, so they do not all stay in one row. 1 card per row is the `xs` setting for screens below 768px. 4 cards comes from reading `md={3}` as on a `Col`, where it means a width of 3 out of 12, so 4 would fit. On a `Row` it is the card count.|||`<Row xs={1} md={3}>` đặt số cột trên mỗi hàng, sinh ra `row-cols-1 row-cols-md-3`. Từ 768px trở lên, mỗi hàng chứa 3 thẻ. Thẻ dư sẽ xuống hàng, nên không dồn hết vào một hàng. 1 thẻ mỗi hàng là thiết lập `xs` cho màn dưới 768px. Đáp số 4 thẻ là do đọc `md={3}` như trên `Col`, nơi nó nghĩa là rộng 3 trên 12 cột nên vừa 4 thẻ. Trên `Row` thì đó là số thẻ.',
    },
    {
      question: 'In Bootstrap 5, what does class="mt-3 px-2" mean?',
      options: [
        'margin-top of 3px, plus padding of 2px on both left and right',
        'margin-top of 1rem, plus padding of 0.5rem on both left and right',
        'margin-top of 3rem, plus padding of 2rem on left and right',
        'margin-top of 1rem, plus padding of 0.5rem on top and bottom',
      ],
      correctIndex: 1, points: 1,
      explanation: 'Spacing utilities follow property, side, size. `mt-3` is margin-top at level 3, which is 1rem by default. `px-2` is padding on the x axis, meaning left and right, at level 2 or 0.5rem. The numbers are steps on a 0 to 5 scale, so they are not 3rem and 2rem, nor 3px and 2px. Top and bottom padding would be written `py-2`.|||Lớp khoảng cách viết theo thứ tự thuộc tính, phía, cỡ. `mt-3` là margin-top mức 3, mặc định bằng 1rem. `px-2` là padding theo trục x, tức trái và phải, ở mức 2 hay 0,5rem. Các con số là bậc trên thang từ 0 đến 5, nên không phải 3rem và 2rem, cũng không phải 3px và 2px. Padding trên và dưới thì viết là `py-2`.',
    },
  ],

  /* ───────────── Chapter 5 — Components & State ───────────── */
  ch5: [
    {
      question: 'The count state starts at 0. What is displayed on the button after ONE click?',
      code: `class Counter extends React.Component {
  state = { count: 0 };
  increment = () => {
    this.setState({ count: this.state.count + 1 });
    this.setState({ count: this.state.count + 1 });
  };
  render() {
    return <button onClick={this.increment}>{this.state.count}</button>;
  }
}`,
      codeLang: 'javascript',
      options: ['0', '1', '2', 'An error is thrown'],
      correctIndex: 1, points: 1,
      explanation: 'The result is 1. Both calls read the same this.state.count, which is still 0, so each one asks React to set count to 1. It is not 2, because the second call does not see the result of the first. No error is thrown, since calling this.setState in an event handler is valid. The button does not stay at 0, because setState makes the component render again with the new state. To add 2, use this.setState(prev => ({ count: prev.count + 1 })) twice.|||Kết quả là 1. Cả hai lời gọi đọc cùng một this.state.count đang là 0, nên lời gọi nào cũng yêu cầu đặt count thành 1. Không ra 2 vì lời gọi thứ hai không thấy kết quả của lời gọi đầu. Không có lỗi nào bị ném ra, vì gọi this.setState trong event handler là hợp lệ. Nút cũng không đứng ở 0, vì setState khiến component render lại với state mới. Muốn cộng 2, hãy gọi this.setState(prev => ({ count: prev.count + 1 })) hai lần.',
    },
    {
      question: 'Which of the following are valid ways to define a React component? (Choose 2 answers)',
      options: [
        'A function that returns JSX: function Hello() { return <h1>Hi</h1>; }',
        'A class that extends React.Component and has a render() method',
        'A plain object with a template key: const Hello = { template: "<h1>Hi</h1>" }',
        'A JSON file that describes the markup',
      ],
      correctIndex: 0, correctIndexes: [0, 1], points: 1,
      explanation: 'React components are either functions returning JSX or classes extending React.Component with render().|||Component React là hàm trả về JSX hoặc class kế thừa React.Component có render().',
    },
    {
      question: 'What happens when the component below is rendered in development with React 18?',
      code: `import PropTypes from 'prop-types';

function Price({ value }) {
  return <span>{value}</span>;
}
Price.propTypes = { value: PropTypes.number.isRequired };

<Price value="100" />`,
      codeLang: 'javascript',
      options: [
        'Nothing is rendered, because the failed prop check stops the app',
        '"100" is converted to the number 100 and rendered with no warning',
        '"100" is still rendered and a "Failed prop type" warning is logged',
        'The build fails, because the value prop was declared as a number',
      ],
      correctIndex: 2, points: 1,
      explanation: 'In React 18 development mode, PropTypes checks props at runtime. A wrong type logs a console warning, and "100" is still rendered. The app does not stop, even with isRequired, because a failed check is not a thrown error. PropTypes validates values without converting them, so "100" remains a string. The build does not fail, since this is not compile-time type checking like TypeScript. React 19 ignores propTypes, so this warning does not appear there.|||Ở môi trường dev của React 18, PropTypes kiểm tra props lúc chạy. Sai kiểu thì console hiện cảnh báo, còn "100" vẫn được render. App không dừng, kể cả khi có isRequired, vì kiểm tra thất bại không ném lỗi. PropTypes kiểm giá trị chứ không chuyển kiểu, nên "100" vẫn là chuỗi. Build không lỗi, vì đây không phải kiểm kiểu lúc biên dịch như TypeScript. React 19 bỏ qua propTypes nên ở đó không có cảnh báo này.',
    },
    {
      question: 'In which order are these class component methods called when the component is mounted for the first time?',
      options: [
        'render → constructor → componentDidMount',
        'constructor → componentDidMount → render',
        'constructor → render → componentDidMount',
        'componentDidMount → constructor → render',
      ],
      correctIndex: 2, points: 1,
      explanation: 'Mounting: constructor (init state) → render (describe UI) → componentDidMount (after the DOM exists — fetch data, start timers).|||Gắn lần đầu: constructor (khởi tạo state) → render (mô tả UI) → componentDidMount (sau khi DOM đã có — gọi API, bật timer).',
    },
    {
      question: 'What is componentWillUnmount typically used for?',
      options: [
        'Running follow-up work each time the component finishes updating',
        'Cleaning up timers and subscriptions before the component is removed',
        'Deciding whether the component should be removed from the screen',
        'Resetting the state so the next mounted copy starts from fresh values',
      ],
      correctIndex: 1, points: 1,
      explanation: 'componentWillUnmount runs just before the component is removed, so it is the place to clear intervals, unsubscribe and remove listeners to avoid memory leaks. The hook equivalent is the cleanup returned by useEffect. It does not decide on removal, which follows from what the parent renders. State needs no reset, because a newly mounted copy gets its own initial state. Work after each update belongs in componentDidUpdate.|||componentWillUnmount chạy ngay trước khi component bị gỡ, nên đây là chỗ xoá interval, huỷ đăng ký và gỡ listener để tránh rò bộ nhớ. Trong hook, tương đương là hàm cleanup trả về từ useEffect. Nó không quyết định việc gỡ, vì việc đó tuỳ vào những gì cha render. Không cần reset state, vì bản mount mới có state khởi đầu riêng. Việc cần làm sau mỗi lần cập nhật thuộc về componentDidUpdate.',
    },
    {
      question: 'In a class component, where should the initial state be set?',
      options: [
        'Inside render(), by assigning this.state before returning the JSX',
        'In the constructor with this.state, or as a state class field',
        'In the constructor, by calling this.setState() with the first values',
        'In componentDidMount, by assigning this.state once it mounts',
      ],
      correctIndex: 1, points: 1,
      explanation: 'Initial state is assigned as this.state = { ... } in the constructor, or declared as a class field state = { ... }, so it exists before the first render. Assigning it inside render() would overwrite the state on each render. setState() is for updating a mounted component, not for initializing in the constructor. componentDidMount runs after the first render, which is too late, and state should not be assigned directly there.|||State khởi đầu được gán this.state = { ... } trong constructor, hoặc khai báo dạng class field state = { ... }, để có sẵn trước lần render đầu. Gán trong render() sẽ ghi đè state ở mỗi lần render. setState() dùng để cập nhật component đã mount, không dùng để khởi tạo trong constructor. componentDidMount chạy sau lần render đầu nên đã muộn, và ở đó không nên gán thẳng this.state.',
    },
    {
      question: 'Two sibling components need to show and change the same counter value. What is the recommended React approach?',
      options: [
        'Keep the counter value in a global variable that both siblings can edit',
        'Give each sibling its own useState and sync both values with useEffect',
        'Lift the state to their common parent and pass value and setter down',
        'Let one sibling read and change the other\'s state by means of a ref',
      ],
      correctIndex: 2, points: 1,
      explanation: 'Lifting state up gives the counter a single owner, the closest common parent, which passes the value and an update function to both siblings as props. A global variable can change without React knowing, so nothing re-renders. Two separate states duplicate the data and can drift apart while effects try to sync them. A ref does not give one sibling a clean, reactive view of another\'s state and couples them tightly.|||Nâng state lên giúp bộ đếm có một chủ duy nhất là component cha chung gần nhất, cha truyền giá trị và hàm cập nhật xuống hai con qua props. Biến toàn cục đổi mà React không biết nên không render lại. Hai state riêng làm dữ liệu bị nhân đôi và dễ lệch nhau khi đồng bộ bằng effect. Ref không cho component này theo dõi state của component kia theo kiểu phản ứng, lại làm hai bên dính chặt vào nhau.',
    },
    {
      question: 'items starts as ["a"]. What is displayed in the <p> after clicking "add"?',
      code: `function List() {
  const [items, setItems] = useState(['a']);
  const add = () => {
    items.push('b');
    setItems(items);
  };
  return (
    <>
      <button onClick={add}>add</button>
      <p>{items.length}</p>
    </>
  );
}`,
      codeLang: 'javascript',
      options: ['2, because push added an item and setItems triggers a re-render', '1, because the array reference is unchanged, so no re-render', '0, because the re-render resets the array before reading its length', 'An error, because push cannot change an array declared with const'],
      correctIndex: 1, points: 1,
      explanation: 'push mutates the existing array, then setItems receives the same reference. React compares with Object.is, sees no change and skips the re-render, so the screen still shows 1. Use setItems([...items, \'b\']). Nothing resets the array to empty. const blocks reassigning the variable, not mutating the array, so push throws no error. The array does hold 2 items, but calling setItems with the same reference does not update the screen.|||push sửa thẳng mảng cũ, rồi setItems nhận lại đúng tham chiếu đó. React so sánh bằng Object.is, thấy không đổi nên bỏ qua render lại, màn hình vẫn hiện 1. Cách đúng là setItems([...items, \'b\']). Không có gì đưa mảng về rỗng. const cấm gán lại biến chứ không cấm sửa nội dung mảng, nên push không ném lỗi. Mảng đúng là đã có 2 phần tử, nhưng gọi setItems với cùng tham chiếu thì màn hình không cập nhật.',
    },
    {
      question: 'React components should be "pure" while rendering. What does that mean?',
      options: [
        'Same props and state give the same JSX, so rendering is also free to update outside data',
        'Same props and state give the same JSX, and rendering does not change outside data',
        'It reads props and holds no state, so the parent controls the JSX it returns',
        'React can skip rendering it again when its new props are equal to the previous props',
      ],
      correctIndex: 1, points: 1,
      explanation: 'A pure render is just a calculation: equal props and state produce equal JSX, with no side effects such as changing outside variables or calling APIs. Put those in event handlers or in useEffect or componentDidMount. A pure component may hold state, so having none is not the requirement. Skipping re-renders for equal props is an optimization from React.memo or PureComponent, not the definition of purity. Matching JSX is not enough if rendering also updates outside data.|||Render thuần khiết chỉ là phép tính: props và state như nhau thì ra JSX như nhau, không có hiệu ứng phụ như sửa biến bên ngoài hay gọi API. Những việc đó đặt trong event handler, useEffect hoặc componentDidMount. Component thuần khiết vẫn có thể có state, nên không có state không phải là yêu cầu. Bỏ qua render lại khi props bằng nhau là tối ưu của React.memo hoặc PureComponent, không phải định nghĩa của thuần khiết. JSX giống nhau vẫn chưa đủ nếu lúc render còn sửa dữ liệu bên ngoài.',
    },
    {
      question: 'The parent first renders <Counter start={0} /> and later re-renders it with <Counter start={5} />. What does Counter display?',
      code: `function Counter({ start }) {
  const [count, setCount] = useState(start);
  return <p>{count}</p>;
}`,
      codeLang: 'javascript',
      options: ['5', '0', '"start"', 'undefined'],
      correctIndex: 1, points: 1,
      explanation: 'Counter shows 0. The argument of useState sets the state on the first render, when start is 0, and React keeps that state across later renders. It does not show 5, because a new prop value does not reset count. It does not show "start", because {count} displays the value of the state variable, not a prop name. It is not undefined, since count was initialized with 0 and still holds it. To follow the new prop, you can change the component\'s key or sync the state deliberately.|||Counter hiển thị 0. Đối số của useState đặt state ở lần render đầu, lúc start là 0, và React giữ state đó qua các lần render sau. Không ra 5, vì prop mới không reset count. Không ra "start", vì {count} hiển thị giá trị của biến state chứ không phải tên prop. Cũng không phải undefined, vì count đã được khởi tạo bằng 0 và vẫn giữ giá trị đó. Muốn cập nhật theo prop mới, có thể đổi key của component hoặc chủ động đồng bộ state.',
    },
  ],

  /* ───────────── Chapter 6 — Event Handling ───────────── */
  ch6: [
    {
      question: 'What happens when the button in the code below is clicked?',
      code: `class Btn extends React.Component {
  constructor() {
    super();
    this.state = { n: 0 };
  }
  inc() {
    this.setState({ n: this.state.n + 1 });
  }
  render() {
    return <button onClick={this.inc}>{this.state.n}</button>;
  }
}`,
      codeLang: 'javascript',
      options: [
        'No error: the text goes from 0 to 1, because React binds class methods (like inc) to the instance',
        'No change: the button still shows 0, because a class needs forceUpdate() to re-render after setState',
        'TypeError: Cannot read properties of undefined (reading \'setState\'), because inc is not bound to the instance',
        'Page reload: n goes back to 0, because the click handler did not call preventDefault() on the event',
      ],
      correctIndex: 2, points: 1,
      explanation: 'Passing this.inc as a callback detaches the method from the instance, so this is undefined inside it and reading this.setState throws. Fix it with this.inc = this.inc.bind(this) in the constructor, or write inc as an arrow class field. setState re-renders without forceUpdate(). A plain button outside a form does not reload the page. React does not auto-bind methods in ES6 classes.|||Truyền this.inc làm callback khiến method bị tách khỏi instance, nên this bên trong là undefined và việc đọc this.setState ném lỗi. Sửa bằng this.inc = this.inc.bind(this) trong constructor, hoặc viết inc thành arrow class field. setState tự gây re-render, không cần forceUpdate(). Nút thường nằm ngoài form không làm tải lại trang. React không tự bind method trong class ES6.',
    },
    {
      question: 'Select the code snippets that correctly call handleDelete(item.id) only when the button is clicked. (Choose 2 answers)',
      options: [
        '<button onClick={() => handleDelete(item.id)}>Delete</button>',
        '<button onClick={handleDelete(item.id)}>Delete</button>',
        '<button onClick={handleDelete.bind(null, item.id)}>Delete</button>',
        '<button onClick="handleDelete(item.id)">Delete</button>',
      ],
      correctIndex: 0, correctIndexes: [0, 2], points: 1,
      explanation: 'Both an arrow wrapper and bind create a NEW function to run later. handleDelete(item.id) runs during render; a string is not a valid handler in React.|||Cả arrow bọc ngoài lẫn bind đều tạo hàm MỚI để chạy sau. handleDelete(item.id) chạy ngay lúc render; chuỗi không phải handler hợp lệ trong React.',
    },
    {
      question: 'n starts at 0. What does the button show after ONE click?',
      code: `const [n, setN] = useState(0);

<button onClick={() => {
  setN(n + 1);
  setN(n + 1);
  setN(n + 1);
}}>{n}</button>`,
      codeLang: 'javascript',
      options: ['0', '1', '3', '6'],
      correctIndex: 1, points: 1,
      explanation: 'State is a snapshot: during this click n is 0 in all three calls, so each one asks for 0 + 1 = 1.|||State là ảnh chụp: trong lần bấm này n đều là 0 ở cả ba lời gọi, nên mỗi lời gọi đều xin 0 + 1 = 1.',
    },
    {
      question: 'n starts at 0. What does the button show after ONE click?',
      code: `const [n, setN] = useState(0);

<button onClick={() => {
  setN((prev) => prev + 1);
  setN((prev) => prev + 1);
  setN((prev) => prev + 1);
}}>{n}</button>`,
      codeLang: 'javascript',
      options: ['1', '3', '0', 'NaN'],
      correctIndex: 1, points: 1,
      explanation: 'Updater functions are queued and each receives the result of the previous one: 0 → 1 → 2 → 3.|||Hàm cập nhật được xếp hàng, mỗi hàm nhận kết quả của hàm trước: 0 → 1 → 2 → 3.',
    },
    {
      question: 'n starts at 0. What does the alert show when the button is clicked?',
      code: `const [n, setN] = useState(0);

<button onClick={() => {
  setN(n + 5);
  alert(n);
}}>+5</button>`,
      codeLang: 'javascript',
      options: ['0', '5', 'undefined', '"n + 5"'],
      correctIndex: 0, points: 1,
      explanation: 'The alert shows 0 because setN(n + 5) does not change n inside the running handler. It asks React to re-render, and n here is still the snapshot from the current render. In the next render n holds 5, although nothing in this code displays it, since the button label is the fixed text +5. The value 5 would require setN to change n immediately, and undefined is wrong because n already holds 0 and is not cleared during an update. The text n + 5 is wrong because alert(n) shows the value of n, not the expression passed to setN.|||Alert hiện 0 vì setN(n + 5) không đổi n ngay trong handler đang chạy. Lệnh này yêu cầu React render lại, còn n ở đây vẫn là ảnh chụp của lần render hiện tại. Ở lần render sau n mang giá trị 5, nhưng đoạn code không hiển thị nó ở đâu vì nhãn nút là chữ cố định +5. Muốn ra 5 thì setN phải đổi n ngay lập tức, còn undefined sai vì n đang giữ 0 và không bị xoá khi cập nhật. Chuỗi n + 5 sai vì alert(n) hiện giá trị của n, không phải biểu thức truyền vào setN.',
    },
    {
      question: 'What is logged when the button is clicked?',
      code: `<div onClick={() => console.log('div')}>
  <button onClick={() => console.log('button')}>Click</button>
</div>`,
      codeLang: 'javascript',
      options: ['the button alone', 'div and then button', 'button then div', 'the outer div alone'],
      correctIndex: 2, points: 1,
      explanation: 'A click bubbles from the target up to its ancestors, so the button handler runs first and then the div handler. Logging from the button alone would require calling e.stopPropagation() in its handler. Running the div before the button would need a capture handler such as onClickCapture on the div. Logging from the outer div alone is wrong because the clicked button has its own handler, which runs.|||Sự kiện click nổi bọt từ phần tử được bấm lên các phần tử cha, nên handler của button chạy trước rồi tới handler của div. Muốn chỉ riêng button in ra thì phải gọi e.stopPropagation() trong handler của nó. Để div chạy trước button thì cần handler ở pha capture, như onClickCapture trên div. Chỉ có div ngoài in ra là sai vì button được bấm có handler riêng và handler đó vẫn chạy.',
    },
    {
      question: 'When state changes, which is the correct order of the steps React goes through?',
      options: [
        'Commit → Render → Trigger',
        'Render → Trigger → Commit',
        'Trigger → Render → Commit',
        'Trigger → Commit → Render',
      ],
      correctIndex: 2, points: 1,
      explanation: 'Trigger (a state update or initial render) → Render (React calls your components) → Commit (React applies the differences to the DOM).|||Trigger (cập nhật state hoặc render lần đầu) → Render (React gọi component) → Commit (React áp phần khác biệt vào DOM).',
    },
    {
      question: 'Which statement about SyntheticEvent in React 17 and later is true?',
      options: [
        'Events are still pooled, so a setTimeout callback needs e.persist() to read e.target',
        'Events are no longer pooled, so a setTimeout callback can still read e.target',
        'Events are wrapped for class components, so function components get native events',
        'Events are read-only copies, so preventDefault() on them has no real effect',
      ],
      correctIndex: 1, points: 1,
      explanation: 'Up to React 16, synthetic events were pooled and their fields were cleared after the handler returned. React 17 removed pooling, so e.target can be read later and e.persist() no longer does anything. Class and function components both receive SyntheticEvent. Calling preventDefault() on it works and cancels the browser\'s default action. Needing e.persist() was true for React 16 and earlier. The school\'s slides and 6 of the 11 past FE papers still teach event pooling as current. If a paper asks, pick "reusing event objects" for what it is and "reduces memory usage" for its advantage.|||Tới React 16, synthetic event được gộp để tái dùng (pooling) và các trường bị xoá sau khi handler chạy xong. React 17 đã bỏ pooling, nên có thể đọc e.target về sau và e.persist() không còn tác dụng gì. Cả class component lẫn function component đều nhận SyntheticEvent. Gọi preventDefault() trên nó vẫn huỷ được hành vi mặc định của trình duyệt. Việc cần e.persist() chỉ đúng với React 16 trở về trước. Slide của trường và 6 trong 11 đề FE cũ vẫn dạy event pooling như đang có. Gặp câu đó thì chọn "reusing event objects" (dùng lại object sự kiện) cho câu hỏi nó là gì, và "reduces memory usage" (đỡ tốn bộ nhớ) cho câu hỏi lợi ích.',
    },
    {
      question: 'In a controlled checkbox <input type="checkbox" checked={agree} onChange={handleChange} />, which value should handleChange read to update agree?',
      options: ['e.target.value', 'e.target.checked', 'e.checked', 'e.target.selected'],
      correctIndex: 1, points: 1,
      explanation: 'For checkboxes the boolean state is e.target.checked; e.target.value is the value attribute string ("on" by default).|||Với checkbox trạng thái đúng/sai là e.target.checked; e.target.value là chuỗi của thuộc tính value (mặc định "on").',
    },
    {
      question: 'In React, which event handler prop fires on every keystroke in a text <input> (unlike the native DOM "change" event, which fires on blur)?',
      options: ['onInputChange', 'onKeyChange', 'onChange', 'onBlur'],
      correctIndex: 2, points: 1,
      explanation: 'React\'s onChange behaves like the native input event: it runs on every edit, which is what controlled inputs rely on.|||onChange của React giống sự kiện input gốc: chạy ở mỗi lần gõ, đúng thứ mà ô nhập có kiểm soát cần.',
    },
  ],

  /* ───────────── Chapter 7 — Props patterns & Context ───────────── */
  ch7: [
    {
      question: 'In React 18+, what is the recommended way to give a function component a default value for a prop?',
      options: [
        'A static object assigned after the function: Button.defaultProps = { size: "md" };',
        'A default value in the destructured parameters: function Button({ size = "md" }) { ... }',
        'A fallback written back onto the props object: props.size = props.size || "md";',
        'A default declared along with the type: Button.propTypes = { size: PropTypes.string("md") };',
      ],
      correctIndex: 1, points: 1,
      explanation: 'ES6 default parameters in the destructuring are the recommended way: size becomes "md" when the prop is undefined. defaultProps on function components is deprecated, warns in React 18.3 and is removed in React 19. PropTypes checks types and cannot set a default, and PropTypes.string is not called with a value. Props are read-only, so writing a fallback back onto the props object is wrong and can throw an error.|||Cách được khuyên dùng là tham số mặc định của ES6 ngay trong phần destructuring: size nhận "md" khi prop là undefined. defaultProps cho function component đã lỗi thời, React 18.3 cảnh báo và React 19 bỏ hẳn. PropTypes dùng để kiểm tra kiểu, không đặt được giá trị mặc định, và PropTypes.string không được gọi kèm một giá trị. Props là chỉ đọc, nên gán ngược giá trị dự phòng vào object props là sai và có thể ném lỗi.',
    },
    {
      question: 'What should a custom PropTypes validator return when the prop is INVALID?',
      code: `Product.propTypes = {
  quantity: (props, propName, componentName) => {
    if (!(props[propName] > 0)) {
      // ???
    }
    return null;
  },
};`,
      codeLang: 'javascript',
      options: [
        'A false flag after logging, e.g. console.error(`Invalid ${propName} in ${componentName}`); return false',
        'A thrown Error object, e.g. throw new Error(`Invalid prop ${propName} supplied to ${componentName}`)',
        'A new Error object, e.g. return new Error(`Invalid prop ${propName} supplied to ${componentName}`)',
        'A human-readable message string, e.g. return `Invalid prop ${propName} supplied to ${componentName}`',
      ],
      correctIndex: 2, points: 1,
      explanation: 'A custom validator signals failure by returning an Error object, which React prints as a console warning, and returns null when the value is valid. A plain string is not an accepted result. Returning false is treated as no error, and logging by hand bypasses the PropTypes mechanism. The validator should not throw, because it is expected to hand the Error back. Note that React 19 no longer runs propTypes checks.|||Validator tự viết báo sai bằng cách trả về một object Error, React in nó thành cảnh báo trong console, còn khi giá trị hợp lệ thì trả về null. Chuỗi thường không phải kết quả được chấp nhận. Trả về false bị coi như không có lỗi, còn tự log bằng tay là đi vòng qua cơ chế của PropTypes. Validator không nên throw, vì nó được kỳ vọng trả Error về. Lưu ý React 19 không còn chạy kiểm tra propTypes.',
    },
    {
      question: 'Label is rendered WITHOUT any ThemeContext.Provider above it. What does it render?',
      code: `const ThemeContext = createContext('light');

function Label() {
  const theme = useContext(ThemeContext);
  return <span>{theme}</span>;
}

// <Label />  — no Provider in the tree`,
      codeLang: 'javascript',
      options: ['<span>light</span>', '<span></span>', 'An error: context not provided', '<span>undefined</span>'],
      correctIndex: 0, points: 1,
      explanation: 'With no Provider above, useContext returns the default value passed to createContext ("light").|||Không có Provider phía trên thì useContext trả về giá trị mặc định truyền vào createContext ("light").',
    },
    {
      question: 'What does this tree render?',
      code: `const ThemeContext = createContext('light');
function Label() {
  return <span>{useContext(ThemeContext)}</span>;
}

<ThemeContext.Provider value="light">
  <ThemeContext.Provider value="dark">
    <Label />
  </ThemeContext.Provider>
</ThemeContext.Provider>`,
      codeLang: 'javascript',
      options: ['<span>light</span>', '<span>dark</span>', '<span>lightdark</span>', 'An error: nested providers are not allowed'],
      correctIndex: 1, points: 1,
      explanation: 'useContext reads the value of the NEAREST Provider above the component, so the inner "dark" wins.|||useContext đọc giá trị của Provider GẦN NHẤT phía trên component, nên "dark" ở trong thắng.',
    },
    {
      question: 'Which props does UserList receive when <UserListWithLoading loading={false} users={["An"]} /> is rendered?',
      code: `const withLoading = (Component) => ({ loading, ...rest }) =>
  loading ? <p>Loading...</p> : <Component {...rest} />;

const UserListWithLoading = withLoading(UserList);`,
      codeLang: 'javascript',
      options: [
        '{ loading: false, users: ["An"] }',
        '{ users: ["An"] }',
        '{ rest: { users: ["An"] } }',
        'No props; it renders <p>Loading...</p>',
      ],
      correctIndex: 1, points: 1,
      explanation: 'The HOC takes loading out with destructuring and forwards the remaining props with {...rest}.|||HOC lấy riêng loading bằng destructuring và chuyển phần props còn lại bằng {...rest}.',
    },
    {
      question: 'Which statement best describes a presentational (UI) component, compared with a container component?',
      options: [
        'It fetches data, keeps it in state and hands the results to its children',
        'It gets data and callbacks through props and focuses on how things look',
        'It must be written as a class, with a render method that draws the screen',
        'It subscribes to a global store and picks the data its children will need',
      ],
      correctIndex: 1, points: 1,
      explanation: 'A presentational component renders what it receives through props and reports user actions through callbacks, which makes it easy to reuse and test. It does not have to be a class, since a plain function works well. Subscribing to a global store is data wiring, which belongs to a container. Fetching data, holding it in state and passing it down is also the container\'s job.|||Component trình bày vẽ theo những gì nhận qua props và báo thao tác của người dùng qua callback, nên dễ tái sử dụng và dễ test. Nó không bắt buộc là class, một hàm thường là đủ. Đăng ký vào store toàn cục là việc nối dữ liệu, thuộc về container. Lấy dữ liệu, giữ trong state rồi truyền xuống cũng là việc của container.',
    },
    {
      question: 'What HTML does the code below render?',
      code: `function Card({ title, children }) {
  return (
    <div>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

<Card title="A">
  <p>B</p>
  <p>C</p>
</Card>`,
      codeLang: 'javascript',
      options: [
        '<div><h3>A</h3>[object Object]</div>',
        '<div><h3>A</h3><p>B</p><p>C</p></div>',
        '<div title="A"><p>B</p><p>C</p></div>',
        '<Card title="A"><p>B</p><p>C</p></Card>',
      ],
      correctIndex: 1, points: 1,
      explanation: 'Card returns a div containing an h3 with the title, followed by {children}. Both paragraphs sit between the Card tags, so both are in props.children and are rendered after the heading. The title prop is used as the text of the h3, not as an attribute on the div. The Card tag does not appear in the HTML, because React renders what the component returns. JSX elements passed as children render as real elements, not as the text [object Object].|||Card trả về một div gồm h3 chứa title, tiếp theo là {children}. Cả hai đoạn văn nằm giữa hai thẻ Card nên đều thuộc props.children và được vẽ sau tiêu đề. Prop title được dùng làm chữ bên trong h3, không trở thành thuộc tính của div. Thẻ Card không xuất hiện trong HTML, vì React vẽ ra thứ component trả về. Các element JSX truyền qua children được vẽ thành element thật, không phải thành chuỗi [object Object].',
    },
    {
      question: 'What does the <p> show after the "+5" button is clicked twice?',
      code: `function Child({ onAdd }) {
  return <button onClick={() => onAdd(5)}>+5</button>;
}

function Parent() {
  const [total, setTotal] = useState(0);
  return (
    <>
      <Child onAdd={(n) => setTotal((t) => t + n)} />
      <p>{total}</p>
    </>
  );
}`,
      codeLang: 'javascript',
      options: ['0', '5', '10', '55'],
      correctIndex: 2, points: 1,
      explanation: 'The parent passes a function prop; the child calls it to send data UP. Two clicks add 5 twice: 10.|||Cha truyền một hàm qua props; con gọi hàm đó để gửi dữ liệu NGƯỢC lên. Hai lần bấm cộng 5 hai lần: 10.',
    },
    {
      question: 'Which PropTypes declaration validates that user is an object with a required string name and an optional number age?',
      options: [
        'user: PropTypes.object({ name: PropTypes.string.isRequired, age: PropTypes.number })',
        'user: PropTypes.shape({ name: PropTypes.string.isRequired, age: PropTypes.number })',
        'user: PropTypes.objectOf(PropTypes.string.isRequired, PropTypes.number)',
        'user: PropTypes.oneOfType([PropTypes.string.isRequired, PropTypes.number])',
      ],
      correctIndex: 1, points: 1,
      explanation: 'PropTypes.shape describes the keys of an object, and .isRequired goes on each key that must be present, here name. age has no .isRequired, so it is optional. PropTypes.oneOfType lets user itself be one of several types, such as a string or a number, and says nothing about keys. PropTypes.object only checks that the value is an object and does not take a key description. PropTypes.objectOf takes one validator applied to every value, not one per key.|||PropTypes.shape mô tả các khoá của object, và .isRequired được gắn vào từng khoá bắt buộc, ở đây là name. age không có .isRequired nên là tuỳ chọn. PropTypes.oneOfType cho phép chính user thuộc một trong vài kiểu, ví dụ chuỗi hoặc số, và không mô tả gì về khoá. PropTypes.object chỉ kiểm tra giá trị có phải object, không nhận mô tả khoá. PropTypes.objectOf nhận một validator áp cho mọi giá trị, không phải mỗi khoá một kiểu.',
    },
    {
      question: 'A Provider is written as <AuthContext.Provider value={{ user, setUser }}>. Why can this make every consumer re-render whenever the provider\'s parent re-renders?',
      options: [
        'Because passing `setUser` in the value schedules a state update when the parent renders',
        'Because the `{ user, setUser }` object is created anew on each render, so its reference changes',
        'Because the `setUser` function is recreated on each render, so the value\'s contents differ',
        'Because `useContext` subscribes consumers to the parent\'s renders instead of to the value',
      ],
      correctIndex: 1, points: 1,
      explanation: '`{{ user, setUser }}` builds a new object every time the parent renders. React compares context values by reference with Object.is, so consumers re-render even if user is unchanged, and useMemo(() => ({ user, setUser }), [user]) fixes this. A setter from useState keeps the same identity between renders. useContext reacts to changes in the provided value, not to the parent\'s renders as such. Passing setUser without calling it schedules no state update.|||`{{ user, setUser }}` tạo một object mới mỗi lần component cha render. React so sánh value của context theo tham chiếu bằng Object.is, nên consumer render lại dù user không đổi, và cách sửa là useMemo(() => ({ user, setUser }), [user]). Hàm set từ useState giữ nguyên tham chiếu giữa các lần render. useContext phản ứng khi value được cung cấp thay đổi, chứ không đăng ký theo lần render của cha. Truyền setUser mà không gọi nó thì không tạo ra cập nhật state nào.',
    },
  ],

  /* ───────────── Chapter 8 — Hooks ───────────── */
  ch8: [
    {
      question: 'What problem does the code below cause?',
      code: `const [data, setData] = useState([]);

useEffect(() => {
  setData([...data, 1]);
}, [data]);`,
      codeLang: 'javascript',
      options: [
        'A thrown error, as an effect is not allowed to update its own deps',
        'An endless render loop, as each run stores a new array in data',
        'data stops at [1], as the effect runs just once after mounting',
        'data stays [], as spreading the old array drops the new item',
      ],
      correctIndex: 1, points: 1,
      explanation: 'Each run calls setData with a new array, so data changes and, being a dependency, triggers the effect again without end. To run it just after mounting, use setData(d => [...d, 1]) with [] as the dependencies (in development, StrictMode runs that effect twice). The effect does not stop after one run, because data is listed in the array. Spreading keeps the old items and adds 1. Effects are allowed to set state, including their own dependencies, so no syntax or immediate error is thrown for that.|||Mỗi lần chạy, effect gọi setData với một mảng mới, nên data đổi và vì data là phụ thuộc nên effect lại chạy, không dừng. Muốn effect chỉ chạy sau khi mount, dùng setData(d => [...d, 1]) với mảng phụ thuộc [] (khi dev có StrictMode, effect đó chạy hai lần). Effect không dừng sau một lần vì data nằm trong mảng phụ thuộc. Spread giữ các phần tử cũ và thêm 1. Effect được phép set state, kể cả phụ thuộc của nó, nên việc đó không gây lỗi cú pháp hay ném lỗi ngay.',
    },
    {
      question: 'How often does useEffect(() => { ... }) run when NO dependency array is passed?',
      options: [
        'Once, after the first render is done',
        'After prop updates, not state updates',
        'After every render of the component',
        'Once, when the component is unmounted',
      ],
      correctIndex: 2, points: 1,
      explanation: 'With no dependency array, React runs the effect after the first render and after each later render. At unmount, React runs the cleanup function, if there is one, but not the effect itself. Running once after the first render is what an empty array [] normally does. React also does not separate prop updates from state updates here: a re-render caused by either one is followed by the effect.|||Khi không truyền mảng phụ thuộc, React chạy effect sau render đầu tiên và sau mỗi lần render tiếp theo. Lúc unmount, React chạy hàm cleanup nếu có, chứ không chạy thân effect. Chạy một lần sau render đầu là hành vi thông thường của mảng rỗng []. React cũng không phân biệt cập nhật do props hay do state ở đây: render lại vì nguyên nhân nào thì sau đó effect cũng chạy.',
    },
    {
      question: 'The component is rendered with id={1}, then re-rendered with id={2}. What is logged, in order?',
      code: `function Tracker({ id }) {
  useEffect(() => {
    console.log('start ' + id);
    return () => console.log('stop ' + id);
  }, [id]);
  return null;
}`,
      codeLang: 'javascript',
      options: [
        'start 1, start 2',
        'start 1, stop 1, start 2',
        'start 1, start 2, stop 1',
        'start 1, stop 2, start 2',
      ],
      correctIndex: 1, points: 1,
      explanation: 'Before re-running an effect React calls the previous cleanup (with the OLD id); the cleanup also runs on unmount.|||Trước khi chạy lại effect, React gọi cleanup của lần trước (với id CŨ); cleanup cũng chạy khi gỡ component.',
    },
    {
      question: 'Starting from { total: 0 }, what is the state after dispatch({ type: "add", payload: 3 }) is called twice and then dispatch({ type: "unknown" }) once?',
      code: `function reducer(state, action) {
  switch (action.type) {
    case 'add':
      return { total: state.total + action.payload };
    case 'reset':
      return { total: 0 };
    default:
      return state;
  }
}`,
      codeLang: 'javascript',
      options: ['{ total: 3 }', '{ total: 6 }', '{ total: 0 }', 'An error for the unknown action'],
      correctIndex: 1, points: 1,
      explanation: '0 + 3 + 3 = 6; the default case returns the current state unchanged for actions the reducer does not handle.|||0 + 3 + 3 = 6; nhánh default trả nguyên state hiện tại cho action mà reducer không xử lý.',
    },
    {
      question: 'Find the bug: clicking the button never updates the displayed count. Why?',
      code: `function reducer(state, action) {
  if (action.type === 'add') {
    state.items.push(action.item);
    return state;
  }
  return state;
}

const [state, dispatch] = useReducer(reducer, { items: [] });
<button onClick={() => dispatch({ type: 'add', item: 'x' })}>{state.items.length}</button>`,
      codeLang: 'javascript',
      options: [
        'dispatch is asynchronous and not awaited, so the render reads old data',
        'The reducer mutates and returns the old state, so React sees no change',
        'The reducer runs after the render, so the button shows the prior count',
        'The action uses item and not payload, so the reducer drops the data',
      ],
      correctIndex: 1, points: 1,
      explanation: 'push changes the existing array and the reducer returns the same object, so React compares the references, finds them equal and does not update the screen. Return a new state instead: { ...state, items: [...state.items, action.item] }. The reducer\'s result is what the next render uses, so timing is not the problem. payload is just a naming convention, and action.item is read correctly. dispatch returns no Promise to await.|||push sửa thẳng mảng cũ và reducer trả về đúng object đó, nên React so sánh tham chiếu, thấy giống nhau và không cập nhật màn hình. Hãy trả state mới: { ...state, items: [...state.items, action.item] }. Kết quả của reducer được dùng cho lần render kế, nên vấn đề không nằm ở thời điểm. payload chỉ là quy ước đặt tên, action.item vẫn được đọc đúng. dispatch không trả về Promise nào để await.',
    },
    {
      question: 'Which statement about custom Hooks is correct?',
      options: [
        'A use-named function that may call Hooks and needs to return a JSX element',
        'A use-named function that may call Hooks, with separate state per caller',
        'A use-named function that may call Hooks, with one state shared by callers',
        'A use-named function that may call Hooks, made for use in class components',
      ],
      correctIndex: 1, points: 1,
      explanation: 'A custom Hook, such as useFetch or useToggle, is a function whose name starts with use and that can call other Hooks. It reuses logic, not state: each call gets its own independent state. To share one state between components, you would lift it up or use context. Hooks cannot be used in class components. A custom Hook may return any value, such as an array or object, and does not have to return JSX.|||Custom Hook, ví dụ useFetch hay useToggle, là hàm có tên bắt đầu bằng use và có thể gọi Hook khác. Nó tái sử dụng logic chứ không chia sẻ state: mỗi lần gọi có state riêng. Muốn nhiều component dùng chung một state thì đưa state lên cha hoặc dùng context. Hook không dùng được trong class component. Custom Hook được trả về giá trị bất kỳ như mảng hay object, không bắt buộc trả JSX.',
    },
    {
      question: 'Why is useEffect(async () => { const res = await fetch(url); ... }, []) considered incorrect?',
      options: [
        'Because async runs fetch during render, while React expects a pure one',
        'Because async returns a Promise, while React expects a cleanup or nothing',
        'Because async pauses the rendering, while React expects instant output',
        'Because async reruns after each render, while React expects a single run',
      ],
      correctIndex: 1, points: 1,
      explanation: 'An async function returns a Promise, but the function given to useEffect must return either nothing or a cleanup function. Define an async function inside the effect and call it: useEffect(() => { const load = async () => {...}; load(); }, []). The fetch is inside an effect, so async does not move it into render. Effects run after rendering, so await there does not pause it. Making a function async does not change the dependency array, and an empty array is valid for loading data on mount.|||Hàm async trả về một Promise, trong khi hàm truyền cho useEffect phải trả về hàm cleanup hoặc không trả gì. Cách đúng là khai báo hàm async bên trong effect rồi gọi nó: useEffect(() => { const load = async () => {...}; load(); }, []). fetch nằm trong effect nên async không đưa nó vào lúc render. Effect chạy sau render nên await ở đó không làm render dừng lại. Thêm async không làm thay đổi mảng phụ thuộc, và mảng rỗng là hợp lệ khi tải dữ liệu lúc mount.',
    },
    {
      question: 'count starts at 0. What does the <p> show after 5 seconds?',
      code: `const [count, setCount] = useState(0);

useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000);
  return () => clearInterval(id);
}, []);

return <p>{count}</p>;`,
      codeLang: 'javascript',
      options: ['0', '1', 'undefined', '5'],
      correctIndex: 1, points: 1,
      explanation: 'The effect has `[]`, so the interval is created once and its callback keeps the `count` from the first render, which is 0. Each tick calls `setCount(0 + 1)`, so the screen stays at 1. Showing 5 would need an updater such as `setCount(c => c + 1)`. 0 ignores that the first tick does update the state. `undefined` is wrong because the closure still holds the value 0.|||Effect có `[]` nên interval được tạo một lần, và callback của nó giữ `count` của lần render đầu, tức là 0. Mỗi nhịp đều gọi `setCount(0 + 1)`, nên màn hình dừng ở 1. Muốn ra 5 thì cần dạng updater như `setCount(c => c + 1)`. Đáp án 0 bỏ qua việc nhịp đầu tiên vẫn cập nhật state. `undefined` sai vì closure vẫn giữ giá trị 0.',
    },
    {
      question: 'How can deeply nested components read the state of a useReducer AND dispatch actions without prop drilling?',
      options: [
        'Call `useReducer` in each child with the same reducer and initial state',
        'Pass `{ state, dispatch }` to a Context Provider and call `useContext`',
        'Save `{ state, dispatch }` to localStorage and read it with `getItem`',
        'Export `{ state, dispatch }` from the parent file and `import` it below',
      ],
      correctIndex: 1, points: 1,
      explanation: 'Put both values in a provider, `<StoreContext.Provider value={{ state, dispatch }}>`, then any component below can call `useContext(StoreContext)`. This works like a lightweight global store. localStorage holds strings, so it cannot keep the `dispatch` function or trigger re-renders. State and `dispatch` are created inside a component, so the file cannot export them. Calling `useReducer` in each child creates a separate state for each one, even with the same reducer.|||Đặt cả hai vào provider, `<StoreContext.Provider value={{ state, dispatch }}>`, rồi component nào bên dưới cũng gọi được `useContext(StoreContext)`. Cách này giống một store toàn cục gọn nhẹ. localStorage lưu chuỗi nên không giữ được hàm `dispatch` và cũng không làm component render lại. State và `dispatch` được tạo bên trong component nên file không export ra được. Gọi `useReducer` ở mỗi component con sẽ tạo state riêng cho từng cái, dù dùng chung reducer.',
    },
    {
      question: 'Beyond FER202: In development, with the app wrapped in <React.StrictMode>, what is logged when the component below mounts?|||Nâng cao, ngoài đề FER202: In development, with the app wrapped in <React.StrictMode>, what is logged when the component below mounts?',
      code: `function Mount() {
  useEffect(() => {
    console.log('mounted');
    return () => console.log('cleanup');
  }, []);
  return null;
}`,
      codeLang: 'javascript',
      options: [
        'cleanup, mounted, mounted',
        'mounted, cleanup, mounted',
        'mounted, mounted, cleanup',
        'mounted, cleanup, mounted, cleanup',
      ],
      correctIndex: 1, points: 1,
      explanation: 'In development, React 18 StrictMode runs the effect, runs its cleanup, then runs the effect again to check that the cleanup is correct. That logs mounted, cleanup, mounted. The cleanup comes between the two runs, so it cannot be logged after both of them or before the first one. A second cleanup does not appear at the end because the component stays mounted after the second run. In production or without StrictMode, you would see a single mounted.|||Ở môi trường dev, StrictMode của React 18 chạy effect, chạy cleanup, rồi chạy effect lần nữa để kiểm tra cleanup có đúng không. Vì vậy log là mounted, cleanup, mounted. Cleanup nằm giữa hai lần chạy, nên không thể in ra sau cả hai lần hay trước lần đầu tiên. Không có cleanup thứ hai ở cuối vì component vẫn đang được gắn sau lần chạy thứ hai. Ở bản production hoặc khi không dùng StrictMode, bạn sẽ thấy một dòng mounted duy nhất.',
    },
  ],
};

/**
 * Spread the correct letter evenly (A/B/C/D) without hand-editing 80 option lists: question i of a chapter has its
 * options ROTATED so the correct one lands on index (i + chapterOffset) % 4. Deterministic (same output every load),
 * multi-answer indexes are remapped the same way. Options never refer to each other by letter, so rotating is safe.
 */
const xoay = (q, target) => {
  const n = q.options.length;
  const shift = (q.correctIndex - (target % n) + n) % n;
  if (!shift) return q;
  const map = (i) => (i - shift + n) % n;
  return {
    ...q,
    options: q.options.map((_, j) => q.options[(j + shift) % n]),
    correctIndex: map(q.correctIndex),
    ...(q.correctIndexes ? { correctIndexes: q.correctIndexes.map(map).sort((a, b) => a - b) } : {}),
  };
};

export default Object.fromEntries(
  Object.entries(BANK).map(([k, qs], ci) => [k, qs.map((q, i) => xoay(q, i + ci))]),
);
