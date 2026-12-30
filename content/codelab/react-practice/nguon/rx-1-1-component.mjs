import { reading } from './_doc.mjs';
import { task } from './_chung.mjs';
import { warm, read, ticket, moduleOf, text, list, attr, count, source, hidden } from './_chung2.mjs';

export default moduleOf('rx-1-1-component', '4 5 8 7 14', 'EEEEM', [
warm('Mounting a named component~Gắn component có tên',`
function Entrance() {
  return <aside>
    <h2>Ca đêm</h2>
    <p>Cổng phía đông</p>
  </aside>;
}
export default function App() {
  return <main><h1>Nhà kho</h1><Entrance /></main>;
}`,
['<Entrance />','<entrance />','{Entrance}'],
'The night guard sees the warehouse heading but no directions. A driver waits outside the wrong gate.~Bảo vệ ca đêm thấy tiêu đề kho nhưng thiếu chỉ dẫn. Tài xế đang đợi ở nhầm cổng.',
['Mount Entrance below the warehouse heading.~Đặt Entrance dưới tiêu đề kho.','Show the shift in h2 and the gate in a paragraph inside aside.~Hiện ca trong h2 và cổng trong đoạn văn thuộc aside.'],
['Open the page.~Khi tài xế mở trang kho, anh thấy “Ca đêm” và “Cổng phía đông” dưới tiêu đề “Nhà kho”.','The result is Ca đêm, Cổng phía đông.~Kết quả hiển thị là Ca đêm, Cổng phía đông.'],
['Locate the missing words in the file. Both already sit inside Entrance, a function that returns a piece of the page as JSX.~Tìm hai dòng chữ bị mất. Cả hai đã nằm trong Entrance, hàm trả về một phần giao diện bằng JSX.',
'Compare the name at the declaration with the tag in App. The first letter changes how JSX interprets the tag.~So tên ở khai báo với thẻ trong App. Chữ cái đầu quyết định cách JSX hiểu thẻ đó.',
'A lowercase tag describes a browser element. An uppercase name refers to a JavaScript value that React can call as a component.~Thẻ viết thường mô tả phần tử trình duyệt. Tên viết hoa trỏ tới giá trị JavaScript mà React có thể gọi như component.',
'Keep the existing aside together. It groups directions that a reader may want to skip when looking for the main heading. The two words inside Entrance should stay together when the warehouse moves the sign.~Giữ nguyên khối aside. Nó gom chỉ dẫn phụ mà người đọc có thể bỏ qua khi tìm tiêu đề chính. Khi kho chuyển biển chỉ dẫn sang vị trí khác, hai dòng chữ trong Entrance vẫn phải đi cùng nhau.',
'Putting the function itself between braces gives React a function as a child. The hidden check for the gate paragraph then finds nothing.~Đặt chính hàm trong ngoặc nhọn đưa cho React một hàm làm con. Ca kiểm ẩn tìm đoạn chỉ cổng sẽ trượt.',
'For a single short notice that never appears elsewhere, inline the aside in App. Here the named component makes the shift rules easier to find.~Nếu chỉ có một thông báo ngắn dùng một lần, có thể đặt aside thẳng trong App. Tên riêng giúp nhóm tìm quy định ca trực nhanh hơn.'],
[text('h1','Nhà kho'),text('aside h2','Ca đêm'),hidden(text('aside p','Cổng phía đông'))]),

reading(read('Two calls to a component with a shared counter~Hai lần gọi component dùng chung bộ đếm',`
let stamp = 0;
function Slip() {
  stamp += 1;
  return <b>{stamp}</b>;
}
// A test calls Slip() twice and keeps both returned elements.
const first = Slip();
const second = Slip();`,
'A reviewer sees two different results for the same slip. A preview that runs twice could change the printed number.~Người duyệt thấy cùng một phiếu cho hai kết quả. Bản xem trước chạy hai lần có thể làm đổi số in.',
'Which values are in the two elements, in order?~Hai phần tử chứa giá trị nào theo thứ tự?',
['1 and 2~1 và 2','1 and 1 because each call starts fresh~1 và 1 vì mỗi lần gọi đều khởi tạo lại','2 and 2 because the variable changes~2 và 2 vì biến đổi','0 and 1 because the update is delayed~0 và 1 vì cập nhật bị trì hoãn'],
['Call Slip once from a fresh module.~Trong phép thử, lần gọi Slip đầu tiên tạo con dấu số 1.','The result is 1.~Kết quả hiển thị là 1.'],
['Find the declaration outside the function. Loading the module sets stamp to zero once. Calling the function again does not reload that module.~Tìm khai báo bên ngoài hàm. Lúc nạp mô-đun, stamp nhận số không một lần. Gọi lại hàm không nạp lại mô-đun.',
'Walk through the first call from top to bottom. The addition runs before the return, so the first element gets the number one.~Đi theo lần gọi đầu từ trên xuống. Phép cộng chạy trước return nên phần tử đầu nhận số một.',
'The second call sees one and adds one more. The first element already holds a number, so changing stamp cannot change its child.~Lần gọi thứ hai thấy một rồi cộng thêm một. Phần tử đầu đã giữ một số nên đổi stamp không đổi nội dung con.',
'These are two explicit calls. The test does not rely on the number of times React might run a component in development.~Đây là hai lần gọi rõ ràng. Phép thử không phụ thuộc số lần React có thể gọi component khi phát triển.',
'Choosing two ones treats stamp as local. The hidden preview checks the pair, so it catches that mistaken assumption even though the first value agrees.~Chọn hai số một là coi stamp như biến cục bộ. Ca kiểm ẩn đối chiếu cả cặp nên bắt lỗi dù giá trị đầu khớp.',
'For real printing, assign the number when the slip is created. A preview can then read it repeatedly without consuming more numbers.~Khi in thật, cấp số lúc tạo phiếu. Bản xem trước có thể đọc số đó nhiều lần mà không dùng thêm số mới.']),
`let n = 10;
function slip() { let n = 0; return ++n; }
[slip(), slip(), n].join(', ')`,"What do the two calls and the outer variable give?~Hai lần gọi và biến ngoài cho kết quả gì?",["1, 1, 10~1, 1, 10","1, 2, 10~1, 2, 10","11, 12, 12~11, 12, 12","1, 1, 0~1, 1, 0"],"The local declaration creates a fresh variable for every call. The outer ten is never written.~Mỗi lần gọi tạo biến cục bộ mới. Hai lần tăng đều tác động lên biến bên trong, nên số 10 bên ngoài vẫn giữ nguyên."),

task('d','Reusing one exit link in two sections~Dùng chung liên kết chỉ lối ở hai khu',`
import { Exit } from './Exit';

export default function App() {
  return <main>
    <section><h2>Phòng tập</h2><Exit /></section>
    <section><h2>Phòng vẽ</h2><Exit /></section>
    <h2 id="yard">Sân</h2>
  </main>;
}`,
['<Exit />','<p>Ra sân</p>','<a href="#yard">Ra sân</a>'],
'Two room pages repeat the same exit sign. An editor corrected one copy and missed the other.~Hai phòng dùng chung biển chỉ lối. Biên tập viên sửa một bản và bỏ sót bản kia.',
['Use the existing named export Exit in both sections.~Dùng export có tên Exit sẵn có trong cả hai section.','Keep each room heading and its own link to #yard.~Giữ tiêu đề mỗi phòng và liên kết riêng tới #yard.'],
['Open both rooms.~Khi khách mở trang, họ thấy liên kết “Ra sân” dưới cả “Phòng tập” và “Phòng vẽ”.','The result is Ra sân, Ra sân.~Kết quả hiển thị là Ra sân, Ra sân.'],
'Keep the link text in Exit only. Keep the import and the section order.~Chỉ giữ chữ của liên kết trong Exit. Giữ import và thứ tự section.',
['Identify the repeated job. Both rooms give a route to the yard, but each has its own heading and place in the page.~Xác định việc lặp lại. Cả hai phòng chỉ đường ra sân nhưng mỗi phòng có tiêu đề và vị trí riêng.',
'Read Exit before touching App. Its return value already includes the destination, the link text and the correct element for navigation.~Đọc Exit trước khi sửa App. Giá trị trả về đã gồm đích đến, chữ liên kết và phần tử đúng cho điều hướng.',
'Check the two sections separately. The first entry should stay above the second so that visitors can scan the rooms in their original order.~Kiểm từng section. Mục đầu vẫn phải đứng trên mục sau để khách đọc các phòng theo thứ tự cũ.',
'Use the imported name at both call sites. A single text edit in Exit will then affect both locations on the next render. Both room sections should keep a usable link even if the yard is renamed.~Dùng tên đã import ở cả hai chỗ gọi. Một lần sửa chữ trong Exit sẽ tác động cả hai vị trí khi vẽ lại. Ngay cả khi đổi tên sân, cả hai khu vẫn cần liên kết có thể dùng được.',
'Copying the words into paragraphs looks close but removes keyboard navigation. The link count and the hidden source check catch a partial extraction.~Chép chữ vào đoạn văn trông gần đúng nhưng mất điều hướng bằng bàn phím. Kiểm số liên kết và kiểm mã ẩn bắt lỗi tách nửa chừng.',
'If the routes later differ, separate exit components can express different instructions. A shared sign fits the current identical route.~Nếu đường đi khác nhau về sau, có thể dùng biển riêng để chỉ dẫn khác nhau. Biển chung hợp với đường đi giống nhau hiện tại.'],
[list('section h2',['Phòng tập','Phòng vẽ']),count('section a[href="#yard"]',2),hidden(source('<Exit\\s*/>[\\s\\S]*<Exit\\s*/>'))],
{files:{'src/Exit.jsx':"import React from 'react';\nexport function Exit() {\n  return <a href=\"#yard\">Ra sân</a>;\n}"},roles:{'src/Exit.jsx':'Shared sign.~Biển chỉ lối chung.'},excerpt:'<section><h2>Phòng tập</h2><Exit /></section>\n<section><h2>Phòng vẽ</h2><Exit /></section>'}),

task('e','A guide link skipped by keyboard navigation~Bàn phím bỏ qua liên kết hướng dẫn',`
function Desk() {
  return <section aria-label="Bàn đọc">
    <h2>Đọc tại chỗ</h2>
    <p>Giữ yên lặng</p>
    <a href="#guide">Xem hướng dẫn sử dụng phòng đọc phía đông</a>
  </section>;
}

export default function App() {
  return <main><h1>Thư viện</h1><Desk /><h2 id="guide">Hướng dẫn</h2></main>;
}`,
['<a href="#guide">Xem hướng dẫn sử dụng phòng đọc phía đông</a>','<span>Xem hướng dẫn</span>','<a href="#">Xem hướng dẫn sử dụng phòng đọc phía đông</a>'],
'A visitor tabs through a library page. The guide looks like a link but the keyboard skips it.~Khách dùng Tab trên trang thư viện. Dòng hướng dẫn trông như liên kết nhưng bàn phím bỏ qua.',
['Keep the region named Bàn đọc with the heading Đọc tại chỗ and the note Giữ yên lặng.~Giữ vùng tên Bàn đọc với tiêu đề Đọc tại chỗ và ghi chú Giữ yên lặng.','Use a native link to #guide with the full name Xem hướng dẫn sử dụng phòng đọc phía đông.~Dùng liên kết gốc tới #guide với tên đầy đủ Xem hướng dẫn sử dụng phòng đọc phía đông.'],
['Tab to the guide.~Khách nhấn Tab tới liên kết “Xem hướng dẫn sử dụng phòng đọc phía đông”.','The result is Xem hướng dẫn sử dụng phòng đọc phía đông.~Khi nhấn Enter, họ tới mục “Hướng dẫn”.'],
'Keep the target in App. Let long text wrap naturally and use no script to move focus.~Giữ đích trong App. Để chữ dài tự xuống dòng và không dùng script chuyển tiêu điểm.',
['Read the mock-up in navigation order. The visitor must distinguish the library heading, the reading area and the destination further down the page.~Đọc bản mô tả theo thứ tự điều hướng. Khách cần phân biệt tiêu đề thư viện, khu đọc và điểm đến phía dưới trang.',
'Match the destination heading to its id. The fragment in the link must point to that exact identifier, including its spelling.~Đối chiếu tiêu đề đích với id. Phần sau dấu thăng trong liên kết phải trỏ đúng định danh đó, kể cả chính tả.',
'Use ordinary link text that makes sense in a list of links. A screen reader can announce the destination without reading the surrounding paragraph.~Dùng chữ liên kết có nghĩa khi đứng trong danh sách liên kết. Trình đọc màn hình có thể báo đích mà không đọc đoạn văn xung quanh.',
'Test the page by moving focus to the link. Its visible text should still include the east reading room even when the line wraps. A keyboard user can follow a native link by pressing Enter while it has focus.~Thử đưa tiêu điểm tới liên kết. Chữ vẫn phải có phòng đọc phía đông kể cả khi dòng bị ngắt. Khi liên kết nhận tiêu điểm, người dùng bàn phím có thể nhấn Enter để tới đích.',
'A link to a bare hash can receive focus and still lead to the wrong place. The hidden href check catches that case.~Liên kết chỉ có dấu thăng nhận được tiêu điểm nhưng dẫn sai chỗ. Ca kiểm ẩn href bắt trường hợp đó.',
'Use a button for an action such as opening a dialog. Here the guide already exists on the same page, so a link fits.~Dùng nút cho thao tác như mở hộp thoại. Ở đây hướng dẫn có sẵn trên cùng trang nên liên kết phù hợp.'],
[text('section[aria-label="Bàn đọc"] h2','Đọc tại chỗ'),text('section p','Giữ yên lặng'),text('section a','Xem hướng dẫn sử dụng phòng đọc phía đông'),hidden(attr('section a','href','#guide'))]),

task('f','Adding a shift notice to a second section~Thêm thông báo ca trực cho khu thứ hai',`
function Shift() {
  return <footer><h2>Ca tối</h2><p>Trả chìa khóa</p></footer>;
}

export default function App() {
  return <main>
    <h1>Sổ trực</h1>
    <section><h2>Kho</h2><Shift /></section>
    <section><h2>Sân</h2><Shift /></section>
  </main>;
}`,
['<h2>Sân</h2><Shift />','<h2>Sân</h2>','<h2>Sân</h2><footer><h2>Ca tối</h2></footer>'],
'The caretaker asks for the shift notice on the yard page. Staff there keep taking the keys home.~Quản lý muốn thêm thông báo ca trực cho khu sân. Nhân viên khu này hay mang chìa khóa về.',
['Show the full notice in both sections, after each location heading.~Hiện thông báo đầy đủ ở cả hai section, sau tiêu đề địa điểm.','Use the existing Shift twice. Keep the page heading and the room order.~Dùng Shift sẵn có hai lần. Giữ tiêu đề trang và thứ tự khu vực.'],
['Read the yard section.~Người trực sân mở mục “Sân” và thấy lời nhắc “Trả chìa khóa” dưới tiêu đề “Ca tối”.','The result is Sân, Ca tối, Trả chìa khóa.~Kết quả hiển thị là Sân, Ca tối, Trả chìa khóa.'],
'Keep the notice in one component. Each section must contain its own footer.~Giữ nội dung thông báo trong một component. Mỗi section phải có footer riêng.',
['Locate the existing notice under Kho. The footer contains two distinct pieces of information, the shift and the action to take.~Tìm thông báo hiện có dưới Kho. Footer chứa hai thông tin riêng, tên ca và việc phải làm.',
'Ask whether the new location needs a different instruction. The answer makes it safe for both places to use the same component.~Hỏi xem địa điểm mới có cần hướng dẫn khác không. Câu trả lời cho phép hai nơi dùng cùng component.',
'Read the existing tree from main down to the second section. The child belongs after Sân, at the same depth as the first notice.~Đọc cây hiện có từ main xuống section thứ hai. Thành phần con nằm sau Sân, cùng độ sâu với thông báo đầu.',
'Check the original location as well as the new one. Moving the notice would leave the warehouse without a reminder on the next shift. The two teams share an instruction but still need separate locations on the printed page.~Kiểm cả nơi cũ lẫn nơi mới. Chuyển thông báo đi sẽ khiến kho thiếu lời nhắc trong ca sau. Hai đội dùng chung lời nhắc nhưng bản in vẫn cần phân biệt từng vị trí.',
'A copied footer with just the heading misses the instruction. The hidden check reads the paragraph in each footer and expects two copies.~Footer chép tay chỉ có tiêu đề làm mất hướng dẫn. Ca kiểm ẩn đọc đoạn văn trong từng footer và mong đợi đủ hai bản.',
'For a single notice applying to a whole page, a page footer would be shorter. Here staff read one section at a time.~Nếu một thông báo chung cho cả trang, dùng footer trang sẽ gọn hơn. Ở đây nhân viên đọc từng khu riêng.'],
[list('section > h2',['Kho','Sân']),count('section footer',2),hidden(list('footer p',['Trả chìa khóa','Trả chìa khóa'])),source('<Shift\\s*/>[\\s\\S]*<Shift\\s*/>')],
ticket('Should the yard show the same instruction?~Sân có dùng cùng hướng dẫn không?','Yes. Both teams must return the keys.~Có. Cả hai đội đều phải trả chìa khóa.',
['Added the notice under Sân.~Thêm thông báo dưới Sân.','Reused Shift for both locations.~Dùng lại Shift cho hai khu.','Kept the warehouse notice in place.~Giữ thông báo ở kho.','Checked the two headings and both reminders.~Đối chiếu hai tiêu đề và hai lời nhắc.']))
]);
