import { reading } from './_doc.mjs';
import { task } from './_chung.mjs';
import { warm, read, ticket, interview, moduleOf, text, list, count, source, hidden } from './_chung2.mjs';

export default moduleOf('rx-1-4-chia-nho', '4 5 8 15 12', 'EEEMM', [
warm('Workshop headings with report counts~Tiêu đề xưởng kèm số biên bản',`
function Heading({ site, count }) {
  return <header>
    <h1>{site}</h1><p>Biên bản {count}</p>
  </header>;
}

export default function App() {
  return <main><Heading site="Xưởng 1" count={2} /><Heading site="Xưởng 2" count={0} /></main>;
}`,['<p>Biên bản {count}</p>','<p>Biên bản</p>','<p>Biên bản {count || 2}</p>'],
'A supervisor compares two inspection summaries. The missing report counts make it hard to tell if a workshop has been visited.~Giám sát viên so hai bản tóm tắt kiểm tra. Thiếu số biên bản khiến họ khó biết xưởng đã được kiểm tra chưa.',
['In Heading show the site in h1 and the report count in a paragraph under it.~Trong Heading hiện site trong h1 và số biên bản ở đoạn văn bên dưới.','Use Biên bản followed by the numeric count including zero.~Dùng Biên bản rồi tới số count, kể cả không.'],
['Read Xưởng 1.~Giám sát viên mở báo cáo Xưởng 1 và thấy “Biên bản 2”.','The result is Biên bản 2.~Kết quả hiển thị là Biên bản 2.'],
['Draw one box around each workshop header. The two boxes have the same job, and both receive the exact count from their parent.~Khoanh một khung quanh đầu trang mỗi xưởng. Hai khung có cùng nhiệm vụ và đều nhận số chính xác từ cha.',
'Identify the heading that a reader will search for first. Its site value distinguishes the two blocks without relying on their order.~Xác định tiêu đề người đọc tìm trước. Giá trị site phân biệt hai khối mà không cần dựa vào thứ tự.',
'Read the supplied count as a number. It describes reports already recorded, so the child has no need to count any elements.~Đọc count được truyền dưới dạng số. Nó mô tả biên bản đã ghi nên thành phần con không cần đếm phần tử nào.',
'Inspect the paragraph under each heading. A text assertion within the second header distinguishes an empty workshop from a missing count. The report count belongs to the workshop, so each header needs to read its own numeric prop.~Xem đoạn văn dưới mỗi tiêu đề. Kiểm chữ trong header thứ hai phân biệt xưởng chưa có biên bản với số lượng bị thiếu. Mỗi xưởng có số biên bản riêng. Component Header phải đọc số được truyền cho từng xưởng.',
'A default of two for falsy values masks an empty workshop. The hidden ordered paragraph check catches the incorrect second count.~Mặc định hai cho giá trị sai che mất xưởng trống. Ca kiểm ẩn thứ tự đoạn văn bắt số lượng thứ hai bị sai.',
'Use a separate summary component when the report count becomes a table of categories. Today the heading and one count fit together.~Tách component tóm tắt khi số biên bản thành bảng phân loại. Hiện tại tiêu đề và một số lượng hợp để đi cùng nhau.'],
[list('h1',['Xưởng 1','Xưởng 2']),text('header:first-child p','Biên bản 2'),hidden(list('header p',['Biên bản 2','Biên bản 0']))]),

reading(read('Headings found after two test renders~Tiêu đề tìm được sau hai lần render',`
function Notice({ room }) {
  return <h2>{room}</h2>;
}
render(<Notice room="A" />);
render(<Notice room="B" />);
const names = screen.getAllByRole('heading').map(node => node.textContent);`,
'A teammate renders two fixtures in a single test. The second assertion unexpectedly sees more than one heading.~Đồng nghiệp vẽ hai bộ dữ liệu trong một test. Phép kiểm thứ hai bất ngờ thấy nhiều hơn một tiêu đề.',
'What does names contain with no cleanup between calls?~names chứa gì khi không dọn giữa hai lần gọi?',
['A, B~A, B','B only because the second render replaces A~Chỉ B vì lần render thứ hai thay A','A only because the first result is cached~Chỉ A vì kết quả đầu được lưu','A, A, B, B because of Strict Mode~A, A, B, B vì Strict Mode'],
['Query headings immediately after the first render.~Ngay sau lần render đầu, người viết test tìm được một tiêu đề là A.','The result is A.~Kết quả hiển thị là A.'],
['Find the scope of the query. Testing Library screen searches the document body, so it can see the containers from both calls.~Tìm phạm vi truy vấn. screen của Testing Library tìm trong thân tài liệu nên thấy vùng chứa từ cả hai lần gọi.',
'Each render call creates a new container by default. The second call appends a fresh block without removing the previous heading. Both blocks remain mounted.~Mỗi lệnh render mặc định tạo vùng chứa mới. Lần thứ hai thêm một khối mới và giữ tiêu đề trước.',
'Count the h2 elements that remain in the document. A and B each contribute one heading in their order of insertion.~Đếm phần tử h2 còn trong tài liệu. A và B mỗi bên góp một tiêu đề theo thứ tự được chèn.',
'The query returns both nodes. Mapping textContent keeps that order and produces an array of two strings rather than two JSX elements.~Truy vấn trả cả hai nút. Lấy textContent giữ thứ tự và cho mảng hai chuỗi thay vì hai phần tử JSX.',
'Choosing only B assumes the existing root was reused. The hidden preview compares both names and catches the missing A.~Chọn riêng B là giả định tái dùng gốc cũ. Ca kiểm ẩn đối chiếu hai tên và phát hiện thiếu A.',
'Use rerender from the first render result to test changing props on one instance. Use independent fixtures to compare two visible rooms.~Dùng rerender từ kết quả đầu để thử đổi props trên một bản. Dùng hai bộ dữ liệu riêng khi cần so hai phòng cùng hiện.']),
`const cards = [{title:'Mực', note:''},{title:'Giấy', note:'Khô'}];
cards.filter(card => card.note).map(card => card.title).join(', ')`,"Which heading belongs to a card with a note?~Tiêu đề nào thuộc phiếu có ghi chú?",["Giấy~Giấy","Mực~Mực","Mực, Giấy~Mực, Giấy","Khô~Khô"],"The empty note fails the filter. Mapping the surviving record reads its title rather than its note.~Bộ lọc loại phiếu có ghi chú rỗng. Hàm map đọc tiêu đề của phiếu còn lại, nên người đọc thấy tên vật tư thay vì nội dung ghi chú."),

task('d','Extracting an optional warning panel~Tách khối cảnh báo tùy chọn',`
function Caution({ text }) {
  return <aside><h3>Chú ý</h3><p>{text}</p></aside>;
}

function Sheet({ item }) {
  return <article>
    <h2>{item.name}</h2>
    {item.caution && <Caution text={item.caution} />}
  </article>;
}

export default function App() {
  const items = [{id:1,name:'Mực',caution:'Tránh nắng'},{id:2,name:'Giấy',caution:''}];
  return <main>{items.map(item => <Sheet key={item.id} item={item} />)}</main>;
}`,
['<Caution text={item.caution} />','<aside><h3>Chú ý</h3><p>{item.caution}</p></aside>','<Caution text={item.name} />'],
'An editor wants a reusable warning block for supply sheets. The printer must still omit empty notices to save paper.~Biên tập viên muốn dùng lại khối cảnh báo cho phiếu vật tư. Máy in vẫn phải bỏ thông báo trống để tiết kiệm giấy.',
['Move the warning markup into the provided Caution component with text as its only prop.~Chuyển phần cảnh báo sang component Caution có sẵn với text là prop duy nhất.','Keep the original article order and omit aside when caution is empty.~Giữ thứ tự article ban đầu và bỏ aside khi caution rỗng.'],
['Read the ink sheet.~Người quản lý đọc phiếu mực và thấy tiêu đề “Chú ý” cùng lời dặn “Tránh nắng”.','The result is Mực, Chú ý, Tránh nắng.~Kết quả hiển thị là Mực, Chú ý, Tránh nắng.'],
'Sheet decides whether a warning exists. Use Caution inside Sheet and keep both item headings.~Sheet quyết định có cảnh báo hay không. Dùng Caution trong Sheet và giữ hai tiêu đề vật tư.',
['Mark the block that a second sheet could reuse. Its heading is constant, and only the warning sentence varies by supply.~Đánh dấu khối mà phiếu khác có thể dùng lại. Tiêu đề cố định, chỉ câu cảnh báo đổi theo vật tư.',
'Trace the data from the array through Sheet. The name identifies the item and the caution field carries instructions for handling it.~Theo dõi dữ liệu từ mảng qua Sheet. Tên xác định vật tư, trường caution chứa hướng dẫn bảo quản.',
'Keep the condition in Sheet so an empty instruction never creates an aside. The child can then focus on presenting one given message.~Giữ điều kiện trong Sheet để hướng dẫn rỗng không tạo aside. Thành phần con chỉ cần trình bày một thông báo đã nhận.',
'Read the resulting articles separately. The second one needs its own heading even when there is no material to print in the warning area. Checking for a single aside confirms that the empty sheet does not print a second heading.~Đọc riêng từng article sau khi sửa. Mục thứ hai vẫn cần tiêu đề riêng dù vùng cảnh báo không có gì để in. Khi kiểm số lượng aside, người thử xác nhận phiếu giấy không in thêm một tiêu đề cảnh báo trống.',
'Passing item.name produces a plausible heading and an incorrect warning. The hidden check reads the ink instruction directly inside aside.~Truyền item.name cho ra tiêu đề hợp lý nhưng cảnh báo sai. Ca kiểm ẩn đọc trực tiếp hướng dẫn về mực trong aside.',
'Move the condition into Caution if every caller should suppress blanks. Here Sheet owns the decision because another page may show a placeholder.~Chuyển điều kiện vào Caution nếu mọi nơi gọi đều phải bỏ dòng trống. Ở đây Sheet quyết định vì trang khác có thể hiện chữ thay thế.'],
[list('article h2',['Mực','Giấy']),count('aside',1),source('<Caution\\s'),hidden(text('article:first-child aside p','Tránh nắng'))]),

task('f','Internal shelf data on a guest report~Vị trí kệ nội bộ trên báo cáo cho khách',`
function Record({ entry, publicCopy }) {
  return <article>
    <h2>{entry.title}</h2>
    <p>{entry.summary}</p>
    {!publicCopy && <small>{entry.internal}</small>}
  </article>;
}

export default function App() {
  const entry = {title:'Kiểm kê',summary:'Đủ 6 hộp',internal:'Kệ 18'};
  return <main>
    <section aria-label="Nội bộ"><Record entry={entry} /></section>
    <section aria-label="Khách"><Record entry={entry} publicCopy /></section>
  </main>;
}`,
['!publicCopy && ','','publicCopy && '],
'A warehouse manager wants a guest copy of the stock report. A visitor can currently see internal shelf locations.~Quản lý kho muốn có bản báo cáo tồn kho cho khách. Hiện khách thấy vị trí kệ nội bộ.',
['Keep the title and summary in both copies. Only the staff article may contain the small element with the location.~Giữ tiêu đề và tóm tắt trong cả hai bản. Chỉ article của nhân viên được có phần tử small chứa vị trí.','Use the optional publicCopy flag. When omitted, keep the existing staff view.~Dùng cờ publicCopy tùy chọn. Khi thiếu, giữ trang nhân viên hiện có.'],
['Read the guest copy.~Khách xem bản kiểm kê và thấy “Đủ 6 hộp” dưới tiêu đề “Kiểm kê”.','The result is Kiểm kê, Đủ 6 hộp.~Kết quả hiển thị là Kiểm kê, Đủ 6 hộp.'],
'The two copies share the same record. This is a display rule for sample data. A real public API must omit private fields.~Hai bản dùng chung bản ghi. Đây là quy tắc hiển thị dữ liệu mẫu. API công khai thật phải bỏ trường riêng tư.',
['Compare the two calls before changing Record. They receive the same entry, so testing the fields of that object cannot distinguish audiences.~So hai lời gọi trước khi sửa Record. Chúng nhận cùng entry nên kiểm trường trong object đó không phân biệt được người xem.',
'Locate the only part that varies. The title and summary are common, while the small element contains the location reserved for staff.~Tìm phần duy nhất khác nhau. Tiêu đề và tóm tắt dùng chung, còn small chứa vị trí dành riêng cho nhân viên.',
'An omitted boolean prop is undefined. Negating it permits the existing internal view, while true suppresses the entire location element.~Prop boolean bị bỏ qua có giá trị undefined. Phủ định cho phép bản nội bộ cũ, còn true bỏ toàn bộ phần tử vị trí.',
'Inspect the guest article for absence of the element itself. A hidden location in the markup would still be present in the document. The staff view still needs the original location to complete the inventory check.~Kiểm article của khách để xác nhận phần tử vắng hẳn. Vị trí bị che bằng CSS vẫn tồn tại trong tài liệu. Nhân viên vẫn cần vị trí kệ ban đầu để hoàn thành việc kiểm kê.',
'Using publicCopy directly reverses the rule. The hidden guest check finds a small element and the staff view loses its shelf number.~Dùng trực tiếp publicCopy đảo quy tắc. Ca kiểm ẩn bản khách tìm thấy small và bản nhân viên mất số kệ.',
'Build a separate public data object on the server when the location is sensitive. The browser should receive only fields it may disclose.~Tạo object công khai riêng trên máy chủ khi vị trí nhạy cảm. Trình duyệt chỉ nên nhận trường được phép công bố.'],
[list('article p',['Đủ 6 hộp','Đủ 6 hộp']),text('section[aria-label="Nội bộ"] small','Kệ 18'),hidden(count('section[aria-label="Khách"] small',0))],
ticket('Does the guest need the location?~Khách có cần vị trí không?','No. Keep the summary, omit the shelf entirely.~Không. Giữ tóm tắt, bỏ hẳn thông tin kệ.',
['Added the public copy rule.~Thêm quy tắc cho bản công khai.','Kept the internal view by default.~Giữ mặc định nội bộ.','Preserved both summaries.~Giữ hai bản tóm tắt.','Checked that the guest article contains no shelf element.~Kiểm bản khách không chứa phần tử chỉ kệ.'])),

task('h','Handover cards with missing contact links~Phiếu bàn giao thiếu liên kết liên hệ',`
function Contact({ name, detail }) {
  return <address>
    <h3>{name}</h3>
    {detail || <p>Chưa có kênh</p>}
  </address>;
}

export default function App() {
  return <main>
    <Contact name="Trực kho" detail={<a href="#desk">Quầy 3</a>} />
    <Contact name="Trực sân" />
  </main>;
}`,
['{detail || <p>Chưa có kênh</p>}','<p>Chưa có kênh</p>','{detail}'],
'An interviewer sketches a handover card with a contact link. The afternoon team has no channel yet.~Người phỏng vấn phác phiếu bàn giao có liên kết liên hệ. Đội chiều chưa có kênh.',
['First show the name and supplied detail inside address. Keep the link and its target.~Bước một hiện tên và detail trong address. Giữ liên kết và đích.','Next allow missing detail. Show Chưa có kênh in p only for that card.~Bước hai cho phép thiếu detail. Chỉ hiện Chưa có kênh trong p ở phiếu đó.'],
['Read Trực sân.~Người nhận ca xem mục “Trực sân” và thấy “Chưa có kênh”.','The result is Chưa có kênh.~Kết quả hiển thị là Chưa có kênh.'],
'Detail is either a link element or absent. Keep both calls.~Detail là phần tử liên kết hoặc vắng mặt. Giữ cả hai lời gọi.',
['Identify what both cards must show. The contact name stays visible even before a channel has been assigned.~Xác định phần chung. Tên liên hệ vẫn phải hiện trước khi có kênh.',
'Read the first detail as JSX. The parent owns the target and visible text, so the child can preserve the complete link.~Đọc detail đầu như JSX. Cha sở hữu đích và chữ hiển thị nên con có thể giữ trọn liên kết.',
'Check the second call. Its missing prop becomes undefined and the fallback paragraph supplies the missing information.~Kiểm lời gọi thứ hai. Prop thiếu trở thành undefined và đoạn văn thay thế bổ sung thông tin.',
'Scope the fallback to the second card. It should not appear beside the valid link, where it would contradict the current assignment. A missing channel should not prevent the next shift from finding the responsible team.~Giới hạn chữ thay thế ở phiếu thứ hai. Nó không được xuất hiện cạnh liên kết hợp lệ vì sẽ mâu thuẫn với phân công. Dù chưa có kênh liên hệ, ca sau vẫn phải xác định được đội chịu trách nhiệm.',
'Rendering detail alone leaves the second address blank below its title. The hidden paragraph check catches that omission.~Chỉ hiện detail khiến address thứ hai trống dưới tiêu đề. Ca kiểm ẩn đoạn văn bắt lỗi bỏ sót này.',
'Use separate text and href props if every contact must follow one exact link format. A JSX slot lets callers choose the presentation.~Dùng prop chữ và href riêng nếu mọi liên hệ phải theo một mẫu liên kết. Chỗ nhận JSX cho phép bên gọi chọn trình bày.'],
[list('address h3',['Trực kho','Trực sân']),text('address a[href="#desk"]','Quầy 3'),hidden(text('address:last-child p','Chưa có kênh'))],
interview('I would start with the part that every handover has, the team name. The first sketch shows one link, but the parent already knows where that link should go. I would let it supply the whole element and put it below the heading. When the interviewer adds an unassigned team, I would keep the card visible and fill just the missing detail with a short message. That allows the next shift to see who is responsible even before a channel exists. I would test a pair of cards together, first checking the link target and then checking the message under the other name. I would ask about other contact methods before designing a stricter interface.~Em bắt đầu từ phần chung của mọi phiếu bàn giao là tên đội. Bản phác đầu có một liên kết và cha đã biết đích của liên kết đó. Em cho cha truyền nguyên phần tử rồi đặt dưới tiêu đề. Khi người phỏng vấn thêm đội chưa được phân kênh, em vẫn giữ phiếu và chỉ điền thông báo ngắn vào phần còn thiếu. Ca sau nhờ vậy biết ai phụ trách dù chưa có kênh liên hệ. Em sẽ thử hai phiếu cạnh nhau, kiểm đích liên kết trước rồi kiểm thông báo dưới tên còn lại. ',
['Why address? It groups contact information.~Vì sao dùng address? Nó gom thông tin liên hệ.','Can zero be a detail? Change to a nullish check if it can.~Detail có thể là số không? Khi đó kiểm null hoặc undefined.','How to test? Query the link within its card.~Thử thế nào? Tìm liên kết trong đúng phiếu.']))
]);
