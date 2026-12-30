import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "java-core-chuyen-sau",
 "ten": [
  "Java Core",
  "Java Core"
 ],
 "ngon": "java",
 "may": [
  "Java 21, standard library only",
  "Java 21, chỉ thư viện chuẩn"
 ],
 "duoi": ".java",
 "lenh": "java Q1.java",
 "loai": "PT",
 "thuTu": 2,
 "ma": "PT2",
 "tu": 5,
 "den": 9,
 "tenEn": "Java Core · I/O, streams and concurrency",
 "tenVi": "Java Core · I/O, stream và đa luồng",
 "moTaEn": "Chapter 5 – Chapter 9. 24 multiple-choice questions and two coding tasks. Java 21, standard library only",
 "moTaVi": "Chương 5 – Chương 9. 24 câu trắc nghiệm và hai bài lập trình. Java 21, chỉ thư viện chuẩn",
 "cau": [
  {
   "ch": 5,
   "nguon": "jvc-5-1-exception-chuyen-sau",
   "en": "A repository catches <code>IOException e</code> and throws its own <code>OrderStorageException</code>. Support can see that an order failed, but not which line of the I/O code broke. Which <code>throw</code> keeps that information in the log?",
   "vi": "Lớp repository bắt <code>IOException e</code> rồi ném <code>OrderStorageException</code> của riêng nó. Bộ phận hỗ trợ thấy đơn hàng lỗi nhưng không biết dòng nào trong phần I/O hỏng. Câu <code>throw</code> nào giữ được thông tin đó trong log?",
   "pa": [
    [
     "<code>throw new OrderStorageException(\"order \" + id, e);</code>",
     "<code>throw new OrderStorageException(\"order \" + id, e);</code>"
    ],
    [
     "<code>throw new OrderStorageException(\"order \" + id + \": \" + e.getMessage());</code>",
     "<code>throw new OrderStorageException(\"order \" + id + \": \" + e.getMessage());</code>"
    ],
    [
     "<code>throw new OrderStorageException(\"order \" + id, new IOException(e.getMessage()));</code>",
     "<code>throw new OrderStorageException(\"order \" + id, new IOException(e.getMessage()));</code>"
    ],
    [
     "<code>throw new OrderStorageException(\"order \" + id + \": \" + e.getClass().getName());</code>",
     "<code>throw new OrderStorageException(\"order \" + id + \": \" + e.getClass().getName());</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Passing <code>e</code> as the cause links the two exceptions, and the logger prints a <code>Caused by:</code> section with the original stack trace, down to the failing line.<br>• <code>e.getMessage()</code> copies one sentence, often as short as \"Connection reset\". The stack trace stays behind in an object nobody references any more.<br>• Wrapping the message in a fresh <code>IOException</code> does print <code>Caused by:</code>, which makes it look right. But a stack trace is recorded where the exception is created, so it points at this catch block.<br>• The class name tells you the kind of failure, not the place.<br>When you write a custom exception, give it a constructor that takes a <code>Throwable cause</code>; without one, colleagues end up copying only <code>e.getMessage()</code>.",
   "gtVi": "Truyền <code>e</code> làm nguyên nhân sẽ nối hai ngoại lệ lại, và bộ ghi log in thêm phần <code>Caused by:</code> với stack trace gốc, tới tận dòng hỏng.<br>• <code>e.getMessage()</code> chỉ chép một câu, nhiều khi ngắn như \"Connection reset\". Stack trace nằm lại trong một đối tượng không ai còn giữ.<br>• Bọc câu đó vào <code>IOException</code> mới thì vẫn in ra <code>Caused by:</code> nên trông như đúng. Nhưng stack trace được ghi tại nơi tạo ngoại lệ, nên nó chỉ vào chính khối catch này.<br>• Tên lớp cho biết loại lỗi, không cho biết chỗ lỗi.<br>Khi viết ngoại lệ riêng, hãy cho nó một hàm tạo nhận <code>Throwable cause</code>; thiếu nó thì đồng nghiệp sẽ đành chỉ chép <code>e.getMessage()</code>."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-2-io-serialization",
   "en": "Customer names are read correctly on a laptop with JDK 21 but look garbled on a Windows server with JDK 17. The file is UTF-8 and the code uses <code>new FileReader(file)</code>. Which reader decodes it correctly on both machines?",
   "vi": "Tên khách hàng đọc đúng trên máy cài JDK 21 nhưng thành chữ lạ trên máy chủ Windows chạy JDK 17. Tệp là UTF-8 và mã dùng <code>new FileReader(file)</code>. Cách đọc nào giải mã đúng trên cả hai máy?",
   "pa": [
    [
     "<code>new FileReader(file, StandardCharsets.UTF_8)</code>",
     "<code>new FileReader(file, StandardCharsets.UTF_8)</code>"
    ],
    [
     "<code>new BufferedReader(new FileReader(file), 65536)</code>",
     "<code>new BufferedReader(new FileReader(file), 65536)</code>"
    ],
    [
     "<code>new InputStreamReader(new FileInputStream(file))</code>",
     "<code>new InputStreamReader(new FileInputStream(file))</code>"
    ],
    [
     "<code>new StringReader(new String(Files.readAllBytes(file.toPath())))</code>",
     "<code>new StringReader(new String(Files.readAllBytes(file.toPath())))</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without a charset, Java decodes with the platform default. Since JDK 18 that default is UTF-8 everywhere; on JDK 17 it follows the operating system, often windows-1252. Naming UTF-8 removes the dependence on either.<br>• A bigger buffer changes how often the disk is read. The bytes are still turned into characters with the wrong table.<br>• <code>InputStreamReader</code> with one argument uses the same default, so it only spells the same bug differently.<br>• <code>new String(bytes)</code> also decodes with the default. It looks safer because you handle the bytes yourself.<br>Repairing the text afterwards is not reliable either: bytes that have no meaning in the wrong charset have already been replaced.",
   "gtVi": "Không nêu charset thì Java giải mã theo mặc định của nền tảng. Từ JDK 18 mặc định là UTF-8 ở mọi nơi; ở JDK 17 nó theo hệ điều hành, thường là windows-1252. Ghi rõ UTF-8 là hết phụ thuộc.<br>• Bộ đệm lớn hơn chỉ đổi số lần đọc đĩa. Byte vẫn bị đổi thành ký tự theo bảng mã sai.<br>• <code>InputStreamReader</code> một tham số dùng đúng mặc định ấy, tức là cùng một lỗi viết kiểu khác.<br>• <code>new String(bytes)</code> cũng giải mã theo mặc định. Nó trông an toàn hơn vì bạn tự cầm byte.<br>Sửa chữ sau khi đọc cũng không chắc ăn: byte nào vô nghĩa trong bảng mã sai thì đã bị thay mất rồi."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-3-nio-selector",
   "en": "A non-blocking channel accepts only part of a message. The buffer has capacity 16 and holds a 10-byte message. What must happen before the second <code>write</code>?<pre><code>buffer.flip();               // position 0, limit 10\nchannel.write(buffer);       // returns 3\n// ?\nchannel.write(buffer);</code></pre>",
   "vi": "Một kênh không chặn chỉ nhận một phần thông điệp. Bộ đệm có sức chứa 16 và đang giữ thông điệp 10 byte. Trước lần <code>write</code> thứ hai cần làm gì?<pre><code>buffer.flip();               // position 0, limit 10\nchannel.write(buffer);       // returns 3\n// ?\nchannel.write(buffer);</code></pre>",
   "pa": [
    [
     "Nothing: the buffer already points at byte 3",
     "Không cần gì: bộ đệm đã trỏ tới byte số 3"
    ],
    [
     "<code>buffer.flip()</code>, to switch it back to reading",
     "<code>buffer.flip()</code> để chuyển nó về lại chế độ đọc"
    ],
    [
     "<code>buffer.rewind()</code>, to return to the message start",
     "<code>buffer.rewind()</code> để quay về đầu thông điệp"
    ],
    [
     "<code>buffer.clear()</code>, to make the full capacity usable",
     "<code>buffer.clear()</code> để dùng được trọn sức chứa"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A channel write moves <code>position</code> forward by the number of bytes it took. After the first call position is 3 and limit is still 10, so the next call sends bytes 3 to 9.<br>• A second <code>flip()</code> sets limit to 3 and position to 0. The receiver gets the first three bytes twice and never gets the rest. This happens when <code>flip</code> is learned as \"call it before every write\" instead of \"call it when you stop filling\".<br>• <code>rewind()</code> resends the whole message, so the receiver sees three duplicate bytes at the front.<br>• <code>clear()</code> puts the limit at 16 and sends six bytes of leftovers after the message.<br>With a selector, keep the buffer, register <code>OP_WRITE</code>, and continue when the channel is writable.",
   "gtVi": "Mỗi lần ghi, kênh dời <code>position</code> tới đúng số byte đã nhận. Sau lần đầu, position là 3 và limit vẫn là 10, nên lần sau gửi tiếp byte 3 tới 9.<br>• <code>flip()</code> lần nữa đặt limit thành 3 và position về 0. Bên nhận có ba byte đầu hai lần và không bao giờ có phần còn lại. Lỗi này tới từ việc nhớ \"trước khi ghi thì flip\" thay vì \"nạp xong thì flip\".<br>• <code>rewind()</code> gửi lại cả thông điệp, bên nhận thấy ba byte lặp ở đầu.<br>• <code>clear()</code> đưa limit lên 16, gửi thêm sáu byte thừa phía sau thông điệp.<br>Khi dùng selector, giữ nguyên bộ đệm, đăng ký <code>OP_WRITE</code>, kênh ghi được thì đi tiếp."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-2-io-serialization",
   "en": "A job rewrites <code>prices.json</code> every hour while other processes read it. Readers must see either the old file or the new one, never half of it, even if the job is killed midway. The directory is on a local disk that supports atomic moves. What should the job do?",
   "vi": "Mỗi giờ một tác vụ ghi lại <code>prices.json</code> trong khi tiến trình khác đang đọc. Bên đọc chỉ được thấy tệp cũ hoặc tệp mới, không bao giờ thấy nửa tệp, kể cả khi tác vụ bị giết giữa chừng. Thư mục nằm trên ổ cục bộ hỗ trợ di chuyển nguyên tử. Tác vụ nên làm gì?",
   "pa": [
    [
     "Write a temp file in the same directory, then move it with <code>ATOMIC_MOVE</code>",
     "Ghi tệp tạm trong cùng thư mục rồi di chuyển bằng <code>ATOMIC_MOVE</code>"
    ],
    [
     "Write a temp file in <code>/tmp</code>, then copy it with <code>REPLACE_EXISTING</code>",
     "Ghi tệp tạm trong <code>/tmp</code> rồi chép đè bằng <code>REPLACE_EXISTING</code>"
    ],
    [
     "Hold a <code>FileLock</code> on <code>prices.json</code> while rewriting it in place",
     "Giữ <code>FileLock</code> trên <code>prices.json</code> trong lúc ghi lại tại chỗ"
    ],
    [
     "Delete <code>prices.json</code>, then write the new content to that name",
     "Xoá <code>prices.json</code> rồi ghi nội dung mới vào đúng tên đó"
    ]
   ],
   "so_dung": 1,
   "gtEn": "All the slow work happens under a name nobody reads. The final move only switches a directory entry, so a reader opening the file gets one complete version, and a crash leaves the old file untouched.<br>• A copy rewrites the destination byte by byte, and readers can catch it halfway. <code>/tmp</code> may also be another filesystem, where an atomic move is impossible.<br>• A <code>FileLock</code> is only advisory on most systems, so a reader that never asks for the lock is not stopped. A killed job leaves a truncated file.<br>• Between the delete and the end of the write there is first no file, then a partial one.<br>For data that must survive a power cut, call <code>FileChannel.force(true)</code> on the temp file before moving it.",
   "gtVi": "Mọi phần chậm diễn ra dưới một cái tên không ai đọc. Bước di chuyển cuối chỉ đổi một mục trong thư mục, nên ai mở tệp cũng nhận một bản trọn vẹn, còn chết giữa chừng thì tệp cũ vẫn nguyên.<br>• Chép là ghi lại đích từng byte, bên đọc có thể bắt gặp lúc dở dang. <code>/tmp</code> còn có thể thuộc hệ thống tệp khác, nơi không di chuyển nguyên tử được.<br>• <code>FileLock</code> trên đa số hệ điều hành chỉ mang tính thoả thuận, tiến trình đọc không hỏi khoá thì không bị chặn. Tác vụ bị giết sẽ để lại tệp cụt.<br>• Từ lúc xoá tới lúc ghi xong, ban đầu không có tệp, sau đó là tệp thiếu.<br>Dữ liệu phải sống qua mất điện thì gọi <code>FileChannel.force(true)</code> trên tệp tạm trước khi di chuyển."
  },
  {
   "ch": 5,
   "nguon": "jvc-5-1-exception-chuyen-sau",
   "en": "Every caller already handles <code>IOException</code>. In a review you want to simplify this method without changing what callers receive. What do you suggest?<pre><code>String readConfig(Path path) throws IOException {\n    try {\n        return Files.readString(path);\n    } catch (IOException e) {\n        throw e;\n    }\n}</code></pre>",
   "vi": "Mọi nơi gọi đều đã xử lý <code>IOException</code>. Khi review, bạn muốn hàm này gọn hơn mà nơi gọi vẫn nhận đúng như cũ. Bạn đề nghị gì?<pre><code>String readConfig(Path path) throws IOException {\n    try {\n        return Files.readString(path);\n    } catch (IOException e) {\n        throw e;\n    }\n}</code></pre>",
   "pa": [
    [
     "Remove the <code>try</code>/<code>catch</code> and keep <code>throws IOException</code>",
     "Bỏ <code>try</code>/<code>catch</code> và giữ <code>throws IOException</code>"
    ],
    [
     "Remove both the <code>try</code>/<code>catch</code> and the <code>throws</code> clause",
     "Bỏ cả <code>try</code>/<code>catch</code> lẫn mệnh đề <code>throws</code>"
    ],
    [
     "Keep the <code>catch</code>, but throw <code>new IOException(e.getMessage())</code>",
     "Giữ <code>catch</code> nhưng ném <code>new IOException(e.getMessage())</code>"
    ],
    [
     "Keep the <code>catch</code>, but return an empty string on failure",
     "Giữ <code>catch</code> nhưng trả về chuỗi rỗng khi lỗi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>catch</code> that only rethrows adds nothing: the same object would travel to the caller anyway, with the same stack trace. The <code>throws</code> clause is what lets it through.<br>• <code>IOException</code> is checked, so dropping <code>throws</code> as well does not compile.<br>• A new <code>IOException</code> loses the original stack trace and its subtype. A caller that catches <code>NoSuchFileException</code> would stop working.<br>• An empty string turns \"the file is missing\" into \"the file is empty\", and the failure shows up much later, somewhere else.<br>A <code>catch</code> earns its place when it does something: retries, adds context, translates the exception, or releases a resource that try-with-resources cannot handle.",
   "gtVi": "Một <code>catch</code> chỉ ném lại thì không thêm được gì: đằng nào đối tượng đó cũng đi tới nơi gọi, với nguyên stack trace. Chính mệnh đề <code>throws</code> cho nó đi qua.<br>• <code>IOException</code> là ngoại lệ kiểm tra lúc biên dịch, nên bỏ luôn <code>throws</code> thì không biên dịch được.<br>• <code>IOException</code> mới làm mất stack trace gốc và mất cả kiểu con. Nơi gọi đang bắt <code>NoSuchFileException</code> sẽ hỏng.<br>• Chuỗi rỗng biến \"thiếu tệp\" thành \"tệp rỗng\", và lỗi hiện ra rất muộn ở một chỗ khác.<br>Một <code>catch</code> đáng có mặt khi nó làm việc gì đó: thử lại, thêm ngữ cảnh, đổi sang ngoại lệ phù hợp, hoặc giải phóng thứ mà try-with-resources không lo được."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-1-lambda-ben-trong",
   "en": "This code compiles. Which line, added at the marked place, makes compilation fail?<pre><code>int limit = 10;\nIntPredicate small = n -&gt; n &lt; limit;\n// added line\nSystem.out.println(small.test(5));</code></pre>",
   "vi": "Đoạn mã này biên dịch được. Thêm dòng nào vào chỗ đánh dấu thì biên dịch lỗi?<pre><code>int limit = 10;\nIntPredicate small = n -&gt; n &lt; limit;\n// added line\nSystem.out.println(small.test(5));</code></pre>",
   "pa": [
    [
     "<code>limit = 20;</code>",
     "<code>limit = 20;</code>"
    ],
    [
     "<code>final int max = limit;</code>",
     "<code>final int max = limit;</code>"
    ],
    [
     "<code>small = n -&gt; n &lt; 5;</code>",
     "<code>small = n -&gt; n &lt; 5;</code>"
    ],
    [
     "<code>if (limit &gt; 5) System.out.println(limit);</code>",
     "<code>if (limit &gt; 5) System.out.println(limit);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A lambda copies the value of a local variable when it is created. To keep the copy and the original from drifting apart, Java requires a captured local to be effectively final: assigned once and never again. A later assignment anywhere in the method breaks that, and the error is reported inside the lambda, not at the new line.<br>• Declaring another variable from <code>limit</code> only reads it.<br>• Reassigning <code>small</code> is fine. That variable holds the lambda, and no lambda captures it.<br>• Reading <code>limit</code> in an <code>if</code> never affects capture.<br>Need a value that changes? Use a field or an <code>AtomicInteger</code>, and think about threads first. The array trick <code>int[] limit = {10}</code> compiles because the reference never changes.",
   "gtVi": "Lambda chép giá trị của biến cục bộ vào lúc nó được tạo. Để bản chép và bản gốc không lệch nhau, Java đòi biến cục bộ bị bắt phải thực chất là final: gán một lần rồi thôi. Gán lại ở bất kỳ đâu trong hàm đều phá điều đó, và lỗi được báo bên trong lambda chứ không phải ở dòng mới.<br>• Khai báo biến khác từ <code>limit</code> chỉ là đọc nó.<br>• Gán lại <code>small</code> không sao. Biến này giữ lambda, không lambda nào bắt nó.<br>• Đọc <code>limit</code> trong <code>if</code> không ảnh hưởng tới việc bắt biến.<br>Cần một giá trị thay đổi? Dùng trường của đối tượng hoặc <code>AtomicInteger</code>, và nghĩ tới đa luồng trước. Mẹo mảng <code>int[] limit = {10}</code> biên dịch được vì tham chiếu không đổi."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "A widget should show the two smallest scores, smallest first. The author wrote this. What does it print?<pre><code>var scores = List.of(4, 1, 3, 2);\nSystem.out.println(scores.stream().limit(2).sorted().toList());</code></pre>",
   "vi": "Một ô hiển thị cần hai điểm nhỏ nhất, nhỏ trước. Tác giả viết như sau. Nó in ra gì?<pre><code>var scores = List.of(4, 1, 3, 2);\nSystem.out.println(scores.stream().limit(2).sorted().toList());</code></pre>",
   "pa": [
    [
     "<code>[1, 4]</code>",
     "<code>[1, 4]</code>"
    ],
    [
     "<code>[1, 2]</code>",
     "<code>[1, 2]</code>"
    ],
    [
     "<code>[4, 1]</code>",
     "<code>[4, 1]</code>"
    ],
    [
     "<code>[2, 3]</code>",
     "<code>[2, 3]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Each stage works on what the previous stage lets through. <code>limit(2)</code> passes only the first two elements, 4 and 1, and <code>sorted()</code> then orders those two.<br>• <code>[1, 2]</code> is the intended result. It needs <code>sorted().limit(2)</code>.<br>• <code>[4, 1]</code> stops after <code>limit</code> and forgets the sort.<br>• <code>[2, 3]</code> would come from sorting everything and then taking the middle.<br>Order matters for correctness here, and for cost elsewhere: put <code>filter</code> before <code>sorted</code> when both give the same result, so fewer elements have to be sorted.",
   "gtVi": "Mỗi tầng làm việc trên những gì tầng trước cho qua. <code>limit(2)</code> chỉ cho hai phần tử đầu là 4 và 1 đi tiếp, rồi <code>sorted()</code> sắp hai phần tử đó.<br>• <code>[1, 2]</code> là kết quả mong muốn. Muốn có nó phải viết <code>sorted().limit(2)</code>.<br>• <code>[4, 1]</code> là dừng ở <code>limit</code> và quên bước sắp.<br>• <code>[2, 3]</code> là sắp tất cả rồi lấy khúc giữa.<br>Ở đây thứ tự quyết định đúng sai, ở chỗ khác nó quyết định chi phí: nếu kết quả như nhau thì đặt <code>filter</code> trước <code>sorted</code> để phải sắp ít phần tử hơn."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "The last line throws <code>IllegalStateException: stream has already been operated upon or closed</code>. Which change lets you run both queries on the late orders?<pre><code>Stream&lt;Order&gt; late = orders.stream().filter(Order::isLate);\nOptional&lt;Order&gt; first = late.findFirst();\nlong count = late.count();</code></pre>",
   "vi": "Dòng cuối ném <code>IllegalStateException: stream has already been operated upon or closed</code>. Thay đổi nào cho phép chạy cả hai truy vấn trên các đơn trễ?<pre><code>Stream&lt;Order&gt; late = orders.stream().filter(Order::isLate);\nOptional&lt;Order&gt; first = late.findFirst();\nlong count = late.count();</code></pre>",
   "pa": [
    [
     "Keep a <code>Supplier&lt;Stream&lt;Order&gt;&gt;</code> and call <code>get()</code> before each query",
     "Giữ một <code>Supplier&lt;Stream&lt;Order&gt;&gt;</code> và gọi <code>get()</code> trước mỗi truy vấn"
    ],
    [
     "Call <code>late.sequential()</code> between the two queries to reset the stream",
     "Gọi <code>late.sequential()</code> giữa hai truy vấn để đưa stream về lại từ đầu"
    ],
    [
     "Declare <code>late</code> as <code>final</code> so that both queries see the same stream",
     "Khai báo <code>late</code> là <code>final</code> để hai truy vấn cùng thấy một stream"
    ],
    [
     "Collect with <code>late.toList()</code> between the two queries and stream again",
     "Gom bằng <code>late.toList()</code> giữa hai truy vấn rồi mở stream mới từ đó"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A stream is a single pass over the data, more like an iterator than a collection. Once a terminal operation such as <code>findFirst</code> runs, that object is spent. The reusable thing is the recipe, so the supplier builds a new pipeline each time.<br>• <code>sequential()</code> only sets how the pipeline will run. On a used stream it throws the same exception.<br>• <code>final</code> protects the variable from reassignment. The object it refers to is still used up.<br>• <code>late.toList()</code> is one more terminal operation on a stream that <code>findFirst</code> has already consumed. Collecting is a good idea <b>before</b> the first query, and then you query the list.",
   "gtVi": "Stream là một lượt đi qua dữ liệu, giống iterator hơn là collection. Khi một thao tác kết thúc như <code>findFirst</code> chạy xong thì đối tượng đó hết dùng được. Thứ dùng lại được là công thức, nên supplier dựng một đường ống mới mỗi lần gọi.<br>• <code>sequential()</code> chỉ định cách đường ống sẽ chạy. Trên stream đã dùng nó ném đúng ngoại lệ ấy.<br>• <code>final</code> chặn việc gán lại biến. Đối tượng bên trong vẫn đã dùng hết.<br>• <code>late.toList()</code> lại là một thao tác kết thúc nữa trên stream mà <code>findFirst</code> đã tiêu thụ. Gom vào danh sách là ý hay nếu làm <b>trước</b> truy vấn đầu, rồi truy vấn trên danh sách."
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "An account starts at 1000 and all payments must be subtracted. After <code>stream()</code> was changed to <code>parallelStream()</code>, the balance differs between machines. Which rewrite is correct in parallel?<pre><code>int balance = payments.parallelStream().reduce(1000, (a, b) -&gt; a - b);</code></pre>",
   "vi": "Tài khoản có 1000 và phải trừ mọi khoản thanh toán. Sau khi đổi <code>stream()</code> thành <code>parallelStream()</code>, số dư khác nhau giữa các máy. Cách viết nào đúng khi chạy song song?<pre><code>int balance = payments.parallelStream().reduce(1000, (a, b) -&gt; a - b);</code></pre>",
   "pa": [
    [
     "<code>1000 - payments.parallelStream().reduce(0, Integer::sum)</code>",
     "<code>1000 - payments.parallelStream().reduce(0, Integer::sum)</code>"
    ],
    [
     "<code>payments.parallelStream().sorted().reduce(1000, (a, b) -&gt; a - b)</code>",
     "<code>payments.parallelStream().sorted().reduce(1000, (a, b) -&gt; a - b)</code>"
    ],
    [
     "<code>payments.parallelStream().unordered().reduce(1000, (a, b) -&gt; a - b)</code>",
     "<code>payments.parallelStream().unordered().reduce(1000, (a, b) -&gt; a - b)</code>"
    ],
    [
     "<code>payments.parallelStream().reduce(1000, (a, b) -&gt; a - b, (a, b) -&gt; a - b)</code>",
     "<code>payments.parallelStream().reduce(1000, (a, b) -&gt; a - b, (a, b) -&gt; a - b)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A parallel <code>reduce</code> splits the list, reduces each part, then combines the partial results. That only works if the grouping does not matter (associativity) and if the starting value changes nothing (identity). Addition with 0 meets both. Subtraction does not: (10 − 4) − 3 = 3, but 10 − (4 − 3) = 9. And 1000 would be used once per part.<br>• Sorting changes the order of the payments, not the way they are grouped.<br>• <code>unordered()</code> gives the stream even more freedom and removes no error.<br>• A separate combiner is the right tool when the result type differs, but here it still subtracts and still starts every part at 1000.<br>A quick check for any <code>reduce</code>: does it give the same result with brackets on the left and on the right?",
   "gtVi": "<code>reduce</code> song song chia danh sách, rút gọn từng phần rồi ghép các kết quả riêng. Chỉ đúng khi cách nhóm không quan trọng (tính kết hợp) và giá trị khởi đầu không làm đổi gì (phần tử đơn vị). Phép cộng với 0 đạt cả hai. Phép trừ thì không: (10 − 4) − 3 = 3 nhưng 10 − (4 − 3) = 9. Thêm nữa, số 1000 bị dùng ở mỗi phần một lần.<br>• Sắp xếp đổi thứ tự khoản thanh toán chứ không đổi cách nhóm.<br>• <code>unordered()</code> cho stream tự do hơn nữa, chẳng sửa được lỗi nào.<br>• Hàm ghép riêng là công cụ đúng khi kiểu kết quả khác, nhưng ở đây nó vẫn trừ và mỗi phần vẫn bắt đầu từ 1000.<br>Cách thử nhanh cho mọi <code>reduce</code>: đặt ngoặc bên trái và bên phải có ra cùng kết quả không?"
  },
  {
   "ch": 6,
   "nguon": "jvc-6-2-stream-ben-trong",
   "en": "<code>orders</code> is an <code>ArrayList</code> in arrival order. You need the <b>earliest</b> order that matches <code>p</code>, and the search should stop as soon as it is known. It runs in parallel. Choose TWO pipelines that always return it.",
   "vi": "<code>orders</code> là một <code>ArrayList</code> theo thứ tự nhận đơn. Bạn cần đơn <b>sớm nhất</b> thoả <code>p</code>, và việc tìm nên dừng ngay khi biết kết quả. Mã chạy song song. Chọn HAI đường ống luôn trả về đúng đơn đó.",
   "pa": [
    [
     "<code>orders.parallelStream().filter(p).findFirst()</code>",
     "<code>orders.parallelStream().filter(p).findFirst()</code>"
    ],
    [
     "<code>orders.parallelStream().filter(p).limit(1).findAny()</code>",
     "<code>orders.parallelStream().filter(p).limit(1).findAny()</code>"
    ],
    [
     "<code>orders.parallelStream().filter(p).findAny()</code>",
     "<code>orders.parallelStream().filter(p).findAny()</code>"
    ],
    [
     "<code>orders.parallelStream().limit(1).filter(p).findFirst()</code>",
     "<code>orders.parallelStream().limit(1).filter(p).findFirst()</code>"
    ]
   ],
   "so_dung": 2,
   "gtEn": "A stream from a list has an encounter order, and <code>findFirst</code> respects it even in parallel. <code>limit(1)</code> respects it too: it keeps the first match in list order, so <code>findAny</code> has a single candidate left.<br>• <code>filter(p).findAny()</code> may return whichever match some thread finds first. Run sequentially it nearly always gives the first one, and that is why the bug survives testing.<br>• <code>limit(1).filter(p)</code> looks at the very first order only. If that one does not match, the result is empty although later orders do.<br>When any match will do, for example \"is there a free room?\", <code>findAny</code> is the better choice in parallel because threads do not have to wait for each other.",
   "gtVi": "Stream từ danh sách có thứ tự gặp, và <code>findFirst</code> tôn trọng thứ tự đó kể cả khi song song. <code>limit(1)</code> cũng vậy: nó giữ kết quả khớp đầu tiên theo thứ tự danh sách, nên <code>findAny</code> chỉ còn một ứng viên.<br>• <code>filter(p).findAny()</code> có thể trả về kết quả nào mà một luồng tìm thấy trước. Chạy tuần tự thì gần như luôn ra phần tử đầu, nên lỗi mới lọt qua test.<br>• <code>limit(1).filter(p)</code> chỉ xét đúng đơn đầu tiên. Đơn đó không khớp thì kết quả rỗng dù phía sau có.<br>Khi kết quả nào cũng được, ví dụ \"còn phòng trống nào không?\", <code>findAny</code> hợp hơn khi chạy song song vì các luồng không phải chờ nhau."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-1-tung-phien-ban",
   "en": "CI builds with JDK 21 and passes <code>-source 17 -target 17</code>. The jar starts on the Java 17 server, then fails with <code>NoSuchMethodError</code> on <code>List.getFirst()</code>. Which flags make <code>javac</code> check that call against the Java 17 library?",
   "vi": "CI build bằng JDK 21 với <code>-source 17 -target 17</code>. Jar khởi động được trên máy chủ Java 17 rồi hỏng với <code>NoSuchMethodError</code> ở <code>List.getFirst()</code>. Cờ nào khiến <code>javac</code> đối chiếu lời gọi đó với thư viện Java 17?",
   "pa": [
    [
     "<code>--release 17</code>",
     "<code>--release 17</code>"
    ],
    [
     "<code>-target 17 -Xlint:all</code>",
     "<code>-target 17 -Xlint:all</code>"
    ],
    [
     "<code>-source 17 -Werror</code>",
     "<code>-source 17 -Werror</code>"
    ],
    [
     "<code>-source 17 -target 17 -g</code>",
     "<code>-source 17 -target 17 -g</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>--release 17</code> does three things together: Java 17 syntax, Java 17 class files, and a check of every JDK call against the API list of Java 17. <code>List.getFirst()</code> arrived in 21, so <code>javac</code> rejects it.<br>• <code>-Xlint:all</code> can warn that the system modules path is not set, which hints at this very problem, but the call itself is not checked.<br>• <code>-Werror</code> turns warnings into errors. With <code>-source 17</code> that same warning stops every build, including programs that never call a newer method. So it goes red for the wrong reason.<br>• <code>-g</code> only adds debug information.<br>In Maven set <code>&lt;maven.compiler.release&gt;17&lt;/maven.compiler.release&gt;</code> rather than the <code>source</code> and <code>target</code> properties.",
   "gtVi": "<code>--release 17</code> làm ba việc cùng lúc: cú pháp Java 17, tệp class Java 17, và đối chiếu mọi lời gọi JDK với danh sách API của Java 17. <code>List.getFirst()</code> có từ bản 21 nên <code>javac</code> từ chối.<br>• <code>-Xlint:all</code> có thể cảnh báo chưa đặt system modules path, chính là lời nhắc về lỗi này, nhưng bản thân lời gọi không được kiểm.<br>• <code>-Werror</code> biến cảnh báo thành lỗi. Đi cùng <code>-source 17</code>, chính cảnh báo ấy chặn mọi lần build, kể cả chương trình không hề gọi hàm mới. Đỏ, nhưng đỏ vì lý do khác.<br>• <code>-g</code> chỉ thêm thông tin gỡ lỗi.<br>Trong Maven, đặt <code>&lt;maven.compiler.release&gt;17&lt;/maven.compiler.release&gt;</code> thay cho cặp thuộc tính <code>source</code> và <code>target</code>."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-2-jpms-module",
   "en": "Compiling module <code>shop.app</code> prints: <code>package pay.api is not visible (package pay.api is declared in module pay, but module shop.app does not read it)</code>. Module <code>pay</code> already contains <code>exports pay.api;</code>. Which line goes into the <code>module-info.java</code> of <code>shop.app</code>?",
   "vi": "Biên dịch module <code>shop.app</code> báo: <code>package pay.api is not visible (package pay.api is declared in module pay, but module shop.app does not read it)</code>. Module <code>pay</code> đã có <code>exports pay.api;</code>. Cần thêm dòng nào vào <code>module-info.java</code> của <code>shop.app</code>?",
   "pa": [
    [
     "<code>requires pay;</code>",
     "<code>requires pay;</code>"
    ],
    [
     "<code>requires pay.api;</code>",
     "<code>requires pay.api;</code>"
    ],
    [
     "<code>exports pay.api;</code>",
     "<code>exports pay.api;</code>"
    ],
    [
     "<code>opens pay.api;</code>",
     "<code>opens pay.api;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Access needs both sides to agree. The library must <b>export</b> the package, which it does, and the client must <b>read</b> the module, which <code>requires</code> declares. The message \"does not read it\" points at the second half.<br>• <code>requires</code> takes a module name. <code>pay.api</code> is a package, so <code>javac</code> answers \"module not found\". This mix-up is common because both are written with dots.<br>• <code>exports</code> offers one of your own packages to others, and <code>pay.api</code> is not a package of <code>shop.app</code>.<br>• <code>opens</code> allows deep reflection at run time into a package of this module; it never helps compilation.<br>Had the message said \"does not export it\", the fix would belong in <code>pay</code>.",
   "gtVi": "Muốn truy cập thì hai bên cùng phải đồng ý. Thư viện phải <b>export</b> package, việc này đã có; bên dùng phải <b>đọc</b> module, khai báo bằng <code>requires</code>. Câu \"does not read it\" chỉ đúng vào nửa sau.<br>• <code>requires</code> nhận tên module. <code>pay.api</code> là package nên <code>javac</code> trả lời \"module not found\". Hay nhầm vì cả hai đều viết có dấu chấm.<br>• <code>exports</code> đưa package của chính mình ra ngoài, mà <code>pay.api</code> không thuộc <code>shop.app</code>.<br>• <code>opens</code> cho phép reflection sâu lúc chạy vào package của module này, không giúp gì cho biên dịch.<br>Nếu thông báo là \"does not export it\" thì chỗ cần sửa nằm ở <code>pay</code>."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-3-nang-cap-java",
   "en": "After moving from Java 11 to 21, a mapping library fails with <code>InaccessibleObjectException</code> because it reads private JDK fields. The team added <code>--add-opens java.base/java.util=ALL-UNNAMED</code> and production runs again. What is the lasting fix?",
   "vi": "Sau khi lên từ Java 11 tới 21, một thư viện ánh xạ lỗi <code>InaccessibleObjectException</code> vì nó đọc trường private của JDK. Nhóm thêm <code>--add-opens java.base/java.util=ALL-UNNAMED</code> và production chạy lại được. Cách sửa lâu dài là gì?",
   "pa": [
    [
     "Move to a library version that relies on supported APIs only",
     "Chuyển sang phiên bản thư viện chỉ dựa vào API được hỗ trợ"
    ],
    [
     "Keep the flag in every start script and write down the reason",
     "Giữ cờ trong mọi script khởi động và ghi lại lý do"
    ],
    [
     "Recompile your own service with <code>--release 21</code> against that library",
     "Biên dịch lại dịch vụ bằng <code>--release 21</code> với thư viện đó"
    ],
    [
     "Replace the flag with <code>--illegal-access=permit</code> for all modules",
     "Thay cờ bằng <code>--illegal-access=permit</code> cho mọi module"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The library depends on names of private fields that the JDK may rename or remove in any release. Only removing that dependency ends the risk, and maintained libraries have done so since the JDK closed its internals in 16 and 17.<br>• The flag is a sound emergency measure, and writing down the reason is good practice. Still, every new environment has to repeat it, and the next upgrade can break the library anyway.<br>• Recompiling your service leaves the library's bytecode as it was, and that is where the reflection happens.<br>• <code>--illegal-access</code> stopped having any effect in JDK 17; it only prints a warning.<br>In an upgrade plan, list each <code>--add-opens</code> as a debt with an owner and an end date.",
   "gtVi": "Thư viện phụ thuộc vào tên các trường private mà JDK có thể đổi hoặc bỏ ở bất kỳ bản nào. Chỉ khi gỡ sự phụ thuộc đó thì mới hết rủi ro, và các thư viện còn được bảo trì đã làm việc này từ khi JDK đóng phần bên trong ở bản 16 và 17.<br>• Cờ kia là biện pháp khẩn cấp hợp lý, ghi lý do cũng là thói quen tốt. Nhưng môi trường mới nào cũng phải lặp lại nó, và lần nâng cấp sau thư viện vẫn có thể hỏng.<br>• Biên dịch lại dịch vụ thì bytecode của thư viện vẫn y nguyên, mà reflection nằm ở đó.<br>• <code>--illegal-access</code> hết tác dụng từ JDK 17, chỉ còn in một cảnh báo.<br>Trong kế hoạch nâng cấp, ghi mỗi <code>--add-opens</code> như một món nợ có người phụ trách và ngày trả."
  },
  {
   "ch": 7,
   "nguon": "jvc-7-2-jpms-module",
   "en": "Module <code>pay</code> has the packages <code>pay.api</code> and <code>pay.internal</code>. Client modules must compile against <code>pay.api</code>, and <code>import pay.internal.Ledger</code> must be a compile error for them. Which declaration does this?",
   "vi": "Module <code>pay</code> có hai package <code>pay.api</code> và <code>pay.internal</code>. Module bên ngoài phải biên dịch được với <code>pay.api</code>, còn <code>import pay.internal.Ledger</code> phải thành lỗi biên dịch với họ. Khai báo nào làm được?",
   "pa": [
    [
     "<code>exports pay.api;</code>",
     "<code>exports pay.api;</code>"
    ],
    [
     "<code>opens pay.api;</code>",
     "<code>opens pay.api;</code>"
    ],
    [
     "<code>exports pay.api; exports pay.internal;</code>",
     "<code>exports pay.api; exports pay.internal;</code>"
    ],
    [
     "<code>exports pay.api; opens pay.internal to pay.api;</code>",
     "<code>exports pay.api; opens pay.internal to pay.api;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Packages in a named module are closed unless exported. Exporting only <code>pay.api</code> opens that door, and even <code>public</code> classes in <code>pay.internal</code> stay invisible to other modules.<br>• <code>opens</code> permits reflection at run time. Clients could not compile against <code>pay.api</code> at all.<br>• Exporting both hands out the internals. People add the second line to make a compile error go away, and after that every internal class is a public promise.<br>• <code>opens ... to</code> expects a module name, and <code>pay.api</code> is a package. Besides, nothing in this story needs reflection into the internals.<br>Signatures count too: if a method in <code>pay.api</code> returns <code>pay.internal.Ledger</code>, clients can call it but cannot name the type. <code>javac -Xlint:exports</code> warns about this.",
   "gtVi": "Package trong một module có tên thì đóng, trừ khi được export. Chỉ export <code>pay.api</code> là mở đúng cánh cửa đó, còn lớp <code>public</code> trong <code>pay.internal</code> vẫn vô hình với module khác.<br>• <code>opens</code> cho phép reflection lúc chạy. Bên ngoài sẽ không biên dịch được với <code>pay.api</code>.<br>• Export cả hai là đưa luôn phần ruột ra ngoài. Người ta thêm dòng thứ hai để hết lỗi biên dịch, và từ đó mọi lớp nội bộ thành lời hứa công khai.<br>• <code>opens ... to</code> cần tên module, mà <code>pay.api</code> là package. Vả lại trong chuyện này không ai cần reflection vào phần ruột.<br>Chữ ký hàm cũng phải để ý: nếu một hàm ở <code>pay.api</code> trả về <code>pay.internal.Ledger</code>, bên ngoài gọi được nhưng không viết được tên kiểu. <code>javac -Xlint:exports</code> sẽ cảnh báo."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-1-thread-vong-doi",
   "en": "A reviewer worries that <code>main</code> might print an old value, because <code>sums</code> is an ordinary array. What is needed to make the printed value correct?<pre><code>int[] sums = new int[1];\nThread worker = new Thread(() -&gt; sums[0] = compute());\nworker.start();\nworker.join();\nSystem.out.println(sums[0]);</code></pre>",
   "vi": "Người review lo <code>main</code> in ra giá trị cũ, vì <code>sums</code> chỉ là mảng thường. Cần thêm gì để giá trị in ra đúng?<pre><code>int[] sums = new int[1];\nThread worker = new Thread(() -&gt; sums[0] = compute());\nworker.start();\nworker.join();\nSystem.out.println(sums[0]);</code></pre>",
   "pa": [
    [
     "Nothing: <code>join()</code> returning makes the worker's writes visible",
     "Không cần gì: <code>join()</code> trả về thì các lần ghi của worker đã thấy được"
    ],
    [
     "A <code>volatile</code> array field, so that each element is published",
     "Một trường mảng <code>volatile</code>, để từng phần tử được công bố"
    ],
    [
     "A <code>synchronized</code> block around the read of <code>sums[0]</code> in <code>main</code>",
     "Một khối <code>synchronized</code> quanh chỗ đọc <code>sums[0]</code> trong <code>main</code>"
    ],
    [
     "A short <code>Thread.sleep</code> after <code>join()</code>, so that caches are flushed",
     "Một lần <code>Thread.sleep</code> ngắn sau <code>join()</code>, để cache được đẩy ra"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The Java memory model has a rule for exactly this: everything a thread did *happens-before* another thread returns from <code>join()</code> on it. The write to <code>sums[0]</code> is therefore complete and visible.<br>• <code>volatile</code> on an array covers the reference, not the elements, so it would not even deliver what the option claims.<br>• Locking on one side only creates no ordering. Both threads must use the same lock.<br>• <code>sleep</code> has no visibility effect in the memory model. It often seems to help because time passes, and that is how bad habits start.<br>The matching rule at the start is just as useful: whatever <code>main</code> wrote before <code>start()</code> is visible to the worker. <code>Future.get()</code> gives the same guarantee as <code>join()</code>.",
   "gtVi": "Mô hình bộ nhớ Java có quy tắc cho đúng chuyện này: mọi việc một luồng đã làm đều *xảy ra trước* lúc luồng khác trở về từ <code>join()</code> trên nó. Vậy lần ghi vào <code>sums[0]</code> đã xong và thấy được.<br>• <code>volatile</code> trên mảng chỉ áp cho tham chiếu, không áp cho phần tử, nên nó còn không làm được điều phương án đó nói.<br>• Khoá chỉ ở một phía thì không tạo ra thứ tự nào. Hai luồng phải cùng dùng một khoá.<br>• <code>sleep</code> không có tác dụng gì về tầm nhìn trong mô hình bộ nhớ. Nó thường có vẻ giúp được vì thời gian trôi qua, và thói quen xấu bắt đầu từ đó.<br>Chiều ngược lại cũng hữu ích: thứ <code>main</code> ghi trước <code>start()</code> thì worker thấy được. <code>Future.get()</code> cho cùng bảo đảm như <code>join()</code>."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-2-jmm-happens-before",
   "en": "<code>config</code> is a plain field and <code>ready</code> is <code>volatile</code>. A reader that sees <code>ready == true</code> then reads <code>config</code>. This works today. Which refactoring breaks it?<pre><code>void publish() {\n    config = load();\n    config.applyDefaults();\n    ready = true;\n}</code></pre>",
   "vi": "<code>config</code> là trường thường, <code>ready</code> là <code>volatile</code>. Bên đọc thấy <code>ready == true</code> rồi mới đọc <code>config</code>. Hiện tại chạy đúng. Lần sửa mã nào làm nó hỏng?<pre><code>void publish() {\n    config = load();\n    config.applyDefaults();\n    ready = true;\n}</code></pre>",
   "pa": [
    [
     "Move <code>config.applyDefaults()</code> below <code>ready = true</code>",
     "Dời <code>config.applyDefaults()</code> xuống dưới <code>ready = true</code>"
    ],
    [
     "Declare <code>config</code> as <code>volatile</code> in addition to <code>ready</code>",
     "Khai báo thêm <code>config</code> là <code>volatile</code> cùng với <code>ready</code>"
    ],
    [
     "Let ten reader threads poll <code>ready</code> instead of just one",
     "Cho mười luồng đọc cùng kiểm <code>ready</code> thay vì một luồng"
    ],
    [
     "Copy <code>config</code> into a local variable before setting <code>ready</code>",
     "Chép <code>config</code> vào biến cục bộ trước khi gán <code>ready</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>volatile</code> write publishes everything the writer did <b>before</b> it. Defaults applied after <code>ready = true</code> are outside that guarantee, so a reader can see the flag and still find a half-prepared object.<br>• A second <code>volatile</code> is unnecessary but harmless.<br>• The guarantee holds for every reader that sees <code>true</code>. Their number does not matter.<br>• A local copy changes nothing, as long as the field is filled and prepared before the flag is set.<br>The bug is nasty because the window is tiny: tests pass and production fails once a week. Safer design: build an immutable configuration completely, then assign it to a single <code>volatile</code> field, so there is no separate flag to get out of order.",
   "gtVi": "Lần ghi <code>volatile</code> công bố mọi việc bên ghi đã làm <b>trước</b> nó. Giá trị mặc định áp sau <code>ready = true</code> nằm ngoài bảo đảm này, nên bên đọc có thể thấy cờ mà vẫn gặp đối tượng mới chuẩn bị một nửa.<br>• Thêm một <code>volatile</code> là thừa nhưng vô hại.<br>• Bảo đảm này đúng cho mọi luồng thấy <code>true</code>, bao nhiêu luồng không quan trọng.<br>• Chép ra biến cục bộ không đổi gì, miễn là trường đã được gán và chuẩn bị xong trước khi bật cờ.<br>Lỗi này khó chịu vì khoảng hở rất nhỏ: test xanh còn production tuần hỏng một lần. Thiết kế an toàn hơn: dựng xong hẳn một cấu hình bất biến rồi gán vào một trường <code>volatile</code> duy nhất, khỏi có cờ riêng để mà đặt sai thứ tự."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-3-synchronized-ben-trong",
   "en": "Two threads each use their own <code>Gate</code> object and call <code>enter()</code> 100,000 times. <code>total</code> ends below 200,000 although the method is <code>synchronized</code>. Why?<pre><code>class Gate {\n    static int total;\n    synchronized void enter() { total++; }\n}</code></pre>",
   "vi": "Hai luồng dùng hai đối tượng <code>Gate</code> riêng và gọi <code>enter()</code> 100.000 lần mỗi luồng. <code>total</code> kết thúc dưới 200.000 dù hàm có <code>synchronized</code>. Vì sao?<pre><code>class Gate {\n    static int total;\n    synchronized void enter() { total++; }\n}</code></pre>",
   "pa": [
    [
     "Each object locks its own monitor, so the threads never wait for each other",
     "Mỗi đối tượng khoá monitor của riêng nó, nên hai luồng không hề chờ nhau"
    ],
    [
     "<code>total++</code> is three steps, and <code>synchronized</code> protects only the last step",
     "<code>total++</code> gồm ba bước, và <code>synchronized</code> chỉ bảo vệ được bước cuối"
    ],
    [
     "Each thread keeps its own copy of a static field until the thread ends",
     "Mỗi luồng giữ bản sao riêng của trường static cho tới khi luồng kết thúc"
    ],
    [
     "The monitor is released between reading and writing <code>total</code> in <code>total++</code>",
     "Monitor bị nhả ra giữa lúc đọc và lúc ghi <code>total</code> trong <code>total++</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "On an instance method, <code>synchronized</code> locks <code>this</code>. Two <code>Gate</code> objects mean two independent locks around one shared counter, so both threads can be inside <code>enter()</code> at the same time and overwrite each other's increment.<br>• <code>total++</code> really is read, add, write. A lock covers all three; the trouble is that the threads do not share a lock.<br>• There is one static field per class. Visibility problems exist, but no thread owns a private copy for its whole life.<br>• The monitor is held until the method returns.<br>Make the method <code>static synchronized</code>, which locks <code>Gate.class</code>, or use an <code>AtomicInteger</code>. Rule for reviews: name the shared data, then ask whether every access uses the <b>same</b> lock object.",
   "gtVi": "Với hàm thể hiện, <code>synchronized</code> khoá <code>this</code>. Hai đối tượng <code>Gate</code> là hai khoá độc lập quanh một bộ đếm chung, nên hai luồng có thể cùng ở trong <code>enter()</code> và ghi đè lượt tăng của nhau.<br>• <code>total++</code> đúng là đọc, cộng, ghi. Khoá che được cả ba bước; vấn đề là hai luồng không chung khoá.<br>• Mỗi lớp chỉ có một trường static. Chuyện tầm nhìn thì có, nhưng không luồng nào giữ bản riêng suốt đời nó.<br>• Monitor được giữ tới khi hàm trả về.<br>Đổi hàm thành <code>static synchronized</code> để khoá <code>Gate.class</code>, hoặc dùng <code>AtomicInteger</code>. Quy tắc khi review: gọi tên dữ liệu dùng chung, rồi hỏi mọi chỗ chạm vào nó có dùng <b>cùng một</b> đối tượng khoá không."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-4-lock-aqs",
   "en": "A Stop button interrupts the worker thread. While it waits for <code>lock</code>, the worker must react to the interrupt at once; otherwise it should wait as long as necessary. Which line acquires the lock this way?",
   "vi": "Nút Dừng ngắt luồng worker. Khi đang chờ <code>lock</code>, worker phải phản ứng ngay với tín hiệu ngắt; không thì cứ chờ bao lâu cũng được. Dòng nào lấy khoá theo cách này?",
   "pa": [
    [
     "<code>lock.lockInterruptibly();</code>",
     "<code>lock.lockInterruptibly();</code>"
    ],
    [
     "<code>lock.lock();</code>",
     "<code>lock.lock();</code>"
    ],
    [
     "<code>if (!lock.tryLock()) return;</code>",
     "<code>if (!lock.tryLock()) return;</code>"
    ],
    [
     "<code>if (!lock.tryLock(5, TimeUnit.SECONDS)) return;</code>",
     "<code>if (!lock.tryLock(5, TimeUnit.SECONDS)) return;</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>lockInterruptibly()</code> waits without a time limit and throws <code>InterruptedException</code> when the thread is interrupted, so the worker can leave the queue and stop.<br>• <code>lock()</code> also waits without a limit, but it does not respond. The interrupt flag stays set and is only noticed after the lock has been acquired, which may be much later.<br>• <code>tryLock()</code> never waits. The worker would give up whenever the lock is busy for a moment.<br>• The timed form does react to interrupts, and that makes it tempting. But it also gives up after five seconds, which the requirement rules out.<br>Call it <b>before</b> the <code>try</code> whose <code>finally</code> unlocks. If the wait is interrupted, you do not hold the lock, and <code>unlock()</code> would throw <code>IllegalMonitorStateException</code>.",
   "gtVi": "<code>lockInterruptibly()</code> chờ không giới hạn thời gian và ném <code>InterruptedException</code> khi luồng bị ngắt, nên worker rời được hàng chờ và dừng lại.<br>• <code>lock()</code> cũng chờ không giới hạn nhưng không phản ứng. Cờ ngắt vẫn được bật và chỉ được để ý sau khi đã lấy được khoá, có khi rất lâu sau.<br>• <code>tryLock()</code> không chờ. Khoá bận một thoáng là worker bỏ cuộc.<br>• Bản có thời hạn thì có phản ứng với tín hiệu ngắt nên dễ chọn nhầm. Nhưng nó cũng bỏ cuộc sau năm giây, trái yêu cầu.<br>Gọi nó <b>trước</b> khối <code>try</code> có <code>finally</code> nhả khoá. Nếu bị ngắt khi đang chờ thì bạn không giữ khoá, gọi <code>unlock()</code> sẽ ném <code>IllegalMonitorStateException</code>."
  },
  {
   "ch": 8,
   "nguon": "jvc-8-5-atomic-cas",
   "en": "Under load, 1,000 reservations leave the stock exactly right, but the audit table has 1,040 rows. Why?<pre><code>int left = stock.updateAndGet(n -&gt; {\n    audit.write(\"reserve one\");\n    return n - 1;\n});</code></pre>",
   "vi": "Khi tải cao, 1.000 lượt giữ hàng để lại tồn kho đúng tuyệt đối, nhưng bảng kiểm toán có 1.040 dòng. Vì sao?<pre><code>int left = stock.updateAndGet(n -&gt; {\n    audit.write(\"reserve one\");\n    return n - 1;\n});</code></pre>",
   "pa": [
    [
     "The lambda runs again whenever another thread wins the update, so it can log twice",
     "Lambda chạy lại mỗi khi luồng khác cập nhật trước, nên nó có thể ghi nhiều lần"
    ],
    [
     "The lambda runs without a lock, so two threads can write each other's audit rows",
     "Lambda chạy không có khoá, nên hai luồng có thể ghi nhầm dòng của nhau"
    ],
    [
     "The update runs once to compute the value and once more to return the new value",
     "Phép cập nhật chạy một lần để tính và một lần nữa để trả giá trị mới"
    ],
    [
     "The stock is retried after a timeout, and the first attempt is never rolled back",
     "Tồn kho được thử lại sau khi hết giờ, và lần đầu không được hoàn tác"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>updateAndGet</code> reads the value, runs your function, then tries a compare-and-set. If another thread changed the value meanwhile, the attempt is thrown away and the function runs again on the new value. The number stays right because only one attempt per call succeeds; the 40 extra rows come from the discarded attempts.<br>• Mixed-up rows would still add up to 1,000.<br>• If the function always ran twice there would be 2,000 rows, and under no load as well.<br>• There is no timeout in a CAS loop.<br>The Javadoc asks for a side-effect-free function for this reason. Compute first, then write one audit row using the returned value.",
   "gtVi": "<code>updateAndGet</code> đọc giá trị, chạy hàm của bạn, rồi thử so-và-đổi. Nếu trong lúc đó luồng khác đã đổi giá trị thì lần thử bị bỏ và hàm chạy lại trên giá trị mới. Con số vẫn đúng vì mỗi lời gọi chỉ có một lần thử thành công; 40 dòng thừa tới từ các lần thử bị bỏ.<br>• Ghi lẫn dòng của nhau thì tổng vẫn là 1.000.<br>• Nếu hàm luôn chạy hai lần thì phải có 2.000 dòng, kể cả khi vắng tải.<br>• Vòng CAS không có thời hạn nào.<br>Vì vậy Javadoc yêu cầu hàm không có tác dụng phụ. Cập nhật xong rồi hãy ghi đúng một dòng kiểm toán, dùng giá trị trả về."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-1-threadpoolexecutor",
   "en": "Monitoring shows 4 active threads and 5,000 waiting tasks, and it never gets better. The team expected the pool to grow to 32. Which change makes it add threads under load?<pre><code>new ThreadPoolExecutor(4, 32, 60, TimeUnit.SECONDS,\n    new LinkedBlockingQueue&lt;&gt;());</code></pre>",
   "vi": "Giám sát cho thấy 4 luồng hoạt động và 5.000 tác vụ chờ, mãi không khá hơn. Nhóm tưởng pool sẽ nở tới 32. Thay đổi nào khiến nó thêm luồng khi tải cao?<pre><code>new ThreadPoolExecutor(4, 32, 60, TimeUnit.SECONDS,\n    new LinkedBlockingQueue&lt;&gt;());</code></pre>",
   "pa": [
    [
     "Use a bounded queue, such as <code>new ArrayBlockingQueue&lt;&gt;(100)</code>",
     "Dùng hàng đợi có giới hạn, như <code>new ArrayBlockingQueue&lt;&gt;(100)</code>"
    ],
    [
     "Raise the maximum pool size from 32 to a value such as 128",
     "Nâng kích thước tối đa của pool từ 32 lên khoảng 128"
    ],
    [
     "Call <code>prestartAllCoreThreads()</code> right after creating the pool",
     "Gọi <code>prestartAllCoreThreads()</code> ngay sau khi tạo pool"
    ],
    [
     "Call <code>allowCoreThreadTimeOut(true)</code> right after creating the pool",
     "Gọi <code>allowCoreThreadTimeOut(true)</code> ngay sau khi tạo pool"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>execute</code> follows a fixed order: start a thread while there are fewer than core, otherwise put the task in the queue, and only if the queue <b>refuses</b> it start a thread up to the maximum. An unbounded queue never refuses, so 32 is dead code. With 100 places, the 101st waiting task starts thread 5.<br>• A higher maximum is a limit that is never reached.<br>• Prestarting creates the 4 core threads early. They are all busy already.<br>• Core timeout lets idle threads go, the opposite direction.<br>Then decide what happens when both queue and threads are full; the default policy throws <code>RejectedExecutionException</code>. That is usually healthier than 5,000 requests that will have timed out before anyone serves them.",
   "gtVi": "<code>execute</code> theo một thứ tự cố định: chưa đủ core thì mở luồng, đủ rồi thì cho tác vụ vào hàng đợi, và chỉ khi hàng đợi <b>từ chối</b> mới mở thêm luồng tới mức tối đa. Hàng đợi vô hạn không bao giờ từ chối, nên con số 32 vô dụng. Với 100 chỗ, tác vụ chờ thứ 101 sẽ mở luồng thứ 5.<br>• Nâng mức tối đa là nâng một giới hạn chưa từng chạm tới.<br>• Mở sẵn chỉ tạo sớm 4 luồng core. Bốn luồng này vốn đang bận hết.<br>• Cho luồng core hết hạn là thả bớt luồng rảnh, ngược hướng.<br>Sau đó phải quyết định làm gì khi cả hàng đợi lẫn luồng đều đầy; mặc định là ném <code>RejectedExecutionException</code>. Như vậy thường lành hơn 5.000 request đã quá hạn trước khi có ai phục vụ."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-3-completablefuture",
   "en": "<code>price</code> and <code>shipping</code> are both <code>CompletableFuture&lt;Integer&gt;</code> and run in parallel. Which expression is a future of their sum, without blocking any thread?",
   "vi": "<code>price</code> và <code>shipping</code> đều là <code>CompletableFuture&lt;Integer&gt;</code> và chạy song song. Biểu thức nào là một future chứa tổng của chúng mà không chặn luồng nào?",
   "pa": [
    [
     "<code>price.thenCombine(shipping, Integer::sum)</code>",
     "<code>price.thenCombine(shipping, Integer::sum)</code>"
    ],
    [
     "<code>price.thenCompose(p -&gt; shipping)</code>",
     "<code>price.thenCompose(p -&gt; shipping)</code>"
    ],
    [
     "<code>price.applyToEither(shipping, p -&gt; p)</code>",
     "<code>price.applyToEither(shipping, p -&gt; p)</code>"
    ],
    [
     "<code>price.thenApply(p -&gt; p + shipping.join())</code>",
     "<code>price.thenApply(p -&gt; p + shipping.join())</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>thenCombine</code> waits for two independent futures and passes both results to the function.<br>• <code>thenCompose</code> is for a second call that <b>needs</b> the first result, such as \"load the user, then load that user's orders\". Here it finishes with the shipping cost and drops the price.<br>• <code>applyToEither</code> takes whichever finishes first. Useful for asking two mirrors, wrong for a sum.<br>• <code>thenApply</code> with <code>join()</code> gives the right number, but the thread that runs the callback blocks until shipping is ready. In a small pool that can lead to starvation.<br>For three or more, use <code>allOf(...)</code>, then <code>join()</code> each one in the next stage. That is safe because by then all of them have completed.",
   "gtVi": "<code>thenCombine</code> chờ hai future độc lập rồi đưa cả hai kết quả vào hàm.<br>• <code>thenCompose</code> dành cho lời gọi thứ hai <b>cần</b> kết quả đầu, kiểu \"nạp người dùng rồi nạp đơn hàng của người đó\". Ở đây nó kết thúc bằng phí giao hàng và đánh rơi giá.<br>• <code>applyToEither</code> lấy cái nào xong trước. Hợp để hỏi hai máy chủ gương, sai khi cần tổng.<br>• <code>thenApply</code> với <code>join()</code> ra đúng số, nhưng luồng chạy callback bị chặn tới khi có phí giao hàng. Pool nhỏ thì có thể cạn luồng.<br>Từ ba future trở lên, dùng <code>allOf(...)</code> rồi <code>join()</code> từng cái ở tầng sau. Lúc đó an toàn vì mọi cái đã xong."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-4-dong-bo-hoa",
   "en": "Startup hangs forever when one of the three loaders throws. Choose TWO changes that each prevent the endless wait.<pre><code>CountDownLatch ready = new CountDownLatch(3);\nfor (Loader loader : loaders) {\n    pool.execute(() -&gt; { loader.load(); ready.countDown(); });\n}\nready.await();</code></pre>",
   "vi": "Lúc khởi động, hễ một trong ba bộ nạp ném lỗi là treo mãi. Chọn HAI thay đổi mà mỗi cái đều ngăn được việc chờ vô tận.<pre><code>CountDownLatch ready = new CountDownLatch(3);\nfor (Loader loader : loaders) {\n    pool.execute(() -&gt; { loader.load(); ready.countDown(); });\n}\nready.await();</code></pre>",
   "pa": [
    [
     "Put <code>load()</code> in a <code>try</code> and <code>countDown()</code> in its <code>finally</code>",
     "Đặt <code>load()</code> trong <code>try</code> và <code>countDown()</code> trong <code>finally</code>"
    ],
    [
     "Use <code>await(30, TimeUnit.SECONDS)</code> and abort when it returns <code>false</code>",
     "Dùng <code>await(30, TimeUnit.SECONDS)</code> và dừng khi nó trả <code>false</code>"
    ],
    [
     "Create the latch with 4, so that there is one count to spare",
     "Tạo latch với số 4 để có dư ra một lượt đếm"
    ],
    [
     "Call <code>ready.await()</code> in a loop until it returns without an exception",
     "Gọi <code>ready.await()</code> trong vòng lặp tới khi nó trả về không lỗi"
    ]
   ],
   "so_dung": 2,
   "gtEn": "When <code>load()</code> throws, <code>countDown()</code> is skipped, the count stays at 1 and <code>await()</code> has no reason to return. Either make sure the count always goes down, or put a limit on the wait.<br>• A count of 4 makes things worse: even when all three succeed, it stops at 1.<br>• <code>await()</code> does not throw because a worker failed. It simply never returns, so the loop never gets a second turn.<br>Do both in real code, and record the failure as well: with <code>finally</code> alone the service would start without its data and look healthy. If you need each loader's result or exception, <code>ExecutorService.invokeAll</code> with <code>Future.get()</code> is simpler than a latch.",
   "gtVi": "Khi <code>load()</code> ném lỗi, <code>countDown()</code> bị bỏ qua, số đếm dừng ở 1 và <code>await()</code> không có lý do gì để trả về. Hoặc bảo đảm số đếm luôn giảm, hoặc đặt hạn cho việc chờ.<br>• Số 4 làm tệ hơn: cả ba thành công thì nó vẫn dừng ở 1.<br>• <code>await()</code> không ném lỗi chỉ vì một worker hỏng. Nó đơn giản là không trả về, nên vòng lặp không có lượt thứ hai.<br>Mã thật nên làm cả hai, và ghi lại lỗi nữa: chỉ có <code>finally</code> thì dịch vụ sẽ khởi động thiếu dữ liệu mà trông vẫn khoẻ. Nếu cần kết quả hoặc ngoại lệ của từng bộ nạp, <code>ExecutorService.invokeAll</code> cùng <code>Future.get()</code> gọn hơn latch."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-5-threadlocal-scopedvalue",
   "en": "Tenant B sometimes sees data of tenant A. Each pool task calls <code>TENANT.set(id)</code> only when the request carries a tenant, then <code>handle(request)</code>, which may throw. Which task body stops the leak?",
   "vi": "Khách thuê B đôi khi thấy dữ liệu của khách thuê A. Mỗi tác vụ trong pool chỉ gọi <code>TENANT.set(id)</code> khi request có mã khách thuê, rồi gọi <code>handle(request)</code>, hàm này có thể ném lỗi. Thân tác vụ nào chặn được rò rỉ?",
   "pa": [
    [
     "<code>try { handle(request); } finally { TENANT.remove(); }</code>",
     "<code>try { handle(request); } finally { TENANT.remove(); }</code>"
    ],
    [
     "<code>handle(request); TENANT.remove();</code>",
     "<code>handle(request); TENANT.remove();</code>"
    ],
    [
     "<code>try { handle(request); } catch (Exception e) { TENANT.remove(); }</code>",
     "<code>try { handle(request); } catch (Exception e) { TENANT.remove(); }</code>"
    ],
    [
     "<code>if (TENANT.get() == null) TENANT.set(\"none\"); handle(request);</code>",
     "<code>if (TENANT.get() == null) TENANT.set(\"none\"); handle(request);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>ThreadLocal</code> belongs to the thread, and pool threads outlive the request. Whatever is left behind is what the next task on that thread reads. <code>finally</code> clears it on both the normal and the failing path.<br>• Without <code>finally</code>, one exception skips the cleanup. This version passes every test in which nothing goes wrong.<br>• Cleaning only in <code>catch</code> covers the failures and leaks after every success, which is the usual case.<br>• The <code>null</code> check asks whether a value exists. After a leak one does exist, tenant A, so the check happily keeps it.<br>Removing it from the thread that submits the task would not help either, since that is a different thread. In JDK 21 <code>ScopedValue</code> is a preview that ties the value to a block of code, so there is nothing to forget.",
   "gtVi": "<code>ThreadLocal</code> thuộc về luồng, mà luồng trong pool sống lâu hơn request. Thứ gì bỏ lại thì tác vụ sau trên luồng đó đọc phải. <code>finally</code> dọn cả đường thành công lẫn đường lỗi.<br>• Không có <code>finally</code> thì một ngoại lệ là bỏ qua bước dọn. Bản này qua hết mọi test không có sự cố.<br>• Chỉ dọn trong <code>catch</code> thì lo được lúc lỗi và rò rỉ sau mỗi lần thành công, tức là trường hợp thường gặp.<br>• Phép so <code>null</code> hỏi có giá trị hay chưa. Sau khi rò rỉ thì có rồi, chính là khách A, nên nó vui vẻ giữ lại.<br>Gọi remove ở luồng nộp tác vụ cũng vô ích vì đó là luồng khác. JDK 21 có <code>ScopedValue</code> ở dạng xem trước, gắn giá trị với một khối mã nên không có gì để quên."
  },
  {
   "ch": 9,
   "nguon": "jvc-9-2-forkjoin-scheduled",
   "en": "A cleanup job takes between 2 and 40 seconds. The database needs 10 seconds of rest after <b>each run ends</b>. Which call schedules this?",
   "vi": "Một tác vụ dọn dẹp chạy từ 2 tới 40 giây. CSDL cần nghỉ 10 giây sau khi <b>mỗi lượt kết thúc</b>. Lời gọi nào lập lịch đúng như vậy?",
   "pa": [
    [
     "<code>scheduler.scheduleWithFixedDelay(job, 0, 10, SECONDS)</code>",
     "<code>scheduler.scheduleWithFixedDelay(job, 0, 10, SECONDS)</code>"
    ],
    [
     "<code>scheduler.scheduleAtFixedRate(job, 0, 10, SECONDS)</code>",
     "<code>scheduler.scheduleAtFixedRate(job, 0, 10, SECONDS)</code>"
    ],
    [
     "<code>scheduler.scheduleAtFixedRate(job, 10, 50, SECONDS)</code>",
     "<code>scheduler.scheduleAtFixedRate(job, 10, 50, SECONDS)</code>"
    ],
    [
     "<code>scheduler.schedule(job, 10, SECONDS)</code>",
     "<code>scheduler.schedule(job, 10, SECONDS)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "With fixed <b>delay</b>, the 10 seconds start counting when a run finishes, however long it took.<br>• Fixed <b>rate</b> counts from start to start. After a 40-second run it is already behind schedule and starts the next one immediately: no rest at all.<br>• A period of 50 looks like 40 + 10. It gives the rest only because of a guess: when a run takes 2 seconds the database idles for 48, and when one takes 55 the rest disappears.<br>• <code>schedule</code> runs the job once.<br>Fixed rate is right for work tied to the clock, such as sampling a metric each minute. In both periodic forms an uncaught exception cancels all later runs without a word, so catch and log inside the job.",
   "gtVi": "Với <b>delay</b> cố định, 10 giây bắt đầu đếm khi một lượt chạy xong, bất kể nó mất bao lâu.<br>• <b>Rate</b> cố định đếm từ lúc bắt đầu tới lúc bắt đầu. Sau lượt 40 giây nó đã trễ lịch nên chạy lượt sau ngay: không nghỉ chút nào.<br>• Chu kỳ 50 trông như 40 + 10. Nó chỉ có quãng nghỉ nhờ đoán: lượt 2 giây thì CSDL rảnh 48 giây, còn lượt 55 giây thì mất luôn quãng nghỉ.<br>• <code>schedule</code> chỉ chạy tác vụ một lần.<br>Rate hợp với việc bám đồng hồ, như lấy mẫu số đo mỗi phút. Ở cả hai kiểu định kỳ, ngoại lệ không bắt sẽ huỷ mọi lượt sau mà không báo gì, nên hãy bắt và ghi log ngay trong tác vụ."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "ch": 5,
   "nguon": "jvc-5-3-nio-selector",
   "points": 4,
   "en": "<p>A sensor sends frames over TCP. One read may bring several frames, and the last one may still be incomplete. Your method takes out the complete frames and leaves the rest for the next read.</p><p>Implement <code>static List&lt;Integer&gt; scan(java.nio.ByteBuffer data)</code>:</p><ul><li>A frame is one length byte followed by exactly that many payload bytes.</li><li>Every byte is <b>unsigned</b>: <code>(byte) -1</code> means 255, both as a length and as payload.</li><li>Start at the current <code>position</code> and stop at the <code>limit</code>. The buffer does not always start at 0.</li><li>For each complete frame add the sum of its payload bytes to the result. An empty frame (length 0) gives 0.</li><li>If the last frame is incomplete, leave <code>position</code> at <b>its length byte</b>. If everything was read, <code>position</code> equals <code>limit</code>. Never change <code>limit</code>.</li></ul><p><b>Example.</b> The bytes <code>2 10 20 0 3 7</code> from position 0 give <code>[30, 0]</code> and position 4. The first frame has length 2 (10 + 20), the second has length 0. The third announces 3 bytes but only one has arrived, so position returns to index 4, where its length byte is.</p><p><b>Grading, one point each:</b> unsigned lengths; unsigned sums; incomplete frames left unread; <code>position</code> and <code>limit</code> as required. Check a buffer that ends right after a length byte.</p>",
   "vi": "<p>Cảm biến gửi các frame qua TCP. Một lần đọc có thể mang về vài frame, và frame cuối có thể chưa đủ. Hàm của bạn lấy ra các frame trọn vẹn và để phần còn lại cho lần đọc sau.</p><p>Viết <code>static List&lt;Integer&gt; scan(java.nio.ByteBuffer data)</code>:</p><ul><li>Một frame gồm một byte độ dài rồi tới đúng từng đó byte dữ liệu.</li><li>Mọi byte đều <b>không dấu</b>: <code>(byte) -1</code> nghĩa là 255, cả khi làm độ dài lẫn khi làm dữ liệu.</li><li>Bắt đầu từ <code>position</code> hiện tại và dừng ở <code>limit</code>. Buffer không phải lúc nào cũng bắt đầu từ 0.</li><li>Với mỗi frame trọn vẹn, thêm tổng các byte dữ liệu vào kết quả. Frame rỗng (độ dài 0) cho 0.</li><li>Nếu frame cuối chưa đủ, để <code>position</code> ở <b>byte độ dài của nó</b>. Đọc hết thì <code>position</code> bằng <code>limit</code>. Không bao giờ đổi <code>limit</code>.</li></ul><p><b>Ví dụ.</b> Các byte <code>2 10 20 0 3 7</code> tính từ vị trí 0 cho <code>[30, 0]</code> và position 4. Frame đầu dài 2 (10 + 20), frame thứ hai dài 0. Frame thứ ba báo 3 byte mà mới tới một, nên position quay về chỉ số 4, chỗ byte độ dài của nó.</p><p><b>Cách chấm, mỗi ý một điểm:</b> độ dài không dấu; tổng không dấu; frame dở để nguyên chưa đọc; <code>position</code> và <code>limit</code> đúng yêu cầu. Hãy thử buffer kết thúc ngay sau một byte độ dài.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    // Frame length is one byte.",
   "viet": "// scan",
   "chay": "    public static void main(String[] args) throws Exception {\n        for (byte[] bytes : List.of(new byte[]{9,2,-1,1,0,3,2}, new byte[]{9,1,5,0},\n                                  new byte[]{9,-1,3}, new byte[]{9})) {\n            var data = java.nio.ByteBuffer.wrap(bytes).position(1);\n            System.out.println(scan(data) + \" @\" + data.position() + \"/\" + data.limit());\n        }\n    }\n}",
   "giai": "    static List<Integer> scan(java.nio.ByteBuffer data) {\n        var sums = new ArrayList<Integer>();\n        while (data.hasRemaining()) {\n            int length = Byte.toUnsignedInt(data.get());\n            if (length > data.remaining()) {\n                data.position(data.position() - 1);\n                break;\n            }\n            int sum = 0;\n            for (int i = 0; i < length; i++) sum += Byte.toUnsignedInt(data.get());\n            sums.add(sum);\n        }\n        return sums;\n    }",
   "ket_qua": "[256, 0] @5/7\n[5, 0] @4/4\n[] @1/3\n[] @1/1",
   "rubric": [
    [
     "part1",
     "Decode unsigned lengths",
     "Đọc độ dài không dấu",
     1
    ],
    [
     "part2",
     "Sum unsigned bytes",
     "Cộng byte không dấu",
     1
    ],
    [
     "part3",
     "Keep partial frames unread",
     "Giữ frame dở chưa đọc",
     1
    ],
    [
     "part4",
     "Respect position and limit",
     "Tôn trọng position và limit",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "data.position(data.position() - 1);",
     "data.position(data.limit());"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "Byte.toUnsignedInt(data.get())",
     "(data.get() & 255)"
    ]
   ]
  },
  {
   "id": "PT2-B",
   "ch": 9,
   "nguon": "jvc-9-3-completablefuture",
   "points": 4,
   "en": "<p>A shop shows a price made of a base price and a delivery fee. Both come from remote services as futures. Without a fee the shop can still sell; without a base price it cannot.</p><p>Implement <code>static CompletableFuture&lt;Integer&gt; quote(CompletableFuture&lt;Integer&gt; base, CompletableFuture&lt;Integer&gt; fee)</code>:</p><ul><li>Return <b>immediately</b>, even if neither input is finished. Do not call <code>join()</code> or <code>get()</code>.</li><li>If both succeed, the result is <code>base + fee</code>.</li><li>If <code>fee</code> fails, use 0 as the fee.</li><li>If <code>base</code> fails, the result must fail as well, whatever happens to <code>fee</code>.</li><li>Do not complete, cancel or otherwise change the two inputs.</li></ul><p><b>Example.</b> <code>base</code> finishes with 20 and <code>fee</code> fails with a timeout: the result is 20. If <code>base</code> fails and <code>fee</code> finishes with 5, the result is failed; returning 5 would sell the goods for the price of the delivery.</p><p><b>Grading, one point each:</b> no blocking; correct sum; recovery limited to the fee; base failure and inputs preserved. Where you place the recovery decides the last two points.</p>",
   "vi": "<p>Cửa hàng hiện giá gồm giá gốc và phí giao. Cả hai lấy từ dịch vụ ở xa dưới dạng future. Thiếu phí giao vẫn bán được, thiếu giá gốc thì không.</p><p>Viết <code>static CompletableFuture&lt;Integer&gt; quote(CompletableFuture&lt;Integer&gt; base, CompletableFuture&lt;Integer&gt; fee)</code>:</p><ul><li>Trả về <b>ngay</b>, kể cả khi chưa đầu vào nào xong. Không gọi <code>join()</code> hay <code>get()</code>.</li><li>Cả hai thành công thì kết quả là <code>base + fee</code>.</li><li><code>fee</code> lỗi thì coi phí là 0.</li><li><code>base</code> lỗi thì kết quả cũng phải lỗi, dù <code>fee</code> ra sao.</li><li>Không hoàn tất, huỷ hay thay đổi hai đầu vào.</li></ul><p><b>Ví dụ.</b> <code>base</code> xong với 20 và <code>fee</code> lỗi vì quá giờ: kết quả là 20. Nếu <code>base</code> lỗi mà <code>fee</code> xong với 5 thì kết quả là lỗi; trả 5 tức là bán hàng với giá của tiền giao.</p><p><b>Cách chấm, mỗi ý một điểm:</b> không chặn luồng; tổng đúng; chỉ phục hồi phần phí; giữ lỗi của giá gốc và giữ nguyên đầu vào. Đặt phần phục hồi ở đâu quyết định hai điểm cuối.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    static CompletableFuture<Integer> failed() {\n        return CompletableFuture.failedFuture(new IllegalStateException());\n    }",
   "viet": "// quote",
   "chay": "    public static void main(String[] args) throws Exception {\n        var base = new CompletableFuture<Integer>();\n        var fee = new CompletableFuture<Integer>();\n        var result = quote(base, fee);\n        fee.complete(3);\n        System.out.println(result.isDone());\n        base.complete(8);\n        System.out.println(result.join());\n        System.out.println(quote(base, failed()).join());\n        System.out.println(quote(failed(), fee).isCompletedExceptionally());\n        System.out.println(quote(failed(), failed()).isCompletedExceptionally());\n    }\n}",
   "giai": "    static CompletableFuture<Integer> quote(CompletableFuture<Integer> base,\n                                            CompletableFuture<Integer> fee) {\n        return base.thenCombine(fee.exceptionally(error -> 0), Integer::sum);\n    }",
   "ket_qua": "false\n11\n8\ntrue\ntrue",
   "rubric": [
    [
     "part1",
     "Compose without blocking",
     "Kết hợp không chặn",
     1
    ],
    [
     "part2",
     "Add successful results",
     "Cộng kết quả thành công",
     1
    ],
    [
     "part3",
     "Recover fee only",
     "Chỉ phục hồi lỗi phí",
     1
    ],
    [
     "part4",
     "Preserve inputs and base errors",
     "Giữ đầu vào và lỗi base",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "fee.exceptionally(error -> 0)",
     "fee.exceptionally(error -> -1)"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "Integer::sum",
     "(a, b) -> a + b"
    ]
   ]
  }
 ]
});
