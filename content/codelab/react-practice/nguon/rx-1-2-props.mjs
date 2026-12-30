import { reading } from './_doc.mjs';
import { task } from './_chung.mjs';
import { warm, read, interview, moduleOf, text, list, attr, count, source, hidden } from './_chung2.mjs';

export default moduleOf('rx-1-2-props', '6 4 9 7 12', 'EEMEM', [
warm('Optional floor numbers on locker labels~Số tầng tùy chọn trên nhãn tủ',`
import { Locker } from './Locker';

export default function App() {
  return <main>
    <Locker code="K7" />
    <Locker code="T9" floor={0} />
    <Locker code="B5" floor={3} />
  </main>;
}`,['{floor}','{undefined}','{floor || 1}'],
'A visitor receives an unsigned floor number on a locker slip. The ground floor has a valid number of zero.~Khách nhận phiếu tủ thiếu số tầng. Tầng trệt có số hợp lệ là không.',
['Locker takes a code string and an optional numeric floor. Missing floor means 1.~Locker nhận code dạng chuỗi và floor dạng số tùy chọn. Thiếu floor thì dùng 1.','Print Tủ followed by the code, tầng and the floor in a paragraph.~In Tủ, mã, chữ tầng và số tầng trong đoạn văn.'],
['Read K7 with no floor.~Khi khách đọc phiếu K7, họ thấy “Tủ K7 tầng 1” vì phiếu không ghi tầng.','The result is Tủ K7 tầng 1.~Kết quả hiển thị là Tủ K7 tầng 1.'],
['Find the three calls and mark the argument that differs. Only K7 omits floor, while T9 deliberately sends a number.~Tìm ba lời gọi và đánh dấu đối số khác nhau. Chỉ K7 thiếu floor, còn T9 cố ý truyền một số.',
'Props are the values sent by a parent. Destructuring lets Locker name each property directly in its parameter list.~Props là dữ liệu cha truyền xuống. Tách thuộc tính cho phép Locker đặt tên từng giá trị ngay trong danh sách tham số.',
'JavaScript uses the default when the property is absent or undefined. A numeric zero reaches the paragraph unchanged.~JavaScript dùng giá trị mặc định khi thuộc tính vắng mặt hoặc là undefined. Số không đi tới đoạn văn nguyên vẹn.',
'Check the line for B5 as well. The explicit upper floor must override the fallback even if the warehouse changes its default later. A numeric prop belongs inside JSX braces. The floor number belongs to the locker, so different calls can pass different values on the same page.~Kiểm thêm dòng B5. Tầng trên đã chỉ định phải thắng giá trị mặc định dù kho đổi quy ước sau này. Mỗi tủ có thể nằm ở một tầng riêng. Vì vậy, cùng một trang có thể gọi Locker với nhiều số tầng khác nhau.',
'Using floor || 1 treats zero as false. The hidden ground floor check then reads Tủ T9 tầng 1 instead of the correct number.~Dùng floor || 1 coi số không là sai. Ca kiểm ẩn tầng trệt sẽ đọc Tủ T9 tầng 1 và phát hiện số sai.',
'Use floor ?? 1 if the service also returns null for unknown floors. The current contract only allows missing values and numbers.~Dùng floor ?? 1 nếu dịch vụ còn trả null cho tầng chưa biết. Hợp đồng hiện tại chỉ cho phép thiếu hoặc nhận số.'],
[text('p:first-child','Tủ K7 tầng 1'),text('p:last-child','Tủ B5 tầng 3'),hidden(text('p:nth-child(2)','Tủ T9 tầng 0'))],
{file:'src/Locker.tsx',files:{'src/Locker.tsx':`import React from 'react';
interface LockerProps {
  code: string;
  floor?: number;
}
export function Locker({ code, floor = 1 }: LockerProps) {
  return <p>Tủ {code} tầng {floor}</p>;
}`},roles:{'src/Locker.tsx':'The typed component. A question mark marks an optional property.~Component có kiểu. Dấu hỏi đánh dấu thuộc tính tùy chọn.'},
excerpt:'export function Locker({ code, floor = 1 }: LockerProps) {\n  return <p>Tủ {code} tầng {floor}</p>;\n}'}),

reading(read('Sorting stops in a child component~Sắp xếp điểm dừng trong component con',`
const route = ['B', 'A'];
function Plan({ stops }) {
  const ordered = [...stops].sort();
  return <p>{ordered.join('/')}</p>;
}
const view = Plan({ stops: route });
const original = route.join('/');`,
'A dispatcher needs the original route for a second report. A teammate sorts stops for the first report.~Điều phối viên cần tuyến gốc cho báo cáo thứ hai. Đồng nghiệp sắp xếp các điểm dừng cho báo cáo đầu.',
'Which pair appears in view and original?~Cặp nào xuất hiện trong view và original?',
['A/B and B/A~A/B và B/A','A/B and A/B because sort changes both arrays~A/B và A/B vì sort sửa cả hai mảng','B/A and B/A because props block sorting~B/A và B/A vì props chặn sắp xếp','B/A and A/B because spread reverses stops~B/A và A/B vì spread đảo điểm dừng'],
['Read the input before Plan runs.~Trước khi gọi Plan, nhân viên thấy tuyến gốc có thứ tự B/A.','The result is B/A.~Kết quả hiển thị là B/A.'],
['Start by naming the two references. At the call boundary stops refers to the array that route already holds.~Đặt tên cho hai tham chiếu trước. Tại chỗ gọi, stops trỏ vào mảng mà route đang giữ.',
'Inspect the brackets around the spread. They allocate a fresh array and put the two strings into it in their original order.~Xem ngoặc vuông quanh dấu trải. Chúng tạo mảng mới rồi đưa hai chuỗi vào theo thứ tự ban đầu.',
'The sort method rearranges its receiver in place. Here that receiver is the new array, so ordered starts with A and ends with B.~Hàm sort đổi thứ tự ngay trên mảng nhận lời gọi. Mảng nhận là bản mới nên ordered bắt đầu bằng A và kết thúc bằng B.',
'Joining with a slash produces a string. The paragraph takes its text from ordered while the second report reads route after the call.~Nối bằng dấu gạch chéo cho ra chuỗi. Đoạn văn lấy chữ từ ordered còn báo cáo sau đọc route sau khi gọi hàm.',
'Choosing A/B twice ignores the copy. The hidden review compares both outputs together, so getting the sorted half right is insufficient.~Chọn A/B hai lần bỏ qua bản sao. Ca kiểm ẩn đối chiếu cả hai đầu ra nên chỉ đoán đúng phần đã sắp xếp vẫn trượt.',
'Use a dedicated sorted copy from the caller when several views share the same ordering. This view needs its own local ordering.~Nếu nhiều màn hình dùng cùng thứ tự, hãy truyền bản đã sắp xếp từ cha. Màn hình này cần thứ tự riêng.']),
`function floor({ level = 2 }) { return level; }
[floor({}), floor({level: 0}), floor({level: null})].map(String).join(', ')`,"Which values reach the label?~Nhãn nhận ba giá trị nào?",["2, 0, null~2, 0, null","2, 2, 2~2, 2, 2","2, 0, 2~2, 0, 2","undefined, 0, null~undefined, 0, null"],"A missing property invokes the default. A supplied zero or null survives destructuring, even when the value is falsy.~Giá trị mặc định chỉ áp dụng khi thiếu thuộc tính hoặc nhận undefined. Người gọi truyền số 0 hay null thì hàm vẫn giữ nguyên giá trị đó."),

task('a','Inspection cards with optional children~Phiếu kiểm tra có nội dung con tùy chọn',`
function Evidence({ title, children }) {
  return <article>
    <h2>{title}</h2>
    {children}
  </article>;
}

export default function App() {
  return <main>
    <Evidence title="Độ ẩm"><p>Đã đo</p></Evidence>
    <Evidence title="Nhiệt"><a href="#log">Nhật ký</a></Evidence>
    <Evidence title="Ánh sáng" />
  </main>;
}`,['{children}','null','<p>{children}</p>'],
'An inspector records different kinds of evidence. The link to the heat log disappears when the report uses a common frame.~Kiểm định viên ghi nhiều loại chứng cứ. Liên kết tới nhật ký nhiệt biến mất khi báo cáo dùng khung chung.',
['Evidence receives a title string and optional JSX content between its tags.~Evidence nhận title dạng chuỗi và nội dung JSX tùy chọn giữa hai thẻ.','Show the title as h2 and insert the content directly below it in article. Leave an empty frame with just the heading.~Hiện title trong h2 và đặt nội dung ngay dưới nó trong article. Khung trống chỉ có tiêu đề.'],
['Read the heat record.~Khi kiểm tra mục “Nhiệt”, nhân viên thấy liên kết “Nhật ký” ngay dưới tiêu đề.','The result is Nhiệt, Nhật ký.~Kết quả hiển thị là Nhiệt, Nhật ký.'],
'Preserve the original element type and link target. Do not add a wrapper around the content.~Giữ loại phần tử và đích liên kết gốc. Không bọc thêm quanh nội dung.',
['Compare the three Evidence calls. The title always arrives as a string, while the body can be a paragraph, a link or empty.~So ba lời gọi Evidence. Tiêu đề luôn là chuỗi, còn phần thân có thể là đoạn văn, liên kết hoặc trống.',
'React passes nested content through children. The parent already chose the correct element for each inspection record. Neither caller needs to send an HTML string.~React chuyển nội dung lồng qua children. Cha đã chọn phần tử đúng cho mỗi mục kiểm tra.',
'Place the value after the heading inside each article. JSX preserves the link and its destination when it inserts that element.~Đặt giá trị sau tiêu đề trong từng article. JSX giữ liên kết và đích của nó khi chèn phần tử.',
'With no nested element the value is undefined. React leaves just the heading, so readers see no blank text or extra paragraph. The empty frame should still identify the inspection even if the inspector has no evidence yet.~Khi thiếu phần tử lồng, giá trị là undefined. React chỉ giữ tiêu đề nên người đọc không thấy chữ thừa hoặc đoạn trống. Dù kiểm định viên chưa có chứng cứ, người đọc vẫn cần biết phiếu đang nói về mục kiểm tra nào.',
'Wrapping everything in p creates a nested paragraph for humidity. The direct child check also misses the heat link behind that wrapper.~Bọc mọi thứ trong p tạo đoạn văn lồng ở mục độ ẩm. Ca kiểm phần tử con trực tiếp cũng bỏ lỡ liên kết nhiệt nằm sau lớp bọc.',
'Pass a plain description prop when each record always has one paragraph. Children allow this caller to supply a navigable link too.~Truyền prop mô tả dạng chuỗi khi mỗi mục luôn có một đoạn văn. Children cho phép bên gọi cung cấp cả liên kết điều hướng.'],
[list('h2',['Độ ẩm','Nhiệt','Ánh sáng']),text('article > p','Đã đo'),attr('article > a','href','#log'),hidden(count('article:last-child > *',1))]),

task('d','Formatting two amounts on a receipt~Định dạng hai khoản tiền trên biên lai',`
function Amount({ cents }) {
  return <strong>{(cents / 100).toFixed(2)} EUR</strong>;
}

export default function App() {
  const deposit = 75;
  const balance = 1200;
  return <main>
    <p>Cọc <Amount cents={deposit} /></p>
    <p>Còn lại <Amount cents={balance} /></p>
  </main>;
}`,
['<Amount cents={balance} />','<strong>12.00 EUR</strong>','<Amount cents={deposit} />'],
'A cashier changed the currency format for deposits. The balance line still uses a separate copy of the formatting rule.~Thu ngân đổi cách in tiền cọc. Dòng số dư vẫn dùng bản riêng của quy tắc định dạng.',
['Keep both paragraphs and their current values. Use Amount for both numbers.~Giữ hai đoạn văn và giá trị hiện tại. Dùng Amount cho cả hai số.','Pass whole cents. Show exactly two decimal digits and EUR inside strong.~Truyền số xu nguyên. Hiện đúng hai chữ số thập phân và EUR trong strong.'],
['Read the balance of 1200 cents.~Thu ngân nhập số dư 1200 xu.','The result is Còn lại 12.00 EUR.~Biên lai hiện “Còn lại 12.00 EUR”.'],
'Keep the existing Amount contract. The two amounts come from different variables.~Giữ hợp đồng Amount sẵn có. Hai khoản tiền đến từ hai biến khác nhau.',
['Trace the numbers from their declarations. The deposit represents seventy-five cents and the balance represents twelve euros in the same unit.~Theo dõi hai số từ khai báo. Tiền cọc là bảy mươi lăm xu, số dư là mười hai euro tính theo cùng đơn vị.',
'Read the existing formatter. Dividing by one hundred converts cents to euros, then toFixed supplies trailing zeros for whole amounts.~Đọc hàm định dạng sẵn có. Chia cho một trăm đổi xu sang euro, rồi toFixed thêm số không cuối cho khoản tiền nguyên.',
'Give Amount the raw balance. Converting in the caller as well would divide the amount twice and misstate what the customer owes.~Đưa số dư gốc cho Amount. Đổi đơn vị cả ở bên gọi sẽ chia hai lần và làm sai khoản khách phải trả.',
'Compare the two paragraphs in order. Each reader should see the right label next to a value formatted by the same component. The receipt uses one currency throughout, so both readers can compare the numbers directly.~So hai đoạn văn theo thứ tự. Mỗi người đọc cần thấy nhãn đúng cạnh giá trị được cùng một component định dạng. Hai khoản trên biên lai cùng đơn vị tiền tệ nên người đọc có thể so sánh trực tiếp.',
'Copying the deposit call verbatim displays 0.75 twice. The hidden ordered check catches the repeated value and the source check rejects inline formatting.~Chép nguyên lời gọi tiền cọc sẽ hiện 0.75 hai lần. Ca kiểm ẩn thứ tự bắt giá trị lặp và kiểm mã bắt cách định dạng trực tiếp.',
'Use a plain formatting function for an export to a text file. Amount is useful here because both views also need strong emphasis.~Dùng hàm định dạng thuần khi xuất tệp văn bản. Amount hợp ở đây vì cả hai vị trí còn cần chữ nhấn mạnh.'],
[text('p:first-child','Cọc 0.75 EUR'),source('<Amount\\s+cents=\\{balance\\}'),hidden(list('strong',['0.75 EUR','12.00 EUR']))]),

task('h','Missing and zero altitude readings~Số đo độ cao bị thiếu và bằng không',`
function Altitude({ meters }) {
  return <p>{meters == null ? 'Chưa đo' : meters + ' m'}</p>;
}
export default function App() {
  return <main>
    <Altitude meters={15} />
    <Altitude meters={0} />
    <Altitude meters={null} />
    <Altitude />
  </main>;
}`,["meters == null ? 'Chưa đo' : meters + ' m'","meters + ' m'","meters ? meters + ' m' : 'Chưa đo'"],
'An interviewer gives you a sensor panel. A missing reading must be distinguishable from a station at sea level.~Người phỏng vấn đưa bảng cảm biến. Cần phân biệt số đo bị thiếu với trạm ngang mực nước biển.',
['First render numeric meters with a space and m, including zero.~Bước một hiện số meters, dấu cách và m, kể cả số không.','Now accept null or an absent prop. In either case show Chưa đo in the same paragraph.~Bước hai nhận null hoặc thiếu prop. Cả hai trường hợp hiện Chưa đo trong cùng đoạn văn.'],
['Read the sea level station.~Khi xem trạm ngang mực nước biển, kỹ thuật viên thấy “0 m”.','The result is 0 m.~Kết quả hiển thị là 0 m.'],
'The service sends numbers or missing values. Keep all four calls.~Dịch vụ gửi số hoặc giá trị thiếu. Giữ cả bốn lời gọi.',
['Separate the two questions. First decide whether the service sent a reading. Only then choose how to format the numeric value.~Tách hai câu hỏi. Trước hết xác định dịch vụ đã gửi số đo chưa. Sau đó mới chọn cách in giá trị số.',
'Zero belongs to the measured branch. It says the station is level with the sea, so it carries useful information.~Số không thuộc nhánh đã đo. Nó cho biết trạm ngang mực nước biển nên vẫn mang thông tin.',
'An omitted prop becomes undefined. The explicit null arrives unchanged. The comparison with null covers both missing cases under this contract.~Prop bị bỏ qua trở thành undefined. Null truyền rõ thì giữ nguyên. Phép so với null bao quát cả hai trường hợp thiếu trong hợp đồng này.',
'Keep the paragraph in both branches. A reader following a list of stations can then still count every station without a reading. The sensor contract also allows negative readings below sea level.~Giữ đoạn văn ở cả hai nhánh. Người đọc danh sách trạm vẫn đếm được mọi trạm chưa có số đo. Hợp đồng cảm biến cũng cho phép số âm khi trạm nằm dưới mực nước biển.',
'Testing truthiness hides a valid zero. The hidden check for the second paragraph catches this even when both missing readings look correct.~Kiểm đúng sai theo giá trị làm mất số không hợp lệ. Ca kiểm ẩn đoạn thứ hai bắt lỗi dù hai số đo thiếu đều hiện đúng.',
'Use two strict comparisons when a team bans loose equality. They make the permitted missing values explicit for the next reader.~Dùng hai phép so sánh nghiêm ngặt nếu nhóm cấm so sánh lỏng. Chúng nêu rõ các giá trị thiếu được phép cho người đọc sau.'],
[text('p:first-child','15 m'),list('p',['15 m','0 m','Chưa đo','Chưa đo']),hidden(text('p:nth-child(2)','0 m'))],
interview('I would first ask what zero means. At sea level the sensor has a perfectly valid reading, so I want the number and its unit to stay visible. In the first version I can simply put the value into a paragraph. I would handle an absent property and an explicit null together. I would keep the same paragraph for the missing message so the layout stays stable. My test would put a positive number, a zero and both missing cases beside each other. That comparison catches a common shortcut where the zero vanishes. I would also confirm with the backend team how they represent a failed sensor before adding a separate error message.~Em sẽ hỏi trước số không có ý nghĩa gì. Ở mực nước biển, cảm biến vẫn cho một số đo hợp lệ nên em muốn giữ cả số và đơn vị trên màn hình. Bước đầu em chỉ cần đặt giá trị vào đoạn văn. Yêu cầu sau thêm hai cách báo chưa có số đo. Em xử lý chung trường hợp thiếu thuộc tính và trường hợp nhận null rõ ràng. Em sẽ thử đặt số dương, số không và hai trường hợp thiếu cạnh nhau. ',
['What about negative readings? Preserve the sign.~Số âm thì sao? Giữ dấu âm.','Why keep the unit? Readers need the scale.~Vì sao giữ đơn vị? Người đọc cần biết thang đo.','When would you add a status prop? When a failed sensor needs its own message.~Khi nào thêm prop trạng thái? Khi cảm biến hỏng cần thông báo riêng.']))
]);
