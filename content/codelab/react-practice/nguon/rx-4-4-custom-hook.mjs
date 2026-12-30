import { ticket, brief, readingPair, lesson, q, text, prop, count, label, hidden, click, type, reload } from './_moi.mjs';

export default lesson('rx-4-4-custom-hook','6 7 14 18 24','EEMMH',
'An editor wants each draft to survive a reload. Several pages use the same storage rules, and the team wants to extract them.~Biên tập viên muốn bản nháp còn sau khi tải lại. Nhiều trang dùng chung quy tắc lưu nên nhóm muốn tách logic thành hook.',
readingPair('Storage defaults and delayed search~Giá trị mặc định và tìm kiếm trì hoãn',
'A reviewer checks the draft hook and a search scheduler. Empty strings and cancelled searches are easy to mishandle.~Người duyệt kiểm hook lưu nháp và bộ hẹn tìm kiếm. Hai trường hợp dễ nhầm là chuỗi rỗng và lượt tìm đã hủy.',
q("const saved = '';\n[saved ?? 'A', saved || 'A'].map(x=>x || 'empty').join(', ')",'What do the fallback expressions produce?~Hai biểu thức dự phòng trả về gì?','empty, A|A, A|empty, empty|null, A','The first operator replaces only null and undefined. The second also replaces an empty string.~Toán tử đầu chỉ thay null và undefined. Toán tử sau thay cả chuỗi rỗng.'),
q("let pending;\nfor(const term of ['m','mo','moc']) pending=()=>term;\npending()",'Only the final pending callback fires. What does it return?~Chỉ hàm đang chờ cuối cùng chạy. Hàm đó trả về gì?','moc|mo|m|undefined','Replacing the pending callback leaves the final search term available at execution.~Hàm mới thay hàm đang chờ trước đó nên khi chạy, nó đọc từ tìm kiếm cuối cùng.'),
['Read the initial stored value before choosing a fallback. An empty string records a deliberate edit, while a missing entry has no stored value.~Bạn đọc giá trị đã lưu trước khi chọn mặc định. Chuỗi rỗng có thể là kết quả người dùng cố ý xóa chữ. Mục bị thiếu thì chưa có giá trị lưu.',
'Compare the two fallbacks. A nullish check preserves the empty draft and a truthiness check chooses the supplied default instead.~Bạn so hai phép dự phòng. Phép kiểm null hoặc undefined giữ bản nháp trống, còn phép kiểm đúng sai theo giá trị sẽ chọn chữ mặc định.',
'In the second example, every iteration makes a fresh function. It holds the word from that iteration, and the variable pending changes to point at it.~Ở ví dụ thứ hai, mỗi vòng lặp tạo một hàm mới. Hàm đó giữ từ của lượt tương ứng và biến pending chuyển sang trỏ vào hàm mới.',
'Only the final callback runs. A real debounce hook delays a search until typing pauses and cancels earlier scheduled work during cleanup.~Chỉ hàm cuối chạy. Hook debounce thực tế đợi người dùng ngừng gõ rồi mới tìm, đồng thời hủy việc đã hẹn trước trong bước dọn dẹp.',
'Reading the first term ignores the replacements. A debounce hook with no cancellation could actually run all three searches in a row.~Nếu chọn từ đầu tiên, bạn đã bỏ qua hai lần thay hàm. Hook debounce thiếu bước hủy có thể chạy cả ba lượt tìm liên tiếp.',
'Use immediate filtering for short local lists. A delayed search is useful when each new query would request data from a service.~Bạn có thể lọc ngay nếu danh sách cục bộ ngắn. Trì hoãn hữu ích khi mỗi lần gõ đều có thể phát sinh một yêu cầu tới dịch vụ.']),
[
brief('a','Restoring an empty saved draft~Khôi phục bản nháp đã xóa chữ',`
function useDraft() {
  return React.useState(()=>localStorage.getItem('draft') ?? 'Mẫu');
}
export default function App() {
  const [text,setText] = useDraft();
  return <input aria-label="Nháp" value={text} onChange={e=>setText(e.target.value)} />;
}`,["localStorage.getItem('draft') ?? 'Mẫu'","'Mẫu'","localStorage.getItem('draft') || 'Mẫu'"],
'An editor clears a draft. The original sample text comes back when the screen opens again.~Biên tập viên xóa chữ trong bản nháp. Khi mở lại màn hình, chữ mẫu xuất hiện trở lại.',
'The editor opens a saved blank draft.~Biên tập viên mở bản nháp đã lưu với nội dung rỗng.','The field is empty.~Ô nhập vẫn trống.',
['Read draft on the first render. Use Mẫu only for a missing entry.~Khi mở trang, hook đọc khóa draft. Chỉ khi khóa chưa tồn tại thì ô nhập mới hiện “Mẫu”.','Preserve a stored empty string and allow further edits.~Nếu đã lưu chuỗi rỗng, ô nhập phải giữ nguyên và cho phép sửa tiếp.'],
['Locate the lazy initializer passed to useState. React calls it to obtain the starting value when the draft editor mounts.~Bạn tìm hàm khởi tạo truyền vào useState. React gọi hàm này để lấy nội dung ban đầu khi gắn trình sửa bản nháp.',
'The browser returns null if a storage key is absent. A stored empty string represents a value that the user deliberately entered.~Trình duyệt trả null khi khóa chưa tồn tại. Chuỗi rỗng đã lưu biểu thị một giá trị mà người dùng đã chủ động chọn.',
'Use the fallback only for missing data. The editor can then accept the blank draft without reintroducing the earlier sample text.~Bạn chỉ dùng chữ mặc định khi thiếu dữ liệu. Trình sửa nhờ vậy giữ được bản nháp trống mà không đưa chữ mẫu cũ trở lại.',
'After mounting, typing updates the existing state. Reading storage again on every render could overwrite a partially edited value before it is saved.~Sau khi mở trang, người dùng gõ chữ để cập nhật state. Nếu đọc lại kho mỗi lần render, chương trình có thể ghi đè phần đang sửa trước khi lưu.'],
'The initializer distinguishes a missing key from a stored blank string.~Hàm khởi tạo sau phân biệt khóa chưa có với chuỗi trống đã lưu.',
'Using the logical OR fallback fails the hidden empty draft check because it treats an empty string as false.~Nếu dùng phép hoặc, ca ẩn mở bản nháp trống sẽ trượt vì chuỗi rỗng được coi là sai.',
'For a field that must always contain text, a fallback for empty strings may be appropriate. This editor permits empty drafts.~Nếu ô bắt buộc có chữ, bạn có thể dùng giá trị dự phòng cho chuỗi rỗng. Trình sửa này cho phép bản nháp trống.',
[label('input'),prop('input','value','Mẫu'),hidden({...prop('input','value',''),khoCucBo:{draft:''}})]),
brief('f','One storage hook for two drafts~Một hook lưu hai bản nháp riêng',`
function useDraft(key) {
  const [value,setValue] = React.useState(()=>localStorage.getItem(key) ?? '');
  React.useEffect(()=>{ localStorage.setItem(key,value); },[key,value]);
  return [value,setValue];
}
export default function App() {
  const [a,setA] = useDraft('title');
  const [b,setB] = useDraft('body');
  return <main>
    <input aria-label="Tiêu đề" value={a} onChange={e=>setA(e.target.value)} />
    <input aria-label="Nội dung" value={b} onChange={e=>setB(e.target.value)} />
  </main>;
}`,['localStorage.setItem(key,value);',"localStorage.setItem('draft',value);","localStorage.setItem('title',value);"],
'An editor writes a headline and a body. After a reload, one field loses its text because the two writes collide.~Biên tập viên nhập tiêu đề và nội dung. Khi tải lại, một ô mất chữ vì hai lần ghi dùng chung khóa.',
'The editor writes “Tin” and “Mới” and reloads.~Biên tập viên gõ “Tin” và “Mới” rồi tải lại trang.','Both fields retain their own values.~Hai ô giữ đúng nội dung riêng.',
['Keep one reusable hook with separate storage keys for each field.~Bạn dùng chung một hook nhưng mỗi ô phải lưu dưới khóa riêng.','After a reload, restore both values without swapping them.~Khi tải lại, chương trình phải khôi phục đúng chữ cho từng ô.'],
['Compare the two calls. They use different keys and separate React state cells even though their logic comes from the same hook.~Bạn so hai lời gọi. Chúng dùng khóa và vùng state riêng dù cùng gọi một hook.',
'The initializer reads the provided key. The write needs to target the same location so that the next session can recover the correct field.~Hàm khởi tạo đọc khóa được truyền vào. Lần ghi phải tới đúng vị trí đó để phiên sau khôi phục được nội dung của ô tương ứng.',
'Track both the key and the value. The effect writes after a change has committed, and it can also synchronize a newly supplied key.~Bạn theo dõi cả khóa và giá trị. Effect ghi sau khi React cập nhật giao diện và cũng có thể đồng bộ khi bên gọi truyền khóa mới.',
'On reload React mounts two new hook instances. Each initializer can read its own saved text instead of falling back to an empty field.~Khi tải lại, React tạo hai bản hook mới. Mỗi hàm khởi tạo đọc chữ đã lưu của riêng ô đó thay vì dùng chuỗi trống.'],
'The same argument identifies the read and write locations.~Đối số key xác định cả nơi đọc và nơi ghi.',
'Always writing title leaves the body empty. The hidden reload check reads the second field to catch a collision that the first field alone cannot reveal.~Nếu luôn ghi vào title, ô nội dung sẽ trống. Ca ẩn tải lại kiểm ô thứ hai để phát hiện lỗi mà việc chỉ kiểm ô đầu dễ bỏ sót.',
'Use a single serialized object if both values must be updated as a unit. Independent keys suit two separately editable drafts.~Nếu phải cập nhật hai giá trị cùng lúc, bạn có thể lưu một object. Hai khóa riêng phù hợp với hai bản nháp có thể sửa độc lập.',
[label('input'),prop('input[aria-label="Tiêu đề"]','value','Tin',type('input','Tin'),reload),hidden(prop('input[aria-label="Nội dung"]','value','Mới',type('input','Tin'),type('input','Mới',1),reload))],
ticket('Should the two fields share a storage key?~Hai ô có dùng chung khóa lưu không?','No. Restore the headline and body independently.~Mỗi ô có khóa riêng. Khi tải lại, ứng dụng phải khôi phục đúng từng ô.',
['Reused the draft hook for both fields.~Dùng chung hook cho hai ô.','Saved each value under its own key.~Lưu mỗi giá trị dưới khóa riêng.','Kept text editable after reload.~Giữ khả năng sửa sau khi tải lại.','Checked two distinct values after reload.~Kiểm hai nội dung khác nhau sau khi tải lại.'])),
brief('c','Restoring the tab title after closing a preview~Khôi phục tiêu đề tab khi đóng bản xem trước',`
function useTitle(value) {
  React.useEffect(()=>{
    const previous = document.title;
    document.title = value;
    return ()=>{document.title = previous;};
  },[value]);
}
function Preview() {
  useTitle('Xem trước');
  return <p>Đang xem</p>;
}
export default function App() {
  const [open,setOpen]=React.useState(false);
  const [title,setTitle]=React.useState('');
  return <main>
    <button onClick={()=>setOpen(!open)}>Đổi màn hình</button>
    <button onClick={()=>setTitle(document.title || 'Trống')}>Đọc tab</button>
    {open && <Preview />}
    <output>{title}</output>
  </main>;
}`,['return ()=>{document.title = previous;};','','return ()=>{document.title = value;};'],
'A copy editor closes a preview. The tab still identifies a document that is no longer open.~Biên tập viên đóng bản xem trước. Tiêu đề tab vẫn ghi tên tài liệu đã đóng.',
'The editor opens the preview and reads the tab.~Biên tập viên mở bản xem trước rồi bấm “Đọc tab”.','The result is Xem trước.~Dòng kết quả ghi “Xem trước”.',
['When Preview mounts, set the browser title to Xem trước.~Khi Preview xuất hiện, tiêu đề tab phải đổi thành “Xem trước”.','Restore the former title on unmount. The read button reports Trống for an empty title.~Khi đóng bản xem trước, hook phải khôi phục tiêu đề cũ. Nút đọc báo “Trống” nếu tiêu đề rỗng.'],
['Find the component that owns the temporary title. Preview mounts only when the main page switches into its open state.~Bạn tìm component quản lý tiêu đề tạm thời. Preview chỉ xuất hiện khi trang chính chuyển sang chế độ mở.',
'The setup reads the title before replacing it. That ordering lets the cleanup remember the exact earlier value even if it was empty.~Hàm thiết lập đọc tiêu đề trước khi thay nó. Nhờ thứ tự này, hàm dọn dẹp giữ đúng giá trị trước đó kể cả khi tiêu đề rỗng.',
'React calls the returned function when Preview is removed. The assignment restores the title without requiring the parent to know the former value.~Khi Preview bị gỡ, React gọi hàm được trả về. Phép gán khôi phục tiêu đề mà component cha không cần biết nội dung trước đó.',
'The read button samples the browser state after the switch. Its output is intentionally independent of the preview paragraph and remains visible after closing.~Nút đọc lấy trạng thái trình duyệt sau khi đổi màn hình. Dòng kết quả độc lập với đoạn văn xem trước nên vẫn còn sau khi đóng.'],
'The cleanup uses the value captured before the assignment.~Hàm dọn dẹp dùng giá trị đã giữ trước phép gán.',
'Restoring the new value leaves the preview title in place. The hidden close-and-read check expects the earlier empty title.~Nếu gán lại tiêu đề mới, tab vẫn ghi “Xem trước”. Ca ẩn đóng rồi đọc tab mong đợi tiêu đề rỗng ban đầu.',
'Set a permanent page title in a route component if the title should remain after its child closes. This preview has temporary ownership.~Nếu tiêu đề phải giữ nguyên khi đóng thành phần con, bạn có thể đặt nó ở component trang. Bản xem trước chỉ quản lý tiêu đề tạm thời.',
[text('p','Đang xem',click('button')),text('output','Xem trước',click('button'),click('button',1)),hidden(text('output','Trống',click('button'),click('button'),click('button',1)))]),
brief('e','Cancelling pending searches in a custom hook~Hủy lượt tìm đang chờ trong hook tự viết',`
function useSearch(term,clock) {
  const [result,setResult]=React.useState('');
  React.useEffect(()=>{
    const id = clock.schedule(()=>setResult(term));
    return ()=>clock.cancel(id);
  },[term,clock]);
  return result;
}
function createClock() {
  const jobs = new Map();
  let next=0;
  return {
    schedule(fn){jobs.set(++next,fn);return next;},
    cancel(id){jobs.delete(id);},
    flush(){for(const fn of jobs.values())fn();jobs.clear();},
    count(){return jobs.size;}
  };
}
export default function App() {
  const [clock]=React.useState(createClock);
  const [term,setTerm]=React.useState('');
  const result = useSearch(term,clock);
  return <main>
    <input aria-label="Tìm" value={term} onChange={e=>setTerm(e.target.value)} />
    <button onClick={()=>clock.flush()}>Chạy</button>
    <p role="status">{result || 'Chưa tìm'}</p>
    <output>Chờ {clock.count()}</output>
  </main>;
}`,['return ()=>clock.cancel(id);','','return ()=>clock.cancel(id+1);'],
'A search panel schedules a request for every edit. The team wants a reproducible test of cancellation without waiting for real time.~Bảng tìm kiếm hẹn một lượt tìm mỗi lần sửa chữ. Nhóm muốn thử việc hủy lượt cũ mà không phải đợi đồng hồ thật.',
'The visitor types A, then An, then presses Chạy.~Khách gõ A, sửa thành An rồi bấm “Chạy”.','The search result is An.~Kết quả tìm kiếm là An.',
['Keep only the latest scheduled callback. The initial empty term also schedules one callback.~Chỉ giữ hàm chờ mới nhất. Lúc mở trang, từ tìm rỗng cũng tạo một lượt chờ.','Chạy executes pending callbacks. Before the click display the current pending count in output.~Nút “Chạy” thực hiện các lượt chờ. Trước khi bấm, dòng output phải hiện số lượt đang chờ.'],
['Read the clock implementation. Every schedule call inserts a new function into a map and returns its identifier to the hook.~Bạn đọc cách đồng hồ giả hoạt động. Mỗi lần gọi schedule, chương trình thêm hàm mới vào Map rồi trả mã lượt hẹn cho hook.',
'The setup captures the current term. If the visitor edits the field, the old value stays inside the earlier pending callback.~Hàm thiết lập giữ từ tìm hiện tại. Khi người dùng sửa ô, hàm đang chờ trước đó vẫn giữ chữ cũ trong phạm vi của nó.',
'Return a cleanup for that exact identifier. React cancels the earlier job before scheduling a replacement with the latest term.~Bạn trả về hàm dọn dẹp cho đúng mã lượt hẹn. React hủy lượt trước rồi mới đặt lượt khác với từ tìm mới nhất.',
'The test clock executes work only when the visitor clicks. Checking the pending count before that click exposes duplicated work even when the final result looks correct.~Đồng hồ giả chỉ chạy khi khách bấm nút. Nếu kiểm số lượt chờ trước cú bấm, bạn sẽ phát hiện lượt dư dù kết quả cuối cùng vẫn đúng.'],
'The identifier connects each setup to its own cleanup.~Mã lượt hẹn nối mỗi lần thiết lập với hàm dọn dẹp tương ứng.',
'Cancelling the next identifier leaves the existing callback queued. The hidden two-edit check expects exactly one pending job.~Nếu hủy mã kế tiếp, hàm hiện tại vẫn nằm trong hàng đợi. Ca ẩn sửa chữ hai lần mong đợi đúng một lượt chờ.',
'Use clearTimeout in an actual debounce hook. A manually advanced clock lets the learner reproduce the sequence without real delays.~Trong hook debounce thật, bạn có thể dùng clearTimeout. Đồng hồ điều khiển bằng nút giúp người học tái hiện thao tác mà không cần chờ.',
[text('p','Chưa tìm',type('input','A')),text('p','An',type('input','A'),type('input','An'),click('button')),hidden(text('output','Chờ 1',type('input','A'),type('input','An')))])
]);
