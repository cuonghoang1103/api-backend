/** CSD201 · phần đọc đầy đủ cho các bài cốt lõi, phần 3 (5.1, 6.1, 6.2, 7.1, 8.1) — viết tay, 27/12/2026. Quy ước xem đầu tệp coBan1.mjs. */
import { jv, ma, kq, c, bang, ul, ol, p, cap, bai, goi, giai, mucTieu, chiPhi, ghiChu } from './_chayJava.mjs';

/* ───────────── 5.1 Đồ thị ───────────── */
const doThi = cap((en, t) => ({
  dau: mucTieu(t,
    t('Store a graph as an adjacency list and as a matrix.', 'Lưu một đồ thị bằng danh sách kề và bằng ma trận kề.'),
    t('Write BFS and DFS, and trace both by hand.', 'Viết BFS và DFS, và đi từng bước cả hai bằng tay.'),
    t('See the graph inside a real problem: roads, friends, "A must run before B".', 'Nhìn ra đồ thị trong bài toán thật: đường đi, bạn bè, "A phải chạy trước B".')),
  than: `<h3>${t('The words', 'Các từ cần biết')}</h3>
${p(t('A tree has one way from the root to each node. A <strong>graph</strong> has no such limit: any point may be joined to any other, and you may walk in circles. Think of cities and roads.', 'Trong cây, từ gốc tới mỗi nút chỉ có một đường. <strong>Đồ thị</strong> (graph) không bị giới hạn như vậy: điểm nào cũng có thể nối với điểm khác, và có thể đi thành vòng. Hãy nghĩ tới các thành phố và những con đường.'))}
${bang([t('Word', 'Từ'), t('Plain meaning', 'Nghĩa dễ hiểu')], [
    [t('vertex', 'đỉnh (vertex)'), t('a point: a city, a person, a task', 'một điểm: thành phố, người, công việc')],
    [t('edge', 'cạnh (edge)'), t('a connection between two vertices', 'một đường nối giữa hai đỉnh')],
    [t('undirected / directed', 'vô hướng (undirected) / có hướng (directed)'), t('friendship goes both ways; "follows" goes one way', 'kết bạn thì hai chiều; "theo dõi" thì một chiều')],
    [t('weight', 'trọng số (weight)'), t('a number on the edge: distance, price, time', 'con số trên cạnh: quãng đường, giá, thời gian')],
    [t('degree', 'bậc (degree)'), t('how many edges touch a vertex', 'có bao nhiêu cạnh chạm vào một đỉnh')],
    [t('cycle', 'chu trình (cycle)'), t('a walk that comes back to its start', 'đường đi quay về chỗ bắt đầu')],
  ])}
<h3>${t('Two ways to store it', 'Hai cách lưu')}</h3>
${ul(
    t('<strong>Adjacency list</strong>: for each vertex, a list of its neighbours. Good when there are few edges, and that is nearly always the case.', '<strong>Danh sách kề</strong> (adjacency list): mỗi đỉnh có một danh sách các đỉnh nối với nó. Hợp khi ít cạnh, mà thực tế gần như luôn vậy.'),
    t('<strong>Adjacency matrix</strong>: a table with a row and a column for each vertex; 1 means "joined". You can answer "is 2 joined to 3?" in one look, but 10,000 vertices need 100 million boxes.', '<strong>Ma trận kề</strong> (adjacency matrix): một bảng, mỗi đỉnh một hàng và một cột; 1 nghĩa là "có nối". Hỏi "2 có nối với 3 không?" thì chỉ cần nhìn một ô, nhưng 10.000 đỉnh cần 100 triệu ô.'))}
<h3>${t('Two ways to walk', 'Hai cách đi')}</h3>
${p(t('<strong>BFS</strong> (breadth-first search) spreads like a wave: first everything one step away, then two steps, then three. It uses a queue. <strong>DFS</strong> (depth-first search) walks like a person in a maze: go on as far as you can, then step back to the last crossing. It uses recursion or a stack. Both need a list of visited vertices, otherwise they walk in circles for ever.', '<strong>BFS</strong> (breadth-first search, duyệt theo chiều rộng) lan ra như sóng: trước hết mọi đỉnh cách một bước, rồi hai bước, rồi ba bước. Nó dùng hàng đợi. <strong>DFS</strong> (depth-first search, duyệt theo chiều sâu) đi như người trong mê cung: đi tới khi hết đường, rồi lùi về ngã rẽ gần nhất. Nó dùng đệ quy hoặc ngăn xếp. Cả hai đều cần ghi lại đỉnh đã thăm, nếu không sẽ đi vòng mãi.'))}
<pre><code>0 --- 1
|     |        5
2 --- 3 --- 4</code></pre>
${jv(en, 'dt/duyet')}
<h3>${t('Read BFS step by step', 'Đọc BFS từng bước')}</h3>
${ol(
    t('Start: 0 is in the queue, dist[0] = 0. All others are −1, "not visited".', 'Bắt đầu: 0 nằm trong hàng đợi, dist[0] = 0. Các đỉnh khác là −1, tức "chưa thăm".'),
    t('Take 0. Neighbours 1 and 2 are new: distance 1, both join the queue.', 'Lấy 0. Hai đỉnh kề 1 và 2 còn mới: khoảng cách 1, cả hai vào hàng đợi.'),
    t('Take 1. Neighbour 0 is known. 3 is new: distance 2.', 'Lấy 1. Đỉnh kề 0 đã biết. 3 còn mới: khoảng cách 2.'),
    t('Take 2. Its neighbour 3 already has a distance, so it is not added again.', 'Lấy 2. Đỉnh kề 3 đã có khoảng cách, nên không thêm lần nữa.'),
    t('Take 3 → 4 gets distance 3. Take 4 → nothing new. The queue is empty.', 'Lấy 3 → 4 có khoảng cách 3. Lấy 4 → không còn gì mới. Hàng đợi rỗng.'),
    t('dist[5] is still −1: vertex 5 cannot be reached from 0.', 'dist[5] vẫn là −1: từ 0 không tới được đỉnh 5.'))}
${p(t('Because BFS goes in waves, the first time it reaches a vertex is also the shortest way, counted in edges. DFS reaches 2 through 1 and 3, three steps, although 2 is next to 0. So never use DFS for a shortest path.', 'Vì BFS lan theo từng lớp, lần đầu nó tới một đỉnh cũng là đường ngắn nhất, tính theo số cạnh. DFS thì tới 2 qua 1 và 3, mất ba bước, dù 2 nằm ngay cạnh 0. Vì vậy đừng dùng DFS để tìm đường ngắn nhất.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${p(t('V = number of vertices, E = number of edges.', 'V = số đỉnh, E = số cạnh.'))}
${chiPhi(t, [
    [t('BFS or DFS, adjacency list', 'BFS hoặc DFS, danh sách kề'), 'O(1)', 'O(V + E)', 'O(V + E)', t('each vertex once, each edge once or twice; best when the start has no edge', 'mỗi đỉnh một lần, mỗi cạnh một hai lần; tốt nhất khi đỉnh bắt đầu không có cạnh nào')],
    [t('BFS or DFS, matrix', 'BFS hoặc DFS, ma trận'), 'O(V)', 'O(V²)', 'O(V²)', t('for each vertex a full row is read', 'với mỗi đỉnh phải đọc cả một hàng')],
    [t('is u joined to v? list', 'u có nối v không? danh sách'), 'O(1)', t('O(degree)', 'O(bậc)'), 'O(V)', t('walk along the list of u', 'đi dọc danh sách của u')],
    [t('is u joined to v? matrix', 'u có nối v không? ma trận'), 'O(1)', 'O(1)', 'O(1)', t('one box', 'một ô')],
  ])}
${p(t('One more cost that people forget: creating the array of visited vertices is O(V), even if the walk ends at once.', 'Một chi phí hay bị quên: tạo mảng đánh dấu đã tốn O(V), dù phép duyệt dừng ngay.'))}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. No record of visited vertices.</strong> Two vertices are enough to go in circles:', '<strong>1. Không ghi lại đỉnh đã thăm.</strong> Chỉ hai đỉnh là đã đủ đi vòng mãi:'))}
${jv(en, 'dt/loilap')}
${p(t('<strong>2. In BFS, marking a vertex when it leaves the queue instead of when it enters.</strong> The result is right, but the same vertex waits in the queue many times. With 100 vertices all joined to each other:', '<strong>2. Trong BFS, đánh dấu lúc lấy ra thay vì lúc đưa vào hàng đợi.</strong> Kết quả vẫn đúng, nhưng cùng một đỉnh nằm chờ trong hàng nhiều lần. Với 100 đỉnh đều nối với nhau:'))}
${jv(en, 'dt/loidanhdau')}
${p(t('<strong>3. Writing only one direction of an undirected edge.</strong> If you add v to the list of u, also add u to the list of v.', '<strong>3. Chỉ ghi một chiều cho cạnh vô hướng.</strong> Đã thêm v vào danh sách của u thì cũng phải thêm u vào danh sách của v.'))}
${p(t('<strong>4. Starting from one vertex only.</strong> Vertex 5 is never visited. To see the whole graph, loop over all vertices and start again at each one that is not visited.', '<strong>4. Chỉ bắt đầu từ một đỉnh.</strong> Đỉnh 5 không bao giờ được thăm. Muốn thấy cả đồ thị, hãy lặp qua mọi đỉnh và bắt đầu lại ở đỉnh nào chưa thăm.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${p(t('<strong>"This must be ready before that."</strong> Maven has to build the module <code>repository</code> before <code>service</code>. Database tables with foreign keys must be created and emptied in the right order. Draw an arrow for each dependency, then take away whatever waits for nothing, again and again. This is a <strong>topological sort</strong>:', '<strong>"Cái này phải xong trước cái kia."</strong> Maven phải build mô-đun <code>repository</code> trước <code>service</code>. Các bảng có khoá ngoại phải được tạo và xoá dữ liệu đúng thứ tự. Vẽ một mũi tên cho mỗi sự phụ thuộc, rồi lần lượt lấy ra thứ không còn phải đợi ai. Đó là <strong>sắp xếp tô-pô</strong> (topological sort):'))}
${jv(en, 'dt/thutu')}
${ul(
    t('The second call fails because web, service and repository now wait for each other. Spring does the same check on its beans: when two beans need each other in their constructors, the application stops at start-up and reports that the beans "form a cycle".', 'Lần gọi thứ hai lỗi vì web, service và repository giờ đợi lẫn nhau. Spring cũng kiểm như vậy với các bean: khi hai bean cần nhau trong hàm dựng, ứng dụng dừng ngay lúc khởi động và báo các bean "form a cycle" (tạo thành vòng).'),
    t('<strong>Friends of friends.</strong> "People you may know" is BFS that stops after two steps. In a real system a limit on the depth is a must, because the third or fourth step can reach nearly everybody.', '<strong>Bạn của bạn.</strong> "Những người bạn có thể biết" là BFS dừng sau hai bước. Trong hệ thống thật, phải giới hạn độ sâu, vì tới bước thứ ba hay thứ tư là có thể chạm gần như mọi người.'),
    t('<strong>Roles that include other roles.</strong> ADMIN includes MANAGER, MANAGER includes STAFF. To collect all rights of a user, walk the graph and keep a visited set, because somebody may enter a circle by mistake.', '<strong>Vai trò chứa vai trò khác.</strong> ADMIN gồm MANAGER, MANAGER gồm STAFF. Muốn gom mọi quyền của một người, hãy duyệt đồ thị và giữ tập đã thăm, vì ai đó có thể khai nhầm thành vòng.'))}
${p(t(`<strong>Your own class or the JDK?</strong> The JDK has no graph class. For a small graph, ${c('Map<String, List<String>>')} together with <code>ArrayDeque</code> and <code>HashSet</code> is enough, as in the example. For weights and heavy algorithms look for a library such as JGraphT, and let the database answer simple questions about direct neighbours.`, `<strong>Tự viết hay dùng JDK?</strong> JDK không có lớp đồ thị. Với đồ thị nhỏ, ${c('Map<String, List<String>>')} cùng <code>ArrayDeque</code> và <code>HashSet</code> là đủ, như ví dụ trên. Khi có trọng số và thuật toán nặng, hãy tìm thư viện như JGraphT, còn câu hỏi đơn giản về các đỉnh kề trực tiếp thì để cơ sở dữ liệu trả lời.`))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('On paper: add the edge 4 – 5 to the picture and write dist after BFS from 5.', 'Trên giấy: thêm cạnh 4 – 5 vào hình và viết dist sau khi BFS từ đỉnh 5.')} ${goi(t, t('5 has distance 0, 4 has 1. Continue in waves.', '5 có khoảng cách 0, 4 có 1. Đi tiếp theo từng lớp.'))} ${giai(t, p('dist = [4, 3, 3, 2, 1, 0]'))}`,
    `${t('Print the degree of every vertex. Why is the sum always even?', 'In bậc của mọi đỉnh. Vì sao tổng luôn là số chẵn?')} ${goi(t, t('Each edge stands in two lists.', 'Mỗi cạnh nằm trong hai danh sách.'))}`,
    `${t('Give the shortest path itself from 0 to 4, not only its length. Also count the separate groups of the graph.', 'Đưa ra chính con đường ngắn nhất từ 0 tới 4, không chỉ độ dài. Rồi đếm số nhóm tách rời của đồ thị.')} ${goi(t, t('Remember from which vertex you reached each one, then walk back from 4. For the groups: how many times must you start again?', 'Ghi lại bạn tới mỗi đỉnh từ đỉnh nào, rồi đi ngược từ 4 về. Với số nhóm: bạn phải bắt đầu lại bao nhiêu lần?'))} ${giai(t, jv(en, 'dt/bt'))}`,
    `${t('Write DFS without recursion, with an <code>ArrayDeque</code> as the stack.', 'Viết DFS không đệ quy, dùng <code>ArrayDeque</code> làm ngăn xếp.')} ${goi(t, t('Here you must check "visited" when you pop, because a vertex can be pushed twice. The order may differ from the recursive one unless you push the neighbours from last to first.', 'Ở đây phải kiểm "đã thăm" lúc pop, vì một đỉnh có thể được push hai lần. Thứ tự có thể khác bản đệ quy, trừ khi bạn push các đỉnh kề từ cuối về đầu.'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 6.1 Sắp xếp cơ bản ───────────── */
const sapCoBan = cap((en, t) => ({
  dau: mucTieu(t,
    t('Trace bubble, selection and insertion sort by hand on five numbers.', 'Đi từng bước bubble, selection và insertion sort bằng tay trên năm số.'),
    t('Say which one is fast on data that is almost sorted, and why.', 'Nói được cách nào nhanh khi dữ liệu gần như đã sắp, và vì sao.'),
    t('Explain "stable" with an example, and sort objects with a <code>Comparator</code>.', 'Giải thích "ổn định" bằng ví dụ, và sắp đối tượng bằng <code>Comparator</code>.')),
  than: `<h3>${t('Three ideas in everyday words', 'Ba ý tưởng bằng lời thường')}</h3>
${ul(
    t('<strong>Bubble sort.</strong> Walk along the row. When two neighbours stand in the wrong order, swap them. After one walk the biggest is at the end, like a bubble that rose to the top. Repeat with one item less.', '<strong>Bubble sort</strong> (nổi bọt). Đi dọc hàng. Gặp hai người đứng cạnh nhau sai thứ tự thì đổi chỗ. Sau một lượt, số lớn nhất đã ở cuối, như bọt khí nổi lên trên. Lặp lại với một số ít hơn.'),
    t('<strong>Selection sort.</strong> Look through everything, find the smallest, put it in the first place. Then find the smallest of the rest, and so on.', '<strong>Selection sort</strong> (chọn). Nhìn hết một lượt, tìm số nhỏ nhất, đặt vào vị trí đầu. Rồi tìm số nhỏ nhất trong phần còn lại, cứ thế tiếp.'),
    t('<strong>Insertion sort.</strong> This is how people sort playing cards. The cards in your left hand are in order. Take the next card and slide it to its place.', '<strong>Insertion sort</strong> (chèn). Đây là cách người ta xếp bài trên tay. Các lá ở tay trái đã theo thứ tự. Lấy lá kế tiếp và luồn vào đúng chỗ.'))}
<h3>${t('Step by step on [5, 2, 4, 1, 3]', 'Đi từng bước trên [5, 2, 4, 1, 3]')}</h3>
${jv(en, 'cb/ba')}
${ol(
    t('<strong>Bubble, pass 1:</strong> 5 meets 2, 4, 1 and 3 and is swapped with each one. It ends in the last place. In pass 4 nothing is swapped, so the program stops.', '<strong>Bubble, lượt 1:</strong> 5 lần lượt gặp 2, 4, 1, 3 và đổi chỗ với từng số. Nó kết thúc ở vị trí cuối. Tới lượt 4 không có lần đổi nào, nên chương trình dừng.'),
    t('<strong>Selection, i=0:</strong> the smallest is 1. It swaps places with 5. At i=1 the smallest of the rest is 2, already in its place: nothing changes, but we still had to look at everything.', '<strong>Selection, i=0:</strong> nhỏ nhất là 1. Nó đổi chỗ với 5. Ở i=1, nhỏ nhất trong phần còn lại là 2, đã đúng chỗ: không đổi gì, nhưng vẫn phải nhìn hết.'),
    t('<strong>Insertion, card 1:</strong> the left part is [2, 4, 5]. All three are bigger than 1, so all three move right, and 1 goes to the front. For card 3 only 4 and 5 move.', '<strong>Insertion, lá 1:</strong> phần trái là [2, 4, 5]. Cả ba lớn hơn 1 nên cả ba dời sang phải, và 1 vào đầu. Với lá 3 thì chỉ 4 và 5 phải dời.'))}
<h3>${t('What the counts tell us', 'Các con số nói gì')}</h3>
${ul(
    t('<strong>Sorted input:</strong> bubble and insertion need only 999 comparisons for 1,000 numbers. Selection still needs 499,500, because it cannot know that it is finished.', '<strong>Dữ liệu đã sắp:</strong> bubble và insertion chỉ cần 999 phép so sánh cho 1.000 số. Selection vẫn cần 499.500, vì nó không biết là đã xong.'),
    t('<strong>Random input:</strong> insertion makes about half of the comparisons of the other two.', '<strong>Dữ liệu ngẫu nhiên:</strong> insertion so sánh chỉ khoảng một nửa so với hai cách kia.'),
    t('<strong>Writes:</strong> selection writes very little (1,982), bubble a lot (505,586). When writing is expensive, that matters.', '<strong>Số lần ghi:</strong> selection ghi rất ít (1.982), bubble ghi rất nhiều (505.586). Khi việc ghi tốn kém, điều này đáng kể.'))}
<h3>${t('Stable or not', 'Ổn định hay không')}</h3>
${p(t('A sort is <strong>stable</strong> if items with the same key keep their old order. This matters when the data was already in a useful order. Here the students are in order of name, and we sort by mark:', 'Một cách sắp xếp là <strong>ổn định</strong> (stable) nếu các phần tử cùng khoá giữ nguyên thứ tự cũ. Điều này quan trọng khi dữ liệu vốn đã theo một thứ tự có ích. Ở đây sinh viên đang theo thứ tự tên, và ta sắp theo điểm:'))}
${jv(en, 'cb/ondinh')}
${p(t('An and Binh both have 8. Insertion keeps An before Binh. Selection swapped An far to the right, past Binh, so their order turned round.', 'An và Binh cùng được 8. Insertion vẫn giữ An trước Binh. Selection đổi An sang tận bên phải, vượt qua Binh, nên thứ tự của hai bạn bị đảo.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    [t('Bubble (with early stop)', 'Bubble (có dừng sớm)'), 'O(n)', 'O(n²)', 'O(n²)', t('sorted input: one walk without a swap, then stop', 'dữ liệu đã sắp: một lượt không đổi gì là dừng')],
    ['Selection', 'O(n²)', 'O(n²)', 'O(n²)', t('it always looks for the smallest in all of the rest', 'lúc nào cũng phải tìm số nhỏ nhất trong cả phần còn lại')],
    ['Insertion', 'O(n)', 'O(n²)', 'O(n²)', t('the work equals the number of pairs in wrong order', 'công việc bằng số cặp đang sai thứ tự')],
  ])}
${p(t('All three need only O(1) extra memory. Bubble and insertion are stable, selection is not.', 'Cả ba chỉ cần O(1) bộ nhớ thêm. Bubble và insertion ổn định, selection thì không.'))}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. The loop goes one too far.</strong> <code>a[j + 1]</code> must exist, so j stops at <code>a.length - 2</code>.', '<strong>1. Vòng lặp đi quá một ô.</strong> Phải có <code>a[j + 1]</code>, nên j dừng ở <code>a.length - 2</code>.'))}
${jv(en, 'cb/loibien')}
${p(t('<strong>2. Swapping without a third variable.</strong>', '<strong>2. Đổi chỗ mà không có biến thứ ba.</strong>'))}
${jv(en, 'cb/loidoicho')}
${p(t('Write <code>int t = a[0]; a[0] = a[1]; a[1] = t;</code>.', 'Hãy viết <code>int t = a[0]; a[0] = a[1]; a[1] = t;</code>.'))}
${p(t('<strong>3. <code>&gt;=</code> instead of <code>&gt;</code> in insertion sort.</strong> The numbers still come out sorted, but the sort is no longer stable, and equal items are moved for nothing.', '<strong>3. Dùng <code>&gt;=</code> thay cho <code>&gt;</code> trong insertion sort.</strong> Số vẫn ra đúng thứ tự, nhưng cách sắp không còn ổn định, và các phần tử bằng nhau bị dời vô ích.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${p(t('You will not write these three at work. You will <em>choose the order</em> and let a library or the database sort.', 'Đi làm bạn sẽ không tự viết ba thuật toán này. Bạn <em>chọn thứ tự</em>, rồi để thư viện hoặc cơ sở dữ liệu sắp.'))}
${jv(en, 'cb/comparator')}
${ul(
    t('<strong>Rows in a database:</strong> use <code>ORDER BY total DESC, id</code>. Do not load all rows into Java just to sort them.', '<strong>Dòng trong cơ sở dữ liệu:</strong> dùng <code>ORDER BY total DESC, id</code>. Đừng lấy hết dòng về Java chỉ để sắp.'),
    t('<strong>Always add a last key that is unique</strong>, such as the id. If two rows have the same total and nothing else decides, the database may return them in a different order on the next page, and the user sees one row twice and another never.', '<strong>Luôn thêm một khoá cuối không trùng</strong>, ví dụ id. Nếu hai dòng cùng tổng tiền mà không còn gì phân định, cơ sở dữ liệu có thể trả chúng theo thứ tự khác ở trang sau, và người dùng thấy một dòng hai lần còn dòng kia thì không bao giờ.'),
    t('<strong>The column name comes from the user?</strong> <code>?sort=price</code> must be checked against a fixed list of allowed names. A column name cannot be sent as a <code>?</code> parameter in a prepared statement, so gluing it into the SQL opens the door to SQL injection.', '<strong>Tên cột do người dùng gửi lên?</strong> <code>?sort=price</code> phải được so với một danh sách tên cho phép. Tên cột không truyền được qua tham số <code>?</code> của prepared statement, nên nối thẳng vào câu SQL là mở cửa cho SQL injection.'),
    t('<strong>Insertion sort is not dead.</strong> It is quick on very short pieces, so the sort inside the JDK uses it for small parts of the data.', '<strong>Insertion sort vẫn còn được dùng.</strong> Nó nhanh với những đoạn rất ngắn, nên hàm sắp xếp trong JDK dùng nó cho các phần nhỏ của dữ liệu.'))}
${p(t('<strong>Your own class or the JDK?</strong> Use <code>list.sort(...)</code> or <code>Arrays.sort(a)</code>. Write your own only for this course and its exams.', '<strong>Tự viết hay dùng JDK?</strong> Dùng <code>list.sort(...)</code> hoặc <code>Arrays.sort(a)</code>. Chỉ tự viết để học môn này và đi thi.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('On paper: selection sort on [4, 1, 3, 2]. Write the array after each round.', 'Trên giấy: selection sort trên [4, 1, 3, 2]. Viết mảng sau mỗi vòng.')} ${goi(t, t('Round 1 swaps 1 with 4, not with its neighbour only.', 'Vòng 1 đổi 1 với 4, không phải dời từng ô.'))} ${giai(t, p('[1, 4, 3, 2] → [1, 2, 3, 4] → [1, 2, 3, 4]'))}`,
    `${t('Bubble sort from big to small. What does [5, 2, 4, 1, 3] look like after two passes? And how many moves does insertion sort need for [2, 1, 4, 3, 6, 5]?', 'Bubble sort từ lớn tới nhỏ. Sau hai lượt, [5, 2, 4, 1, 3] thành gì? Và insertion sort cần bao nhiêu lần dời cho [2, 1, 4, 3, 6, 5]?')} ${goi(t, t('For the first part turn one comparison round. For the second part count the pairs in the wrong order.', 'Phần đầu chỉ cần đảo một phép so sánh. Phần sau hãy đếm số cặp sai thứ tự.'))} ${giai(t, jv(en, 'cb/bt'))}`,
    `${t('Sort an array of words by length, and words of equal length by alphabet, with your own insertion sort.', 'Dùng insertion sort tự viết để sắp một mảng từ theo độ dài; từ cùng độ dài thì theo bảng chữ cái.')} ${goi(t, t('Write one method <code>int compare(String a, String b)</code> first. The sort itself does not change.', 'Viết trước một hàm <code>int compare(String a, String b)</code>. Bản thân phần sắp xếp không phải đổi.'))}`,
    `${t('<strong>For your LabFlow project.</strong> The list of bookings must show "waiting for approval" first, then the newest. What do you sort by, where, and what is the last key?', '<strong>Cho dự án LabFlow của bạn.</strong> Danh sách lượt đặt phải hiện "chờ duyệt" trước, rồi tới mới nhất. Bạn sắp theo gì, sắp ở đâu, và khoá cuối cùng là gì?')} ${goi(t, t('The alphabet order of status names is probably not the order you want. How can you turn a status into a number?', 'Thứ tự bảng chữ cái của tên trạng thái thường không phải thứ tự bạn muốn. Làm sao đổi một trạng thái thành con số?'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 6.2 Sắp xếp hiệu quả ───────────── */
const sapHieuQua = cap((en, t) => ({
  dau: mucTieu(t,
    t('Explain merge, quick and heap sort in one sentence each.', 'Giải thích merge, quick và heap sort, mỗi cách một câu.'),
    t('Trace all three on six numbers.', 'Đi từng bước cả ba trên sáu số.'),
    t('Choose between them by memory, worst case and stability.', 'Chọn được cách phù hợp theo bộ nhớ, trường hợp xấu nhất và tính ổn định.')),
  than: `<h3>${t('Three ideas in everyday words', 'Ba ý tưởng bằng lời thường')}</h3>
${ul(
    t('<strong>Merge sort.</strong> Two friends each sort half of the exam papers. Then you join the two piles: compare the two top papers, take the smaller, repeat. Each friend does the same with two more friends. This is <strong>divide and conquer</strong>.', '<strong>Merge sort</strong> (trộn). Hai người bạn, mỗi người sắp một nửa chồng bài thi. Rồi bạn ghép hai chồng: so hai tờ trên cùng, lấy tờ nhỏ hơn, lặp lại. Mỗi người lại nhờ hai người khác làm như vậy. Đó là <strong>chia để trị</strong> (divide and conquer).'),
    t('<strong>Quick sort.</strong> Pick one paper, the <strong>pivot</strong>. Everything smaller goes to its left, everything bigger to its right. Now the pivot is in its final place. Do the same with the left pile and the right pile.', '<strong>Quick sort</strong> (nhanh). Chọn một tờ làm <strong>chốt</strong> (pivot). Tờ nào nhỏ hơn thì sang trái, lớn hơn thì sang phải. Giờ chốt đã ở đúng vị trí cuối cùng. Làm y như vậy với chồng trái và chồng phải.'),
    t('<strong>Heap sort.</strong> Put everything in a max-heap (lesson 2.5). The biggest is on top: move it to the end, repair the heap, repeat.', '<strong>Heap sort</strong> (vun đống). Đưa mọi thứ vào một max-heap (bài 2.5). Số lớn nhất ở đỉnh: chuyển nó xuống cuối, sửa lại heap, lặp lại.'))}
<h3>${t('Step by step on [5, 2, 8, 1, 9, 3]', 'Đi từng bước trên [5, 2, 8, 1, 9, 3]')}</h3>
${jv(en, 'hq/ba')}
${ol(
    t('<strong>Merge sort</strong> first splits down to single numbers; nothing is printed on the way down. On the way up, pieces of 2, then 3, then 6 are joined. Look at the last merge: left [2, 5, 8], right [1, 3, 9]. Take 1, 2, 3, 5, 8, and then the 9 that is left.', '<strong>Merge sort</strong> trước hết chia tới khi còn từng số; lúc chia không in gì. Khi đi lên, các đoạn 2, rồi 3, rồi 6 số được ghép. Nhìn lần ghép cuối: trái [2, 5, 8], phải [1, 3, 9]. Lấy 1, 2, 3, 5, 8, rồi tới số 9 còn thừa.'),
    t('<strong>Quick sort</strong>, pivot 3 (the last number): 2 and 1 are smaller and go left. 3 lands at index 2 and never moves again. Then the left part [2, 1] uses pivot 1, and the right part [5, 9, 8] uses pivot 8.', '<strong>Quick sort</strong>, chốt 3 (số cuối): 2 và 1 nhỏ hơn nên sang trái. 3 vào chỉ số 2 và không bao giờ dời nữa. Sau đó phần trái [2, 1] dùng chốt 1, phần phải [5, 9, 8] dùng chốt 8.'),
    t('<strong>Heap sort:</strong> first the array becomes a max-heap with 9 at the root. Then 9 goes to the last box and is fixed, 8 comes to the top, and so on. The sorted part grows from the right.', '<strong>Heap sort:</strong> trước hết mảng thành max-heap với 9 ở gốc. Rồi 9 về ô cuối và cố định, 8 lên đỉnh, cứ thế tiếp. Phần đã sắp lớn dần từ bên phải.'))}
<h3>${t('Why n log n', 'Vì sao là n log n')}</h3>
${p(t('Merge sort halves the data until single numbers are left. That gives log₂ n levels. On each level all n numbers are copied once. Together: n × log n. For a million numbers that is about 20 million steps, while n² would be a million million.', 'Merge sort chia đôi dữ liệu tới khi còn từng số. Như vậy có log₂ n tầng. Ở mỗi tầng, cả n số được chép một lần. Tổng cộng: n × log n. Với một triệu số, đó là khoảng 20 triệu bước, còn n² là một triệu triệu.'))}
<h3>${t('The weak point of quick sort', 'Điểm yếu của quick sort')}</h3>
${p(t('If the pivot is always the smallest or the biggest, one side is empty and the other has n − 1 numbers. Then there are n levels instead of log n. With the last item as pivot, this happens on data that is <em>already sorted</em>:', 'Nếu chốt luôn là số nhỏ nhất hoặc lớn nhất, một phía rỗng còn phía kia có n − 1 số. Khi đó có n tầng thay vì log n. Với chốt là số cuối, điều này xảy ra đúng lúc dữ liệu <em>đã sắp sẵn</em>:'))}
${jv(en, 'hq/sosanh')}
${p(t('4,000 numbers: 52,653 comparisons on shuffled data, almost 8 million on sorted data. A random pivot cures it. The deepest call also matters: thousands of waiting calls can end in StackOverflowError.', '4.000 số: 52.653 phép so sánh với dữ liệu xáo trộn, gần 8 triệu với dữ liệu đã sắp. Chọn chốt ngẫu nhiên là chữa được. Độ sâu lời gọi cũng đáng lo: hàng nghìn lời gọi đang đợi có thể kết thúc bằng StackOverflowError.'))}
<h3>${t('Real time, for comparison', 'Đo thời gian thật để so sánh')}</h3>
${jv(en, 'hq/do')}
${p(t('One run on a Mac that was busy with other work, so take the numbers as a rough picture. Each doubling of n makes insertion sort about four times slower and merge sort about twice as slow.', 'Đây là một lần chạy trên máy Mac đang bận việc khác, nên chỉ xem như con số gần đúng. Mỗi lần n gấp đôi, insertion sort chậm đi khoảng bốn lần, còn merge sort khoảng hai lần.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    ['Merge sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', t('it always splits in the middle; O(n) extra memory; stable', 'luôn chia ở giữa; thêm O(n) bộ nhớ; ổn định')],
    ['Quick sort', 'O(n log n)', 'O(n log n)', 'O(n²)', t('depends on the pivot; no second array, only waiting calls (O(log n) on average); not stable', 'tuỳ vào chốt; không cần mảng thứ hai, chỉ tốn các lời gọi đang đợi (trung bình O(log n)); không ổn định')],
    ['Heap sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', t('n times "sink at most log n levels"; O(1) extra memory; not stable', 'n lần "chìm nhiều nhất log n tầng"; thêm O(1) bộ nhớ; không ổn định')],
  ])}
${p(t('"Best" is meant for numbers that are all different.', 'Cột "Tốt nhất" tính cho trường hợp mọi số đều khác nhau.'))}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. Merging without the rest.</strong> When one side is empty, the other still has numbers:', '<strong>1. Trộn mà quên phần còn thừa.</strong> Khi một bên đã hết, bên kia vẫn còn số:'))}
${jv(en, 'hq/loitron')}
${p(t('9 is lost and a 0 is there instead. The two short <code>while</code> loops at the end are not optional.', 'Số 9 bị mất, thay vào đó là 0. Hai vòng <code>while</code> ngắn ở cuối là bắt buộc.'))}
${p(t('<strong>2. A comparator that breaks its promise.</strong> Subtraction overflows for big numbers, so the comparator says that A is before B, B before C, and C before A:', '<strong>2. Bộ so sánh không giữ lời hứa.</strong> Phép trừ bị tràn với số lớn, nên bộ so sánh nói A đứng trước B, B trước C, rồi C lại trước A:'))}
${jv(en, 'hq/loihopdong')}
${p(t('Look at the first line, it is the worse case: no error, and a wrong result. Only sometimes does Java notice. Use <code>Integer.compare(x, y)</code> or <code>Comparator.comparingInt</code>.', 'Hãy nhìn dòng đầu, đó mới là trường hợp nguy hiểm hơn: không báo lỗi mà kết quả sai. Chỉ đôi khi Java mới phát hiện ra. Hãy dùng <code>Integer.compare(x, y)</code> hoặc <code>Comparator.comparingInt</code>.'))}
${p(t('<strong>3. Quick sort that includes the pivot again.</strong> Calling <code>quickSort(a, lo, p)</code> instead of <code>p - 1</code> may never get smaller, and ends in StackOverflowError.', '<strong>3. Quick sort gọi lại cả chốt.</strong> Gọi <code>quickSort(a, lo, p)</code> thay vì <code>p - 1</code> thì đoạn cần sắp có thể không bao giờ nhỏ đi, và kết thúc bằng StackOverflowError.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${ul(
    t('<strong>In Java.</strong> <code>list.sort</code> and <code>Arrays.sort</code> on objects use TimSort, a merge sort that profits from parts that are already in order. It is stable. <code>Arrays.sort(int[])</code> uses a quick sort with two pivots; for plain numbers nobody can see whether it is stable.', '<strong>Trong Java.</strong> <code>list.sort</code> và <code>Arrays.sort</code> trên đối tượng dùng TimSort, một kiểu merge sort biết tận dụng các đoạn đã theo thứ tự. Nó ổn định. <code>Arrays.sort(int[])</code> dùng quick sort với hai chốt; với số thuần thì không ai thấy được nó có ổn định hay không.'),
    t('<strong>In the database.</strong> <code>ORDER BY</code> without a useful index must sort. If the rows do not fit in the memory allowed for sorting (<code>work_mem</code> in PostgreSQL), it sorts pieces, writes them to disk and merges them. That is merge sort, and the plan says "external merge". An index on the column gives the rows already in order, with no sort at all.', '<strong>Trong cơ sở dữ liệu.</strong> <code>ORDER BY</code> mà không có chỉ mục phù hợp thì phải sắp. Nếu các dòng không vừa phần bộ nhớ dành cho việc sắp (<code>work_mem</code> trong PostgreSQL), nó sắp từng phần, ghi ra đĩa rồi trộn lại. Đó chính là merge sort, và kế hoạch chạy ghi "external merge". Có chỉ mục trên cột đó thì các dòng ra sẵn theo thứ tự, khỏi phải sắp.'),
    t('<strong>Merging two sorted sources.</strong> Two services each return events in order of time. Join them with the merge step in O(n + m); there is no need to sort again.', '<strong>Trộn hai nguồn đã sắp.</strong> Hai dịch vụ cùng trả về sự kiện theo thứ tự thời gian. Ghép chúng bằng bước trộn trong O(n + m); không cần sắp lại.'),
    t('<strong>Only the first ten?</strong> Do not sort a million items. Use <code>LIMIT</code> in SQL, or a small heap in Java (lesson 2.5).', '<strong>Chỉ cần mười phần tử đầu?</strong> Đừng sắp cả triệu phần tử. Dùng <code>LIMIT</code> trong SQL, hoặc một heap nhỏ trong Java (bài 2.5).'))}
${p(t('<strong>Your own class or the JDK?</strong> Always the JDK at work. What you gain from this lesson is the ability to explain a slow <code>ORDER BY</code> and to write a correct comparator.', '<strong>Tự viết hay dùng JDK?</strong> Đi làm thì luôn dùng JDK. Bài này giúp bạn giải thích được vì sao một câu <code>ORDER BY</code> chậm, và viết đúng bộ so sánh.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('On paper: one partition of [4, 9, 1, 7, 6] with the last item as pivot. Write the array and the index of the pivot.', 'Trên giấy: một lần phân hoạch [4, 9, 1, 7, 6] với chốt là số cuối. Viết mảng và chỉ số của chốt.')} ${goi(t, t('Two numbers are smaller than 6, so where must 6 end?', 'Có hai số nhỏ hơn 6, vậy 6 phải nằm ở đâu?'))}`,
    `${t('Find the 3rd smallest of [5, 2, 8, 1, 9, 3] without sorting everything.', 'Tìm số nhỏ thứ 3 trong [5, 2, 8, 1, 9, 3] mà không sắp hết.')} ${goi(t, t('After one partition you know the final index of the pivot. Is the answer to the left, to the right, or right there?', 'Sau một lần phân hoạch, bạn biết vị trí cuối cùng của chốt. Đáp án nằm bên trái, bên phải, hay ngay tại đó?'))} ${giai(t, `${jv(en, 'hq/bt')}\n${p(t('This is called quickselect: O(n) on average.', 'Cách này gọi là quickselect: trung bình O(n).'))}`)}`,
    `${t('In <code>merge</code>, change <code>&lt;=</code> to <code>&lt;</code>. Is the result still sorted? Is it still stable?', 'Trong <code>merge</code>, đổi <code>&lt;=</code> thành <code>&lt;</code>. Kết quả còn đúng thứ tự không? Còn ổn định không?')} ${goi(t, t('Test with objects that have the same key, one from the left half and one from the right half.', 'Thử với các đối tượng cùng khoá, một ở nửa trái và một ở nửa phải.'))} ${giai(t, p(t('Still sorted, no longer stable: for equal keys the item of the right half now goes first.', 'Vẫn đúng thứ tự, nhưng không còn ổn định: khi khoá bằng nhau, phần tử của nửa phải giờ được lấy trước.')))}`,
    `${t('Merge three sorted lists into one. Then think about 100 sorted lists.', 'Trộn ba danh sách đã sắp thành một. Rồi nghĩ tới 100 danh sách đã sắp.')} ${goi(t, t('For many lists, keep the front item of each list in a priority queue.', 'Với nhiều danh sách, hãy giữ phần tử đầu của mỗi danh sách trong một hàng đợi ưu tiên.'))}`)}
${p(t(`Details: ${bai('csd201-quicksort', '6.3 quick sort')}, ${bai('csd201-mergesort', '6.4 merge sort')}, ${bai('csd201-heapsort', '6.5 heap sort')}, ${bai('csd201-so-sanh-sap-xep', '6.7 full comparison')}.`, `Đi sâu hơn: ${bai('csd201-quicksort', '6.3 quick sort')}, ${bai('csd201-mergesort', '6.4 merge sort')}, ${bai('csd201-heapsort', '6.5 heap sort')}, ${bai('csd201-so-sanh-sap-xep', '6.7 bảng so sánh đầy đủ')}.`))}
${ghiChu(t)}`,
}));

/* ───────────── 7.1 Bảng băm ───────────── */
const bam = cap((en, t) => ({
  dau: mucTieu(t,
    t('Follow a key from its text to its place in the table.', 'Theo được một khoá từ chuỗi chữ tới vị trí của nó trong bảng.'),
    t('Explain what a collision is and how a chain solves it.', 'Giải thích va chạm là gì và dây nối giải quyết nó ra sao.'),
    t('Use <code>HashMap</code> with your own key class without losing data.', 'Dùng <code>HashMap</code> với lớp khoá tự viết mà không làm mất dữ liệu.')),
  than: `<h3>${t('The idea in everyday words', 'Hiểu bằng lời thường')}</h3>
${p(t('A cloakroom has 100 numbered hooks. Your coat goes to the hook with the last two digits of your phone number. When you come back, nobody searches: the number tells where the coat is. Sometimes two people share the last two digits. Then both coats hang on one hook, and you compare just those two.', 'Phòng giữ áo có 100 cái móc đánh số. Áo của bạn được treo ở móc trùng hai số cuối điện thoại. Khi quay lại, không ai phải đi tìm: con số cho biết áo ở đâu. Đôi khi hai người có cùng hai số cuối. Khi đó hai áo treo chung một móc, và chỉ cần so hai cái đó.'))}
${bang([t('In the story', 'Trong câu chuyện'), t('In the program', 'Trong chương trình')], [
    [t('your phone number', 'số điện thoại của bạn'), t('<strong>key</strong>', '<strong>khoá</strong> (key)')],
    [t('take the last two digits', 'lấy hai số cuối'), t('<strong>hash function</strong>: turns the key into a number, then into an index', '<strong>hàm băm</strong> (hash function): biến khoá thành con số, rồi thành chỉ số')],
    [t('a hook', 'một cái móc'), t('<strong>bucket</strong>: one box of the array', '<strong>ngăn</strong> (bucket): một ô của mảng')],
    [t('two coats on one hook', 'hai áo chung một móc'), t('<strong>collision</strong>', '<strong>va chạm</strong> (collision)')],
    [t('coats / hooks', 'số áo / số móc'), t('<strong>load factor</strong>: how full the table is', '<strong>hệ số tải</strong> (load factor): bảng đầy tới mức nào')],
  ])}
${p(t('In Java every object has <code>hashCode()</code>, which gives an <code>int</code>. The remainder after dividing by the table length is the index.', 'Trong Java, đối tượng nào cũng có <code>hashCode()</code>, cho ra một số <code>int</code>. Lấy số dư khi chia cho độ dài bảng thì được chỉ số.'))}
<h3>${t('Write it yourself', 'Tự viết một bảng băm')}</h3>
${jv(en, 'bam/xay')}
<h3>${t('Read the output step by step', 'Đọc kết quả từng bước')}</h3>
${ol(
    t('<strong>pen</strong>: 110873 divided by 4 leaves 1. It goes into bucket 1.', '<strong>pen</strong>: 110873 chia 4 dư 1. Nó vào ngăn 1.'),
    t('<strong>pot</strong>: 111189 also leaves 1. Collision. Bucket 1 now holds a chain of two entries. Nothing is lost.', '<strong>pot</strong>: 111189 cũng dư 1. Va chạm. Ngăn 1 giờ giữ một dây hai mục. Không mất gì.'),
    t('<strong>put pen=9</strong>: we walk along the chain of bucket 1 and compare with <code>equals</code>. pen is there, so only its value changes. The size stays 3.', '<strong>put pen=9</strong>: ta đi dọc dây ở ngăn 1 và so bằng <code>equals</code>. Đã có pen nên chỉ đổi giá trị. Số mục vẫn là 3.'),
    t('<strong>hat</strong> would be the fourth entry in four buckets, more than 75%. The table doubles to 8, and every key gets a <em>new</em> address: pot moves from 1 to 5, cup from 2 to 6. The chain is gone.', '<strong>hat</strong> sẽ là mục thứ tư trong bốn ngăn, vượt 75%. Bảng tăng gấp đôi thành 8, và mọi khoá có địa chỉ <em>mới</em>: pot từ 1 sang 5, cup từ 2 sang 6. Dây nối không còn nữa.'),
    t('<strong>get car</strong>: only one bucket is looked at, and the answer is null.', '<strong>get car</strong>: chỉ phải nhìn một ngăn, và kết quả là null.'))}
${p(t('Notice that the entries do not lie in the order in which we put them in. A hash table has no useful order.', 'Để ý: các mục không nằm theo thứ tự ta cho vào. Bảng băm không có thứ tự nào dùng được.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    ['get', 'O(1)', 'O(1)', 'O(n)', t('average: short chains; worst: all keys in one bucket', 'trung bình: dây ngắn; xấu nhất: mọi khoá dồn một ngăn')],
    ['put', 'O(1)', t('O(1) amortised', 'O(1) khấu hao'), 'O(n)', t('sometimes the table grows and every key moves', 'thỉnh thoảng bảng lớn lên và mọi khoá phải chuyển chỗ')],
    ['remove', 'O(1)', 'O(1)', 'O(n)', t('find it in its chain, then unhook it', 'tìm trong dây rồi gỡ ra')],
    [t('smallest key, range, sorted output', 'khoá nhỏ nhất, khoảng, in theo thứ tự'), 'O(n)', 'O(n)', t('O(n log n) for sorted output', 'O(n log n) nếu in theo thứ tự'), t('there is no order inside; use TreeMap', 'bên trong không có thứ tự; hãy dùng TreeMap')],
  ])}
${p(t('In the <code>HashMap</code> of the JDK a long chain is turned into a tree, so the worst case of <code>get</code> is normally O(log n). This happens only when the table already has at least 64 buckets, and it needs keys that can be compared, such as String.', 'Trong <code>HashMap</code> của JDK, dây quá dài được đổi thành cây, nên trường hợp xấu nhất của <code>get</code> thường là O(log n). Điều này chỉ xảy ra khi bảng đã có ít nhất 64 ngăn, và cần khoá so sánh được với nhau, như String.'))}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. A key class without <code>equals</code> and <code>hashCode</code>.</strong> You put a value in and cannot get it out:', '<strong>1. Lớp khoá không có <code>equals</code> và <code>hashCode</code>.</strong> Cho giá trị vào rồi mà không lấy ra được:'))}
${jv(en, 'bam/loikhoa')}
${p(t('Without them Java compares addresses, and two objects made with <code>new</code> have two addresses. The rule: if two keys are equal, their hashCode must be equal. Always write both methods, from the same fields. Your IDE can generate them.', 'Thiếu chúng, Java so địa chỉ, mà hai đối tượng tạo bằng <code>new</code> có hai địa chỉ khác nhau. Quy tắc: hai khoá bằng nhau thì hashCode phải bằng nhau. Luôn viết cả hai hàm, dựa trên cùng các trường. IDE có thể sinh giúp bạn.'))}
${p(t('<strong>2. <code>get</code> gives null, and you put it into an <code>int</code>.</strong>', '<strong>2. <code>get</code> trả về null, và bạn gán vào <code>int</code>.</strong>'))}
${jv(en, 'bam/loinull')}
${p(t('<strong>3. Changing a key that is already in the map.</strong> The entry is still inside, but nobody finds it:', '<strong>3. Sửa một khoá đang nằm trong map.</strong> Mục vẫn còn đó, nhưng không ai tìm thấy nữa:'))}
${jv(en, 'bam/loidoikhoa')}
${p(t('Use keys that cannot change: String, Integer, Long, UUID, or a class with <code>final</code> fields.', 'Hãy dùng khoá không thể đổi: String, Integer, Long, UUID, hoặc lớp có các trường <code>final</code>.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${p(t('<strong>Find by id, and join two lists.</strong> This is the most useful trick of the whole course. You have 5,000 orders and 2,000 customers and need the name for each order:', '<strong>Tra theo id, và ghép hai danh sách.</strong> Đây là mẹo có ích nhất của cả môn. Bạn có 5.000 đơn hàng, 2.000 khách, và cần tên khách cho từng đơn:'))}
${jv(en, 'bam/ghep')}
${p(t('Almost 5 million looks against 7,000 operations. Whenever you see a loop inside a loop that searches for an id, build a map first.', 'Gần 5 triệu lần nhìn so với 7.000 thao tác. Hễ thấy vòng lặp trong vòng lặp để dò id, hãy dựng một map trước.'))}
${ul(
    t('<strong>Cache.</strong> "Key → ready answer" is a hash table. In memory: <code>ConcurrentHashMap</code>. Shared by several servers: Redis. Decide how old an answer may be and how large the cache may grow.', '<strong>Bộ nhớ đệm (cache).</strong> "Khoá → câu trả lời có sẵn" chính là bảng băm. Trong bộ nhớ: <code>ConcurrentHashMap</code>. Dùng chung cho nhiều máy chủ: Redis. Hãy quyết định câu trả lời được cũ tới mức nào và cache được lớn tới đâu.'),
    t('<strong>Counting and removing duplicates.</strong> <code>map.merge(word, 1, Integer::sum)</code> counts, <code>HashSet</code> removes duplicates.', '<strong>Đếm và bỏ trùng.</strong> <code>map.merge(word, 1, Integer::sum)</code> để đếm, <code>HashSet</code> để bỏ trùng.'),
    t('<strong>In the database.</strong> To join two tables, PostgreSQL often builds a hash table of the smaller one, exactly like <code>byId</code> above; the plan says "Hash Join". For indexes the usual choice is still the B-tree, because a hash cannot answer <code>&lt;</code>, <code>BETWEEN</code> or <code>ORDER BY</code>.', '<strong>Trong cơ sở dữ liệu.</strong> Để nối hai bảng, PostgreSQL thường dựng bảng băm từ bảng nhỏ hơn, y như <code>byId</code> ở trên; kế hoạch chạy ghi "Hash Join". Còn chỉ mục thì thường vẫn chọn B-tree, vì băm không trả lời được <code>&lt;</code>, <code>BETWEEN</code> hay <code>ORDER BY</code>.'),
    t('<strong>Passwords are another matter.</strong> <code>hashCode</code> is made for speed, not for secrets. Passwords need a slow function made for that purpose, such as bcrypt.', '<strong>Mật khẩu là chuyện khác.</strong> <code>hashCode</code> sinh ra để nhanh, không phải để giữ bí mật. Mật khẩu cần một hàm chậm làm riêng cho việc đó, như bcrypt.'))}
${p(t('<strong>Your own class or the JDK?</strong> One thread: <code>HashMap</code>. Several threads, as in every web server where a field is shared by all requests: <code>ConcurrentHashMap</code>. Order of insertion: <code>LinkedHashMap</code>. Sorted keys: <code>TreeMap</code>.', '<strong>Tự viết hay dùng JDK?</strong> Một luồng: <code>HashMap</code>. Nhiều luồng, như ở mọi máy chủ web khi một trường được mọi lượt gọi dùng chung: <code>ConcurrentHashMap</code>. Cần thứ tự cho vào: <code>LinkedHashMap</code>. Cần khoá theo thứ tự: <code>TreeMap</code>.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('On paper: table length 5, index = key % 5, chaining. Insert 12, 7, 20, 3, 17. Draw the buckets.', 'Trên giấy: bảng dài 5, chỉ số = khoá % 5, dùng dây nối. Chèn 12, 7, 20, 3, 17. Vẽ các ngăn.')} ${goi(t, t('Three of the keys share one bucket.', 'Có ba khoá vào cùng một ngăn.'))} ${giai(t, p(t('Bucket 0: 20. Bucket 2: 12, 7, 17. Bucket 3: 3. Buckets 1 and 4 are empty.', 'Ngăn 0: 20. Ngăn 2: 12, 7, 17. Ngăn 3: 3. Ngăn 1 và 4 trống.')))}`,
    `${t('Count how often each word appears in "to be or not to be".', 'Đếm số lần xuất hiện của mỗi từ trong "to be or not to be".')} ${goi(t, t('Split at spaces, then <code>merge</code> or <code>getOrDefault</code>.', 'Tách theo dấu cách, rồi dùng <code>merge</code> hoặc <code>getOrDefault</code>.'))}`,
    `${t('Find two numbers of [2, 7, 11, 15] that add up to 26, in one loop.', 'Tìm hai số trong [2, 7, 11, 15] có tổng 26, chỉ bằng một vòng lặp.')} ${goi(t, t('For each number ask the map: have I already seen 26 minus this number?', 'Với mỗi số, hỏi map: đã gặp số bằng 26 trừ số này chưa?'))} ${giai(t, jv(en, 'bam/bt'))}`,
    `${t('Add <code>remove(String key)</code> to MyHashMap.', 'Thêm hàm <code>remove(String key)</code> vào MyHashMap.')} ${goi(t, t('It is removal from a singly linked list. Treat the first entry of the bucket separately.', 'Đây chính là xoá trong danh sách liên kết đơn. Xét riêng mục đầu của ngăn.'))}`,
    `${t('<strong>For your LabFlow project.</strong> A page shows 50 bookings with the name of the student and of the device. How many queries does your code send, and how do you bring that down to a few?', '<strong>Cho dự án LabFlow của bạn.</strong> Một trang hiện 50 lượt đặt, kèm tên sinh viên và tên thiết bị. Code của bạn gửi bao nhiêu câu truy vấn, và làm sao giảm xuống còn vài câu?')} ${goi(t, t('Collect the ids first. Then compare with JoinById above, or think of a JOIN.', 'Gom các id lại trước. Rồi so với JoinById ở trên, hoặc nghĩ tới JOIN.'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 8.1 Nén ───────────── */
const nen = cap((en, t) => ({
  dau: mucTieu(t,
    t('Encode and decode a short text with RLE, Huffman and LZW by hand.', 'Mã hoá và giải mã một đoạn ngắn bằng RLE, Huffman và LZW bằng tay.'),
    t('Say which kind of data each method likes, and when it makes data longer.', 'Nói được mỗi cách hợp với loại dữ liệu nào, và khi nào nó làm dữ liệu dài thêm.'),
    t('Know where compression happens in a web server, and which JDK class does it.', 'Biết việc nén diễn ra ở đâu trong máy chủ web, và lớp nào của JDK làm việc đó.')),
  than: `<h3>${t('The idea in everyday words', 'Hiểu bằng lời thường')}</h3>
${p(t('<strong>Compression</strong> means: write the same information with fewer symbols. It works only because data repeats itself. All three methods here are <strong>lossless</strong>: after decoding you have exactly the original, letter by letter.', '<strong>Nén</strong> (compression) nghĩa là: ghi cùng một thông tin bằng ít ký hiệu hơn. Nó làm được vì dữ liệu có chỗ lặp lại. Cả ba cách ở đây đều <strong>không mất dữ liệu</strong> (lossless): giải mã xong được đúng bản gốc, từng chữ một.'))}
${bang([t('Method', 'Cách'), t('What it uses', 'Dựa vào đâu'), t('In daily life', 'Ví dụ đời thường')], [
    ['RLE', t('the same letter many times in a row', 'cùng một chữ lặp liền nhau'), t('"twelve eggs" instead of "egg egg egg…"', '"mười hai quả trứng" thay vì "trứng trứng trứng…"')],
    ['Huffman', t('some letters are more frequent than others', 'có chữ xuất hiện nhiều hơn chữ khác'), t('short nicknames for the people you call most often', 'đặt tên gọi ngắn cho người bạn hay gọi nhất')],
    ['LZW', t('whole pieces come back', 'cả cụm chữ lặp lại'), t('an abbreviation once a long name has been used', 'dùng tên viết tắt sau khi đã nhắc tên dài')],
  ])}
<h3>RLE: ${t('count the runs', 'đếm các đoạn giống nhau')}</h3>
${jv(en, 'nen/rle')}
${ol(
    t('Twelve W become <code>12W</code>, two B become <code>2B</code>, three W become <code>3W</code>. 17 letters shrink to 7.', 'Mười hai chữ W thành <code>12W</code>, hai chữ B thành <code>2B</code>, ba chữ W thành <code>3W</code>. 17 chữ còn 7.'),
    t('"CODE" has no runs, and grows from 4 to 8. RLE can double the size. Real formats therefore mark the parts that are stored unchanged.', '"CODE" không có đoạn lặp nào nên tăng từ 4 lên 8. RLE có thể làm dữ liệu dài gấp đôi. Vì vậy các định dạng thật có dấu hiệu cho phần được giữ nguyên.'),
    t('The decoder must read numbers of several digits: 12 is twelve, not one and two.', 'Bộ giải mã phải đọc được số nhiều chữ số: 12 là mười hai, không phải một rồi hai.'))}
<h3>Huffman: ${t('short codes for frequent letters', 'mã ngắn cho chữ hay gặp')}</h3>
${p(t('Normally each letter takes 8 bits. Huffman gives frequent letters fewer bits. To find the codes it builds a tree: take the two smallest counts, join them, put the sum back, repeat. A priority queue always hands out the two smallest.', 'Bình thường mỗi chữ chiếm 8 bit. Huffman cho chữ hay gặp ít bit hơn. Để tìm ra mã, nó dựng một cái cây: lấy hai số đếm nhỏ nhất, gộp lại, bỏ tổng trở vào, lặp lại. Hàng đợi ưu tiên luôn đưa ra hai số nhỏ nhất.'))}
${jv(en, 'nen/huffman')}
${ol(
    t('Counts: A four times, N three times, B, M and the space (shown as _) once each.', 'Đếm: A bốn lần, N ba lần, B, M và dấu cách (hiện là _) mỗi thứ một lần.'),
    t('B and M are the smallest: join them to BM with 2. Next the space (1) and BM (2) give 3. Then N (3) and that group (3) give 6. Last, A (4) and 6 give 10, the whole text.', 'B và M nhỏ nhất: gộp thành BM bằng 2. Tiếp theo dấu cách (1) và BM (2) thành 3. Rồi N (3) với nhóm đó (3) thành 6. Cuối cùng A (4) với 6 thành 10, đúng bằng cả đoạn.'),
    t('Walk down from the root: left is 0, right is 1. A gets one bit, B and M get four.', 'Đi từ gốc xuống: trái là 0, phải là 1. A được một bit, B và M phải bốn bit.'),
    t('Total: 4×1 + 3×2 + 1×3 + 1×4 + 1×4 = 21 bits, instead of 80.', 'Tổng: 4×1 + 3×2 + 1×3 + 1×4 + 1×4 = 21 bit, thay vì 80.'))}
${p(t('How can the reader know where a code ends? No code is the beginning of another one, because letters sit only in the leaves. So the reader walks down the tree, and when it reaches a leaf, the letter is complete. When counts are equal, another program may join in another order and get other codes. The total length is the same.', 'Làm sao bên đọc biết một mã kết thúc ở đâu? Không mã nào là phần đầu của mã khác, vì các chữ chỉ nằm ở lá. Bên đọc cứ đi xuống theo cây, tới lá là xong một chữ. Khi các số đếm bằng nhau, chương trình khác có thể gộp theo thứ tự khác và ra mã khác. Tổng độ dài vẫn như nhau.'))}
<h3>LZW: ${t('learn pieces on the way', 'vừa đi vừa học các cụm')}</h3>
${jv(en, 'nen/lzw')}
${ol(
    t('At the start only A and T are known. Send T, and learn the new piece TA.', 'Lúc đầu chỉ biết A và T. Gửi T, và học cụm mới TA.'),
    t('Send A, learn AT. Now the text continues with TA, which is known: one number for two letters.', 'Gửi A, học AT. Giờ phần tiếp theo là TA, đã biết: một số cho hai chữ.'),
    t('Then TAT is known too: one number for three letters. The longer the text, the longer the pieces.', 'Rồi TAT cũng đã biết: một số cho ba chữ. Đoạn càng dài thì các cụm càng dài.'))}
${p(t('The dictionary is never sent. The reader builds the same one from the numbers. A small trap: number 4 (TAT) arrives at the very moment it is being created, so the decoder needs a special rule; see 8.4.', 'Từ điển không bao giờ phải gửi đi. Bên đọc tự dựng lại y hệt từ các con số. Có một cái bẫy nhỏ: số 4 (TAT) tới đúng lúc nó vừa được tạo, nên bộ giải mã cần một luật riêng; xem bài 8.4.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${p(t('n = length of the text, k = number of different letters. The table shows the time; the last column also says when the result is short or long.', 'n = độ dài đoạn văn, k = số chữ khác nhau. Bảng nói về thời gian; cột cuối cho biết thêm khi nào kết quả ngắn hay dài.'))}
${chiPhi(t, [
    ['RLE', 'O(n)', 'O(n)', 'O(n)', t('one walk; shortest for one long run, twice as long when no letter repeats', 'đi một lượt; ngắn nhất khi chỉ có một đoạn dài, dài gấp đôi khi không chữ nào lặp')],
    ['Huffman', 'O(n + k log k)', 'O(n + k log k)', 'O(n + k log k)', t('count, then k − 1 joins with a heap; little gain when all letters are equally frequent', 'đếm, rồi gộp k − 1 lần bằng heap; ít lợi khi mọi chữ xuất hiện đều nhau')],
    ['LZW', 'O(n)', 'O(n)', 'O(n)', t('one lookup per letter, if pieces are stored as numbers; with strings as in this small demo, long pieces cost more', 'mỗi chữ một lần tra, nếu lưu các cụm dưới dạng số; dùng chuỗi như ví dụ nhỏ này thì cụm dài tốn hơn')],
  ])}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. Adding a number to a <code>char</code>.</strong> <code>count + c</code> is a sum, not a text:', '<strong>1. Cộng số với <code>char</code>.</strong> <code>count + c</code> là phép cộng số, không phải nối chữ:'))}
${jv(en, 'nen/loicong')}
${p(t('<strong>2. Looking at the next letter when there is none.</strong>', '<strong>2. Nhìn sang chữ kế tiếp khi không còn chữ nào.</strong>'))}
${jv(en, 'nen/loichiso')}
${p(t('Ten lines of the trace belong to the JDK. The last line is yours: NextChar.java, line 6. Loop only to <code>s.length() - 1</code>, or test <code>j &lt; s.length()</code> first as in <code>Rle</code>.', 'Mười dòng của vết lỗi là của JDK. Dòng cuối mới là của bạn: NextChar.java, dòng 6. Chỉ lặp tới <code>s.length() - 1</code>, hoặc kiểm <code>j &lt; s.length()</code> trước như trong <code>Rle</code>.'))}
${p(t('<strong>3. RLE on text that contains digits.</strong> The text <code>11A</code> becomes <code>211A</code> (two 1s, one A), but the decoder above reads that as 211 times A. Real formats use bytes, with fixed places for the count and for the symbol.', '<strong>3. Dùng RLE cho văn bản có chữ số.</strong> Đoạn <code>11A</code> thành <code>211A</code> (hai số 1, một chữ A), nhưng bộ giải mã ở trên lại đọc thành 211 chữ A. Các định dạng thật dùng byte, với chỗ cố định cho số đếm và cho ký hiệu.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${p(t('<strong>HTTP responses.</strong> A browser says "I understand gzip", and the server sends the JSON compressed. gzip joins two ideas: it replaces repeated pieces by references (LZ77, a relative of LZW) and then uses Huffman codes. The JDK has it ready:', '<strong>Phản hồi HTTP.</strong> Trình duyệt báo "tôi hiểu gzip", và máy chủ gửi JSON đã nén. gzip ghép hai ý tưởng: thay cụm lặp bằng tham chiếu (LZ77, họ hàng của LZW), rồi dùng mã Huffman. JDK có sẵn:'))}
${jv(en, 'nen/gzip')}
${ul(
    t('JSON repeats its field names in every row, so it shrinks to about one ninth here. Random bytes do not shrink at all, and an 11-byte answer grows to 31 bytes.', 'JSON lặp tên trường ở mọi dòng nên ở đây còn khoảng một phần chín. Byte ngẫu nhiên thì không nhỏ đi chút nào, và câu trả lời 11 byte lại phình thành 31 byte.'),
    t('In Spring Boot you do not write this code. Set <code>server.compression.enabled=true</code>, or let the web server in front (such as nginx) do it. Small answers are skipped by a minimum size.', 'Trong Spring Boot bạn không phải viết đoạn này. Chỉ cần đặt <code>server.compression.enabled=true</code>, hoặc để máy chủ web phía trước (như nginx) làm. Câu trả lời nhỏ được bỏ qua nhờ một mức kích thước tối thiểu.'),
    t('Do not compress JPEG, PNG, MP4 or ZIP again: they are compressed already. You only spend processor time.', 'Đừng nén lại JPEG, PNG, MP4 hay ZIP: chúng đã được nén rồi. Làm vậy chỉ tốn công bộ xử lý.'),
    t('Old log files are usually stored as <code>.gz</code>. Text repeats a lot, so the gain is large.', 'Tệp nhật ký cũ thường được lưu dạng <code>.gz</code>. Văn bản lặp nhiều nên lợi rất rõ.'))}
${p(t('<strong>Your own class or the JDK?</strong> Always <code>GZIPOutputStream</code>, <code>GZIPInputStream</code> or a known library. A home-made format can be read by nobody else, and one wrong bit destroys the rest. Write RLE, Huffman and LZW yourself to learn how heap, tree and hash table work together.', '<strong>Tự viết hay dùng JDK?</strong> Luôn dùng <code>GZIPOutputStream</code>, <code>GZIPInputStream</code> hoặc một thư viện quen thuộc. Định dạng tự chế thì không ai khác đọc được, và sai một bit là hỏng hết phần sau. Tự viết RLE, Huffman và LZW là để học cách heap, cây và bảng băm phối hợp với nhau.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('On paper: RLE of "AAAABBBCCD". How long is the result?', 'Trên giấy: RLE của "AAAABBBCCD". Kết quả dài bao nhiêu?')} ${goi(t, t('Four runs, two symbols each.', 'Có bốn đoạn, mỗi đoạn hai ký hiệu.'))}`,
    `${t('Write a version that never grows by more than one symbol: put "1" in front of a compressed text and "0" in front of an unchanged one.', 'Viết bản không bao giờ dài thêm quá một ký hiệu: thêm "1" vào trước đoạn đã nén, thêm "0" vào trước đoạn giữ nguyên.')} ${goi(t, t('Compress first, compare the two lengths, then decide.', 'Nén trước, so hai độ dài, rồi mới quyết định.'))} ${giai(t, jv(en, 'nen/bt'))}`,
    `${t('On paper: build the Huffman tree for the counts a = 5, b = 2, c = 1, d = 1. How many bits for the whole text?', 'Trên giấy: dựng cây Huffman cho các số đếm a = 5, b = 2, c = 1, d = 1. Cả đoạn tốn bao nhiêu bit?')} ${goi(t, t('Join c and d first. The total number of bits equals the sum of all joined values.', 'Gộp c và d trước. Tổng số bit bằng tổng của mọi giá trị sau khi gộp.'))} ${giai(t, p(t('Joins: 1+1 = 2, 2+2 = 4, 5+4 = 9. Total 2 + 4 + 9 = 15 bits. Lengths: a 1, b 2, c 3, d 3 → 5 + 4 + 3 + 3 = 15.', 'Các lần gộp: 1+1 = 2, 2+2 = 4, 5+4 = 9. Tổng 2 + 4 + 9 = 15 bit. Độ dài mã: a 1, b 2, c 3, d 3 → 5 + 4 + 3 + 3 = 15.')))}`,
    `${t('Use <code>GZIPOutputStream</code> on a text file of your own and on a photo. Compare the sizes before and after.', 'Dùng <code>GZIPOutputStream</code> cho một tệp văn bản và một tấm ảnh của bạn. So kích thước trước và sau.')} ${goi(t, t('<code>Files.readAllBytes(path)</code> gives you the <code>byte[]</code> for the method <code>gzip</code> above.', '<code>Files.readAllBytes(path)</code> cho bạn <code>byte[]</code> để đưa vào hàm <code>gzip</code> ở trên.'))}`)}
${p(t(`Details: ${bai('csd201-huffman', '8.3 Huffman')}, ${bai('csd201-lzw-rle', '8.4 LZW and RLE, with decoding')}.`, `Đi sâu hơn: ${bai('csd201-huffman', '8.3 Huffman')}, ${bai('csd201-lzw-rle', '8.4 LZW và RLE, có giải mã')}.`))}
${ghiChu(t)}`,
}));

export default { doThi, sapCoBan, sapHieuQua, bam, nen };
