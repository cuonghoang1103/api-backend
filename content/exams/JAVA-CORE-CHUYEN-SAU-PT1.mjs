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
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 4,
 "tenEn": "Java Core · JVM, values and collections",
 "tenVi": "Java Core · JVM, giá trị và collection",
 "moTaEn": "Section 0 – Chapter 4. 24 multiple-choice questions and two coding tasks. Java 21, standard library only",
 "moTaVi": "Mục 0 – Chương 4. 24 câu trắc nghiệm và hai bài lập trình. Java 21, chỉ thư viện chuẩn",
 "cau": [
  {
   "ch": 0,
   "nguon": "jvc-0-1-doc-ma-nguon-jdk",
   "en": "A blog post about JDK 8 says that when <code>HashMap</code> doubles its table, each bucket is split into two lists without calling <code>hashCode()</code> again. Your service runs on Temurin 21.0.9 and you want to rely on this in a design review. Which source settles it for your runtime?",
   "vi": "Một bài blog viết về JDK 8 nói rằng khi <code>HashMap</code> nhân đôi bảng, mỗi bucket được tách thành hai danh sách mà không gọi lại <code>hashCode()</code>. Dịch vụ của bạn chạy Temurin 21.0.9 và bạn muốn dựa vào điều này trong buổi duyệt thiết kế. Nguồn nào trả lời dứt khoát cho bản đang chạy?",
   "pa": [
    [
     "<code>HashMap.java</code> inside <code>lib/src.zip</code> of that same JDK 21 build",
     "<code>HashMap.java</code> trong <code>lib/src.zip</code> của đúng bản JDK 21 đó"
    ],
    [
     "The Java SE 21 Javadoc page of the <code>java.util.HashMap</code> class",
     "Trang Javadoc Java SE 21 của lớp <code>java.util.HashMap</code>"
    ],
    [
     "<code>HashMap.java</code> on the <code>master</code> branch of the OpenJDK repository",
     "<code>HashMap.java</code> trên nhánh <code>master</code> của kho OpenJDK"
    ],
    [
     "<code>HashMap.java</code> from JDK 8, because the <code>Map</code> interface is stable",
     "<code>HashMap.java</code> của JDK 8, vì giao diện <code>Map</code> không thay đổi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "How a bucket is split is an implementation detail, so only the code that was compiled into your runtime can answer. Every full JDK ships that code in <code>lib/src.zip</code>; open <code>resize()</code> there and you can quote the exact lines.<br>• The Javadoc describes behaviour you may depend on (iteration cost, null keys), and says nothing about splitting lists. It is the right place for a different question.<br>• <code>master</code> is the JDK of the future. The method may already have been rewritten there.<br>• A stable interface does not freeze the class behind it: <code>HashMap</code> changed its insides in JDK 8 while <code>Map</code> kept every existing method.",
   "gtVi": "Cách tách một bucket là chi tiết cài đặt, nên chỉ đoạn mã đã được biên dịch vào đúng bản bạn chạy mới trả lời được. Bản JDK đầy đủ nào cũng kèm mã đó trong <code>lib/src.zip</code>; mở <code>resize()</code> ra là trích được từng dòng.<br>• Javadoc tả hành vi bạn được phép dựa vào (chi phí duyệt, khoá null) và không nói gì về việc tách danh sách. Nó là chỗ đúng cho một câu hỏi khác.<br>• <code>master</code> là JDK của tương lai, hàm này ở đó có thể đã bị viết lại.<br>• Giao diện đứng yên không giữ cho lớp bên dưới đứng yên: JDK 8 thay ruột <code>HashMap</code> trong khi mọi hàm sẵn có của <code>Map</code> vẫn vậy."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-8-bat-dau-tai-day",
   "en": "To shrink a container, the team builds a runtime image with <code>jlink</code> that has every module the service uses today but not <code>jdk.compiler</code>. The service works. Which feature request will fail on this image?",
   "vi": "Để container nhỏ lại, nhóm dùng <code>jlink</code> tạo một runtime có đủ các module dịch vụ đang dùng, trừ <code>jdk.compiler</code>. Dịch vụ chạy tốt. Yêu cầu mới nào dưới đây sẽ hỏng trên image này?",
   "pa": [
    [
     "Compile pricing rules uploaded as <code>.java</code> files, then run them",
     "Biên dịch quy tắc giá được tải lên dạng tệp <code>.java</code> rồi chạy"
    ],
    [
     "Load pricing rules uploaded as <code>.class</code> files, then run them",
     "Nạp quy tắc giá được tải lên dạng tệp <code>.class</code> rồi chạy"
    ],
    [
     "Find the pricing rule by class name and call it by reflection",
     "Tìm quy tắc giá theo tên lớp rồi gọi bằng reflection"
    ],
    [
     "Read pricing tables packed inside the jar as text resources",
     "Đọc bảng giá đóng sẵn trong jar dưới dạng tài nguyên văn bản"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Turning source into bytecode is the job of <code>javac</code>, and <code>javac</code> lives in the <code>jdk.compiler</code> module. Without it <code>ToolProvider.getSystemJavaCompiler()</code> returns <code>null</code>, so the feature dies on the first upload.<br>• Class files are already bytecode. A class loader in <code>java.base</code> reads and links them, no compiler involved.<br>• Reflection inspects classes that are already loaded. It feels like \"generating code\", but it only looks up and calls.<br>• <code>getResourceAsStream</code> just copies bytes out of the jar.<br>Interview tip: the JIT compiler is a different thing. It turns bytecode into machine code, is part of the JVM, and is present in this image.",
   "gtVi": "Biến mã nguồn thành bytecode là việc của <code>javac</code>, mà <code>javac</code> nằm trong module <code>jdk.compiler</code>. Thiếu nó, <code>ToolProvider.getSystemJavaCompiler()</code> trả về <code>null</code> và tính năng hỏng ngay lần tải lên đầu tiên.<br>• Tệp class đã là bytecode. Class loader trong <code>java.base</code> đọc rồi liên kết chúng, không cần trình biên dịch.<br>• Reflection chỉ soi các lớp đã nạp. Nghe như \"sinh mã\" nhưng thật ra nó chỉ tìm rồi gọi.<br>• <code>getResourceAsStream</code> chỉ chép byte từ jar ra.<br>Mẹo phỏng vấn: trình biên dịch JIT là chuyện khác. Nó đổi bytecode sang mã máy, nằm trong JVM và vẫn có mặt ở image này."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-9-bat-dau-khi-khong-co",
   "en": "On your laptop, a <code>HashSet</code> of five city codes prints in alphabetical order in every one of 1,000 runs. A teammate adds a test that asserts this order. What tells you whether the test is safe on any conforming JDK?",
   "vi": "Trên máy bạn, một <code>HashSet</code> gồm năm mã thành phố in ra theo thứ tự bảng chữ cái trong cả 1.000 lần chạy. Đồng nghiệp thêm một test khẳng định thứ tự này. Điều gì cho biết test có an toàn trên mọi JDK đúng chuẩn không?",
   "pa": [
    [
     "What the <code>HashSet</code> Javadoc promises about iteration order",
     "Điều Javadoc của <code>HashSet</code> cam kết về thứ tự duyệt"
    ],
    [
     "What another 1,000 runs with the same five codes print out",
     "Kết quả của 1.000 lần chạy nữa với đúng năm mã đó"
    ],
    [
     "What the private <code>hash()</code> method does in your JDK's source",
     "Việc hàm private <code>hash()</code> làm trong mã nguồn JDK của bạn"
    ],
    [
     "What a second laptop with the same JDK version prints out",
     "Kết quả in trên một máy khác cài cùng phiên bản JDK"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A test on many JDKs may only rely on what the specification promises, and this one says plainly that <code>HashSet</code> makes no guarantee about iteration order. So the test is unsafe, however often it has passed.<br>• More runs repeat one experiment. The same keys, table size and hash function give the same order each time, which is why the pattern looks so convincing.<br>• The private method explains why you saw alphabetical order. It is an explanation of one version, not a promise.<br>• A second machine with the same JDK runs the same code again.<br>Use <code>TreeSet</code> when you need sorted output, <code>LinkedHashSet</code> for insertion order.",
   "gtVi": "Test chạy trên nhiều JDK chỉ được dựa vào điều đặc tả cam kết, mà ở đây đặc tả nói thẳng <code>HashSet</code> không bảo đảm thứ tự duyệt. Vậy test không an toàn, dù đã xanh bao nhiêu lần.<br>• Chạy thêm chỉ là lặp lại một thí nghiệm. Cùng khoá, cùng cỡ bảng, cùng hàm băm thì ra cùng thứ tự, nên trông mới thuyết phục như vậy.<br>• Hàm private giải thích vì sao bạn thấy thứ tự chữ cái. Nó giải thích một phiên bản, không phải lời hứa.<br>• Máy thứ hai cùng JDK cũng chỉ chạy lại đúng đoạn mã đó.<br>Cần kết quả có thứ tự thì dùng <code>TreeSet</code>, cần theo lúc thêm thì dùng <code>LinkedHashSet</code>."
  },
  {
   "ch": 0,
   "nguon": "jvc-0-1-doc-ma-nguon-jdk",
   "en": "A Java 17 server logs <code>NoSuchMethodError: 'java.lang.Object java.util.List.removeLast()'</code>. The author insists the source in Git calls <code>remove(size() - 1)</code>. How do you find out which method the deployed class really calls?",
   "vi": "Máy chủ Java 17 ghi <code>NoSuchMethodError: 'java.lang.Object java.util.List.removeLast()'</code>. Người viết khẳng định mã trong Git gọi <code>remove(size() - 1)</code>. Làm sao biết lớp đang chạy trên máy chủ thật sự gọi hàm nào?",
   "pa": [
    [
     "Run <code>javap -c</code> on the class taken from the deployed jar",
     "Chạy <code>javap -c</code> trên lớp lấy ra từ jar đã triển khai"
    ],
    [
     "Run <code>javap -c</code> on the class your IDE just built from Git",
     "Chạy <code>javap -c</code> trên lớp IDE vừa build từ Git"
    ],
    [
     "Run <code>jar tf</code> on the deployed jar and look for the class",
     "Chạy <code>jar tf</code> trên jar đã triển khai rồi tìm tên lớp"
    ],
    [
     "Run <code>mvn dependency:tree</code> on the commit that was released",
     "Chạy <code>mvn dependency:tree</code> tại commit đã phát hành"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The JVM executes the bytecode in that jar and never sees Git. <code>javap -c</code> prints each <code>invokeinterface</code> with the owner, name and descriptor of the target, so you will read <code>List.removeLast</code> or <code>List.remove</code> directly.<br>• Your fresh build tells you what the current source compiles to. If the jar came from an older commit or a dirty working tree, the two differ, and that is exactly the suspicion here.<br>• <code>jar tf</code> proves the class file exists but not what is inside it.<br>• The dependency tree covers library versions, while the call here targets the JDK itself.<br>The usual cause: someone compiled with JDK 21 without <code>--release 17</code>, and <code>List.removeLast()</code> only exists since 21.",
   "gtVi": "JVM chạy bytecode nằm trong jar đó và không hề biết tới Git. <code>javap -c</code> in từng lệnh <code>invokeinterface</code> kèm lớp, tên và kiểu của hàm đích, nên bạn đọc thẳng được đó là <code>List.removeLast</code> hay <code>List.remove</code>.<br>• Bản vừa build cho biết mã hiện tại biên dịch ra gì. Nếu jar được đóng từ commit cũ hoặc từ cây làm việc đang sửa dở thì hai bên khác nhau, và đó chính là điều đang nghi.<br>• <code>jar tf</code> chỉ chứng minh tệp class có mặt, không cho biết bên trong có gì.<br>• Cây phụ thuộc nói về phiên bản thư viện, còn lời gọi này nhắm vào chính JDK.<br>Nguyên nhân hay gặp: ai đó biên dịch bằng JDK 21 mà quên <code>--release 17</code>, trong khi <code>List.removeLast()</code> chỉ có từ bản 21."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-1-bytecode-javap",
   "en": "You read the <code>javap -c</code> output of the method below. Which instruction loads <code>note</code> before the call to <code>log</code>?<pre><code>class Account {\n    void transfer(long amount, String note) {\n        log(note);\n    }\n    static void log(String s) {}\n}</code></pre>",
   "vi": "Bạn đọc kết quả <code>javap -c</code> của hàm dưới đây. Lệnh nào nạp <code>note</code> trước khi gọi <code>log</code>?<pre><code>class Account {\n    void transfer(long amount, String note) {\n        log(note);\n    }\n    static void log(String s) {}\n}</code></pre>",
   "pa": [
    [
     "<code>aload_3</code>",
     "<code>aload_3</code>"
    ],
    [
     "<code>aload_2</code>",
     "<code>aload_2</code>"
    ],
    [
     "<code>aload_1</code>",
     "<code>aload_1</code>"
    ],
    [
     "<code>aload 4</code>",
     "<code>aload 4</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Local variable slots of an instance method start with <code>this</code> in slot 0. A <code>long</code> takes two slots, so <code>amount</code> occupies 1 and 2, and <code>note</code> lands in 3.<br>• <code>aload_2</code> is what you get by counting parameters and giving <code>long</code> a single slot, the most common slip. That number is actually the second half of <code>amount</code>.<br>• <code>aload_1</code> forgets both <code>this</code> and the size of <code>long</code>.<br>• <code>aload 4</code> would be right with one more single-slot parameter in front, or if references took two slots. They always take one.<br>Try removing the <code>long</code> or making the method <code>static</code>, then predict the number before running <code>javap</code> again.",
   "gtVi": "Các ô biến cục bộ của hàm thể hiện bắt đầu bằng <code>this</code> ở ô 0. Kiểu <code>long</code> chiếm hai ô, nên <code>amount</code> nằm ở ô 1 và 2, còn <code>note</code> rơi vào ô 3.<br>• <code>aload_2</code> là kết quả khi đếm theo số tham số và cho <code>long</code> một ô, lỗi hay gặp nhất. Ô 2 thật ra là nửa sau của <code>amount</code>.<br>• <code>aload_1</code> quên cả <code>this</code> lẫn kích thước của <code>long</code>.<br>• <code>aload 4</code> đúng nếu phía trước có thêm một ô nữa, hoặc nếu bạn tưởng tham chiếu cũng chiếm hai ô. Tham chiếu luôn chỉ một ô.<br>Thử bỏ tham số <code>long</code> hoặc thêm <code>static</code>, đoán con số mới rồi hãy chạy lại <code>javap</code>."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-2-classloader",
   "en": "A host application loads each plugin jar with its own child-first class loader. Both the host and every plugin jar contain a copy of the interface <code>Exporter</code>. At startup, the cast <code>(Exporter) plugin</code> throws <code>ClassCastException</code>, although the plugin does implement <code>Exporter</code>. What fixes the cause?",
   "vi": "Ứng dụng chủ nạp mỗi jar plugin bằng một class loader riêng, ưu tiên lớp của chính plugin. Cả ứng dụng chủ lẫn từng jar plugin đều có một bản sao của giao diện <code>Exporter</code>. Lúc khởi động, phép ép <code>(Exporter) plugin</code> ném <code>ClassCastException</code> dù plugin có hiện thực <code>Exporter</code>. Sửa thế nào cho đúng gốc?",
   "pa": [
    [
     "Keep <code>Exporter</code> only in the host and let plugin loaders ask the parent for it",
     "Chỉ giữ <code>Exporter</code> ở ứng dụng chủ và để loader của plugin hỏi loader cha"
    ],
    [
     "Rebuild the host and plugins together so the <code>Exporter</code> copies are identical",
     "Build lại ứng dụng chủ cùng plugin để các bản <code>Exporter</code> giống hệt nhau"
    ],
    [
     "Cast to <code>Object</code> first, then to <code>Exporter</code>, so the JVM compares by name only",
     "Ép sang <code>Object</code> trước rồi mới sang <code>Exporter</code> để JVM chỉ so theo tên"
    ],
    [
     "Give every copy of <code>Exporter</code> the same <code>serialVersionUID</code> so that they match",
     "Đặt cùng một <code>serialVersionUID</code> cho mọi bản <code>Exporter</code> để chúng khớp nhau"
    ]
   ],
   "so_dung": 1,
   "gtEn": "To the JVM, a class is identified by its name <b>and</b> the loader that defined it. Two loaders that each define <code>Exporter</code> create two unrelated types that happen to share a name. When plugin loaders delegate this one type to the parent, everybody uses the same definition and the cast succeeds.<br>• Identical bytes do not help: the JVM never compares contents, only name plus defining loader.<br>• A detour through <code>Object</code> changes the static type for the compiler. The runtime check at the second cast is still the same check.<br>• <code>serialVersionUID</code> is read by Java serialization when it reads objects back, and has no say in casts.<br>The error message usually names both loaders, so read it to the end.",
   "gtVi": "Với JVM, danh tính của một lớp gồm tên <b>và</b> loader đã định nghĩa nó. Hai loader cùng tự định nghĩa <code>Exporter</code> thì ra hai kiểu không liên quan, chỉ trùng tên. Khi loader của plugin nhường riêng kiểu này cho loader cha, mọi bên dùng chung một định nghĩa và phép ép chạy được.<br>• Byte giống hệt nhau cũng vô ích: JVM không so nội dung, chỉ so tên cộng loader định nghĩa.<br>• Đi vòng qua <code>Object</code> chỉ đổi kiểu mà trình biên dịch nhìn thấy. Phép kiểm lúc chạy ở lần ép thứ hai vẫn y nguyên.<br>• <code>serialVersionUID</code> được đọc khi khôi phục đối tượng tuần tự hoá, không can dự vào việc ép kiểu.<br>Thông báo lỗi thường ghi rõ tên cả hai loader, nên hãy đọc tới hết dòng."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-3-vung-nho-doi-tuong",
   "en": "A heap dump shows a <code>RetryQueue</code> with shallow size 40 bytes and retained size 1.9 GB. All objects reachable from it add up to 2.4 GB, because 0.5 GB of shared configuration is also referenced by other live objects. You remove the last path from a GC root to the queue. About how much memory can the GC reclaim?",
   "vi": "Heap dump cho thấy một <code>RetryQueue</code> có shallow size 40 byte và retained size 1,9 GB. Tổng mọi đối tượng đi tới được từ nó là 2,4 GB, vì 0,5 GB cấu hình dùng chung còn được các đối tượng sống khác tham chiếu. Bạn cắt đường cuối cùng từ GC root tới hàng đợi. GC thu hồi được khoảng bao nhiêu bộ nhớ?",
   "pa": [
    [
     "1.9 GB, the memory only this queue keeps alive",
     "1,9 GB, phần bộ nhớ chỉ sống nhờ hàng đợi này"
    ],
    [
     "2.4 GB, the memory you can reach from this queue",
     "2,4 GB, phần bộ nhớ đi tới được từ hàng đợi này"
    ],
    [
     "0.5 GB, the memory shared with other live objects",
     "0,5 GB, phần bộ nhớ dùng chung với đối tượng khác"
    ],
    [
     "40 bytes, the memory of the queue object itself",
     "40 byte, phần bộ nhớ của riêng đối tượng hàng đợi"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Retained size answers precisely this question: which objects would become unreachable together with this one. The shared 0.5 GB still has another path from a GC root, so it survives.<br>• 2.4 GB is the size of everything the queue can reach. It is tempting because \"reachable from\" sounds like \"owned by\", and it overstates every object that points to shared data.<br>• 0.5 GB is the part that stays.<br>• 40 bytes counts only the header and fields of the queue object. That is why a leak never stands out in a table sorted by shallow size.<br>At work, sort by retained size first, then follow the path to the GC root.",
   "gtVi": "Retained size trả lời đúng câu hỏi này: những đối tượng nào sẽ mất đường tới cùng lúc với nó. Phần 0,5 GB dùng chung vẫn còn đường khác từ GC root nên ở lại.<br>• 2,4 GB là kích thước mọi thứ hàng đợi với tới được. Dễ chọn nhầm vì \"với tới\" nghe giống \"sở hữu\", và nó thổi phồng mọi đối tượng có trỏ vào dữ liệu chung.<br>• 0,5 GB là phần không được giải phóng.<br>• 40 byte chỉ tính header và các trường của riêng đối tượng. Vì thế chỗ rò rỉ không bao giờ nổi lên khi sắp bảng theo shallow size.<br>Đi làm, hãy sắp theo retained size trước, rồi lần theo đường tới GC root."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-4-gc-chuyen-sau",
   "en": "After a release, the allocation rate of an import service is unchanged, but the <code>Object Copy</code> phase of G1 young pauses grows from 4 ms to 25 ms. Which code change best explains it?",
   "vi": "Sau một bản phát hành, tốc độ cấp phát của dịch vụ nhập liệu không đổi, nhưng pha <code>Object Copy</code> trong các lần dừng young của G1 tăng từ 4 ms lên 25 ms. Thay đổi mã nào giải thích hợp lý nhất?",
   "pa": [
    [
     "Each batch now stays in a list until five more have arrived",
     "Mỗi lô nay nằm lại trong danh sách tới khi có thêm năm lô nữa"
    ],
    [
     "Each batch now creates more temporaries that die in the loop",
     "Mỗi lô nay tạo thêm đối tượng tạm chết ngay trong vòng lặp"
    ],
    [
     "Each batch now has its fields set to <code>null</code> before it is dropped",
     "Mỗi lô nay được gán các trường về <code>null</code> trước khi bỏ đi"
    ],
    [
     "Each batch is now released as soon as it has been written",
     "Mỗi lô nay được thả ra ngay khi vừa ghi xong"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A young collection copies the objects that are <b>still alive</b> and then reuses the whole region. Its cost follows survivors, so holding batches longer means more bytes to copy at the same allocation rate.<br>• Short-lived temporaries raise the allocation rate and the number of collections, but dead objects are never copied. \"More garbage, slower GC\" is the intuition that fails here.<br>• Setting fields to <code>null</code> in an object that is about to die changes nothing: the object is unreachable either way.<br>• Releasing a batch earlier reduces survivors, so this phase would get shorter.",
   "gtVi": "Lần gom young chép những đối tượng <b>còn sống</b> rồi dùng lại cả vùng. Chi phí đi theo số sống sót, nên giữ lô lâu hơn thì phải chép nhiều byte hơn dù tốc độ cấp phát như cũ.<br>• Đối tượng tạm chết sớm làm tăng tốc độ cấp phát và số lần gom, nhưng đồ chết không bị chép. Trực giác \"nhiều rác thì GC chậm\" sai ở đúng chỗ này.<br>• Gán <code>null</code> cho các trường của một đối tượng sắp chết không đổi gì: đằng nào nó cũng mất đường tới.<br>• Thả lô sớm hơn thì ít đối tượng sống sót hơn, pha này phải ngắn đi."
  },
  {
   "ch": 1,
   "nguon": "jvc-1-5-jit",
   "en": "The first call to a JSON parser takes 180 ms and call number 20,000 takes 3 ms. The service runs for weeks at a time, and you must choose between two parsers by throughput. Which measurement fits?",
   "vi": "Lần gọi đầu tiên tới một bộ đọc JSON mất 180 ms, lần thứ 20.000 mất 3 ms. Dịch vụ chạy liên tục nhiều tuần, và bạn phải chọn một trong hai bộ đọc theo thông lượng. Cách đo nào phù hợp?",
   "pa": [
    [
     "Warm up each parser, time many calls, repeat in several fresh JVMs",
     "Làm nóng từng bộ đọc, đo nhiều lượt gọi, lặp lại trên vài JVM mới"
    ],
    [
     "Time only the first call of each parser, average over fresh JVMs",
     "Chỉ đo lượt gọi đầu của từng bộ đọc, lấy trung bình trên các JVM mới"
    ],
    [
     "Time every call from startup, then divide the sum by the count",
     "Đo mọi lượt gọi từ lúc khởi động rồi chia tổng cho số lượt"
    ],
    [
     "Time both with <code>-Xint</code>, so that the JIT cannot disturb the results",
     "Đo cả hai với <code>-Xint</code> để JIT không làm nhiễu kết quả"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The service spends almost all its life in compiled code, so that is the state to measure: let the JIT finish, then time many calls. Fresh JVMs guard against one lucky or unlucky compilation.<br>• First-call timing measures class loading and interpretation. It is the right method for a command-line tool that exits after one file.<br>• Averaging from startup mixes both states, and the answer depends on how many calls you happened to make.<br>• <code>-Xint</code> removes the noise by removing the thing you want to know. A parser that is slower when interpreted can win once compiled.<br>JMH does the warm-up, the repetition and the forked JVMs for you; name it in an interview.",
   "gtVi": "Dịch vụ sống gần như cả đời trong mã đã biên dịch, nên phải đo ở trạng thái đó: để JIT làm xong rồi đo nhiều lượt. Lặp trên JVM mới để tránh một lần biên dịch may hoặc rủi.<br>• Đo lượt đầu là đo việc nạp lớp và thông dịch. Cách này đúng cho công cụ dòng lệnh chạy một tệp rồi thoát.<br>• Lấy trung bình từ lúc khởi động là trộn hai trạng thái, kết quả tuỳ vào việc bạn gọi bao nhiêu lượt.<br>• <code>-Xint</code> khử nhiễu bằng cách bỏ luôn thứ cần biết. Bộ đọc chậm hơn khi thông dịch vẫn có thể thắng khi đã biên dịch.<br>JMH lo sẵn phần làm nóng, lặp và tách JVM; nhắc tên nó khi phỏng vấn."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-1-primitive-wrapper",
   "en": "A usage report adds two counters of 1.5 billion bytes each. What does this code print?<pre><code>int n = 1_500_000_000;\nSystem.out.println((long) (n + n));</code></pre>",
   "vi": "Một báo cáo lưu lượng cộng hai bộ đếm, mỗi bộ 1,5 tỉ byte. Đoạn mã in ra gì?<pre><code>int n = 1_500_000_000;\nSystem.out.println((long) (n + n));</code></pre>",
   "pa": [
    [
     "<code>-1294967296</code>",
     "<code>-1294967296</code>"
    ],
    [
     "<code>3000000000</code>",
     "<code>3000000000</code>"
    ],
    [
     "<code>2147483647</code>",
     "<code>2147483647</code>"
    ],
    [
     "<code>-2147483648</code>",
     "<code>-2147483648</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The parentheses decide. <code>n + n</code> is an addition of two <code>int</code> values, so it is done in 32 bits and wraps: 3,000,000,000 − 2³² = −1,294,967,296. Only then does the cast widen the already wrong number.<br>• <code>3000000000</code> is what the author wanted. Convert before adding: <code>(long) n + n</code>.<br>• <code>2147483647</code> assumes the result stops at the maximum. Casting a large <code>double</code> to <code>int</code> does behave like that, but <code>int</code> arithmetic does not.<br>• <code>-2147483648</code> assumes every overflow lands on the minimum. That only happens for <code>MAX_VALUE + 1</code>.<br>When a silent wrap would be harmful, <code>Math.addExact</code> throws instead.",
   "gtVi": "Cặp ngoặc quyết định tất cả. <code>n + n</code> là cộng hai <code>int</code>, nên tính trong 32 bit và bị cuộn vòng: 3.000.000.000 − 2³² = −1.294.967.296. Sau đó phép ép mới nới rộng một con số vốn đã sai.<br>• <code>3000000000</code> là điều người viết muốn. Phải đổi kiểu trước khi cộng: <code>(long) n + n</code>.<br>• <code>2147483647</code> là khi nghĩ kết quả dừng ở mức lớn nhất. Ép một <code>double</code> lớn sang <code>int</code> thì đúng như vậy, phép cộng <code>int</code> thì không.<br>• <code>-2147483648</code> là khi nghĩ cứ tràn là rơi về mức nhỏ nhất. Chuyện đó chỉ xảy ra với <code>MAX_VALUE + 1</code>.<br>Chỗ nào tràn âm thầm sẽ gây hại thì dùng <code>Math.addExact</code> để nó ném lỗi."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-2-string-ben-trong",
   "en": "An audit log must keep the value of a field before and after an edit. What does this code print?<pre><code>StringBuilder s = new StringBuilder(\"ab\");\nString old = s.toString();\ns.setCharAt(0, 'x');\nSystem.out.println(old + \"/\" + s);</code></pre>",
   "vi": "Nhật ký kiểm toán cần giữ giá trị một trường trước và sau khi sửa. Đoạn mã in ra gì?<pre><code>StringBuilder s = new StringBuilder(\"ab\");\nString old = s.toString();\ns.setCharAt(0, 'x');\nSystem.out.println(old + \"/\" + s);</code></pre>",
   "pa": [
    [
     "<code>ab/xb</code>",
     "<code>ab/xb</code>"
    ],
    [
     "<code>xb/xb</code>",
     "<code>xb/xb</code>"
    ],
    [
     "<code>ab/ab</code>",
     "<code>ab/ab</code>"
    ],
    [
     "<code>xb/ab</code>",
     "<code>xb/ab</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>toString()</code> builds a new <code>String</code> with its own copy of the characters. Later edits to the builder cannot reach that copy, so <code>old</code> keeps <code>ab</code> while the builder now holds <code>xb</code>.<br>• <code>xb/xb</code> would mean <code>old</code> is a live view of the builder. Think of <code>subList</code> or <code>asList</code>: those really are views, which is where the idea comes from.<br>• <code>ab/ab</code> treats the builder as immutable like <code>String</code>. <code>setCharAt</code> changes it in place and returns nothing.<br>• <code>xb/ab</code> has the two reversed.<br>The log would break if you stored the builder itself instead of calling <code>toString()</code>: both entries would then show <code>xb</code>.",
   "gtVi": "<code>toString()</code> tạo một <code>String</code> mới với bản chép ký tự riêng. Sửa builder về sau không với tới bản chép đó, nên <code>old</code> vẫn là <code>ab</code> còn builder đã là <code>xb</code>.<br>• <code>xb/xb</code> nghĩa là <code>old</code> là khung nhìn trực tiếp vào builder. Với <code>subList</code> hay <code>asList</code> thì đúng là khung nhìn, nên mới dễ suy sang.<br>• <code>ab/ab</code> coi builder bất biến như <code>String</code>. <code>setCharAt</code> sửa tại chỗ và không trả về gì.<br>• <code>xb/ab</code> là đảo ngược hai vế.<br>Nhật ký sẽ sai nếu bạn lưu chính builder thay vì gọi <code>toString()</code>: khi đó cả hai dòng đều hiện <code>xb</code>."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-3-hop-dong-doi-tuong",
   "en": "An upload service keeps a <code>HashSet&lt;Digest&gt;</code> to skip files it has already seen, yet the same file is always stored again. Why does the lookup fail?<pre><code>record Digest(byte[] value) {}\n\nboolean isNew(byte[] sha256) {\n    return seen.add(new Digest(sha256));\n}</code></pre>",
   "vi": "Dịch vụ tải tệp giữ một <code>HashSet&lt;Digest&gt;</code> để bỏ qua tệp đã gặp, vậy mà cùng một tệp vẫn luôn bị lưu lại. Vì sao tra cứu không thấy?<pre><code>record Digest(byte[] value) {}\n\nboolean isNew(byte[] sha256) {\n    return seen.add(new Digest(sha256));\n}</code></pre>",
   "pa": [
    [
     "The generated <code>equals</code> and <code>hashCode</code> treat the array by identity",
     "<code>equals</code> và <code>hashCode</code> được sinh ra xét mảng theo danh tính"
    ],
    [
     "The generated <code>equals</code> and <code>hashCode</code> skip any array component",
     "<code>equals</code> và <code>hashCode</code> được sinh ra bỏ qua mọi thành phần mảng"
    ],
    [
     "A record inherits <code>equals</code> from <code>Object</code> unless you write your own",
     "Record kế thừa <code>equals</code> của <code>Object</code> trừ khi bạn tự viết"
    ],
    [
     "A record needs <code>Comparable</code> before a hash set can match it",
     "Record phải có <code>Comparable</code> thì tập băm mới so khớp được"
    ]
   ],
   "so_dung": 1,
   "gtEn": "For a reference component, a record calls that component's own <code>equals</code> and <code>hashCode</code>. Arrays never override them, so two arrays with the same 32 bytes are different, and each new <code>Digest</code> looks unseen.<br>• If the array were skipped, all digests would be equal and the second file of any kind would be dropped. The symptom would be the opposite.<br>• Records do get a generated <code>equals</code>; that part of the feature works, which is what makes this bug surprising.<br>• <code>HashSet</code> never needs <code>Comparable</code>. That is the requirement of <code>TreeSet</code>.<br>Fix it by overriding both methods with <code>Arrays.equals</code> and <code>Arrays.hashCode</code>, or by storing the digest as a hex <code>String</code>.",
   "gtVi": "Với thành phần kiểu tham chiếu, record gọi <code>equals</code> và <code>hashCode</code> của chính thành phần đó. Mảng không ghi đè hai hàm này, nên hai mảng cùng 32 byte vẫn khác nhau và <code>Digest</code> mới nào cũng như chưa từng gặp.<br>• Nếu mảng bị bỏ qua thì mọi digest bằng nhau, tệp thứ hai bất kỳ sẽ bị loại. Triệu chứng phải ngược lại.<br>• Record có <code>equals</code> sinh sẵn. Chính vì phần đó chạy tốt với kiểu khác nên lỗi này mới bất ngờ.<br>• <code>HashSet</code> không cần <code>Comparable</code>; đó là yêu cầu của <code>TreeSet</code>.<br>Sửa bằng cách ghi đè cả hai hàm với <code>Arrays.equals</code> và <code>Arrays.hashCode</code>, hoặc lưu digest dưới dạng <code>String</code> hex."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-1-primitive-wrapper",
   "en": "An export stores each <code>int</code> customer ID in another primitive type, and an import casts it back to <code>int</code>. Customer 16777217 comes back as 16777216. Which column type returns every <code>int</code> unchanged?",
   "vi": "Phần xuất dữ liệu lưu mỗi mã khách hàng <code>int</code> vào một kiểu nguyên thuỷ khác, phần nhập ép ngược về <code>int</code>. Khách hàng 16777217 quay về thành 16777216. Kiểu cột nào trả lại nguyên vẹn mọi giá trị <code>int</code>?",
   "pa": [
    [
     "<code>double</code>",
     "<code>double</code>"
    ],
    [
     "<code>float</code>",
     "<code>float</code>"
    ],
    [
     "<code>short</code>",
     "<code>short</code>"
    ],
    [
     "<code>char</code>",
     "<code>char</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>double</code> has 53 bits of precision, more than the 32 bits of an <code>int</code>, so every <code>int</code> has an exact representation.<br>• <code>float</code> is what caused the bug: it is also 32 bits wide, but only 24 of them carry precision. From 2²⁴ upward, neighbouring integers start to share one value. The compiler stays silent because <code>int</code> to <code>float</code> counts as a widening conversion.<br>• <code>short</code> keeps 16 bits; the cast drops the rest, and the compiler at least forces you to write it.<br>• <code>char</code> is also 16 bits and has no sign, so negative numbers are lost too.<br>In real code pick <code>long</code> or keep <code>int</code>. The same trap returns one size up: <code>long</code> to <code>double</code> is not exact beyond 2⁵³, which is why JavaScript clients corrupt long IDs.",
   "gtVi": "<code>double</code> có 53 bit chính xác, nhiều hơn 32 bit của <code>int</code>, nên mọi <code>int</code> đều được biểu diễn đúng.<br>• <code>float</code> là thủ phạm: nó cũng rộng 32 bit nhưng chỉ 24 bit mang độ chính xác. Từ 2²⁴ trở lên, các số nguyên cạnh nhau bắt đầu dùng chung một giá trị. Trình biên dịch im lặng vì <code>int</code> sang <code>float</code> được xem là phép nới rộng.<br>• <code>short</code> giữ 16 bit, phép ép cắt phần còn lại; ít ra trình biên dịch còn bắt bạn viết phép ép.<br>• <code>char</code> cũng 16 bit lại không dấu, nên mất luôn số âm.<br>Mã thật thì dùng <code>long</code> hoặc giữ <code>int</code>. Bẫy này lặp lại ở cỡ lớn hơn: <code>long</code> sang <code>double</code> không còn chính xác quá 2⁵³, nên client JavaScript hay làm hỏng ID dài."
  },
  {
   "ch": 2,
   "nguon": "jvc-2-2-string-ben-trong",
   "en": "This helper passed review, but users report that some searches find nothing. Which call shows the bug?<pre><code>static boolean contains(String text, String term) {\n    return text.indexOf(term) &gt; 0;\n}</code></pre>",
   "vi": "Hàm này đã qua review, nhưng người dùng báo vài từ khoá tìm không ra. Lời gọi nào làm lộ lỗi?<pre><code>static boolean contains(String text, String term) {\n    return text.indexOf(term) &gt; 0;\n}</code></pre>",
   "pa": [
    [
     "<code>contains(\"invoice-07\", \"inv\")</code>",
     "<code>contains(\"invoice-07\", \"inv\")</code>"
    ],
    [
     "<code>contains(\"invoice-07\", \"07\")</code>",
     "<code>contains(\"invoice-07\", \"07\")</code>"
    ],
    [
     "<code>contains(\"invoice-07\", \"voice\")</code>",
     "<code>contains(\"invoice-07\", \"voice\")</code>"
    ],
    [
     "<code>contains(\"invoice-07\", \"pdf\")</code>",
     "<code>contains(\"invoice-07\", \"pdf\")</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>indexOf</code> returns the position of the match, and the first position is 0. A term at the very start gives 0, <code>0 &gt; 0</code> is false, and a real match is reported as missing.<br>• <code>\"07\"</code> is found at 8 and <code>\"voice\"</code> at 2, so both correctly return <code>true</code>. Tests written with a word from the middle are why this slipped through.<br>• <code>\"pdf\"</code> is absent: <code>indexOf</code> returns −1 and the method correctly answers <code>false</code>.<br>The \"not found\" value is −1, so the check should be <code>&gt;= 0</code>, or simply <code>text.contains(term)</code>. When you test anything that returns an index, always try the first and last position.",
   "gtVi": "<code>indexOf</code> trả về vị trí khớp, và vị trí đầu tiên là 0. Từ khoá nằm ngay đầu chuỗi cho 0, mà <code>0 &gt; 0</code> là sai, nên kết quả có thật lại bị báo là không có.<br>• <code>\"07\"</code> ở vị trí 8, <code>\"voice\"</code> ở vị trí 2, cả hai trả <code>true</code> đúng. Test chỉ lấy từ ở giữa chuỗi nên lỗi mới lọt.<br>• <code>\"pdf\"</code> không có trong chuỗi: <code>indexOf</code> trả −1 và hàm trả <code>false</code> đúng.<br>Giá trị báo không thấy là −1, nên phải so <code>&gt;= 0</code>, hoặc viết thẳng <code>text.contains(term)</code>. Hễ kiểm hàm nào trả về chỉ số thì luôn thử vị trí đầu và vị trí cuối."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-1-arraylist-iterator",
   "en": "A screen should remove user ID 1 from the selected IDs. What does this code print?<pre><code>var ids = new ArrayList&lt;&gt;(List.of(1, 2, 3));\nids.remove(1);\nSystem.out.println(ids);</code></pre>",
   "vi": "Một màn hình cần bỏ người dùng có ID 1 khỏi danh sách ID đang chọn. Đoạn mã in ra gì?<pre><code>var ids = new ArrayList&lt;&gt;(List.of(1, 2, 3));\nids.remove(1);\nSystem.out.println(ids);</code></pre>",
   "pa": [
    [
     "<code>[1, 3]</code>",
     "<code>[1, 3]</code>"
    ],
    [
     "<code>[2, 3]</code>",
     "<code>[2, 3]</code>"
    ],
    [
     "<code>[1, 2]</code>",
     "<code>[1, 2]</code>"
    ],
    [
     "<code>[1, 2, 3]</code>",
     "<code>[1, 2, 3]</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>List</code> has two overloads: <code>remove(int index)</code> and <code>remove(Object o)</code>. The literal <code>1</code> is an <code>int</code>, and the compiler prefers an exact match over boxing, so it removes the element at index 1, which is the value 2.<br>• <code>[2, 3]</code> is what the screen needs. Write <code>ids.remove(Integer.valueOf(1))</code> to pick the other overload.<br>• <code>[1, 2]</code> counts positions from the end.<br>• <code>[1, 2, 3]</code> would be printed if nothing matched, for example <code>ids.remove(Integer.valueOf(9))</code>, which just returns <code>false</code>.<br>This bug hides well: with IDs <code>[5, 1]</code> index and value give the same result. Test with data where they differ.",
   "gtVi": "<code>List</code> có hai hàm trùng tên: <code>remove(int index)</code> và <code>remove(Object o)</code>. Số <code>1</code> là <code>int</code>, trình biên dịch ưu tiên khớp đúng kiểu hơn là đóng hộp, nên nó xoá phần tử ở chỉ số 1, tức giá trị 2.<br>• <code>[2, 3]</code> là điều màn hình cần. Viết <code>ids.remove(Integer.valueOf(1))</code> để chọn đúng hàm còn lại.<br>• <code>[1, 2]</code> là đếm vị trí từ cuối lên.<br>• <code>[1, 2, 3]</code> chỉ có khi không khớp gì, chẳng hạn <code>ids.remove(Integer.valueOf(9))</code> chỉ trả <code>false</code>.<br>Lỗi này ẩn rất kỹ: với danh sách <code>[5, 1]</code> thì xoá theo chỉ số hay theo giá trị đều ra như nhau. Hãy test bằng dữ liệu mà hai cách cho kết quả khác."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-2-hashmap-ben-trong",
   "en": "In <code>Map&lt;String, String&gt; settings</code>, a <code>null</code> value means \"the user cleared this setting\", and a missing key means \"never set, use the default\". Which expression tells the two apart?",
   "vi": "Trong <code>Map&lt;String, String&gt; settings</code>, giá trị <code>null</code> nghĩa là \"người dùng đã xoá cài đặt này\", còn không có khoá nghĩa là \"chưa từng đặt, dùng mặc định\". Biểu thức nào phân biệt được hai trường hợp?",
   "pa": [
    [
     "<code>settings.containsKey(name)</code>",
     "<code>settings.containsKey(name)</code>"
    ],
    [
     "<code>settings.get(name) == null</code>",
     "<code>settings.get(name) == null</code>"
    ],
    [
     "<code>settings.containsValue(null)</code>",
     "<code>settings.containsValue(null)</code>"
    ],
    [
     "<code>settings.getOrDefault(name, null) == null</code>",
     "<code>settings.getOrDefault(name, null) == null</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Only <code>containsKey</code> asks about the key itself. It is <code>true</code> for a cleared setting and <code>false</code> for one that was never set.<br>• <code>get</code> returns <code>null</code> in both cases, so the test is <code>true</code> for both.<br>• <code>containsValue(null)</code> says that some key, not necessarily this one, holds <code>null</code>. It also scans the whole map.<br>• <code>getOrDefault</code> with a <code>null</code> default is <code>get</code> in disguise. Even with a real default it would not substitute it for a stored <code>null</code>, because the key exists.<br>A map in which <code>null</code> carries meaning is fragile, and <code>ConcurrentHashMap</code> forbids it for this very reason. Storing a small enum or an <code>Optional</code> makes the intent visible.",
   "gtVi": "Chỉ <code>containsKey</code> hỏi về chính cái khoá. Nó cho <code>true</code> với cài đặt đã xoá và <code>false</code> với cài đặt chưa từng có.<br>• <code>get</code> trả <code>null</code> ở cả hai trường hợp, nên phép so đúng cho cả hai.<br>• <code>containsValue(null)</code> chỉ nói có một khoá nào đó, chưa chắc khoá này, đang giữ <code>null</code>. Nó còn quét cả map.<br>• <code>getOrDefault</code> với mặc định <code>null</code> chính là <code>get</code> thay áo. Kể cả đưa mặc định thật, nó cũng không thế chỗ cho <code>null</code> đã lưu, vì khoá vẫn có.<br>Map mà <code>null</code> mang ý nghĩa thì rất dễ gãy, <code>ConcurrentHashMap</code> cấm hẳn cũng vì lý do này. Lưu một enum nhỏ hoặc <code>Optional</code> thì ý định hiện rõ."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-3-linkedhashmap-treemap",
   "en": "A menu editor shows dishes in the order they were first added. Changing a price with <code>menu.put(name, newPrice)</code> or looking a dish up must not move it. Which map fits?",
   "vi": "Trình soạn thực đơn hiện món theo thứ tự thêm lần đầu. Đổi giá bằng <code>menu.put(name, newPrice)</code> hay tra một món đều không được làm nó đổi chỗ. Map nào phù hợp?",
   "pa": [
    [
     "<code>new LinkedHashMap&lt;&gt;()</code>",
     "<code>new LinkedHashMap&lt;&gt;()</code>"
    ],
    [
     "<code>new LinkedHashMap&lt;&gt;(16, 0.75f, true)</code>",
     "<code>new LinkedHashMap&lt;&gt;(16, 0.75f, true)</code>"
    ],
    [
     "<code>new TreeMap&lt;&gt;()</code>",
     "<code>new TreeMap&lt;&gt;()</code>"
    ],
    [
     "<code>new HashMap&lt;&gt;(64)</code>",
     "<code>new HashMap&lt;&gt;(64)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "A plain <code>LinkedHashMap</code> links its entries in insertion order. A <code>put</code> on an existing key replaces only the value and leaves the entry where it is.<br>• The third argument <code>true</code> switches the same class to <b>access order</b>: every <code>get</code> and <code>put</code> moves the entry to the end. Perfect for an LRU cache, wrong for a menu.<br>• <code>TreeMap</code> sorts by key, so the menu would always be alphabetical.<br>• A bigger <code>HashMap</code> only has fewer collisions. A few entries may come out in a pleasing order by accident, until a resize shuffles them.<br>If a dish is removed and added again, it goes to the end: the old position left with the entry.",
   "gtVi": "<code>LinkedHashMap</code> thường nối các mục theo thứ tự thêm. <code>put</code> lên khoá đã có chỉ thay giá trị, mục vẫn ở nguyên chỗ.<br>• Tham số thứ ba <code>true</code> chuyển cùng lớp đó sang <b>thứ tự truy cập</b>: mỗi <code>get</code> hay <code>put</code> đẩy mục xuống cuối. Rất hợp làm cache LRU, sai với thực đơn.<br>• <code>TreeMap</code> sắp theo khoá, thực đơn sẽ luôn theo bảng chữ cái.<br>• <code>HashMap</code> to hơn chỉ ít va chạm hơn. Vài mục có thể tình cờ ra đúng thứ tự, cho tới khi bảng nới ra và xáo lại.<br>Nếu xoá một món rồi thêm lại, nó xuống cuối: chỗ cũ đã mất theo mục cũ."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-4-concurrenthashmap",
   "en": "Twenty request threads count hits per URL in a shared <code>ConcurrentHashMap&lt;String, Integer&gt; hits</code>. The total is lower than the access log. Which statement counts every hit?",
   "vi": "Hai mươi luồng xử lý request cùng đếm lượt truy cập theo URL trong một <code>ConcurrentHashMap&lt;String, Integer&gt; hits</code> dùng chung. Tổng thấp hơn log truy cập. Câu lệnh nào đếm đủ mọi lượt?",
   "pa": [
    [
     "<code>hits.merge(url, 1, Integer::sum);</code>",
     "<code>hits.merge(url, 1, Integer::sum);</code>"
    ],
    [
     "<code>hits.put(url, hits.getOrDefault(url, 0) + 1);</code>",
     "<code>hits.put(url, hits.getOrDefault(url, 0) + 1);</code>"
    ],
    [
     "<code>hits.putIfAbsent(url, 0); hits.put(url, hits.get(url) + 1);</code>",
     "<code>hits.putIfAbsent(url, 0); hits.put(url, hits.get(url) + 1);</code>"
    ],
    [
     "<code>hits.computeIfAbsent(url, k -&gt; 0); hits.replace(url, hits.get(url) + 1);</code>",
     "<code>hits.computeIfAbsent(url, k -&gt; 0); hits.replace(url, hits.get(url) + 1);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>merge</code> reads, adds and writes as one atomic step for that key: it stores 1 if the key is new, otherwise the sum. No other thread can slip in between.<br>• <code>getOrDefault</code> followed by <code>put</code> is two calls. Two threads read 41, both write 42, one hit is gone. The map is thread-safe, the gap between the calls is not.<br>• <code>putIfAbsent</code> makes the first insertion safe and then falls into the same gap.<br>• <code>computeIfAbsent</code> also protects only the initial 0; the two-argument <code>replace</code> overwrites whatever is there. The three-argument form <code>replace(key, old, new)</code> in a retry loop would work.<br>Under heavy contention, <code>ConcurrentHashMap&lt;String, LongAdder&gt;</code> with <code>computeIfAbsent(url, k -&gt; new LongAdder()).increment()</code> scales better.",
   "gtVi": "<code>merge</code> đọc, cộng và ghi thành một bước nguyên tử cho khoá đó: khoá mới thì lưu 1, khoá cũ thì lưu tổng. Không luồng nào chen vào giữa được.<br>• <code>getOrDefault</code> rồi <code>put</code> là hai lời gọi. Hai luồng cùng đọc 41, cùng ghi 42, mất một lượt. Map an toàn đa luồng, còn khoảng hở giữa hai lời gọi thì không.<br>• <code>putIfAbsent</code> bảo vệ lần thêm đầu rồi rơi vào đúng khoảng hở ấy.<br>• <code>computeIfAbsent</code> cũng chỉ giữ được số 0 ban đầu; <code>replace</code> hai tham số ghi đè bất kể đang có gì. Bản ba tham số <code>replace(key, cũ, mới)</code> đặt trong vòng thử lại thì được.<br>Tranh chấp nặng thì <code>ConcurrentHashMap&lt;String, LongAdder&gt;</code> với <code>computeIfAbsent(url, k -&gt; new LongAdder()).increment()</code> chịu tải tốt hơn."
  },
  {
   "ch": 3,
   "nguon": "jvc-3-1-arraylist-iterator",
   "en": "A profiler shows that importing 1,000,000 rows spends much of its time in <code>ArrayList.grow</code> and <code>Arrays.copyOf</code>. The row count is known before the loop that calls <code>list.add(row)</code>. Choose TWO changes that remove the repeated copying.",
   "vi": "Profiler cho thấy việc nhập 1.000.000 dòng tốn nhiều thời gian ở <code>ArrayList.grow</code> và <code>Arrays.copyOf</code>. Số dòng đã biết trước vòng lặp gọi <code>list.add(row)</code>. Chọn HAI thay đổi bỏ được việc chép lặp lại này.",
   "pa": [
    [
     "Create the list with <code>new ArrayList&lt;&gt;(rowCount)</code> before the loop",
     "Tạo danh sách bằng <code>new ArrayList&lt;&gt;(rowCount)</code> trước vòng lặp"
    ],
    [
     "Call <code>list.ensureCapacity(rowCount)</code> once, right before the loop",
     "Gọi <code>list.ensureCapacity(rowCount)</code> một lần ngay trước vòng lặp"
    ],
    [
     "Call <code>list.trimToSize()</code> after each add to keep the array small",
     "Gọi <code>list.trimToSize()</code> sau mỗi lần thêm để mảng luôn nhỏ gọn"
    ],
    [
     "Call <code>list.clear()</code> first, so the list starts from an empty array",
     "Gọi <code>list.clear()</code> trước để danh sách bắt đầu từ mảng rỗng"
    ]
   ],
   "so_dung": 2,
   "gtEn": "An <code>ArrayList</code> keeps its elements in an array. When the array is full it allocates one about 1.5 times larger and copies everything over; growing from 10 to a million repeats that about 29 times. Reserving the room once, either in the constructor or with <code>ensureCapacity</code>, leaves nothing to copy.<br>• <code>trimToSize</code> makes it far worse: with no spare room, every single <code>add</code> must allocate and copy again.<br>• <code>clear</code> sets the elements to <code>null</code> and the size to 0. It keeps the existing array and reserves nothing for the rows to come.<br>Capacity is not size: <code>new ArrayList&lt;&gt;(1000)</code> has <code>size()</code> 0, and <code>set(0, x)</code> on it still throws.",
   "gtVi": "<code>ArrayList</code> giữ phần tử trong một mảng. Mảng đầy thì nó cấp mảng lớn hơn khoảng 1,5 lần rồi chép hết sang; đi từ 10 lên một triệu lặp lại việc đó chừng 29 lần. Dành chỗ đủ một lần, bằng hàm tạo hoặc <code>ensureCapacity</code>, thì không còn gì phải chép.<br>• <code>trimToSize</code> làm tệ hơn hẳn: không còn chỗ dư thì mỗi lần <code>add</code> lại phải cấp mảng và chép.<br>• <code>clear</code> gán các phần tử về <code>null</code> và đưa kích thước về 0. Nó giữ mảng cũ và không dành chỗ cho các dòng sắp tới.<br>Sức chứa khác kích thước: <code>new ArrayList&lt;&gt;(1000)</code> có <code>size()</code> bằng 0, gọi <code>set(0, x)</code> trên đó vẫn ném lỗi."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-1-generics-chuyen-sau",
   "en": "A method only reads and adds up prices. Callers pass a <code>List&lt;Integer&gt;</code> in one place and a <code>List&lt;Double&gt;</code> in another. Which signature accepts both and still allows <code>item.doubleValue()</code> inside?",
   "vi": "Một hàm chỉ đọc và cộng giá. Có nơi truyền vào <code>List&lt;Integer&gt;</code>, có nơi truyền <code>List&lt;Double&gt;</code>. Chữ ký nào nhận được cả hai mà bên trong vẫn gọi được <code>item.doubleValue()</code>?",
   "pa": [
    [
     "<code>double sum(List&lt;? extends Number&gt; items)</code>",
     "<code>double sum(List&lt;? extends Number&gt; items)</code>"
    ],
    [
     "<code>double sum(List&lt;? super Number&gt; items)</code>",
     "<code>double sum(List&lt;? super Number&gt; items)</code>"
    ],
    [
     "<code>double sum(List&lt;Number&gt; items)</code>",
     "<code>double sum(List&lt;Number&gt; items)</code>"
    ],
    [
     "<code>double sum(List&lt;?&gt; items)</code>",
     "<code>double sum(List&lt;?&gt; items)</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>? extends Number</code> means \"a list of some subtype of <code>Number</code>\". Both callers match, and whatever the subtype is, each element can be read as a <code>Number</code>.<br>• <code>? super Number</code> points the other way: it accepts <code>List&lt;Number&gt;</code> and <code>List&lt;Object&gt;</code> and is meant for writing numbers in. Neither caller compiles.<br>• <code>List&lt;Number&gt;</code> looks natural because <code>Integer</code> is a <code>Number</code>. But <code>List&lt;Integer&gt;</code> is not a <code>List&lt;Number&gt;</code>; otherwise the method could add a <code>Double</code> to a list of integers.<br>• <code>List&lt;?&gt;</code> accepts both callers, yet elements come out as <code>Object</code>, so <code>doubleValue()</code> does not compile.<br>The rule of thumb is PECS: producer <code>extends</code>, consumer <code>super</code>. This list produces values for you.",
   "gtVi": "<code>? extends Number</code> nghĩa là \"danh sách của một kiểu con nào đó của <code>Number</code>\". Cả hai nơi gọi đều khớp, và dù là kiểu con nào thì mỗi phần tử cũng đọc ra được dưới dạng <code>Number</code>.<br>• <code>? super Number</code> đi chiều ngược lại: nhận <code>List&lt;Number&gt;</code> và <code>List&lt;Object&gt;</code>, dùng khi cần ghi số vào. Cả hai nơi gọi đều không biên dịch được.<br>• <code>List&lt;Number&gt;</code> trông tự nhiên vì <code>Integer</code> là một <code>Number</code>. Nhưng <code>List&lt;Integer&gt;</code> không phải <code>List&lt;Number&gt;</code>; nếu phải thì hàm đã có thể nhét <code>Double</code> vào danh sách số nguyên.<br>• <code>List&lt;?&gt;</code> nhận cả hai, có điều phần tử đọc ra là <code>Object</code> nên <code>doubleValue()</code> không biên dịch.<br>Quy tắc dễ nhớ là PECS: bên cho ra dùng <code>extends</code>, bên nhận vào dùng <code>super</code>. Danh sách này đang cho ra giá trị."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-1-generics-chuyen-sau",
   "en": "Inside this method, which line compiles?<pre><code>static void fill(List&lt;? super Integer&gt; list) {\n    // ?\n}</code></pre>",
   "vi": "Bên trong hàm này, dòng nào biên dịch được?<pre><code>static void fill(List&lt;? super Integer&gt; list) {\n    // ?\n}</code></pre>",
   "pa": [
    [
     "<code>list.add(7);</code>",
     "<code>list.add(7);</code>"
    ],
    [
     "<code>list.add(7L);</code>",
     "<code>list.add(7L);</code>"
    ],
    [
     "<code>Integer n = list.get(0);</code>",
     "<code>Integer n = list.get(0);</code>"
    ],
    [
     "<code>list.add(new Object());</code>",
     "<code>list.add(new Object());</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "The caller may pass a <code>List&lt;Integer&gt;</code>, a <code>List&lt;Number&gt;</code> or a <code>List&lt;Object&gt;</code>. An <code>Integer</code> is a legal element of all three, so adding 7 is always safe.<br>• <code>7L</code> is a <code>Long</code>. It would fit a <code>List&lt;Number&gt;</code> but not a <code>List&lt;Integer&gt;</code>, and the compiler must allow for every possible caller.<br>• Reading gives only <code>Object</code>: the list may contain strings if it is a <code>List&lt;Object&gt;</code>. Without a cast the assignment fails.<br>• <code>new Object()</code> would fit a <code>List&lt;Object&gt;</code> and break the other two.<br>So with <code>? super T</code> you can write <code>T</code> and read almost nothing; with <code>? extends T</code> it is the other way round. Being able to explain both directions is what interviewers are after.",
   "gtVi": "Người gọi có thể truyền <code>List&lt;Integer&gt;</code>, <code>List&lt;Number&gt;</code> hoặc <code>List&lt;Object&gt;</code>. <code>Integer</code> là phần tử hợp lệ của cả ba, nên thêm 7 luôn an toàn.<br>• <code>7L</code> là <code>Long</code>. Nó vừa với <code>List&lt;Number&gt;</code> nhưng không vừa <code>List&lt;Integer&gt;</code>, mà trình biên dịch phải tính tới mọi người gọi có thể có.<br>• Đọc ra chỉ được <code>Object</code>: nếu là <code>List&lt;Object&gt;</code> thì bên trong có thể toàn chuỗi. Không ép kiểu thì phép gán lỗi.<br>• <code>new Object()</code> vừa với <code>List&lt;Object&gt;</code> và làm hỏng hai loại kia.<br>Vậy với <code>? super T</code> bạn ghi được <code>T</code> và gần như không đọc được gì; với <code>? extends T</code> thì ngược lại. Người phỏng vấn muốn nghe bạn giải thích cả hai chiều."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-2-reflection-methodhandle",
   "en": "A maintenance tool must call the private method below. Which lookup returns it?<pre><code>class Invoice {\n    private void recalculate() {}\n}\nclass LargeInvoice extends Invoice {}</code></pre>",
   "vi": "Một công cụ bảo trì cần gọi hàm private dưới đây. Lệnh tra nào trả về đúng nó?<pre><code>class Invoice {\n    private void recalculate() {}\n}\nclass LargeInvoice extends Invoice {}</code></pre>",
   "pa": [
    [
     "<code>Invoice.class.getDeclaredMethod(\"recalculate\")</code>",
     "<code>Invoice.class.getDeclaredMethod(\"recalculate\")</code>"
    ],
    [
     "<code>Invoice.class.getMethod(\"recalculate\")</code>",
     "<code>Invoice.class.getMethod(\"recalculate\")</code>"
    ],
    [
     "<code>LargeInvoice.class.getDeclaredMethod(\"recalculate\")</code>",
     "<code>LargeInvoice.class.getDeclaredMethod(\"recalculate\")</code>"
    ],
    [
     "<code>LargeInvoice.class.getMethod(\"recalculate\")</code>",
     "<code>LargeInvoice.class.getMethod(\"recalculate\")</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>getDeclaredMethod</code> searches the class you name and nothing else, but it sees every access level there. You still need <code>setAccessible(true)</code> before invoking.<br>• <code>getMethod</code> finds only <b>public</b> methods, including inherited ones, so it throws <code>NoSuchMethodException</code> for a private one.<br>• <code>LargeInvoice</code> declares nothing itself. <code>getDeclaredMethod</code> does not climb to the parent, and people expect it to because an ordinary call does.<br>• <code>LargeInvoice.class.getMethod</code> fails on both counts: not public, and private members are not inherited.<br>To search a hierarchy, loop with <code>getSuperclass()</code> and call <code>getDeclaredMethod</code> at each level. That is essentially what Spring's <code>ReflectionUtils.findMethod</code> does.",
   "gtVi": "<code>getDeclaredMethod</code> chỉ tìm trong đúng lớp bạn nêu, đổi lại nó thấy mọi mức truy cập ở đó. Trước khi gọi vẫn cần <code>setAccessible(true)</code>.<br>• <code>getMethod</code> chỉ thấy hàm <b>public</b>, kể cả hàm kế thừa, nên gặp hàm private thì ném <code>NoSuchMethodException</code>.<br>• <code>LargeInvoice</code> tự nó không khai báo gì. <code>getDeclaredMethod</code> không leo lên lớp cha, và người ta hay tưởng có vì lời gọi bình thường thì leo.<br>• <code>LargeInvoice.class.getMethod</code> trượt cả hai điều: hàm không public, mà thành viên private thì không được kế thừa.<br>Muốn tìm cả cây kế thừa, lặp với <code>getSuperclass()</code> và gọi <code>getDeclaredMethod</code> ở từng tầng. <code>ReflectionUtils.findMethod</code> của Spring về cơ bản làm như vậy."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-3-annotation-proxy",
   "en": "At startup a scanner calls <code>method.isAnnotationPresent(Audited.class)</code> on every service method. Developers want to write <code>@Audited</code> on methods. Choose TWO changes this declaration needs.<pre><code>@Retention(RetentionPolicy.SOURCE)\n@Target(ElementType.TYPE)\n@interface Audited {}</code></pre>",
   "vi": "Lúc khởi động, một bộ quét gọi <code>method.isAnnotationPresent(Audited.class)</code> trên từng hàm của service. Lập trình viên muốn viết <code>@Audited</code> lên hàm. Chọn HAI thay đổi mà khai báo này cần.<pre><code>@Retention(RetentionPolicy.SOURCE)\n@Target(ElementType.TYPE)\n@interface Audited {}</code></pre>",
   "pa": [
    [
     "Change the retention to <code>RetentionPolicy.RUNTIME</code>",
     "Đổi retention thành <code>RetentionPolicy.RUNTIME</code>"
    ],
    [
     "Change the target to <code>ElementType.METHOD</code>",
     "Đổi target thành <code>ElementType.METHOD</code>"
    ],
    [
     "Change the retention to <code>RetentionPolicy.CLASS</code>",
     "Đổi retention thành <code>RetentionPolicy.CLASS</code>"
    ],
    [
     "Add <code>@Inherited</code> above the two annotations",
     "Thêm <code>@Inherited</code> phía trên hai annotation này"
    ]
   ],
   "so_dung": 2,
   "gtEn": "Two separate gates are closed. <code>@Target</code> decides <b>where</b> the annotation may be written, and <code>TYPE</code> makes <code>@Audited</code> on a method a compile error. <code>@Retention</code> decides <b>how long</b> it survives, and reflection only sees <code>RUNTIME</code>.<br>• <code>CLASS</code> writes the annotation into the class file but the JVM does not expose it to reflection. It is the default when you omit <code>@Retention</code>, which explains many scanners that silently find nothing.<br>• <code>@Inherited</code> only affects annotations on classes, passed down to subclasses. It does nothing for methods.<br>With only the target fixed, everything compiles and the scanner stays quiet. Check that a scanner found at least one method, or this failure goes unnoticed.",
   "gtVi": "Có hai cánh cửa đang đóng. <code>@Target</code> quyết định được viết <b>ở đâu</b>, <code>TYPE</code> khiến <code>@Audited</code> trên hàm thành lỗi biên dịch. <code>@Retention</code> quyết định nó sống <b>bao lâu</b>, mà reflection chỉ thấy <code>RUNTIME</code>.<br>• <code>CLASS</code> ghi annotation vào tệp class nhưng JVM không đưa ra cho reflection. Đây là mặc định khi quên <code>@Retention</code>, nên nhiều bộ quét im lặng không tìm thấy gì.<br>• <code>@Inherited</code> chỉ tác động lên annotation đặt trên lớp, truyền xuống lớp con. Với hàm thì vô tác dụng.<br>Nếu chỉ sửa target thì mọi thứ biên dịch được còn bộ quét vẫn im. Nên kiểm bộ quét tìm thấy ít nhất một hàm, không thì chẳng ai biết nó hỏng."
  },
  {
   "ch": 4,
   "nguon": "jvc-4-3-annotation-proxy",
   "en": "The first call through this logging proxy never returns a price; it ends with a very deep stack trace. <code>realService</code> is the object being wrapped. Which line should replace the <code>return</code>?<pre><code>InvocationHandler handler = (proxy, method, args) -&gt; {\n    log.info(method.getName());\n    return method.invoke(proxy, args);\n};</code></pre>",
   "vi": "Lời gọi đầu tiên qua proxy ghi log này không bao giờ trả về giá mà kết thúc bằng một stack trace rất sâu. <code>realService</code> là đối tượng được bọc. Dòng nào nên thay cho câu <code>return</code>?<pre><code>InvocationHandler handler = (proxy, method, args) -&gt; {\n    log.info(method.getName());\n    return method.invoke(proxy, args);\n};</code></pre>",
   "pa": [
    [
     "<code>return method.invoke(realService, args);</code>",
     "<code>return method.invoke(realService, args);</code>"
    ],
    [
     "<code>return method.invoke(proxy.getClass(), args);</code>",
     "<code>return method.invoke(proxy.getClass(), args);</code>"
    ],
    [
     "<code>return method.invoke(handler, args);</code>",
     "<code>return method.invoke(handler, args);</code>"
    ],
    [
     "<code>return method.invoke(method, args);</code>",
     "<code>return method.invoke(method, args);</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>proxy</code> is the generated object itself. Calling the method on it goes back into this handler, which calls the method on it again, until the stack is full. Invoking on <code>realService</code> leaves the proxy and runs the real code once.<br>• <code>proxy.getClass()</code> passes a <code>Class</code> object as the receiver. <code>invoke</code> rejects it with <code>IllegalArgumentException</code>, since it does not implement the interface.<br>• <code>handler</code> is the interceptor. It implements <code>InvocationHandler</code>, not the service interface, so it is rejected for the same reason.<br>• <code>method</code> describes the call; it cannot be the object the call is made on.<br>Why does the handler receive <code>proxy</code> at all? For the rare case where you must return it, as in a fluent API. Even <code>proxy.toString()</code> inside a log statement causes the same recursion.",
   "gtVi": "<code>proxy</code> chính là đối tượng được sinh ra. Gọi hàm trên nó lại đi vào handler này, handler lại gọi trên nó, cho tới khi đầy stack. Gọi trên <code>realService</code> thì ra khỏi proxy và mã thật chạy đúng một lần.<br>• <code>proxy.getClass()</code> đưa một đối tượng <code>Class</code> làm bên nhận. <code>invoke</code> từ chối bằng <code>IllegalArgumentException</code> vì nó không hiện thực giao diện.<br>• <code>handler</code> là bộ chặn. Nó hiện thực <code>InvocationHandler</code> chứ không phải giao diện của service, nên cũng bị từ chối.<br>• <code>method</code> mô tả lời gọi, không thể là đối tượng nhận lời gọi.<br>Vậy đưa <code>proxy</code> vào handler để làm gì? Cho trường hợp hiếm phải trả về chính nó, như API nối chuỗi. Ngay cả <code>proxy.toString()</code> trong câu log cũng gây đệ quy y hệt."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "ch": 2,
   "nguon": "jvc-2-2-string-ben-trong",
   "points": 4,
   "en": "<p>Notifications show only the beginning of a message. The first version used <code>substring(0, limit)</code> and sometimes cut an emoji in half, so users saw a broken character. Write a version that counts whole Unicode characters.</p><p>Implement <code>static String clip(String text, int limit)</code>:</p><ul><li>A character here means one Unicode <b>code point</b>. <code>\"🚲\"</code> is one, although its <code>length()</code> is 2.</li><li>If <code>text</code> has at most <code>limit</code> code points, return it unchanged.</li><li>Otherwise return the first <code>limit</code> code points followed by one <code>…</code>. The <code>…</code> does not count towards the limit.</li><li><code>text</code> is never <code>null</code> and <code>limit</code> is never negative, but <code>limit</code> can be 0.</li></ul><p><b>Example.</b> <code>clip(\"Go 🚲 now\", 4)</code> returns <code>\"Go 🚲…\"</code>: <code>G</code>, <code>o</code>, the space and the bicycle are four code points, and something was cut. <code>clip(\"Go\", 2)</code> returns <code>\"Go\"</code>, without <code>…</code>, because nothing was cut.</p><p><b>Grading, one point each:</b> counting code points; cutting at the right place inside the string; returning short text untouched; adding <code>…</code> only after a cut. Test <code>limit = 0</code> with an empty string and with a non-empty one: the results differ.</p>",
   "vi": "<p>Thông báo chỉ hiện phần đầu của tin nhắn. Bản đầu tiên dùng <code>substring(0, limit)</code> và đôi khi cắt đôi một biểu tượng, nên người dùng thấy ký tự vỡ. Hãy viết bản đếm theo ký tự Unicode trọn vẹn.</p><p>Viết <code>static String clip(String text, int limit)</code>:</p><ul><li>Một ký tự ở đây là một <b>code point</b> Unicode. <code>\"🚲\"</code> là một, dù <code>length()</code> của nó là 2.</li><li>Nếu <code>text</code> có tối đa <code>limit</code> code point thì trả nguyên chuỗi.</li><li>Ngược lại, trả <code>limit</code> code point đầu tiên rồi thêm một dấu <code>…</code>. Dấu <code>…</code> không tính vào giới hạn.</li><li><code>text</code> không bao giờ là <code>null</code> và <code>limit</code> không âm, nhưng <code>limit</code> có thể bằng 0.</li></ul><p><b>Ví dụ.</b> <code>clip(\"Go 🚲 now\", 4)</code> trả <code>\"Go 🚲…\"</code>: <code>G</code>, <code>o</code>, dấu cách và chiếc xe là bốn code point, và có phần bị cắt. <code>clip(\"Go\", 2)</code> trả <code>\"Go\"</code>, không có <code>…</code>, vì không cắt gì.</p><p><b>Cách chấm, mỗi ý một điểm:</b> đếm theo code point; cắt đúng chỗ trong chuỗi; trả nguyên chuỗi ngắn; chỉ thêm <code>…</code> khi có cắt. Thử <code>limit = 0</code> với chuỗi rỗng và chuỗi có chữ: hai kết quả khác nhau.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    // text, limit",
   "viet": "// clip",
   "chay": "    public static void main(String[] args) throws Exception {\n        for (String text : List.of(\"A🚲B\", \"🚲🚲\", \"ab\", \"\")) {\n            System.out.println(\"[\" + clip(text, 2) + \"] [\" + clip(text, 0) + \"]\");\n        }\n    }\n}",
   "giai": "    static String clip(String text, int limit) {\n        int count = text.codePointCount(0, text.length());\n        if (count <= limit) return text;\n        return text.substring(0, text.offsetByCodePoints(0, limit)) + \"…\";\n    }",
   "ket_qua": "[A🚲…] […]\n[🚲🚲] […]\n[ab] […]\n[] []",
   "rubric": [
    [
     "part1",
     "Count code points",
     "Đếm code point",
     1
    ],
    [
     "part2",
     "Find the UTF-16 boundary",
     "Tìm biên UTF-16",
     1
    ],
    [
     "part3",
     "Keep short text intact",
     "Giữ nguyên chuỗi ngắn",
     1
    ],
    [
     "part4",
     "Mark only truncation",
     "Chỉ đánh dấu khi cắt",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "count <= limit",
     "count < limit"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "text.substring(0, text.offsetByCodePoints(0, limit))",
     "new String(text.codePoints().limit(limit).toArray(), 0, limit)"
    ]
   ]
  },
  {
   "id": "PT1-B",
   "ch": 3,
   "nguon": "jvc-3-3-linkedhashmap-treemap",
   "points": 4,
   "en": "<p>A workshop screen lists the jobs waiting in each lane. Scanners sometimes send the same job twice, and the screen must not jump around between refreshes.</p><p>Implement <code>static Map&lt;String,List&lt;String&gt;&gt; lanes(List&lt;Job&gt; jobs)</code>:</p><ul><li>Group the job IDs by lane.</li><li>Lanes appear in the order in which each lane is <b>first</b> seen in <code>jobs</code>.</li><li>Within a lane, IDs appear in the order in which they are first seen. A repeated ID is ignored.</li><li>The same ID may appear in two different lanes; keep it in both.</li><li>Do not change <code>jobs</code>. Iterating over the returned map must follow the lane order.</li></ul><p><b>Example.</b> For the pairs <code>(B,7) (A,7) (B,2) (B,7)</code> the result prints as <code>{B=[7, 2], A=[7]}</code>. <code>B</code> comes first because it was seen first, not because of the alphabet. The second <code>(B,7)</code> is dropped, while <code>(A,7)</code> stays because it belongs to another lane.</p><p><b>Grading, one point each:</b> grouping; lane order; removing duplicates per lane only; leaving the input alone and keeping the ID order. A plain <code>HashMap</code> may look right for a small sample and still lose the point for order.</p>",
   "vi": "<p>Màn hình ở xưởng liệt kê các việc đang chờ của từng tuyến. Máy quét đôi khi gửi một việc hai lần, và màn hình không được nhảy loạn sau mỗi lần làm mới.</p><p>Viết <code>static Map&lt;String,List&lt;String&gt;&gt; lanes(List&lt;Job&gt; jobs)</code>:</p><ul><li>Gom ID công việc theo tuyến.</li><li>Tuyến xếp theo thứ tự mỗi tuyến được gặp <b>lần đầu</b> trong <code>jobs</code>.</li><li>Trong một tuyến, ID xếp theo thứ tự gặp lần đầu. ID lặp lại thì bỏ qua.</li><li>Một ID có thể nằm ở hai tuyến khác nhau; giữ ở cả hai.</li><li>Không sửa <code>jobs</code>. Duyệt map trả về phải theo đúng thứ tự tuyến.</li></ul><p><b>Ví dụ.</b> Với các cặp <code>(B,7) (A,7) (B,2) (B,7)</code>, kết quả in ra là <code>{B=[7, 2], A=[7]}</code>. <code>B</code> đứng trước vì gặp trước, không phải do bảng chữ cái. Cặp <code>(B,7)</code> thứ hai bị bỏ, còn <code>(A,7)</code> được giữ vì thuộc tuyến khác.</p><p><b>Cách chấm, mỗi ý một điểm:</b> gom nhóm; thứ tự tuyến; chỉ loại trùng trong từng tuyến; giữ nguyên đầu vào và thứ tự ID. Dùng <code>HashMap</code> thường có thể ra đúng với mẫu nhỏ mà vẫn mất điểm phần thứ tự.</p>",
   "cho": "import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.*;\nimport java.util.stream.*;\nclass Main {\n    record Job(String lane, String id) {}",
   "viet": "// lanes",
   "chay": "    public static void main(String[] args) throws Exception {\n        var jobs = List.of(new Job(\"Z\",\"x\"), new Job(\"A\",\"x\"), new Job(\"Z\",\"y\"),\n            new Job(\"Z\",\"x\"), new Job(\"A\",\"b\"), new Job(\"Z\",\"a\"));\n        System.out.println(lanes(jobs));\n        System.out.println(lanes(List.of()));\n        System.out.println(jobs.size());\n    }\n}",
   "giai": "    static Map<String,List<String>> lanes(List<Job> jobs) {\n        var groups = new LinkedHashMap<String,LinkedHashSet<String>>();\n        for (var job : jobs) {\n            groups.computeIfAbsent(job.lane(), key -> new LinkedHashSet<>()).add(job.id());\n        }\n        var result = new LinkedHashMap<String,List<String>>();\n        groups.forEach((lane, ids) -> result.put(lane, List.copyOf(ids)));\n        return result;\n    }",
   "ket_qua": "{Z=[x, y, a], A=[x, b]}\n{}\n6",
   "rubric": [
    [
     "part1",
     "Group by lane",
     "Nhóm theo tuyến",
     1
    ],
    [
     "part2",
     "Keep lane order",
     "Giữ thứ tự tuyến",
     1
    ],
    [
     "part3",
     "Deduplicate locally",
     "Loại trùng trong từng tuyến",
     1
    ],
    [
     "part4",
     "Preserve input and ID order",
     "Giữ đầu vào và thứ tự ID",
     1
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "new LinkedHashMap<String,List<String>>()",
     "new TreeMap<String,List<String>>()"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "new LinkedHashSet<>()",
     "new LinkedHashSet<String>(jobs.size())"
    ]
   ]
  }
 ]
});
