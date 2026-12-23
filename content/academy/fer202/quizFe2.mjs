/**
 * FER202 · English FE-style MCQ bank (Ch9–Ch12, A1–A3) + comprehensive final mock (45) — appended by FER202.mjs.
 * Soạn 21/11/2026. Văn phong bắt chước câu FE thật của trường (xem fer202/chuaQuiz.mjs): đề + đáp án TIẾNG ANH,
 * giải thích song ngữ 'EN|||VI'. Mọi câu có `code` đã CHẠY THẬT để chốt đáp án (react 18.3, react-router-dom 6,
 * @reduxjs/toolkit 2, react-redux 9, RTL 16 + vitest/jsdom, axios, typescript 5 --strict). Câu Next.js dựa theo
 * tài liệu App Router (Next 13+), không chạy.
 * Định dạng câu = định dạng quiz sẵn có (scripts/academy-seed-course.mjs đọc question/options/correctIndex/points/
 * correctIndexes/code/codeLang/explanation). Không đặt `id` ⇒ seed tự đánh q<N> theo vị trí, nên câu mới NỐI SAU câu cũ.
 */

/**
 * q(question, options, correctIndex, explanation, extra?) — extra: { code, codeLang, correctIndexes }
 * LƯU Ý khi sửa: trong mã nguồn, `correctIndex` là vị trí đáp án đúng LÚC SOẠN. q() đổi chỗ (swap) đáp án đúng sang
 * một ô xoay vòng 2→0→3→1… để đáp án không dồn vào B — trừ câu nhiều đáp án và câu mà mọi lựa chọn đều là số
 * (giữ thứ tự tăng dần). Dữ liệu xuất ra (cái seed đọc) đã là vị trí cuối cùng; kiểm bằng import module.
 */
const XOAY = [2, 0, 3, 1, 3, 2, 0, 1];
let soCau = 0;
const q = (question, options, correctIndex, explanation, extra = {}) => {
  let opts = options, ci = correctIndex;
  const toanSo = options.every((o) => /^-?[\d.]+$/.test(o.trim()));
  if (!extra.correctIndexes && !toanSo && options.length === 4) {
    const dich = XOAY[soCau % XOAY.length];
    if (dich !== ci) { opts = [...options]; [opts[ci], opts[dich]] = [opts[dich], opts[ci]]; ci = dich; }
  }
  soCau++;
  return {
    question, options: opts, correctIndex: ci, points: 1, explanation,
    ...(extra.correctIndexes ? { correctIndexes: extra.correctIndexes } : {}),
    ...(extra.code ? { code: extra.code.trim(), codeLang: extra.codeLang || 'javascript' } : {}),
  };
};

/* ══════════════════════ CHAPTER 9 — React Router ══════════════════════ */
const ch9 = [
  q('What does the component render when the browser URL is /products/42?',
    ['Product 42 (number)', 'Product 42 (string)', 'Product :id (string)', 'Product (undefined)'],
    1,
    'The path /products/:id matches /products/42, and useParams() returns URL parameters as strings, so id is "42". Convert it with Number(id) before comparing with numeric ids. The type is not number because React Router does not convert digits for you. The text :id is only a placeholder that gets replaced by the real value. id is not undefined, because the name in the destructuring matches the name in the route path.|||Path /products/:id khớp với /products/42, và useParams() trả tham số URL dạng chuỗi, nên id là "42". Muốn so với id kiểu số thì đổi bằng Number(id) trước. Kiểu không phải number vì React Router không tự đổi chữ số thành số. Chữ :id chỉ là chỗ giữ chỗ và được thay bằng giá trị thật. id cũng không undefined, vì tên khi destructuring trùng với tên khai báo trong path.',
    { code: `
import { Routes, Route, useParams } from "react-router-dom";

function ProductDetail() {
  const { id } = useParams();
  return <p>Product {id} ({typeof id})</p>;
}

<Routes>
  <Route path="/products/:id" element={<ProductDetail />} />
</Routes>` }),
  q('After a successful login you want to go to /dashboard so that the Back button does NOT return to the login page. Which code is correct in React Router v6?',
    ['const navigate = useNavigate(); navigate("/dashboard", { replace: true });', 'const navigate = useNavigate(); navigate("/dashboard", { push: true });', 'const history = useHistory(); history.replace("/dashboard");', 'return <Link to="/dashboard" replace={true}>Go to dashboard</Link>;'],
    0,
    'useNavigate() returns a navigate function, and { replace: true } replaces the current history entry (the login page) with /dashboard, so Back skips login. Passing { push: true } does not replace anything: the default adds a new entry and Back returns to login. useHistory belongs to React Router v5 and is not available in v6. A Link with replace only navigates when the user clicks it, not automatically after login.|||useNavigate() trả về hàm navigate, còn { replace: true } thay mục lịch sử hiện tại (trang login) bằng /dashboard, nên bấm Back không quay lại login. Truyền { push: true } không thay gì cả: mặc định là thêm mục mới và Back sẽ về login. useHistory thuộc React Router v5, không còn ở v6. Link có replace thì vẫn phải chờ người dùng bấm, không tự chuyển trang sau khi đăng nhập.'),
  q('The URL is /dashboard/settings. What is displayed?',
    ['"Dashboard" followed by "Overview"', '"Settings" with no "Dashboard" heading', '"Dashboard" followed by "Settings"', '"Overview" followed by "Settings"'],
    2,
    'For /dashboard/settings, the parent route renders its Dashboard layout and the matching child, settings, appears where <Outlet /> is placed. So the heading comes first, then Settings. Overview belongs to the index route, which is used when the URL is exactly /dashboard, so it does not show here, either with the heading or with Settings. Settings cannot appear without the heading, because a nested child renders inside its parent.|||Với /dashboard/settings, route cha render layout Dashboard, còn route con khớp là settings hiện đúng chỗ đặt <Outlet />. Vì vậy tiêu đề đứng trước, rồi tới Settings. Overview thuộc route index, chỉ dùng khi URL đúng bằng /dashboard, nên ở đây nó không hiện cùng tiêu đề hay cùng Settings. Settings cũng không thể hiện mà thiếu tiêu đề, vì route con được render bên trong route cha.',
    { code: `
function Dashboard() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Outlet />
    </div>
  );
}

<Routes>
  <Route path="/dashboard" element={<Dashboard />}>
    <Route index element={<p>Overview</p>} />
    <Route path="settings" element={<p>Settings</p>} />
  </Route>
</Routes>` }),
  q('In React Router v6, what is the role of the <Outlet /> component?',
    ['It renders the parent layout around whichever child route matches', 'It renders the matching child route at that spot in the parent layout', 'It declares the path of each child route inside the parent layout', 'It redirects to the default child route when the URL matches none'],
    1,
    '<Outlet /> is a placeholder in the parent route\'s element, and the matching child route is rendered there. If the parent forgets it, the child still matches but nothing from it appears on screen. Outlet does not render the parent layout; the parent Route\'s element does that. Child paths are declared with nested <Route> elements. Outlet also performs no redirect, and a default child is set up with an index route.|||<Outlet /> là chỗ giữ chỗ trong element của route cha, và route con khớp được render tại đó. Nếu route cha quên đặt nó, route con vẫn khớp nhưng không hiện gì lên màn hình. Outlet không render layout cha, việc đó do element của Route cha đảm nhận. Path của route con được khai báo bằng các <Route> lồng nhau. Outlet cũng không chuyển hướng, còn route con mặc định được tạo bằng index route.'),
  q('Beyond FER202: The URL is /courses?sort=price&page=2. What does the console.log print?|||Nâng cao, ngoài đề FER202: The URL is /courses?sort=price&page=2. What does the console.log print?',
    ['2 number null', '2 string null', '2 string undefined', '[\'2\'] object null'],
    1,
    'searchParams.get("page") returns the query value as a string, so it prints 2 and typeof gives string. There is no q key in ?sort=price&page=2, and get() returns null for a missing key. The type is not number because query values are not converted automatically, so use Number(page) if you need one. An array is what getAll("page") gives, not get(). The missing key is not undefined, which is what reading a missing object property gives.|||searchParams.get("page") trả giá trị trên query string dưới dạng chuỗi, nên in ra 2 và typeof là string. Trong ?sort=price&page=2 không có khoá q, và get() trả null khi thiếu khoá. Kiểu không phải number vì giá trị query không tự đổi kiểu, cần số thì dùng Number(page). Mảng là kết quả của getAll("page"), không phải get(). Khoá thiếu cũng không cho undefined, đó là kết quả khi đọc thuộc tính không tồn tại của object.',
    { code: `
import { useSearchParams } from "react-router-dom";

function Courses() {
  const [searchParams] = useSearchParams();
  const page = searchParams.get("page");
  const q = searchParams.get("q");
  console.log(page, typeof page, q);
  return null;
}` }),
  q('Which route definition shows a "Not Found" page for every URL that matches no other route?',
    ['<Route path="*" element={<NotFound />} />', '<Route path="/404" element={<NotFound />} />', '<Route exact path="/" element={<NotFound />} />', '<Route path="?" element={<NotFound />} />'],
    0,
    'path="*" is the catch-all route in v6. It has the lowest rank, so it wins when no other route matches the URL. path="/" matches the root URL, not unknown ones, and v6 no longer has the exact prop. path="/404" matches the /404 address, so a mistyped URL such as /abc is not caught. path="?" does not work because the question mark is not a wildcard.|||path="*" là route bắt mọi URL còn lại ở v6. Nó có hạng thấp nhất nên sẽ thắng khi không route nào khác khớp URL. path="/" khớp URL gốc chứ không khớp các URL lạ, và v6 cũng không còn prop exact. path="/404" khớp địa chỉ /404, nên một URL gõ sai như /abc không được bắt. path="?" không dùng được vì dấu hỏi không phải ký tự đại diện.'),
  q('Why do you no longer need the exact prop on <Route> in React Router v6?',
    ['Because <Routes> tries them in order and stops at the first match', 'Because <Routes> matches the full path and picks the best match', 'Because exact was renamed to end, which <Route> turns on by default', 'Because <Routes> renders each route whose path starts the URL'],
    1,
    'In v6, <Routes> replaces <Switch>. It compares the whole path, ranks the candidates and renders the most specific one, so "/" does not match "/about" and exact is not needed. Trying routes in order and stopping at the first match is how <Switch> worked in v5. exact was removed, not renamed to an end prop on <Route>. Rendering each route whose path is a prefix of the URL is what v5 did with bare <Route> elements outside <Switch>.|||Ở v6, <Routes> thay cho <Switch>. Nó so khớp toàn bộ path, xếp hạng các route và render route cụ thể nhất, nên "/" không khớp "/about" và không cần exact nữa. Thử lần lượt theo thứ tự rồi dừng ở route khớp đầu tiên là cách <Switch> của v5 làm. Prop exact đã bị bỏ, không phải đổi tên thành prop end trên <Route>. Render mọi route có path là phần đầu của URL là cách v5 chạy khi các <Route> không nằm trong <Switch>.'),
  q('The current URL is /about. What is the className of the "About" link?',
    ['selected', 'active', 'isActive', 'current'],
    1,
    'NavLink adds the class "active" by default when its to matches the current URL, which is handy for highlighting the current menu item. Here the URL is /about, so the About link gets it and Contact does not. "selected" is not a class NavLink creates. isActive is a boolean passed to a className or style function, not a class name. "current" mixes it up with the aria-current="page" attribute that NavLink also sets on the active link.|||NavLink mặc định gắn class "active" khi to khớp URL hiện tại, tiện để tô sáng mục menu đang mở. Ở đây URL là /about nên link About nhận class này, còn Contact thì không. "selected" không phải class do NavLink tạo ra. isActive là giá trị boolean được truyền vào hàm className hoặc style, không phải tên class. "current" là nhầm với thuộc tính aria-current="page" mà NavLink cũng gắn cho link đang active.',
    { code: `
<MemoryRouter initialEntries={["/about"]}>
  <NavLink to="/about">About</NavLink>
  <NavLink to="/contact">Contact</NavLink>
</MemoryRouter>` }),
  q('How do you define a route for /users/7/posts/3 and read both values in the component?',
    ['path="/users/{userId}/posts/{postId}" and const ids = useLocation().state;', 'path="/users/*/posts/*" and const [first, second] = useParams();', 'path="/users/:userId/posts/:postId" and const { userId, postId } = useParams();', 'path="/users/posts" and const [userId, postId] = useSearchParams();'],
    2,
    'Each dynamic segment starts with a colon, and useParams() returns one object keyed by the segment names, so you can destructure userId and postId. Curly braces are not parameter syntax, and location.state holds data passed during navigation, not path values. An asterisk is a wildcard that does not create named parameters, and useParams() does not return an array. The path /users/posts does not match this URL, and useSearchParams() reads the query string after the question mark.|||Mỗi đoạn động bắt đầu bằng dấu hai chấm, và useParams() trả về một object có khoá là tên các đoạn đó, nên ta destructure được userId và postId. Dấu ngoặc nhọn không phải cú pháp tham số, còn location.state chứa dữ liệu gửi kèm khi điều hướng, không phải giá trị trên path. Dấu sao là ký tự đại diện, không tạo tham số có tên, và useParams() không trả về mảng. Path /users/posts không khớp URL này, còn useSearchParams() đọc query string sau dấu hỏi.'),
  q('Which component must wrap the application so that <Routes>, <Link> and useNavigate work in a normal browser app?',
    ['<BrowserRouter>', '<Switch>', '<Provider>', '<Suspense>'],
    0,
    'BrowserRouter provides the router context and keeps the UI in sync with the browser URL using the History API. Without a router around them, Routes, Link and useNavigate throw an error. Switch is the v5 component for choosing a route, replaced by Routes in v6, and it does not create a router. Provider passes down a context value or a store such as Redux, but does not track the URL. Suspense shows a fallback while content is loading and does no routing.|||BrowserRouter cung cấp router context và giữ UI khớp với URL trình duyệt bằng History API. Nếu không có router bọc ngoài, Routes, Link và useNavigate sẽ báo lỗi. Switch là component của v5 để chọn route, đã được thay bằng Routes ở v6, và nó không tạo ra router. Provider truyền xuống giá trị context hoặc store như Redux, nhưng không theo dõi URL. Suspense hiện nội dung dự phòng trong lúc chờ tải và không làm routing.'),
];

/* ══════════════════════ CHAPTER 10 — lazy & Suspense ══════════════════════ */
const ch10 = [
  q('Chart.jsx only contains "export function Chart() { ... }". What happens when <Chart /> is rendered?',
    ['It renders, because lazy() picks up the export named Chart', 'React throws an error, because there is no default export', 'The fallback stays, because the import() cannot resolve', 'The build fails, because Vite checks the default export'],
    1,
    'React.lazy waits for the promise and reads module.default. Chart.jsx has just a named export, so there is no component there and rendering fails with an error. lazy() does not match exports by the const name. The build does not fail on this, because the problem shows up when the code runs. The import() itself resolves successfully with the module object, so the app does not sit on the fallback.|||React.lazy đợi promise rồi đọc module.default. Chart.jsx chỉ có named export nên ở đó không có component, và việc render báo lỗi. lazy() không dò export theo tên hằng số. Build không hỏng vì chuyện này, lỗi lộ ra khi code chạy. Bản thân import() vẫn resolve thành công với object module, nên app không bị kẹt ở fallback.',
    { code: `
import { lazy, Suspense } from "react";
const Chart = lazy(() => import("./Chart.jsx"));

<Suspense fallback={<p>Loading...</p>}>
  <Chart />
</Suspense>` }),
  q('How do you lazy-load a component that is exported with a NAMED export (export function Chart)?',
    ['lazy(() => import("./Chart").then(m => ({ component: m.Chart })))', 'lazy(async () => { const m = await import("./Chart"); return m.Chart; })', 'lazy(() => import("./Chart").then(m => ({ default: m.Chart })))', 'lazy(() => ({ default: import("./Chart").then(mod => mod.Chart) }))'],
    2,
    'lazy() needs a promise that resolves to an object shaped like { default: Component }, so then() can map the named export Chart to default. No change to Chart.jsx is needed. A key called component is ignored because React reads default. Returning m.Chart directly makes React look for m.Chart.default, which does not exist. Wrapping a promise inside a default key returns a plain object, while lazy() expects the function itself to return a promise.|||lazy() cần một promise trả về object dạng { default: Component }, nên ta dùng then() để đổi named export Chart thành default. Không cần sửa file Chart.jsx. Khoá tên component bị bỏ qua vì React đọc default. Trả thẳng m.Chart khiến React đi tìm m.Chart.default, vốn không có. Đặt promise vào trong khoá default thì hàm trả về một object thường, trong khi lazy() cần chính hàm đó trả về promise.'),
  q('While Slow is still loading, what is displayed?',
    ['Only "Outer"', '"Page" and "Inner"', '"Inner" without "Page"', '"Page", "Inner" and "Outer"'],
    1,
    'A suspending component is handled by the nearest Suspense boundary above it, here the one with "Inner". The h1 sits outside that boundary, so "Page" stays visible. "Outer" does not appear, because the inner boundary already handles the wait. For the same reason the outer fallback does not replace everything. "Page" is not hidden, since a fallback replaces just the content inside its own boundary.|||Component đang chờ được xử lý bởi Suspense gần nhất phía trên nó, ở đây là ranh giới có "Inner". Thẻ h1 nằm ngoài ranh giới đó nên "Page" vẫn hiện. "Outer" không xuất hiện vì ranh giới bên trong đã lo việc chờ. Cũng vì vậy fallback ngoài không thay thế toàn bộ nội dung. "Page" không bị ẩn, vì fallback chỉ thay phần nằm trong ranh giới của nó.',
    { code: `
const Slow = lazy(() => import("./Slow.jsx"));

<Suspense fallback={<p>Outer</p>}>
  <h1>Page</h1>
  <Suspense fallback={<p>Inner</p>}>
    <Slow />
  </Suspense>
</Suspense>` }),
  q('A lazy chunk fails to download because the network is down. What can catch this error and show a friendly message?',
    ['The fallback of a Suspense wrapped around the lazy component', 'An Error Boundary component placed above the lazy component', 'A try/catch block written around the lazy() declaration line', 'A useEffect in the parent that checks for a child\'s error'],
    1,
    'A rejected import() surfaces as an error during rendering, and an Error Boundary above the component can catch it with getDerivedStateFromError or componentDidCatch and show a friendly message. The Suspense fallback covers the loading state, not failures. A try/catch around lazy() misses it, because that line just creates the lazy component and the download happens later. A useEffect in the parent does not catch errors thrown while a child renders.|||import() thất bại sẽ thành lỗi trong lúc render, và Error Boundary đặt phía trên có thể bắt bằng getDerivedStateFromError hoặc componentDidCatch rồi hiện thông báo thân thiện. fallback của Suspense lo trạng thái đang tải, không lo lỗi. try/catch quanh lazy() bắt hụt, vì dòng đó mới tạo component lazy còn việc tải diễn ra sau. useEffect ở component cha không bắt được lỗi phát sinh khi component con render.'),
  q('Where should React.lazy() normally be called?',
    ['In a useEffect hook, so it runs after the first mount', 'At the top of the component body, before the JSX return', 'At the top level of a module, outside any component', 'Inside an event handler, right before showing it'],
    2,
    'Declaring lazy() once at module level gives React the same component type on each render. Code is still downloaded only when the component is first rendered. Inside the component body, even at the top, each render creates a new type, so React remounts it and its state is lost. A useEffect runs after rendering and would force you to store the component in state by hand. An event handler creates it again on each call, while lazy() already defers loading without that.|||Khai báo lazy() một lần ở cấp module giúp React thấy cùng một kiểu component qua các lần render. Code vẫn chỉ được tải khi component render lần đầu. Đặt trong thân component, kể cả ở đầu thân hàm, thì mỗi lần render tạo ra kiểu mới, React gắn lại từ đầu và mất state. useEffect chạy sau khi render và buộc bạn tự lưu component vào state. Đặt trong event handler thì mỗi lần gọi lại tạo mới, trong khi lazy() vốn đã hoãn việc tải.'),
  q('In a single-page application, where is code splitting usually most effective?',
    ['At the route level, with each page loaded lazily', 'At the button level, with each button loaded lazily', 'At the hook level, with each hook loaded lazily', 'At the CSS level, with each rule loaded lazily'],
    0,
    'Users need the code for the page they are visiting, so lazy routes keep other pages out of the first download. This usually saves a lot for few extra requests. Splitting each button saves very little and adds requests and loading flashes. Hooks are not components that React.lazy can load. Loading CSS rule by rule does not reduce the JavaScript bundle, which is what lazy() splits.|||Người dùng cần code của trang đang xem, nên lazy theo route giúp các trang khác không nằm trong lần tải đầu. Cách này thường tiết kiệm nhiều mà thêm ít request. Tách từng button tiết kiệm rất ít, lại thêm request và chớp loading. Hook không phải component để React.lazy tải. Tải lẻ từng luật CSS không làm nhỏ bundle JavaScript, thứ mà lazy() chia tách.'),
  q('What does a bundler such as Vite or webpack do when it sees import("./Page.jsx") with parentheses?',
    ['It keeps Page.jsx in the main bundle and runs it later', 'It puts Page.jsx in a separate chunk loaded on demand', 'It puts Page.jsx in a separate chunk fetched at startup', 'It drops Page.jsx from the build by tree-shaking it out'],
    1,
    'A dynamic import() returns a promise and marks a split point. The bundler emits a separate chunk, which the browser downloads when that import() runs. Keeping the module in the main bundle would not reduce the first download. Creating a chunk does not mean fetching it at startup. Tree-shaking removes unused exports, not a module the app imports and uses.|||import() động trả về một promise và đánh dấu điểm tách. Bộ đóng gói sinh một chunk riêng, trình duyệt tải chunk đó khi lệnh import() chạy. Nếu giữ module trong bundle chính thì lần tải đầu không nhỏ đi. Tách ra chunk riêng không có nghĩa là tải ngay lúc khởi động. Tree-shaking loại các export không dùng, không loại một module mà app có import và sử dụng.'),
  q('Which value can be passed to the fallback prop of Suspense?',
    ['A render function, such as one that returns a spinner', 'A component type, such as Spinner passed without JSX tags', 'Any React node, such as an element, a string or null', 'A Promise, such as the one returned by a dynamic import'],
    2,
    'fallback takes anything React can render: an element like <Spinner />, plain text or null. Passing Spinner without JSX tags hands over the component itself, not an element, so nothing is rendered from it. Suspense does not call a render function for you. The promise from import() belongs inside lazy(), and it resolves to a module object rather than UI.|||fallback nhận mọi thứ React render được: phần tử như <Spinner />, chữ thường hoặc null. Truyền Spinner không kèm thẻ JSX là đưa chính component chứ không phải phần tử, nên không có gì được render từ nó. Suspense không tự gọi hàm render giúp bạn. Promise từ import() là thứ dùng bên trong lazy(), và kết quả của nó là object module chứ không phải giao diện.'),
  q('The user opens /about for the first time. What do they see?',
    ['The Home page first, then the About page once its chunk arrives', '"Loading page..." first, then the About page once its chunk arrives', 'The About page at once, since its chunk came with the first load', '"Loading page..." that stays on screen until a manual reload'],
    1,
    'On the first visit the About chunk is not loaded yet, so the surrounding Suspense shows its fallback and then swaps in About when the code arrives. Later visits reuse the loaded module. Home does not stand in, because its route does not match /about. No manual reload is needed, since React retries rendering by itself. lazy() keeps About in its own chunk, so it does not come with the first load.|||Lần đầu vào, chunk About chưa được tải nên Suspense bao ngoài hiện fallback, rồi thay bằng About khi code về tới. Các lần sau dùng lại module đã tải. Trang Home không hiện thay, vì route của nó không khớp /about. Không cần tải lại trang bằng tay, vì React tự render lại. lazy() đặt About vào chunk riêng nên nó không đi kèm lần tải đầu.',
    { code: `
const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));

<BrowserRouter>
  <Suspense fallback={<p>Loading page...</p>}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
    </Routes>
  </Suspense>
</BrowserRouter>` }),
  q('What is the main drawback of splitting an app into too many tiny lazy components?',
    ['A bigger main bundle, since each chunk is also copied back into it', 'Slower screens, as extra requests and loading flickers pile up', 'Lost state, as each chunk is fetched again on every re-render', 'Broken props, as lazy components ignore what a parent passes'],
    1,
    'Each separately split component can need its own request and may show a loading state, so over-splitting trades one larger download for many small waits. Grouping code by page is usually better. Chunks are not copied back into the main bundle. A loaded lazy component is reused on re-render, so it is not fetched again and does not lose state for that reason. Lazy components receive props like normal ones.|||Mỗi component tách riêng có thể cần một request riêng và hiện trạng thái tải, nên tách quá vụn là đổi một lần tải lớn lấy nhiều lần chờ nhỏ. Thường nên gộp code theo trang. Các chunk không bị chép ngược vào bundle chính. Lazy component đã tải được dùng lại khi re-render, nên không bị tải lại và không mất state vì lý do đó. Lazy component vẫn nhận props như component thường.'),
];

/* ══════════════════════ CHAPTER 11 — Client-server ══════════════════════ */
const ch11 = [
  q('The server answers GET /products/999 with status 404 and the body {}. What is printed?',
    ['Error', 'Data: {}', 'Data: null', 'Data: undefined'],
    1,
    'fetch does not reject on a 404. The promise fulfills with a Response, the first .then runs r.json(), which parses the body {}, and the next .then prints Data: {}. Error would need a rejection, such as a network failure or an invalid JSON body. Data: undefined is wrong because r.json() returns a promise that the chain waits for, giving the parsed object. Data: null is wrong because a 404 does not replace the body with null.|||fetch không reject khi gặp 404. Promise fulfill với một Response, .then đầu tiên chạy r.json() để parse body {}, rồi .then tiếp theo in Data: {}. Muốn in Error thì phải có reject, ví dụ lỗi mạng hoặc body không phải JSON hợp lệ. Data: undefined sai vì r.json() trả về promise, chuỗi then sẽ chờ nó và nhận object đã parse. Data: null sai vì mã 404 không biến body thành null.',
    { code: `
fetch("http://localhost:9999/products/999")
  .then((r) => r.json())
  .then((d) => console.log("Data:", JSON.stringify(d)))
  .catch(() => console.log("Error"));` }),
  q('How do you make fetch treat a 404 or 500 response as an error?',
    ['Pass { rejectOnError: true } to fetch(url)', 'Throw an Error if response.ok is false', 'Wrap await fetch() in a try...catch block', 'Call response.json() and let it throw one'],
    1,
    'response.ok is true for 2xx statuses. When it is false, throwing an Error sends the flow to .catch or the catch block; response.status tells you which code came back. fetch has no rejectOnError option. A try...catch alone does not help, because a 404 or 500 does not make fetch throw. response.json() fails on invalid JSON, so an error response with a valid JSON body is parsed without any error.|||response.ok là true với các mã 2xx. Khi nó false, bạn ném Error để luồng rơi vào .catch hoặc khối catch; response.status cho biết mã cụ thể. fetch không có tuỳ chọn rejectOnError. Chỉ bọc try...catch thì không đủ, vì 404 hay 500 không làm fetch ném lỗi. response.json() lỗi khi JSON không hợp lệ, nên response lỗi có body JSON hợp lệ vẫn được parse bình thường.'),
  q('The server returns 404 for this URL. What is printed?',
    ['then undefined', 'catch 404', 'then 404', 'catch undefined'],
    1,
    'axios rejects for any status outside 2xx; the error object carries the server answer in error.response (status, data).|||axios reject với mọi mã ngoài 2xx; object lỗi mang câu trả lời của server ở error.response (status, data).',
    { code: `
try {
  const res = await axios.get("http://localhost:9999/products/999");
  console.log("then", res.status);
} catch (err) {
  console.log("catch", err.response.status);
}` }),
  q('Two of the three requests succeed and one fails. What is printed?',
    ['then [1]', 'catch x', 'catch [x]', 'then x'],
    1,
    'Promise.all rejects as soon as one of its promises rejects, so .then is skipped and .catch receives that error, whose message is x. It does not pass the results gathered before the failure to .then. It also does not collect errors into an array: .catch gets the first error itself, so no brackets appear. The error message is not handed to .then either, because a rejection goes to .catch. Use Promise.allSettled when you need every result even if some fail.|||Promise.all reject ngay khi một promise trong danh sách reject, nên .then bị bỏ qua và .catch nhận lỗi đó, có message là x. Nó không chuyển các kết quả đứng trước chỗ lỗi vào .then. Nó cũng không gom lỗi thành mảng: .catch nhận chính lỗi đầu tiên nên không có dấu ngoặc vuông. Message lỗi cũng không được đưa vào .then, vì promise bị reject thì đi tới .catch. Cần đủ mọi kết quả kể cả khi có cái lỗi thì dùng Promise.allSettled.',
    { code: `
Promise.all([
  Promise.resolve(1),
  Promise.reject(new Error("x")),
  Promise.resolve(3),
])
  .then((values) => console.log("then", values))
  .catch((e) => console.log("catch", e.message));` }),
  q('What is the output?',
    ['1 2 3', '1 3 2', '3 1 2', '2 1 3'],
    1,
    'load() runs synchronously until the first await, so "1" prints; await pauses load and the caller continues ("3"); then load resumes and prints "2".|||load() chạy đồng bộ tới await đầu tiên nên in "1"; await tạm dừng load, nơi gọi chạy tiếp ("3"); rồi load chạy lại và in "2".',
    { code: `
async function load() {
  console.log("1");
  const v = await Promise.resolve("2");
  console.log(v);
}
load();
console.log("3");` }),
  q('Which HTTP status code does a REST API (json-server included) return when a POST successfully creates a new resource?',
    ['200 OK', '201 Created', '204 No Content', '202 Created'],
    1,
    '201 Created means the request succeeded and a new resource was made; the body usually contains the new record with its id. 200 OK is a general success code, typical for a GET or an update, and is not what json-server sends for a successful POST. 204 No Content means success with an empty body. 202 Created mixes up the number and the name: 202 is Accepted, meaning the request was received but processing may not be finished.|||201 Created nghĩa là request thành công và một resource mới đã được tạo; body thường chứa bản ghi mới kèm id. 200 OK là mã thành công chung, hay gặp khi GET hoặc cập nhật, và không phải mã json-server trả khi POST tạo thành công. 204 No Content là thành công nhưng body rỗng. 202 Created ghép nhầm số với tên: 202 là Accepted, nghĩa là server đã nhận request nhưng có thể chưa xử lý xong.'),
  q('You only want to change the status field of order 5 without sending its other fields. Which request should you send?',
    ['PUT /orders/5 with { "status": "Shipped" }', 'POST /orders with { "id": 5, "status": "Shipped" }', 'GET /orders/5?status=Shipped', 'PATCH /orders/5 with { "status": "Shipped" }'],
    3,
    'PATCH sent to /orders/5 changes just the fields in the body, so status is updated and the other fields stay as they are. PUT replaces the whole record, so the fields you leave out would be lost. POST /orders is meant to create a new order, not to edit order 5, even if the body contains an id. GET only reads data, so adding ?status=Shipped to the URL does not change the stored status.|||PATCH gửi tới /orders/5 chỉ đổi những trường có trong body, nên status được cập nhật còn các trường khác giữ nguyên. PUT thay cả bản ghi nên những trường bạn không gửi sẽ mất. POST /orders dùng để tạo đơn hàng mới chứ không sửa đơn 5, dù body có kèm id. GET chỉ đọc dữ liệu, nên thêm ?status=Shipped vào URL không làm đổi status đang lưu.'),
  q('What is the command below used for?',
    ['Serve db.json as a read-only file on port 9999 and reload when it changes', 'Start a fake REST API from db.json on port 9999 and reload when it changes', 'Copy db.json into a real database on port 9999 and sync it when it changes', 'Check db.json for syntax errors through port 9999 each time it changes'],
    1,
    'json-server turns each top-level key of db.json into REST routes, --watch reloads the data when the file changes, and --port 9999 picks the port. It is not a read-only file server, because POST, PUT, PATCH and DELETE can change the data. It does not copy anything into a real database, since db.json itself is the data store. It is not a syntax checker, although a broken JSON file will cause an error. json-server 1.x watches the file by default and returns ids as strings; use json-server@0.17 to match the course exercise.|||json-server biến mỗi khoá cấp gốc của db.json thành các route REST, --watch nạp lại dữ liệu khi file đổi, còn --port 9999 chọn cổng. Nó không phải server file chỉ đọc, vì POST, PUT, PATCH và DELETE thay đổi được dữ liệu. Nó không chép gì sang database thật, chính db.json là nơi lưu dữ liệu. Nó cũng không phải công cụ kiểm cú pháp, dù file JSON hỏng sẽ gây lỗi. json-server 1.x tự theo dõi tệp và trả id dạng chuỗi; dùng json-server@0.17 nếu muốn giống bài thực hành của môn.',
    { code: 'npx json-server --watch db.json --port 9999', codeLang: 'bash' }),
  q('db.json has a "products" array. Which request returns only the products whose categoryId is 2?',
    ['GET /products/2', 'GET /products?categoryId=2', 'POST /products/filter with { "categoryId": 2 }', 'GET /products#categoryId=2'],
    1,
    'json-server filters a collection through the query string, written as ?field=value, so ?categoryId=2 returns the products in category 2. /products/2 fetches the single product whose id is 2. The part after # is not sent to the server, so it receives a plain /products request and filters nothing. json-server has no built-in /filter route for searching with POST, and in REST, POST is used to create data.|||json-server lọc một collection qua query string, viết dạng ?trường=giá-trị, nên ?categoryId=2 trả về các sản phẩm thuộc danh mục 2. /products/2 lấy một sản phẩm có id bằng 2. Phần sau dấu # không được gửi lên server, nên server chỉ nhận yêu cầu /products và không lọc gì. json-server không có sẵn route /filter để tìm bằng POST, và trong REST thì POST dùng để tạo dữ liệu.'),
  q('Which of the following is a valid JSON text?',
    ["{ name: \"Ann\", age: 20 }", '{ "name": "Ann", "age": 20 }', '{ "name": "Ann", "age": 20, }', "{ \"name\": 'Ann', \"age\": '20' }"],
    1,
    'Valid JSON needs every key and every string in double quotes, with commas only between items. A number such as 20 is written without quotes. Unquoted keys like name and age are allowed in a JavaScript object literal but not in JSON. A comma after the last pair is a trailing comma, which JSON rejects. Single quotes are not valid string delimiters in JSON, even when the keys use double quotes.|||JSON hợp lệ yêu cầu mọi khoá và mọi chuỗi nằm trong nháy kép, dấu phẩy chỉ đặt giữa các phần tử. Số như 20 được viết không cần nháy. Khoá không nháy như name và age dùng được trong object literal của JavaScript nhưng không dùng được trong JSON. Dấu phẩy sau cặp cuối cùng là dấu phẩy thừa và JSON không chấp nhận. Nháy đơn không được dùng để bao chuỗi trong JSON, kể cả khi khoá đã dùng nháy kép.'),
];

/* ══════════════════════ CHAPTER 12 — Flux & Redux ══════════════════════ */
const ch12 = [
  q('What is store.getState().count after the three dispatches?',
    ['0', '1', '2', 'undefined'],
    2,
    'An action the reducer does not handle falls into default and returns the current state unchanged, so the two increments give 2. Getting 1 assumes "reset" clears the count before the last increment, but no case handles it. Getting 0 assumes an unknown action restores the initial state, yet the default parameter applies when state is undefined. The result is not undefined because default returns state.|||Action mà reducer không xử lý sẽ rơi vào default và trả nguyên state hiện tại, nên hai lần increment cho ra 2. Kết quả 1 là do tưởng "reset" xoá count trước lần increment cuối, nhưng không case nào xử lý nó. Kết quả 0 là do tưởng action lạ đưa về state ban đầu, trong khi giá trị mặc định dùng khi state là undefined. Không ra undefined vì default có return state.',
    { code: `
function counter(state = { count: 0 }, action) {
  switch (action.type) {
    case "increment":
      return { ...state, count: state.count + 1 };
    default:
      return state;
  }
}
const store = createStore(counter);
store.dispatch({ type: "increment" });
store.dispatch({ type: "reset" });
store.dispatch({ type: "increment" });` }),
  q('The store is created with plain Redux createStore(counter). The button is clicked twice. What does the UI show?',
    ['2, since the button reads the new state.count', '0, even though state.count in the store is 2', 'An empty button, since state.count is undefined', '1, since useSelector lags one click behind'],
    1,
    'The reducer mutates the old object and returns the SAME reference. useSelector compares references, sees no change and does not re-render, so the button still shows 0. The fix is to return a new object such as { ...state, count: state.count + 1 }. Showing 2 would need a re-render. Nothing sets count to undefined, so the button is not empty. useSelector does not lag one click behind.|||Reducer sửa object cũ rồi trả về CÙNG tham chiếu. useSelector so tham chiếu, thấy không đổi nên không render lại, nút vẫn hiện 0. Cách đúng là trả object mới, ví dụ { ...state, count: state.count + 1 }. Muốn hiện 2 thì phải có render lại. Không có gì biến count thành undefined nên nút không bị trống. useSelector cũng không chạy trễ một lần click.',
    { code: `
function counter(state = { count: 0 }, action) {
  if (action.type === "inc") {
    state.count++;
    return state;
  }
  return state;
}
function Counter() {
  const state = useSelector((s) => s);
  const dispatch = useDispatch();
  return <button onClick={() => dispatch({ type: "inc" })}>{state.count}</button>;
}` }),
  q('What does store.getState() return?',
    ['[ { "cart": [] }, { "user": null } ]', '{ "cart": [], "user": null }', '{ "reducer": { "cart": [], "user": null } }', '{ "cart": { "state": [] }, "user": { "state": null } }'],
    1,
    'combineReducers builds one state object whose keys are the keys you passed, and each slice starts from its reducer\'s default value, set when the store is created. The state is an object, not an array of slices. A "reducer" wrapper is confused with the configureStore option name and is not part of state. Each key holds the reducer\'s return value directly, with no extra "state" level.|||combineReducers tạo một object state có khoá đúng như khoá bạn truyền, mỗi phần nhận giá trị mặc định của reducer tương ứng ngay khi tạo store. State là một object, không phải mảng các slice. Lớp bọc "reducer" là nhầm với tên tuỳ chọn của configureStore, nó không nằm trong state. Mỗi khoá chứa thẳng giá trị reducer trả về, không có thêm tầng "state".',
    { code: `
const cart = (state = [], action) => state;
const user = (state = null, action) => state;
const store = createStore(combineReducers({ cart, user }));
console.log(JSON.stringify(store.getState()));` }),
  q('What does todosSlice.actions.added("Learn") return?',
    ['{ type: "todosSlice/added", payload: "Learn" }', '{ type: "added", payload: "Learn" }', '{ type: "todos/added", payload: "Learn" }', '{ type: "todos/added", text: "Learn" }'],
    2,
    'createSlice generates an action creator for each reducer. Calling it returns a plain action object whose type is the slice name, a slash, then the reducer name, and whose argument becomes payload. A bare "added" misses the slice name prefix. The prefix comes from the name field "todos", not from the variable todosSlice. The argument is stored under payload, not under a key such as text.|||createSlice sinh sẵn action creator cho mỗi reducer. Gọi nó sẽ nhận về một object action, có type gồm tên slice, dấu gạch chéo rồi tên reducer, còn đối số trở thành payload. Type chỉ có "added" là thiếu tiền tố tên slice. Tiền tố lấy từ trường name là "todos", không lấy từ tên biến todosSlice. Đối số được đặt vào payload, không phải khoá như text.',
    { code: `
const todosSlice = createSlice({
  name: "todos",
  initialState: [],
  reducers: {
    added: (state, action) => { state.push(action.payload); },
  },
});` }),
  q('Beyond FER202: Which action types reach the reducers when the request succeeds?|||Nâng cao, ngoài đề FER202: Which action types reach the reducers when the request succeeds?',
    ['fetchProducts/pending, then fetchProducts/fulfilled', 'products/fetch/pending, then products/fetch/fulfilled', 'products/fetch/start, then products/fetch/success', 'products/fetch/pending, then products/fetch/rejected'],
    1,
    'createAsyncThunk dispatches pending before the async function runs, then fulfilled with the returned value as payload. The prefix is the string passed as the first argument, "products/fetch", not the variable name fetchProducts. The rejected action follows pending when the function throws, for example on a failed request. The suffixes start and success are names used in hand-written thunks, not the ones RTK generates.|||createAsyncThunk dispatch pending trước khi hàm async chạy, rồi fulfilled với payload là giá trị trả về. Tiền tố là chuỗi truyền ở đối số đầu tiên, "products/fetch", không phải tên biến fetchProducts. Action rejected đi sau pending khi hàm ném lỗi, ví dụ request thất bại. Hậu tố start và success là tên hay đặt trong thunk tự viết, không phải tên RTK sinh ra.',
    { code: `
const fetchProducts = createAsyncThunk("products/fetch", async () => {
  const res = await axios.get("http://localhost:9999/products");
  return res.data;
});
await store.dispatch(fetchProducts());` }),
  q('Beyond FER202: Which statement about Redux Toolkit createSlice is true?|||Nâng cao, ngoài đề FER202: Which statement about Redux Toolkit createSlice is true?',
    ['It builds the reducer, but you still write each matching action type string by hand', 'It creates action creators, and Immer turns draft edits into immutable state updates', 'It creates a ready store, so you can skip configureStore and the Provider wrapper', 'It creates action creators, and its reducers can safely await API calls before returning'],
    1,
    'createSlice takes a name, initialState and reducers, then generates an action creator for each reducer name. Immer makes code like state.items.push(x) safe inside these reducers. You don\'t hand-write type strings, since they are built from the slice and reducer names. It doesn\'t create a store, so configureStore and Provider are still needed. Reducers must stay synchronous, and API calls belong in thunks.|||createSlice nhận name, initialState và reducers, rồi sinh một action creator cho mỗi tên reducer. Nhờ Immer, viết state.items.push(x) trong các reducer này là an toàn. Bạn không phải tự viết chuỗi type vì chúng được ghép từ tên slice và tên reducer. createSlice không tạo store nên vẫn cần configureStore và Provider. Reducer phải chạy đồng bộ, còn lời gọi API thuộc về thunk.'),
  q('Beyond FER202: What happens when this action is dispatched?|||Nâng cao, ngoài đề FER202: What happens when this action is dispatched?',
    ['The state becomes { v: 2 } because the returned object replaces the draft changes', 'The state becomes { v: 1 } because the draft changes take priority over the return', 'Immer throws an error because the reducer changed the draft and also returned a new value', 'The state stays { v: 0 } because Immer discards both updates when the two conflict'],
    2,
    'In an RTK reducer you either mutate the draft or return a new state, not both. This reducer sets state.v = 1 and then returns { v: 2 }, so Immer throws an error. The returned object does not simply replace the draft changes, so the result is not { v: 2 }. The draft edit has no priority either, so it is not { v: 1 }. Immer also does not quietly drop both updates and keep { v: 0 } as if nothing happened: it reports the mistake.|||Trong reducer của RTK, bạn hoặc sửa draft, hoặc trả về state mới, không làm cả hai. Reducer này gán state.v = 1 rồi lại trả về { v: 2 } nên Immer ném lỗi. Object trả về không đơn giản ghi đè phần đã sửa, nên kết quả không phải { v: 2 }. Phần sửa draft cũng không được ưu tiên, nên không ra { v: 1 }. Immer cũng không âm thầm bỏ cả hai để giữ { v: 0 } mà báo lỗi rõ ràng.',
    { code: `
const slice = createSlice({
  name: "w",
  initialState: { v: 0 },
  reducers: {
    x: (state) => {
      state.v = 1;
      return { v: 2 };
    },
  },
});
store.dispatch(slice.actions.x());` }),
  q('Which list states the three principles of Redux?',
    ['One source of truth per feature, read-only state changed via actions, and pure reducers', 'One store as source of truth, read-only state changed via actions, and pure reducers', 'One central dispatcher, several domain stores, and data that flows in one direction', 'One shared store, state edited by components, and reducers that call the APIs'],
    1,
    'Redux has three principles. One store holds the whole state as the single source of truth. State is read-only and changes by dispatching actions. Pure reducers compute the next state. A separate source of truth per feature is wrong because features get slices inside one store. A central dispatcher with several stores describes Flux. Components must not edit state directly, and reducers must not call APIs.|||Redux có ba nguyên tắc. Một store giữ toàn bộ state và là nguồn sự thật duy nhất. State chỉ đọc, muốn đổi thì dispatch action. Reducer thuần tính ra state mới. Mỗi tính năng một nguồn sự thật riêng là sai vì các tính năng chỉ là những slice trong cùng một store. Dispatcher trung tâm với nhiều store là mô tả của Flux. Component không được sửa state trực tiếp, và reducer không được gọi API.'),
  q('What is the role of a selector such as (state) => state.cart.items.length?',
    ['It describes a change to the store state, usually passed to the dispatch function', 'It reads or derives data from the store state, usually passed to useSelector', 'It computes the next store state, usually set up inside configureStore', 'It saves a derived value in the store state, usually through useSelector'],
    1,
    'A selector is a function from state to data, here the number of items in the cart. You pass it to useSelector, which re-renders the component when the selected value changes. Describing a change and being dispatched is the job of an action. Computing the next state is the job of a reducer. A selector does not save anything back to the store, and useSelector is for reading.|||Selector là hàm nhận state và trả ra dữ liệu, ở đây là số món trong giỏ hàng. Bạn truyền nó vào useSelector, và component render lại khi giá trị được chọn thay đổi. Mô tả một thay đổi rồi được dispatch là việc của action. Tính ra state tiếp theo là việc của reducer. Selector không lưu gì ngược vào store, còn useSelector dùng để đọc.'),
  q('In the Flux architecture, which part receives every action and forwards it to the stores?',
    ['The View', 'The Dispatcher', 'The Controller', 'The Model'],
    1,
    'Flux data flows one way: Action → Dispatcher → Store → View. The Dispatcher is the central hub that receives every action and forwards it to the registered stores. The View displays data from the stores and can create new actions from user interactions, but it does not distribute them to stores. The Controller is an MVC part that handles user input and coordinates the Model and View. The Model is the MVC part that manages data and business logic, not an action hub.|||Dữ liệu trong Flux chảy một chiều: Action → Dispatcher → Store → View. Dispatcher là trạm trung tâm nhận mọi action và chuyển tới các store đã đăng ký. View hiển thị dữ liệu từ store và có thể tạo action mới khi người dùng tương tác, nhưng không phân phát action tới các store. Controller là thành phần của MVC, xử lý input người dùng và điều phối Model với View. Model là thành phần của MVC quản lý dữ liệu và logic nghiệp vụ, không phải trạm chuyển action.'),
];

/* ══════════════════════ ADVANCED A1 — Performance ══════════════════════ */
const a1 = [
  q('The "+" button is clicked twice. How many times does Child render in total (including the first render)?',
    ['1', '2', '3', '0'],
    2,
    'A new { color: "red" } object is created on every Parent render, so React.memo sees a changed prop each time and re-renders Child.|||Mỗi lần Parent render lại tạo object { color: "red" } mới, nên React.memo thấy prop đổi và render lại Child mỗi lần.',
    { code: `
const Child = React.memo(function Child({ style }) {
  console.log("Child render");
  return <p style={style}>child</p>;
});

function Parent() {
  const [n, setN] = useState(0);
  return (
    <>
      <button onClick={() => setN(n + 1)}>+</button>
      <Child style={{ color: "red" }} />
    </>
  );
}` }),
  q('Child is wrapped in React.memo and Parent renders <Child style={{ color: "red" }} />, so Child re-renders every time Parent does. Which change makes Child render only once?',
    ['Rebuild the object with useCallback(() => ({ color: "red" }), [])()', 'Memoize the object with useMemo(() => ({ color: "red" }), [])', 'Pass a fresh copy of a constant object as style={{ ...baseStyle }}', 'Add a fixed key with <Child key="a" style={{ color: "red" }} />'],
    1,
    'React.memo compares props shallowly, so an inline object is a new reference on each render. useMemo with an empty array keeps the same object, and a constant declared outside the component works too. Calling the function returned by useCallback builds a new object each time. Spreading a constant also creates a new object. A fixed key keeps the component\'s identity but does not make the style prop equal.|||React.memo so sánh nông props, nên object viết trực tiếp là một tham chiếu mới ở mỗi lần render. useMemo với mảng rỗng giữ nguyên một object, khai báo hằng bên ngoài component cũng được. Gọi hàm do useCallback trả về thì lần nào cũng tạo object mới. Spread một hằng cũng tạo object mới. Key cố định giữ danh tính component nhưng không làm prop style bằng nhau.'),
  q('The user clicks "inc" three times, then "show". What is pushed into log?',
    ['3', '0', 'undefined', '1'],
    1,
    'useCallback with an empty dependency array keeps the first function, which closed over count = 0. This is a stale closure, so show pushes 0; adding [count] to the dependencies fixes it. 3 would require a function that sees the latest count. 1 would mean the function was refreshed once after the first click, which does not happen. undefined is wrong because count was initialized to 0.|||useCallback với mảng phụ thuộc rỗng giữ hàm đầu tiên, hàm này đã nhớ count = 0. Đây là stale closure nên show đẩy 0 vào log, cách sửa là thêm [count] vào phụ thuộc. Muốn ra 3 thì hàm phải thấy count mới nhất. Ra 1 nghĩa là hàm được làm mới một lần sau cú bấm đầu, điều này không xảy ra. undefined sai vì count đã khởi tạo bằng 0.',
    { code: `
function Parent() {
  const [count, setCount] = useState(0);
  const show = useCallback(() => log.push(count), []);
  return (
    <>
      <button onClick={() => setCount((c) => c + 1)}>inc</button>
      <button onClick={show}>show</button>
    </>
  );
}` }),
  q('The user clicks "b" twice, then "a" once. How many times does the useMemo callback run in total?',
    ['1', '2', '3', '4'],
    1,
    'useMemo recomputes only when a dependency changes: once on mount and once when a changes. Changing b reuses the cached value.|||useMemo chỉ tính lại khi phụ thuộc đổi: một lần lúc mount và một lần khi a đổi. Đổi b thì dùng lại giá trị đã nhớ.',
    { code: `
function Calc() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const square = useMemo(() => {
    console.log("compute");
    return a * a;
  }, [a]);
  return (
    <>
      <button onClick={() => setB(b + 1)}>b</button>
      <button onClick={() => setA(a + 1)}>a</button>
      <p>{square}</p>
    </>
  );
}` }),
  q('The user types "A-note" into Ann\'s input and then clicks "remove first". What does Bob\'s input show?',
    ['An empty string', 'A-note', 'Bob', 'Ann'],
    1,
    'With index keys, Bob moves to key 0, so React reuses the first Row instance, including its note state, and Bob\'s input shows A-note. Use a stable id as the key, here the name. An empty string is what you would get with stable keys. Ann and Bob are name props shown as text next to the input, while the input\'s value comes from the note state.|||Khi dùng index làm key, Bob chuyển sang key 0 nên React dùng lại Row đầu tiên cùng state note của nó, và ô của Bob hiện A-note. Nên dùng id ổn định làm key, ở đây là name. Chuỗi rỗng là kết quả nếu key ổn định. Ann và Bob là prop name hiển thị dạng chữ cạnh ô nhập, còn giá trị ô nhập lấy từ state note.',
    { code: `
function Row({ name }) {
  const [note, setNote] = useState("");
  return <li>{name} <input value={note} onChange={(e) => setNote(e.target.value)} /></li>;
}
function List() {
  const [items, setItems] = useState(["Ann", "Bob", "Cat"]);
  return (
    <>
      <button onClick={() => setItems(items.slice(1))}>remove first</button>
      <ul>{items.map((n, i) => <Row key={i} name={n} />)}</ul>
    </>
  );
}` }),
  q('What is the difference between the render phase and the commit phase in React?',
    ['Render writes the changes to the DOM, while commit calls components to compute the UI', 'Render calls components to compute the UI, while commit applies the changes to the DOM', 'Render builds the DOM nodes off screen, while commit makes them visible using CSS', 'Render runs during the first mount, while commit handles each later state update'],
    1,
    'Rendering is calculation: React calls your components to work out the new UI tree, so it must be pure and may run more than once. Committing applies the needed changes to the DOM, and effects run as part of or after it. Saying render writes to the DOM swaps the two roles. Commit is not a CSS visibility toggle. Both phases happen on the first mount and on later updates, though an unchanged output leaves the DOM untouched.|||Render là tính toán: React gọi component để dựng cây UI mới, nên nó phải thuần và có thể chạy hơn một lần. Commit áp các thay đổi cần thiết vào DOM, effect chạy trong hoặc sau bước này. Nói render ghi vào DOM là đảo vai hai giai đoạn. Commit không phải bật tắt hiển thị bằng CSS. Cả hai đều diễn ra ở lần mount đầu và các lần cập nhật sau, dù kết quả không đổi thì DOM giữ nguyên.'),
  q('Which line calls heavy() on EVERY render of the component?',
    ['Line A only', 'Line B only', 'Both lines', 'Neither line'],
    0,
    'useState(heavy()) evaluates heavy() each render even though the result is ignored after the first; useState(() => heavy()) passes an initializer that React calls only once.|||useState(heavy()) gọi heavy() ở mọi lần render dù kết quả chỉ dùng lần đầu; useState(() => heavy()) truyền hàm khởi tạo nên React chỉ gọi một lần.',
    { code: `
function Report() {
  const [a, setA] = useState(heavy());        // Line A
  const [b, setB] = useState(() => heavy());  // Line B
  return <button onClick={() => setA(a + 1)}>x</button>;
}` }),
  q('Beyond FER202: Why does React call your components twice in development when the app is wrapped in <StrictMode>?|||Nâng cao, ngoài đề FER202: Why does React call your components twice in development when the app is wrapped in <StrictMode>?',
    ['To warm up memoized values so that later renders run faster in development', 'To expose impure rendering and missing effect cleanups during development', 'To retry a failed render so that temporary errors are hidden in development', 'To pre-load lazy component code so it appears sooner in development'],
    1,
    'StrictMode double-invokes rendering and runs an extra mount, cleanup, mount cycle for effects in development. This surfaces side effects in the wrong place and missing cleanups early, and production does not do it. It is not a speed technique for warming up memoized values. It is not an error retry mechanism, since its goal is to reveal problems. It also has nothing to do with loading lazy components.|||Khi dev, StrictMode gọi render hai lần và chạy thêm một vòng mount, cleanup, mount cho effect. Nhờ vậy side effect đặt sai chỗ và cleanup bị thiếu lộ ra sớm, còn bản production không làm thế. Đây không phải cách làm nóng giá trị memo để chạy nhanh hơn. Nó cũng không phải cơ chế thử lại khi lỗi, vì mục tiêu là làm lộ vấn đề. Nó cũng không liên quan tới việc tải lazy component.'),
  q('Beyond FER202: Which tool shows which components re-rendered during an interaction and how long each render took?|||Nâng cao, ngoài đề FER202: Which tool shows which components re-rendered during an interaction and how long each render took?',
    ['The Memory tab in Chrome DevTools', 'The Profiler tab in React DevTools', 'The Components tab in React DevTools', 'The Action tab in Redux DevTools'],
    1,
    'The Profiler records each commit during an interaction, showing which components rendered and how long each took. Measure with it first, then memoise only what is really slow. The Memory tab inspects heap usage and helps find memory leaks, not renders. The Components tab shows the component tree with current props, state and hooks, but no render times. The Action tab in Redux DevTools shows the dispatched action\'s data, not which components re-rendered because of it.|||Profiler ghi lại từng lần commit trong lúc tương tác, cho thấy component nào đã render và mỗi component mất bao lâu. Hãy đo bằng công cụ này trước, rồi mới memo những chỗ thật sự chậm. Tab Memory xem bộ nhớ heap và giúp tìm rò rỉ bộ nhớ, không theo dõi render. Tab Components cho xem cây component cùng props, state và hook hiện tại, nhưng không có thời gian render. Tab Action của Redux DevTools cho xem dữ liệu của action đã dispatch, không cho biết component nào render lại vì action đó.'),
  q('Beyond FER202: (Choose 2 answers) Which techniques reduce rendering work for a list of 10,000 rows?|||Nâng cao, ngoài đề FER202: (Choose 2 answers) Which techniques reduce rendering work for a list of 10,000 rows?',
    ['Virtualise the list (render only visible rows, e.g. react-window)', 'Use stable keys and wrap each Row in React.memo', 'Use the array index as key', 'Store the whole list in a context that changes on every keystroke'],
    0,
    'Virtualisation renders only what is on screen, and memoised rows with stable keys skip rows whose props did not change. Index keys and a frequently changing context make things worse.|||Ảo hoá chỉ render phần đang thấy, còn hàng được memo với key ổn định sẽ bỏ qua hàng không đổi props. Key là index và context đổi liên tục chỉ làm tệ hơn.',
    { correctIndexes: [0, 1] }),
];

/* ══════════════════════ ADVANCED A2 — Testing ══════════════════════ */
const a2 = [
  q('Beyond FER202: The rendered output is <p>Hello</p>. What happens when line 2 runs?|||Nâng cao, ngoài đề FER202: The rendered output is <p>Hello</p>. What happens when line 2 runs?',
    ['It returns null because no element matches', 'It throws an error because no element matches', 'It returns undefined as no element matches', 'It returns an empty array because nothing matches'],
    1,
    'getBy* queries throw when no element matches, and also when more than one does, so the test fails at line 2. Returning null is how queryByText behaves. An empty array is what queryAllByText returns, while getAllByText throws. No getBy* query returns undefined for a missing element. To wait for text that appears later, use findByText, which returns a promise.|||Truy vấn getBy* ném lỗi khi không có phần tử khớp, và cả khi có nhiều hơn một, nên test trượt ngay ở dòng 2. Trả về null là cách của queryByText. Mảng rỗng là kết quả của queryAllByText, còn getAllByText thì ném lỗi. Không truy vấn getBy* nào trả undefined khi thiếu phần tử. Muốn chờ chữ xuất hiện sau thì dùng findByText, hàm này trả về promise.',
    { code: `
render(<p>Hello</p>);
screen.getByText("Bye"); // line 2` }),
  q('Beyond FER202: Which assertion correctly checks that an error message is NOT in the document?|||Nâng cao, ngoài đề FER202: Which assertion correctly checks that an error message is NOT in the document?',
    ['expect(screen.getByText("Invalid email")).toBeNull()', 'expect(screen.queryByText("Invalid email")).not.toBeInTheDocument()', 'expect(screen.findByText("Invalid email")).toBeFalsy()', 'expect(screen.getAllByText("Invalid email")).toHaveLength(0)'],
    1,
    'Use queryBy* for absence: it returns null instead of throwing. getBy*/getAllBy* would throw before the assertion runs, and findBy* returns a promise (always truthy).|||Kiểm "không có" thì dùng queryBy*: nó trả null chứ không ném lỗi. getBy*/getAllBy* ném lỗi trước khi kịp kiểm, còn findBy* trả promise (luôn truthy).'),
  q('Beyond FER202: User shows "Loading" and sets the name to "Ann" 50 ms later. Which assertion passes?|||Nâng cao, ngoài đề FER202: User shows "Loading" and sets the name to "Ann" 50 ms later. Which assertion passes?',
    ['expect(screen.getByText("Ann")).toBeInTheDocument();', 'expect(screen.queryByText("Ann")).toBeInTheDocument();', 'expect(await screen.findByText("Ann")).toBeInTheDocument();', 'expect(screen.findByText("Ann")).toBeInTheDocument();'],
    2,
    'findBy* returns a promise that retries until the element appears (default timeout 1000 ms), so it must be awaited. getBy/queryBy check only once, immediately.|||findBy* trả promise và thử lại tới khi phần tử xuất hiện (mặc định chờ 1000 ms), nên phải await. getBy/queryBy chỉ kiểm một lần, ngay lập tức.',
    { code: `
function User() {
  const [name, setName] = useState(null);
  useEffect(() => { setTimeout(() => setName("Ann"), 50); }, []);
  return <p>{name ?? "Loading"}</p>;
}
render(<User />);` }),
  q('Beyond FER202: The first assertion fails. Which matcher should you use for this check?|||Nâng cao, ngoài đề FER202: The first assertion fails. Which matcher should you use for this check?',
    ['toEqual(0.3)', 'toBeCloseTo(0.3)', 'toStrictEqual(0.3)', 'toBeTruthy()'],
    1,
    'In floating point, 0.1 + 0.2 gives 0.30000000000000004. toBeCloseTo(0.3) accepts a small difference, so it suits this check. toEqual(0.3) and toStrictEqual(0.3) still fail because neither allows any tolerance between numbers. toBeTruthy() would pass, but it does not check the value: a wrong sum such as 5 would pass too.|||Với số dấu phẩy động, 0.1 + 0.2 cho ra 0.30000000000000004. toBeCloseTo(0.3) chấp nhận một sai lệch nhỏ nên hợp với phép kiểm này. toEqual(0.3) và toStrictEqual(0.3) vẫn trượt vì cả hai không cho phép sai số giữa các số. toBeTruthy() thì pass nhưng không kiểm giá trị: một tổng sai như 5 cũng pass.',
    { code: `
test("adds prices", () => {
  expect(0.1 + 0.2).toBe(0.3);
});` }),
  q('Beyond FER202: Which assertion passes?|||Nâng cao, ngoài đề FER202: Which assertion passes?',
    ['expect({ a: 1 }).toBe({ a: 1 })', 'expect({ a: 1 }).toEqual({ a: 1 })', 'expect([1, 2]).toEqual([2, 1])', 'All of them'],
    1,
    'toBe uses Object.is (same reference), so two separate objects are never toBe-equal. toEqual compares contents recursively, and array order matters.|||toBe dùng Object.is (cùng tham chiếu) nên hai object khác nhau không bao giờ toBe bằng nhau. toEqual so nội dung đệ quy, và thứ tự mảng có ý nghĩa.'),
  q('Beyond FER202: After clicking Save, which assertion verifies that onSave was called with the right argument?|||Nâng cao, ngoài đề FER202: After clicking Save, which assertion verifies that onSave was called with the right argument?',
    ['expect(onSave).toBe({ id: 1 })', 'expect(onSave()).toEqual({ id: 1 })', 'expect(onSave).toHaveBeenCalledWith({ id: 1 })', 'expect(onSave.called).toBe(true)'],
    2,
    'A mock made with vi.fn() or jest.fn() records its calls, and toHaveBeenCalledWith checks the arguments of those calls. toHaveBeenCalledTimes checks the count. toBe({ id: 1 }) compares the mock function itself with an object. onSave() calls the mock again from the test and returns undefined here, so it says nothing about the click. onSave.called is Sinon style: on this mock it is undefined.|||Mock tạo bằng vi.fn() hay jest.fn() ghi lại các lần được gọi, và toHaveBeenCalledWith kiểm đối số của những lần gọi đó. Muốn kiểm số lần thì dùng toHaveBeenCalledTimes. toBe({ id: 1 }) lại so chính hàm mock với một object. onSave() là test tự gọi mock thêm lần nữa và ở đây nhận về undefined, không cho biết gì về cú click. onSave.called là kiểu của Sinon, với mock này nó là undefined.',
    { code: `
function SaveButton({ onSave }) {
  return <button onClick={() => onSave({ id: 1 })}>Save</button>;
}
const onSave = vi.fn();
render(<SaveButton onSave={onSave} />);
await userEvent.click(screen.getByRole("button", { name: "Save" }));` }),
  q('Beyond FER202: Which query finds the input through its visible label, the way a user would?|||Nâng cao, ngoài đề FER202: Which query finds the input through its visible label, the way a user would?',
    ['screen.getByLabelText("Username")', 'screen.getByTestId("u")', 'screen.getByClassName("form-control")', 'document.querySelector("#u")'],
    0,
    'getByLabelText finds the input through the text of its label, using the htmlFor and id link, so it also shows that this input has a properly linked label. RTL has no getByClassName query. getByTestId("u") looks for data-testid="u", not id="u", so it finds nothing here. document.querySelector("#u") does find the input, but by an internal id, and it would still work if the visible label were gone.|||getByLabelText tìm ô nhập qua chữ trên nhãn, dựa vào liên kết giữa htmlFor và id, nên cũng cho thấy ô này có nhãn được gắn đúng. RTL không có truy vấn getByClassName. getByTestId("u") tìm data-testid="u" chứ không phải id="u", nên ở đây không tìm thấy gì. document.querySelector("#u") có tìm ra ô nhập, nhưng bằng id nội bộ, và vẫn chạy được dù nhãn hiển thị bị mất.',
    { code: `
<form>
  <label htmlFor="u">Username</label>
  <input id="u" className="form-control" />
</form>` }),
  q('Beyond FER202: Why is userEvent generally preferred over fireEvent in React Testing Library?|||Nâng cao, ngoài đề FER202: Why is userEvent generally preferred over fireEvent in React Testing Library?',
    ['It runs the events in parallel, so the test finishes sooner', 'It fires a chain of events, so it acts like a real user', 'It works without a DOM, so the test needs much less setup', 'It mocks network calls made by handlers, so no API is hit'],
    1,
    'userEvent reproduces the full sequence of a real interaction, such as focus, key down, input and key up when typing, so it can catch bugs that a single event misses. fireEvent dispatches just the one event you name. userEvent does not run events in parallel to speed up tests. It still needs a DOM such as jsdom. It does not mock network requests, which you do with a spy or a library such as MSW.|||userEvent tái hiện đủ chuỗi sự kiện của một tương tác thật, ví dụ khi gõ phím có focus, key down, input và key up, nên bắt được lỗi mà một sự kiện đơn lẻ bỏ sót. fireEvent chỉ phát đúng sự kiện bạn gọi tên. userEvent không chạy sự kiện song song để tăng tốc test. Nó vẫn cần DOM như jsdom. Nó cũng không giả lập request mạng, việc đó làm bằng spy hoặc thư viện như MSW.'),
  q('Beyond FER202: A component loads products with fetch("/api/products") in useEffect. How do you test it without calling the real API?|||Nâng cao, ngoài đề FER202: A component loads products with fetch("/api/products") in useEffect. How do you test it without calling the real API?',
    ['Start the real backend with seed data, then await findByText', 'Mock fetch with vi.spyOn and a fake response, then await findByText', 'Mock useEffect with vi.spyOn so it is skipped, then call getByText', 'Keep fetch as it is, then call getByText right after calling render'],
    1,
    'Mocking fetch keeps the test fast and deterministic, for example vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => [...] }). Then await findByText, and restore the spy with mockRestore. MSW is another option that mocks at the network level. A real backend still calls the real API. getByText right after render runs before the data arrives. Skipping useEffect means the loading logic is never tested.|||Giả lập fetch giúp test nhanh và cho kết quả ổn định, ví dụ vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => [...] }). Sau đó await findByText, xong thì trả spy lại bằng mockRestore. MSW là cách khác, giả lập ở tầng mạng. Chạy backend thật thì vẫn gọi API thật. getByText ngay sau render chạy trước khi dữ liệu về. Bỏ qua useEffect thì phần tải dữ liệu không được kiểm thử.'),
  q('Beyond FER202: Which environment must Vitest or Jest use so that render() from React Testing Library works?|||Nâng cao, ngoài đề FER202: Which environment must Vitest or Jest use so that render() from React Testing Library works?',
    ['node, a runtime with its own built-in DOM', 'jsdom, a DOM simulated in JavaScript', 'edge-runtime, a slim browser with a DOM', 'react-native, a DOM made for React tests'],
    1,
    'render() mounts components into document.body, so the tests need a DOM. Set environment: "jsdom" in Vitest or testEnvironment: "jsdom" in Jest, where recent Jest versions also need the jest-environment-jsdom package. The node environment has no built-in DOM. edge-runtime imitates a server edge platform, not a browser page. React Native renders native views and does not provide a web DOM.|||render() gắn component vào document.body nên test cần có DOM. Đặt environment: "jsdom" trong Vitest hoặc testEnvironment: "jsdom" trong Jest, với các bản Jest mới cần cài thêm gói jest-environment-jsdom. Môi trường node không có sẵn DOM. edge-runtime mô phỏng nền tảng edge phía server, không phải trang trình duyệt. React Native render ra view gốc của thiết bị và không cung cấp DOM của web.'),
];

/* ══════════════════════ ADVANCED A3 — TypeScript & Next.js ══════════════════════ */
const a3 = [
  q('Beyond FER202: Which line does TypeScript reject?|||Nâng cao, ngoài đề FER202: Which line does TypeScript reject?',
    ['Line 1', 'Line 2', 'Both lines', 'Neither line'],
    1,
    'title is required in CardProps, so <Card /> is a compile error ("Property title is missing"). count is optional (?) and has a default value.|||title là bắt buộc trong CardProps nên <Card /> báo lỗi biên dịch ("thiếu thuộc tính title"). count có dấu ? nên không bắt buộc, lại có giá trị mặc định.',
    { codeLang: 'typescript', code: `
interface CardProps {
  title: string;
  count?: number;
}
function Card({ title, count = 0 }: CardProps) {
  return <h3>{title} ({count})</h3>;
}
const ok = <Card title="React" />;  // Line 1
const bad = <Card />;               // Line 2` }),
  q('Beyond FER202: What does TypeScript report for the last line?|||Nâng cao, ngoài đề FER202: What does TypeScript report for the last line?',
    ['No error, because "done" is also a string value', 'Type "done" is not assignable to type Status', 'A runtime error is thrown when "done" is assigned', 'Property "done" does not exist on type Status'],
    1,
    'Status is a union of string literals, so only "idle", "loading", "success" and "error" are allowed. TypeScript catches "done" at compile time, before the code runs. Being a string is not enough, because Status is narrower than string. Types are removed from the output, so they throw nothing at runtime. A missing property error is about accessing a member such as obj.done, not assigning a value.|||Status là union của các chuỗi hằng, nên chỉ nhận "idle", "loading", "success" và "error". TypeScript bắt lỗi với "done" lúc biên dịch, trước khi code chạy. Là chuỗi thôi chưa đủ, vì Status hẹp hơn string. Kiểu bị xoá khỏi code đầu ra nên không ném lỗi gì lúc chạy. Lỗi thiếu property là chuyện truy cập thành viên như obj.done, không phải gán giá trị.',
    { codeLang: 'typescript', code: `
type Status = "idle" | "loading" | "success" | "error";
let status: Status = "idle";
status = "done";` }),
  q('Beyond FER202: With strict mode on, setItems(["a"]) is a compile error. Why, and what is the fix?|||Nâng cao, ngoài đề FER202: With strict mode on, setItems(["a"]) is a compile error. Why, and what is the fix?',
    ['The state is inferred as unknown[], so write setItems(["a"] as any)', 'The state is inferred as never[], so write useState<string[]>([])', 'The state array is created read-only, so write items.push("a") instead', 'The setter expects an updater function, so write setItems(() => ["a"])'],
    1,
    'An empty array literal gives TypeScript nothing to infer the item type from, so with strict mode the state becomes never[]. Passing the generic, useState<string[]>([]), fixes it. The state is not unknown[], and casting with as any only hides the type problem. It is not read-only either, and push would mutate state without a re-render. The setter accepts a value or a function, and a function returning ["a"] still fails the type check.|||Mảng rỗng không cho TypeScript manh mối nào về kiểu phần tử, nên ở strict mode state thành never[]. Truyền generic useState<string[]>([]) là sửa được. State không phải unknown[], và ép as any chỉ che đi vấn đề kiểu. Nó cũng không phải mảng chỉ đọc, còn push sẽ sửa state tại chỗ mà không render lại. Setter nhận cả giá trị lẫn hàm, và hàm trả về ["a"] vẫn lỗi kiểu.',
    { codeLang: 'typescript', code: `
const [items, setItems] = useState([]);
setItems(["a"]);` }),
  q('Beyond FER202: Which is the correct type for an input onChange handler in React with TypeScript?|||Nâng cao, ngoài đề FER202: Which is the correct type for an input onChange handler in React with TypeScript?',
    ['(e: React.ChangeEvent<HTMLFormElement>) => void', '(e: React.ChangeEvent<HTMLInputElement>) => void', '(e: React.ChangeEvent<string>) => void', '(e: React.MouseEvent<HTMLInputElement>) => void'],
    1,
    'React passes a synthetic ChangeEvent to onChange. The generic names the element the handler is attached to, here HTMLInputElement, so e.target.value is typed as string. HTMLFormElement describes a form, not an input. Putting string in the generic confuses the value type with the element type. MouseEvent belongs to handlers such as onClick, even when the element is an input.|||React truyền một ChangeEvent tổng hợp cho onChange. Generic chỉ ra phần tử được gắn handler, ở đây là HTMLInputElement, nhờ vậy e.target.value có kiểu string. HTMLFormElement mô tả thẻ form chứ không phải ô input. Đặt string vào generic là nhầm kiểu của giá trị với kiểu của phần tử. MouseEvent dành cho handler như onClick, kể cả khi phần tử là input.'),
  q('Beyond FER202: With "strict": true in tsconfig, which line causes a compile error, and how should it be written?|||Nâng cao, ngoài đề FER202: With "strict": true in tsconfig, which line causes a compile error, and how should it be written?',
    ['Line 1, email is missing, so write email: "" in u', 'Line 2, email may be undefined, so write u.email?.length', 'Line 3, len2 may be undefined, so write u.email!.length', 'No error, since a missing email makes len equal 0'],
    1,
    'email is optional, so its type is string | undefined, and reading .length directly on line 2 is rejected. u.email?.length returns undefined instead of crashing when email is missing. Line 1 is valid because an optional property can be left out. Line 3 is valid too: len2 simply has type number | undefined. A missing email does not turn into 0, and reading .length of undefined would crash at runtime.|||email là thuộc tính tuỳ chọn nên có kiểu string | undefined, vì vậy đọc thẳng .length ở dòng 2 bị báo lỗi. u.email?.length trả về undefined thay vì làm sập chương trình khi thiếu email. Dòng 1 hợp lệ vì thuộc tính tuỳ chọn được phép bỏ qua. Dòng 3 cũng hợp lệ, len2 chỉ mang kiểu number | undefined. Thiếu email không tự thành 0, và đọc .length của undefined sẽ lỗi lúc chạy.',
    { codeLang: 'typescript', code: `
interface User { id: number; name: string; email?: string }
const u: User = { id: 1, name: "Ann" };   // Line 1
const len = u.email.length;              // Line 2
const len2 = u.email?.length;            // Line 3` }),
  q('In the Next.js App Router, which file creates the route /products/:id?',
    ['pages/products/:id.tsx', 'app/products/[id]/page.tsx', 'app/products/id.tsx', 'routes.config.js'],
    1,
    'Next.js uses file-system routing: each folder is a URL segment, [id] is a dynamic segment, and page.tsx makes the segment publicly reachable. One past paper asks about the older Pages Router, where the same route is pages/products/[id].js.|||Next.js định tuyến theo thư mục: mỗi thư mục là một đoạn URL, [id] là đoạn động, và page.tsx làm đoạn đó truy cập được. Một đề cũ hỏi theo Pages Router đời trước, ở đó cùng đường dẫn này là pages/products/[id].js.'),
  q('Beyond FER202: A component in the Next.js App Router uses useState and an onClick handler. What must be added at the top of the file?|||Nâng cao, ngoài đề FER202: A component in the Next.js App Router uses useState and an onClick handler. What must be added at the top of the file?',
    ['import "react-client";', 'The directive "use client";', 'export const dynamic = "force-static";', 'Nothing, every component is a client component'],
    1,
    'In the App Router, components are Server Components by default, so they cannot use useState or handlers such as onClick. The "use client" directive at the top of the file marks it as a Client Component. Saying nothing is needed is wrong because the default is the server, not the client. Importing "react-client" is not how Next.js marks a Client Component. `dynamic = "force-static"` configures how a route is rendered, forcing static rendering, and does not turn a component into a Client Component.|||Trong App Router, component mặc định là Server Component nên không dùng được useState hay hàm xử lý như onClick. Chỉ thị "use client" ở đầu file đánh dấu đó là Client Component. Không thêm gì là sai vì mặc định là phía server, không phải client. Import "react-client" không phải cách Next.js đánh dấu Client Component. Còn `dynamic = "force-static"` cấu hình cách render route, ép render tĩnh, chứ không biến component thành Client Component.'),
  q('Which Next.js rendering strategy builds the HTML once at build time and serves the same static page to every user?',
    ['Server-Side Rendering (SSR)', 'Static Site Generation (SSG)', 'Client-Side Rendering (CSR)', 'Incremental Static Regeneration (ISR)'],
    1,
    'SSG pre-renders the HTML at build time and serves that same file to every user, which is very fast and works well with a CDN. SSR renders the HTML on the server for each request. CSR builds the page in the browser after JavaScript loads. ISR also serves static pages, but it can regenerate them after the build, so the HTML is not built just once.|||SSG dựng sẵn HTML lúc build và gửi cùng một file đó cho mọi người dùng, nên rất nhanh và hợp với CDN. SSR dựng HTML trên server ở mỗi request. CSR dựng trang trong trình duyệt sau khi JavaScript tải xong. ISR cũng phục vụ trang tĩnh, nhưng có thể tạo lại trang sau khi đã build, nên HTML không chỉ được dựng một lần.'),
  q('Which code navigates to /about in Next.js without a full page reload?',
    ['<a href="/about">About</a>', 'import { Link } from "react-router-dom"; <Link to="/about">About</Link>', 'import Link from "next/link"; <Link href="/about">About</Link>', 'window.location.assign("/about")'],
    2,
    'Link from next/link navigates on the client, so the page is not fully reloaded, and it can prefetch the target route. It takes an href prop. A plain <a> tag makes the browser load the whole document again. window.location.assign also triggers a full page load, even though it is called from JavaScript. Link from react-router-dom belongs to React Router and needs its router context, which Next.js file-system routing does not provide.|||Link của next/link chuyển trang ở phía client nên không tải lại toàn bộ trang, và có thể tải trước route đích. Component này nhận prop href. Thẻ <a> thường khiến trình duyệt tải lại cả tài liệu. window.location.assign cũng tải lại toàn trang, dù được gọi từ JavaScript. Link của react-router-dom thuộc React Router và cần router context của thư viện đó, thứ mà cơ chế routing theo file của Next.js không cung cấp.'),
  q('In a Tailwind CSS v3 project, what is the purpose of the content array in tailwind.config.js?',
    ['It lists the CSS files Tailwind merges and minifies on build', 'It lists the files Tailwind scans to find the class names you use', 'It lists the plugins that add extra utility classes to Tailwind', 'It lists the components that receive Tailwind\'s base styles on build'],
    1,
    'Tailwind v3 reads the files matched by content, finds class names in them and generates CSS for those classes, so a wrong path leaves classes without styles. It is not a list of CSS files to merge or minify. Extra utilities from plugins are registered in the plugins array. Base styles come from the @tailwind base directive and apply globally, not to a list of components. Tailwind v4 detects source files automatically.|||Tailwind v3 đọc các file khớp với content, tìm tên class trong đó rồi sinh CSS cho các class ấy, nên khai sai đường dẫn thì class không có style. Đây không phải danh sách file CSS để gộp hay nén. Plugin thêm tiện ích được khai trong mảng plugins. Style nền đến từ chỉ thị @tailwind base và áp dụng toàn cục, không theo danh sách component. Tailwind v4 tự dò file nguồn.'),
];

/* ══════════════════════ COMPREHENSIVE FINAL MOCK — 45 questions ══════════════════════ */
const tongHop = [
  /* — Setup & ES6 (4) — */
  q('Which command creates a new React app named my-app with Create React App?',
    ['npm install create-react-app my-app', 'npx create-react-app my-app', 'npm create vite@latest my-app -- --template react', 'npm run create-react-app my-app'],
    1,
    '`npx create-react-app my-app` downloads the generator and scaffolds the project. Then run `cd my-app` and `npm start`; `npm run build` writes to `build/`. `npm install` adds packages and scaffolds nothing. `npm create vite@latest` makes a Vite project, which starts with `npm run dev` and builds into `dist/`. `npm run` executes a script already defined in package.json. Some past exams print "npm create-react-app my-app" as the answer; pick it there, but type `npx` on a real machine.|||`npx create-react-app my-app` tải trình tạo rồi dựng khung dự án. Sau đó chạy `cd my-app` và `npm start`; `npm run build` ghi ra `build/`. `npm install` chỉ thêm gói, không dựng gì. `npm create vite@latest` tạo dự án Vite, chạy bằng `npm run dev` và build ra `dist/`. `npm run` chạy một script đã khai báo trong package.json. Vài đề cũ in đáp án là "npm create-react-app my-app"; gặp thì chọn nó, còn trên máy thật hãy gõ `npx`.'),
  q('What is printed?',
    ['Lan Hanoi undefined', 'Lan Hanoi student', 'Lan undefined student', 'TypeError'],
    1,
    'The pattern `address: { city }` reaches into `address` and creates a variable `city` holding "Hanoi". `user` has no `role` property, so the default "student" is used. Printing undefined for `role` ignores that default. An undefined `city` would mean nested destructuring did not reach inside `address`, but it does. No TypeError occurs because `address` exists and the syntax is valid.|||Mẫu `address: { city }` đi vào trong `address` và tạo biến `city` mang giá trị "Hanoi". `user` không có thuộc tính `role` nên giá trị mặc định "student" được dùng. In ra undefined cho `role` là bỏ quên giá trị mặc định đó. `city` là undefined thì nghĩa là destructuring lồng không lấy được bên trong `address`, nhưng thực tế lấy được. Không có TypeError vì `address` tồn tại và cú pháp hợp lệ.',
    { code: `
const user = { name: "Lan", age: 20, address: { city: "Hanoi" } };
const { name, address: { city }, role = "student" } = user;
console.log(name, city, role);` }),
  q('What is printed?',
    ['Hanoi', 'HCM', 'undefined', 'TypeError'],
    1,
    'Spread makes a shallow copy, so `copy.address` and `user.address` point to the same nested object. Changing `city` through `copy` is therefore visible through `user`. To avoid this, copy the nested level too: `{ ...user, address: { ...user.address } }`. "Hanoi" would require a deep copy. The result is not undefined because `address.city` still exists. No TypeError occurs since `const` does not freeze object properties.|||Spread chỉ chép nông, nên `copy.address` và `user.address` cùng trỏ tới một object lồng bên trong. Vì vậy đổi `city` qua `copy` thì đọc qua `user` cũng thấy. Muốn tránh, phải chép cả tầng lồng: `{ ...user, address: { ...user.address } }`. Kết quả "Hanoi" chỉ có khi đã chép sâu. Không ra undefined vì `address.city` vẫn tồn tại. Không có TypeError vì `const` không đóng băng thuộc tính của object.',
    { code: `
const user = { name: "Lan", address: { city: "Hanoi" } };
const copy = { ...user };
copy.address.city = "HCM";
console.log(user.address.city);` }),
  q('What is printed?',
    ['[1, 2, 9, 10]', '[10, 9, 2, 1]', '[1, 10, 2, 9]', '[2, 1, 10, 9]'],
    2,
    'Without a comparator, sort converts elements to strings and compares them, so "10" comes before "2". Use sort((a, b) => a - b) for numbers.|||Không có hàm so sánh, sort đổi phần tử thành chuỗi rồi so, nên "10" đứng trước "2". Với số hãy dùng sort((a, b) => a - b).',
    { code: 'console.log([10, 9, 2, 1].sort());' }),

  /* — JSX (3) — */
  q('items is an empty array. What does the component render?',
    ['Nothing', 'The text "0"', 'The text "0 items"', 'false'],
    1,
    'items.length && ... evaluates to 0, and React renders the number 0 (it skips only false, null, undefined and true). Use items.length > 0 && ... instead.|||items.length && ... cho ra 0, và React vẫn in số 0 (chỉ bỏ qua false, null, undefined và true). Hãy viết items.length > 0 && ...',
    { code: `
function Cart({ items }) {
  return <div>{items.length && <span>{items.length} items</span>}</div>;
}` }),
  q('Which JSX is the correct conversion of <label for="email" class="form-label">Email</label><input type="email">?',
    ['<label for="email" class="form-label">Email</label><input type="email">', '<label htmlFor="email" className="form-label">Email</label><input type="email" />', '<label htmlFor="email" class="form-label">Email</label><input type="email"></input>', '<Label for="email" className="form-label">Email</Label><Input type="email" />'],
    1,
    'In JSX, for becomes htmlFor, class becomes className, and void elements such as input must be self-closed.|||Trong JSX, for thành htmlFor, class thành className, và thẻ rỗng như input phải tự đóng.'),
  q('What text is rendered?',
    ['Logout', 'Login', 'Nothing', 'false'],
    1,
    '`isLoggedIn` is false, so the ternary picks the span containing Login. In JSX, `false`, `null`, `undefined` and `true` render nothing, so no extra text appears. Logout would need `isLoggedIn` to be true. The text false assumes the boolean prop or `{false}` gets printed. Nothing assumes a false value hides the whole nav, but it does not affect the other children.|||`isLoggedIn` là false nên toán tử ba ngôi chọn span chứa chữ Login. Trong JSX, `false`, `null`, `undefined` và `true` không hiển thị gì, nên không có chữ nào thêm vào. Muốn ra Logout thì `isLoggedIn` phải là true. Ra chữ false là tưởng prop boolean hay `{false}` được in ra. Không hiện gì là tưởng một giá trị false làm ẩn cả nav, nhưng nó không ảnh hưởng các phần tử con khác.',
    { code: `
function Menu({ isLoggedIn }) {
  return (
    <nav>
      {isLoggedIn ? <span>Logout</span> : <span>Login</span>}
      {false}{null}{undefined}{true}
    </nav>
  );
}
<Menu isLoggedIn={false} />` }),

  /* — Bootstrap / Tailwind (3) — */
  q('In Bootstrap 5, which markup gives three columns that stack vertically on phones and sit side by side from the md breakpoint upwards?',
    ['<div class="row"><div class="col-4">…</div> ×3</div>', '<div class="row"><div class="col-md-4">…</div> ×3</div>', '<div class="row"><div class="col-sm">…</div> ×3</div>', '<div class="row"><div class="md-4">…</div> ×3</div>'],
    1,
    '`col-md-4` means 4 of 12 columns from the md breakpoint (768px) upwards. Below md each column takes the full row width, so the three stack. `col-4` has no breakpoint, so the columns stay side by side even on phones. `col-sm` puts them side by side from sm (576px), which is earlier than md. `md-4` is not a Bootstrap grid class, so the columns do not line up in three on wider screens.|||`col-md-4` nghĩa là chiếm 4 trên 12 cột từ mốc md (768px) trở lên. Dưới md mỗi cột chiếm hết chiều ngang của hàng nên ba cột xếp chồng. `col-4` không có breakpoint nên vẫn nằm ngang kể cả trên điện thoại. `col-sm` cho các cột nằm ngang từ sm (576px), tức là sớm hơn md. `md-4` không phải class lưới của Bootstrap, nên màn hình rộng cũng không chia thành ba cột.'),
  q('Which React-Bootstrap component displays a dialog controlled by the show and onHide props?',
    ['<Toast>', '<Modal>', '<Accordion>', '<Popover>'],
    1,
    '<Modal> is the dialog component: show decides whether it is open, and onHide runs when the user asks to close it, for example with the close button, the backdrop or Esc. <Toast> also has show, but it is a brief notification closed through onClose. <Accordion> is a set of collapsible sections, not a dialog. <Popover> is a small floating box attached to an element, usually displayed through OverlayTrigger.|||<Modal> là component hộp thoại: show quyết định hộp thoại có mở không, còn onHide chạy khi người dùng muốn đóng, ví dụ bấm nút đóng, bấm nền mờ hoặc nhấn Esc. <Toast> cũng có show nhưng là thông báo ngắn, đóng qua onClose. <Accordion> là các mục thu gọn và mở rộng được, không phải hộp thoại. <Popover> là khung nhỏ nổi cạnh một phần tử, thường hiển thị qua OverlayTrigger.'),
  q('What does the Tailwind class md:flex do?',
    ['Applies display: flex to screens below the md breakpoint', 'Applies display: flex from the md breakpoint upwards', 'Applies display: flex at the md range and drops it at lg', 'Applies a medium flex-grow value to the element'],
    1,
    'Tailwind is mobile-first: `md:flex` applies `display: flex` at a min-width of 768px and everything wider. An unprefixed utility applies at all sizes. It does not target screens below md, because the breakpoint is a minimum width, not a maximum. It does not stop at lg unless another class such as `lg:block` overrides it. Here `md` names a breakpoint, not a flex-grow size.|||Tailwind theo hướng mobile-first: `md:flex` áp `display: flex` từ chiều rộng tối thiểu 768px trở lên. Class không có tiền tố thì áp ở mọi kích thước. Nó không nhắm vào màn hình nhỏ hơn md, vì breakpoint là chiều rộng tối thiểu chứ không phải tối đa. Nó cũng không dừng ở lg, trừ khi có class khác như `lg:block` ghi đè. Ở đây `md` là tên breakpoint, không phải mức flex-grow.'),

  /* — Components, props, PropTypes (5) — */
  q('With React 18, what happens when <Age age="20" /> is rendered in development?',
    ['It renders nothing and throws a prop type error', 'It renders "20" and logs a prop type warning', 'It converts "20" to the number 20 and renders it', 'It stops the build with a TypeScript type error'],
    1,
    'With React 18 and earlier, a PropTypes mismatch logs a "Failed prop type" warning in development, while the component still renders the value it received. The check is skipped in production, and React 19 ignores propTypes. It does not throw or block rendering. PropTypes validates values but does not convert them. It is a runtime check, unrelated to TypeScript\'s build-time type checking.|||Với React 18 trở về trước, sai kiểu PropTypes sẽ ghi cảnh báo "Failed prop type" trên console khi dev, còn component vẫn render giá trị nhận được. Production bỏ qua bước kiểm tra này, và React 19 bỏ qua hẳn propTypes. Nó không ném lỗi hay chặn render. PropTypes kiểm tra giá trị chứ không chuyển đổi kiểu. Đây là kiểm tra lúc chạy, không liên quan đến việc TypeScript kiểm kiểu lúc build.',
    { code: `
function Age({ age }) { return <p>{age}</p>; }
Age.propTypes = { age: PropTypes.number.isRequired };` }),
  q('What are the className and text of the rendered button?',
    ['"btn btn-undefined" and "Save"', '"btn btn-primary" and "Save"', '"btn btn-primary" and "Click"', 'An error, because variant was not passed'],
    1,
    'label="Save" is passed, so it replaces the default "Click". variant is not passed, so it takes the default "primary", giving "btn btn-primary" and "Save". "btn-undefined" would appear if variant had no default value. "Click" is used only when label is missing or undefined. Leaving out a prop does not cause an error here, because the destructuring default fills it in.|||label="Save" được truyền vào nên thay cho mặc định "Click". variant không được truyền nên nhận mặc định "primary", kết quả là "btn btn-primary" và "Save". "btn-undefined" chỉ xuất hiện nếu variant không có giá trị mặc định. "Click" chỉ được dùng khi label bị thiếu hoặc là undefined. Bỏ trống một prop ở đây không gây lỗi, vì giá trị mặc định trong destructuring đã điền vào.',
    { code: `
function Btn({ label = "Click", variant = "primary" }) {
  return <button className={"btn btn-" + variant}>{label}</button>;
}
<Btn label="Save" />` }),
  q('What text does this render?',
    ['T', 'Body', 'TBody', 'T[object Object]'],
    2,
    'Content placed between the opening and closing tags arrives as `props.children`. `Card` renders `title` in the h2 and then `children`, so the text is T followed by Body. This is the basis of composition in components such as Card, Layout or Modal. "T" alone assumes nested content is dropped. "Body" alone ignores the title. `[object Object]` does not appear because React renders elements as UI rather than turning them into strings.|||Nội dung đặt giữa thẻ mở và thẻ đóng được truyền vào `props.children`. `Card` hiển thị `title` trong h2 rồi đến `children`, nên chữ hiện ra là T rồi Body. Đây là nền tảng của composition trong các component như Card, Layout, Modal. Chỉ ra "T" là tưởng nội dung lồng bên trong bị bỏ đi. Chỉ ra "Body" là bỏ quên title. Không có `[object Object]` vì React dựng element thành giao diện chứ không đổi thành chuỗi.',
    { code: `
function Card({ title, children }) {
  return <section><h2>{title}</h2>{children}</section>;
}
<Card title="T"><p>Body</p></Card>` }),
  q('Which statement about props is true?',
    ['Props are shared values a child may edit to update its parent', 'Props are immutable inputs that a parent passes to a child', 'Props are HTML attributes, so a child receives them as strings', 'Props are internal values a component changes with a setter'],
    1,
    'Data flows down from parent to child through props, and the child must not modify them. To change data, the parent passes a callback such as `onDelete={handleDelete}` and the child calls it. Editing props in the child breaks this one-way flow and does not properly update the parent. Props can hold numbers, objects and functions, not just strings. Internal values changed with a setter are state, not props.|||Dữ liệu đi từ cha xuống con qua props, và component con không được sửa chúng. Muốn đổi dữ liệu, cha truyền xuống một hàm callback như `onDelete={handleDelete}` để con gọi. Con tự sửa props sẽ phá luồng một chiều và không cập nhật cha đúng cách. Props có thể là số, object hay hàm, không chỉ là chuỗi. Giá trị nội bộ được đổi bằng setter là state, không phải props.'),
  q('Which PropTypes declaration requires items to be an array of numbers?',
    ['items: PropTypes.array(PropTypes.number).isRequired', 'items: PropTypes.arrayOf(PropTypes.number).isRequired', 'items: PropTypes.objectOf(PropTypes.number).isRequired', 'items: [PropTypes.number].isRequired'],
    1,
    '`PropTypes.arrayOf(type)` checks that the value is an array and validates each element, and `.isRequired` also warns when the prop is missing. `PropTypes.array` is a ready-made validator for any array, so it cannot be called with an element type. A literal array is not a validator. `objectOf` checks the values of an object, so an array does not pass it. These runtime checks apply up to React 18.|||`PropTypes.arrayOf(kiểu)` kiểm tra giá trị là mảng và xét từng phần tử, còn `.isRequired` cảnh báo thêm khi thiếu prop. `PropTypes.array` là bộ kiểm tra có sẵn cho mảng bất kỳ, không gọi như hàm với kiểu phần tử được. Một mảng viết trực tiếp không phải là bộ kiểm tra. `objectOf` kiểm các giá trị của một object, nên truyền mảng vào sẽ không đạt. Các kiểm tra lúc chạy này có tác dụng đến React 18.'),

  /* — Events (3) — */
  q('StrictMode is off. The user clicks the button twice. How many times has handle run in total?',
    ['0', '1', '2', '3'],
    1,
    'onClick={handle()} calls handle during render and passes its return value, undefined, as the click handler, so it runs once on the single render (StrictMode off) and clicks do nothing. 0 overlooks the call made while rendering. 2 counts one run per click, but no function is attached to the button. 3 adds the two clicks to the render call. To run it on each click, write onClick={handle}.|||onClick={handle()} gọi handle ngay lúc render và truyền giá trị trả về là undefined làm trình xử lý click, nên handle chạy một lần ở lần render duy nhất (không bật StrictMode), còn bấm nút không có tác dụng. Số 0 bỏ sót lời gọi lúc render. Số 2 tính mỗi lần bấm là một lần chạy, nhưng nút không được gắn hàm nào. Số 3 cộng hai lần bấm vào lời gọi lúc render. Muốn chạy mỗi khi bấm, hãy viết onClick={handle}.',
    { code: `
function Go() {
  const handle = () => console.log("clicked");
  return <button onClick={handle()}>Go</button>;
}` }),
  q('How do you pass the id of an item to a remove handler when its button is clicked?',
    ['<button onClick={remove(item.id)}>', '<button onClick={() => remove(item.id)}>', '<button onClick="remove(item.id)">', '<button onclick={remove} id={item.id}>'],
    1,
    'The arrow function is what React stores as the handler, so remove(item.id) runs when the button is clicked. remove.bind(null, item.id) also works. onClick={remove(item.id)} calls remove during the render and passes its result as the handler. A string such as "remove(item.id)" is not accepted, because React expects a function. onclick is misspelled, since React uses onClick, and setting id on the button does not pass item.id to remove.|||React lưu arrow function làm trình xử lý, nên remove(item.id) chạy khi nút được bấm. Dùng remove.bind(null, item.id) cũng được. onClick={remove(item.id)} gọi remove ngay lúc render và truyền kết quả làm trình xử lý. Chuỗi "remove(item.id)" không dùng được, vì React cần một hàm. onclick viết sai tên, do React dùng onClick, và đặt id lên button cũng không truyền item.id vào remove.'),
  q('Why does a form submit handler in React usually start with e.preventDefault()?',
    ['To stop React from re-rendering the component while the form is submitted', 'To stop the browser from reloading the page when the form is submitted', 'To stop the submit event from bubbling up to the parent elements of the form', 'To turn on the browser\'s built-in validation before React handles the data'],
    1,
    'A submit event has a default action: the browser sends the form and loads a page, which wipes the app\'s state. preventDefault() cancels that action so React can handle the data itself. It does not control React re-rendering. Stopping the event from bubbling to parents is the job of stopPropagation(). It also does not switch on any validation, which comes from input attributes or your own code.|||Sự kiện submit có hành động mặc định: trình duyệt gửi form và tải trang, làm mất sạch state của ứng dụng. preventDefault() huỷ hành động đó để React tự xử lý dữ liệu. Nó không điều khiển việc React render lại. Ngăn sự kiện nổi bọt lên phần tử cha là việc của stopPropagation(). Nó cũng không bật kiểm tra dữ liệu nào, việc này đến từ thuộc tính của input hoặc code của bạn.'),

  /* — Context (2) — */
  q('What text is rendered?',
    ['darkdark', 'lightdark', 'lightlight', 'darklight'],
    1,
    'useContext reads the value of the nearest matching Provider above the component. The first ThemeLabel has no Provider above it, so it gets the default "light" from createContext without any error. The second one sits inside the Provider and gets "dark", so the text is lightdark. darkdark wrongly lets the Provider affect a component outside it. lightlight ignores the Provider value. darklight swaps the two results.|||useContext đọc value của Provider tương ứng gần nhất phía trên component. ThemeLabel đầu tiên không có Provider phía trên nên nhận giá trị mặc định "light" của createContext và không báo lỗi. Cái thứ hai nằm trong Provider nên nhận "dark", vì vậy kết quả là lightdark. darkdark cho rằng Provider tác động cả component bên ngoài nó. lightlight bỏ qua value của Provider. darklight thì đảo ngược hai kết quả.',
    { code: `
const ThemeContext = createContext("light");
function ThemeLabel() {
  const theme = useContext(ThemeContext);
  return <p>{theme}</p>;
}
<>
  <ThemeLabel />
  <ThemeContext.Provider value="dark">
    <ThemeLabel />
  </ThemeContext.Provider>
</>` }),
  q('What problem does the Context API mainly solve?',
    ['Keeping server data cached so components do not fetch it again', 'Passing props through many middle components that do not use them', 'Re-rendering child components when their props have not changed', 'Sharing stateful logic between components without copying code'],
    1,
    'Context mainly solves prop drilling. A Provider holds shared data such as the theme, the logged-in user or the cart, and deep components read it directly. Caching server data is the job of a data-fetching library or your own cache. Skipping re-renders when props are unchanged is what React.memo does. Reusing stateful logic without copying code is the purpose of custom hooks.|||Context chủ yếu giải quyết prop drilling, tức là truyền props qua nhiều tầng trung gian không dùng đến. Provider giữ dữ liệu dùng chung như theme, người đăng nhập hay giỏ hàng, và component nằm sâu đọc thẳng từ đó. Cache dữ liệu server là việc của thư viện fetch dữ liệu hoặc cache tự viết. Bỏ qua render lại khi props không đổi là việc của React.memo. Dùng lại logic có state là mục đích của custom hook.'),

  /* — Hooks (6) — */
  q('count starts at 0. What is displayed after clicking f once, and then g once?',
    ['3, then 6', '1, then 4', '1, then 2', '3, then 4'],
    1,
    'In f all three calls read the same snapshot count = 0, so the result is 1. In g the updater form c => c + 1 queues three increments: 1 → 4.|||Trong f cả ba lần gọi đều đọc cùng ảnh chụp count = 0 nên ra 1. Trong g dạng hàm c => c + 1 xếp hàng ba lần cộng: 1 → 4.',
    { code: `
const [count, setCount] = useState(0);
const f = () => { setCount(count + 1); setCount(count + 1); setCount(count + 1); };
const g = () => { setCount((c) => c + 1); setCount((c) => c + 1); setCount((c) => c + 1); };` }),
  q('StrictMode is off. Button "t" updates t and button "n" updates n. The user clicks "t" twice and then "n" once. How many times has the effect run in total?',
    ['1', '2', '3', '4'],
    1,
    'With StrictMode off, the effect runs once after the first render and again only when n changes, so one click on "n" brings the total to 2. Clicking "t" re-renders the component, but t is not in the dependency array [n]. 1 counts only the run after the first render and forgets the change to n. 3 counts one run per click and forgets the first render. 4 counts every render, which is what happens without a dependency array.|||Khi không bật StrictMode, effect chạy một lần sau lần render đầu và chỉ chạy lại khi n đổi, nên một lần bấm "n" đưa tổng lên 2. Bấm "t" làm component render lại, nhưng t không nằm trong mảng phụ thuộc [n]. Số 1 chỉ tính lượt chạy sau lần render đầu mà quên lần n đổi. Số 3 tính mỗi lần bấm là một lượt chạy và quên lần render đầu. Số 4 đếm mọi lần render, đó là trường hợp không có mảng phụ thuộc.',
    { code: `
const [n, setN] = useState(0);
const [t, setT] = useState("");
useEffect(() => {
  console.log("effect");
}, [n]);` }),
  q('StrictMode is off. The component renders, re-renders once, then unmounts. What is logged?',
    ['render, effect, render, effect, cleanup', 'render, effect, render, cleanup, effect, cleanup', 'render, effect, render, effect, cleanup, cleanup', 'render, effect, cleanup, render, effect, cleanup'],
    1,
    'The effect has no dependency array, so it runs after every render. On the re-render, React renders first, then calls the previous cleanup, then runs the new effect. Unmounting calls the last cleanup. The sequence with one cleanup forgets the cleanup before the re-run. Putting cleanup before the second render gets the timing wrong. Two cleanups at the very end wrongly assumes they are saved up until unmount.|||Effect không có mảng phụ thuộc nên chạy sau mỗi lần render. Khi render lại, React render trước, rồi gọi cleanup của lần trước, rồi mới chạy effect mới. Khi gỡ component thì gọi cleanup cuối cùng. Chuỗi chỉ có một cleanup đã quên cleanup trước khi chạy lại. Đặt cleanup trước lần render thứ hai là sai thời điểm. Hai cleanup dồn ở cuối là nhầm rằng cleanup được để dành đến lúc gỡ component.',
    { code: `
function Timer() {
  console.log("render");
  useEffect(() => {
    console.log("effect");
    return () => console.log("cleanup");
  });
  return null;
}` }),
  q('Which code breaks the Rules of Hooks?',
    ['Calling useState(0) above an if (!user) return null', 'Calling useEffect inside if (isLoggedIn) { … }', 'Calling useFetch(url) at the top level of a component', 'Calling useContext(Theme) inside a custom useTheme()'],
    1,
    'Hooks must be called in the same order on every render, so they cannot sit inside conditions, loops or nested functions. A useEffect inside an if may be skipped on some renders; put the condition inside the effect instead. A useState placed above an early return still runs every time. A custom hook such as useFetch is fine at the top level of a component. A custom hook is also allowed to call useContext.|||Hook phải được gọi theo cùng thứ tự ở mọi lần render, nên không đặt trong điều kiện, vòng lặp hay hàm lồng. useEffect nằm trong if có thể bị bỏ qua ở một số lần render; hãy đưa điều kiện vào bên trong effect. useState đặt phía trên lệnh return sớm vẫn chạy ở mọi lần. Custom hook như useFetch gọi ở cấp cao nhất của component là hợp lệ. Custom hook cũng được phép gọi useContext.'),
  q('When is useReducer a better choice than useState?',
    ['When several distant components need to read the same value', 'When several related fields change through many kinds of actions', 'When the state has to be fetched from a server after mounting', 'When a value must change without re-rendering the component'],
    1,
    'useReducer gathers the update logic in a pure function (state, action) => newState. That is easier to read and test when related fields are updated in many ways. Letting distant components read one value is what Context is for. Fetching after mounting is usually done in an effect, and a reducer must not fetch. A value that changes without causing a re-render belongs in useRef.|||useReducer gom logic cập nhật vào một hàm thuần (state, action) => state mới. Cách này dễ đọc và dễ test khi nhiều trường liên quan được cập nhật theo nhiều kiểu. Cho các component ở xa nhau đọc chung một giá trị là việc của Context. Fetch sau khi mount thường làm trong effect, còn reducer không được fetch. Giá trị thay đổi mà không gây render lại thì nên để trong useRef.'),
  q('Which statement about custom hooks is true?',
    ['Their names start with "use" and they can call other hooks', 'Their return value has to be JSX, unlike React\'s built-in hooks', 'Their state is one copy shared by components calling the hooks', 'Their calls to other hooks belong inside class components'],
    0,
    'A custom hook is a function named useXxx that reuses stateful logic, and it can call other hooks. It can return any data or functions that are useful, so JSX is not required. Each component that calls it gets its own independent state, which means the logic is shared but the state is not. Hooks cannot be called inside class components or their methods.|||Custom hook là hàm tên useXxx dùng để tái sử dụng logic có state, và nó được gọi các hook khác. Nó có thể trả về dữ liệu hay hàm tuỳ nhu cầu, nên không bắt buộc trả về JSX. Mỗi component gọi nó có state riêng, độc lập, nghĩa là thứ dùng chung là logic chứ không phải state. Hook không gọi được bên trong class component hay các method của class.'),

  /* — Router (5) — */
  q('The URL is /about. What is displayed (React Router v6)?',
    ['Home', 'About', 'HomeAbout', 'Nothing'],
    1,
    'In v6, <Routes> renders only the best match and "/" does not match "/about" because matching is exact by default.|||Ở v6, <Routes> chỉ render route khớp nhất, và "/" không khớp "/about" vì mặc định khớp chính xác.',
    { code: `
<Routes>
  <Route path="/" element={<p>Home</p>} />
  <Route path="/about" element={<p>About</p>} />
</Routes>` }),
  q('Which React Router v6 component replaced <Switch> from v5?',
    ['<Router>', '<Routes>', '<Outlet>', '<Redirect>'],
    1,
    'In v6, <Routes> takes the place of <Switch>: it looks through its child routes and renders the best match, with each route written as element={<X />}. <Router> provides the routing context to the app and does not choose among routes. <Outlet> marks where a parent route displays its child route. <Redirect> was a v5 component for redirecting, and v6 replaced it with <Navigate />.|||Ở v6, <Routes> thay cho <Switch>: nó xét các route con và hiển thị route khớp nhất, mỗi route viết theo dạng element={<X />}. <Router> cung cấp ngữ cảnh định tuyến cho ứng dụng, không làm việc chọn route. <Outlet> đánh dấu vị trí để route cha hiển thị route con. <Redirect> là component chuyển hướng của v5, và v6 đã thay nó bằng <Navigate />.'),
  q('Why should you use <Link to="/cart"> instead of <a href="/cart"> inside a React Router app?',
    ['Link fetches the new HTML page in the background, so it shows faster', 'Link changes the URL without reloading the page, so state is kept', 'Link saves the app state to localStorage before it loads the new page', 'Link reloads the page through React Router, then restores the state'],
    1,
    'A plain anchor makes the browser request a new document, which restarts the single-page app and loses its state. Link updates the history instead, and React renders the matching route in the same page. It does not fetch a new HTML page in the background. It does not reload and then restore the state either. It also saves nothing to localStorage; you would have to write that yourself.|||Thẻ a thường khiến trình duyệt tải một tài liệu mới, làm SPA khởi động lại và mất state. Link thì cập nhật lịch sử, rồi React render route tương ứng ngay trong trang hiện tại. Nó không tải ngầm một trang HTML mới. Nó cũng không tải lại trang rồi khôi phục state. Nó không lưu gì vào localStorage, muốn lưu thì bạn phải tự viết.'),
  q('What does navigate(-1) do, where navigate comes from useNavigate()?',
    ['Goes up one level in the URL path, to the parent route', 'Goes back one entry in the history, like the Back button', 'Goes to the first route and clears the history stack', 'Reloads the current route and resets its local state'],
    1,
    'navigate accepts either a path or a number of steps in the history. -1 moves back one entry, like the browser Back button, and 1 moves forward. It does not go to the parent route, since the previous history entry can be any page; a relative path such as ".." is used for the parent. A negative number does not clear the history, and it does not reload the current route or reset its state.|||navigate nhận đường dẫn hoặc số bước trong lịch sử. -1 lùi một mục, giống nút Back của trình duyệt, còn 1 tiến tới. Nó không đi lên route cha, vì mục trước đó trong lịch sử có thể là trang bất kỳ; muốn lên cha thì dùng đường dẫn tương đối như "..". Số âm không xoá lịch sử, cũng không tải lại route hiện tại hay đặt lại state của nó.'),
  q('In a detail page, products are loaded from the API (ids are numbers). Why does find return undefined?',
    ['find() returns a list of matches, so you must read result[0]', 'useParams() returns id as a string ("2"), and "2" === 2 is false', 'useParams() reads ?id=2, so for /products/2 id is undefined', 'useParams() is async, so id is still a Promise ("pending") here'],
    1,
    'Values from useParams() are strings, while the product ids are numbers. Strict equality never matches a string with a number, so find returns undefined. Use p.id === Number(id) or String(p.id) === id. find returns the first matching element, not a list. useParams is synchronous and returns no Promise. It reads route segments such as :id, while the query string ?id=2 is read with useSearchParams.|||Giá trị từ useParams() là chuỗi, còn id sản phẩm là số. So sánh nghiêm ngặt không khớp chuỗi với số, nên find trả về undefined. Hãy viết p.id === Number(id) hoặc String(p.id) === id. find trả về phần tử khớp đầu tiên, không phải một danh sách. useParams chạy đồng bộ, không trả về Promise. Nó đọc đoạn đường dẫn như :id, còn query string ?id=2 thì đọc bằng useSearchParams.',
    { code: `
const { id } = useParams();   // URL: /products/2
const product = products.find((p) => p.id === id);
// products = [{ id: 1, ... }, { id: 2, ... }]` }),

  /* — lazy & Suspense (3) — */
  q('Which code correctly lazy-loads Settings and shows a fallback while it loads?',
    ['import Settings from "./Settings"; <Suspense fallback={<p>Loading...</p>}><Settings /></Suspense>', 'const Settings = lazy(() => import("./Settings")); <Suspense fallback={<p>Loading...</p>}><Settings /></Suspense>', 'const [Settings] = useState(() => import("./Settings")); {Settings ? <Settings /> : <p>Loading...</p>}', 'const Settings = lazy("./Settings"); <Suspense loading={<p>Loading...</p>}><Settings /></Suspense>'],
    1,
    '`lazy` takes a function that returns a dynamic import, and the lazy component is rendered inside a Suspense boundary whose `fallback` shows while it loads. A static import loads Settings up front, so nothing is lazy-loaded. Putting `import()` in `useState` stores a Promise, not a component. `lazy` does not accept a path string, and Suspense uses `fallback`, not `loading`.|||`lazy` nhận một hàm trả về import động, và component lazy được render bên trong Suspense, với `fallback` hiện ra trong lúc tải. Import tĩnh nạp Settings ngay từ đầu nên không có gì được lazy-load. Đặt `import()` vào `useState` là lưu một Promise, không phải component. `lazy` không nhận chuỗi đường dẫn, và Suspense dùng prop `fallback` chứ không phải `loading`.'),
  q('When is the Suspense fallback displayed?',
    ['While a child is still fetching data inside its useEffect hook', 'While a child that suspends, such as a lazy one, is still loading', 'While a child is re-rendering because its state has changed', 'After a child has thrown an error while it was being rendered'],
    1,
    'Suspense shows the fallback in place of the suspended subtree until it is ready, for example while the code of a lazy component is downloading. Fetching inside useEffect does not suspend the component, so Suspense does not notice it. An ordinary re-render after a state change does not suspend anything either. Rendering errors are handled by an Error Boundary, not by the Suspense fallback.|||Suspense hiện fallback thay cho cây con đang bị treo (suspend) tới khi nó sẵn sàng, ví dụ lúc mã của component lazy còn đang tải. Fetch bên trong useEffect không làm component suspend nên Suspense không nhận biết được. Re-render bình thường do state đổi cũng không làm treo gì cả. Lỗi khi render do Error Boundary xử lý, không phải fallback của Suspense.'),
  q('What is the main benefit of code splitting with React.lazy?',
    ['Less total code in the app, so the entire build gets smaller', 'A smaller initial bundle, so the first page loads faster', 'Cached API responses in chunks, so fewer requests are sent', 'Fewer component re-renders, so state updates run faster'],
    1,
    'Code splitting moves some code into separate chunks that are downloaded when needed, so the first load has less to fetch. Code for screens the user never visits may never be downloaded. It does not reduce the total amount of code in the app, it just splits it. React.lazy does not cache API responses, and it does not reduce how often components re-render.|||Code splitting tách một phần mã thành các chunk riêng, khi nào cần mới tải, nên lần tải đầu phải tải ít hơn. Mã của màn hình người dùng không bao giờ mở có thể không cần tải. Nó không làm giảm tổng lượng mã của ứng dụng mà chỉ chia nhỏ ra. React.lazy cũng không cache phản hồi API và không làm component re-render ít đi.'),

  /* — Client-server (5) — */
  q('What is the total printed?',
    ['15', '25', '35', 'NaN'],
    2,
    'reduce starts from 0 and adds price × qty for each line: 10×2 + 5×3 = 35. Forgetting the initial value 0 is a common bug with arrays of objects.|||reduce bắt đầu từ 0 và cộng giá × số lượng từng dòng: 10×2 + 5×3 = 35. Quên giá trị khởi đầu 0 là lỗi hay gặp với mảng object.',
    { code: `
const cart = [{ price: 10, qty: 2 }, { price: 5, qty: 3 }];
console.log(cart.reduce((sum, i) => sum + i.price * i.qty, 0));` }),
  q('Which statement about axios compared with fetch is true?',
    ['fetch parses JSON into response.body and rejects on non-2xx statuses', 'axios parses JSON into response.data and rejects on non-2xx statuses', 'axios resolves on a 404 or 500 status, so you check response.ok first', 'axios returns the same Response as fetch, so you call response.json()'],
    1,
    'axios parses JSON into response.data and by default rejects the promise on non-2xx statuses. With fetch you call res.json() and check res.ok yourself. fetch does not parse the body automatically and does not reject just because the status is 404 or 500. axios does reject on those statuses by default. It also returns its own response object, so you read response.data rather than calling response.json().|||axios tự parse JSON vào response.data và mặc định reject promise khi status không thuộc 2xx. Với fetch, bạn phải tự gọi res.json() và kiểm tra res.ok. fetch không tự parse body và không reject chỉ vì status là 404 hay 500. axios thì mặc định reject với các status đó. axios cũng trả về object response riêng, nên bạn đọc response.data chứ không gọi response.json().'),
  q('What does the HTTP status code 500 indicate?',
    ['The server could not find that resource', 'The client has no permission for this', 'An internal error happened on the server', 'The client sent a badly formed request'],
    2,
    '500 Internal Server Error means the server hit a problem while handling the request. 5xx codes are server errors, while 4xx codes are client errors. A resource that cannot be found is 404. A client without permission gets 403, and 401 means the client is not authenticated. A badly formed request is 400.|||500 Internal Server Error nghĩa là server gặp sự cố khi xử lý request. Mã 5xx là lỗi phía server, còn mã 4xx là lỗi phía client. Không tìm thấy tài nguyên là 404. Client không có quyền nhận 403, còn 401 là client chưa xác thực. Request sai định dạng là 400.'),
  q('Which request follows REST conventions to delete product 5?',
    ['GET /delete?id=5', 'POST /delete/5', 'DELETE /products/5', 'DELETE /products'],
    2,
    'REST uses nouns for resources, such as /products/5, and HTTP methods for actions: GET reads, POST creates, PUT or PATCH updates, DELETE removes. GET /delete?id=5 puts the action in the URL and uses a read method to change data. POST /delete/5 also names an action instead of the resource. DELETE /products targets the whole collection and does not identify product 5.|||REST dùng danh từ cho tài nguyên, như /products/5, và phương thức HTTP cho hành động: GET đọc, POST tạo, PUT hoặc PATCH sửa, DELETE xoá. GET /delete?id=5 đưa hành động vào URL và dùng phương thức đọc để thay đổi dữ liệu. POST /delete/5 cũng đặt tên theo hành động thay vì tài nguyên. DELETE /products nhắm vào cả tập hợp và không chỉ ra sản phẩm 5.'),
  q('Which code handles a failed request correctly with async/await?',
    ['const res = await axios.get(url); if (!res.ok) { setError(res.statusText); } else { setData(res.data); }', 'try { const res = await axios.get(url); setData(res.data); } catch (err) { setError(err.message); }', 'try { axios.get(url).then(res => { setData(res.data); }); } catch (err) { setError(err.message); }', 'const [res, err] = await axios.get(url); if (err) { setError(err.message); } else { setData(res.data); }'],
    1,
    'When an awaited promise rejects, `await` throws, so try/catch can handle the error. Checking `res.ok` is the fetch style: axios responses have no `ok` field, and a failed request throws before that line. axios also does not return a `[res, err]` pair. Calling `.then` without `await` lets the try block finish before the request does, so `catch` does not receive the rejection.|||Khi promise được await bị reject, `await` sẽ ném lỗi nên try/catch xử lý được. Kiểm tra `res.ok` là kiểu của fetch: response của axios không có trường `ok`, và request lỗi đã ném ra trước dòng đó. axios cũng không trả về cặp `[res, err]`. Gọi `.then` mà không `await` khiến khối try chạy xong trước request, nên `catch` không nhận được lỗi reject.'),

  /* — Redux (4) — */
  q('What is the purpose of middleware such as redux-thunk in a Redux application?',
    ['To let reducers await API calls before they return the new state', 'To run side effects such as API calls between dispatch and reducer', 'To replace reducers, so that async functions can update state directly', 'To save the store to localStorage so the data survives a page reload'],
    1,
    'Middleware wraps dispatch, so it can run logic such as API calls or logging before an action reaches the reducer. redux-thunk lets you dispatch a function that does async work and then dispatches plain actions. Reducers stay synchronous and pure, so they do not await API calls. Thunk does not replace reducers, which still compute the new state. It also does not persist the store to localStorage by itself.|||Middleware bọc quanh dispatch, nên có thể chạy logic như gọi API hay ghi log trước khi action tới reducer. redux-thunk cho phép dispatch một hàm làm việc bất đồng bộ rồi dispatch các action thường. Reducer vẫn phải đồng bộ và thuần, nên không await API. Thunk không thay thế reducer, state mới vẫn do reducer tính. Nó cũng không tự lưu store vào localStorage.'),
  q('What is store.getState().counter.value after both dispatches?',
    ['5', '3', '8', 'NaN'],
    2,
    'Each dispatch runs the reducer with `action.payload`, and the value accumulates: 0 + 5 + 3 = 8. The reducer is mounted under the key `counter` in `configureStore`. 3 would be the result if the second dispatch overwrote the value, but the reducer uses `+=`. 5 would mean the second dispatch had no effect. NaN would appear if the payload were missing, but the action creator puts the argument into `action.payload`.|||Mỗi lần dispatch chạy reducer với `action.payload` và giá trị được cộng dồn: 0 + 5 + 3 = 8. Reducer được gắn dưới khoá `counter` trong `configureStore`. Ra 3 là khi lần dispatch thứ hai ghi đè giá trị, nhưng reducer dùng `+=`. Ra 5 nghĩa là lần dispatch thứ hai không có tác dụng. NaN xuất hiện nếu thiếu payload, nhưng action creator đã đưa đối số vào `action.payload`.',
    { code: `
const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    incrementByAmount: (state, action) => { state.value += action.payload; },
  },
});
const store = configureStore({ reducer: { counter: counterSlice.reducer } });
store.dispatch(counterSlice.actions.incrementByAmount(5));
store.dispatch(counterSlice.actions.incrementByAmount(3));` }),
  q('Which of the following must NOT be done inside a Redux reducer?',
    ['Returning a new state object', 'Reading action.payload', 'Calling an API or Math.random()', 'Using a switch on action.type'],
    2,
    'Reducers must be pure: the same state and action always give the same result, with no side effects. Async work belongs in thunks.|||Reducer phải thuần: cùng state và action luôn cho cùng kết quả, không có side effect. Việc bất đồng bộ đặt trong thunk.'),
  q('(Choose 2 answers) Which hooks from react-redux connect a function component to the store?',
    ['useSelector', 'useDispatch', 'useReducer', 'useStore("cart")'],
    0,
    'useSelector reads data and subscribes to changes; useDispatch returns dispatch to send actions. useReducer is React local state, not Redux.|||useSelector đọc dữ liệu và theo dõi thay đổi; useDispatch trả về dispatch để gửi action. useReducer là state cục bộ của React, không phải Redux.',
    { correctIndexes: [0, 1] }),

  /* — Next.js (2) — */
  q('Which command creates a new Next.js project?',
    ['npm install next@latest my-app', 'npx create-next-app@latest my-app', 'npm create react-app@latest my-app --next', 'npx next@latest init my-app'],
    1,
    'npx runs the create-next-app tool, which scaffolds the project in the my-app folder and can ask about TypeScript, ESLint, Tailwind and the App Router. npm install adds packages as dependencies and does not scaffold a project. The react-app initializer creates a Create React App project, and a --next flag does not turn it into Next.js. The next CLI has no init command for creating a project.|||npx chạy công cụ create-next-app để dựng khung dự án trong thư mục my-app, và có thể hỏi bạn về TypeScript, ESLint, Tailwind và App Router. npm install thêm package làm dependency, không dựng khung dự án. Trình khởi tạo react-app tạo dự án Create React App, thêm cờ --next cũng không biến nó thành Next.js. CLI của next không có lệnh init để tạo dự án.'),
  q('How does server-side rendering in Next.js mainly benefit a public website?',
    ['Components run on the server, which removes the need for any JavaScript in the browser', 'Pages arrive with content in the HTML, which helps search indexing and first paint', 'Pages are stored in the browser, which avoids fresh requests on later visits', 'Pages become interactive on arrival, which lets people click before scripts load'],
    1,
    'With SSR the server sends HTML that already contains the content. Search engines can read it for indexing, and users see it before the JavaScript finishes loading. Browser JavaScript is still needed for hydration and interactive features. Seeing the page early does not mean it is interactive, because event handlers work after hydration. Storing pages in the browser for later visits is caching, a separate mechanism from SSR.|||Với SSR, server gửi về HTML đã có sẵn nội dung. Máy tìm kiếm đọc được để lập chỉ mục, còn người dùng thấy nội dung trước khi JavaScript tải xong. Trình duyệt vẫn cần JavaScript để hydration và chạy các phần tương tác. Thấy trang sớm chưa có nghĩa là bấm được ngay, vì các trình xử lý sự kiện hoạt động sau khi hydration. Lưu trang trong trình duyệt cho lần truy cập sau là caching, một cơ chế khác với SSR.'),
];

export default { ch9, ch10, ch11, ch12, a1, a2, a3, tongHop };
