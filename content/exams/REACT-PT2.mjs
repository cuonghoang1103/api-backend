import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "react",
 "ten": [
  "React",
  "React"
 ],
 "ngon": "javascript",
 "may": [
  "Plain JavaScript on Node 22, no packages. Only the logic behind React components is assessed, with no JSX or DOM",
  "JavaScript thuần trên Node 22, không dùng gói ngoài. Chỉ chấm logic của component React, không chạy JSX hay DOM"
 ],
 "duoi": ".js",
 "lenh": "node Q1.js",
 "loai": "PT",
 "thuTu": 2,
 "ma": "PT2",
 "tu": 5,
 "den": 9,
 "tenEn": "React · Shared state, data and testing",
 "tenVi": "React · State dùng chung, dữ liệu và test",
 "moTaEn": "Chapter 5 – Chapter 9. 30 multiple-choice questions and two coding tasks. Plain JavaScript on Node 22, no packages. Only the logic behind React components is assessed, with no JSX or DOM",
 "moTaVi": "Chương 5 – Chương 9. 30 câu trắc nghiệm và hai bài lập trình. JavaScript thuần trên Node 22, không dùng gói ngoài. Chỉ chấm logic của component React, không chạy JSX hay DOM",
 "cau": [
  {
   "ch": 5,
   "nguon": "rx-5-1-context",
   "en": "<code>ThemeBadge</code> shows only the theme but renders on every keystroke in the search box. Which change stops that?<pre><code>&lt;AppContext value={{ theme, query, setQuery }}&gt;\n  &lt;SearchBox /&gt;\n  &lt;ThemeBadge /&gt;   {/* const { theme } = useContext(AppContext) */}\n&lt;/AppContext&gt;</code></pre>",
   "vi": "<code>ThemeBadge</code> chỉ hiện giao diện sáng hay tối, vậy mà render ở mỗi phím gõ trong ô tìm kiếm. Thay đổi nào chặn được?<pre><code>&lt;AppContext value={{ theme, query, setQuery }}&gt;\n  &lt;SearchBox /&gt;\n  &lt;ThemeBadge /&gt;   {/* const { theme } = useContext(AppContext) */}\n&lt;/AppContext&gt;</code></pre>",
   "pa": [
    [
     "Put <code>theme</code> into a context of its own",
     "Đưa <code>theme</code> vào một context riêng"
    ],
    [
     "Wrap <code>ThemeBadge</code> in <code>memo</code>",
     "Bọc <code>ThemeBadge</code> trong <code>memo</code>"
    ],
    [
     "Build the value with <code>useMemo</code>, depending on all three fields",
     "Tạo value bằng <code>useMemo</code>, phụ thuộc cả ba trường"
    ],
    [
     "Read <code>useContext(AppContext).theme</code> without destructuring",
     "Đọc <code>useContext(AppContext).theme</code> mà không tách object"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A component that reads a context renders again whenever the value of that context changes, whichever field it uses. A <code>ThemeContext</code> with the plain string changes only when the theme changes.<br>• <code>memo</code> compares props. Context reaches the component past the props, so <code>memo</code> cannot stop it.<br>• <code>useMemo</code> helps when the provider renders for unrelated reasons. Here <code>query</code> itself changes with each key, so a new object is built each time.<br>• Destructuring or not is only spelling. React does not see which field you read.<br>Libraries with selectors, such as Zustand, solve this differently: a component subscribes to one part of the store.",
   "gtVi": "Component đọc một context sẽ render lại mỗi khi giá trị của context đó đổi, dù nó dùng trường nào. Một <code>ThemeContext</code> chứa chuỗi đơn giản thì chỉ đổi khi giao diện đổi.<br>• <code>memo</code> so props. Context tới component theo đường khác, không qua props, nên <code>memo</code> không cản được.<br>• <code>useMemo</code> có ích khi provider render vì lý do không liên quan. Ở đây chính <code>query</code> đổi theo từng phím, nên lần nào cũng có object mới.<br>• Tách object hay không chỉ là cách viết. React không thấy bạn đọc trường nào.<br>Thư viện có selector như Zustand giải quyết cách khác: component chỉ đăng ký theo dõi một phần của kho."
  },
  {
   "ch": 5,
   "nguon": "rx-5-2-reducer",
   "en": "A reducer must ignore a slot that is already chosen, without causing a needless render. What goes in the marked place?<pre><code>case \"choose\":\n  if (state.slots.includes(action.slot)) /* ? */\n  return { ...state, slots: [...state.slots, action.slot] };</code></pre>",
   "vi": "Reducer phải bỏ qua khung giờ đã được chọn, và không gây render thừa. Chỗ đánh dấu viết gì?<pre><code>case \"choose\":\n  if (state.slots.includes(action.slot)) /* ? */\n  return { ...state, slots: [...state.slots, action.slot] };</code></pre>",
   "pa": [
    [
     "<code>return state;</code>",
     "<code>return state;</code>"
    ],
    [
     "<code>return { ...state };</code>",
     "<code>return { ...state };</code>"
    ],
    [
     "<code>return;</code>",
     "<code>return;</code>"
    ],
    [
     "<code>return {};</code>",
     "<code>return {};</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Returning the same object tells React that nothing has changed, and it can stop there. Anything downstream that compares references stays quiet as well.<br>• <code>{ ...state }</code> has the same content but a new identity. Everything that depends on <code>state</code> renders for nothing. Many people believe that a reducer must always return a copy; it must return a copy when something <b>changes</b>.<br>• A bare <code>return</code> gives <code>undefined</code>, and the next line that reads <code>state.slots</code> crashes.<br>• An empty object deletes the whole state.<br>Interview point: a reducer never modifies the old state, but handing the old state back is perfectly fine.",
   "gtVi": "Trả về chính object cũ là báo cho React rằng không có gì đổi, và nó dừng được ở đó. Những chỗ phía sau so theo tham chiếu cũng đứng yên.<br>• <code>{ ...state }</code> cùng nội dung nhưng là object mới. Mọi thứ phụ thuộc <code>state</code> sẽ render vô ích. Nhiều người tin reducer luôn phải trả bản chép; nó phải trả bản chép khi có gì đó <b>thay đổi</b>.<br>• <code>return</code> trơn cho <code>undefined</code>, và dòng kế tiếp đọc <code>state.slots</code> sẽ sập.<br>• Object rỗng là xoá sạch state.<br>Ý để nói khi phỏng vấn: reducer không bao giờ sửa state cũ, nhưng trả lại state cũ thì hoàn toàn được."
  },
  {
   "ch": 5,
   "nguon": "rx-5-3-zustand",
   "en": "A Zustand store with <code>persist</code> holds <code>theme</code>, <code>language</code> and <code>saving</code>. A user closes the tab while a save is running. The next day the page says \"Saving…\" and never stops. Which option of <code>persist</code> fixes this?",
   "vi": "Một store Zustand dùng <code>persist</code> chứa <code>theme</code>, <code>language</code> và <code>saving</code>. Người dùng đóng tab lúc đang lưu. Hôm sau trang ghi \"Đang lưu…\" và không bao giờ dừng. Tuỳ chọn nào của <code>persist</code> sửa được?",
   "pa": [
    [
     "<code>partialize: s =&gt; ({ theme: s.theme, language: s.language })</code>",
     "<code>partialize: s =&gt; ({ theme: s.theme, language: s.language })</code>"
    ],
    [
     "<code>partialize: s =&gt; ({ ...s, saving: s.saving === true })</code>",
     "<code>partialize: s =&gt; ({ ...s, saving: s.saving === true })</code>"
    ],
    [
     "<code>merge: (saved, current) =&gt; ({ ...current, ...saved })</code>",
     "<code>merge: (saved, current) =&gt; ({ ...current, ...saved })</code>"
    ],
    [
     "<code>storage: createJSONStorage(() =&gt; sessionStorage)</code>",
     "<code>storage: createJSONStorage(() =&gt; sessionStorage)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>saving</code> describes a request that belonged to yesterday's page. That request is gone, so nobody will ever set the flag back. <code>partialize</code> chooses what is written to the storage, and only the two preferences are worth keeping.<br>• <code>s.saving === true</code> still writes <code>true</code>.<br>• <code>merge</code> is what <code>persist</code> does anyway: the saved values overwrite the fresh ones, including the stale flag.<br>• <code>sessionStorage</code> forgets everything when the tab closes. The flag is gone, and so are the theme and the language. After a plain reload the flag would even come back.<br>Rule for persisting: save what the user <b>chose</b>, not what the program is currently <b>doing</b>. Users who already have the bad value need a new <code>version</code> or a <code>migrate</code> function.",
   "gtVi": "<code>saving</code> tả một request thuộc về trang của hôm qua. Request đó không còn, nên chẳng ai đặt cờ về lại được. <code>partialize</code> chọn cái gì được ghi xuống kho, và chỉ hai lựa chọn cá nhân kia đáng giữ.<br>• <code>s.saving === true</code> thì vẫn ghi <code>true</code>.<br>• <code>merge</code> như vậy là việc <code>persist</code> vốn đã làm: giá trị đã lưu đè lên giá trị mới, kể cả cái cờ cũ.<br>• <code>sessionStorage</code> quên hết khi đóng tab. Cờ mất, giao diện và ngôn ngữ cũng mất theo. Còn nếu chỉ tải lại trang thì cờ vẫn quay về.<br>Nguyên tắc khi lưu lại: giữ điều người dùng đã <b>chọn</b>, không giữ điều chương trình đang <b>làm</b>. Người dùng đã dính giá trị hỏng thì cần <code>version</code> mới hoặc hàm <code>migrate</code>."
  },
  {
   "ch": 5,
   "nguon": "rx-5-4-url-state",
   "en": "The search text lives in the URL as <code>?q=</code>, so that links can be shared. Users type \"cardio\" and then have to press Back six times to leave the page. Which call fixes this and keeps the links working?",
   "vi": "Chữ tìm kiếm nằm trong URL dạng <code>?q=</code> để chia sẻ link được. Người dùng gõ \"cardio\" rồi phải bấm Quay lại sáu lần mới rời được trang. Lời gọi nào sửa được mà link vẫn dùng được?",
   "pa": [
    [
     "<code>setSearchParams({ q }, { replace: true })</code>",
     "<code>setSearchParams({ q }, { replace: true })</code>"
    ],
    [
     "<code>setSearchParams({ q }, { preventScrollReset: true })</code>",
     "<code>setSearchParams({ q }, { preventScrollReset: true })</code>"
    ],
    [
     "<code>setSearchParams({ q }, { state: { typing: true } })</code>",
     "<code>setSearchParams({ q }, { state: { typing: true } })</code>"
    ],
    [
     "<code>setQuery(q) // useState instead of the URL</code>",
     "<code>setQuery(q) // useState instead of the URL</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default each change of the URL adds an entry to the browser history, one per letter. <code>replace: true</code> overwrites the current entry, so typing leaves no trail, and the address still contains the final text.<br>• <code>preventScrollReset</code> keeps the scroll position. The history grows as before.<br>• <code>state</code> attaches extra data to an entry but still creates a new one.<br>• <code>useState</code> makes Back work again and gives up the shared link: opening it would show an empty search.<br>Think about what \"Back\" means to the user. Choosing another tab or page is a step (push); correcting the text of a filter is not (replace).",
   "gtVi": "Mặc định mỗi lần đổi URL là thêm một mục vào lịch sử trình duyệt, mỗi chữ cái một mục. <code>replace: true</code> ghi đè mục hiện tại, nên gõ không để lại dấu vết, còn địa chỉ vẫn chứa chữ cuối cùng.<br>• <code>preventScrollReset</code> giữ vị trí cuộn. Lịch sử vẫn dài ra như trước.<br>• <code>state</code> gắn thêm dữ liệu vào mục nhưng vẫn tạo mục mới.<br>• <code>useState</code> thì nút Quay lại chạy đúng, nhưng mất link chia sẻ: mở link ra sẽ thấy ô tìm kiếm trống.<br>Hãy nghĩ \"Quay lại\" nghĩa là gì với người dùng. Chọn tab hay trang khác là một bước (push); sửa chữ của bộ lọc thì không (replace)."
  },
  {
   "ch": 5,
   "nguon": "rx-5-2-reducer",
   "en": "An \"undo\" feature rebuilds the state by running all recorded actions through the reducer again. Afterwards every note carries the current time instead of the time it was written. What should change?<pre><code>case \"add\":\n  return [...state, { text: action.text, at: Date.now() }];</code></pre>",
   "vi": "Tính năng \"hoàn tác\" dựng lại state bằng cách cho mọi action đã ghi chạy lại qua reducer. Sau đó ghi chú nào cũng mang giờ hiện tại thay vì giờ lúc viết. Cần đổi gì?<pre><code>case \"add\":\n  return [...state, { text: action.text, at: Date.now() }];</code></pre>",
   "pa": [
    [
     "Read the clock in the click handler and send <code>at</code> in the action",
     "Đọc đồng hồ trong hàm xử lý bấm rồi gửi <code>at</code> trong action"
    ],
    [
     "Read the clock once in a <code>useRef</code> and use that in the reducer",
     "Đọc đồng hồ một lần vào <code>useRef</code> rồi dùng nó trong reducer"
    ],
    [
     "Read the clock in an effect and add <code>at</code> after the reducer ran",
     "Đọc đồng hồ trong effect và thêm <code>at</code> sau khi reducer chạy"
    ],
    [
     "Read the clock in the reducer, but keep it in a module variable",
     "Đọc đồng hồ trong reducer, nhưng giữ trong một biến của module"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A reducer should be a pure function: same state and same action, same result. The clock is an input, so it has to arrive with the action. When the action is replayed, the original time comes along.<br>• A ref read once gives all notes the time at which the page was opened.<br>• The effect sets the time whenever it runs, so replaying produces a new time again, plus one more render.<br>• A module variable is still something outside the action, and it changes between the first run and the replay.<br>Random IDs belong in the same category: create them with <code>crypto.randomUUID()</code> in the handler. In development Strict Mode calls reducers twice, precisely to expose this.",
   "gtVi": "Reducer phải là hàm thuần: cùng state, cùng action thì cùng kết quả. Đồng hồ là một đầu vào, nên nó phải đi cùng action. Khi chạy lại action, giờ gốc theo về.<br>• Ref đọc một lần thì ghi chú nào cũng mang giờ lúc mở trang.<br>• Effect đặt giờ mỗi khi nó chạy, nên chạy lại vẫn ra giờ mới, còn thêm một lần render.<br>• Biến của module vẫn là thứ nằm ngoài action, và nó đổi giữa lần chạy đầu và lần chạy lại.<br>ID ngẫu nhiên cũng cùng loại này: tạo bằng <code>crypto.randomUUID()</code> trong hàm xử lý. Khi phát triển, Strict Mode gọi reducer hai lần, chính là để làm lộ chuyện này."
  },
  {
   "ch": 5,
   "nguon": "rx-5-1-context",
   "en": "<code>Panel</code> calls <code>useContext(Theme)</code>, and the default is <code>\"light\"</code>. Choose TWO arrangements in which <code>Panel</code> reads <code>\"dark\"</code>.",
   "vi": "<code>Panel</code> gọi <code>useContext(Theme)</code>, giá trị mặc định là <code>\"light\"</code>. Chọn HAI cách sắp xếp mà ở đó <code>Panel</code> đọc được <code>\"dark\"</code>.",
   "pa": [
    [
     "<code>&lt;Theme value=\"dark\"&gt;&lt;Panel /&gt;&lt;/Theme&gt;</code>",
     "<code>&lt;Theme value=\"dark\"&gt;&lt;Panel /&gt;&lt;/Theme&gt;</code>"
    ],
    [
     "<code>&lt;Theme value=\"light\"&gt;&lt;Theme value=\"dark\"&gt;&lt;Panel /&gt;&lt;/Theme&gt;&lt;/Theme&gt;</code>",
     "<code>&lt;Theme value=\"light\"&gt;&lt;Theme value=\"dark\"&gt;&lt;Panel /&gt;&lt;/Theme&gt;&lt;/Theme&gt;</code>"
    ],
    [
     "<code>&lt;&gt;&lt;Theme value=\"dark\" /&gt;&lt;Panel /&gt;&lt;/&gt;</code>",
     "<code>&lt;&gt;&lt;Theme value=\"dark\" /&gt;&lt;Panel /&gt;&lt;/&gt;</code>"
    ],
    [
     "<code>function Panel() { const t = useContext(Theme); return &lt;Theme value=\"dark\"&gt;{t}&lt;/Theme&gt;; }</code>",
     "<code>function Panel() { const t = useContext(Theme); return &lt;Theme value=\"dark\"&gt;{t}&lt;/Theme&gt;; }</code>"
    ]
   ],
   "so_dung": 2,
   "gtEn": "<code>useContext</code> walks up from the component and takes the value of the <b>nearest</b> provider above it. In the nested example that is the inner one, so an area of a page can have its own theme.<br>• A provider next to <code>Panel</code> is not above it. It supplies its own children only, and here it has none.<br>• A provider inside <code>Panel</code> gives <code>\"dark\"</code> to what <code>Panel</code> renders. <code>Panel</code> itself sits outside its own output and reads what comes from above, or the default.<br>The provider inside the component is worth remembering, since it looks right in the code. If a component has to read a value, the provider goes into its parent.",
   "gtVi": "<code>useContext</code> đi ngược lên từ component và lấy giá trị của provider <b>gần nhất</b> phía trên. Ở ví dụ lồng nhau, đó là cái bên trong, nhờ vậy một vùng của trang có thể mang giao diện riêng.<br>• Provider đứng cạnh <code>Panel</code> thì không ở phía trên nó. Nó chỉ cấp cho con của nó, mà ở đây nó không có con nào.<br>• Provider nằm bên trong <code>Panel</code> cấp <code>\"dark\"</code> cho những gì <code>Panel</code> vẽ ra. Bản thân <code>Panel</code> nằm ngoài phần nó vẽ, nên đọc thứ từ phía trên hoặc giá trị mặc định.<br>Trường hợp provider nằm bên trong đáng nhớ, vì nhìn mã thì tưởng đúng. Component nào cần đọc giá trị thì provider phải đặt ở cha của nó."
  },
  {
   "ch": 6,
   "nguon": "rx-6-1-fetch",
   "en": "When a user leaves the search page quickly, the next page shows \"Could not load results\", although nothing is broken. The effect aborts its request in the cleanup. Which <code>catch</code> body is right?",
   "vi": "Khi người dùng rời trang tìm kiếm thật nhanh, trang kế tiếp hiện \"Không tải được kết quả\" dù chẳng có gì hỏng. Effect có huỷ request trong phần dọn dẹp. Thân <code>catch</code> nào đúng?",
   "pa": [
    [
     "<code>if (e.name !== \"AbortError\") showError(e);</code>",
     "<code>if (e.name !== \"AbortError\") showError(e);</code>"
    ],
    [
     "<code>if (e.name === \"AbortError\") showError(e);</code>",
     "<code>if (e.name === \"AbortError\") showError(e);</code>"
    ],
    [
     "<code>if (navigator.onLine) showError(e);</code>",
     "<code>if (navigator.onLine) showError(e);</code>"
    ],
    [
     "<code>if (!e.message) showError(e);</code>",
     "<code>if (!e.message) showError(e);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Aborting a <code>fetch</code> rejects its promise with an error named <code>AbortError</code>. You asked for that yourself, so there is nothing to tell the user. Every other error is still shown.<br>• <code>e.name === \"AbortError\"</code> is exactly the wrong way round: it reports the harmless case and hides real failures.<br>• <code>navigator.onLine</code> only says whether the device has a network connection. It is <code>true</code> in both situations.<br>• An <code>AbortError</code> does have a message, and so do most real errors, so nothing would ever be shown.<br>If the request was started with <code>AbortSignal.timeout(5000)</code>, the name is <code>TimeoutError</code>. That one is worth showing.",
   "gtVi": "Huỷ một <code>fetch</code> làm promise của nó thất bại với lỗi tên <code>AbortError</code>. Chính bạn yêu cầu điều đó, nên không có gì phải báo người dùng. Mọi lỗi khác vẫn hiện.<br>• <code>e.name === \"AbortError\"</code> thì ngược hoàn toàn: báo trường hợp vô hại và giấu lỗi thật.<br>• <code>navigator.onLine</code> chỉ cho biết máy có kết nối mạng không. Ở cả hai tình huống nó đều <code>true</code>.<br>• <code>AbortError</code> có thông báo, và phần lớn lỗi thật cũng có, nên sẽ không bao giờ hiện gì.<br>Nếu request dùng <code>AbortSignal.timeout(5000)</code> thì tên lỗi là <code>TimeoutError</code>. Cái đó thì đáng báo."
  },
  {
   "ch": 6,
   "nguon": "rx-6-2-tanstack",
   "en": "A counter needs the number of waiting appointments and a table needs all of them sorted by time. Both use the query key <code>[\"appointments\"]</code>. How does each get its own view with a single request?",
   "vi": "Một bộ đếm cần số lịch hẹn đang chờ, một bảng cần tất cả lịch sắp theo giờ. Cả hai dùng query key <code>[\"appointments\"]</code>. Làm sao mỗi bên có góc nhìn riêng mà chỉ tốn một request?",
   "pa": [
    [
     "Pass a different <code>select</code> function to each <code>useQuery</code>",
     "Truyền một hàm <code>select</code> khác nhau cho mỗi <code>useQuery</code>"
    ],
    [
     "Pass a different <code>queryFn</code> to each <code>useQuery</code>",
     "Truyền một <code>queryFn</code> khác nhau cho mỗi <code>useQuery</code>"
    ],
    [
     "Pass a different <code>queryKey</code> to each <code>useQuery</code>",
     "Truyền một <code>queryKey</code> khác nhau cho mỗi <code>useQuery</code>"
    ],
    [
     "Pass a different <code>initialData</code> to each <code>useQuery</code>",
     "Truyền một <code>initialData</code> khác nhau cho mỗi <code>useQuery</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The cache holds the raw answer once. <code>select</code> derives something from it for one observer only and leaves the cache untouched. The counter renders again only when its number changes.<br>• Two <code>queryFn</code> for one key compete: whichever runs fills the shared entry, and the other component gets data in the wrong shape.<br>• Two keys mean two entries and two requests, and they can show different versions of the truth.<br>• <code>initialData</code> fills the same shared entry before the first request. It is not a view.<br>Use <code>toSorted</code> inside <code>select</code>. A plain <code>sort</code> would rearrange the cached array itself.",
   "gtVi": "Cache giữ câu trả lời gốc một lần. <code>select</code> suy ra thứ cần dùng cho riêng một nơi đọc và để yên cache. Bộ đếm chỉ render lại khi con số của nó đổi.<br>• Hai <code>queryFn</code> cho một key thì giành nhau: cái nào chạy sẽ lấp mục dùng chung, và component kia nhận dữ liệu sai hình dạng.<br>• Hai key là hai mục và hai request, có khi hai bên hiện hai phiên bản khác nhau.<br>• <code>initialData</code> lấp chính mục dùng chung đó trước request đầu. Nó không phải một góc nhìn.<br>Trong <code>select</code> hãy dùng <code>toSorted</code>. <code>sort</code> thường sẽ xếp lại chính mảng trong cache."
  },
  {
   "ch": 6,
   "nguon": "rx-6-3-mutation",
   "en": "Two cancellations run at the same time, for appointments A and B, both shown optimistically. B succeeds, then A fails, and suddenly B looks active again. What should the <code>onError</code> of A do?<pre><code>onMutate: ({ id }) =&gt; {\n  const previous = queryClient.getQueryData(key);\n  queryClient.setQueryData(key, list =&gt; markCancelled(list, id));\n  return { previous };\n},\nonError: (err, vars, ctx) =&gt; queryClient.setQueryData(key, ctx.previous),</code></pre>",
   "vi": "Hai lần huỷ chạy cùng lúc, cho lịch hẹn A và B, cả hai đều hiện trước theo kiểu lạc quan. B thành công, sau đó A thất bại, và bỗng dưng B lại trông như còn hiệu lực. <code>onError</code> của A nên làm gì?<pre><code>onMutate: ({ id }) =&gt; {\n  const previous = queryClient.getQueryData(key);\n  queryClient.setQueryData(key, list =&gt; markCancelled(list, id));\n  return { previous };\n},\nonError: (err, vars, ctx) =&gt; queryClient.setQueryData(key, ctx.previous),</code></pre>",
   "pa": [
    [
     "Set only A back to active, in the list as it is now",
     "Chỉ đưa A về còn hiệu lực, trong danh sách như đang có"
    ],
    [
     "Take the snapshot in <code>onError</code>, before restoring the list",
     "Chụp lại danh sách trong <code>onError</code>, trước khi khôi phục"
    ],
    [
     "Restore the snapshot of B first, then the snapshot of A",
     "Khôi phục bản chụp của B trước, rồi tới bản chụp của A"
    ],
    [
     "Empty the list, so that no wrong status can be displayed",
     "Làm rỗng danh sách để không hiện sai trạng thái nào"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The snapshot of A was taken before B was cancelled. Putting the whole list back also undoes B's change. The rollback should reverse exactly what this mutation did, on top of the current list.<br>• A snapshot taken in <code>onError</code> already contains the wrong status of A, so nothing is rolled back.<br>• Whatever the order, the last snapshot written decides, and A's is the older one.<br>• An empty list is one more wrong state, and a more frightening one.<br>In addition, call <code>invalidateQueries</code> in <code>onSettled</code>, so that the server has the last word. The whole-list snapshot from the documentation is fine as long as only one mutation can run at a time.",
   "gtVi": "Bản chụp của A được lấy trước khi B bị huỷ. Đặt lại cả danh sách là hoàn tác luôn thay đổi của B. Việc quay lui phải đảo đúng điều mutation này đã làm, trên danh sách hiện tại.<br>• Bản chụp lấy trong <code>onError</code> đã chứa sẵn trạng thái sai của A, nên chẳng quay lui được gì.<br>• Thứ tự nào thì bản chụp ghi sau cùng vẫn quyết định, mà bản của A là bản cũ hơn.<br>• Danh sách rỗng là thêm một trạng thái sai nữa, còn đáng sợ hơn.<br>Ngoài ra hãy gọi <code>invalidateQueries</code> trong <code>onSettled</code> để máy chủ là bên nói lời cuối. Cách chụp cả danh sách trong tài liệu vẫn ổn khi mỗi lúc chỉ có một mutation chạy."
  },
  {
   "ch": 6,
   "nguon": "rx-6-4-loi-api",
   "en": "<code>GET /appointments/a-17</code> returns 404. The API guarantees that a deleted ID never comes back. What should the detail page do?",
   "vi": "<code>GET /appointments/a-17</code> trả 404. API bảo đảm ID đã xoá không bao giờ có lại. Trang chi tiết nên làm gì?",
   "pa": [
    [
     "Say that it no longer exists, and link to the list",
     "Báo rằng lịch này không còn, và dẫn về danh sách"
    ],
    [
     "Say that loading failed, and offer a \"Try again\" button",
     "Báo rằng tải thất bại, và đưa nút \"Thử lại\""
    ],
    [
     "Keep the loading state while the request is repeated",
     "Giữ trạng thái đang tải trong lúc gọi lại request"
    ],
    [
     "Show the page with empty fields, ready to be filled in",
     "Hiện trang với các ô trống để người dùng điền"
    ]
   ],
   "so_dung": 1,
   "gtEn": "404 here is a final answer, not a failure. The user needs to know what happened and where to go next.<br>• \"Try again\" suggests that waiting helps. It fits 500 or a lost connection, not this case.<br>• Repeating the request keeps the user waiting for an answer that cannot change. TanStack Query retries three times by default, so switch that off for 404: <code>retry: (n, e) =&gt; e.status !== 404 &amp;&amp; n &lt; 3</code>.<br>• An empty form looks as if the data had been lost, and saving it might even create a new record.<br>Sort errors by what the user can do: correct something (422), sign in (401), go elsewhere (404), try later (500, network).",
   "gtVi": "404 ở đây là câu trả lời cuối cùng, không phải sự cố. Người dùng cần biết chuyện gì đã xảy ra và đi đâu tiếp.<br>• \"Thử lại\" gợi ý rằng chờ thì sẽ được. Nó hợp với 500 hoặc mất mạng, không hợp ở đây.<br>• Gọi lại là bắt người dùng chờ một câu trả lời không thể đổi. TanStack Query mặc định thử lại ba lần, nên hãy tắt với 404: <code>retry: (n, e) =&gt; e.status !== 404 &amp;&amp; n &lt; 3</code>.<br>• Form trống trông như dữ liệu đã mất, và bấm lưu có khi còn tạo bản ghi mới.<br>Hãy xếp lỗi theo việc người dùng làm được: sửa gì đó (422), đăng nhập (401), đi chỗ khác (404), để sau (500, mạng)."
  },
  {
   "ch": 6,
   "nguon": "rx-6-2-tanstack",
   "en": "Each time the user returns to the browser tab, the table disappears for half a second behind a spinner. The code says <code>if (isFetching) return &lt;Spinner /&gt;;</code>. Which condition keeps the table visible while it is being refreshed?",
   "vi": "Mỗi lần người dùng quay lại tab trình duyệt, bảng biến mất nửa giây sau biểu tượng đang tải. Mã viết <code>if (isFetching) return &lt;Spinner /&gt;;</code>. Điều kiện nào giữ bảng hiện trong lúc làm mới?",
   "pa": [
    [
     "<code>if (isPending) return &lt;Spinner /&gt;;</code>",
     "<code>if (isPending) return &lt;Spinner /&gt;;</code>"
    ],
    [
     "<code>if (isRefetching) return &lt;Spinner /&gt;;</code>",
     "<code>if (isRefetching) return &lt;Spinner /&gt;;</code>"
    ],
    [
     "<code>if (isStale) return &lt;Spinner /&gt;;</code>",
     "<code>if (isStale) return &lt;Spinner /&gt;;</code>"
    ],
    [
     "<code>if (fetchStatus === \"fetching\") return &lt;Spinner /&gt;;</code>",
     "<code>if (fetchStatus === \"fetching\") return &lt;Spinner /&gt;;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>isPending</code> means \"there is no data yet\". <code>isFetching</code> means \"a request is running\", and that includes the refresh when the window regains focus. Once the first data is there, <code>isPending</code> stays <code>false</code>.<br>• <code>isRefetching</code> is true during background refreshes only, so the first load shows nothing useful and the flicker stays.<br>• <code>isStale</code> says the data may be out of date. With the default <code>staleTime</code> of 0 that is nearly always the case, so you would hardly ever see the table.<br>• <code>fetchStatus === \"fetching\"</code> is the same information as <code>isFetching</code>.<br>Show the refresh discreetly, for instance with <code>aria-busy</code> or a thin bar: <code>{isFetching &amp;&amp; &lt;TopBar /&gt;}</code> above the table.",
   "gtVi": "<code>isPending</code> nghĩa là \"chưa có dữ liệu\". <code>isFetching</code> nghĩa là \"đang có request chạy\", gồm cả lần làm mới khi cửa sổ được chọn lại. Có dữ liệu lần đầu rồi thì <code>isPending</code> luôn là <code>false</code>.<br>• <code>isRefetching</code> chỉ đúng khi làm mới ngầm, nên lần tải đầu không hiện gì hữu ích mà vẫn nháy.<br>• <code>isStale</code> cho biết dữ liệu có thể đã cũ. Với <code>staleTime</code> mặc định bằng 0 thì gần như lúc nào cũng vậy, nên hầu như không bao giờ thấy bảng.<br>• <code>fetchStatus === \"fetching\"</code> là cùng một thông tin với <code>isFetching</code>.<br>Báo làm mới thật nhẹ, chẳng hạn bằng <code>aria-busy</code> hoặc một thanh mỏng: <code>{isFetching &amp;&amp; &lt;TopBar /&gt;}</code> phía trên bảng."
  },
  {
   "ch": 6,
   "nguon": "rx-6-3-mutation",
   "en": "A user saves the name <code>\" nguyen  van a \"</code>. The server cleans it up and answers with <code>{ id, name: \"Nguyen Van A\" }</code>. The page keeps showing the untidy text until it is reloaded. Which option shows the stored name without another request?",
   "vi": "Người dùng lưu tên <code>\" nguyen  van a \"</code>. Máy chủ chuẩn hoá rồi trả <code>{ id, name: \"Nguyen Van A\" }</code>. Trang cứ hiện chữ lộn xộn cho tới khi tải lại. Tuỳ chọn nào hiện đúng tên đã lưu mà không tốn thêm request?",
   "pa": [
    [
     "<code>onSuccess: saved =&gt; queryClient.setQueryData(key, saved)</code>",
     "<code>onSuccess: saved =&gt; queryClient.setQueryData(key, saved)</code>"
    ],
    [
     "<code>onSuccess: (_, input) =&gt; queryClient.setQueryData(key, input)</code>",
     "<code>onSuccess: (_, input) =&gt; queryClient.setQueryData(key, input)</code>"
    ],
    [
     "<code>onMutate: input =&gt; queryClient.setQueryData(key, input)</code>",
     "<code>onMutate: input =&gt; queryClient.setQueryData(key, input)</code>"
    ],
    [
     "<code>onSuccess: () =&gt; queryClient.invalidateQueries({ queryKey: key })</code>",
     "<code>onSuccess: () =&gt; queryClient.invalidateQueries({ queryKey: key })</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The first argument of <code>onSuccess</code> is the server's answer. It is the version that was really stored, so write it into the cache.<br>• The second argument is what the user sent, the untidy text.<br>• <code>onMutate</code> runs before the request. That is where the optimistic value comes from, and it is a guess that has to be replaced later.<br>• Invalidating also ends with the correct name, but it loads the profile again although the answer already contained it. It is the right tool when the response is empty or when other queries are affected.<br>The server may change more than you think: trimmed text, a rounded price, a new <code>updatedAt</code>. Treat its answer as the truth.",
   "gtVi": "Tham số đầu của <code>onSuccess</code> là câu trả lời của máy chủ. Đó là bản thật sự được lưu, nên ghi nó vào cache.<br>• Tham số thứ hai là thứ người dùng gửi, tức chữ lộn xộn.<br>• <code>onMutate</code> chạy trước request. Giá trị lạc quan đến từ đó, và nó là phỏng đoán, về sau phải thay.<br>• Invalidate cuối cùng cũng ra tên đúng, nhưng phải tải lại hồ sơ trong khi câu trả lời đã có sẵn. Nó là công cụ đúng khi phản hồi rỗng hoặc khi các query khác cũng bị ảnh hưởng.<br>Máy chủ có thể đổi nhiều hơn bạn nghĩ: cắt khoảng trắng, làm tròn giá, <code>updatedAt</code> mới. Hãy coi câu trả lời của nó là sự thật."
  },
  {
   "ch": 7,
   "nguon": "rx-7-1-router",
   "en": "A \"Next doctor\" button runs <code>window.location.href = \"/doctors/\" + id</code>. The page goes white for a moment, and a half-written message in the layout is lost. What should the handler call instead?",
   "vi": "Nút \"Bác sĩ kế tiếp\" chạy <code>window.location.href = \"/doctors/\" + id</code>. Trang trắng một lúc, và lời nhắn đang viết dở trong layout bị mất. Hàm xử lý nên gọi gì thay vào?",
   "pa": [
    [
     "<code>navigate(\"/doctors/\" + id)</code>",
     "<code>navigate(\"/doctors/\" + id)</code>"
    ],
    [
     "<code>window.location.assign(\"/doctors/\" + id)</code>",
     "<code>window.location.assign(\"/doctors/\" + id)</code>"
    ],
    [
     "<code>window.location.replace(\"/doctors/\" + id)</code>",
     "<code>window.location.replace(\"/doctors/\" + id)</code>"
    ],
    [
     "<code>history.pushState(null, \"\", \"/doctors/\" + id)</code>",
     "<code>history.pushState(null, \"\", \"/doctors/\" + id)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>navigate</code> from <code>useNavigate</code> changes the URL and lets the router swap only the part of the page that differs. The layout, its state and the loaded JavaScript stay.<br>• <code>assign</code> does the same as setting <code>href</code>: the browser throws the page away and starts from zero.<br>• <code>replace</code> reloads as well and also removes the current page from the history.<br>• <code>pushState</code> changes the address without a reload, but the router is not told. The URL is new and the screen stays the same.<br>If nothing has to happen before the navigation, use <code>&lt;Link to=...&gt;</code> rather than a button. Links can be opened in a new tab, and screen readers announce them as links.",
   "gtVi": "<code>navigate</code> lấy từ <code>useNavigate</code> đổi URL và để router thay đúng phần trang bị khác. Layout, state của nó và JavaScript đã tải đều còn.<br>• <code>assign</code> giống như gán <code>href</code>: trình duyệt bỏ cả trang và bắt đầu từ số không.<br>• <code>replace</code> cũng tải lại, còn xoá trang hiện tại khỏi lịch sử.<br>• <code>pushState</code> đổi địa chỉ mà không tải lại, nhưng router không được báo. URL thì mới còn màn hình vẫn cũ.<br>Nếu trước khi chuyển trang không phải làm gì thì dùng <code>&lt;Link to=...&gt;</code> thay cho nút. Link mở được ở tab mới, và trình đọc màn hình đọc nó là link."
  },
  {
   "ch": 7,
   "nguon": "rx-7-2-layout",
   "en": "The URL <code>/doctors/7</code> matches, but only the header appears. What goes in the marked place?<pre><code>function DoctorsLayout() {\n  return &lt;&gt;&lt;Header /&gt;&lt;main&gt;{/* ? */}&lt;/main&gt;&lt;/&gt;;\n}\n// route: { path: \"doctors\", element: &lt;DoctorsLayout /&gt;,\n//          children: [{ path: \":id\", element: &lt;DoctorDetail /&gt; }] }</code></pre>",
   "vi": "URL <code>/doctors/7</code> khớp route, nhưng chỉ có phần đầu trang hiện ra. Chỗ đánh dấu viết gì?<pre><code>function DoctorsLayout() {\n  return &lt;&gt;&lt;Header /&gt;&lt;main&gt;{/* ? */}&lt;/main&gt;&lt;/&gt;;\n}\n// route: { path: \"doctors\", element: &lt;DoctorsLayout /&gt;,\n//          children: [{ path: \":id\", element: &lt;DoctorDetail /&gt; }] }</code></pre>",
   "pa": [
    [
     "<code>&lt;Outlet /&gt;</code>",
     "<code>&lt;Outlet /&gt;</code>"
    ],
    [
     "<code>{props.children}</code>",
     "<code>{props.children}</code>"
    ],
    [
     "<code>&lt;Routes /&gt;</code>",
     "<code>&lt;Routes /&gt;</code>"
    ],
    [
     "<code>&lt;DoctorDetail /&gt;</code>",
     "<code>&lt;DoctorDetail /&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The router renders the parent's element and hands over the matching child through <code>&lt;Outlet /&gt;</code>. Without an outlet the child has nowhere to appear, and there is no error message.<br>• <code>children</code> in the route object is configuration. It never arrives as the React prop <code>children</code>, although the same word suggests it.<br>• <code>&lt;Routes /&gt;</code> starts a new, empty set of routes that match nothing.<br>• Writing <code>&lt;DoctorDetail /&gt;</code> directly shows the detail page for every child route, even for the list.<br>Data for the children can go through <code>&lt;Outlet context={...} /&gt;</code> and <code>useOutletContext()</code>.",
   "gtVi": "Router vẽ phần tử của route cha và giao route con khớp được qua <code>&lt;Outlet /&gt;</code>. Không có outlet thì con không có chỗ hiện, mà cũng chẳng có thông báo lỗi.<br>• <code>children</code> trong object route là cấu hình. Nó không bao giờ tới dưới dạng prop <code>children</code> của React, dù trùng chữ nên dễ tưởng vậy.<br>• <code>&lt;Routes /&gt;</code> mở một bộ route mới, trống, không khớp gì.<br>• Viết thẳng <code>&lt;DoctorDetail /&gt;</code> thì route con nào cũng hiện trang chi tiết, kể cả trang danh sách.<br>Muốn đưa dữ liệu cho route con thì dùng <code>&lt;Outlet context={...} /&gt;</code> và <code>useOutletContext()</code>."
  },
  {
   "ch": 7,
   "nguon": "rx-7-3-cau-truc",
   "en": "<code>features/billing</code> imports <code>../booking/components/SlotRow/format.ts</code>, and <code>features/booking</code> imports files deep inside billing. Every refactoring breaks the other side. What improves the boundary most?",
   "vi": "<code>features/billing</code> import <code>../booking/components/SlotRow/format.ts</code>, còn <code>features/booking</code> import các tệp nằm sâu trong billing. Sửa bên nào cũng làm hỏng bên kia. Cách nào cải thiện ranh giới nhiều nhất?",
   "pa": [
    [
     "Each feature exports a few things in <code>index.ts</code>, and others import only from there",
     "Mỗi feature xuất vài thứ ở <code>index.ts</code>, nơi khác chỉ import từ đó"
    ],
    [
     "Each feature exports all its files in <code>index.ts</code>, so that the paths get shorter",
     "Mỗi feature xuất mọi tệp ở <code>index.ts</code> để đường dẫn ngắn lại"
    ],
    [
     "All components move to one shared folder, so that no feature owns them any more",
     "Dồn mọi component vào một thư mục chung để không feature nào sở hữu"
    ],
    [
     "Deep imports stay, but use the alias <code>@/features/...</code> in place of relative paths",
     "Giữ import sâu, nhưng dùng bí danh <code>@/features/...</code> thay đường dẫn tương đối"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A small public surface separates what others may rely on from what you are free to change. Behind <code>index.ts</code> files can move, split and be renamed without anybody noticing.<br>• Exporting everything looks similar, but every internal file is then public again.<br>• One large shared folder removes the boundary. All features depend on everything in it.<br>• An alias makes the path nicer and the coupling stays exactly the same.<br>Let a tool guard the rule, for instance ESLint <code>no-restricted-imports</code>. And look at the two-way dependency: whatever both need, such as the time format, belongs in a third place that depends on neither.",
   "gtVi": "Một mặt tiền nhỏ tách thứ người khác được dựa vào khỏi thứ bạn được tự do đổi. Phía sau <code>index.ts</code>, tệp có thể dời, tách, đổi tên mà không ai hay.<br>• Xuất hết trông na ná, nhưng mọi tệp bên trong lại thành công khai.<br>• Một thư mục chung khổng lồ là xoá luôn ranh giới. Feature nào cũng phụ thuộc mọi thứ trong đó.<br>• Bí danh làm đường dẫn đẹp hơn, còn độ dính vẫn y nguyên.<br>Hãy để công cụ canh luật này, ví dụ <code>no-restricted-imports</code> của ESLint. Và để ý sự phụ thuộc hai chiều: thứ cả hai cùng cần, như hàm định dạng giờ, nên nằm ở chỗ thứ ba không phụ thuộc bên nào."
  },
  {
   "ch": 7,
   "nguon": "rx-7-2-layout",
   "en": "<code>/doctors/7</code> works inside the layout, but <code>/doctors</code> shows the header above an empty area. The list should appear there. Which child route do you add under <code>path: \"doctors\"</code>?",
   "vi": "<code>/doctors/7</code> chạy tốt trong layout, nhưng <code>/doctors</code> chỉ hiện phần đầu trang phía trên một khoảng trống. Danh sách phải hiện ở đó. Bạn thêm route con nào dưới <code>path: \"doctors\"</code>?",
   "pa": [
    [
     "<code>{ index: true, element: &lt;DoctorList /&gt; }</code>",
     "<code>{ index: true, element: &lt;DoctorList /&gt; }</code>"
    ],
    [
     "<code>{ path: \"doctors\", element: &lt;DoctorList /&gt; }</code>",
     "<code>{ path: \"doctors\", element: &lt;DoctorList /&gt; }</code>"
    ],
    [
     "<code>{ path: \"index\", element: &lt;DoctorList /&gt; }</code>",
     "<code>{ path: \"index\", element: &lt;DoctorList /&gt; }</code>"
    ],
    [
     "<code>{ path: \"list\", element: &lt;DoctorList /&gt; }</code>",
     "<code>{ path: \"list\", element: &lt;DoctorList /&gt; }</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "An index route is the default child. It matches when the URL ends exactly at the parent, so the layout has something to put into its outlet.<br>• Paths of children are appended to the parent, so <code>path: \"doctors\"</code> answers to <code>/doctors/doctors</code>.<br>• <code>path: \"index\"</code> is an ordinary word in the address: <code>/doctors/index</code>. Coming from file-based routing or old web servers, you might expect otherwise.<br>• <code>list</code> gives the list an address of its own, <code>/doctors/list</code>, and <code>/doctors</code> stays empty.<br>An index route has no children of its own. If you need a redirect there, use <code>{ index: true, element: &lt;Navigate to=\"today\" replace /&gt; }</code>.",
   "gtVi": "Route index là con mặc định. Nó khớp khi URL dừng đúng ở route cha, nhờ vậy layout có thứ để đặt vào outlet.<br>• Đường dẫn của con được nối vào sau cha, nên <code>path: \"doctors\"</code> trả lời ở <code>/doctors/doctors</code>.<br>• <code>path: \"index\"</code> là một từ bình thường trong địa chỉ: <code>/doctors/index</code>. Ai quen định tuyến theo tệp hoặc máy chủ web đời cũ dễ nghĩ khác.<br>• <code>list</code> cho danh sách một địa chỉ riêng là <code>/doctors/list</code>, còn <code>/doctors</code> vẫn trống.<br>Route index không có con. Cần chuyển hướng ở đó thì viết <code>{ index: true, element: &lt;Navigate to=\"today\" replace /&gt; }</code>."
  },
  {
   "ch": 7,
   "nguon": "rx-7-4-sang-nextjs",
   "en": "In a Next.js app, the public page of a doctor must be rendered on the server for search engines. It also contains a filter for time slots that reacts to clicks. Where does <code>\"use client\"</code> go?",
   "vi": "Trong ứng dụng Next.js, trang công khai của bác sĩ phải được dựng trên máy chủ cho công cụ tìm kiếm. Trang còn có bộ lọc khung giờ phản ứng khi bấm. Đặt <code>\"use client\"</code> ở đâu?",
   "pa": [
    [
     "Only in the file of the filter component",
     "Chỉ trong tệp của component bộ lọc"
    ],
    [
     "At the top of <code>page.tsx</code>, so that the clicks work",
     "Ở đầu <code>page.tsx</code> để việc bấm hoạt động"
    ],
    [
     "In <code>layout.tsx</code>, so that all pages can use state",
     "Trong <code>layout.tsx</code> để mọi trang dùng được state"
    ],
    [
     "Nowhere, if the filter uses <code>onClick</code> but no hooks",
     "Không đặt đâu cả, nếu bộ lọc dùng <code>onClick</code> mà không dùng hook"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The directive marks a boundary: that file and everything it imports become part of the browser bundle. Put it as deep as possible, and the page itself stays a Server Component that can read the database and sends no JavaScript of its own.<br>• On <code>page.tsx</code> it works too, and the page is still pre-rendered as HTML. But its whole tree of imports is shipped, and it can no longer <code>await</code> its data, because React does not support <code>async</code> Client Components.<br>• On the layout, even more code ends up in the browser.<br>• An event handler needs the browser just as a hook does. Rendering the page fails with \"Event handlers cannot be passed to Client Component props\". A static page already fails in <code>next build</code>; a dynamic one builds without complaint and answers 500 when somebody opens it.<br>Common misunderstanding: Client Components are rendered on the server as well, for the first HTML. \"Client\" means they <b>also</b> run in the browser.",
   "gtVi": "Chỉ thị này đánh dấu một ranh giới: tệp đó và mọi thứ nó import trở thành phần của gói gửi xuống trình duyệt. Đặt càng sâu càng tốt, khi đó bản thân trang vẫn là Server Component, đọc thẳng được CSDL và không gửi JavaScript của mình.<br>• Đặt ở <code>page.tsx</code> cũng chạy, và trang vẫn được dựng sẵn thành HTML. Nhưng cả cây import của nó bị gửi xuống, và trang không còn <code>await</code> dữ liệu được nữa, vì React không hỗ trợ Client Component <code>async</code>.<br>• Đặt ở layout thì còn nhiều mã hơn rơi xuống trình duyệt.<br>• Hàm xử lý sự kiện cần trình duyệt y như hook. Việc dựng trang hỏng với lỗi \"Event handlers cannot be passed to Client Component props\". Trang tĩnh thì hỏng ngay ở <code>next build</code>; trang động thì build vẫn qua, tới lúc có người mở mới trả 500.<br>Hiểu nhầm hay gặp: Client Component cũng được dựng trên máy chủ cho HTML đầu tiên. \"Client\" nghĩa là chúng <b>còn</b> chạy trong trình duyệt."
  },
  {
   "ch": 7,
   "nguon": "rx-7-1-router",
   "en": "Users bookmark doctor pages. After a new doctor was added to the list, many bookmarks opened the wrong person. What should the address contain?",
   "vi": "Người dùng đánh dấu trang bác sĩ. Sau khi danh sách có thêm bác sĩ mới, nhiều dấu trang mở ra nhầm người. Địa chỉ nên chứa gì?",
   "pa": [
    [
     "The doctor's ID, as in <code>/doctors/d-81f2</code>",
     "ID của bác sĩ, như <code>/doctors/d-81f2</code>"
    ],
    [
     "The doctor's position, as in <code>/doctors/3</code>",
     "Vị trí của bác sĩ, như <code>/doctors/3</code>"
    ],
    [
     "The doctor's name, as in <code>/doctors/an-nguyen</code>",
     "Tên của bác sĩ, như <code>/doctors/an-nguyen</code>"
    ],
    [
     "No doctor, and pass the object in <code>navigate</code>'s <code>state</code>",
     "Không chứa gì, và truyền object qua <code>state</code> của <code>navigate</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A bookmark is opened weeks later, on another device, with nothing in memory. The address alone has to identify the doctor, and only the ID never changes and is never shared.<br>• The position is what caused the bug: the third entry is somebody else today.<br>• A name can change, and two doctors can have the same one. Many sites combine both, <code>/doctors/d-81f2/an-nguyen</code>, and look only at the ID.<br>• <code>state</code> is stored in the history of this one browser tab. The bookmark contains the bare address, and the page has nothing to show.<br>Test it the simple way: copy the address, open it in a private window, and see whether the same thing appears.",
   "gtVi": "Dấu trang được mở sau vài tuần, trên máy khác, trong bộ nhớ không có gì. Chỉ riêng địa chỉ phải xác định được bác sĩ, mà chỉ ID là không đổi và không trùng.<br>• Vị trí chính là nguyên nhân gây lỗi: mục thứ ba hôm nay là người khác.<br>• Tên có thể đổi, và hai bác sĩ có thể trùng tên. Nhiều trang ghép cả hai, <code>/doctors/d-81f2/an-nguyen</code>, và chỉ xét phần ID.<br>• <code>state</code> nằm trong lịch sử của đúng tab đó. Dấu trang chỉ có địa chỉ trơn, nên trang không có gì để hiện.<br>Cách thử đơn giản: chép địa chỉ, mở trong cửa sổ ẩn danh, xem có ra đúng thứ đó không."
  },
  {
   "ch": 8,
   "nguon": "rx-8-1-do",
   "en": "After one click, the Profiler shows 60 <code>Row</code> components at 0.1 ms each and one <code>Chart</code> at 24 ms. The click feels slow. What do you do first?",
   "vi": "Sau một cú bấm, Profiler cho thấy 60 component <code>Row</code>, mỗi cái 0,1 ms, và một <code>Chart</code> 24 ms. Cú bấm có cảm giác chậm. Bạn làm gì trước?",
   "pa": [
    [
     "Find out what <code>Chart</code> calculates during those 24 ms",
     "Tìm xem <code>Chart</code> tính gì trong 24 ms đó"
    ],
    [
     "Wrap <code>Row</code> in <code>memo</code>, as it renders most often",
     "Bọc <code>Row</code> trong <code>memo</code>, vì nó render nhiều lần nhất"
    ],
    [
     "Virtualise the rows, so that fewer than 60 exist",
     "Ảo hoá các dòng để số dòng ít hơn 60"
    ],
    [
     "Wrap both components in <code>memo</code> and measure again",
     "Bọc cả hai component trong <code>memo</code> rồi đo lại"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Add up the time, not the number of renders: 60 × 0.1 = 6 ms for all the rows, 24 ms for the chart. Removing every row would save a fifth of the total, the chart holds the other four fifths.<br>• A high number of renders catches the eye. Each one is cheap here.<br>• Virtualising pays off with thousands of rows, and it makes keyboard use and searching in the page harder.<br>• <code>memo</code> on both is guessing. If the chart's data really changes with the click, it has to render anyway, and those 24 ms stay.<br>Measure with a production build that has profiling enabled. A development build is several times slower and can change the ranking.",
   "gtVi": "Hãy cộng thời gian chứ đừng đếm số lần render: 60 × 0,1 = 6 ms cho tất cả các dòng, 24 ms cho biểu đồ. Bỏ hết các dòng chỉ tiết kiệm một phần năm, biểu đồ giữ bốn phần còn lại.<br>• Số lần render cao dễ bắt mắt. Ở đây mỗi lần đều rẻ.<br>• Ảo hoá có lợi khi có hàng nghìn dòng, và nó làm việc dùng bàn phím với tìm chữ trong trang khó hơn.<br>• <code>memo</code> cho cả hai là đoán mò. Nếu cú bấm thật sự đổi dữ liệu biểu đồ thì nó vẫn phải render, và 24 ms kia còn nguyên.<br>Hãy đo trên bản production có bật profiling. Bản phát triển chậm hơn vài lần và có thể làm đổi thứ hạng."
  },
  {
   "ch": 8,
   "nguon": "rx-8-2-memo",
   "en": "<code>Row</code> is wrapped in <code>memo</code>, and <code>color</code> is always <code>\"teal\"</code>. Still, every row renders whenever the parent does. Which call lets <code>memo</code> skip the rows?<pre><code>&lt;Row item={item} style={{ color }} /&gt;</code></pre>",
   "vi": "<code>Row</code> được bọc trong <code>memo</code>, và <code>color</code> luôn là <code>\"teal\"</code>. Vậy mà hễ cha render là dòng nào cũng render. Lời gọi nào để <code>memo</code> bỏ qua được các dòng?<pre><code>&lt;Row item={item} style={{ color }} /&gt;</code></pre>",
   "pa": [
    [
     "<code>&lt;Row item={item} color={color} /&gt;</code>",
     "<code>&lt;Row item={item} color={color} /&gt;</code>"
    ],
    [
     "<code>&lt;Row item={item} style={{ ...base, color }} /&gt;</code>",
     "<code>&lt;Row item={item} style={{ ...base, color }} /&gt;</code>"
    ],
    [
     "<code>&lt;Row item={item} style={Object.freeze({ color })} /&gt;</code>",
     "<code>&lt;Row item={item} style={Object.freeze({ color })} /&gt;</code>"
    ],
    [
     "<code>&lt;Row key={color} item={item} style={{ color }} /&gt;</code>",
     "<code>&lt;Row key={color} item={item} style={{ color }} /&gt;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>memo</code> compares each prop with <code>Object.is</code>. <code>{ color }</code> in JSX creates a new object on every render, and two objects with the same content are not the same object. Two strings <code>\"teal\"</code> are equal.<br>• Spreading creates a new object too.<br>• <code>freeze</code> prevents changes to the object. It is still a new one each time.<br>• A key identifies the element among its siblings. It is not a prop, and the <code>style</code> object is as new as before.<br>If the child really needs an object, create it once outside the component or with <code>useMemo</code>. Passing simple values is usually the easier way, and it also makes the interface of <code>Row</code> clearer.",
   "gtVi": "<code>memo</code> so từng prop bằng <code>Object.is</code>. <code>{ color }</code> trong JSX tạo object mới ở mọi lần render, và hai object cùng nội dung không phải cùng một object. Còn hai chuỗi <code>\"teal\"</code> thì bằng nhau.<br>• Trải ra cũng tạo object mới.<br>• <code>freeze</code> ngăn sửa object. Lần nào nó vẫn là object mới.<br>• Key nhận diện phần tử giữa các anh em. Nó không phải prop, và object <code>style</code> vẫn mới như cũ.<br>Nếu con thật sự cần object thì tạo một lần bên ngoài component hoặc dùng <code>useMemo</code>. Truyền giá trị đơn giản thường dễ hơn, và làm giao diện của <code>Row</code> rõ ràng hơn."
  },
  {
   "ch": 8,
   "nguon": "rx-8-3-lazy",
   "en": "<code>ReportChart</code> pulls in a 300 KB library, but only one visitor in fifty opens the report. Which code keeps the library out of the first download?",
   "vi": "<code>ReportChart</code> kéo theo thư viện 300 KB, nhưng năm mươi khách mới có một người mở báo cáo. Đoạn mã nào giữ thư viện này ngoài lần tải đầu?",
   "pa": [
    [
     "<code>const ReportChart = lazy(() =&gt; import(\"./ReportChart\"));</code> and render it when opened",
     "<code>const ReportChart = lazy(() =&gt; import(\"./ReportChart\"));</code> và chỉ render khi mở"
    ],
    [
     "<code>import ReportChart from \"./ReportChart\";</code> and <code>{open &amp;&amp; &lt;ReportChart /&gt;}</code>",
     "<code>import ReportChart from \"./ReportChart\";</code> và <code>{open &amp;&amp; &lt;ReportChart /&gt;}</code>"
    ],
    [
     "<code>import ReportChart from \"./ReportChart\";</code> and hide it with <code>display: none</code>",
     "<code>import ReportChart from \"./ReportChart\";</code> và ẩn bằng <code>display: none</code>"
    ],
    [
     "<code>const ReportChart = memo(ReportChartBase);</code> and render it when opened",
     "<code>const ReportChart = memo(ReportChartBase);</code> và chỉ render khi mở"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>import()</code> as a function call tells the bundler to put the module into a file of its own, which the browser fetches when the call runs. <code>lazy</code> makes the call on the first render of the component.<br>• Conditional rendering saves work but not download. The static <code>import</code> at the top has already pulled the library into the main file, and that is the most frequent mistake here.<br>• <code>display: none</code> even renders the chart.<br>• <code>memo</code> is about repeated renders, not about files.<br>Wrap it in <code>&lt;Suspense&gt;</code> for the waiting time and in an error boundary in case the download fails. Declare <code>lazy</code> outside the component. To make opening feel instant, start the <code>import()</code> when the mouse reaches the button.",
   "gtVi": "<code>import()</code> viết dạng lời gọi hàm báo cho bundler tách module ra tệp riêng, trình duyệt chỉ tải khi lời gọi đó chạy. <code>lazy</code> gọi nó ở lần render đầu của component.<br>• Render có điều kiện tiết kiệm công vẽ chứ không tiết kiệm tải. <code>import</code> tĩnh ở đầu tệp đã kéo thư viện vào gói chính, và đây là lỗi hay gặp nhất.<br>• <code>display: none</code> thì biểu đồ còn được vẽ luôn.<br>• <code>memo</code> nói về việc render lặp lại, không nói về tệp.<br>Bọc nó trong <code>&lt;Suspense&gt;</code> cho lúc chờ và trong error boundary phòng khi tải hỏng. Khai báo <code>lazy</code> bên ngoài component. Muốn mở ra thấy ngay thì gọi <code>import()</code> từ lúc chuột chạm vào nút."
  },
  {
   "ch": 8,
   "nguon": "rx-8-4-a11y",
   "en": "A row ends with <code>&lt;div onClick={remove}&gt;&lt;TrashIcon /&gt;&lt;/div&gt;</code>. Keyboard users cannot reach it, and a screen reader says nothing. Choose TWO changes that together solve both problems.",
   "vi": "Cuối mỗi dòng có <code>&lt;div onClick={remove}&gt;&lt;TrashIcon /&gt;&lt;/div&gt;</code>. Người dùng bàn phím không tới được, trình đọc màn hình im lặng. Chọn HAI thay đổi mà gộp lại giải quyết được cả hai vấn đề.",
   "pa": [
    [
     "Use <code>&lt;button type=\"button\"&gt;</code> in place of the <code>div</code>",
     "Dùng <code>&lt;button type=\"button\"&gt;</code> thay cho <code>div</code>"
    ],
    [
     "Add <code>aria-label=\"Delete appointment at 14:00\"</code> to the control",
     "Thêm <code>aria-label=\"Delete appointment at 14:00\"</code> cho nút điều khiển"
    ],
    [
     "Add <code>tabIndex={0}</code> to the <code>div</code> and leave the rest as it is",
     "Thêm <code>tabIndex={0}</code> cho <code>div</code> và giữ nguyên phần còn lại"
    ],
    [
     "Add <code>aria-hidden=\"true\"</code> to the <code>div</code> around the icon",
     "Thêm <code>aria-hidden=\"true\"</code> cho <code>div</code> bọc quanh biểu tượng"
    ]
   ],
   "so_dung": 2,
   "gtEn": "A native button can be focused, reacts to Enter and Space, and is announced as a button. The label supplies the name that the icon cannot give. Including the time matters, because otherwise a list of twenty rows offers twenty identical \"Delete\" buttons.<br>• <code>tabIndex</code> lets the focus land on the <code>div</code>, but Enter and Space still do nothing, and it has neither a role nor a name.<br>• <code>aria-hidden</code> removes it from the accessibility tree altogether. It is right for the icon <b>inside</b> a labelled button.<br>First rule of ARIA: if an HTML element already does the job, use it. Check by putting the mouse away and working with Tab, Enter and Space only.",
   "gtVi": "Nút có sẵn thì nhận được tiêu điểm, phản ứng với Enter và Space, và được đọc là nút. Nhãn cho nó cái tên mà biểu tượng không cho được. Ghi cả giờ là cần thiết, không thì danh sách hai mươi dòng có hai mươi nút \"Xoá\" y hệt.<br>• <code>tabIndex</code> cho tiêu điểm dừng ở <code>div</code>, nhưng bấm Enter hay Space vẫn không có gì xảy ra, và nó không có vai trò lẫn tên.<br>• <code>aria-hidden</code> gỡ nó hẳn khỏi cây trợ năng. Thuộc tính này hợp với biểu tượng nằm <b>bên trong</b> một nút đã có nhãn.<br>Luật đầu tiên của ARIA: phần tử HTML nào đã làm được việc thì dùng nó. Kiểm bằng cách cất chuột đi, chỉ dùng Tab, Enter và Space."
  },
  {
   "ch": 8,
   "nguon": "rx-8-4-a11y",
   "en": "A keyboard user presses \"Edit\" in row 12, changes something in a dialog and closes it. The next Tab then starts at the top of the page. Where should the focus go when the dialog closes?",
   "vi": "Người dùng bàn phím bấm \"Sửa\" ở dòng 12, đổi gì đó trong hộp thoại rồi đóng lại. Lần bấm Tab kế tiếp lại bắt đầu từ đầu trang. Khi hộp thoại đóng, tiêu điểm nên về đâu?",
   "pa": [
    [
     "To the \"Edit\" button in row 12",
     "Về nút \"Sửa\" ở dòng 12"
    ],
    [
     "To the heading of the page",
     "Về tiêu đề của trang"
    ],
    [
     "To the first button in the table",
     "Về nút đầu tiên trong bảng"
    ],
    [
     "To the element after the table",
     "Về phần tử nằm sau bảng"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The dialog was a side trip. Afterwards users expect to be where they left off, just as a mouse user still sees row 12. When the focused element vanishes, the browser drops the focus to <code>body</code>, hence the jump to the top.<br>• The heading is suitable after a change of page, not here.<br>• The first button forces the user through eleven rows again.<br>• Behind the table, the user has lost the place as well.<br>The native <code>&lt;dialog&gt;</code> with <code>showModal()</code> restores the focus by itself. If you build your own, remember <code>document.activeElement</code> when opening. And if the row was deleted, choose a sensible neighbour, such as the next row.",
   "gtVi": "Hộp thoại là một chuyến rẽ ngang. Xong việc, người dùng mong về đúng chỗ đang dở, giống như người dùng chuột vẫn nhìn thấy dòng 12. Khi phần tử đang giữ tiêu điểm biến mất, trình duyệt thả tiêu điểm về <code>body</code>, vì vậy mới nhảy lên đầu trang.<br>• Tiêu đề hợp khi đổi trang, không hợp ở đây.<br>• Nút đầu tiên bắt người dùng đi lại mười một dòng.<br>• Ra sau bảng thì cũng mất chỗ.<br><code>&lt;dialog&gt;</code> có sẵn với <code>showModal()</code> tự trả tiêu điểm về. Tự làm thì nhớ <code>document.activeElement</code> lúc mở. Còn nếu dòng đó đã bị xoá, hãy chọn hàng xóm hợp lý, ví dụ dòng kế tiếp."
  },
  {
   "ch": 8,
   "nguon": "rx-8-2-memo",
   "en": "To avoid renders, a developer compares only <code>item</code>. The user types a new note in the parent and then clicks Save in the row. What is saved?<pre><code>const Row = memo(RowBase, (a, b) =&gt; a.item === b.item);\n\n// parent:\n&lt;Row item={item} onSave={() =&gt; save(item.id, note)} /&gt;</code></pre>",
   "vi": "Để đỡ render, một lập trình viên chỉ so <code>item</code>. Người dùng gõ ghi chú mới ở component cha rồi bấm Lưu trong dòng. Cái gì được lưu?<pre><code>const Row = memo(RowBase, (a, b) =&gt; a.item === b.item);\n\n// parent:\n&lt;Row item={item} onSave={() =&gt; save(item.id, note)} /&gt;</code></pre>",
   "pa": [
    [
     "The note as it was when the row last rendered",
     "Ghi chú như lúc dòng đó render lần gần nhất"
    ],
    [
     "The new note, since the parent has rendered again",
     "Ghi chú mới, vì component cha đã render lại"
    ],
    [
     "Nothing, since React has removed the old function",
     "Không gì cả, vì React đã gỡ hàm cũ"
    ],
    [
     "Both notes, since both functions are now attached",
     "Cả hai ghi chú, vì cả hai hàm đều đang được gắn"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Each render of the parent creates a new <code>onSave</code> that remembers the note of <b>that</b> render. The comparison says \"nothing changed\", so <code>Row</code> keeps its first <code>onSave</code>, together with the old note.<br>• The parent does have the new note and the new function. They just never reach the row.<br>• An old function goes on working for as long as somebody holds it.<br>• A prop has one value at a time.<br>This is a stale closure. A comparison function must look at <b>every</b> prop that the component uses, functions included. Better: drop the custom comparison and give <code>onSave</code> a stable identity, for example by passing <code>save</code> and letting the row hand over its ID.",
   "gtVi": "Mỗi lần cha render tạo một <code>onSave</code> mới, nhớ ghi chú của <b>lần render đó</b>. Hàm so sánh nói \"không có gì đổi\", nên <code>Row</code> giữ <code>onSave</code> cũ, kèm luôn ghi chú cũ.<br>• Cha đúng là có ghi chú mới và hàm mới. Chỉ là chúng không bao giờ tới được dòng.<br>• Hàm cũ vẫn chạy chừng nào còn có người giữ nó.<br>• Mỗi lúc một prop chỉ có một giá trị.<br>Đây là stale closure, hàm giữ giá trị cũ. Hàm so sánh phải nhìn <b>mọi</b> prop component dùng tới, kể cả hàm. Tốt hơn: bỏ hàm so sánh tự viết và làm cho <code>onSave</code> ổn định, chẳng hạn truyền <code>save</code> rồi để dòng tự đưa ID của nó."
  },
  {
   "ch": 9,
   "nguon": "rx-9-1-testing-library",
   "en": "A test uses <code>container.querySelector(\".btn-primary\")</code> and breaks after a redesign. The new query should survive restyling and should <b>fail</b> if the button can no longer be recognised by a screen reader. Which one?",
   "vi": "Một test dùng <code>container.querySelector(\".btn-primary\")</code> và hỏng sau khi đổi giao diện. Câu truy vấn mới phải sống sót qua việc đổi kiểu dáng, và phải <b>đỏ</b> nếu trình đọc màn hình không còn nhận ra nút. Chọn câu nào?",
   "pa": [
    [
     "<code>screen.getByRole(\"button\", { name: \"Book\" })</code>",
     "<code>screen.getByRole(\"button\", { name: \"Book\" })</code>"
    ],
    [
     "<code>screen.getByTestId(\"book-button\")</code>",
     "<code>screen.getByTestId(\"book-button\")</code>"
    ],
    [
     "<code>screen.getByText(\"Book\")</code>",
     "<code>screen.getByText(\"Book\")</code>"
    ],
    [
     "<code>container.querySelector(\"button\")</code>",
     "<code>container.querySelector(\"button\")</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>getByRole</code> looks for what a user perceives: something announced as a button, named \"Book\". Colours and class names play no part. If somebody turns it into a clickable <code>div</code>, the test fails, and rightly so.<br>• A test ID survives restyling as well. It also survives the change to a <code>div</code> without any role, so it does not meet the second demand.<br>• <code>getByText</code> finds the word in any element, including a paragraph.<br>• <code>querySelector(\"button\")</code> takes the first button on the page, whichever it is.<br>The recommended order is role, label text, text, and a test ID only as the last resort. If <code>getByRole</code> cannot find your element, the page often has an accessibility problem.",
   "gtVi": "<code>getByRole</code> tìm thứ người dùng cảm nhận được: một thứ được đọc là nút, tên \"Book\". Màu sắc và tên class không liên quan. Ai đó đổi nó thành <code>div</code> bấm được thì test đỏ, và đỏ là đúng.<br>• Test ID cũng sống sót qua việc đổi kiểu dáng. Nhưng nó sống sót luôn cả khi nút bị đổi thành <code>div</code> không vai trò, nên không đạt yêu cầu thứ hai.<br>• <code>getByText</code> tìm chữ đó trong bất kỳ phần tử nào, kể cả một đoạn văn.<br>• <code>querySelector(\"button\")</code> lấy nút đầu tiên trên trang, là nút nào cũng được.<br>Thứ tự nên dùng là vai trò, chữ của nhãn, chữ, còn test ID là cùng đường mới dùng. <code>getByRole</code> không tìm ra phần tử của bạn thì nhiều khi trang đang có lỗi trợ năng."
  },
  {
   "ch": 9,
   "nguon": "rx-9-2-async",
   "en": "A test must prove that \"Loading…\" appears <b>and</b> then goes away. A colleague deletes the loading text from the component by accident. Which test notices?",
   "vi": "Test phải chứng minh chữ \"Đang tải…\" có hiện ra <b>và</b> sau đó biến mất. Một đồng nghiệp lỡ xoá chữ đó khỏi component. Test nào nhận ra?",
   "pa": [
    [
     "Find the text with <code>findByText</code>, then wait for its removal",
     "Tìm chữ bằng <code>findByText</code>, rồi chờ nó bị gỡ"
    ],
    [
     "Wait until <code>queryByText(\"Loading…\")</code> returns <code>null</code>",
     "Chờ tới khi <code>queryByText(\"Loading…\")</code> trả <code>null</code>"
    ],
    [
     "Wait 500 ms, then check that the text is not there",
     "Chờ 500 ms, rồi kiểm rằng chữ không có ở đó"
    ],
    [
     "Find the loaded data, then check that the text is gone",
     "Tìm dữ liệu đã tải, rồi kiểm rằng chữ đã mất"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Only <code>findByText(\"Loading…\")</code> ever requires the text to be there. <code>await screen.findByText(\"Loading…\")</code> fails if it never shows up, and <code>waitForElementToBeRemoved</code> then covers the second half.<br>• <code>null</code> is also the answer when the text never existed, so this passes at once.<br>• The pause has the same gap and makes the test slow and moody.<br>• Looking for the loaded data is a good test of the result. It says nothing about the time in between.<br>General rule: a check for absence proves something only after you have seen the thing present. To keep the text on the screen long enough, delay the mocked response.",
   "gtVi": "Chỉ <code>findByText(\"Loading…\")</code> có lúc đòi chữ phải có mặt. <code>await screen.findByText(\"Loading…\")</code> đỏ nếu chữ không bao giờ hiện, rồi <code>waitForElementToBeRemoved</code> lo nửa sau.<br>• <code>null</code> cũng là câu trả lời khi chữ chưa từng tồn tại, nên test này qua ngay.<br>• Chờ một khoảng thì vẫn hổng đúng chỗ đó, lại làm test chậm và thất thường.<br>• Tìm dữ liệu đã tải là phép kiểm kết quả rất tốt. Nó không nói gì về khoảng thời gian ở giữa.<br>Nguyên tắc chung: kiểm \"không có\" chỉ chứng minh được điều gì đó sau khi bạn đã thấy nó \"có\". Muốn chữ ở lại đủ lâu thì cho phản hồi giả tới trễ."
  },
  {
   "ch": 9,
   "nguon": "rx-9-3-hook",
   "en": "This hook never updates when <code>price</code> changes. Which test reveals that?<pre><code>function usePriceLabel(price) {\n  const [label] = useState(price + \" USD\");\n  return label;\n}</code></pre>",
   "vi": "Hook này không bao giờ cập nhật khi <code>price</code> đổi. Test nào làm lộ điều đó?<pre><code>function usePriceLabel(price) {\n  const [label] = useState(price + \" USD\");\n  return label;\n}</code></pre>",
   "pa": [
    [
     "Render with 10, <code>rerender</code> with 20, expect <code>20 USD</code>",
     "Render với 10, <code>rerender</code> với 20, mong đợi <code>20 USD</code>"
    ],
    [
     "Render with 10, unmount, render with 20, expect <code>20 USD</code>",
     "Render với 10, gỡ ra, render với 20, mong đợi <code>20 USD</code>"
    ],
    [
     "Render with 10 and, separately, with 20, expect both labels",
     "Render với 10 và riêng một lần với 20, mong đợi cả hai nhãn"
    ],
    [
     "Render with 10, <code>rerender</code> with 10, expect <code>10 USD</code> twice",
     "Render với 10, <code>rerender</code> với 10, mong đợi <code>10 USD</code> hai lần"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>useState</code> reads its argument on the first render only. To see that, the <b>same</b> instance has to receive a new value, and <code>rerender</code> does exactly that. The test gets <code>10 USD</code> and fails.<br>• After unmounting, a new instance starts with fresh state and gives the right answer.<br>• Two separate calls are two instances, with the same blind spot.<br>• Rendering again with the same value cannot show a difference.<br>With <code>renderHook</code>: <code>const { result, rerender } = renderHook(p =&gt; usePriceLabel(p), { initialProps: 10 })</code>, then <code>rerender(20)</code>. The fix in the hook is to calculate: <code>return price + \" USD\"</code>.",
   "gtVi": "<code>useState</code> chỉ đọc đối số ở lần render đầu. Muốn thấy điều đó, <b>chính</b> thể hiện ấy phải nhận giá trị mới, và <code>rerender</code> làm đúng việc này. Test nhận <code>10 USD</code> và đỏ.<br>• Gỡ ra rồi thì thể hiện mới bắt đầu với state mới, nên trả lời đúng.<br>• Hai lời gọi riêng là hai thể hiện, cùng một điểm mù.<br>• Render lại với giá trị cũ thì không thể thấy khác biệt.<br>Với <code>renderHook</code>: <code>const { result, rerender } = renderHook(p =&gt; usePriceLabel(p), { initialProps: 10 })</code>, rồi <code>rerender(20)</code>. Cách sửa hook là tính ra luôn: <code>return price + \" USD\"</code>."
  },
  {
   "ch": 9,
   "nguon": "rx-9-2-async",
   "en": "One test calls <code>server.use(...)</code> to make the API answer 500. When it runs before the others, they fail; alone, they pass. Which line in the setup file is missing?",
   "vi": "Một test gọi <code>server.use(...)</code> để API trả 500. Khi nó chạy trước, các test khác đỏ; chạy riêng thì chúng xanh. Tệp cài đặt đang thiếu dòng nào?",
   "pa": [
    [
     "<code>afterEach(() =&gt; server.resetHandlers());</code>",
     "<code>afterEach(() =&gt; server.resetHandlers());</code>"
    ],
    [
     "<code>afterEach(() =&gt; server.restoreHandlers());</code>",
     "<code>afterEach(() =&gt; server.restoreHandlers());</code>"
    ],
    [
     "<code>beforeAll(() =&gt; server.listen());</code>",
     "<code>beforeAll(() =&gt; server.listen());</code>"
    ],
    [
     "<code>afterAll(() =&gt; server.close());</code>",
     "<code>afterAll(() =&gt; server.close());</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>server.use</code> puts a handler in front of the normal ones, and it stays there until someone removes it. <code>resetHandlers</code> after each test goes back to the initial list, so every test starts from the same state.<br>• <code>restoreHandlers</code> sounds right. It makes handlers with <code>{ once: true }</code> usable again and does not remove the added ones.<br>• <code>listen</code> starts the interception, and it obviously works already.<br>• <code>close</code> ends it after the whole file, too late for the tests in between.<br>Order-dependent failures nearly always mean shared state: handlers, a store, <code>localStorage</code>, a query cache, fake timers. Running the tests in random order (<code>vitest --sequence.shuffle</code>) brings them to light early.",
   "gtVi": "<code>server.use</code> đặt một handler lên trước các handler bình thường, và nó nằm đó tới khi có người gỡ. <code>resetHandlers</code> sau mỗi test đưa về danh sách ban đầu, nên test nào cũng bắt đầu từ cùng một trạng thái.<br>• <code>restoreHandlers</code> nghe thì đúng. Nó làm các handler có <code>{ once: true }</code> dùng lại được chứ không gỡ những cái đã thêm.<br>• <code>listen</code> bật việc chặn request, và rõ ràng nó đang chạy rồi.<br>• <code>close</code> tắt nó sau cả tệp, quá muộn cho các test ở giữa.<br>Hỏng theo thứ tự chạy thì gần như luôn là do trạng thái dùng chung: handler, store, <code>localStorage</code>, query cache, đồng hồ giả. Chạy test theo thứ tự ngẫu nhiên (<code>vitest --sequence.shuffle</code>) làm chúng lộ ra sớm."
  },
  {
   "ch": 9,
   "nguon": "rx-9-1-testing-library",
   "en": "The page has a \"Save\" button in the toolbar and another one in the open dialog. The test must click the one in the dialog. Which query is right?<pre><code>const dialog = screen.getByRole(\"dialog\");</code></pre>",
   "vi": "Trang có một nút \"Save\" trên thanh công cụ và một nút nữa trong hộp thoại đang mở. Test phải bấm nút trong hộp thoại. Câu truy vấn nào đúng?<pre><code>const dialog = screen.getByRole(\"dialog\");</code></pre>",
   "pa": [
    [
     "<code>within(dialog).getByRole(\"button\", { name: \"Save\" })</code>",
     "<code>within(dialog).getByRole(\"button\", { name: \"Save\" })</code>"
    ],
    [
     "<code>screen.getByRole(\"button\", { name: \"Save\" })</code>",
     "<code>screen.getByRole(\"button\", { name: \"Save\" })</code>"
    ],
    [
     "<code>screen.getAllByRole(\"button\", { name: \"Save\" })[1]</code>",
     "<code>screen.getAllByRole(\"button\", { name: \"Save\" })[1]</code>"
    ],
    [
     "<code>screen.getByRole(\"button\", { name: \"Save\", hidden: true })</code>",
     "<code>screen.getByRole(\"button\", { name: \"Save\", hidden: true })</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>within</code> offers the same queries, limited to one element. The test then reads like the instruction for a person: in the dialog, press Save.<br>• <code>screen.getByRole</code> finds two buttons and throws \"Found multiple elements\".<br>• Index 1 works today. Another button, or a dialog placed earlier in the document, silently moves the target.<br>• <code>hidden: true</code> also includes elements hidden from assistive technology. That finds more, not fewer.<br><code>getByRole</code> skips everything under <code>aria-hidden=\"true\"</code>. If your dialog marks the background that way while it is open, only one Save is left. So the error can be a hint about the page, not only about the test.",
   "gtVi": "<code>within</code> cho cùng bộ truy vấn đó, giới hạn trong một phần tử. Test đọc lên giống lời chỉ dẫn cho người: trong hộp thoại, bấm Save.<br>• <code>screen.getByRole</code> tìm thấy hai nút và ném \"Found multiple elements\".<br>• Chỉ số 1 thì hôm nay chạy. Có thêm một nút, hoặc hộp thoại nằm sớm hơn trong tài liệu, là đích lặng lẽ dời chỗ.<br>• <code>hidden: true</code> tính cả những phần tử bị ẩn với công nghệ hỗ trợ. Như vậy là tìm ra nhiều hơn chứ không ít đi.<br><code>getByRole</code> bỏ qua mọi thứ nằm dưới <code>aria-hidden=\"true\"</code>. Nếu hộp thoại đánh dấu phần nền như vậy lúc đang mở thì chỉ còn một nút Save. Vậy lỗi này có khi là lời nhắc về trang, không chỉ về test."
  },
  {
   "ch": 9,
   "nguon": "rx-9-4-phong-van",
   "en": "Interview: \"Users sometimes book twice by double-clicking. Write a regression test.\" Which test would have caught the bug?",
   "vi": "Phỏng vấn: \"Người dùng đôi khi đặt hai lần vì bấm đúp. Hãy viết test hồi quy.\" Test nào đã bắt được lỗi này?",
   "pa": [
    [
     "Hold the response back, click twice, expect exactly one POST",
     "Giữ phản hồi lại, bấm hai lần, mong đợi đúng một POST"
    ],
    [
     "Answer at once, click twice, expect one success message",
     "Trả lời ngay, bấm hai lần, mong đợi một thông báo thành công"
    ],
    [
     "Hold the response back, click once, expect a loading text",
     "Giữ phản hồi lại, bấm một lần, mong đợi chữ đang tải"
    ],
    [
     "Answer at once, click once, expect the booking in the list",
     "Trả lời ngay, bấm một lần, mong đợi lịch hẹn trong danh sách"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The damage is a second write, so count the writes. The second click has to land <b>while the first request is running</b>, and a response you control keeps that window open.<br>• With two bookings there is still just one message on the screen, so this test is green despite the bug.<br>• Expecting the loading text describes the display and never clicks twice.<br>• One click and the booking in the list is the happy path.<br>First run the test against the broken code and see it fail; only then does its green mean something. In the interview, add that the server needs protection too, for example an idempotency key, since a retry after a timeout never touches the button.",
   "gtVi": "Thiệt hại nằm ở lần ghi thứ hai, nên hãy đếm số lần ghi. Cú bấm thứ hai phải rơi vào lúc <b>request đầu đang chạy</b>, và phản hồi do bạn điều khiển giữ khoảng đó mở ra.<br>• Có hai lịch thì trên màn hình vẫn chỉ có một thông báo, nên test này xanh dù còn lỗi.<br>• Mong đợi chữ đang tải là tả phần hiển thị, và không hề bấm hai lần.<br>• Bấm một lần rồi thấy lịch trong danh sách là đường suôn sẻ.<br>Hãy chạy test trên mã còn lỗi và thấy nó đỏ trước; khi đó màu xanh mới có nghĩa. Trong buổi phỏng vấn, nói thêm rằng máy chủ cũng cần được bảo vệ, ví dụ bằng idempotency key, vì gọi lại sau khi quá giờ thì không hề đụng tới nút."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "ch": 5,
   "nguon": "rx-5-4-url-state",
   "points": 5,
   "en": "<p>The filters of an article list live in the URL, so that links can be shared. When the user changes the tags or the page, the other parameters in the address must survive.</p><p>Implement <code>setFilters(query, tags, page)</code>. <code>query</code> is the search string of the URL, with or without <code>?</code>:</p><ul><li>Keep all parameters except <code>tag</code> and <code>page</code>, including their order and repeated names.</li><li>Remove all old <code>tag</code> and <code>page</code> entries.</li><li>Append the new tags as <code>tag=…</code>: trim them, leave out empty ones, and keep only the first of equal tags.</li><li>Append <code>page</code> at the end, but only if it is greater than 1.</li><li>Return the text of a <code>URLSearchParams</code>, without <code>?</code> at the front.</li></ul><p><b>Example.</b> <code>setFilters(\"?page=4&amp;view=grid&amp;tag=old\", [\"new\", \" new\"], 3)</code> returns <code>view=grid&amp;tag=new&amp;page=3</code>. After trimming, both tags are <code>new</code>, so there is only one. For page 1 the result would be <code>view=grid&amp;tag=new</code>, since page 1 is the default and need not appear in a link.</p><p><b>Grading, one point each:</b> other parameters kept with repeats; old values removed completely; tags cleaned and without duplicates; correct encoding and page 1 left out. Do not join the text by hand: a tag such as <code>x+y</code> must become <code>x%2By</code>, otherwise the plus turns into a space when read.</p>",
   "vi": "<p>Bộ lọc của danh sách bài viết nằm trên URL để chia sẻ link được. Khi người dùng đổi nhãn hoặc đổi trang, các tham số khác trong địa chỉ phải còn nguyên.</p><p>Viết <code>setFilters(query, tags, page)</code>. <code>query</code> là chuỗi tìm kiếm của URL, có hoặc không có <code>?</code>:</p><ul><li>Giữ mọi tham số trừ <code>tag</code> và <code>page</code>, kể cả thứ tự và tên bị lặp.</li><li>Xoá mọi mục <code>tag</code> và <code>page</code> cũ.</li><li>Thêm các nhãn mới dạng <code>tag=…</code>: cắt khoảng trắng hai đầu, bỏ nhãn rỗng, nhãn trùng thì chỉ giữ cái đầu.</li><li>Thêm <code>page</code> ở cuối, nhưng chỉ khi lớn hơn 1.</li><li>Trả về chuỗi của một <code>URLSearchParams</code>, không có <code>?</code> ở đầu.</li></ul><p><b>Ví dụ.</b> <code>setFilters(\"?page=4&amp;view=grid&amp;tag=old\", [\"new\", \" new\"], 3)</code> trả <code>view=grid&amp;tag=new&amp;page=3</code>. Cắt khoảng trắng xong thì hai nhãn đều là <code>new</code>, nên chỉ còn một. Với trang 1, kết quả là <code>view=grid&amp;tag=new</code>, vì trang 1 là mặc định, không cần ghi vào link.</p><p><b>Cách chấm, mỗi ý một điểm:</b> giữ tham số khác kể cả mục lặp; xoá hết giá trị cũ; nhãn sạch và không trùng; mã hoá đúng và bỏ trang 1. Đừng tự ghép chuỗi: nhãn như <code>x+y</code> phải thành <code>x%2By</code>, không thì lúc đọc dấu cộng biến thành dấu cách.</p>",
   "cho": "const query = \"?q=a+b&tag=old&sort=time&q=x&page=9&tag=gone\";",
   "viet": "// filters",
   "chay": "console.log(setFilters(query, [\" red \", \"red\", \"\", \"x+y\", \"a b\"], 2));\nconsole.log(setFilters(query, [], 1));\nconsole.log(setFilters(\"page=2\", [\" \"], 1) === \"\");",
   "giai": "function setFilters(query, tags, page) {\n  const params = new URLSearchParams(query);\n  params.delete(\"tag\");\n  params.delete(\"page\");\n  const clean = new Set(tags.map(tag => tag.trim()));\n  for (const tag of clean) if (tag) params.append(\"tag\", tag);\n  if (page > 1) params.append(\"page\", String(page));\n  return params.toString();\n}",
   "ket_qua": "q=a+b&sort=time&q=x&tag=red&tag=x%2By&tag=a+b&page=2\nq=a+b&sort=time&q=x\ntrue",
   "rubric": [
    [
     "part1",
     "Preserve unrelated parameters",
     "Giữ tham số không liên quan",
     4
    ],
    [
     "part2",
     "Normalize and deduplicate tags",
     "Chuẩn hoá và loại trùng tag",
     4
    ],
    [
     "part3",
     "Encode values and omit page one",
     "Mã hoá giá trị và bỏ trang một",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "params.append(\"tag\", tag)",
     "params.set(\"tag\", tag)"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "String(page)",
     "page.toString()"
    ]
   ]
  },
  {
   "id": "PT2-B",
   "ch": 6,
   "nguon": "rx-6-3-mutation",
   "points": 5,
   "en": "<p>Titles are changed optimistically: the new title appears at once, and the server answers later. If the server refuses, the old title has to come back, but only if nobody has edited the row again in the meantime.</p><p>Implement <code>rollback(rows, failed)</code>. A row has at least a unique <code>id</code>, a <code>title</code> and a <code>revision</code> number. <code>failed</code> is <code>{id, revision, previous}</code>:</p><ul><li>Restore <code>failed.previous</code> as the title only if a row with this <code>id</code> has the <b>same revision</b> as the failed operation.</li><li>Leave <code>revision</code> as it is.</li><li>If there is nothing to change, return the original array. That includes a title that already equals <code>previous</code>.</li><li>Otherwise copy only the array and the affected row, and keep all other fields.</li></ul><p><b>Example.</b> <code>rows = [{id: \"p\", title: \"Draft 2\", revision: 8}]</code>.</p><ul><li><code>rollback(rows, {id: \"p\", revision: 8, previous: \"Draft 1\"})</code> gives a new array with the title \"Draft 1\" and still revision 8.</li><li>With <code>revision: 7</code> the answer belongs to an older edit. The user has typed something newer since then, so <code>rows</code> comes back unchanged.</li></ul><p><b>Grading, one point each:</b> checking ID and revision; restoring only the title; original array when nothing changes; input and other rows untouched.</p>",
   "vi": "<p>Tiêu đề được đổi theo kiểu lạc quan: tiêu đề mới hiện ngay, máy chủ trả lời sau. Nếu máy chủ từ chối thì tiêu đề cũ phải quay lại, nhưng chỉ khi trong lúc đó chưa ai sửa dòng này thêm lần nữa.</p><p>Viết <code>rollback(rows, failed)</code>. Mỗi dòng ít nhất có <code>id</code> không trùng, <code>title</code> và số <code>revision</code>. <code>failed</code> là <code>{id, revision, previous}</code>:</p><ul><li>Chỉ khôi phục <code>failed.previous</code> làm tiêu đề nếu có dòng mang <code>id</code> này với <b>cùng revision</b> như thao tác bị lỗi.</li><li>Giữ nguyên <code>revision</code>.</li><li>Không có gì để đổi thì trả mảng gốc. Kể cả khi tiêu đề vốn đã bằng <code>previous</code>.</li><li>Ngược lại, chỉ chép mảng và dòng bị ảnh hưởng, giữ mọi trường khác.</li></ul><p><b>Ví dụ.</b> <code>rows = [{id: \"p\", title: \"Draft 2\", revision: 8}]</code>.</p><ul><li><code>rollback(rows, {id: \"p\", revision: 8, previous: \"Draft 1\"})</code> cho mảng mới có tiêu đề \"Draft 1\" và vẫn là revision 8.</li><li>Với <code>revision: 7</code>, câu trả lời thuộc về một lần sửa cũ hơn. Từ đó người dùng đã gõ cái mới hơn, nên <code>rows</code> trả về nguyên vẹn.</li></ul><p><b>Cách chấm, mỗi ý một điểm:</b> kiểm ID và revision; chỉ khôi phục tiêu đề; trả mảng gốc khi không đổi; không đụng đầu vào và các dòng khác.</p>",
   "cho": "const rows = [{id: \"x\", title: \"new\", revision: 3}, {id: \"y\", title: \"other\", revision: 3}];",
   "viet": "// rollback",
   "chay": "for (const [id, revision, previous] of [[\"x\", 2, \"old\"], [\"x\", 3, \"old\"], [\"x\", 3, \"new\"], [\"z\", 3, \"old\"]]) {\n  const next = rollback(rows, {id, revision, previous});\n  console.log(next[0].title, next[0].revision, next === rows, next[1] === rows[1], rows[0].title);\n}",
   "giai": "function rollback(rows, failed) {\n  const row = rows.find(item => item.id === failed.id);\n  if (!row || row.revision !== failed.revision || row.title === failed.previous) return rows;\n  return rows.map(item => item === row ? {...item, title: failed.previous} : item);\n}",
   "ket_qua": "new 3 true true new\nold 3 false true new\nnew 3 true true new\nnew 3 true true new",
   "rubric": [
    [
     "part1",
     "Check operation identity",
     "Kiểm tra định danh thao tác",
     4
    ],
    [
     "part2",
     "Restore only the previous title",
     "Chỉ khôi phục tiêu đề trước",
     4
    ],
    [
     "part3",
     "Preserve newer edits and references",
     "Giữ chỉnh sửa mới và tham chiếu",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "row.revision !== failed.revision",
     "row.revision > failed.revision + 1"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "item === row",
     "item.id === failed.id"
    ]
   ]
  }
 ]
});
