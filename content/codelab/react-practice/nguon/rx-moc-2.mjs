import { task } from './_chung.mjs';
import { moduleOf, text, list, attr, click, type, hidden } from './_chung2.mjs';

export default moduleOf('rx-moc-2', '42', 'H', [
task('project','Repair queue with search and completion controls~Hàng đợi sửa chữa có tìm kiếm và đánh dấu hoàn tất',`
import {useState} from 'react';
const jobs = [
  {id:'A1',device:'Quạt',shift:'Sáng'},
  {id:'A3',device:'Quạt',shift:'Sáng'},
  {id:'B2',device:'Đèn bàn',shift:'Tối'}
];

function Controls({term,waiting,onSearch,onToggle}) {
  return (
    <section aria-label="Bộ lọc">
      <label>
        Thiết bị
        <input aria-label="Thiết bị" value={term}
          onChange={e => onSearch(e.target.value)} />
      </label>
      <button type="button"
        aria-pressed={waiting}
        onClick={onToggle}>
        Chờ sửa
      </button>
    </section>
  );
}

function Job({job,done,onToggle}) {
  return <li>
    <h3>{job.id} · {job.device}</h3>
    <button aria-label={'Xong '+job.id} aria-pressed={done} onClick={onToggle}>Xong</button>
  </li>;
}

export default function App() {
  const [term,setTerm] = useState('');
  const [waiting,setWaiting] = useState(false);
  const [done,setDone] = useState([]);
  const visible = jobs.filter(job =>
    job.device.includes(term) && (!waiting || !done.includes(job.id))
  );

  function toggle(id) {
    setDone(old => old.includes(id) ? old.filter(x => x !== id) : [...old,id]);
  }

  return <main>
    <h1>Quầy sửa chữa</h1>
    <Controls term={term} waiting={waiting}
      onSearch={setTerm} onToggle={() => setWaiting(!waiting)} />
    <p>Hoàn tất {done.length}/3</p>
    {visible.length === 0 && <p role="status">Không có phiếu</p>}
    <ol>{visible.map(job => <Job key={job.id} job={job}
      done={done.includes(job.id)} onToggle={() => toggle(job.id)} />)}</ol>
  </main>;
}`,
['setDone(old => old.includes(id) ? old.filter(x => x !== id) : [...old,id]);','setDone([]);','setDone([id]);'],
'A technician needs to mark individual tickets complete. Two fans share a name, and the waiting list must hide only the completed ticket. The supervisor still needs a total across all shifts.~Kỹ thuật viên cần đánh dấu xong từng phiếu. Hai quạt cùng tên và danh sách chờ chỉ được ẩn phiếu đã xong. Giám sát vẫn cần tổng của mọi ca.',
['Toggle completion by id. Each Xong button has the accessible name Xong plus the id and exposes its pressed state.~Đảo hoàn tất theo id. Mỗi nút Xong có tên trợ năng Xong kèm id và báo trạng thái nhấn.','Filter by the exact device substring and combine it with the Chờ sửa toggle. Show Không có phiếu in status when empty.~Lọc theo chuỗi con chính xác của thiết bị và kết hợp nút Chờ sửa. Hiện Không có phiếu trong status khi trống.','Keep the global Hoàn tất count across all filters. Keep the original ticket order.~Giữ số Hoàn tất toàn cục qua mọi bộ lọc. Giữ thứ tự phiếu gốc.'],
['Mark A1, type Quạt and enable Chờ sửa.~Kỹ thuật viên đánh dấu A1, gõ “Quạt” rồi bật “Chờ sửa”.','The result is Hoàn tất 1/3, A3 · Quạt.~Bảng báo “Hoàn tất 1/3” và chỉ còn phiếu “A3 · Quạt”.'],
'Keep the existing data, separate Job component and immutable updates. Do not store filtered rows.~Giữ dữ liệu, component Job riêng và cập nhật bất biến. Không lưu dòng đã lọc.',
['List the independent choices first. The search text, waiting toggle and completed identifiers each represent an action that the user can reverse.~Liệt kê lựa chọn độc lập trước. Chữ tìm, nút chờ và định danh hoàn tất đều biểu diễn thao tác người dùng có thể đảo lại.',
'Read the two fan records. Their devices match, so the completion handler must use a unique ticket id to distinguish them.~Đọc hai bản ghi quạt. Thiết bị giống nhau nên hàm hoàn tất phải dùng id phiếu duy nhất để phân biệt.',
'For a new completion append the identifier to a fresh array. For an existing completion remove only that identifier with filter.~Khi hoàn tất mới, thêm định danh vào mảng mới. Khi đã hoàn tất, dùng filter bỏ đúng định danh đó.',
'The visible predicate combines the two restrictions. The total uses all completed ids, so changing the query cannot reduce it. The waiting view can hide a completed ticket, but the total still includes it until someone reverses the action.~Điều kiện hiển thị kết hợp hai giới hạn. Tổng dùng mọi id đã xong nên đổi từ tìm không làm tổng giảm. Khi kỹ thuật viên bật bộ lọc chờ sửa, phiếu đã xong biến mất khỏi danh sách. Tổng hoàn tất vẫn tính phiếu đó đến khi họ bỏ đánh dấu.',
'Replacing the entire array with the last id drops A1 when A3 is marked. The hidden two ticket check expects two completions.~Thay cả mảng bằng id cuối làm mất A1 khi đánh dấu A3. Ca kiểm ẩn hai phiếu mong đợi hai lượt hoàn tất.',
'Use a record keyed by id if each repair needs a completion note or timestamp. An array is enough for three boolean choices.~Dùng object theo id nếu mỗi sửa chữa cần ghi chú hoặc thời điểm hoàn tất. Mảng đủ cho ba lựa chọn đúng sai.'],
[text('main > p','Hoàn tất 1/3',click('button',1)),list('h3',['A3 · Quạt'],click('button',1),type('input','Quạt'),click('button')),text('[role="status"]','Không có phiếu',type('input','Xe')),hidden(text('main > p','Hoàn tất 2/3',click('button',1),click('button',2))),hidden(attr('button[aria-label="Xong A1"]','aria-pressed','false',click('button',1),click('button',1))),hidden(list('h3',['B2 · Đèn bàn'],click('button',1),click('button',2),click('button')))])
]);
