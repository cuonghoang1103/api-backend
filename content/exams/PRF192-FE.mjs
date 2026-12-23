// PRF192 — Programming Fundamentals (C). Real FE multiple-choice papers,
// transcribed from the school's images; answers + bilingual explanations
// authored here, with every code-output answer verified by compiling and
// running the snippet. Auto-generated from the banks in _work/.
export default {
  "course": {
    "courseCode": "PRF192"
  },
  "exams": [
    {
      "kind": "FE",
      "code": "FE-D1",
      "source": "REAL",
      "sortOrder": 0,
      "title": "Đề 1 — SP26 Block 5 Retake Exam|||Đề 1 — Thi lại Block 5 SP26",
      "description": "PRF192 real FE multiple-choice paper (Spring 2026, Block 5 retake), transcribed from the exam images; answers reasoned and code-verified here. (50 questions)|||Đề trắc nghiệm FE thật môn PRF192 (kỳ Xuân 2026, thi lại Block 5), chép từ ảnh đề; đáp án được suy luận và chạy thử mã để kiểm chứng. (50 câu)",
      "durationMinutes": 60,
      "totalPoints": 10,
      "passMark": 4,
      "shuffleQuestions": true,
      "shuffleOptions": false,
      "isPublished": true,
      "instructions": "<div class=\"ml-en\"><p>Choose the best answer for each question. Some questions show C source code — read it carefully, especially operator precedence, integer division and where a loop body actually ends. You can flag questions and come back. The timer auto-submits when it ends.</p></div><div class=\"ml-vi\"><p>Chọn đáp án đúng nhất cho mỗi câu. Một số câu có mã nguồn C — đọc kỹ, nhất là thứ tự ưu tiên toán tử, phép chia nguyên và chỗ thân vòng lặp thực sự kết thúc. Bạn có thể đánh dấu câu để quay lại. Hết giờ hệ thống tự nộp.</p></div>",
      "questions": [
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result when converting  0111 1011 in binary system to decimal system?|||Kết quả khi đổi số nhị phân 0111 1011 sang hệ thập phân là gì?",
          "options": [
            {
              "text": "120|||120"
            },
            {
              "text": "121|||121"
            },
            {
              "text": "122|||122"
            },
            {
              "text": "123|||123"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">0111 1011 = 64+32+16+8+0+2+1 = 123. (Weights: 64·1 + 32·1 + 16·1 + 8·1 + 4·0 + 2·1 + 1·1.)</div><div class=\"ml-vi\">0111 1011 = 64+32+16+8+0+2+1 = 123. (Trọng số: 64·1 + 32·1 + 16·1 + 8·1 + 4·0 + 2·1 + 1·1.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the line <code>scanf(&quot;%d&quot;, &amp;n);</code> do?|||Dòng lệnh <code>scanf(&quot;%d&quot;, &amp;n);</code> làm gì?",
          "options": [
            {
              "text": "Assign value to n|||Gán giá trị cho n"
            },
            {
              "text": "Print n|||In n ra màn hình"
            },
            {
              "text": "Read an integer input|||Đọc một số nguyên nhập vào"
            },
            {
              "text": "Declare n|||Khai báo n"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">scanf reads formatted input from the keyboard. <code>%d</code> reads an integer and <code>&amp;n</code> gives the address where it is stored. Declaring n happened earlier; scanf only reads.</div><div class=\"ml-vi\">scanf đọc dữ liệu nhập theo định dạng từ bàn phím. <code>%d</code> đọc một số nguyên, còn <code>&amp;n</code> là địa chỉ nơi lưu giá trị. Việc khai báo n đã làm trước đó; scanf chỉ đọc.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Given the variable arr declared as follow<pre><code>char arr[16];</code></pre>What is the maximum number of characters you can store in arr to represent a null-terminated string?|||Cho biến arr được khai báo như sau<pre><code>char arr[16];</code></pre>Số ký tự tối đa có thể lưu trong arr để biểu diễn một chuỗi kết thúc bằng ký tự NULL là bao nhiêu?",
          "options": [
            {
              "text": "13|||13"
            },
            {
              "text": "14|||14"
            },
            {
              "text": "15|||15"
            },
            {
              "text": "16|||16"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">A C string always ends with the terminator <code>&#x27;\\0&#x27;</code>, which occupies one slot. With 16 slots, 15 are left for real characters.</div><div class=\"ml-vi\">Chuỗi trong C luôn kết thúc bằng ký tự <code>&#x27;\\0&#x27;</code>, chiếm 1 ô. Mảng 16 ô nên chỉ còn 15 ô cho ký tự thật.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the numeric code of the NULL character?|||Mã số của ký tự NULL là bao nhiêu?",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "-1|||-1"
            },
            {
              "text": "32|||32"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The null character <code>&#x27;\\0&#x27;</code> has ASCII code 0. (32 is the space character.)</div><div class=\"ml-vi\">Ký tự null <code>&#x27;\\0&#x27;</code> có mã ASCII bằng 0. (32 là mã của dấu cách.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Given the following code snippet:<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int a = 5;\n    {\n        int b = 10;\n        printf(&quot;%d &quot;, a);\n    }\n    // Uncommenting the line of code below will be a compilation error.\n    // printf(&quot;%d&quot;, b);\n    return 0;\n}</code></pre>Which of the following best describes the scope of a variable declared inside a block in C?|||Cho đoạn mã sau:<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int a = 5;\n    {\n        int b = 10;\n        printf(&quot;%d &quot;, a);\n    }\n    // Bỏ chú thích dòng dưới sẽ gây lỗi biên dịch.\n    // printf(&quot;%d&quot;, b);\n    return 0;\n}</code></pre>Phát biểu nào mô tả ĐÚNG NHẤT phạm vi của biến khai báo bên trong một khối lệnh trong C?",
          "options": [
            {
              "text": "The variable b can be accessed only inside the inner block where it's declared.|||Biến b chỉ truy cập được bên trong khối lệnh nơi nó được khai báo."
            },
            {
              "text": "The variable b can be accessed anywhere within main() after its declaration.|||Biến b truy cập được ở bất kỳ đâu trong main() sau khi khai báo."
            },
            {
              "text": "Both variables a and b can be accessed inside the inner block.|||Cả hai biến a và b đều truy cập được bên trong khối lệnh trong."
            },
            {
              "text": "The variable b can be accessed globally throughout the program.|||Biến b truy cập được toàn cục trong cả chương trình."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A variable declared inside <code>{ }</code> is a block-local variable: it is created when the block is entered and destroyed when the block ends. So b only exists inside the inner block — that is why the commented printf would not compile. Note that option C is a trap: a IS visible inside the inner block, but b is not visible outside it, so C is not the statement being asked for.</div><div class=\"ml-vi\">Biến khai báo bên trong <code>{ }</code> là biến cục bộ của khối: nó được tạo khi vào khối và bị huỷ khi kết thúc khối. Vì vậy b chỉ tồn tại trong khối trong — đó là lý do dòng printf bị chú thích sẽ không biên dịch được. Lưu ý phương án C là bẫy: a THỰC SỰ thấy được trong khối trong, nhưng b không thấy được bên ngoài, nên C không phải phát biểu đang hỏi.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the size of the char data type in bytes?|||Kiểu dữ liệu char chiếm bao nhiêu byte?",
          "options": [
            {
              "text": "1 byte|||1 byte"
            },
            {
              "text": "2 bytes|||2 byte"
            },
            {
              "text": "4 bytes|||4 byte"
            },
            {
              "text": "It depends on the system|||Tuỳ hệ thống"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">By definition <code>sizeof(char) == 1</code> in C — always exactly one byte, on every platform.</div><div class=\"ml-vi\">Theo định nghĩa của C, <code>sizeof(char) == 1</code> — luôn đúng 1 byte trên mọi nền tảng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following program display?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int x[] = {1, 2, 3, 4, 5};\n    int y = 1;\n    printf(&quot;%d&quot;, x[y]);\n\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int x[] = {1, 2, 3, 4, 5};\n    int y = 1;\n    printf(&quot;%d&quot;, x[y]);\n\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "2|||2"
            },
            {
              "text": "3|||3"
            },
            {
              "text": "4|||4"
            },
            {
              "text": "An error will be raised.|||Chương trình báo lỗi."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Array indexes start at 0, so <code>x[1]</code> is the second element = 2. (Verified by running the code.)</div><div class=\"ml-vi\">Chỉ số mảng bắt đầu từ 0 nên <code>x[1]</code> là phần tử thứ hai = 2. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does this code do?<pre><code>char names[10][31];\ngets(names[0]);</code></pre>|||Đoạn mã sau làm gì?<pre><code>char names[10][31];\ngets(names[0]);</code></pre>",
          "options": [
            {
              "text": "Takes a line of input into names[0]|||Đọc một dòng nhập vào names[0]"
            },
            {
              "text": "Takes input into all 10 strings|||Đọc dữ liệu vào cả 10 chuỗi"
            },
            {
              "text": "Fails to compile|||Không biên dịch được"
            },
            {
              "text": "Only stores 1 character|||Chỉ lưu được 1 ký tự"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>names</code> is an array of 10 strings, each up to 30 characters + terminator. <code>names[0]</code> is the first string, so gets() reads one whole line into it. (gets is unsafe and removed from modern C — fgets is the correct replacement — but the exam asks what the code does.)</div><div class=\"ml-vi\"><code>names</code> là mảng 10 chuỗi, mỗi chuỗi tối đa 30 ký tự + ký tự kết thúc. <code>names[0]</code> là chuỗi đầu tiên nên gets() đọc trọn một dòng vào đó. (gets không an toàn và đã bị loại khỏi C hiện đại — nên dùng fgets — nhưng đề chỉ hỏi đoạn mã làm gì.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the <code>&#x27;\\0&#x27;</code> character in a string represent?|||Ký tự <code>&#x27;\\0&#x27;</code> trong một chuỗi biểu diễn điều gì?",
          "options": [
            {
              "text": "The null terminator in C strings|||Ký tự kết thúc chuỗi trong C"
            },
            {
              "text": "A whitespace character|||Một ký tự khoảng trắng"
            },
            {
              "text": "A printable character|||Một ký tự in được"
            },
            {
              "text": "A NULL pointer value|||Giá trị con trỏ NULL"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>&#x27;\\0&#x27;</code> (code 0) marks the end of a C string. It is a character, not a pointer — do not confuse it with <code>NULL</code>.</div><div class=\"ml-vi\"><code>&#x27;\\0&#x27;</code> (mã 0) đánh dấu kết thúc chuỗi trong C. Nó là một KÝ TỰ chứ không phải con trỏ — đừng nhầm với <code>NULL</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Using DeMorgan's Law, how would you correctly negate the condition <code>(x &gt;= 10 &amp;&amp; x &lt;= 20)</code>?|||Dùng định luật De Morgan, phủ định ĐÚNG của điều kiện <code>(x &gt;= 10 &amp;&amp; x &lt;= 20)</code> là gì?",
          "options": [
            {
              "text": "<code>(x &lt; 10 || x &gt; 20)</code>|||<code>(x &lt; 10 || x &gt; 20)</code>"
            },
            {
              "text": "<code>(x &gt; 10 &amp;&amp; x &lt; 20)</code>|||<code>(x &gt; 10 &amp;&amp; x &lt; 20)</code>"
            },
            {
              "text": "<code>(x &lt; 10 &amp;&amp; x &gt; 20)</code>|||<code>(x &lt; 10 &amp;&amp; x &gt; 20)</code>"
            },
            {
              "text": "<code>!(x &gt;= 10 || x &lt;= 20)</code>|||<code>!(x &gt;= 10 || x &lt;= 20)</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">De Morgan: <code>!(A &amp;&amp; B)</code> becomes <code>!A || !B</code>. Here <code>!(x &gt;= 10)</code> is <code>x &lt; 10</code> and <code>!(x &lt;= 20)</code> is <code>x &gt; 20</code>, joined by OR. Option C is impossible (no x is both < 10 and > 20).</div><div class=\"ml-vi\">De Morgan: <code>!(A &amp;&amp; B)</code> thành <code>!A || !B</code>. Ở đây <code>!(x &gt;= 10)</code> là <code>x &lt; 10</code> và <code>!(x &lt;= 20)</code> là <code>x &gt; 20</code>, nối bằng OR. Phương án C là vô lý (không x nào vừa < 10 vừa > 20).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which is the correct syntax for a for loop in C?|||Cú pháp ĐÚNG của vòng lặp for trong C là gì?",
          "options": [
            {
              "text": "<code>for (initialization, condition, increment) { statements; }</code>|||<code>for (initialization, condition, increment) { statements; }</code>"
            },
            {
              "text": "<code>for { initialization; condition; increment; } (statements;)</code>|||<code>for { initialization; condition; increment; } (statements;)</code>"
            },
            {
              "text": "<code>for (initialization; condition; increment) { statements; }</code>|||<code>for (initialization; condition; increment) { statements; }</code>"
            },
            {
              "text": "<code>for: (initialization; condition; increment) { statements; }</code>|||<code>for: (initialization; condition; increment) { statements; }</code>"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">The three parts of a for header are separated by SEMICOLONS inside parentheses, and the body follows in braces. Commas (option A) would make it a single comma-expression, not three clauses.</div><div class=\"ml-vi\">Ba thành phần trong đầu vòng for được ngăn cách bằng DẤU CHẤM PHẨY trong ngoặc tròn, thân vòng lặp đặt trong ngoặc nhọn. Dùng dấu phẩy (phương án A) sẽ thành một biểu thức phẩy chứ không phải ba mệnh đề.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How to declare a variable in C language?|||Khai báo một biến trong ngôn ngữ C như thế nào?",
          "options": [
            {
              "text": "All variables must be declared before we use them in C program.|||Mọi biến phải được khai báo trước khi sử dụng trong chương trình C."
            },
            {
              "text": "To declare a variable you specify its name and data type it can store.|||Để khai báo một biến, bạn chỉ ra tên biến và kiểu dữ liệu nó lưu trữ."
            },
            {
              "text": "All variable are always stored on the stack.|||Mọi biến luôn được lưu trên vùng nhớ stack."
            },
            {
              "text": "Reading a value from keyboard or other device with a OUT statement|||Đọc một giá trị từ bàn phím hoặc thiết bị khác bằng lệnh OUT"
            },
            {
              "text": "The scope of a variable is the range of program statements that can't access that variable.|||Phạm vi của biến là tập các câu lệnh KHÔNG truy cập được biến đó."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The question asks HOW to declare: a declaration is written as <code>&lt;type&gt; &lt;name&gt;;</code> — you state the data type and the name. Option A is a true rule about C but it does not describe how to declare; C is false (globals/statics live in static storage); D describes input, not declaration; E inverts the definition of scope.</div><div class=\"ml-vi\">Câu hỏi hỏi CÁCH khai báo: một khai báo viết dạng <code>&lt;kiểu&gt; &lt;tên&gt;;</code> — nêu kiểu dữ liệu và tên biến. Phương án A là một quy tắc đúng của C nhưng không mô tả cách khai báo; C sai (biến toàn cục/static nằm ở vùng nhớ tĩnh); D mô tả việc nhập dữ liệu; E định nghĩa ngược về phạm vi biến.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int x = 0;\n    if (x == 0)\n        printf(&quot;Hi&quot;);\n    else\n        printf(&quot;How are you&quot;);\n        printf(&quot;Hello&quot;);\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int x = 0;\n    if (x == 0)\n        printf(&quot;Hi&quot;);\n    else\n        printf(&quot;How are you&quot;);\n        printf(&quot;Hello&quot;);\n}</code></pre>",
          "options": [
            {
              "text": "Hi|||Hi"
            },
            {
              "text": "How are you|||How are you"
            },
            {
              "text": "Hello|||Hello"
            },
            {
              "text": "HiHello|||HiHello"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">Indentation does not create a block in C. Without braces, the else owns ONLY <code>printf(&quot;How are you&quot;);</code>. The last <code>printf(&quot;Hello&quot;);</code> is outside the if/else and always runs. x == 0 is true → prints \"Hi\", then \"Hello\" → HiHello. (Verified by running the code.)</div><div class=\"ml-vi\">Thụt lề KHÔNG tạo ra khối lệnh trong C. Không có ngoặc nhọn thì else chỉ bao gồm <code>printf(&quot;How are you&quot;);</code>. Lệnh <code>printf(&quot;Hello&quot;);</code> cuối nằm ngoài if/else nên luôn chạy. x == 0 đúng → in \"Hi\", rồi \"Hello\" → HiHello. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which is incorrect statement in C programming?|||Phát biểu nào SAI trong lập trình C?",
          "options": [
            {
              "text": "#define is a preprocessor command often used to introduce named constants|||#define là chỉ thị tiền xử lý thường dùng để đặt hằng số có tên"
            },
            {
              "text": "double and goto are keyword for declaring data type.|||double và goto là từ khoá dùng để khai báo kiểu dữ liệu."
            },
            {
              "text": "return 0; is normally the last statement in main()|||return 0; thường là câu lệnh cuối cùng trong main()"
            },
            {
              "text": "The file stdio.h is the library where the compiler finds scanf().|||Tệp stdio.h là thư viện nơi trình biên dịch tìm thấy scanf()."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>double</code> is indeed a data type, but <code>goto</code> is a jump statement, not a data type — so B is the false statement. A, C and D are all correct.</div><div class=\"ml-vi\"><code>double</code> đúng là một kiểu dữ liệu, nhưng <code>goto</code> là câu lệnh nhảy chứ không phải kiểu dữ liệu — nên B là phát biểu sai. A, C và D đều đúng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does this code print?<pre><code>int n = 30, m = 5;\nfloat x = 3.5F, y = 8.12F;\nprintf(&quot;%d, %d\\n&quot;, (n &lt; m || x &gt;= y), !(x &gt; y));</code></pre>|||Đoạn mã sau in ra gì?<pre><code>int n = 30, m = 5;\nfloat x = 3.5F, y = 8.12F;\nprintf(&quot;%d, %d\\n&quot;, (n &lt; m || x &gt;= y), !(x &gt; y));</code></pre>",
          "options": [
            {
              "text": "1, 0|||1, 0"
            },
            {
              "text": "0, 1|||0, 1"
            },
            {
              "text": "1, 1|||1, 1"
            },
            {
              "text": "0, 0|||0, 0"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">First value: n &lt; m is 30 &lt; 5 = 0 and x &gt;= y is 3.5 &gt;= 8.12 = 0, so 0 || 0 = 0. Second value: x &gt; y is 3.5 &gt; 8.12 = 0, so !0 = 1. Output \"0, 1\". (Verified by running the code.)</div><div class=\"ml-vi\">Giá trị đầu: n &lt; m là 30 &lt; 5 = 0 và x &gt;= y là 3.5 &gt;= 8.12 = 0, nên 0 || 0 = 0. Giá trị sau: x &gt; y là 3.5 &gt; 8.12 = 0, nên !0 = 1. Kết quả \"0, 1\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code?<pre><code>int a = 10, b = 20;\nprintf(&quot;%d&quot;, (a &gt; 5 &amp;&amp; b &lt; 25));</code></pre>|||Đoạn mã sau in ra gì?<pre><code>int a = 10, b = 20;\nprintf(&quot;%d&quot;, (a &gt; 5 &amp;&amp; b &lt; 25));</code></pre>",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "10|||10"
            },
            {
              "text": "20|||20"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">a &gt; 5 is true and b &lt; 25 is true, so the AND is true. In C a true relational expression evaluates to the int value 1.</div><div class=\"ml-vi\">a &gt; 5 đúng và b &lt; 25 đúng nên phép AND đúng. Trong C, biểu thức quan hệ đúng có giá trị nguyên là 1.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will the following program print?<pre><code>#include &lt;stdio.h&gt;\n\nint main()\n{\n  int x = 5, y = 10;\n\n    while(x++ &lt; y--)\n    {\n        printf(&quot;%d %d\\n&quot;, x, y);\n    }\n\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\n\nint main()\n{\n  int x = 5, y = 10;\n\n    while(x++ &lt; y--)\n    {\n        printf(&quot;%d %d\\n&quot;, x, y);\n    }\n\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "2 5<br>3 4<br>4 3|||2 5<br>3 4<br>4 3"
            },
            {
              "text": "6 9<br>7 8<br>8 7|||6 9<br>7 8<br>8 7"
            },
            {
              "text": "5 10<br>7 8<br>8 7|||5 10<br>7 8<br>8 7"
            },
            {
              "text": "6 9<br>2 2<br>8 7|||6 9<br>2 2<br>8 7"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">Post-increment compares the OLD values, then updates. Pass 1: compare 5 &lt; 10 (true) → x=6, y=9 → prints \"6 9\". Pass 2: compare 6 &lt; 9 (true) → x=7, y=8 → \"7 8\". Pass 3: compare 7 &lt; 8 (true) → x=8, y=7 → \"8 7\". Pass 4: compare 8 &lt; 7 (false) → loop ends. (Verified by running the code.)</div><div class=\"ml-vi\">Toán tử tăng sau so sánh giá trị CŨ rồi mới cập nhật. Lượt 1: so 5 &lt; 10 (đúng) → x=6, y=9 → in \"6 9\". Lượt 2: so 6 &lt; 9 (đúng) → x=7, y=8 → \"7 8\". Lượt 3: so 7 &lt; 8 (đúng) → x=8, y=7 → \"8 7\". Lượt 4: so 8 &lt; 7 (sai) → thoát vòng lặp. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the main purpose of a module in programming?|||Mục đích chính của một module trong lập trình là gì?",
          "options": [
            {
              "text": "To carry out a specific function and may be used alone or combined with other modules to create a program|||Thực hiện một chức năng cụ thể, có thể dùng riêng lẻ hoặc kết hợp với các module khác để tạo thành chương trình"
            },
            {
              "text": "To store data in a database|||Lưu trữ dữ liệu trong cơ sở dữ liệu"
            },
            {
              "text": "To handle user input exclusively|||Chỉ để xử lý dữ liệu người dùng nhập"
            },
            {
              "text": "To perform arithmetic calculations only|||Chỉ để thực hiện các phép tính số học"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A module (in C: a function or a .c/.h pair) is a self-contained unit that performs one specific job and can be reused and combined. The other options describe only narrow special cases.</div><div class=\"ml-vi\">Module (trong C là một hàm, hoặc cặp file .c/.h) là một đơn vị độc lập thực hiện một nhiệm vụ cụ thể, có thể tái sử dụng và ghép nối. Các phương án còn lại chỉ là trường hợp hẹp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following switch statement will correctly compute the result for the expression 5 * 4?<pre><code>double result;\nchar op = &#x27;*&#x27;;\nint num1 = 5, num2 = 4;\nswitch (op) {\n    case &#x27;+&#x27;: result = num1 + num2; break;\n    case &#x27;-&#x27;: result = num1 - num2; break;\n    case &#x27;*&#x27;: result = num1 * num2; break;\n    case &#x27;/&#x27;: if (num2 != 0) result = num1 / num2; break;\n    default: printf(&quot;Invalid Operator&quot;);\n}\nprintf(&quot;%d&quot;, result);</code></pre>|||Đoạn switch sau in ra kết quả nào cho biểu thức 5 * 4?<pre><code>double result;\nchar op = &#x27;*&#x27;;\nint num1 = 5, num2 = 4;\nswitch (op) {\n    case &#x27;+&#x27;: result = num1 + num2; break;\n    case &#x27;-&#x27;: result = num1 - num2; break;\n    case &#x27;*&#x27;: result = num1 * num2; break;\n    case &#x27;/&#x27;: if (num2 != 0) result = num1 / num2; break;\n    default: printf(&quot;Invalid Operator&quot;);\n}\nprintf(&quot;%d&quot;, result);</code></pre>",
          "options": [
            {
              "text": "20|||20"
            },
            {
              "text": "9|||9"
            },
            {
              "text": "1.25|||1.25"
            },
            {
              "text": "0|||0"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">The switch itself is fine: result becomes 20.0. The bug is the last line — <code>%d</code> is the specifier for int, but result is a <code>double</code>. The mismatch is undefined behaviour: printf reads an integer register that never received the value, and the program prints 0, not 20. The correct specifier would be <code>%f</code> (or <code>%.0f</code>). Verified by compiling and running this exact code.</div><div class=\"ml-vi\">Bản thân switch không sai: result nhận giá trị 20.0. Lỗi nằm ở dòng cuối — <code>%d</code> là định dạng cho số nguyên, trong khi result là <code>double</code>. Sai định dạng gây hành vi không xác định: printf đọc thanh ghi số nguyên vốn không hề chứa giá trị, và chương trình in ra 0 chứ không phải 20. Định dạng đúng phải là <code>%f</code> (hoặc <code>%.0f</code>). Đã biên dịch và chạy đúng đoạn mã này để kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following about the switch case statement is true?|||Phát biểu nào về câu lệnh switch case là ĐÚNG?",
          "options": [
            {
              "text": "It can only be used with integer or character type expressions.|||Chỉ dùng được với biểu thức kiểu số nguyên hoặc ký tự."
            },
            {
              "text": "It can be used with any data type.|||Dùng được với mọi kiểu dữ liệu."
            },
            {
              "text": "It can only be used in functions.|||Chỉ dùng được bên trong hàm."
            },
            {
              "text": "It can only have one case statement inside.|||Bên trong chỉ được có một nhãn case."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The controlling expression of a switch must have integer type — <code>int</code>, <code>char</code>, <code>enum</code> and other integer types. Floating-point values and strings are NOT allowed, which rules out B. C and D are simply false.</div><div class=\"ml-vi\">Biểu thức điều khiển của switch phải có kiểu nguyên — <code>int</code>, <code>char</code>, <code>enum</code> và các kiểu nguyên khác. KHÔNG dùng được với số thực hay chuỗi, nên B sai. C và D đều sai.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include &lt;stdio.h&gt;\nint  main()\n{\n        int x=7;\n        for(;x&gt;3;)\n          printf(&quot;Yes&quot;);\n          x--;\n    return 0;\n}</code></pre>|||Đoạn mã sau chạy ra kết quả gì?<pre><code>#include &lt;stdio.h&gt;\nint  main()\n{\n        int x=7;\n        for(;x&gt;3;)\n          printf(&quot;Yes&quot;);\n          x--;\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "Infinite loop|||Vòng lặp vô hạn"
            },
            {
              "text": "Compile time error|||Lỗi biên dịch"
            },
            {
              "text": "YesYesYesYes|||YesYesYesYes"
            },
            {
              "text": "Yes|||Yes"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The for header has no increment part, and the body — with no braces — is only <code>printf(&quot;Yes&quot;);</code>. The <code>x--;</code> is indented to look like part of the loop but is OUTSIDE it, so x stays 7 forever and <code>x &gt; 3</code> is always true → infinite loop.</div><div class=\"ml-vi\">Đầu vòng for không có phần tăng, và thân vòng — do không có ngoặc nhọn — chỉ là <code>printf(&quot;Yes&quot;);</code>. Lệnh <code>x--;</code> được thụt lề trông như thuộc vòng lặp nhưng thực tế nằm NGOÀI, nên x luôn bằng 7 và <code>x &gt; 3</code> luôn đúng → lặp vô hạn.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will happen if the condition in a while loop is initially false?|||Điều gì xảy ra nếu điều kiện của vòng while sai ngay từ đầu?",
          "options": [
            {
              "text": "The loop is skipped entirely.|||Vòng lặp bị bỏ qua hoàn toàn."
            },
            {
              "text": "The loop executes indefinitely.|||Vòng lặp chạy vô hạn."
            },
            {
              "text": "The loop executes once and then terminates.|||Vòng lặp chạy đúng một lần rồi kết thúc."
            },
            {
              "text": "An error occurs.|||Chương trình báo lỗi."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A <code>while</code> loop tests its condition BEFORE each pass, so a false condition means the body never runs. (Only <code>do...while</code> guarantees at least one pass — that is option C's case.)</div><div class=\"ml-vi\">Vòng <code>while</code> kiểm tra điều kiện TRƯỚC mỗi lượt, nên điều kiện sai ngay từ đầu thì thân vòng không chạy lần nào. (Chỉ <code>do...while</code> mới đảm bảo chạy ít nhất một lần — đó là trường hợp của phương án C.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the purpose of the function <code>void atoi (const char*)</code>?|||Hàm <code>void atoi (const char*)</code> dùng để làm gì?",
          "options": [
            {
              "text": "Converts a string to an integer|||Chuyển một chuỗi thành số nguyên"
            },
            {
              "text": "Converts an integer to a string|||Chuyển một số nguyên thành chuỗi"
            },
            {
              "text": "Copy a string|||Sao chép một chuỗi"
            },
            {
              "text": "Converts a string to a number|||Chuyển một chuỗi thành số"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The name says it: atoi = \"ASCII to integer\". It parses a string such as \"123\" and returns the int 123. Option D is deliberately vague — \"a number\" would be <code>atof</code> for a floating-point value; atoi returns specifically an integer.</div><div class=\"ml-vi\">Chính cái tên đã nói lên: atoi = \"ASCII to integer\". Hàm phân tích chuỗi như \"123\" và trả về số nguyên 123. Phương án D cố tình mơ hồ — \"một số\" (số thực) là việc của <code>atof</code>; atoi trả về đúng kiểu số nguyên.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which library in C is used for mathematical calculations?|||Thư viện nào trong C dùng cho các phép tính toán học?",
          "options": [
            {
              "text": "math.h|||math.h"
            },
            {
              "text": "stdlib.h|||stdlib.h"
            },
            {
              "text": "time.h|||time.h"
            },
            {
              "text": "ctype.h|||ctype.h"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>math.h</code> declares sqrt, pow, sin, cos, fabs, ceil, floor… <code>stdlib.h</code> is general utilities (malloc, atoi, rand), <code>time.h</code> is dates/time, <code>ctype.h</code> is character classification.</div><div class=\"ml-vi\"><code>math.h</code> khai báo sqrt, pow, sin, cos, fabs, ceil, floor… <code>stdlib.h</code> là tiện ích chung (malloc, atoi, rand), <code>time.h</code> về thời gian, <code>ctype.h</code> phân loại ký tự.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which follows the function used to remove the keyboard buffer?|||Hàm nào dùng để xoá bộ đệm bàn phím?",
          "options": [
            {
              "text": "fflush()|||fflush()"
            },
            {
              "text": "clearbuffer()|||clearbuffer()"
            },
            {
              "text": "clear input()|||clear input()"
            },
            {
              "text": "clrscr()|||clrscr()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fflush(stdin)</code> is the form taught in this course for clearing the input buffer (typically after a scanf leaves a newline behind). <code>clrscr()</code> clears the SCREEN, not the buffer; the other two do not exist.</div><div class=\"ml-vi\"><code>fflush(stdin)</code> là cách được dạy trong môn này để xoá bộ đệm nhập (thường dùng sau scanf còn sót ký tự xuống dòng). <code>clrscr()</code> xoá MÀN HÌNH chứ không phải bộ đệm; hai hàm còn lại không tồn tại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be printed when the following program is executed?<pre><code>#include &lt;stdio.h&gt;\n\nint f(int a, int b, int c) {\n    int t = 2*(a+b-c)/5;\n    return t;\n}\n\nint main() {\n    int x = 5, y = 6, z = 7;\n    int t = 3*f(y,x,z);\n    printf(&quot;%d&quot;, t);\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\n\nint f(int a, int b, int c) {\n    int t = 2*(a+b-c)/5;\n    return t;\n}\n\nint main() {\n    int x = 5, y = 6, z = 7;\n    int t = 3*f(y,x,z);\n    printf(&quot;%d&quot;, t);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "3|||3"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "8|||8"
            },
            {
              "text": "2|||2"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Watch the argument order: <code>f(y,x,z)</code> means a=6, b=5, c=7. Then t = 2*(6+5-7)/5 = 2*4/5 = 8/5 = 1 by INTEGER division (the remainder is discarded). Back in main: 3*1 = 3. (Verified by running the code.)</div><div class=\"ml-vi\">Chú ý thứ tự đối số: <code>f(y,x,z)</code> nghĩa là a=6, b=5, c=7. Khi đó t = 2*(6+5-7)/5 = 2*4/5 = 8/5 = 1 do chia NGUYÊN (bỏ phần dư). Trở lại main: 3*1 = 3. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which library contains the abs() function?|||Thư viện nào chứa hàm abs()?",
          "options": [
            {
              "text": "time.h|||time.h"
            },
            {
              "text": "conio.h|||conio.h"
            },
            {
              "text": "math.h|||math.h"
            },
            {
              "text": "stdlib.h|||stdlib.h"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><code>abs()</code> (absolute value of an INT) is declared in <code>stdlib.h</code>. The floating-point version <code>fabs()</code> is the one in <code>math.h</code> — that is the trap in this question.</div><div class=\"ml-vi\"><code>abs()</code> (trị tuyệt đối của số NGUYÊN) được khai báo trong <code>stdlib.h</code>. Bản dành cho số thực là <code>fabs()</code> mới nằm trong <code>math.h</code> — đó chính là bẫy của câu này.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is incorrect about function prototype?|||Nguyên mẫu hàm nào SAI?",
          "options": [
            {
              "text": "<code>void printSum(int* a, int b);</code>|||<code>void printSum(int* a, int b);</code>"
            },
            {
              "text": "<code>int printSum(int* a, int b);</code>|||<code>int printSum(int* a, int b);</code>"
            },
            {
              "text": "<code>int printSum(int a, b);</code>|||<code>int printSum(int a, b);</code>"
            },
            {
              "text": "<code>int* printSum(int* a, int b);</code>|||<code>int* printSum(int* a, int b);</code>"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">In C every parameter needs its OWN type. In option C the second parameter <code>b</code> has no type, so it is invalid — you must write <code>int a, int b</code>. The other three prototypes are all legal (they differ only in return type).</div><div class=\"ml-vi\">Trong C, mỗi tham số phải có kiểu RIÊNG. Ở phương án C, tham số thứ hai <code>b</code> không có kiểu nên sai — phải viết <code>int a, int b</code>. Ba nguyên mẫu còn lại đều hợp lệ (chỉ khác kiểu trả về).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "In the C language, which method is used when a function receives a copy of the argument's value, ensuring that changes inside the function do not affect the original variable?|||Trong ngôn ngữ C, cách truyền tham số nào khiến hàm nhận một BẢN SAO giá trị của đối số, đảm bảo thay đổi bên trong hàm không ảnh hưởng biến gốc?",
          "options": [
            {
              "text": "Pass by value|||Truyền theo giá trị (Pass by value)"
            },
            {
              "text": "Pass by reference|||Truyền theo tham chiếu (Pass by reference)"
            },
            {
              "text": "Pass by address|||Truyền theo địa chỉ (Pass by address)"
            },
            {
              "text": "Pass by pointer|||Truyền theo con trỏ (Pass by pointer)"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Pass by value copies the argument into the parameter, so the original is untouched. Passing an address/pointer (options C and D) is exactly the technique you use when you DO want the function to modify the caller's variable. (True pass-by-reference does not exist in C — that is C++.)</div><div class=\"ml-vi\">Truyền theo giá trị sao chép đối số vào tham số nên biến gốc không đổi. Truyền địa chỉ/con trỏ (phương án C và D) chính là kỹ thuật dùng khi bạn MUỐN hàm sửa được biến của nơi gọi. (C không có tham chiếu thật sự — đó là của C++.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the value of variable a after executing the following lines of codes:<pre><code>int a = 0;\nchar line1[] = &quot;Hi&quot;;\nchar line2[] = &quot;Hello&quot;;\na = strcmp(line1, line2);</code></pre>|||Giá trị của biến a sau khi chạy các dòng sau là gì:<pre><code>int a = 0;\nchar line1[] = &quot;Hi&quot;;\nchar line2[] = &quot;Hello&quot;;\na = strcmp(line1, line2);</code></pre>",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "A positive value|||Một giá trị dương"
            },
            {
              "text": "A negative value|||Một giá trị âm"
            },
            {
              "text": "NAN|||NAN"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">strcmp compares character by character. The first characters match ('H'), the second differ: 'i' (105) vs 'e' (101). Since 105 &gt; 101, strcmp returns a positive number (4 on this compiler). Verified by running the code.</div><div class=\"ml-vi\">strcmp so sánh từng ký tự. Ký tự đầu giống nhau ('H'), ký tự thứ hai khác: 'i' (105) so với 'e' (101). Vì 105 &gt; 101 nên strcmp trả về số dương (bằng 4 trên trình biên dịch này). Đã chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the correct way to ensure a different sequence of random numbers in each program run?|||Cách ĐÚNG để mỗi lần chạy chương trình cho một dãy số ngẫu nhiên khác nhau là gì?",
          "options": [
            {
              "text": "<code>rand(time(0));</code>|||<code>rand(time(0));</code>"
            },
            {
              "text": "<code>srand(time(NULL));</code>|||<code>srand(time(NULL));</code>"
            },
            {
              "text": "<code>srand();</code>|||<code>srand();</code>"
            },
            {
              "text": "<code>randomize();</code>|||<code>randomize();</code>"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>srand()</code> seeds the generator and <code>time(NULL)</code> gives a value that changes every second, so each run starts from a different seed. <code>rand()</code> takes no argument (option A is wrong), <code>srand()</code> requires one (option C is wrong), and <code>randomize()</code> is a non-standard Turbo C function.</div><div class=\"ml-vi\"><code>srand()</code> gieo hạt cho bộ sinh số, còn <code>time(NULL)</code> cho giá trị thay đổi từng giây nên mỗi lần chạy bắt đầu từ một hạt khác nhau. <code>rand()</code> không nhận đối số (phương án A sai), <code>srand()</code> bắt buộc phải có đối số (phương án C sai), còn <code>randomize()</code> là hàm không chuẩn của Turbo C.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is an array in C programming?|||Mảng trong lập trình C là gì?",
          "options": [
            {
              "text": "A collection of elements of the same data type stored in contiguous memory locations.|||Một tập hợp các phần tử CÙNG kiểu dữ liệu, lưu ở các ô nhớ LIÊN TIẾP nhau."
            },
            {
              "text": "A single variable that holds multiple values of different data types.|||Một biến đơn lưu nhiều giá trị thuộc các kiểu dữ liệu khác nhau."
            },
            {
              "text": "A pointer to a single element in memory|||Một con trỏ tới một phần tử đơn lẻ trong bộ nhớ"
            },
            {
              "text": "A function that performs mathematical calculations.|||Một hàm thực hiện các phép tính toán học."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Two properties define a C array: all elements share ONE data type, and they sit in CONTIGUOUS memory — which is exactly why <code>a[i]</code> can be computed as an offset from the base address. Mixed types (option B) would be a <code>struct</code>.</div><div class=\"ml-vi\">Hai đặc điểm định nghĩa mảng trong C: mọi phần tử CÙNG MỘT kiểu dữ liệu, và chúng nằm LIỀN KỀ trong bộ nhớ — chính vì thế <code>a[i]</code> được tính bằng độ dời từ địa chỉ đầu. Nhiều kiểu khác nhau (phương án B) là <code>struct</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include&lt;stdio.h&gt;\nvoid increment(int *ptr) {\n   (*ptr)++;\n}\nint main(){\n     int x=1005;\n     increment(&amp;x);\n     printf(&quot;%d &quot;,x);\n}</code></pre>|||Đoạn mã sau chạy ra kết quả gì?<pre><code>#include&lt;stdio.h&gt;\nvoid increment(int *ptr) {\n   (*ptr)++;\n}\nint main(){\n     int x=1005;\n     increment(&amp;x);\n     printf(&quot;%d &quot;,x);\n}</code></pre>",
          "options": [
            {
              "text": "1006|||1006"
            },
            {
              "text": "1005|||1005"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "1007|||1007"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>&amp;x</code> passes the ADDRESS of x, so <code>(*ptr)++</code> increments the variable x itself, not a copy: 1005 → 1006. Note the parentheses matter — <code>*ptr++</code> would increment the pointer instead. (Verified by running the code.)</div><div class=\"ml-vi\"><code>&amp;x</code> truyền ĐỊA CHỈ của x nên <code>(*ptr)++</code> tăng chính biến x chứ không phải bản sao: 1005 → 1006. Lưu ý cặp ngoặc rất quan trọng — <code>*ptr++</code> sẽ tăng con trỏ chứ không tăng giá trị. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code?<pre><code>int a[5] = {1, 2, 3, 4, 5};\nprintf(&quot;%d&quot;, a);</code></pre>|||Đoạn mã sau in ra gì?<pre><code>int a[5] = {1, 2, 3, 4, 5};\nprintf(&quot;%d&quot;, a);</code></pre>",
          "options": [
            {
              "text": "Address of the first element of array a|||Địa chỉ của phần tử đầu tiên của mảng a"
            },
            {
              "text": "Compiler error|||Lỗi biên dịch"
            },
            {
              "text": "Garbage value|||Giá trị rác"
            },
            {
              "text": "Error: mismatched format specifier in printf|||Lỗi: sai định dạng trong printf"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The name of an array decays to a pointer to its first element, so <code>a</code> is the address <code>&amp;a[0]</code>. Printing it with <code>%d</code> is a type mismatch (the proper specifier is <code>%p</code>) — the compiler only warns, and the value shown is that address.</div><div class=\"ml-vi\">Tên mảng tự chuyển thành con trỏ tới phần tử đầu, nên <code>a</code> chính là địa chỉ <code>&amp;a[0]</code>. In bằng <code>%d</code> là sai kiểu (đúng ra phải dùng <code>%p</code>) — trình biên dịch chỉ cảnh báo, còn giá trị hiện ra chính là địa chỉ đó.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the variable \"sum\" in the following code:<pre><code>int a[] = {1, 2, 3, 4, 5}, i;\nfloat sum = 0;\nfor (i = 0; i &lt; 4; i++)  {\n     sum = sum + a[i]/a[i+1];\n}\nprintf(&quot;%.2f&quot;, sum);</code></pre>|||Biến \"sum\" trong đoạn mã sau in ra giá trị nào:<pre><code>int a[] = {1, 2, 3, 4, 5}, i;\nfloat sum = 0;\nfor (i = 0; i &lt; 4; i++)  {\n     sum = sum + a[i]/a[i+1];\n}\nprintf(&quot;%.2f&quot;, sum);</code></pre>",
          "options": [
            {
              "text": "0.00|||0.00"
            },
            {
              "text": "2.72|||2.72"
            },
            {
              "text": "2.80|||2.80"
            },
            {
              "text": "Runtime Error|||Lỗi khi chạy"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The trap is that a[i] and a[i+1] are both <code>int</code>, so <code>a[i]/a[i+1]</code> is INTEGER division and the result is truncated before it ever reaches the float: 1/2=0, 2/3=0, 3/4=0, 4/5=0. Sum stays 0.00. To get the real quotient you would need a cast, e.g. <code>(float)a[i]/a[i+1]</code>. (Verified by running the code.)</div><div class=\"ml-vi\">Bẫy nằm ở chỗ a[i] và a[i+1] đều là <code>int</code> nên <code>a[i]/a[i+1]</code> là phép chia NGUYÊN, kết quả bị cắt phần thập phân trước khi gán vào float: 1/2=0, 2/3=0, 3/4=0, 4/5=0. Tổng vẫn là 0.00. Muốn ra thương thật phải ép kiểu, ví dụ <code>(float)a[i]/a[i+1]</code>. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following code print?<pre><code>#include &lt;stdio.h&gt;\nvoid swap(int a, int *b) {\n    int temp = a;\n    a = *b;\n    *b = temp;\n}\nint main() {\n    int x = 5;\n    int y = 10;\n    swap(x, y);\n    printf(&quot;x = %d, y = %d\\n&quot;, x, y);\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid swap(int a, int *b) {\n    int temp = a;\n    a = *b;\n    *b = temp;\n}\nint main() {\n    int x = 5;\n    int y = 10;\n    swap(x, y);\n    printf(&quot;x = %d, y = %d\\n&quot;, x, y);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "Runtime error.|||Lỗi khi chạy."
            },
            {
              "text": "Compiler error.|||Lỗi biên dịch."
            },
            {
              "text": "x = 5, y = 10|||x = 5, y = 10"
            },
            {
              "text": "x = 10, y = 5|||x = 10, y = 5"
            },
            {
              "text": "x = 10, y = 10|||x = 10, y = 10"
            },
            {
              "text": "x = 5, y = 5|||x = 5, y = 5"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The second parameter is declared <code>int *b</code> but the call passes <code>y</code>, a plain <code>int</code>. Passing an int where a pointer is expected is an incompatible-type error, so the program never compiles. The correct call would be <code>swap(x, &amp;y);</code>. Verified: the compiler reports \"incompatible integer to pointer conversion passing 'int' to parameter of type 'int *'\".</div><div class=\"ml-vi\">Tham số thứ hai khai báo là <code>int *b</code> nhưng lời gọi lại truyền <code>y</code> — một <code>int</code> thường. Truyền int vào chỗ cần con trỏ là lỗi không tương thích kiểu nên chương trình không biên dịch được. Lời gọi đúng phải là <code>swap(x, &amp;y);</code>. Đã kiểm chứng: trình biên dịch báo \"incompatible integer to pointer conversion passing 'int' to parameter of type 'int *'\".</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will the following program output?<pre><code>#include &lt;stdio.h&gt;\n#define ANSWER 42\n\nint main() {\n    printf(&quot;%d&quot;, ANSWER);\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\n#define ANSWER 42\n\nint main() {\n    printf(&quot;%d&quot;, ANSWER);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "42|||42"
            },
            {
              "text": "ANSWER|||ANSWER"
            },
            {
              "text": "Compilation Error|||Lỗi biên dịch"
            },
            {
              "text": "No Output|||Không in gì"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>#define</code> is a preprocessor macro: before compilation the token <code>ANSWER</code> is textually replaced by <code>42</code>, so the line becomes <code>printf(&quot;%d&quot;, 42);</code>.</div><div class=\"ml-vi\"><code>#define</code> là macro của bộ tiền xử lý: trước khi biên dịch, tên <code>ANSWER</code> được thay thế nguyên văn bằng <code>42</code>, nên dòng lệnh thành <code>printf(&quot;%d&quot;, 42);</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "In C programming, a variable is frequently used to store the address of another variable. What is the name of this variable?|||Trong lập trình C, biến dùng để lưu ĐỊA CHỈ của một biến khác được gọi là gì?",
          "options": [
            {
              "text": "Pointer|||Con trỏ (Pointer)"
            },
            {
              "text": "Address|||Địa chỉ (Address)"
            },
            {
              "text": "Integer|||Số nguyên (Integer)"
            },
            {
              "text": "Byte|||Byte"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A variable whose value is an address is called a pointer, declared with <code>*</code>, e.g. <code>int *p = &amp;x;</code>. \"Address\" is what it STORES, not the name of the variable type.</div><div class=\"ml-vi\">Biến có giá trị là một địa chỉ được gọi là con trỏ, khai báo với dấu <code>*</code>, ví dụ <code>int *p = &amp;x;</code>. \"Địa chỉ\" là thứ nó LƯU, không phải tên gọi của loại biến.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Assume we have a snippet code in C:<pre><code>int main() {\n   int *p = NULL;\n   printf(&quot;%d&quot;,p);\n   getchar();\n   return 0;\n}</code></pre>The output will be:|||Cho đoạn mã C sau:<pre><code>int main() {\n   int *p = NULL;\n   printf(&quot;%d&quot;,p);\n   getchar();\n   return 0;\n}</code></pre>Kết quả in ra là:",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "10|||10"
            },
            {
              "text": "100|||100"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>NULL</code> is the null pointer constant, whose value is 0, so printing it as an integer shows 0. Note the program only PRINTS the pointer — it never dereferences it, so there is no crash. (Verified by running the code.)</div><div class=\"ml-vi\"><code>NULL</code> là hằng con trỏ rỗng, giá trị bằng 0, nên in ra dưới dạng số nguyên sẽ được 0. Lưu ý chương trình chỉ IN con trỏ chứ không truy xuất nội dung nó trỏ tới nên không bị lỗi sập. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following program?<pre><code>int main()\n{\n        int i = 100;\n        int *p = &amp;i;\n        *p +=2;\n        printf(&quot;%d, %d&quot;, i, *p);\n        getchar();\n        return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>int main()\n{\n        int i = 100;\n        int *p = &amp;i;\n        *p +=2;\n        printf(&quot;%d, %d&quot;, i, *p);\n        getchar();\n        return 0;\n}</code></pre>",
          "options": [
            {
              "text": "102, 102|||102, 102"
            },
            {
              "text": "100, 102|||100, 102"
            },
            {
              "text": "100, 100|||100, 100"
            },
            {
              "text": "102, 100|||102, 100"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>p</code> points at <code>i</code>, so <code>*p += 2</code> adds 2 to i itself. After that i and *p are two names for the SAME memory cell holding 102 → \"102, 102\". (Verified by running the code.)</div><div class=\"ml-vi\"><code>p</code> trỏ tới <code>i</code> nên <code>*p += 2</code> cộng 2 vào chính biến i. Sau đó i và *p là hai cách gọi CÙNG một ô nhớ chứa 102 → \"102, 102\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What represents dynamic allocation in C?|||Đâu là cấp phát bộ nhớ ĐỘNG trong C?",
          "options": [
            {
              "text": "<code>int* a = (int*)malloc(5*sizeof(int));</code>|||<code>int* a = (int*)malloc(5*sizeof(int));</code>"
            },
            {
              "text": "<code>int a[5];</code>|||<code>int a[5];</code>"
            },
            {
              "text": "<code>int a[5][5];</code>|||<code>int a[5][5];</code>"
            },
            {
              "text": "<code>free(a);</code>|||<code>free(a);</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>malloc</code> requests memory from the heap at RUN TIME and returns a pointer to it — that is dynamic allocation. Options B and C are static/automatic arrays whose size is fixed at compile time, and <code>free()</code> RELEASES memory rather than allocating it.</div><div class=\"ml-vi\"><code>malloc</code> xin bộ nhớ từ vùng heap khi CHƯƠNG TRÌNH CHẠY và trả về con trỏ — đó là cấp phát động. Phương án B và C là mảng tĩnh/tự động, kích thước cố định lúc biên dịch, còn <code>free()</code> là GIẢI PHÓNG bộ nhớ chứ không cấp phát.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which function is used to open a text file?|||Hàm nào dùng để mở một tệp văn bản?",
          "options": [
            {
              "text": "open()|||open()"
            },
            {
              "text": "fopen()|||fopen()"
            },
            {
              "text": "fileopen()|||fileopen()"
            },
            {
              "text": "openfile()|||openfile()"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>FILE *f = fopen(&quot;data.txt&quot;, &quot;r&quot;);</code> is the standard C way to open a file; it returns a <code>FILE*</code> or NULL on failure. <code>open()</code> is a low-level POSIX system call, not standard C file I/O; the other two do not exist.</div><div class=\"ml-vi\"><code>FILE *f = fopen(&quot;data.txt&quot;, &quot;r&quot;);</code> là cách chuẩn của C để mở tệp; hàm trả về <code>FILE*</code> hoặc NULL nếu thất bại. <code>open()</code> là lời gọi hệ thống POSIX mức thấp, không thuộc I/O tệp chuẩn của C; hai hàm còn lại không tồn tại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is incorrect when output a string? (Choose 2 correct answers)|||Cách nào SAI khi in ra một chuỗi? (Chọn 2 đáp án)",
          "options": [
            {
              "text": "<code>putc(s)</code>|||<code>putc(s)</code>"
            },
            {
              "text": "<code>puts(s)</code>|||<code>puts(s)</code>"
            },
            {
              "text": "<code>printf(s)</code>|||<code>printf(s)</code>"
            },
            {
              "text": "<code>printf(&quot;%s&quot;, s)</code>|||<code>printf(&quot;%s&quot;, s)</code>"
            }
          ],
          "correctIndexes": [
            0,
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>putc</code> writes ONE character to a stream and needs two arguments — <code>putc(c, stdout)</code> — so <code>putc(s)</code> is wrong for a string. <code>printf(s)</code> passes the string as the FORMAT itself: any <code>%</code> inside it would be interpreted as a conversion (a well-known format-string bug), so it is not a correct way to output a string. The two correct forms are <code>puts(s)</code> and <code>printf(&quot;%s&quot;, s)</code>.</div><div class=\"ml-vi\"><code>putc</code> ghi MỘT ký tự ra luồng và cần hai đối số — <code>putc(c, stdout)</code> — nên <code>putc(s)</code> sai với chuỗi. <code>printf(s)</code> truyền chuỗi làm CHUỖI ĐỊNH DẠNG: mọi ký tự <code>%</code> bên trong sẽ bị hiểu là đặc tả chuyển đổi (lỗi format-string kinh điển), nên đây không phải cách in chuỗi đúng. Hai cách đúng là <code>puts(s)</code> và <code>printf(&quot;%s&quot;, s)</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following code print?<pre><code>float y = 3 / 2;\nprintf(&quot;%f&quot;, y);</code></pre>|||Đoạn mã sau in ra gì?<pre><code>float y = 3 / 2;\nprintf(&quot;%f&quot;, y);</code></pre>",
          "options": [
            {
              "text": "1.000000|||1.000000"
            },
            {
              "text": "1.500000|||1.500000"
            },
            {
              "text": "1.0|||1.0"
            },
            {
              "text": "1.5|||1.5"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "Compiler error|||Lỗi biên dịch"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Both 3 and 2 are int literals, so <code>3 / 2</code> is integer division = 1; only THEN is it converted to the float 1.0. Assigning to a float does not undo the truncation — you would need <code>3.0 / 2</code>. <code>%f</code> prints six decimals by default → 1.000000. (Verified by running the code.)</div><div class=\"ml-vi\">Cả 3 và 2 đều là hằng nguyên nên <code>3 / 2</code> là phép chia nguyên = 1; SAU ĐÓ mới đổi thành số thực 1.0. Gán vào float không cứu được phần thập phân đã mất — phải viết <code>3.0 / 2</code>. <code>%f</code> mặc định in 6 chữ số thập phân → 1.000000. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What function is used to read a line from the specified stream and store it in the string pointed from a file?|||Hàm nào dùng để đọc một DÒNG từ luồng chỉ định và lưu vào chuỗi khi làm việc với tệp?",
          "options": [
            {
              "text": "fgets|||fgets"
            },
            {
              "text": "fgetc|||fgetc"
            },
            {
              "text": "fputs|||fputs"
            },
            {
              "text": "fpusc|||fpusc"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fgets(buffer, size, file)</code> reads up to one line (stopping at a newline or size-1 characters) into buffer. <code>fgetc</code> reads a single CHARACTER, <code>fputs</code> WRITES a string, and <code>fpusc</code> does not exist.</div><div class=\"ml-vi\"><code>fgets(buffer, size, file)</code> đọc tối đa một dòng (dừng ở ký tự xuống dòng hoặc khi đủ size-1 ký tự) vào buffer. <code>fgetc</code> đọc MỘT ký tự, <code>fputs</code> là GHI chuỗi, còn <code>fpusc</code> không tồn tại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following file modes in C will create a file if it does not already exist and allow both reading and writing? (Choose 2 answers).|||Chế độ mở tệp nào trong C sẽ TẠO tệp nếu chưa tồn tại và cho phép CẢ đọc lẫn ghi? (Chọn 2 đáp án).",
          "options": [
            {
              "text": "<code>&quot;r&quot;</code>|||<code>&quot;r&quot;</code>"
            },
            {
              "text": "<code>&quot;w+&quot;</code>|||<code>&quot;w+&quot;</code>"
            },
            {
              "text": "<code>&quot;a+&quot;</code>|||<code>&quot;a+&quot;</code>"
            },
            {
              "text": "<code>&quot;r+&quot;</code>|||<code>&quot;r+&quot;</code>"
            }
          ],
          "correctIndexes": [
            1,
            2
          ],
          "explanation": "<div class=\"ml-en\">The <code>+</code> suffix means read AND write. <code>&quot;w+&quot;</code> creates the file (truncating it if it exists) and <code>&quot;a+&quot;</code> creates it too, appending at the end. Both <code>&quot;r&quot;</code> and <code>&quot;r+&quot;</code> FAIL if the file does not exist, so they are excluded — that is the whole point of the question.</div><div class=\"ml-vi\">Hậu tố <code>+</code> nghĩa là vừa đọc vừa ghi. <code>&quot;w+&quot;</code> tạo tệp mới (xoá sạch nội dung nếu tệp đã có), còn <code>&quot;a+&quot;</code> cũng tạo tệp và ghi thêm vào cuối. Cả <code>&quot;r&quot;</code> và <code>&quot;r+&quot;</code> đều THẤT BẠI nếu tệp chưa tồn tại nên bị loại — đó chính là điểm mấu chốt của câu hỏi.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following code do?<pre><code>int a = 5, b = 7;\nint *pa = &amp;a, *pb = &amp;b;\n*pa = *pa + *pb;</code></pre>|||Đoạn mã sau làm gì?<pre><code>int a = 5, b = 7;\nint *pa = &amp;a, *pb = &amp;b;\n*pa = *pa + *pb;</code></pre>",
          "options": [
            {
              "text": "Adds values at addresses a and b|||Cộng các giá trị tại địa chỉ a và b"
            },
            {
              "text": "Swaps the values|||Hoán đổi hai giá trị"
            },
            {
              "text": "Stores the address of b in a|||Lưu địa chỉ của b vào a"
            },
            {
              "text": "Multiplies both numbers|||Nhân hai số"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The <code>*</code> operator reads/writes the VALUE at an address, so the line means <code>a = a + b</code>: a becomes 12 while b stays 7. Nothing is swapped, and no address is copied (that would be <code>pa = pb</code>, without the star).</div><div class=\"ml-vi\">Toán tử <code>*</code> đọc/ghi GIÁ TRỊ tại địa chỉ, nên dòng này nghĩa là <code>a = a + b</code>: a thành 12 còn b vẫn là 7. Không có hoán đổi nào, cũng không sao chép địa chỉ (muốn vậy phải viết <code>pa = pb</code>, không có dấu sao).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How are strings typically represented in C?|||Chuỗi trong C thường được biểu diễn như thế nào?",
          "options": [
            {
              "text": "As an array of characters|||Là một mảng ký tự"
            },
            {
              "text": "As an array of strings|||Là một mảng các chuỗi"
            },
            {
              "text": "As individual characters|||Là các ký tự riêng lẻ"
            },
            {
              "text": "As integers referencing ASCII values|||Là các số nguyên tham chiếu mã ASCII"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C has no built-in string type. A string is a <code>char</code> array whose contents end with the terminator <code>&#x27;\\0&#x27;</code>, e.g. <code>char s[] = &quot;Hi&quot;;</code> occupies 3 bytes.</div><div class=\"ml-vi\">C không có kiểu chuỗi riêng. Chuỗi là một mảng <code>char</code> mà nội dung kết thúc bằng ký tự <code>&#x27;\\0&#x27;</code>, ví dụ <code>char s[] = &quot;Hi&quot;;</code> chiếm 3 byte.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is NOT mentioned as a reason why C is selected as the first programming language?|||Đâu KHÔNG phải lý do được nêu để chọn C làm ngôn ngữ lập trình đầu tiên?",
          "options": [
            {
              "text": "C has object-oriented features.|||C có tính hướng đối tượng."
            },
            {
              "text": "C is English-like|||C gần với tiếng Anh"
            },
            {
              "text": "C is faster and more powerful than other high-level languages.|||C nhanh và mạnh hơn các ngôn ngữ bậc cao khác."
            },
            {
              "text": "C supports basic ways to understand the memory of a program|||C hỗ trợ cách cơ bản để hiểu bộ nhớ của chương trình"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C is a procedural language — it has no classes, objects, inheritance or polymorphism (those came with C++). So \"object-oriented features\" is not, and could not be, a reason for choosing C. The other three are the standard arguments given in the course introduction.</div><div class=\"ml-vi\">C là ngôn ngữ thủ tục — không có lớp, đối tượng, kế thừa hay đa hình (những thứ đó có ở C++). Vì vậy \"tính hướng đối tượng\" không phải và không thể là lý do chọn C. Ba phương án còn lại đúng là các lập luận nêu trong phần mở đầu môn học.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following program display?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int arr[] = {3, 6, 9, 12};\n    for (int i = 3; i &gt;= 0; i -= 2)\n        printf(&quot;%d &quot;, arr[i]);\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int arr[] = {3, 6, 9, 12};\n    for (int i = 3; i &gt;= 0; i -= 2)\n        printf(&quot;%d &quot;, arr[i]);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "3 9|||3 9"
            },
            {
              "text": "12 6|||12 6"
            },
            {
              "text": "12 6 3|||12 6 3"
            },
            {
              "text": "12 9 6|||12 9 6"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The loop starts at i = 3 and steps DOWN by 2: i = 3 → arr[3] = 12, i = 1 → arr[1] = 6, then i = -1 fails the condition. Output \"12 6\". (Verified by running the code.)</div><div class=\"ml-vi\">Vòng lặp bắt đầu từ i = 3 và GIẢM 2 mỗi lượt: i = 3 → arr[3] = 12, i = 1 → arr[1] = 6, rồi i = -1 không thoả điều kiện. Kết quả \"12 6\". (Đã chạy thử kiểm chứng.)</div>"
        }
      ]
    },
    {
      "kind": "FE",
      "code": "FE-D2",
      "source": "REAL",
      "sortOrder": 1,
      "title": "Đề 2 — SP26 Retake Exam|||Đề 2 — Thi lại SP26",
      "description": "PRF192 real FE retake paper (Spring 2026), transcribed from the exam images; answers reasoned and code-verified here. (50 questions)|||Đề thi lại FE thật môn PRF192 (kỳ Xuân 2026), chép từ ảnh đề; đáp án được suy luận và chạy thử mã để kiểm chứng. (50 câu)",
      "durationMinutes": 60,
      "totalPoints": 10,
      "passMark": 4,
      "shuffleQuestions": true,
      "shuffleOptions": false,
      "isPublished": true,
      "instructions": "<div class=\"ml-en\"><p>Choose the best answer for each question. Some questions show C source code — read it carefully, especially operator precedence, integer division and where a loop body actually ends. You can flag questions and come back. The timer auto-submits when it ends.</p></div><div class=\"ml-vi\"><p>Chọn đáp án đúng nhất cho mỗi câu. Một số câu có mã nguồn C — đọc kỹ, nhất là thứ tự ưu tiên toán tử, phép chia nguyên và chỗ thân vòng lặp thực sự kết thúc. Bạn có thể đánh dấu câu để quay lại. Hết giờ hệ thống tự nộp.</p></div>",
      "questions": [
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is NOT mentioned as a reason why C is selected as the first programming language?|||Đâu KHÔNG phải lý do được nêu để chọn C làm ngôn ngữ lập trình đầu tiên?",
          "options": [
            {
              "text": "C has object-oriented features.|||C có tính hướng đối tượng."
            },
            {
              "text": "C is English-like|||C gần với tiếng Anh"
            },
            {
              "text": "C is faster and more powerful than other high-level languages.|||C nhanh và mạnh hơn các ngôn ngữ bậc cao khác."
            },
            {
              "text": "C supports basic ways to understand the memory of a program|||C hỗ trợ cách cơ bản để hiểu bộ nhớ của chương trình"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C is a procedural language — it has no classes, objects, inheritance or polymorphism (those came with C++). So \"object-oriented features\" is not, and could not be, a reason for choosing C.</div><div class=\"ml-vi\">C là ngôn ngữ thủ tục — không có lớp, đối tượng, kế thừa hay đa hình (những thứ đó có ở C++). Vì vậy \"tính hướng đối tượng\" không phải và không thể là lý do chọn C.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "When a C program compiles without any errors or warnings, it means that the syntax of the program is correct, and the compiler successfully translates the code into machine-readable instructions. However, a program can still produce incorrect results if there are ________ in the code.|||Khi một chương trình C biên dịch không lỗi và không cảnh báo, nghĩa là cú pháp chương trình đúng và trình biên dịch đã dịch thành công mã sang chỉ thị máy. Tuy nhiên chương trình vẫn có thể cho kết quả SAI nếu trong mã có ________.",
          "options": [
            {
              "text": "compilation errors|||lỗi biên dịch"
            },
            {
              "text": "runtime errors|||lỗi khi chạy (runtime)"
            },
            {
              "text": "logic or semantic errors|||lỗi logic hoặc lỗi ngữ nghĩa"
            },
            {
              "text": "interpreter errors|||lỗi thông dịch"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">The premise says compilation succeeded, so A is ruled out by the question itself. Runtime errors would crash the program rather than silently give a wrong answer, and C has no interpreter. A logic/semantic error means the code is valid C but does the wrong thing — e.g. writing <code>i &lt;= n</code> when you meant <code>i &lt; n</code>.</div><div class=\"ml-vi\">Đề đã nói biên dịch thành công nên A bị loại ngay. Lỗi runtime sẽ làm chương trình sập chứ không âm thầm cho kết quả sai, còn C không có trình thông dịch. Lỗi logic/ngữ nghĩa nghĩa là mã vẫn hợp lệ nhưng làm SAI việc — ví dụ viết <code>i &lt;= n</code> trong khi ý định là <code>i &lt; n</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How does compilation differ from interpretation in the context of C programming language?|||Biên dịch (compilation) khác thông dịch (interpretation) như thế nào trong ngữ cảnh ngôn ngữ C?",
          "options": [
            {
              "text": "Compilation involves converting source code to machine code, while interpretation involves executing code line by line.|||Biên dịch là chuyển mã nguồn thành mã máy, còn thông dịch là thực thi mã theo từng dòng."
            },
            {
              "text": "Compilation and interpretation are two terms that are used interchangeably.|||Biên dịch và thông dịch là hai thuật ngữ dùng thay thế cho nhau."
            },
            {
              "text": "Algorithm is another term for interpretation in programming languages.|||Thuật toán là một tên gọi khác của thông dịch trong các ngôn ngữ lập trình."
            },
            {
              "text": "IDE tools are responsible for both compilation and interpretation processes.|||Công cụ IDE chịu trách nhiệm cho cả hai quá trình biên dịch và thông dịch."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A compiler translates the WHOLE source file into machine code once, producing an executable that runs on its own — this is how C works. An interpreter reads and executes the source line by line every time it runs (Python, JavaScript). They are clearly different processes, so B is false; C confuses \"algorithm\" with a translation process; an IDE merely INVOKES the compiler, it is not the compiler.</div><div class=\"ml-vi\">Trình biên dịch dịch TOÀN BỘ mã nguồn thành mã máy một lần, tạo ra file thực thi chạy độc lập — C hoạt động như vậy. Trình thông dịch đọc và thực thi mã theo từng dòng mỗi lần chạy (Python, JavaScript). Hai quá trình rõ ràng khác nhau nên B sai; C nhầm \"thuật toán\" với quá trình dịch; IDE chỉ GỌI trình biên dịch chứ bản thân không phải trình biên dịch.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What translates a C source file into machine language so that the computer can execute it?|||Cái gì dịch tệp mã nguồn C sang ngôn ngữ máy để máy tính thực thi được?",
          "options": [
            {
              "text": "A compiler|||Trình biên dịch (compiler)"
            },
            {
              "text": "A text editor|||Trình soạn thảo văn bản"
            },
            {
              "text": "A file|||Một tệp"
            },
            {
              "text": "A program|||Một chương trình"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The compiler (gcc, clang, …) performs the translation. A text editor only lets you type the code; \"a file\" and \"a program\" are far too vague to be the answer.</div><div class=\"ml-vi\">Trình biên dịch (gcc, clang, …) thực hiện việc dịch. Trình soạn thảo chỉ giúp bạn gõ mã; \"một tệp\" và \"một chương trình\" quá chung chung để là đáp án.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will the following code output?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int a = 7;\n    printf(&quot;%d&quot;, (a &lt;&lt; 2) | 1);\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int a = 7;\n    printf(&quot;%d&quot;, (a &lt;&lt; 2) | 1);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "28|||28"
            },
            {
              "text": "29|||29"
            },
            {
              "text": "15|||15"
            },
            {
              "text": "30|||30"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">7 in binary is 111. Shifting left by 2 (<code>a &lt;&lt; 2</code>) gives 11100 = 28 — each left shift multiplies by 2, so 7 × 4 = 28. Then <code>| 1</code> sets the lowest bit: 11100 | 00001 = 11101 = 29. (Verified by running the code.)</div><div class=\"ml-vi\">7 ở hệ nhị phân là 111. Dịch trái 2 bit (<code>a &lt;&lt; 2</code>) được 11100 = 28 — mỗi lần dịch trái là nhân 2, nên 7 × 4 = 28. Sau đó <code>| 1</code> bật bit thấp nhất: 11100 | 00001 = 11101 = 29. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the purpose of the sizeof operator in C?|||Toán tử sizeof trong C dùng để làm gì?",
          "options": [
            {
              "text": "To determine the value of a variable.|||Xác định giá trị của một biến."
            },
            {
              "text": "To determine the type of a variable.|||Xác định kiểu của một biến."
            },
            {
              "text": "To determine the size (in bytes) occupied by a variable or type.|||Xác định kích thước (tính bằng byte) mà một biến hoặc một kiểu chiếm."
            },
            {
              "text": "To determine the address of a variable.|||Xác định địa chỉ của một biến."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>sizeof</code> yields the number of bytes an object or type occupies, e.g. <code>sizeof(int)</code> is typically 4. The address of a variable is given by <code>&amp;</code>, not sizeof.</div><div class=\"ml-vi\"><code>sizeof</code> cho biết số byte mà một đối tượng hoặc một kiểu chiếm, ví dụ <code>sizeof(int)</code> thường là 4. Địa chỉ của biến lấy bằng <code>&amp;</code> chứ không phải sizeof.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is the correct syntax for declaring a structure in C?|||Cú pháp nào ĐÚNG để khai báo một cấu trúc (structure) trong C?",
          "options": [
            {
              "text": "<pre><code>typedef struct {\ndataType1 field1;\ndataType2 field2;\n} structName;</code></pre>|||<pre><code>typedef struct {\ndataType1 field1;\ndataType2 field2;\n} structName;</code></pre>"
            },
            {
              "text": "<pre><code>struct typedef {\n    dataType1 field1;\n    dataType2 field2;\n} structName;</code></pre>|||<pre><code>struct typedef {\n    dataType1 field1;\n    dataType2 field2;\n} structName;</code></pre>"
            },
            {
              "text": "<pre><code>typedef {\ndataType1 field1;\ndataType2 field2;\n} struct structName;</code></pre>|||<pre><code>typedef {\ndataType1 field1;\ndataType2 field2;\n} struct structName;</code></pre>"
            },
            {
              "text": "<pre><code>structName typedef {\n    dataType1 field1;\n    dataType2 field2;\n};</code></pre>|||<pre><code>structName typedef {\n    dataType1 field1;\n    dataType2 field2;\n};</code></pre>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The keyword order is fixed: <code>typedef</code> then <code>struct</code>, then the member list in braces, then the new type name before the semicolon. That lets you later write <code>structName s;</code> without repeating <code>struct</code>. The other three put the keywords in an order the compiler does not accept.</div><div class=\"ml-vi\">Thứ tự từ khoá là cố định: <code>typedef</code> rồi <code>struct</code>, tiếp đến danh sách thành viên trong ngoặc nhọn, cuối cùng là tên kiểu mới trước dấu chấm phẩy. Nhờ vậy về sau có thể viết <code>structName s;</code> mà không cần lặp lại <code>struct</code>. Ba phương án còn lại đặt từ khoá theo thứ tự trình biên dịch không chấp nhận.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is not a valid variable name declaration?|||Khai báo tên biến nào KHÔNG hợp lệ?",
          "options": [
            {
              "text": "<code>int _a3;</code>|||<code>int _a3;</code>"
            },
            {
              "text": "<code>int a_3;</code>|||<code>int a_3;</code>"
            },
            {
              "text": "<code>int 3_a;</code>|||<code>int 3_a;</code>"
            },
            {
              "text": "<code>int _3a</code>|||<code>int _3a</code>"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">An identifier in C may contain letters, digits and underscores, but it must NOT start with a digit. <code>3_a</code> begins with 3, so it is illegal. Starting with an underscore (options A and D) is allowed.</div><div class=\"ml-vi\">Định danh trong C có thể gồm chữ cái, chữ số và dấu gạch dưới, nhưng KHÔNG được bắt đầu bằng chữ số. <code>3_a</code> bắt đầu bằng số 3 nên không hợp lệ. Bắt đầu bằng dấu gạch dưới (phương án A và D) thì được phép.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will this code print?<pre><code>int x[5] = {0};\nprintf(&quot;%d&quot;, x[3]);</code></pre>|||Đoạn mã sau in ra gì?<pre><code>int x[5] = {0};\nprintf(&quot;%d&quot;, x[3]);</code></pre>",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "Garbage value|||Giá trị rác"
            },
            {
              "text": "3|||3"
            },
            {
              "text": "Error|||Lỗi"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">When an array is initialised with a list shorter than its size, the REMAINING elements are set to zero automatically. <code>{0}</code> therefore zeroes the whole array, so x[3] is 0 — not garbage.</div><div class=\"ml-vi\">Khi mảng được khởi tạo bằng danh sách ngắn hơn kích thước của nó, các phần tử CÒN LẠI tự động được gán 0. Vì vậy <code>{0}</code> làm cả mảng bằng 0, nên x[3] là 0 chứ không phải giá trị rác.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following program display?<pre><code>#include &lt;stdio.h&gt;\n\nint main()\n{\n    int a[5] = {1, 2, 3};\n    printf(&quot;%d&quot;, a[0]);\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\n\nint main()\n{\n    int a[5] = {1, 2, 3};\n    printf(&quot;%d&quot;, a[0]);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "3|||3"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "An error will be raised.|||Chương trình báo lỗi."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Indexing starts at 0, so <code>a[0]</code> is the FIRST element = 1. (The array has 5 slots; a[3] and a[4] are filled with 0 automatically, but they are not printed here.)</div><div class=\"ml-vi\">Chỉ số bắt đầu từ 0 nên <code>a[0]</code> là phần tử ĐẦU TIÊN = 1. (Mảng có 5 ô; a[3] và a[4] tự động bằng 0 nhưng không được in ở đây.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>#include &lt;stdio.h&gt;\nint x = 9;\nvoid someFunction() {\n    int x = 8;\n    printf(&quot;%d &quot;, x);\n}\nint main() {\n    someFunction();\n    printf(&quot;%d&quot;, x);\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint x = 9;\nvoid someFunction() {\n    int x = 8;\n    printf(&quot;%d &quot;, x);\n}\nint main() {\n    someFunction();\n    printf(&quot;%d&quot;, x);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "8 9|||8 9"
            },
            {
              "text": "9 8|||9 8"
            },
            {
              "text": "8 8|||8 8"
            },
            {
              "text": "9 9|||9 9"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Inside someFunction the LOCAL x = 8 shadows the global x, so it prints 8. The local variable dies when the function returns, so main sees the global again and prints 9. Output: \"8 9\". (Verified by running the code.)</div><div class=\"ml-vi\">Bên trong someFunction, biến CỤC BỘ x = 8 che khuất biến toàn cục nên in ra 8. Biến cục bộ mất khi hàm kết thúc, main lại thấy biến toàn cục nên in 9. Kết quả: \"8 9\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "If the two strings have the same value, then strcmp() function returns _____|||Nếu hai chuỗi có giá trị giống nhau thì hàm strcmp() trả về _____",
          "options": [
            {
              "text": "True|||True"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "-1|||-1"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">strcmp returns the DIFFERENCE relationship: 0 when the strings are equal, a negative value when the first is smaller and a positive value when it is larger. This is why <code>strcmp(a, b) == 0</code> is the correct way to test equality — a common beginner bug is writing <code>if (strcmp(a, b))</code>, which is true exactly when they DIFFER.</div><div class=\"ml-vi\">strcmp trả về quan hệ SO SÁNH: 0 khi hai chuỗi bằng nhau, số âm khi chuỗi đầu nhỏ hơn và số dương khi lớn hơn. Vì vậy cách kiểm tra bằng nhau đúng là <code>strcmp(a, b) == 0</code> — lỗi thường gặp của người mới là viết <code>if (strcmp(a, b))</code>, vốn đúng khi hai chuỗi KHÁC nhau.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following program display?<pre><code>#include &lt;stdio.h&gt;\n\nint main()\n{\n    int x = 1, y = 2, z = 3;\n\n    x = x - --y;\n    z = z + ++y;\n\n    printf(&quot;%d %d %d&quot;, x, y, z);\n\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\n\nint main()\n{\n    int x = 1, y = 2, z = 3;\n\n    x = x - --y;\n    z = z + ++y;\n\n    printf(&quot;%d %d %d&quot;, x, y, z);\n\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "-1 5 3|||-1 5 3"
            },
            {
              "text": "0 2 5|||0 2 5"
            },
            {
              "text": "1 2 4|||1 2 4"
            },
            {
              "text": "1 5 3|||1 5 3"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">Pre-increment/decrement changes the variable BEFORE the value is used. Line 1: <code>--y</code> makes y = 1, then x = 1 - 1 = 0. Line 2: <code>++y</code> makes y = 2 again, then z = 3 + 2 = 5. Final: x=0, y=2, z=5. (Verified by running the code.)</div><div class=\"ml-vi\">Toán tử tăng/giảm TRƯỚC thay đổi biến TRƯỚC khi giá trị được dùng. Dòng 1: <code>--y</code> làm y = 1, rồi x = 1 - 1 = 0. Dòng 2: <code>++y</code> làm y quay lại 2, rồi z = 3 + 2 = 5. Kết quả: x=0, y=2, z=5. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which header file can be used to define math function prototypes and macros?|||Tệp header nào định nghĩa nguyên mẫu hàm và macro toán học?",
          "options": [
            {
              "text": "math.h|||math.h"
            },
            {
              "text": "stdio.h|||stdio.h"
            },
            {
              "text": "conio.h|||conio.h"
            },
            {
              "text": "memory.h|||memory.h"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>math.h</code> declares sqrt, pow, sin, cos, ceil, floor, fabs and macros such as <code>M_PI</code>. <code>stdio.h</code> is input/output, <code>conio.h</code> is a non-standard DOS console header, and <code>memory.h</code> is an old alias for string/memory routines.</div><div class=\"ml-vi\"><code>math.h</code> khai báo sqrt, pow, sin, cos, ceil, floor, fabs và các macro như <code>M_PI</code>. <code>stdio.h</code> lo nhập/xuất, <code>conio.h</code> là header console DOS không chuẩn, còn <code>memory.h</code> là tên cũ cho các hàm thao tác bộ nhớ/chuỗi.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does a variable represent in a program?|||Một biến biểu diễn điều gì trong chương trình?",
          "options": [
            {
              "text": "A constant value stored in memory|||Một giá trị hằng lưu trong bộ nhớ"
            },
            {
              "text": "A reference to a memory location|||Một tham chiếu tới một vị trí bộ nhớ"
            },
            {
              "text": "A function used for binary conversion|||Một hàm dùng để chuyển đổi nhị phân"
            },
            {
              "text": "A line number in the code|||Một số dòng trong mã nguồn"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">A variable is a NAME for a memory location whose content can change while the program runs. Option A is wrong precisely because of the word \"constant\" — that describes <code>const</code> or <code>#define</code>, not a variable.</div><div class=\"ml-vi\">Biến là một TÊN gọi cho một vị trí bộ nhớ mà nội dung có thể thay đổi trong lúc chương trình chạy. Phương án A sai chính ở chữ \"hằng\" — đó là mô tả của <code>const</code> hoặc <code>#define</code> chứ không phải biến.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "In C, what is the purpose of <code>|</code> operator?|||Trong C, toán tử <code>|</code> dùng để làm gì?",
          "options": [
            {
              "text": "It is a bitwise operator OR|||Là toán tử BIT OR"
            },
            {
              "text": "It is a logical operator AND|||Là toán tử LOGIC AND"
            },
            {
              "text": "It is a bitwise operator AND|||Là toán tử BIT AND"
            },
            {
              "text": "It is a logical operator OR|||Là toán tử LOGIC OR"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Watch the doubling: one <code>|</code> is bitwise OR (works bit by bit on the whole value), while two <code>||</code> is logical OR (works on true/false). Likewise <code>&amp;</code> is bitwise AND and <code>&amp;&amp;</code> is logical AND.</div><div class=\"ml-vi\">Chú ý số ký tự: một dấu <code>|</code> là OR theo BIT (tác động từng bit của giá trị), còn hai dấu <code>||</code> là OR LOGIC (tác động trên đúng/sai). Tương tự <code>&amp;</code> là AND theo bit và <code>&amp;&amp;</code> là AND logic.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of these is NOT a relational or logical operator?|||Toán tử nào KHÔNG phải toán tử quan hệ hay toán tử logic?",
          "options": [
            {
              "text": "<code>=</code>|||<code>=</code>"
            },
            {
              "text": "<code>||</code>|||<code>||</code>"
            },
            {
              "text": "<code>==</code>|||<code>==</code>"
            },
            {
              "text": "<code>!=</code>|||<code>!=</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A single <code>=</code> is the ASSIGNMENT operator — it stores a value. The comparison for equality is the double <code>==</code>. Mixing them up is the classic bug <code>if (x = 5)</code>, which assigns 5 and is always true.</div><div class=\"ml-vi\">Một dấu <code>=</code> là toán tử GÁN — nó lưu giá trị. Toán tử so sánh bằng là hai dấu <code>==</code>. Nhầm hai thứ này chính là lỗi kinh điển <code>if (x = 5)</code>, vốn gán 5 và luôn đúng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output?<pre><code>int x = 0, y = 5;\nprintf(&quot;%d&quot;, (x &amp;&amp; y));</code></pre>|||Đoạn mã sau in ra gì?<pre><code>int x = 0, y = 5;\nprintf(&quot;%d&quot;, (x &amp;&amp; y));</code></pre>",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "5|||5"
            },
            {
              "text": "-1|||-1"
            },
            {
              "text": "0|||0"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">In C any non-zero value counts as true and 0 as false. Here x is 0 (false), so the AND is false regardless of y — in fact <code>&amp;&amp;</code> short-circuits and never even looks at y. A false expression evaluates to the int 0.</div><div class=\"ml-vi\">Trong C, mọi giá trị khác 0 được coi là đúng, còn 0 là sai. Ở đây x bằng 0 (sai) nên phép AND sai bất kể y — thực tế <code>&amp;&amp;</code> còn \"ngắn mạch\", không thèm xét y. Biểu thức sai có giá trị nguyên là 0.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will this code output?<pre><code>int a = 5, b = 10;\nprintf(&quot;%d&quot;, !(a &gt; b || b == 10));</code></pre>|||Đoạn mã sau in ra gì?<pre><code>int a = 5, b = 10;\nprintf(&quot;%d&quot;, !(a &gt; b || b == 10));</code></pre>",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "5|||5"
            },
            {
              "text": "-1|||-1"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Inside the parentheses: a &gt; b is 5 &gt; 10 = false (0), but b == 10 is TRUE (1), so the OR is 1. The <code>!</code> then negates it: !1 = 0. (Verified by running the code.)</div><div class=\"ml-vi\">Trong ngoặc: a &gt; b là 5 &gt; 10 = sai (0), nhưng b == 10 là ĐÚNG (1) nên phép OR bằng 1. Toán tử <code>!</code> phủ định lại: !1 = 0. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following code?<pre><code>int i = 10;\nwhile (i &gt; 0) {\n    printf(&quot;%d &quot;, i);\n    i -= 3;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>int i = 10;\nwhile (i &gt; 0) {\n    printf(&quot;%d &quot;, i);\n    i -= 3;\n}</code></pre>",
          "options": [
            {
              "text": "10 7 4 1|||10 7 4 1"
            },
            {
              "text": "10 9 8 7 6 5 4 3 2 1|||10 9 8 7 6 5 4 3 2 1"
            },
            {
              "text": "10 7 4 1 -2|||10 7 4 1 -2"
            },
            {
              "text": "10 7 4 1 -2 -5|||10 7 4 1 -2 -5"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">i takes the values 10, 7, 4, 1 — each printed BEFORE the subtraction. After printing 1 the next value is -2, which fails <code>i &gt; 0</code>, so the loop stops and -2 is never printed. (Verified by running the code.)</div><div class=\"ml-vi\">i nhận các giá trị 10, 7, 4, 1 — mỗi giá trị được in TRƯỚC khi trừ. Sau khi in 1, giá trị tiếp theo là -2, không thoả <code>i &gt; 0</code> nên vòng lặp dừng và -2 không được in. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the syntax of the conditional operator in C?|||Cú pháp của toán tử điều kiện (ternary) trong C là gì?",
          "options": [
            {
              "text": "<code>condition ? expression1 : expression2</code>|||<code>condition ? expression1 : expression2</code>"
            },
            {
              "text": "<code>condition ? expression1, expression2</code>|||<code>condition ? expression1, expression2</code>"
            },
            {
              "text": "<code>condition : expression1 ? expression2</code>|||<code>condition : expression1 ? expression2</code>"
            },
            {
              "text": "<code>expression1 : condition ? expression2</code>|||<code>expression1 : condition ? expression2</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The ternary operator reads \"if condition then expression1 else expression2\": the condition comes first, <code>?</code> introduces the true branch, and <code>:</code> separates the false branch. Example: <code>max = (a &gt; b) ? a : b;</code>.</div><div class=\"ml-vi\">Toán tử ba ngôi đọc là \"nếu điều kiện thì expression1 ngược lại expression2\": điều kiện đứng trước, dấu <code>?</code> mở nhánh đúng, dấu <code>:</code> ngăn cách nhánh sai. Ví dụ: <code>max = (a &gt; b) ? a : b;</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n     int a=10,b=20,c=30;\n     while(a&gt;1)\n     {\n          if(b%2!=0)\n                a/=10;\n          b--;\n          c*=2;\n     }\n     printf(&quot;%d ; %d ; %d&quot;,a,b,c);\n     return 0;\n}</code></pre>|||Đoạn mã sau chạy ra kết quả gì?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n     int a=10,b=20,c=30;\n     while(a&gt;1)\n     {\n          if(b%2!=0)\n                a/=10;\n          b--;\n          c*=2;\n     }\n     printf(&quot;%d ; %d ; %d&quot;,a,b,c);\n     return 0;\n}</code></pre>",
          "options": [
            {
              "text": "1 ; 18 ; 120|||1 ; 18 ; 120"
            },
            {
              "text": "10 ; 19 ; 60|||10 ; 19 ; 60"
            },
            {
              "text": "1 ; 20 ; 60|||1 ; 20 ; 60"
            },
            {
              "text": "10 ; 19 ; 120|||10 ; 19 ; 120"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Pass 1: b = 20 is even, so a is untouched; b becomes 19, c becomes 60. Pass 2: b = 19 is odd, so a = 10/10 = 1; b becomes 18, c becomes 120. Now a = 1 fails <code>a &gt; 1</code> and the loop stops. Result 1 ; 18 ; 120. (Verified by running the code.)</div><div class=\"ml-vi\">Lượt 1: b = 20 là số chẵn nên a không đổi; b thành 19, c thành 60. Lượt 2: b = 19 lẻ nên a = 10/10 = 1; b thành 18, c thành 120. Lúc này a = 1 không thoả <code>a &gt; 1</code> nên vòng lặp dừng. Kết quả 1 ; 18 ; 120. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result displayed on the screen of the following program?<pre><code>#include&lt;stdio.h&gt;\n\nint isTriangle(float a, float b, float c)\n{\n   if ((a&gt;0)&amp;&amp;(b&gt;0)&amp;&amp;(c&gt;0)&amp;&amp;(a&lt;b+c)&amp;&amp;(b&lt;c+a)&amp;&amp;(c&lt;a+b))\n       return 1;\n   else\n       return 0;\n}\n\nint main()\n{\n  float a = 1, b = 1, c = 1.25;\n  if (isTriangle(a, b, c))\n    printf(&quot;%.2f, %.2f, %.2f: a triangle.\\n&quot;, a, b, c);\n  else\n    printf(&quot;%.2f, %.2f, %.2f: not a triangle.\\n&quot;, a, b, c);\n  return 0;\n}</code></pre>|||Chương trình sau hiển thị kết quả nào trên màn hình?<pre><code>#include&lt;stdio.h&gt;\n\nint isTriangle(float a, float b, float c)\n{\n   if ((a&gt;0)&amp;&amp;(b&gt;0)&amp;&amp;(c&gt;0)&amp;&amp;(a&lt;b+c)&amp;&amp;(b&lt;c+a)&amp;&amp;(c&lt;a+b))\n       return 1;\n   else\n       return 0;\n}\n\nint main()\n{\n  float a = 1, b = 1, c = 1.25;\n  if (isTriangle(a, b, c))\n    printf(&quot;%.2f, %.2f, %.2f: a triangle.\\n&quot;, a, b, c);\n  else\n    printf(&quot;%.2f, %.2f, %.2f: not a triangle.\\n&quot;, a, b, c);\n  return 0;\n}</code></pre>",
          "options": [
            {
              "text": "a, b, c: a triangle|||a, b, c: a triangle"
            },
            {
              "text": "1.00, 1.00, 1.25: a triangle|||1.00, 1.00, 1.25: a triangle"
            },
            {
              "text": "1, 1, 1.25: a triangle|||1, 1, 1.25: a triangle"
            },
            {
              "text": "1.00, 1.00, 1.25: not a triangle|||1.00, 1.00, 1.25: not a triangle"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">Two things to check. (1) The triangle inequality: 1 &lt; 1+1.25, 1 &lt; 1.25+1 and 1.25 &lt; 1+1 all hold, so isTriangle returns 1 — it IS a triangle, which rules out D. (2) The format <code>%.2f</code> prints each value with exactly two decimals, so 1 appears as \"1.00\" — that rules out A and C. (Verified by running the code.)</div><div class=\"ml-vi\">Cần kiểm tra hai điều. (1) Bất đẳng thức tam giác: 1 &lt; 1+1.25, 1 &lt; 1.25+1 và 1.25 &lt; 1+1 đều đúng nên isTriangle trả về 1 — ĐÚNG là tam giác, loại D. (2) Định dạng <code>%.2f</code> in mỗi giá trị với đúng hai chữ số thập phân nên 1 hiện thành \"1.00\" — loại A và C. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will happen if the loop's condition is always true?|||Điều gì xảy ra nếu điều kiện của vòng lặp LUÔN đúng?",
          "options": [
            {
              "text": "Loop infinitely|||Lặp vô hạn"
            },
            {
              "text": "No Output will be printed|||Không in ra gì"
            },
            {
              "text": "Compile time error|||Lỗi biên dịch"
            },
            {
              "text": "The loop will not work|||Vòng lặp không chạy"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A loop only stops when its condition becomes false (or a <code>break</code>/<code>return</code> is executed). If the condition can never become false, the body repeats forever. This is legal C — the compiler will not complain, which is why infinite loops are runtime bugs, not compile errors.</div><div class=\"ml-vi\">Vòng lặp chỉ dừng khi điều kiện trở thành sai (hoặc gặp <code>break</code>/<code>return</code>). Nếu điều kiện không bao giờ sai được thì thân vòng lặp lặp lại mãi mãi. Đây là mã C hợp lệ — trình biên dịch không báo gì, nên lặp vô hạn là lỗi lúc chạy chứ không phải lỗi biên dịch.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of this reverse loop?<pre><code>#define SIZE 5\nint nums[SIZE] = {5, 10, 2, -45, 6};\nfor (int i = SIZE - 1; i &gt;= 0; i--)\n    printf(&quot;%d &quot;, nums[i]);</code></pre>|||Vòng lặp ngược sau in ra gì?<pre><code>#define SIZE 5\nint nums[SIZE] = {5, 10, 2, -45, 6};\nfor (int i = SIZE - 1; i &gt;= 0; i--)\n    printf(&quot;%d &quot;, nums[i]);</code></pre>",
          "options": [
            {
              "text": "5 10 2 -45 6|||5 10 2 -45 6"
            },
            {
              "text": "6 -45 2 10 5|||6 -45 2 10 5"
            },
            {
              "text": "-45 2 10 5 6|||-45 2 10 5 6"
            },
            {
              "text": "Error|||Lỗi"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">i runs from SIZE-1 = 4 down to 0, so the elements are printed from the LAST to the first: nums[4]=6, nums[3]=-45, nums[2]=2, nums[1]=10, nums[0]=5. (Verified by running the code.)</div><div class=\"ml-vi\">i chạy từ SIZE-1 = 4 xuống 0 nên các phần tử được in từ CUỐI về đầu: nums[4]=6, nums[3]=-45, nums[2]=2, nums[1]=10, nums[0]=5. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the correct order of the main components in the function?|||Thứ tự ĐÚNG của các thành phần chính trong một hàm là gì?",
          "options": [
            {
              "text": "Return type, function name, parameters, and function body.|||Kiểu trả về, tên hàm, tham số, và thân hàm."
            },
            {
              "text": "Return type, function name, return value, and function body|||Kiểu trả về, tên hàm, giá trị trả về, và thân hàm"
            },
            {
              "text": "Return type, function name, parameters, and return value|||Kiểu trả về, tên hàm, tham số, và giá trị trả về"
            },
            {
              "text": "Return value, function name, parameters, and function body|||Giá trị trả về, tên hàm, tham số, và thân hàm"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A definition is written <code>int sum(int a, int b) { ... }</code>: return type → name → parameter list in parentheses → body in braces. The return VALUE is not a structural component — it is produced inside the body by <code>return</code>.</div><div class=\"ml-vi\">Định nghĩa hàm viết theo dạng <code>int sum(int a, int b) { ... }</code>: kiểu trả về → tên → danh sách tham số trong ngoặc tròn → thân hàm trong ngoặc nhọn. GIÁ TRỊ trả về không phải một thành phần cấu trúc — nó được tạo ra bên trong thân hàm bằng <code>return</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int k = 5;\n    int *p = &amp;k;\n    int **m  = &amp;p;\n    **m = 6;\n    printf(&quot;%d\\n&quot;, k);\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int k = 5;\n    int *p = &amp;k;\n    int **m  = &amp;p;\n    **m = 6;\n    printf(&quot;%d\\n&quot;, k);\n}</code></pre>",
          "options": [
            {
              "text": "5|||5"
            },
            {
              "text": "Run time error|||Lỗi khi chạy"
            },
            {
              "text": "6|||6"
            },
            {
              "text": "Junk|||Giá trị rác"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Follow the chain: <code>p</code> points to k, and <code>m</code> points to p. So <code>*m</code> is p, and <code>**m</code> is k itself. Assigning <code>**m = 6</code> therefore writes 6 into k. (Verified by running the code.)</div><div class=\"ml-vi\">Lần theo chuỗi trỏ: <code>p</code> trỏ tới k, còn <code>m</code> trỏ tới p. Vậy <code>*m</code> chính là p, và <code>**m</code> chính là k. Do đó gán <code>**m = 6</code> ghi 6 vào k. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Assume we have a function such as:<pre><code>void swap(int a, int b){\n     int t = a;\n     a=b;\n     b=t;\n}</code></pre>What is the problem with a and b after executing the swap (a, b) function?|||Cho hàm sau:<pre><code>void swap(int a, int b){\n     int t = a;\n     a=b;\n     b=t;\n}</code></pre>Vấn đề với a và b sau khi gọi hàm swap(a, b) là gì?",
          "options": [
            {
              "text": "a and b do not change values.|||a và b KHÔNG đổi giá trị."
            },
            {
              "text": "cannot execute the swap(a,b) function.|||không gọi được hàm swap(a,b)."
            },
            {
              "text": "a has the old value of b, and b has the new value of t.|||a mang giá trị cũ của b, còn b mang giá trị mới của t."
            },
            {
              "text": "a and b change values for each other;|||a và b hoán đổi giá trị cho nhau;"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C passes arguments BY VALUE: a and b inside the function are copies. The swap really happens — but only on the copies, which disappear when the function returns. The caller's variables are untouched. To make it work you must pass addresses: <code>void swap(int *a, int *b)</code> called as <code>swap(&amp;x, &amp;y)</code>.</div><div class=\"ml-vi\">C truyền đối số THEO GIÁ TRỊ: a và b bên trong hàm chỉ là bản sao. Việc hoán đổi có thật sự xảy ra — nhưng chỉ trên bản sao, và chúng biến mất khi hàm kết thúc. Biến của nơi gọi không hề thay đổi. Muốn hoạt động phải truyền địa chỉ: <code>void swap(int *a, int *b)</code> và gọi <code>swap(&amp;x, &amp;y)</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the value of <code>ceil(2.55)</code> from the math.h library?|||Giá trị của <code>ceil(2.55)</code> trong thư viện math.h là bao nhiêu?",
          "options": [
            {
              "text": "3|||3"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "2.5|||2.5"
            },
            {
              "text": "2.6|||2.6"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>ceil</code> rounds UP to the nearest integer, so ceil(2.55) = 3. Its counterpart <code>floor</code> rounds down (floor(2.55) = 2), and <code>round</code> goes to the nearest (round(2.55) = 3). Note ceil never rounds to a fractional value, which rules out C and D immediately. (Verified by running the code.)</div><div class=\"ml-vi\"><code>ceil</code> làm tròn LÊN số nguyên gần nhất nên ceil(2.55) = 3. Hàm đối lập <code>floor</code> làm tròn xuống (floor(2.55) = 2), còn <code>round</code> làm tròn tới số gần nhất (round(2.55) = 3). Lưu ý ceil không bao giờ cho kết quả có phần thập phân nên loại ngay C và D. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the <code>main()</code> function in C?|||Hàm <code>main()</code> trong C là gì?",
          "options": [
            {
              "text": "It is the function where the program's execution starts.|||Là hàm nơi chương trình bắt đầu thực thi."
            },
            {
              "text": "Every program has exactly one main function.|||Mỗi chương trình có đúng một hàm main."
            },
            {
              "text": "The main function always returns an integer value or void.|||Hàm main luôn trả về giá trị số nguyên hoặc void."
            },
            {
              "text": "All answers are correct.|||Tất cả các đáp án đều đúng."
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">Each of the first three statements is true: execution begins at main; a program has exactly one main (otherwise the linker reports a duplicate symbol); and it is written either <code>int main()</code> (standard) or <code>void main()</code> (accepted by many teaching compilers). So the correct choice is \"All answers are correct\".</div><div class=\"ml-vi\">Cả ba phát biểu đầu đều đúng: chương trình bắt đầu chạy từ main; mỗi chương trình có đúng một hàm main (nếu không trình liên kết sẽ báo trùng ký hiệu); và nó được viết là <code>int main()</code> (chuẩn) hoặc <code>void main()</code> (nhiều trình biên dịch dạy học chấp nhận). Vậy đáp án đúng là \"Tất cả các đáp án đều đúng\".</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following code snippets calculates the square root of 9 using the correct C library?|||Đoạn mã nào tính căn bậc hai của 9 bằng thư viện C ĐÚNG?",
          "options": [
            {
              "text": "<code>double result = sqrt(9);</code>|||<code>double result = sqrt(9);</code>"
            },
            {
              "text": "<code>int result = sqrt(9);</code>|||<code>int result = sqrt(9);</code>"
            },
            {
              "text": "<code>float result = sqrt(9);</code>|||<code>float result = sqrt(9);</code>"
            },
            {
              "text": "<code>result = power(9, 0.5);</code>|||<code>result = power(9, 0.5);</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>sqrt()</code> from <code>math.h</code> returns a <code>double</code>, so storing it in a double keeps the exact value. Options B and C truncate or narrow the result, and <code>power()</code> does not exist in C — the real function is <code>pow()</code>.</div><div class=\"ml-vi\"><code>sqrt()</code> trong <code>math.h</code> trả về kiểu <code>double</code> nên lưu vào biến double giữ nguyên giá trị. Phương án B và C làm cắt hoặc thu hẹp kết quả, còn <code>power()</code> không tồn tại trong C — hàm thật là <code>pow()</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which function is specifically used to return the absolute value of an int data type in C?|||Hàm nào chuyên dùng để trả về trị tuyệt đối của kiểu dữ liệu int trong C?",
          "options": [
            {
              "text": "abs()|||abs()"
            },
            {
              "text": "labs()|||labs()"
            },
            {
              "text": "llabs()|||llabs()"
            },
            {
              "text": "fabs()|||fabs()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The C library has one absolute-value function per type: <code>abs</code> for <code>int</code>, <code>labs</code> for <code>long</code>, <code>llabs</code> for <code>long long</code> and <code>fabs</code> for floating-point. The question asks specifically about int, so abs().</div><div class=\"ml-vi\">Thư viện C có một hàm trị tuyệt đối cho mỗi kiểu: <code>abs</code> cho <code>int</code>, <code>labs</code> cho <code>long</code>, <code>llabs</code> cho <code>long long</code> và <code>fabs</code> cho số thực. Câu hỏi nêu rõ kiểu int nên chọn abs().</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "(Choose 1 answer) What will be printed when the following code is executed?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int a[] = {1,2,3,4,5,6};\n    int* p = a;\n    p += 3;\n    printf(&quot;%d, %d&quot;,*(a+3), *(p++));\n    return 0;\n}</code></pre>|||(Chọn 1 đáp án) Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int a[] = {1,2,3,4,5,6};\n    int* p = a;\n    p += 3;\n    printf(&quot;%d, %d&quot;,*(a+3), *(p++));\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "3 3|||3 3"
            },
            {
              "text": "3 4|||3 4"
            },
            {
              "text": "4 4|||4 4"
            },
            {
              "text": "4 5|||4 5"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>*(a+3)</code> is the same as <code>a[3]</code> = 4. After <code>p += 3</code>, p also points at a[3], and <code>*(p++)</code> uses the CURRENT target (4) before advancing p — the increment happens too late to affect what is printed. Both values are 4. (Verified by running the code.)</div><div class=\"ml-vi\"><code>*(a+3)</code> chính là <code>a[3]</code> = 4. Sau <code>p += 3</code>, p cũng trỏ tới a[3], và <code>*(p++)</code> lấy giá trị HIỆN TẠI (4) rồi mới dịch p — việc tăng xảy ra quá muộn để ảnh hưởng đến kết quả in. Cả hai giá trị đều là 4. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Choose the correct statement related to the array.|||Chọn phát biểu ĐÚNG về mảng.",
          "options": [
            {
              "text": "Arrays provide constant-time access to elements.|||Mảng cho phép truy cập phần tử với thời gian hằng số."
            },
            {
              "text": "Arrays allow for dynamic resizing during runtime.|||Mảng cho phép thay đổi kích thước động lúc chạy."
            },
            {
              "text": "Arrays can store elements of different data types.|||Mảng có thể lưu các phần tử thuộc các kiểu dữ liệu khác nhau."
            },
            {
              "text": "Arrays automatically adjust their size based on the number of elements.|||Mảng tự động điều chỉnh kích thước theo số phần tử."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Because elements sit in contiguous memory and all have the same size, the address of <code>a[i]</code> is computed by one multiplication and one addition — O(1), no matter how big the array is. A plain C array has a FIXED size, which makes B and D false, and all elements must share one type, which makes C false.</div><div class=\"ml-vi\">Vì các phần tử nằm liền kề trong bộ nhớ và có cùng kích thước, địa chỉ của <code>a[i]</code> được tính bằng một phép nhân và một phép cộng — O(1), bất kể mảng lớn cỡ nào. Mảng C thường có kích thước CỐ ĐỊNH nên B và D sai, và mọi phần tử phải cùng một kiểu nên C sai.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is a pointer in C programming?|||Con trỏ trong lập trình C là gì?",
          "options": [
            {
              "text": "A variable stores anything|||Một biến lưu bất cứ thứ gì"
            },
            {
              "text": "A variable stores address of another variable or a variable stores address of the dynamically allocated memory|||Một biến lưu địa chỉ của biến khác, hoặc lưu địa chỉ vùng nhớ được cấp phát động"
            },
            {
              "text": "An address in the memory|||Một địa chỉ trong bộ nhớ"
            },
            {
              "text": "A variable stores any number|||Một biến lưu một số bất kỳ"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">A pointer is a VARIABLE whose value is an address — either the address of another variable (<code>&amp;x</code>) or of memory returned by <code>malloc</code>. Option C is the classic trap: an address alone is just a value, while a pointer is the variable that holds it.</div><div class=\"ml-vi\">Con trỏ là một BIẾN có giá trị là một địa chỉ — có thể là địa chỉ của biến khác (<code>&amp;x</code>) hoặc của vùng nhớ do <code>malloc</code> trả về. Phương án C là bẫy kinh điển: bản thân địa chỉ chỉ là một giá trị, còn con trỏ là biến chứa giá trị đó.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following program print?<pre><code>#include &lt;stdio.h&gt;\n\nint main() {\n    int a = 4, *b = &amp;a;\n    a--;\n    *b=*b-1;\n    printf(&quot;%d %d&quot;, a, *b);\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\n\nint main() {\n    int a = 4, *b = &amp;a;\n    a--;\n    *b=*b-1;\n    printf(&quot;%d %d&quot;, a, *b);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "2 2|||2 2"
            },
            {
              "text": "2 1|||2 1"
            },
            {
              "text": "3 1|||3 1"
            },
            {
              "text": "3 3|||3 3"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">b points at a, so <code>a</code> and <code>*b</code> are two names for the SAME cell. <code>a--</code> makes it 3, then <code>*b = *b - 1</code> makes it 2. Both printed values are therefore 2 — they can never differ. (Verified by running the code.)</div><div class=\"ml-vi\">b trỏ tới a nên <code>a</code> và <code>*b</code> là hai cách gọi CÙNG một ô nhớ. <code>a--</code> làm nó thành 3, rồi <code>*b = *b - 1</code> làm nó thành 2. Vì vậy hai giá trị in ra đều là 2 — chúng không thể khác nhau. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be printed by the code below?<pre><code>#include &lt;stdio.h&gt;\n#include &lt;stdlib.h&gt;\nint main() {\n    int *p = (int*) malloc(sizeof(int));\n    *p = 50;\n    printf(&quot;%d&quot;, *p);\n    free(p);\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\n#include &lt;stdlib.h&gt;\nint main() {\n    int *p = (int*) malloc(sizeof(int));\n    *p = 50;\n    printf(&quot;%d&quot;, *p);\n    free(p);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "Address of p|||Địa chỉ của p"
            },
            {
              "text": "Garbage value|||Giá trị rác"
            },
            {
              "text": "50|||50"
            },
            {
              "text": "Compilation error|||Lỗi biên dịch"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>malloc</code> reserves room for one int and p points at it. <code>*p = 50</code> writes 50 into that memory, and <code>printf(&quot;%d&quot;, *p)</code> reads it back — 50. Note the printf happens BEFORE <code>free(p)</code>, so the memory is still valid; reading after free would be the classic use-after-free bug.</div><div class=\"ml-vi\"><code>malloc</code> xin chỗ cho một int và p trỏ tới đó. <code>*p = 50</code> ghi 50 vào vùng nhớ ấy, và <code>printf(&quot;%d&quot;, *p)</code> đọc lại — được 50. Lưu ý printf chạy TRƯỚC <code>free(p)</code> nên vùng nhớ vẫn hợp lệ; đọc sau khi free mới là lỗi use-after-free kinh điển.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "<code>int *ptr = malloc( sizeof( int ) );</code><br>To reallocate ptr to be an array of 5 elements, which of the following statements generates an error?|||<code>int *ptr = malloc( sizeof( int ) );</code><br>Để cấp phát lại ptr thành mảng 5 phần tử, câu lệnh nào gây LỖI?",
          "options": [
            {
              "text": "<code>ptr = realloc( ptr, 5 * sizeof(int) );</code>|||<code>ptr = realloc( ptr, 5 * sizeof(int) );</code>"
            },
            {
              "text": "<code>realloc( ptr, 5 * sizeof(int) );</code>|||<code>realloc( ptr, 5 * sizeof(int) );</code>"
            },
            {
              "text": "<code>ptr += malloc( 5 * sizeof( int ) );</code>|||<code>ptr += malloc( 5 * sizeof( int ) );</code>"
            },
            {
              "text": "<code>realloc( ptr, 20);</code>|||<code>realloc( ptr, 20);</code>"
            },
            {
              "text": "<code>ptr = realloc( ptr, 20);</code>|||<code>ptr = realloc( ptr, 20);</code>"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Option C tries to ADD a pointer to a pointer. <code>malloc</code> returns a <code>void *</code>, and C has no <code>+</code> between two pointers — the compiler rejects it. The other four all compile: B and D ignore the return value (bad practice and a possible leak, but not an error), and 20 is simply 5 × sizeof(int) written out.</div><div class=\"ml-vi\">Phương án C cố CỘNG một con trỏ vào một con trỏ. <code>malloc</code> trả về <code>void *</code>, và C không có phép <code>+</code> giữa hai con trỏ — trình biên dịch từ chối. Bốn phương án còn lại đều biên dịch được: B và D bỏ qua giá trị trả về (thói quen xấu và có thể rò rỉ bộ nhớ nhưng không phải lỗi), còn 20 chính là 5 × sizeof(int) viết ra số.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following program?<pre><code>int main()\n{\n   int i = 1;\n   int *p = &amp;i;\n   int **k = &amp;p;\n   i+=2;\n   printf(&quot;%d%d%d&quot;, *p, **k, *(*k));\n   getchar();\n   return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>int main()\n{\n   int i = 1;\n   int *p = &amp;i;\n   int **k = &amp;p;\n   i+=2;\n   printf(&quot;%d%d%d&quot;, *p, **k, *(*k));\n   getchar();\n   return 0;\n}</code></pre>",
          "options": [
            {
              "text": "333|||333"
            },
            {
              "text": "111|||111"
            },
            {
              "text": "222|||222"
            },
            {
              "text": "Compile error|||Lỗi biên dịch"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">All three expressions are different routes to the SAME variable i: <code>*p</code> is i, <code>**k</code> is i, and <code>*(*k)</code> is just <code>**k</code> written with explicit parentheses. Since <code>i += 2</code> made i = 3, the output is 333. (Verified by running the code.)</div><div class=\"ml-vi\">Cả ba biểu thức đều là những đường khác nhau dẫn tới CÙNG biến i: <code>*p</code> là i, <code>**k</code> là i, và <code>*(*k)</code> chỉ là <code>**k</code> viết rõ ngoặc. Vì <code>i += 2</code> làm i = 3 nên kết quả là 333. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>void main(){\n     int x = 4;\n     int *p = &amp;x;\n     int *k = p++;\n     int r = p - k;\n     printf(&quot;%d&quot;, r);\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>void main(){\n     int x = 4;\n     int *p = &amp;x;\n     int *k = p++;\n     int r = p - k;\n     printf(&quot;%d&quot;, r);\n}</code></pre>",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "4|||4"
            },
            {
              "text": "5|||5"
            },
            {
              "text": "0|||0"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Post-increment assigns the OLD pointer to k, then advances p by one int. Subtracting two pointers gives the number of ELEMENTS between them (not bytes), so <code>p - k</code> = 1 — even though the raw addresses differ by 4 bytes. (Verified by running the code.)</div><div class=\"ml-vi\">Toán tử tăng SAU gán con trỏ CŨ cho k, rồi mới dịch p đi một phần tử int. Hiệu hai con trỏ cho số PHẦN TỬ giữa chúng (không phải số byte) nên <code>p - k</code> = 1 — dù địa chỉ thô chênh nhau 4 byte. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Assume we have the following codes:<pre><code>double d=9;\ndouble *p = &amp;d;</code></pre>Suppose that a double occupies the memory block of 8 bytes, and the address of d is 1200. What is the result of the following expression: <code>p + 8</code>?|||Cho đoạn mã sau:<pre><code>double d=9;\ndouble *p = &amp;d;</code></pre>Giả sử một double chiếm khối nhớ 8 byte và địa chỉ của d là 1200. Kết quả của biểu thức <code>p + 8</code> là bao nhiêu?",
          "options": [
            {
              "text": "1264|||1264"
            },
            {
              "text": "1200|||1200"
            },
            {
              "text": "1208|||1208"
            },
            {
              "text": "1209|||1209"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Pointer arithmetic counts in ELEMENTS, not bytes: adding 8 to a <code>double *</code> advances it by 8 doubles = 8 × 8 = 64 bytes. So p + 8 = 1200 + 64 = 1264. (1208 would be the answer if it moved only one double; 1209 would be plain byte arithmetic.)</div><div class=\"ml-vi\">Số học con trỏ tính theo PHẦN TỬ chứ không theo byte: cộng 8 vào một <code>double *</code> làm nó dịch đi 8 phần tử double = 8 × 8 = 64 byte. Vậy p + 8 = 1200 + 64 = 1264. (1208 là kết quả nếu chỉ dịch một double; 1209 là cộng byte thuần tuý.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is used for single character I/O?|||Cặp hàm nào dùng cho nhập/xuất MỘT ký tự?",
          "options": [
            {
              "text": "getchar() and putchar()|||getchar() và putchar()"
            },
            {
              "text": "gets() and puts()|||gets() và puts()"
            },
            {
              "text": "scanf() and printf()|||scanf() và printf()"
            },
            {
              "text": "fgets() and fputs()|||fgets() và fputs()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The names say it: <code>getchar</code>/<code>putchar</code> read and write ONE character. <code>gets</code>/<code>puts</code> and <code>fgets</code>/<code>fputs</code> work on whole strings, while <code>scanf</code>/<code>printf</code> are general formatted I/O.</div><div class=\"ml-vi\">Chính tên hàm đã nói rõ: <code>getchar</code>/<code>putchar</code> đọc và ghi MỘT ký tự. <code>gets</code>/<code>puts</code> và <code>fgets</code>/<code>fputs</code> làm việc với cả chuỗi, còn <code>scanf</code>/<code>printf</code> là nhập/xuất có định dạng tổng quát.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which character is commonly used to mark the end of a string in C?|||Ký tự nào thường dùng để đánh dấu kết thúc một chuỗi trong C?",
          "options": [
            {
              "text": "<code>&#x27;\\0&#x27;</code>|||<code>&#x27;\\0&#x27;</code>"
            },
            {
              "text": "<code>&#x27;\\n&#x27;</code>|||<code>&#x27;\\n&#x27;</code>"
            },
            {
              "text": "<code>&#x27;\\t&#x27;</code>|||<code>&#x27;\\t&#x27;</code>"
            },
            {
              "text": "<code>&#x27;\\&#x27;</code>|||<code>&#x27;\\&#x27;</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>&#x27;\\0&#x27;</code> (the null character, code 0) terminates every C string — that is how strlen, printf and friends know where to stop. <code>&#x27;\\n&#x27;</code> is a newline and <code>&#x27;\\t&#x27;</code> is a tab; both are ordinary printable-stream characters, not terminators.</div><div class=\"ml-vi\"><code>&#x27;\\0&#x27;</code> (ký tự null, mã 0) kết thúc mọi chuỗi trong C — nhờ đó strlen, printf… biết dừng ở đâu. <code>&#x27;\\n&#x27;</code> là xuống dòng và <code>&#x27;\\t&#x27;</code> là tab; cả hai là ký tự thường trong luồng xuất chứ không phải ký tự kết thúc.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which function is used to concatenate two strings in C?|||Hàm nào dùng để NỐI hai chuỗi trong C?",
          "options": [
            {
              "text": "strcat()|||strcat()"
            },
            {
              "text": "strcomb()|||strcomb()"
            },
            {
              "text": "strmerge()|||strmerge()"
            },
            {
              "text": "strconnect()|||strconnect()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>strcat(dest, src)</code> appends src to the end of dest (\"cat\" = concatenate). The other three names do not exist in the C standard library. Remember dest must have enough room for both strings plus the terminator.</div><div class=\"ml-vi\"><code>strcat(dest, src)</code> nối src vào cuối dest (\"cat\" = concatenate, nối). Ba tên còn lại không tồn tại trong thư viện chuẩn C. Nhớ rằng dest phải đủ chỗ cho cả hai chuỗi cộng ký tự kết thúc.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How can you check if a file was successfully opened for writing in C?|||Làm sao kiểm tra một tệp đã được mở để GHI thành công trong C?",
          "options": [
            {
              "text": "Checking the return value of fopen()|||Kiểm tra giá trị trả về của fopen()"
            },
            {
              "text": "Using ferror()|||Dùng ferror()"
            },
            {
              "text": "Using feof()|||Dùng feof()"
            },
            {
              "text": "Using fprintf()|||Dùng fprintf()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fopen</code> returns <code>NULL</code> when it fails, so the standard idiom is <code>FILE *f = fopen(&quot;x.txt&quot;, &quot;w&quot;); if (f == NULL) { /* handle error */ }</code>. <code>feof</code> detects end-of-file and <code>ferror</code> reports errors DURING later reads/writes — both need a valid FILE* to begin with.</div><div class=\"ml-vi\"><code>fopen</code> trả về <code>NULL</code> khi thất bại nên cách viết chuẩn là <code>FILE *f = fopen(&quot;x.txt&quot;, &quot;w&quot;); if (f == NULL) { /* xử lý lỗi */ }</code>. <code>feof</code> phát hiện hết tệp còn <code>ferror</code> báo lỗi TRONG các thao tác đọc/ghi sau đó — cả hai đều cần đã có FILE* hợp lệ.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which function is used to read a string from a file in C?|||Hàm nào dùng để ĐỌC một chuỗi từ tệp trong C?",
          "options": [
            {
              "text": "fgets()|||fgets()"
            },
            {
              "text": "fputs()|||fputs()"
            },
            {
              "text": "ftell()|||ftell()"
            },
            {
              "text": "fopen()|||fopen()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fgets</code> reads; <code>fputs</code> WRITES a string (note the p = put); <code>ftell</code> reports the current position in the file; <code>fopen</code> only opens it.</div><div class=\"ml-vi\"><code>fgets</code> để đọc; <code>fputs</code> để GHI chuỗi (chữ p = put); <code>ftell</code> cho biết vị trí hiện tại trong tệp; <code>fopen</code> chỉ mở tệp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>char words[4][11];\nstrcpy(words[0], &quot;apple&quot;);\nstrcat(words[0], &quot;juice&quot;);\nprintf(&quot;%s\\n&quot;, words[0]);</code></pre>|||Đoạn mã sau in ra gì?<pre><code>char words[4][11];\nstrcpy(words[0], &quot;apple&quot;);\nstrcat(words[0], &quot;juice&quot;);\nprintf(&quot;%s\\n&quot;, words[0]);</code></pre>",
          "options": [
            {
              "text": "applejuice|||applejuice"
            },
            {
              "text": "apple|||apple"
            },
            {
              "text": "juice|||juice"
            },
            {
              "text": "juiceapple|||juiceapple"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>strcpy</code> puts \"apple\" into words[0], then <code>strcat</code> APPENDS \"juice\" after it, giving \"applejuice\" (10 characters + terminator = 11, exactly the row size — it just fits). Order matters: strcat always appends to the FIRST argument, so \"juiceapple\" is impossible here. (Verified by running the code.)</div><div class=\"ml-vi\"><code>strcpy</code> đặt \"apple\" vào words[0], rồi <code>strcat</code> NỐI THÊM \"juice\" phía sau, được \"applejuice\" (10 ký tự + ký tự kết thúc = 11, vừa đúng kích thước mỗi dòng). Thứ tự quan trọng: strcat luôn nối vào đối số THỨ NHẤT nên \"juiceapple\" là không thể. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following code?<pre><code>printf(&quot;%c&quot;, tolower(&#x27;c&#x27;));</code></pre>|||Đoạn mã sau in ra gì?<pre><code>printf(&quot;%c&quot;, tolower(&#x27;c&#x27;));</code></pre>",
          "options": [
            {
              "text": "'c'|||'c'"
            },
            {
              "text": "'C'|||'C'"
            },
            {
              "text": "'c' or 'C' (depending on IDE)|||'c' hoặc 'C' (tuỳ IDE)"
            },
            {
              "text": "Compilation error|||Lỗi biên dịch"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>tolower</code> converts an uppercase letter to lowercase and leaves everything else UNCHANGED. <code>&#x27;c&#x27;</code> is already lowercase, so it comes back as <code>&#x27;c&#x27;</code>. The behaviour is defined by the standard, so it cannot vary by IDE.</div><div class=\"ml-vi\"><code>tolower</code> đổi chữ HOA thành chữ thường và giữ NGUYÊN mọi ký tự khác. <code>&#x27;c&#x27;</code> vốn đã là chữ thường nên trả về đúng <code>&#x27;c&#x27;</code>. Hành vi này do chuẩn quy định nên không thể thay đổi theo IDE.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which library contains the abs() function?|||Thư viện nào chứa hàm abs()?",
          "options": [
            {
              "text": "time.h|||time.h"
            },
            {
              "text": "conio.h|||conio.h"
            },
            {
              "text": "math.h|||math.h"
            },
            {
              "text": "stdlib.h|||stdlib.h"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><code>abs()</code> (absolute value of an INT) is declared in <code>stdlib.h</code>. The floating-point version <code>fabs()</code> is the one in <code>math.h</code> — that is the trap in this question.</div><div class=\"ml-vi\"><code>abs()</code> (trị tuyệt đối của số NGUYÊN) được khai báo trong <code>stdlib.h</code>. Bản dành cho số thực là <code>fabs()</code> mới nằm trong <code>math.h</code> — đó chính là bẫy của câu này.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of these is NOT a relational or logical operator?|||Toán tử nào KHÔNG phải toán tử quan hệ hay toán tử logic?",
          "options": [
            {
              "text": "<code>=</code>|||<code>=</code>"
            },
            {
              "text": "<code>||</code>|||<code>||</code>"
            },
            {
              "text": "<code>==</code>|||<code>==</code>"
            },
            {
              "text": "<code>!=</code>|||<code>!=</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A single <code>=</code> is the ASSIGNMENT operator — it stores a value. <code>||</code> is logical OR, while <code>==</code> and <code>!=</code> are the relational equality operators.</div><div class=\"ml-vi\">Một dấu <code>=</code> là toán tử GÁN — nó lưu giá trị. <code>||</code> là OR logic, còn <code>==</code> và <code>!=</code> là các toán tử quan hệ so sánh bằng/khác.</div>"
        }
      ]
    },
    {
      "kind": "FE",
      "code": "FE-D3",
      "source": "REAL",
      "sortOrder": 2,
      "title": "Đề 3 — SP26 Final Exam|||Đề 3 — Thi cuối kỳ SP26",
      "description": "PRF192 real FE multiple-choice paper (Spring 2026 final), transcribed from the exam images; answers reasoned and code-verified here. (50 questions)|||Đề trắc nghiệm FE thật môn PRF192 (thi cuối kỳ Xuân 2026), chép từ ảnh đề; đáp án được suy luận và chạy thử mã để kiểm chứng. (50 câu)",
      "durationMinutes": 60,
      "totalPoints": 10,
      "passMark": 4,
      "shuffleQuestions": true,
      "shuffleOptions": false,
      "isPublished": true,
      "instructions": "<div class=\"ml-en\"><p>Choose the best answer for each question. Some questions show C source code — read it carefully, especially operator precedence, integer division and where a loop body actually ends. You can flag questions and come back. The timer auto-submits when it ends.</p></div><div class=\"ml-vi\"><p>Chọn đáp án đúng nhất cho mỗi câu. Một số câu có mã nguồn C — đọc kỹ, nhất là thứ tự ưu tiên toán tử, phép chia nguyên và chỗ thân vòng lặp thực sự kết thúc. Bạn có thể đánh dấu câu để quay lại. Hết giờ hệ thống tự nộp.</p></div>",
      "questions": [
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the incorrect definition?|||Định nghĩa nào SAI?",
          "options": [
            {
              "text": "Algorithm: a way to find out a solution|||Thuật toán: một cách để tìm ra lời giải"
            },
            {
              "text": "Data: Values are used to describe information. So, information can be called as the mean of data|||Dữ liệu: các giá trị dùng để mô tả thông tin. Vì vậy thông tin có thể coi là ý nghĩa của dữ liệu"
            },
            {
              "text": "Solution: A situation in which something is hidden|||Lời giải (Solution): một tình huống trong đó có thứ gì đó bị che giấu"
            },
            {
              "text": "Information: Knowledge about something|||Thông tin: hiểu biết về một điều gì đó"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">A solution is the ANSWER to a problem — the thing you arrive at. \"A situation in which something is hidden\" describes a problem or a puzzle, not a solution, so C is the incorrect definition. The other three match the standard course definitions.</div><div class=\"ml-vi\">Lời giải là ĐÁP ÁN của một bài toán — thứ ta tìm ra được. \"Một tình huống trong đó có thứ gì đó bị che giấu\" mô tả một VẤN ĐỀ hay một câu đố chứ không phải lời giải, nên C là định nghĩa sai. Ba phương án còn lại đúng với định nghĩa chuẩn của môn học.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which is not a type of bus in a computer?|||Đâu KHÔNG phải một loại bus trong máy tính?",
          "options": [
            {
              "text": "Address bus|||Address bus (bus địa chỉ)"
            },
            {
              "text": "Signal bus|||Signal bus"
            },
            {
              "text": "Control bus|||Control bus (bus điều khiển)"
            },
            {
              "text": "Data bus|||Data bus (bus dữ liệu)"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">A computer has exactly three system buses: the ADDRESS bus (says where), the DATA bus (carries the value) and the CONTROL bus (says read or write, and when). \"Signal bus\" is not one of them — the control bus is what carries the control signals.</div><div class=\"ml-vi\">Máy tính có đúng ba bus hệ thống: bus ĐỊA CHỈ (cho biết ở đâu), bus DỮ LIỆU (mang giá trị) và bus ĐIỀU KHIỂN (cho biết đọc hay ghi, và khi nào). \"Signal bus\" không nằm trong số đó — chính bus điều khiển mới là nơi truyền các tín hiệu điều khiển.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "During the compilation process, what will be done with comments?|||Trong quá trình biên dịch, các dòng chú thích (comment) được xử lý thế nào?",
          "options": [
            {
              "text": "The comment mark will be removed. The content of the comments will be compiled line by line.|||Dấu chú thích bị bỏ đi. Nội dung chú thích được biên dịch từng dòng."
            },
            {
              "text": "The comment is treated as an array of characters.|||Chú thích được coi như một mảng ký tự."
            },
            {
              "text": "Comments are removed in the pre-processing step.|||Chú thích bị LOẠI BỎ ở bước tiền xử lý."
            },
            {
              "text": "Each comment is compiled as a statement that does nothing.|||Mỗi chú thích được biên dịch thành một câu lệnh không làm gì cả."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">The preprocessor runs before the compiler proper and strips every comment (replacing it with a single space), together with handling <code>#include</code> and <code>#define</code>. By the time the compiler sees the code the comments are simply gone — they produce no instructions at all, which is why they cost nothing at runtime.</div><div class=\"ml-vi\">Bộ tiền xử lý chạy trước trình biên dịch thật sự và XOÁ mọi chú thích (thay bằng một dấu cách), cùng lúc xử lý <code>#include</code> và <code>#define</code>. Khi trình biên dịch nhìn thấy mã thì các chú thích đã biến mất — chúng không sinh ra chỉ thị nào cả, nên không tốn gì lúc chạy.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Errors that occur due to syntax errors belong to which of the following?|||Lỗi do sai cú pháp thuộc loại nào sau đây?",
          "options": [
            {
              "text": "Compile time error|||Lỗi lúc biên dịch (Compile time error)"
            },
            {
              "text": "Run time error|||Lỗi lúc chạy (Run time error)"
            },
            {
              "text": "Input error|||Lỗi nhập liệu"
            },
            {
              "text": "Linking error|||Lỗi liên kết (Linking error)"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Syntax is checked by the compiler, so a missing semicolon or an unmatched brace stops compilation and no executable is produced — a compile-time error. Runtime errors (division by zero, dereferencing NULL) only appear when a successfully compiled program runs, and a linking error is about missing/duplicate symbols, not syntax.</div><div class=\"ml-vi\">Cú pháp do trình biên dịch kiểm tra, nên thiếu dấu chấm phẩy hay lệch ngoặc nhọn sẽ chặn việc biên dịch và không sinh ra file thực thi — đó là lỗi lúc biên dịch. Lỗi lúc chạy (chia cho 0, truy xuất con trỏ NULL) chỉ xuất hiện khi chương trình đã biên dịch thành công và đang chạy, còn lỗi liên kết là về ký hiệu thiếu/trùng chứ không phải cú pháp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements is incorrect?|||Phát biểu nào sau đây SAI?",
          "options": [
            {
              "text": "To make our programs longer, we use higher-level languages.|||Để chương trình DÀI HƠN, ta dùng ngôn ngữ bậc cao."
            },
            {
              "text": "Program code in a high level language can not run, it must be translated to binary code (machine code) before running.|||Mã chương trình viết bằng ngôn ngữ bậc cao không chạy được, phải dịch sang mã nhị phân (mã máy) trước khi chạy."
            },
            {
              "text": "C is based on a view of structured programming.|||C dựa trên quan điểm lập trình có cấu trúc."
            },
            {
              "text": "Programs that perform relatively simple tasks and are written in assembly language typically require more lines of code than those written in higher-level languages|||Chương trình thực hiện những việc tương đối đơn giản viết bằng hợp ngữ thường cần NHIỀU dòng mã hơn so với viết bằng ngôn ngữ bậc cao"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Higher-level languages exist to make programs SHORTER and easier to read, not longer — statement A says the opposite of the truth, so it is the incorrect one. Note that D says the same idea correctly from the other side: assembly needs more lines than a high-level language for the same job.</div><div class=\"ml-vi\">Ngôn ngữ bậc cao sinh ra để chương trình NGẮN GỌN và dễ đọc hơn, chứ không phải dài hơn — phát biểu A nói ngược sự thật nên đó là phát biểu sai. Lưu ý phương án D nói đúng cùng ý đó từ phía ngược lại: hợp ngữ cần nhiều dòng hơn ngôn ngữ bậc cao cho cùng một công việc.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which keyword is used to define a named constant in C? (Choose 2 correct answers)|||Từ khoá nào dùng để định nghĩa một HẰNG SỐ CÓ TÊN trong C? (Chọn 2 đáp án đúng)",
          "options": [
            {
              "text": "const|||const"
            },
            {
              "text": "define|||define"
            },
            {
              "text": "constant|||constant"
            },
            {
              "text": "named|||named"
            }
          ],
          "correctIndexes": [
            0,
            1
          ],
          "explanation": "<div class=\"ml-en\">C offers two ways: <code>const double PI = 3.14;</code> creates a real, typed read-only variable, while <code>#define PI 3.14</code> is a preprocessor macro that textually substitutes the value. <code>constant</code> and <code>named</code> are not C keywords at all.</div><div class=\"ml-vi\">C có hai cách: <code>const double PI = 3.14;</code> tạo ra một biến thật, có kiểu và chỉ đọc; còn <code>#define PI 3.14</code> là macro tiền xử lý thay thế giá trị theo kiểu văn bản. <code>constant</code> và <code>named</code> hoàn toàn không phải từ khoá của C.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the binary representation of 0xA2?|||Biểu diễn nhị phân của 0xA2 là gì?",
          "options": [
            {
              "text": "0b01100010|||0b01100010"
            },
            {
              "text": "0b10100010|||0b10100010"
            },
            {
              "text": "0b10010010|||0b10010010"
            },
            {
              "text": "0b10110010|||0b10110010"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">Convert each hex digit to 4 bits independently: A = 10 = 1010, and 2 = 0010. Concatenating gives 1010 0010 — that is why hexadecimal is convenient, one digit maps to exactly one nibble. (Check: 0xA2 = 162 = 128 + 32 + 2. ✓)</div><div class=\"ml-vi\">Đổi từng chữ số hệ 16 thành 4 bit một cách độc lập: A = 10 = 1010, và 2 = 0010. Ghép lại được 1010 0010 — đó chính là lý do hệ 16 tiện lợi, mỗi chữ số ứng với đúng một nửa byte. (Kiểm tra: 0xA2 = 162 = 128 + 32 + 2. ✓)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following program display?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int a[5] = {1, 2, 3};\n    printf(&quot;%d %d %d %d %d&quot;, a[0], a[1], a[2], a[3], a[4]);\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int a[5] = {1, 2, 3};\n    printf(&quot;%d %d %d %d %d&quot;, a[0], a[1], a[2], a[3], a[4]);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "1 2 3 0 0|||1 2 3 0 0"
            },
            {
              "text": "1 2 3 4 5|||1 2 3 4 5"
            },
            {
              "text": "1 2 3 a[3] a[4]|||1 2 3 a[3] a[4]"
            },
            {
              "text": "An error will be raised.|||Chương trình báo lỗi."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">When an initialiser list is SHORTER than the declared size, C fills the remaining elements with 0 — it is not an error and the values are not garbage. So a[3] and a[4] are both 0, giving \"1 2 3 0 0\". (This is also why <code>int a[5] = {0};</code> zeroes an entire array.)</div><div class=\"ml-vi\">Khi danh sách khởi tạo NGẮN HƠN kích thước khai báo, C điền 0 vào các phần tử còn lại — đây không phải lỗi và giá trị cũng không phải rác. Vậy a[3] và a[4] đều bằng 0, cho kết quả \"1 2 3 0 0\". (Đây cũng là lý do <code>int a[5] = {0};</code> làm cả mảng bằng 0.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which statements are correct when copying string s1 into s2 manually? (Choose 2 correct answers)|||Phát biểu nào ĐÚNG khi sao chép chuỗi s1 sang s2 một cách THỦ CÔNG? (Chọn 2 đáp án đúng)",
          "options": [
            {
              "text": "Uses array indexing|||Dùng chỉ số mảng (array indexing)"
            },
            {
              "text": "Uses pointer arithmetic|||Dùng số học con trỏ (pointer arithmetic)"
            },
            {
              "text": "Requires memory allocation|||Bắt buộc phải cấp phát bộ nhớ"
            },
            {
              "text": "Works without checking for buffer overflow|||Chạy được mà không cần kiểm tra tràn bộ đệm"
            }
          ],
          "correctIndexes": [
            0,
            1
          ],
          "explanation": "<div class=\"ml-en\">A hand-written copy loop can be expressed two equivalent ways: with indexes — <code>while ((s2[i] = s1[i]) != &#x27;\\0&#x27;) i++;</code> — or with pointers — <code>while ((*p2++ = *p1++));</code>. Those are options A and B. C is false because s2 may already be a fixed array with no allocation needed, and D states a DANGER (silently overflowing s2), not something correct to rely on.</div><div class=\"ml-vi\">Vòng lặp sao chép tự viết có thể diễn đạt theo hai cách tương đương: dùng chỉ số — <code>while ((s2[i] = s1[i]) != &#x27;\\0&#x27;) i++;</code> — hoặc dùng con trỏ — <code>while ((*p2++ = *p1++));</code>. Đó là phương án A và B. C sai vì s2 có thể đã là mảng cố định không cần cấp phát, còn D nêu một MỐI NGUY (âm thầm tràn s2) chứ không phải điều đúng đắn để dựa vào.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which condition increases the word count in a sentence?<pre><code>#include &lt;stdio.h&gt;\n#include &lt;string.h&gt;\nint main() {\n    char s[1000];\n    int i, count = 0;\n    printf(&quot;Enter a sentence: &quot;);\n    fgets(s, sizeof(s), stdin);\n    for (i = 0; s[i] != &#x27;\\0&#x27;; i++) {\n        if (condition???) {\n            count++;\n        }\n    }\n    printf(&quot;Total words: %d\\n&quot;, count);\n    return 0;\n}</code></pre>|||Điều kiện nào làm tăng số ĐẾM TỪ trong một câu?<pre><code>#include &lt;stdio.h&gt;\n#include &lt;string.h&gt;\nint main() {\n    char s[1000];\n    int i, count = 0;\n    printf(&quot;Enter a sentence: &quot;);\n    fgets(s, sizeof(s), stdin);\n    for (i = 0; s[i] != &#x27;\\0&#x27;; i++) {\n        if (condition???) {\n            count++;\n        }\n    }\n    printf(&quot;Total words: %d\\n&quot;, count);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "<code>s[i] != &#x27; &#x27;</code>|||<code>s[i] != &#x27; &#x27;</code>"
            },
            {
              "text": "<code>s[i] != &#x27;\\n&#x27;</code>|||<code>s[i] != &#x27;\\n&#x27;</code>"
            },
            {
              "text": "<code>s[i] != &#x27; &#x27; &amp;&amp; (i == 0 || s[i-1] == &#x27; &#x27;)</code>|||<code>s[i] != &#x27; &#x27; &amp;&amp; (i == 0 || s[i-1] == &#x27; &#x27;)</code>"
            },
            {
              "text": "<code>s[i] == &#x27; &#x27; &amp;&amp; s[i-1] == &#x27; &#x27;</code>|||<code>s[i] == &#x27; &#x27; &amp;&amp; s[i-1] == &#x27; &#x27;</code>"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">To count WORDS you must count each word exactly once — at its FIRST character. Option C says precisely that: the current character is not a space, AND it is either the very first character of the string or the character before it was a space. Options A and B would count every letter, not every word, and D counts pairs of consecutive spaces.</div><div class=\"ml-vi\">Để đếm TỪ, bạn phải đếm mỗi từ đúng một lần — tại ký tự ĐẦU TIÊN của nó. Phương án C nói chính xác điều đó: ký tự hiện tại không phải dấu cách, VÀ nó hoặc là ký tự đầu chuỗi hoặc ký tự liền trước là dấu cách. Phương án A và B sẽ đếm từng chữ cái chứ không phải từng từ, còn D đếm các cặp dấu cách liên tiếp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following conditions will evaluate to true if <code>y &lt; z</code> is true?|||Điều kiện nào sau đây chắc chắn ĐÚNG nếu <code>y &lt; z</code> đúng?",
          "options": [
            {
              "text": "<code>x &lt; z &amp;&amp; y &lt; z</code>|||<code>x &lt; z &amp;&amp; y &lt; z</code>"
            },
            {
              "text": "<code>x &lt; z || y &lt; z</code>|||<code>x &lt; z || y &lt; z</code>"
            },
            {
              "text": "<code>y &gt; x || y &gt; z</code>|||<code>y &gt; x || y &gt; z</code>"
            },
            {
              "text": "<code>y &lt; z &amp;&amp; z &lt; x</code>|||<code>y &lt; z &amp;&amp; z &lt; x</code>"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">With an <code>||</code>, ONE true operand is enough for the whole expression to be true — so <code>x &lt; z || y &lt; z</code> is guaranteed true no matter what x is. The two <code>&amp;&amp;</code> options (A and D) also need a second, unknown condition to hold, and option C contains <code>y &gt; z</code>, which is the OPPOSITE of what we were told, plus <code>y &gt; x</code> about which we know nothing.</div><div class=\"ml-vi\">Với phép <code>||</code>, chỉ cần MỘT vế đúng là cả biểu thức đúng — nên <code>x &lt; z || y &lt; z</code> chắc chắn đúng bất kể x là gì. Hai phương án dùng <code>&amp;&amp;</code> (A và D) còn cần thêm một điều kiện chưa biết, còn phương án C chứa <code>y &gt; z</code> — ngược hẳn với giả thiết — cộng thêm <code>y &gt; x</code> mà ta không biết gì.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int x = 0;\n    if (x == 0)\n        printf(&quot;Hi&quot;);\n    else\n        printf(&quot;How are you&quot;);\n        printf(&quot;Hello&quot;);\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int x = 0;\n    if (x == 0)\n        printf(&quot;Hi&quot;);\n    else\n        printf(&quot;How are you&quot;);\n        printf(&quot;Hello&quot;);\n}</code></pre>",
          "options": [
            {
              "text": "Hi|||Hi"
            },
            {
              "text": "How are you|||How are you"
            },
            {
              "text": "Hello|||Hello"
            },
            {
              "text": "HiHello|||HiHello"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">Indentation does not create a block in C. Without braces, the else owns ONLY <code>printf(&quot;How are you&quot;);</code>, so the final <code>printf(&quot;Hello&quot;);</code> sits outside the if/else and always runs. x == 0 is true → \"Hi\" then \"Hello\" → HiHello. (Verified by running the code.)</div><div class=\"ml-vi\">Thụt lề KHÔNG tạo ra khối lệnh trong C. Không có ngoặc nhọn thì else chỉ bao gồm <code>printf(&quot;How are you&quot;);</code>, nên lệnh <code>printf(&quot;Hello&quot;);</code> cuối nằm ngoài if/else và luôn chạy. x == 0 đúng → \"Hi\" rồi \"Hello\" → HiHello. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does a variable store in memory?|||Một biến lưu cái gì trong bộ nhớ?",
          "options": [
            {
              "text": "Compiler instructions|||Chỉ thị của trình biên dịch"
            },
            {
              "text": "Debug information|||Thông tin gỡ lỗi"
            },
            {
              "text": "Binary data|||Dữ liệu nhị phân"
            },
            {
              "text": "Memory addresses of other programs|||Địa chỉ bộ nhớ của các chương trình khác"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">At the hardware level memory holds nothing but bits. Whatever you store — an int, a float, a character — is kept as binary data; the variable's TYPE is what tells the compiler how to interpret those bits. Options A, B and D describe things the compiler or debugger manages, not the content of a variable.</div><div class=\"ml-vi\">Ở mức phần cứng, bộ nhớ chỉ chứa các bit. Bất kể bạn lưu gì — số nguyên, số thực, ký tự — đều được giữ dưới dạng dữ liệu nhị phân; chính KIỂU của biến mới cho trình biên dịch biết cách diễn giải các bit đó. Phương án A, B và D mô tả những thứ do trình biên dịch hoặc trình gỡ lỗi quản lý, không phải nội dung của một biến.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How does a \"for\" loop differ from a \"while\" loop in C programming?|||Vòng lặp \"for\" khác vòng lặp \"while\" như thế nào trong lập trình C?",
          "options": [
            {
              "text": "A \"for\" loop is used for iterating over a sequence of elements, while a \"while\" loop is used to execute a block of code repeatedly as long as a condition is true.|||Vòng \"for\" dùng để duyệt qua một dãy phần tử, còn vòng \"while\" dùng để lặp một khối lệnh chừng nào điều kiện còn đúng."
            },
            {
              "text": "A \"for\" loop is primarily used for conditional statements, while a \"while\" loop is designed for sequential processing.|||Vòng \"for\" chủ yếu dùng cho câu lệnh điều kiện, còn vòng \"while\" thiết kế cho xử lý tuần tự."
            },
            {
              "text": "The use of \"for\" and \"while\" loops is interchangeable; there is no substantial difference between them.|||Dùng \"for\" hay \"while\" là như nhau; giữa chúng không có khác biệt đáng kể."
            },
            {
              "text": "A \"for\" loop is exclusively used with arrays, while a \"while\" loop is used with numerical calculations.|||Vòng \"for\" chỉ dùng với mảng, còn vòng \"while\" dùng với tính toán số học."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The practical distinction is about intent: <code>for</code> gathers initialisation, condition and increment in one header, which suits a KNOWN number of iterations (walking a sequence); <code>while</code> tests only a condition, which suits \"keep going until something happens\". They are technically interchangeable but option C ignores that difference in readability, and B and D invent restrictions that do not exist.</div><div class=\"ml-vi\">Khác biệt thực tế nằm ở ý định sử dụng: <code>for</code> gom khởi tạo, điều kiện và bước tăng vào một dòng đầu, hợp với số lần lặp ĐÃ BIẾT (duyệt một dãy); <code>while</code> chỉ kiểm tra điều kiện, hợp với kiểu \"cứ chạy tới khi nào xảy ra chuyện gì đó\". Về kỹ thuật chúng thay thế được cho nhau nhưng phương án C bỏ qua khác biệt về tính dễ đọc, còn B và D bịa ra những hạn chế không hề tồn tại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What term is commonly used to specify both the type and name of a variable or constant in a C programming language?|||Thuật ngữ nào thường dùng để chỉ việc nêu rõ CẢ kiểu lẫn tên của một biến hoặc hằng trong ngôn ngữ C?",
          "options": [
            {
              "text": "Identification|||Identification"
            },
            {
              "text": "Name|||Name"
            },
            {
              "text": "Declaration|||Declaration (Khai báo)"
            },
            {
              "text": "Definition|||Definition (Định nghĩa)"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Writing <code>int count;</code> — a type followed by a name — is a DECLARATION. \"Definition\" is the close cousin that also reserves storage or supplies a body (for functions the distinction matters: a prototype declares, the code block defines), but the term the course uses for stating type + name is declaration.</div><div class=\"ml-vi\">Viết <code>int count;</code> — một kiểu rồi tới một tên — chính là KHAI BÁO (declaration). \"Định nghĩa\" (definition) là khái niệm họ hàng, còn cấp phát chỗ nhớ hoặc cung cấp phần thân (với hàm thì phân biệt này quan trọng: nguyên mẫu là khai báo, khối mã là định nghĩa), nhưng thuật ngữ môn học dùng cho việc nêu kiểu + tên là declaration.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What benefit does #define offer when dealing with magic values in code?|||Chỉ thị #define mang lại lợi ích gì khi xử lý các \"magic value\" trong mã?",
          "options": [
            {
              "text": "It improves code portability|||Cải thiện tính khả chuyển của mã"
            },
            {
              "text": "It makes the code shorter|||Làm cho mã ngắn hơn"
            },
            {
              "text": "It prevents the use of symbolic names|||Ngăn việc dùng tên tượng trưng"
            },
            {
              "text": "It increases code complexity|||Làm mã phức tạp hơn"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A \"magic value\" is a raw literal such as <code>3.14159</code> or <code>100</code> scattered through the code. Replacing it with <code>#define PI 3.14159</code> gives it a single symbolic name defined in one place, so a value that has to change per platform or per build is changed once — that is what makes the code portable and maintainable. Option C is the exact opposite of what #define does, and it neither shortens the code nor adds complexity.</div><div class=\"ml-vi\">\"Magic value\" là con số trần như <code>3.14159</code> hay <code>100</code> nằm rải rác trong mã. Thay bằng <code>#define PI 3.14159</code> sẽ cho nó một tên tượng trưng khai báo ở MỘT chỗ, nên giá trị cần đổi theo nền tảng hay theo bản build chỉ phải sửa một lần — đó chính là điều làm mã khả chuyển và dễ bảo trì. Phương án C nói ngược hẳn tác dụng của #define, còn #define không làm mã ngắn đi cũng không làm phức tạp thêm.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the result of the following expression?<br><code>int a = 8, b = 6, c = 4;  b++ * ++c + --a;</code>|||Kết quả của biểu thức sau là gì?<br><code>int a = 8, b = 6, c = 4;  b++ * ++c + --a;</code>",
          "options": [
            {
              "text": "16|||16"
            },
            {
              "text": "28|||28"
            },
            {
              "text": "37|||37"
            },
            {
              "text": "32|||32"
            },
            {
              "text": "-28|||-28"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>b++</code> is post-increment: it yields the OLD value 6 (b then becomes 7). <code>++c</code> is pre-increment: c becomes 5 and yields 5. <code>--a</code> makes a = 7 and yields 7. Multiplication binds tighter than addition, so the expression is 6 × 5 + 7 = 30 + 7 = 37.</div><div class=\"ml-vi\"><code>b++</code> là tăng SAU: nó cho giá trị CŨ là 6 (b sau đó thành 7). <code>++c</code> là tăng TRƯỚC: c thành 5 và cho giá trị 5. <code>--a</code> làm a = 7 và cho giá trị 7. Phép nhân ưu tiên hơn phép cộng nên biểu thức là 6 × 5 + 7 = 30 + 7 = 37.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output?<pre><code>int a = 8;\nint b = 3;\nint result = a % b * 2;\nprintf(&quot;%d&quot;, result);</code></pre>|||Đoạn mã sau in ra gì?<pre><code>int a = 8;\nint b = 3;\nint result = a % b * 2;\nprintf(&quot;%d&quot;, result);</code></pre>",
          "options": [
            {
              "text": "2|||2"
            },
            {
              "text": "4|||4"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "5|||5"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>%</code> and <code>*</code> have the SAME precedence and associate left to right, so the expression is <code>(a % b) * 2</code>, not <code>a % (b * 2)</code>. 8 % 3 = 2, then 2 × 2 = 4. (If it had been grouped the other way the answer would be 8 % 6 = 2 — which is exactly the distractor in option A.)</div><div class=\"ml-vi\"><code>%</code> và <code>*</code> có CÙNG độ ưu tiên và kết hợp từ trái sang phải, nên biểu thức là <code>(a % b) * 2</code> chứ không phải <code>a % (b * 2)</code>. 8 % 3 = 2, rồi 2 × 2 = 4. (Nếu nhóm theo cách kia thì kết quả là 8 % 6 = 2 — chính là phương án nhiễu A.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "In a C program, what happens if none of the conditions in an if-else statement are true?|||Trong chương trình C, điều gì xảy ra nếu KHÔNG điều kiện nào trong câu lệnh if-else đúng?",
          "options": [
            {
              "text": "The program will skip the if-else block and continue with the next statement.|||Chương trình bỏ qua khối if-else và chạy tiếp câu lệnh sau đó."
            },
            {
              "text": "The program will raise an error.|||Chương trình báo lỗi."
            },
            {
              "text": "The else if block will be executed.|||Khối else if sẽ được thực thi."
            },
            {
              "text": "The program will terminate abruptly.|||Chương trình kết thúc đột ngột."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">An <code>if</code> chain without a final <code>else</code> simply does nothing when every condition is false — that is not an error condition in C. Execution continues at the first statement after the chain. (Option C is wrong because an <code>else if</code> is itself guarded by a condition; if that condition is false too, it does not run either.)</div><div class=\"ml-vi\">Chuỗi <code>if</code> không có <code>else</code> cuối cùng thì đơn giản là không làm gì khi mọi điều kiện đều sai — đây không phải lỗi trong C. Chương trình chạy tiếp từ câu lệnh ngay sau chuỗi đó. (Phương án C sai vì bản thân <code>else if</code> cũng có điều kiện riêng; nếu điều kiện đó cũng sai thì nó cũng không chạy.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will the following program output?<pre><code>#include &lt;stdio.h&gt;\n\nint main()\n{\n    int a = -5;\n\n    switch ((a &gt; 0) - (a &lt; 0)) {\n        case 1:\n            printf(&quot;a is an positive number.&quot;);\n            break;\n        case -1:\n            printf(&quot;a is an negative number.&quot;);\n            break;\n        default:\n            printf(&quot;a is zero.&quot;);\n    }\n\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\n\nint main()\n{\n    int a = -5;\n\n    switch ((a &gt; 0) - (a &lt; 0)) {\n        case 1:\n            printf(&quot;a is an positive number.&quot;);\n            break;\n        case -1:\n            printf(&quot;a is an negative number.&quot;);\n            break;\n        default:\n            printf(&quot;a is zero.&quot;);\n    }\n\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "a is an positive number.|||a is an positive number."
            },
            {
              "text": "a is an negative number.|||a is an negative number."
            },
            {
              "text": "a is zero.|||a is zero."
            },
            {
              "text": "An error will be raised.|||Chương trình báo lỗi."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The expression <code>(a &gt; 0) - (a &lt; 0)</code> is the classic \"sign\" trick: it gives +1 for a positive number, -1 for a negative one and 0 for zero. With a = -5, <code>(a &gt; 0)</code> is 0 and <code>(a &lt; 0)</code> is 1, so the switch value is 0 - 1 = -1 and <code>case -1</code> runs. Negative case labels are perfectly legal, so there is no error.</div><div class=\"ml-vi\">Biểu thức <code>(a &gt; 0) - (a &lt; 0)</code> là mẹo lấy \"dấu\" kinh điển: cho +1 với số dương, -1 với số âm và 0 với số không. Với a = -5, <code>(a &gt; 0)</code> bằng 0 và <code>(a &lt; 0)</code> bằng 1, nên giá trị switch là 0 - 1 = -1 và nhánh <code>case -1</code> chạy. Nhãn case âm hoàn toàn hợp lệ nên không có lỗi.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Real-world example of a switch statement in C is:|||Ví dụ thực tế của câu lệnh switch trong C là:",
          "options": [
            {
              "text": "Check the day of the week.|||Kiểm tra thứ trong tuần."
            },
            {
              "text": "Sort an array ascending.|||Sắp xếp mảng tăng dần."
            },
            {
              "text": "Sort an array descending.|||Sắp xếp mảng giảm dần."
            },
            {
              "text": "Find the average value of a sequence.|||Tìm giá trị trung bình của một dãy."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A switch fits a variable that takes a small set of DISCRETE values — day 1…7, a menu choice, an operator character. Sorting and averaging are loop-and-compare algorithms with no fixed set of cases to branch on, so a switch is useless for them.</div><div class=\"ml-vi\">Switch hợp với biến nhận một tập nhỏ các giá trị RỜI RẠC — thứ 1…7, lựa chọn menu, ký tự toán tử. Sắp xếp và tính trung bình là thuật toán lặp-và-so-sánh, không có tập nhãn cố định để rẽ nhánh nên switch vô dụng với chúng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int i,j,result=0;\n    for(i=3;i&lt;=5;i++){\n        for(j=5;j&gt;i;j--)\n        result+=j;\n    }\n    printf(&quot;%d&quot;,result);\n    return 0;\n}</code></pre>|||Đoạn mã sau chạy ra kết quả gì?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int i,j,result=0;\n    for(i=3;i&lt;=5;i++){\n        for(j=5;j&gt;i;j--)\n        result+=j;\n    }\n    printf(&quot;%d&quot;,result);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "14|||14"
            },
            {
              "text": "15|||15"
            },
            {
              "text": "16|||16"
            },
            {
              "text": "20|||20"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Trace the inner loop for each i. i = 3: j runs 5, 4 → adds 9. i = 4: j runs 5 only → adds 5. i = 5: the condition <code>j &gt; i</code> is false immediately → adds nothing. Total 9 + 5 + 0 = 14.</div><div class=\"ml-vi\">Lần theo vòng trong ứng với từng i. i = 3: j chạy 5, 4 → cộng 9. i = 4: j chỉ chạy 5 → cộng 5. i = 5: điều kiện <code>j &gt; i</code> sai ngay → không cộng gì. Tổng 9 + 5 + 0 = 14.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Consider the following program. What will be printed to the screen?<pre><code>#include&lt;stdio.h&gt;\n\nint main()\n{\n   char i, j;\n   for (i = &#x27;A&#x27;; i &lt;= &#x27;E&#x27;; i++)\n   {\n      for (j = &#x27;A&#x27;; j &lt;= i; j++)\n      {\n         printf(&quot;%c&quot;, i);\n      }\n      printf(&quot;\\n&quot;);\n   }\n   return 0;\n}</code></pre>|||Xét chương trình sau. Màn hình sẽ in ra gì?<pre><code>#include&lt;stdio.h&gt;\n\nint main()\n{\n   char i, j;\n   for (i = &#x27;A&#x27;; i &lt;= &#x27;E&#x27;; i++)\n   {\n      for (j = &#x27;A&#x27;; j &lt;= i; j++)\n      {\n         printf(&quot;%c&quot;, i);\n      }\n      printf(&quot;\\n&quot;);\n   }\n   return 0;\n}</code></pre>",
          "options": [
            {
              "text": "A<br>BB<br>CCC<br>DDDD<br>EEEEE|||A<br>BB<br>CCC<br>DDDD<br>EEEEE"
            },
            {
              "text": "AAAAA<br>BBBB<br>CCC<br>DD<br>E|||AAAAA<br>BBBB<br>CCC<br>DD<br>E"
            },
            {
              "text": "A<br>AB<br>ABC<br>ABCD<br>ABCDE|||A<br>AB<br>ABC<br>ABCD<br>ABCDE"
            },
            {
              "text": "A<br>AA<br>AAA<br>AAAA<br>AAAAA|||A<br>AA<br>AAA<br>AAAA<br>AAAAA"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Two things decide the answer. WHAT is printed: the inner printf prints <code>i</code>, not <code>j</code> — so every character on a row is the same letter (this rules out C). HOW MANY times: j runs from 'A' up to i, which is 1 time for 'A', 2 for 'B', … 5 for 'E' — the rows grow, not shrink (this rules out B and D). Result: A / BB / CCC / DDDD / EEEEE.</div><div class=\"ml-vi\">Hai điều quyết định đáp án. IN CÁI GÌ: printf bên trong in <code>i</code> chứ không phải <code>j</code> — nên mọi ký tự trên một dòng đều là cùng một chữ cái (loại C). IN BAO NHIÊU LẦN: j chạy từ 'A' tới i, tức 1 lần với 'A', 2 lần với 'B', … 5 lần với 'E' — các dòng DÀI DẦN chứ không ngắn dần (loại B và D). Kết quả: A / BB / CCC / DDDD / EEEEE.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What happens when you use a break statement inside a for loop?|||Điều gì xảy ra khi dùng câu lệnh break bên trong vòng for?",
          "options": [
            {
              "text": "The loop exits immediately.|||Vòng lặp thoát ngay lập tức."
            },
            {
              "text": "The loop continues with the next iteration and skips the remaining statements.|||Vòng lặp chạy tiếp lượt kế và bỏ qua các câu lệnh còn lại."
            },
            {
              "text": "The program terminates completely, and all variables are destroyed.|||Chương trình kết thúc hoàn toàn và mọi biến bị huỷ."
            },
            {
              "text": "Nothing happens; the break statement is completely ignored in for loops|||Không có gì xảy ra; break bị bỏ qua hoàn toàn trong vòng for"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>break</code> leaves the loop at once and execution resumes at the first statement after it. Option B describes <code>continue</code> — that is the pair students most often mix up — and option C describes <code>exit()</code> or <code>return</code> from main.</div><div class=\"ml-vi\"><code>break</code> thoát khỏi vòng lặp ngay lập tức và chương trình chạy tiếp từ câu lệnh ngay sau vòng lặp. Phương án B mô tả <code>continue</code> — cặp mà sinh viên hay nhầm nhất — còn phương án C mô tả <code>exit()</code> hoặc <code>return</code> từ main.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "(Choose 1 answer) What will the code bellow print when executed?<pre><code>double a = -7.5, b = 7.5;\nprintf( &quot;%.0f : %.0f\\n&quot;, ceil( a ), ceil( b ) );\nprintf( &quot;%.0f : %.0f\\n&quot;, floor( a ), floor( b ) );</code></pre>|||(Chọn 1 đáp án) Đoạn mã sau in ra gì?<pre><code>double a = -7.5, b = 7.5;\nprintf( &quot;%.0f : %.0f\\n&quot;, ceil( a ), ceil( b ) );\nprintf( &quot;%.0f : %.0f\\n&quot;, floor( a ), floor( b ) );</code></pre>",
          "options": [
            {
              "text": "-7 : 8<br>-8 : 7|||-7 : 8<br>-8 : 7"
            },
            {
              "text": "-7 : 7<br>-8 : 8|||-7 : 7<br>-8 : 8"
            },
            {
              "text": "-8 : 7<br>-8 : 7|||-8 : 7<br>-8 : 7"
            },
            {
              "text": "-8 : 7<br>-7 : 8|||-8 : 7<br>-7 : 8"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>ceil</code> always rounds toward +∞ and <code>floor</code> always rounds toward -∞ — think \"up the number line\" and \"down the number line\", not \"away from zero\". So ceil(-7.5) = -7 (up), ceil(7.5) = 8; floor(-7.5) = -8 (down), floor(7.5) = 7. Line 1 is \"-7 : 8\" and line 2 is \"-8 : 7\". The negative value is where most people slip.</div><div class=\"ml-vi\"><code>ceil</code> luôn làm tròn về phía +∞ còn <code>floor</code> luôn làm tròn về phía -∞ — hãy nghĩ \"lên trục số\" và \"xuống trục số\", không phải \"ra xa số 0\". Vậy ceil(-7.5) = -7 (lên), ceil(7.5) = 8; floor(-7.5) = -8 (xuống), floor(7.5) = 7. Dòng 1 là \"-7 : 8\" và dòng 2 là \"-8 : 7\". Số âm là chỗ đa số bị nhầm.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "In module design, what does high \"cohesion\" mean?|||Trong thiết kế module, \"cohesion\" (độ gắn kết) CAO nghĩa là gì?",
          "options": [
            {
              "text": "A module performs a single, specific task.|||Một module thực hiện MỘT nhiệm vụ cụ thể duy nhất."
            },
            {
              "text": "A module performs multiple unrelated tasks.|||Một module thực hiện nhiều nhiệm vụ không liên quan."
            },
            {
              "text": "A module shares data with many other modules|||Một module chia sẻ dữ liệu với nhiều module khác"
            },
            {
              "text": "A module can be used in multiple programs.|||Một module có thể dùng trong nhiều chương trình."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Cohesion measures how focused a module is INTERNALLY: high cohesion = everything in it serves one purpose. Option B is exactly LOW cohesion. Option C describes high COUPLING (a separate metric — and one you want LOW), and option D describes reusability, which is a consequence of good design rather than the definition of cohesion.</div><div class=\"ml-vi\">Cohesion đo mức độ TẬP TRUNG bên trong một module: cohesion cao = mọi thứ trong module phục vụ một mục đích duy nhất. Phương án B chính là cohesion THẤP. Phương án C mô tả COUPLING cao (một chỉ số khác — và là thứ bạn muốn THẤP), còn phương án D nói về khả năng tái sử dụng, vốn là hệ quả của thiết kế tốt chứ không phải định nghĩa của cohesion.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The function which will return the average of two real numbers should be prototyped as:|||Hàm trả về giá trị trung bình của hai số thực nên được khai báo nguyên mẫu như thế nào?",
          "options": [
            {
              "text": "<code>int average( double, double);</code>|||<code>int average( double, double);</code>"
            },
            {
              "text": "<code>double average( double, double);</code>|||<code>double average( double, double);</code>"
            },
            {
              "text": "<code>char average( double, double);</code>|||<code>char average( double, double);</code>"
            },
            {
              "text": "<code>void average( double, double);</code>|||<code>void average( double, double);</code>"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The average of two real numbers is itself a real number, so the RETURN type must be floating-point — <code>double</code>. <code>int</code> and <code>char</code> would truncate the fractional part (the average of 1.0 and 2.0 would come back as 1 instead of 1.5), and <code>void</code> returns nothing at all.</div><div class=\"ml-vi\">Trung bình của hai số thực cũng là một số thực nên kiểu TRẢ VỀ phải là số thực — <code>double</code>. <code>int</code> và <code>char</code> sẽ cắt mất phần thập phân (trung bình của 1.0 và 2.0 sẽ trả về 1 thay vì 1.5), còn <code>void</code> thì không trả về gì cả.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int *ptr, a = 10;\n    ptr = &amp;a;\n    *ptr += 1;\n    printf(&quot;%d,%d\\n&quot;, *ptr, a);\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int *ptr, a = 10;\n    ptr = &amp;a;\n    *ptr += 1;\n    printf(&quot;%d,%d\\n&quot;, *ptr, a);\n}</code></pre>",
          "options": [
            {
              "text": "10,10|||10,10"
            },
            {
              "text": "10,11|||10,11"
            },
            {
              "text": "11,10|||11,10"
            },
            {
              "text": "11,11|||11,11"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">After <code>ptr = &amp;a</code>, the expressions <code>*ptr</code> and <code>a</code> name the SAME memory cell. <code>*ptr += 1</code> raises that cell from 10 to 11, so both printed values are 11 — they can never disagree, which immediately rules out options B and C.</div><div class=\"ml-vi\">Sau <code>ptr = &amp;a</code>, hai biểu thức <code>*ptr</code> và <code>a</code> chỉ CÙNG một ô nhớ. <code>*ptr += 1</code> nâng ô đó từ 10 lên 11, nên hai giá trị in ra đều là 11 — chúng không thể khác nhau, điều này loại ngay phương án B và C.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>#include &lt;stdio.h&gt;\nint num(int a, int b){\n    int sum;\n    sum = a + b;\n    return sum;\n}\n\nint main()\n{\n    int a, b, result;\n    a = 10;\n    b= 12;\n    result = num(a, b);\n    printf(&quot;%d&quot;, result);\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint num(int a, int b){\n    int sum;\n    sum = a + b;\n    return sum;\n}\n\nint main()\n{\n    int a, b, result;\n    a = 10;\n    b= 12;\n    result = num(a, b);\n    printf(&quot;%d&quot;, result);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "22|||22"
            },
            {
              "text": "10|||10"
            },
            {
              "text": "12|||12"
            },
            {
              "text": "21|||21"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A straightforward call: <code>num(10, 12)</code> computes 10 + 12 = 22 and returns it into <code>result</code>. Note the parameters inside num are LOCAL copies that happen to share the names a and b with main's variables — that shadowing changes nothing here.</div><div class=\"ml-vi\">Một lời gọi đơn giản: <code>num(10, 12)</code> tính 10 + 12 = 22 rồi trả về cho <code>result</code>. Lưu ý các tham số bên trong num là bản sao CỤC BỘ tình cờ trùng tên a, b với biến của main — việc trùng tên này không ảnh hưởng gì ở đây.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the returned type of the sqrt() function from the math.h library in C?|||Hàm sqrt() trong thư viện math.h của C trả về kiểu gì?",
          "options": [
            {
              "text": "double|||double"
            },
            {
              "text": "float|||float"
            },
            {
              "text": "int|||int"
            },
            {
              "text": "long|||long"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">All the standard math.h functions (sqrt, pow, sin, log, …) take and return <code>double</code> for maximum precision. The <code>float</code> variants exist but have an f suffix — <code>sqrtf()</code> — and the <code>long double</code> ones end in l.</div><div class=\"ml-vi\">Mọi hàm chuẩn của math.h (sqrt, pow, sin, log, …) đều nhận và trả về <code>double</code> để có độ chính xác cao nhất. Bản dùng <code>float</code> vẫn tồn tại nhưng có hậu tố f — <code>sqrtf()</code> — còn bản <code>long double</code> kết thúc bằng l.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The function islower() returns a non-zero value if a character is:|||Hàm islower() trả về giá trị khác 0 nếu ký tự là:",
          "options": [
            {
              "text": "A lowercase letter|||Chữ cái viết thường"
            },
            {
              "text": "An uppercase letter|||Chữ cái viết hoa"
            },
            {
              "text": "A digit|||Chữ số"
            },
            {
              "text": "A punctuation character|||Ký tự dấu câu"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The ctype.h family is named after what it tests: <code>islower</code> → lowercase, <code>isupper</code> → uppercase, <code>isdigit</code> → digit, <code>ispunct</code> → punctuation. They return non-zero (true) on a match and 0 otherwise.</div><div class=\"ml-vi\">Họ hàm trong ctype.h được đặt tên theo đúng thứ chúng kiểm tra: <code>islower</code> → chữ thường, <code>isupper</code> → chữ hoa, <code>isdigit</code> → chữ số, <code>ispunct</code> → dấu câu. Chúng trả về khác 0 (đúng) khi khớp và 0 khi không.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which library function returns a pseudo-random number in the range 0 to RAND_MAX?|||Hàm thư viện nào trả về một số giả ngẫu nhiên trong khoảng 0 đến RAND_MAX?",
          "options": [
            {
              "text": "random()|||random()"
            },
            {
              "text": "rand()|||rand()"
            },
            {
              "text": "generate_random()|||generate_random()"
            },
            {
              "text": "getrand()|||getrand()"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>rand()</code> from <code>stdlib.h</code> is the standard C generator; it returns an int between 0 and <code>RAND_MAX</code>. Pair it with <code>srand(time(NULL))</code> to get a different sequence per run. <code>random()</code> is a POSIX extension, not standard C, and the other two do not exist.</div><div class=\"ml-vi\"><code>rand()</code> trong <code>stdlib.h</code> là bộ sinh số chuẩn của C; nó trả về một số nguyên từ 0 đến <code>RAND_MAX</code>. Dùng kèm <code>srand(time(NULL))</code> để mỗi lần chạy cho dãy khác nhau. <code>random()</code> là phần mở rộng POSIX chứ không thuộc C chuẩn, còn hai hàm kia không tồn tại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is true about the isdigit() function in ctype.h?|||Phát biểu nào ĐÚNG về hàm isdigit() trong ctype.h?",
          "options": [
            {
              "text": "It checks if a character is an alphabet.|||Nó kiểm tra ký tự có phải chữ cái không."
            },
            {
              "text": "It returns to a non-zero value if the character is a digit (0-9).|||Nó trả về giá trị khác 0 nếu ký tự là chữ số (0-9)."
            },
            {
              "text": "It only works with float inputs.|||Nó chỉ làm việc với dữ liệu vào kiểu float."
            },
            {
              "text": "It converts a digit to integer.|||Nó chuyển một chữ số thành số nguyên."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>isdigit(c)</code> tests only whether the CHARACTER c is one of '0'…'9' and returns non-zero if so. Checking for a letter is <code>isalpha</code> (option A); converting a digit character to its numeric value is done with <code>c - &#x27;0&#x27;</code> or <code>atoi</code> (option D).</div><div class=\"ml-vi\"><code>isdigit(c)</code> chỉ kiểm tra xem KÝ TỰ c có nằm trong '0'…'9' hay không và trả về khác 0 nếu đúng. Kiểm tra chữ cái là việc của <code>isalpha</code> (phương án A); chuyển ký tự số thành giá trị số dùng <code>c - &#x27;0&#x27;</code> hoặc <code>atoi</code> (phương án D).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "(Choose 1 answer) What is the output of this C code?<pre><code>#include &lt;stdio.h&gt;\n#include &lt;conio.h&gt;\nint main() {\n    int n = 267, *pn = &amp;n;\n    char* pc = pn;\n    *pc = 0;\n    printf(&quot;n = %d&quot;, n);\n    return 0;\n}</code></pre>|||(Chọn 1 đáp án) Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\n#include &lt;conio.h&gt;\nint main() {\n    int n = 267, *pn = &amp;n;\n    char* pc = pn;\n    *pc = 0;\n    printf(&quot;n = %d&quot;, n);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "n = 0|||n = 0"
            },
            {
              "text": "n = 267|||n = 267"
            },
            {
              "text": "n = 256|||n = 256"
            },
            {
              "text": "error|||error"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">267 in hex is 0x0000010B, i.e. the byte pattern 0B 01 00 00 on a little-endian machine. <code>pc</code> is a <code>char*</code> aimed at the same address, so <code>*pc = 0</code> zeroes only the LOWEST byte (0x0B), leaving 0x00000100 = 256. Writing through a char pointer touches one byte, not the whole int — that is why the answer is not 0. Verified by compiling and running this code.</div><div class=\"ml-vi\">267 ở hệ 16 là 0x0000010B, tức chuỗi byte 0B 01 00 00 trên máy little-endian. <code>pc</code> là <code>char*</code> trỏ vào cùng địa chỉ nên <code>*pc = 0</code> chỉ xoá byte THẤP NHẤT (0x0B), còn lại 0x00000100 = 256. Ghi qua con trỏ char chỉ tác động MỘT byte chứ không phải cả số int — vì thế đáp án không phải 0. Đã biên dịch và chạy thử để kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Consider the following code:<pre><code>int func(int* a, int n){\n    int S = 0;\n    for(int i = 0; i &lt; n; i++) {\n        S = S + (a[i] % 2)*a[i];\n    }\n    return S;\n}</code></pre>What does the above code snippet do?|||Xét đoạn mã sau:<pre><code>int func(int* a, int n){\n    int S = 0;\n    for(int i = 0; i &lt; n; i++) {\n        S = S + (a[i] % 2)*a[i];\n    }\n    return S;\n}</code></pre>Đoạn mã trên làm gì?",
          "options": [
            {
              "text": "Calculates the sum of the absolute value of all odd elements in the array a of size n.|||Tính tổng TRỊ TUYỆT ĐỐI của tất cả phần tử LẺ trong mảng a kích thước n."
            },
            {
              "text": "Calculates the sum of all odd elements in the array a of size n.|||Tính tổng tất cả phần tử lẻ trong mảng a kích thước n."
            },
            {
              "text": "Calculates the sum of all even elements in the array a of size n.|||Tính tổng tất cả phần tử chẵn trong mảng a kích thước n."
            },
            {
              "text": "Calculates the sum of squares of all elements in the array a of size n.|||Tính tổng bình phương tất cả phần tử trong mảng a kích thước n."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">For an even element <code>a[i] % 2</code> is 0, so it contributes nothing — the sum is over odd elements only (this rules out C and D). The subtlety is the sign: in C the remainder takes the sign of the dividend, so a NEGATIVE odd number gives <code>a[i] % 2 == -1</code> and the term becomes <code>(-1) * a[i]</code> = |a[i]|. Every odd element is therefore added as its absolute value — answer A, not B. Verified by running it on {3, -5, 4, 7}, which returns 15 = 3 + 5 + 7.</div><div class=\"ml-vi\">Với phần tử chẵn thì <code>a[i] % 2</code> bằng 0 nên không đóng góp gì — tổng chỉ tính trên phần tử lẻ (loại C và D). Điểm tinh tế nằm ở DẤU: trong C, phần dư mang dấu của số bị chia, nên số lẻ ÂM cho <code>a[i] % 2 == -1</code> và số hạng thành <code>(-1) * a[i]</code> = |a[i]|. Vì vậy mọi phần tử lẻ được cộng vào dưới dạng trị tuyệt đối — đáp án A chứ không phải B. Đã chạy thử với {3, -5, 4, 7}, kết quả 15 = 3 + 5 + 7.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the expression <code>sizeof(arr) / sizeof(arr[0])</code> evaluate to, where arr is an array?|||Biểu thức <code>sizeof(arr) / sizeof(arr[0])</code> cho ra giá trị gì, với arr là một mảng?",
          "options": [
            {
              "text": "The number of elements in arr|||Số phần tử của mảng arr"
            },
            {
              "text": "The size of arr in bytes|||Kích thước của arr tính bằng byte"
            },
            {
              "text": "The number of bytes occupied by each element in arr|||Số byte mà mỗi phần tử của arr chiếm"
            },
            {
              "text": "The total size of arr in bytes|||Tổng kích thước của arr tính bằng byte"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Total bytes ÷ bytes per element = number of elements. For <code>int arr[10]</code> that is 40 / 4 = 10. This is the standard C idiom for array length. ⚠️ It only works where the real array is visible — inside a function that received <code>int arr[]</code> the parameter has decayed to a pointer and the trick silently gives the wrong answer.</div><div class=\"ml-vi\">Tổng số byte ÷ số byte mỗi phần tử = số phần tử. Với <code>int arr[10]</code> thì đó là 40 / 4 = 10. Đây là cách viết chuẩn để lấy độ dài mảng trong C. ⚠️ Nó chỉ đúng ở nơi nhìn thấy mảng thật — bên trong một hàm nhận <code>int arr[]</code> thì tham số đã suy biến thành con trỏ và mẹo này âm thầm cho kết quả sai.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int a,b,c;\n    a = b = c = 10;\n    c = a++ || ++b &amp;&amp; ++c;\n    printf(&quot;%d %d %d&quot;,c, a, b);\n    return 0;\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int a,b,c;\n    a = b = c = 10;\n    c = a++ || ++b &amp;&amp; ++c;\n    printf(&quot;%d %d %d&quot;,c, a, b);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "1 11 10|||1 11 10"
            },
            {
              "text": "10 11 1|||10 11 1"
            },
            {
              "text": "10 11 10|||10 11 10"
            },
            {
              "text": "1 1 10|||1 1 10"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>&amp;&amp;</code> binds tighter than <code>||</code>, so the expression is <code>a++ || (++b &amp;&amp; ++c)</code>. <code>a++</code> yields the old value 10, which is TRUE, so <code>||</code> SHORT-CIRCUITS: the whole right-hand side is never evaluated and <code>++b</code> never runs — b stays 10. A logical expression evaluates to 1, so c = 1, while a was still incremented to 11. Output \"1 11 10\". (Verified by running the code.)</div><div class=\"ml-vi\"><code>&amp;&amp;</code> ưu tiên cao hơn <code>||</code> nên biểu thức là <code>a++ || (++b &amp;&amp; ++c)</code>. <code>a++</code> cho giá trị cũ là 10, tức ĐÚNG, nên <code>||</code> NGẮN MẠCH: toàn bộ vế phải không được tính và <code>++b</code> không hề chạy — b vẫn là 10. Biểu thức logic có giá trị 1 nên c = 1, còn a vẫn được tăng thành 11. Kết quả \"1 11 10\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the C program?<pre><code>int arr[5] = { 2, 3, 5, 4, 7 };\nint *ptr = (&amp;arr + 1);\nprintf(&quot;%d %d\\n&quot;, *(arr + 1), *(ptr - 1));</code></pre>|||Chương trình C sau in ra gì?<pre><code>int arr[5] = { 2, 3, 5, 4, 7 };\nint *ptr = (&amp;arr + 1);\nprintf(&quot;%d %d\\n&quot;, *(arr + 1), *(ptr - 1));</code></pre>",
          "options": [
            {
              "text": "2 3|||2 3"
            },
            {
              "text": "3 2|||3 2"
            },
            {
              "text": "3 7|||3 7"
            },
            {
              "text": "2 6356728|||2 6356728"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Two different pointer types are at play. <code>arr</code> decays to <code>int*</code>, so <code>*(arr + 1)</code> is simply arr[1] = 3. But <code>&amp;arr</code> has type <code>int (*)[5]</code> — a pointer to the WHOLE array — so <code>&amp;arr + 1</code> jumps 5 ints forward, one past the end. Stored in an <code>int*</code>, <code>ptr - 1</code> then steps back one int to the LAST element, arr[4] = 7. Output \"3 7\". (Verified by running the code.)</div><div class=\"ml-vi\">Có hai kiểu con trỏ khác nhau ở đây. <code>arr</code> suy biến thành <code>int*</code> nên <code>*(arr + 1)</code> chỉ là arr[1] = 3. Nhưng <code>&amp;arr</code> có kiểu <code>int (*)[5]</code> — con trỏ tới TOÀN BỘ mảng — nên <code>&amp;arr + 1</code> nhảy qua 5 phần tử int, tới ngay sau phần tử cuối. Khi lưu vào <code>int*</code>, phép <code>ptr - 1</code> lùi lại một int về phần tử CUỐI, arr[4] = 7. Kết quả \"3 7\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Why is an array considered an efficient data structure for index-based element access?|||Vì sao mảng được coi là cấu trúc dữ liệu hiệu quả cho việc truy cập phần tử theo chỉ số?",
          "options": [
            {
              "text": "Because arrays allow fast insertion/deletion of elements|||Vì mảng cho phép chèn/xoá phần tử nhanh"
            },
            {
              "text": "Because elements in an array are allocated in scattered memory locations|||Vì các phần tử của mảng nằm rải rác trong bộ nhớ"
            },
            {
              "text": "Because elements can be accessed directly by unique index|||Vì có thể truy cập trực tiếp từng phần tử bằng chỉ số duy nhất"
            },
            {
              "text": "Because arrays automatically expand in size when new elements are added|||Vì mảng tự động mở rộng kích thước khi thêm phần tử mới"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Elements are stored CONTIGUOUSLY and are all the same size, so the machine computes the address of <code>a[i]</code> as base + i × size and reaches it in one step — O(1), no scanning. Option B states the opposite of contiguous storage; A is false (inserting in the middle means shifting everything after it); D is false for plain C arrays, whose size is fixed.</div><div class=\"ml-vi\">Các phần tử được lưu LIỀN KỀ và cùng kích thước nên máy tính địa chỉ của <code>a[i]</code> bằng địa_chỉ_đầu + i × kích_thước và tới đó trong một bước — O(1), không phải duyệt. Phương án B nói ngược với việc lưu liền kề; A sai (chèn vào giữa phải dịch toàn bộ phần sau); D sai với mảng C thường vì kích thước là cố định.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following program?<pre><code>int main()\n{\n        int i = 101;\n        int *p = &amp;i;\n        printf(&quot;%d\\n&quot;, *p++);\n        return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>int main()\n{\n        int i = 101;\n        int *p = &amp;i;\n        printf(&quot;%d\\n&quot;, *p++);\n        return 0;\n}</code></pre>",
          "options": [
            {
              "text": "101|||101"
            },
            {
              "text": "102|||102"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "Address of i|||Địa chỉ của i"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">In <code>*p++</code> the post-increment binds to the POINTER, not to what it points at, and it happens AFTER the value is taken. So printf receives <code>*p</code> = 101; only then does p move on (to memory nobody reads). To print 102 you would need <code>++(*p)</code>, and to print the address you would need <code>p</code> with <code>%p</code>. (Verified by running the code.)</div><div class=\"ml-vi\">Trong <code>*p++</code>, phép tăng sau gắn với CON TRỎ chứ không phải giá trị nó trỏ tới, và nó xảy ra SAU khi giá trị đã được lấy. Vì vậy printf nhận <code>*p</code> = 101; chỉ sau đó p mới dịch đi (tới vùng nhớ chẳng ai đọc). Muốn in 102 phải viết <code>++(*p)</code>, còn muốn in địa chỉ phải dùng <code>p</code> với <code>%p</code>. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which sorting algorithm repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order?|||Thuật toán sắp xếp nào lặp đi lặp lại việc duyệt danh sách, so sánh các phần tử KỀ NHAU và hoán đổi nếu sai thứ tự?",
          "options": [
            {
              "text": "Bubble sort|||Bubble sort (sắp xếp nổi bọt)"
            },
            {
              "text": "Selection sort|||Selection sort (sắp xếp chọn)"
            },
            {
              "text": "Binary sort|||Binary sort"
            },
            {
              "text": "None of the others|||Không đáp án nào"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The description — compare ADJACENT pairs and swap — is exactly bubble sort; large values \"bubble\" to the end pass after pass. Selection sort instead scans for the minimum of the remaining part and puts it in place with one swap per pass, and \"binary sort\" is not a standard sorting algorithm (binary SEARCH is a search, not a sort).</div><div class=\"ml-vi\">Mô tả — so sánh các cặp KỀ NHAU và hoán đổi — chính là bubble sort; các giá trị lớn \"nổi\" dần về cuối sau mỗi lượt. Selection sort thì tìm phần tử nhỏ nhất của phần còn lại rồi đặt đúng chỗ với một lần hoán đổi mỗi lượt, còn \"binary sort\" không phải thuật toán sắp xếp chuẩn (binary SEARCH là tìm kiếm chứ không phải sắp xếp).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which function in C is used to deallocate dynamically allocated memory?|||Hàm nào trong C dùng để GIẢI PHÓNG vùng nhớ đã cấp phát động?",
          "options": [
            {
              "text": "free()|||free()"
            },
            {
              "text": "malloc()|||malloc()"
            },
            {
              "text": "calloc()|||calloc()"
            },
            {
              "text": "realloc()|||realloc()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>free(p)</code> returns the block to the heap. <code>malloc</code> and <code>calloc</code> ALLOCATE (calloc also zeroes the memory) and <code>realloc</code> resizes an existing block. Every malloc/calloc should be matched by exactly one free, or the program leaks memory.</div><div class=\"ml-vi\"><code>free(p)</code> trả khối nhớ về heap. <code>malloc</code> và <code>calloc</code> để CẤP PHÁT (calloc còn xoá vùng nhớ về 0), còn <code>realloc</code> thay đổi kích thước khối đã có. Mỗi lần malloc/calloc phải có đúng một lần free tương ứng, nếu không chương trình bị rò rỉ bộ nhớ.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the purpose of \"rb\" in fopen() function used below in the code?<pre><code>FILE *fp;\nfp = fopen(&quot;demo.txt&quot;, &quot;rb&quot;);</code></pre>|||Chuỗi \"rb\" trong hàm fopen() dưới đây có tác dụng gì?<pre><code>FILE *fp;\nfp = fopen(&quot;demo.txt&quot;, &quot;rb&quot;);</code></pre>",
          "options": [
            {
              "text": "Open \"demo.txt\" in binary mode for reading|||Mở \"demo.txt\" ở chế độ nhị phân để ĐỌC"
            },
            {
              "text": "Create a new file \"demo.txt\" for reading and writing|||Tạo tệp mới \"demo.txt\" để đọc và ghi"
            },
            {
              "text": "Open \"demo.txt\" in binary mode for reading and writing|||Mở \"demo.txt\" ở chế độ nhị phân để đọc và ghi"
            },
            {
              "text": "None of these|||Không đáp án nào"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Read the mode string letter by letter: <code>r</code> = open for reading (and the file must already exist), <code>b</code> = binary mode, meaning no newline translation. Reading AND writing would require a <code>+</code> — <code>&quot;r+b&quot;</code> — which is why option C is wrong, and only <code>w</code> or <code>a</code> would create the file, which rules out B.</div><div class=\"ml-vi\">Đọc chuỗi chế độ từng chữ: <code>r</code> = mở để ĐỌC (và tệp phải đã tồn tại), <code>b</code> = chế độ nhị phân, tức không chuyển đổi ký tự xuống dòng. Muốn vừa đọc vừa ghi phải có dấu <code>+</code> — <code>&quot;r+b&quot;</code> — nên phương án C sai; và chỉ <code>w</code> hoặc <code>a</code> mới tạo tệp mới nên loại B.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How can you initialize a character array in C?|||Cách nào ĐÚNG để khởi tạo một mảng ký tự trong C?",
          "options": [
            {
              "text": "<code>char arr[] = &quot;Hello&quot;;</code>|||<code>char arr[] = &quot;Hello&quot;;</code>"
            },
            {
              "text": "<code>char arr[] = [&#x27;H&#x27;, &#x27;e&#x27;, &#x27;l&#x27;, &#x27;l&#x27;, &#x27;o&#x27;, &#x27;/e&#x27;];</code>|||<code>char arr[] = [&#x27;H&#x27;, &#x27;e&#x27;, &#x27;l&#x27;, &#x27;l&#x27;, &#x27;o&#x27;, &#x27;/e&#x27;];</code>"
            },
            {
              "text": "<code>Char[] arr = &quot;Hello&quot;;</code>|||<code>Char[] arr = &quot;Hello&quot;;</code>"
            },
            {
              "text": "<code>Char[] arr = {&#x27;H&#x27;, &#x27;e&#x27;, &#x27;l&#x27;, &#x27;l&#x27;, &#x27;o&#x27;, &#x27;/0&#x27;};</code>|||<code>Char[] arr = {&#x27;H&#x27;, &#x27;e&#x27;, &#x27;l&#x27;, &#x27;l&#x27;, &#x27;o&#x27;, &#x27;/0&#x27;};</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Only option A is valid C. The string literal initialises the array and the compiler appends <code>&#x27;\\0&#x27;</code> automatically, sizing arr to 6. The others each break a rule: B uses square brackets instead of braces for an initialiser list (and writes <code>/e</code> instead of <code>\\0</code>); C and D use <code>Char[]</code> — capital C and Java-style brackets, neither of which exists in C.</div><div class=\"ml-vi\">Chỉ phương án A là C hợp lệ. Hằng chuỗi khởi tạo mảng và trình biên dịch tự thêm <code>&#x27;\\0&#x27;</code>, nên arr có kích thước 6. Ba phương án còn lại đều sai luật: B dùng ngoặc vuông thay vì ngoặc nhọn cho danh sách khởi tạo (và viết <code>/e</code> thay vì <code>\\0</code>); C và D dùng <code>Char[]</code> — chữ C hoa và cú pháp ngoặc kiểu Java, cả hai đều không tồn tại trong C.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the main difference between opening a file with mode \"a+\" and mode \"w+\" in C?|||Khác biệt CHÍNH giữa mở tệp bằng chế độ \"a+\" và \"w+\" trong C là gì?",
          "options": [
            {
              "text": "\"w+\" truncates existing files, \"a+\" preserves them.|||\"w+\" XOÁ SẠCH nội dung tệp đang có, còn \"a+\" GIỮ NGUYÊN."
            },
            {
              "text": "\"a+\" can only append data, while \"w+\" can only write from the beginning.|||\"a+\" chỉ ghi thêm được, còn \"w+\" chỉ ghi được từ đầu tệp."
            },
            {
              "text": "\"a+\" opens binary files, while \"w+\" opens text files.|||\"a+\" mở tệp nhị phân, còn \"w+\" mở tệp văn bản."
            },
            {
              "text": "\"a+\" allows reading only, while \"w+\" allows both reading and writing.|||\"a+\" chỉ cho đọc, còn \"w+\" cho cả đọc lẫn ghi."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Both modes create the file if it is missing and both allow reading and writing (that is what the <code>+</code> means, which rules out B and D). The decisive difference is what happens to EXISTING content: <code>&quot;w+&quot;</code> truncates the file to zero length, while <code>&quot;a+&quot;</code> keeps it and writes at the end. Neither mode has anything to do with binary vs text — that is the separate <code>b</code> flag, so C is wrong too.</div><div class=\"ml-vi\">Cả hai chế độ đều tạo tệp nếu chưa có và đều cho phép vừa đọc vừa ghi (đó là ý nghĩa của dấu <code>+</code>, nên loại B và D). Khác biệt quyết định nằm ở nội dung ĐANG CÓ: <code>&quot;w+&quot;</code> cắt tệp về rỗng, còn <code>&quot;a+&quot;</code> giữ nguyên và ghi thêm vào cuối. Không chế độ nào liên quan đến nhị phân hay văn bản — đó là cờ <code>b</code> riêng biệt, nên C cũng sai.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What function is used to send formatted output to a file?|||Hàm nào dùng để gửi dữ liệu xuất CÓ ĐỊNH DẠNG ra tệp?",
          "options": [
            {
              "text": "fprintf|||fprintf"
            },
            {
              "text": "fwritef|||fwritef"
            },
            {
              "text": "fsendf|||fsendf"
            },
            {
              "text": "fputs|||fputs"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fprintf(fp, &quot;%d %s\\n&quot;, n, name)</code> is printf with a FILE* as its first argument — same format specifiers, different destination. <code>fputs</code> writes a plain string with no formatting, and the other two names do not exist.</div><div class=\"ml-vi\"><code>fprintf(fp, &quot;%d %s\\n&quot;, n, name)</code> chính là printf với tham số đầu là FILE* — cùng các đặc tả định dạng, chỉ khác nơi ghi ra. <code>fputs</code> ghi một chuỗi thuần không định dạng, còn hai tên kia không tồn tại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Consider the following code snippet that writes text to a file named \"output.txt\":<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    FILE *file_ptr;\n    file_ptr = fopen(&quot;output.txt&quot;, &quot;w&quot;);\n    if (file_ptr == NULL) {\n        printf(&quot;Unable to open the file.\\n&quot;);\n        return 1;\n    }\n    fprintf(file_ptr, &quot;Hello, World!\\nThis is a test.&quot;);\n    fclose(file_ptr);\n    return 0;\n}</code></pre>Assuming the code is executed successfully, what will be the content of the \"output.txt\" file?|||Xét đoạn mã sau ghi văn bản vào tệp tên \"output.txt\":<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    FILE *file_ptr;\n    file_ptr = fopen(&quot;output.txt&quot;, &quot;w&quot;);\n    if (file_ptr == NULL) {\n        printf(&quot;Unable to open the file.\\n&quot;);\n        return 1;\n    }\n    fprintf(file_ptr, &quot;Hello, World!\\nThis is a test.&quot;);\n    fclose(file_ptr);\n    return 0;\n}</code></pre>Giả sử mã chạy thành công, nội dung của tệp \"output.txt\" sẽ là gì?",
          "options": [
            {
              "text": "Hello, World!<br>This is a test.|||Hello, World!<br>This is a test."
            },
            {
              "text": "Hello, World! This is a test.|||Hello, World! This is a test."
            },
            {
              "text": "Hello, World!|||Hello, World!"
            },
            {
              "text": "This is a test.|||This is a test."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">One <code>fprintf</code> writes the WHOLE string, so both sentences land in the file (ruling out C and D). The <code>\\n</code> in the middle is a real newline character, not a space, so the second sentence starts on line 2 — that is the difference between options A and B.</div><div class=\"ml-vi\">Một lệnh <code>fprintf</code> ghi TOÀN BỘ chuỗi nên cả hai câu đều vào tệp (loại C và D). Ký tự <code>\\n</code> ở giữa là ký tự xuống dòng thật chứ không phải dấu cách, nên câu thứ hai bắt đầu ở dòng 2 — đó chính là khác biệt giữa phương án A và B.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What function is used to write data in binary format to a file?|||Hàm nào dùng để ghi dữ liệu ở dạng NHỊ PHÂN vào tệp?",
          "options": [
            {
              "text": "fprintf()|||fprintf()"
            },
            {
              "text": "fwrite()|||fwrite()"
            },
            {
              "text": "fputc()|||fputc()"
            },
            {
              "text": "fprintb()|||fprintb()"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>fwrite(ptr, size, count, fp)</code> copies raw bytes straight from memory to the file — no conversion to text. <code>fprintf</code> writes formatted TEXT (the number 300 becomes the three characters \"300\"), <code>fputc</code> writes a single character, and <code>fprintb</code> does not exist.</div><div class=\"ml-vi\"><code>fwrite(ptr, size, count, fp)</code> chép nguyên các byte thô từ bộ nhớ ra tệp — không chuyển đổi sang văn bản. <code>fprintf</code> ghi VĂN BẢN có định dạng (số 300 thành ba ký tự \"300\"), <code>fputc</code> ghi một ký tự, còn <code>fprintb</code> không tồn tại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the rewind () function used for?|||Hàm rewind() dùng để làm gì?",
          "options": [
            {
              "text": "To reset the file pointer to the beginning of the file.|||Đưa con trỏ tệp về ĐẦU tệp."
            },
            {
              "text": "To read the entire file into memory.|||Đọc toàn bộ tệp vào bộ nhớ."
            },
            {
              "text": "To close the file.|||Đóng tệp."
            },
            {
              "text": "To move the file pointer to the end of the file.|||Đưa con trỏ tệp về CUỐI tệp."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>rewind(fp)</code> is equivalent to <code>fseek(fp, 0, SEEK_SET)</code> — it puts the read/write position back at byte 0 so you can traverse the file again. Moving to the END would be <code>fseek(fp, 0, SEEK_END)</code>, and closing is <code>fclose</code>.</div><div class=\"ml-vi\"><code>rewind(fp)</code> tương đương <code>fseek(fp, 0, SEEK_SET)</code> — đưa vị trí đọc/ghi về byte 0 để bạn duyệt lại tệp từ đầu. Muốn về CUỐI tệp phải dùng <code>fseek(fp, 0, SEEK_END)</code>, còn đóng tệp là <code>fclose</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the purpose of this function?<pre><code>void get_a_line(char line[], int max) {\n    int n = 0;\n    char c;\n    while (&#x27;\\n&#x27; != (c = getchar()))\n        if (n &lt; max)\n            line[n++] = c;\n    line[n] = &#x27;\\0&#x27;;\n}</code></pre>|||Hàm sau dùng để làm gì?<pre><code>void get_a_line(char line[], int max) {\n    int n = 0;\n    char c;\n    while (&#x27;\\n&#x27; != (c = getchar()))\n        if (n &lt; max)\n            line[n++] = c;\n    line[n] = &#x27;\\0&#x27;;\n}</code></pre>",
          "options": [
            {
              "text": "Reads a line of input safely|||Đọc một dòng nhập vào một cách AN TOÀN"
            },
            {
              "text": "Writes a string to file|||Ghi một chuỗi ra tệp"
            },
            {
              "text": "Compares strings|||So sánh chuỗi"
            },
            {
              "text": "Reverses string|||Đảo ngược chuỗi"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The loop reads characters with <code>getchar()</code> until it meets a newline, and <code>line[n] = &#x27;\\0&#x27;</code> terminates the result — so it reads one line. The word \"safely\" comes from the guard <code>if (n &lt; max)</code>: once the buffer is full, extra characters are consumed but NOT stored, so <code>line</code> can never overflow. That is exactly what the unsafe <code>gets()</code> fails to do.</div><div class=\"ml-vi\">Vòng lặp đọc từng ký tự bằng <code>getchar()</code> cho tới khi gặp ký tự xuống dòng, rồi <code>line[n] = &#x27;\\0&#x27;</code> kết thúc chuỗi — tức là nó đọc một DÒNG. Chữ \"an toàn\" đến từ điều kiện bảo vệ <code>if (n &lt; max)</code>: khi bộ đệm đã đầy, các ký tự thừa vẫn được đọc hết nhưng KHÔNG được lưu, nên <code>line</code> không bao giờ bị tràn. Đó chính là điều mà hàm <code>gets()</code> không an toàn đã không làm được.</div>"
        }
      ]
    },
    {
      "kind": "FE",
      "code": "FE-D4",
      "source": "REAL",
      "sortOrder": 3,
      "title": "Đề 4 — FA25 Retake Exam|||Đề 4 — Thi lại FA25",
      "description": "PRF192 real FE multiple-choice paper (Fall 2025 retake), transcribed from the exam images; answers reasoned and code-verified here. (50 questions)|||Đề trắc nghiệm FE thật môn PRF192 (kỳ Thu 2025, thi lại), chép từ ảnh đề; đáp án được suy luận và chạy thử mã để kiểm chứng. (50 câu)",
      "durationMinutes": 60,
      "totalPoints": 10,
      "passMark": 4,
      "shuffleQuestions": true,
      "shuffleOptions": false,
      "isPublished": true,
      "instructions": "<div class=\"ml-en\"><p>Choose the best answer for each question. Some questions show C source code — read it carefully, especially operator precedence, integer division and where a loop body actually ends. You can flag questions and come back. The timer auto-submits when it ends.</p></div><div class=\"ml-vi\"><p>Chọn đáp án đúng nhất cho mỗi câu. Một số câu có mã nguồn C — đọc kỹ, nhất là thứ tự ưu tiên toán tử, phép chia nguyên và chỗ thân vòng lặp thực sự kết thúc. Bạn có thể đánh dấu câu để quay lại. Hết giờ hệ thống tự nộp.</p></div>",
      "questions": [
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the incorrect definition?|||Định nghĩa nào SAI?",
          "options": [
            {
              "text": "Algorithm: a way to find out a solution|||Thuật toán (Algorithm): cách để tìm ra lời giải"
            },
            {
              "text": "Data: Values are used to describe information. So, information can be called as the mean of data|||Dữ liệu (Data): các giá trị dùng để mô tả thông tin. Vì vậy thông tin có thể coi là ý nghĩa của dữ liệu"
            },
            {
              "text": "Solution: A situation in which something is hidden|||Lời giải (Solution): một tình huống trong đó có điều gì đó bị giấu kín"
            },
            {
              "text": "Information: Knowledge about something|||Thông tin (Information): sự hiểu biết về điều gì đó"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">A \"solution\" is the answer/way to solve a problem, not \"a situation where something is hidden\" — that description is closer to a puzzle or a problem itself, not its solution. The other three definitions are the standard ones used in the course.</div><div class=\"ml-vi\">\"Lời giải\" (solution) là câu trả lời/cách giải quyết vấn đề, KHÔNG phải \"một tình huống có điều gì đó bị giấu kín\" — mô tả đó gần với một câu đố hay chính vấn đề, không phải lời giải của nó. Ba định nghĩa còn lại là định nghĩa chuẩn dùng trong môn học.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How does compilation differ from interpretation in the context of C programming language?|||Biên dịch (compilation) khác thông dịch (interpretation) như thế nào trong ngữ cảnh ngôn ngữ C?",
          "options": [
            {
              "text": "Compilation involves converting source code to machine code, while interpretation involves executing code line by line.|||Biên dịch là chuyển mã nguồn thành mã máy, còn thông dịch là thực thi mã theo từng dòng."
            },
            {
              "text": "Compilation and interpretation are two terms that are used interchangeably.|||Biên dịch và thông dịch là hai thuật ngữ dùng thay thế cho nhau."
            },
            {
              "text": "Algorithm is another term for interpretation in programming languages.|||Thuật toán là một tên gọi khác của thông dịch trong các ngôn ngữ lập trình."
            },
            {
              "text": "IDE tools are responsible for both compilation and interpretation processes.|||Công cụ IDE chịu trách nhiệm cho cả hai quá trình biên dịch và thông dịch."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A compiler translates the WHOLE source file into machine code once, producing an executable that runs on its own — this is how C works. An interpreter reads and executes the source line by line every time it runs. They are clearly different processes, so B is false; C confuses \"algorithm\" with a translation process; an IDE merely INVOKES the compiler, it is not the compiler.</div><div class=\"ml-vi\">Trình biên dịch dịch TOÀN BỘ mã nguồn thành mã máy một lần, tạo ra file thực thi chạy độc lập — C hoạt động như vậy. Trình thông dịch đọc và thực thi mã theo từng dòng mỗi lần chạy. Hai quá trình rõ ràng khác nhau nên B sai; C nhầm \"thuật toán\" với quá trình dịch; IDE chỉ GỌI trình biên dịch chứ bản thân không phải trình biên dịch.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "When a C program compiles without any errors or warnings, it means that the syntax of the program is correct, and the compiler successfully translates the code into machine-readable instructions. However, a program can still produce incorrect results if there are ________ in the code.|||Khi một chương trình C biên dịch không lỗi và không cảnh báo, nghĩa là cú pháp chương trình đúng và trình biên dịch đã dịch thành công mã sang chỉ thị máy. Tuy nhiên chương trình vẫn có thể cho kết quả SAI nếu trong mã có ________.",
          "options": [
            {
              "text": "compilation errors|||lỗi biên dịch"
            },
            {
              "text": "runtime errors|||lỗi khi chạy (runtime)"
            },
            {
              "text": "logic or semantic errors|||lỗi logic hoặc lỗi ngữ nghĩa"
            },
            {
              "text": "interpreter errors|||lỗi thông dịch"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">The premise says compilation succeeded, so A is ruled out by the question itself. Runtime errors would crash the program rather than silently give a wrong answer, and C has no interpreter. A logic/semantic error means the code is valid C but does the wrong thing — e.g. writing <code>i &lt;= n</code> when you meant <code>i &lt; n</code>.</div><div class=\"ml-vi\">Đề đã nói biên dịch thành công nên A bị loại ngay. Lỗi runtime sẽ làm chương trình sập chứ không âm thầm cho kết quả sai, còn C không có trình thông dịch. Lỗi logic/ngữ nghĩa nghĩa là mã vẫn hợp lệ nhưng làm SAI việc — ví dụ viết <code>i &lt;= n</code> trong khi ý định là <code>i &lt; n</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Errors that occur due to syntax errors belong to which of the following?|||Lỗi xảy ra do lỗi cú pháp thuộc loại nào sau đây?",
          "options": [
            {
              "text": "Compile time error|||Lỗi thời gian biên dịch (Compile time error)"
            },
            {
              "text": "Run time error|||Lỗi thời gian chạy (Run time error)"
            },
            {
              "text": "Input error|||Lỗi nhập liệu (Input error)"
            },
            {
              "text": "Linking error|||Lỗi liên kết (Linking error)"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Syntax is checked by the compiler BEFORE the program can even be turned into an executable, so a syntax mistake is caught at compile time. Run time errors happen only after a valid executable is already running; linking errors are about missing symbols/libraries, not grammar; \"input error\" is not a real error category here.</div><div class=\"ml-vi\">Cú pháp được trình biên dịch kiểm tra TRƯỚC KHI chương trình có thể trở thành file thực thi, nên lỗi cú pháp bị bắt ở giai đoạn biên dịch. Lỗi runtime chỉ xảy ra sau khi đã có file thực thi hợp lệ đang chạy; lỗi liên kết là về thiếu ký hiệu/thư viện, không phải ngữ pháp; \"lỗi nhập liệu\" không phải một loại lỗi ở đây.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements is incorrect?|||Phát biểu nào sau đây là SAI?",
          "options": [
            {
              "text": "To make our programs longer, we use higher-level languages.|||Để làm chương trình DÀI hơn, ta dùng ngôn ngữ bậc cao."
            },
            {
              "text": "Program code in a high level language can not run, it must be translated to binary code (machine code) before running.|||Mã chương trình viết bằng ngôn ngữ bậc cao không thể chạy trực tiếp, nó phải được dịch sang mã nhị phân (mã máy) trước khi chạy."
            },
            {
              "text": "C is based on a view of structured programming.|||C dựa trên quan điểm lập trình có cấu trúc."
            },
            {
              "text": "Programs that perform relatively simple tasks and are written in assembly language typically require more lines of code than those written in higher-level languages|||Chương trình thực hiện việc đơn giản nhưng viết bằng hợp ngữ (assembly) thường cần NHIỀU dòng lệnh hơn so với viết bằng ngôn ngữ bậc cao"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The whole point of higher-level languages is to make programs SHORTER and easier to write (one line of C can replace many lines of assembly), not longer — so statement A reverses the real reason and is the incorrect one. B, C and D are all true facts stated in the course.</div><div class=\"ml-vi\">Mục đích của ngôn ngữ bậc cao là làm chương trình NGẮN gọn và dễ viết hơn (một dòng C có thể thay nhiều dòng hợp ngữ), không phải dài hơn — nên phát biểu A đã nói ngược lý do thật và là câu SAI. B, C, D đều là sự thật đã nêu trong môn học.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the scope of a global variable in C?|||Phạm vi (scope) của một biến toàn cục (global variable) trong C là gì?",
          "options": [
            {
              "text": "Throughout the entire program|||Trong toàn bộ chương trình"
            },
            {
              "text": "Only within the function where it's declared|||Chỉ trong hàm nơi nó được khai báo"
            },
            {
              "text": "Only within the block where it's declared|||Chỉ trong khối lệnh nơi nó được khai báo"
            },
            {
              "text": "Within the structure where it's defined|||Trong cấu trúc (structure) nơi nó được định nghĩa"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A global variable is declared OUTSIDE any function, at file scope, so every function in the file (and other files that <code>extern</code> it) can see and use it — its scope is the entire program. \"Only within a function/block\" describes a LOCAL variable instead.</div><div class=\"ml-vi\">Biến toàn cục được khai báo BÊN NGOÀI mọi hàm, ở phạm vi file, nên mọi hàm trong file (và file khác nếu khai báo <code>extern</code>) đều thấy và dùng được — phạm vi của nó là toàn chương trình. \"Chỉ trong một hàm/khối lệnh\" là mô tả của biến CỤC BỘ (local).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the binary representation of 0xA2?|||Biểu diễn nhị phân của 0xA2 là gì?",
          "options": [
            {
              "text": "0b01100010|||0b01100010"
            },
            {
              "text": "0b10100010|||0b10100010"
            },
            {
              "text": "0b10010010|||0b10010010"
            },
            {
              "text": "0b10110010|||0b10110010"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">Hex A2 = 10 (A) and 2, so split into nibbles: A<code>=1010</code>, 2<code>=0010</code> -> <code>10100010</code> (decimal 162). Verified: <code>printf(&quot;%d&quot;, 0xA2)</code> prints 162, and 162 in binary is 10100010.</div><div class=\"ml-vi\">Hex A2 = 10 (A) và 2, tách theo nibble: A<code>=1010</code>, 2<code>=0010</code> -> <code>10100010</code> (thập phân 162). Đã kiểm chứng: <code>printf(&quot;%d&quot;, 0xA2)</code> in ra 162, và 162 ở nhị phân là 10100010.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Given the following code snippet:<pre><code>#include &lt;stdio.h&gt;\n#define MONTHS_IN_YEAR 12\nint main() {\n    const int WORKING_DAYS = 22;\n    printf(&quot;%d &quot;, MONTHS_IN_YEAR);\n    printf(&quot;%d&quot;, WORKING_DAYS);\n    return 0;\n}</code></pre>Choose the correct statement:|||Cho đoạn mã sau:<pre><code>#include &lt;stdio.h&gt;\n#define MONTHS_IN_YEAR 12\nint main() {\n    const int WORKING_DAYS = 22;\n    printf(&quot;%d &quot;, MONTHS_IN_YEAR);\n    printf(&quot;%d&quot;, WORKING_DAYS);\n    return 0;\n}</code></pre>Chọn phát biểu đúng:",
          "options": [
            {
              "text": "The output will be: 12 22|||Kết quả in ra là: 12 22"
            },
            {
              "text": "No output|||Không có kết quả in ra"
            },
            {
              "text": "Compile error|||Lỗi biên dịch"
            },
            {
              "text": "Runtime error|||Lỗi khi chạy"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>#define</code> is a text macro replaced by the preprocessor BEFORE compilation — <code>MONTHS_IN_YEAR</code> simply becomes <code>12</code> everywhere. <code>const int WORKING_DAYS = 22</code> is a perfectly valid read-only variable. Both <code>printf</code> calls execute fine, printing 12 then 22. Verified by compiling and running: output is <code>12 22</code>.</div><div class=\"ml-vi\"><code>#define</code> là macro văn bản được tiền xử lý thay thế TRƯỚC KHI biên dịch — <code>MONTHS_IN_YEAR</code> chỉ đơn giản trở thành <code>12</code> ở mọi nơi. <code>const int WORKING_DAYS = 22</code> là một biến chỉ-đọc hợp lệ. Cả hai lệnh <code>printf</code> đều chạy tốt, in ra 12 rồi 22. Đã biên dịch và chạy thử kiểm chứng: kết quả là <code>12 22</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the C program?<pre><code>char temp;\nchar arr[10] = {1, 2, 3, 4, 5, 6, 7, 8};\ntemp = (arr + 1)[2];\nprintf(&quot;%d\\n&quot;, temp);</code></pre>|||Chương trình C sau sẽ in ra gì?<pre><code>char temp;\nchar arr[10] = {1, 2, 3, 4, 5, 6, 7, 8};\ntemp = (arr + 1)[2];\nprintf(&quot;%d\\n&quot;, temp);</code></pre>",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "3|||3"
            },
            {
              "text": "4|||4"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><code>arr + 1</code> points to <code>arr[1]</code>, so <code>(arr + 1)[2]</code> is the element 2 positions after that: <code>arr[1+2] = arr[3]</code>, which holds value 4 (array is 1-indexed by content: 1,2,3,4,...). Verified by compiling and running: prints 4.</div><div class=\"ml-vi\"><code>arr + 1</code> trỏ tới <code>arr[1]</code>, nên <code>(arr + 1)[2]</code> là phần tử cách đó 2 vị trí: <code>arr[1+2] = arr[3]</code>, có giá trị 4 (mảng chứa 1,2,3,4,...). Đã biên dịch và chạy thử kiểm chứng: in ra 4.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the function of the strcat(str1, str2) function in C?|||Chức năng của hàm strcat(str1, str2) trong C là gì?",
          "options": [
            {
              "text": "Compare two strings: str1 and str2|||So sánh hai chuỗi str1 và str2"
            },
            {
              "text": "Appends the string pointed to, by str2 to the end of the string pointed to by str1.|||Nối (append) chuỗi mà str2 trỏ tới vào CUỐI chuỗi mà str1 trỏ tới."
            },
            {
              "text": "Copies the string pointed to, by str2 to str1.|||Sao chép (copy) chuỗi mà str2 trỏ tới vào str1."
            },
            {
              "text": "Finds the first occurrence of the entire string needle (not including the terminating null character) which appears in the string haystack.|||Tìm vị trí xuất hiện đầu tiên của toàn bộ chuỗi needle (không tính ký tự null kết thúc) bên trong chuỗi haystack."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>strcat</code> (concatenate) appends str2 onto the end of str1, modifying str1 in place — str1's buffer must be large enough. A describes <code>strcmp</code>, C describes <code>strcpy</code>, D describes <code>strstr</code>.</div><div class=\"ml-vi\"><code>strcat</code> (nối chuỗi) gắn str2 vào CUỐI str1, thay đổi trực tiếp str1 — bộ đệm str1 phải đủ lớn. A mô tả <code>strcmp</code>, C mô tả <code>strcpy</code>, D mô tả <code>strstr</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The strcmp(S1, S2) will return ____ even if the value of S1 is greater than S2.|||Hàm strcmp(S1, S2) sẽ trả về ____ ngay cả khi giá trị của S1 lớn hơn S2.",
          "options": [
            {
              "text": "Positive integer|||Số nguyên dương"
            },
            {
              "text": "Negative integer|||Số nguyên âm"
            },
            {
              "text": "Null|||Null"
            },
            {
              "text": "-1|||-1"
            },
            {
              "text": "0|||0"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>strcmp</code> compares strings CHARACTER BY CHARACTER (lexicographically), not by numeric value. Example: <code>strcmp(&quot;10&quot;, &quot;9&quot;)</code> compares <code>&#x27;1&#x27;</code> (49) with <code>&#x27;9&#x27;</code> (57) at the first position — since 49 &lt; 57, it returns a NEGATIVE integer, even though the number 10 is numerically greater than 9. Verified by running: returns -1 (a negative value).</div><div class=\"ml-vi\"><code>strcmp</code> so sánh chuỗi TỪNG KÝ TỰ MỘT (theo thứ tự từ điển), không theo giá trị số. Ví dụ: <code>strcmp(&quot;10&quot;, &quot;9&quot;)</code> so sánh <code>&#x27;1&#x27;</code> (49) với <code>&#x27;9&#x27;</code> (57) ở vị trí đầu — vì 49 &lt; 57 nên trả về số nguyên ÂM, dù số 10 lớn hơn số 9 về mặt giá trị. Đã chạy thử kiểm chứng: trả về -1 (một giá trị âm).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result of the \"printf(\\\"%d %d\\\",12&5,12|5);\" command?|||Kết quả của lệnh \"printf(\\\"%d %d\\\",12&5,12|5);\" là gì?",
          "options": [
            {
              "text": "4 13|||4 13"
            },
            {
              "text": "5 12|||5 12"
            },
            {
              "text": "4 12|||4 12"
            },
            {
              "text": "5 13|||5 13"
            },
            {
              "text": "1 1|||1 1"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">12 = <code>1100</code>, 5 = <code>0101</code> in binary. <code>12 &amp; 5</code> (bitwise AND) = <code>0100</code> = 4. <code>12 | 5</code> (bitwise OR) = <code>1101</code> = 13. Verified by running: prints <code>4 13</code>.</div><div class=\"ml-vi\">12 = <code>1100</code>, 5 = <code>0101</code> ở nhị phân. <code>12 &amp; 5</code> (AND theo bit) = <code>0100</code> = 4. <code>12 | 5</code> (OR theo bit) = <code>1101</code> = 13. Đã chạy thử kiểm chứng: in ra <code>4 13</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int x = 0;\n    if (x == 0)\n        printf(&quot;Hi&quot;);\n    else\n        printf(&quot;How are you&quot;);\n        printf(&quot;Hello&quot;);\n}</code></pre>|||Đoạn mã C sau sẽ in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int x = 0;\n    if (x == 0)\n        printf(&quot;Hi&quot;);\n    else\n        printf(&quot;How are you&quot;);\n        printf(&quot;Hello&quot;);\n}</code></pre>",
          "options": [
            {
              "text": "Hi|||Hi"
            },
            {
              "text": "How are you|||How are you"
            },
            {
              "text": "Hello|||Hello"
            },
            {
              "text": "HiHello|||HiHello"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">Without braces, only the ONE statement right after <code>else</code> belongs to it — that is <code>printf(&quot;How are you&quot;)</code>. The next line <code>printf(&quot;Hello&quot;)</code> is a separate statement OUTSIDE the if/else, so it always runs regardless of the branch taken. Since <code>x == 0</code> is true, <code>Hi</code> prints, the else is skipped, then <code>Hello</code> prints unconditionally — giving <code>HiHello</code>. Verified by compiling and running.</div><div class=\"ml-vi\">Không có dấu ngoặc <code>{}</code>, chỉ MỘT câu lệnh ngay sau <code>else</code> thuộc về nó — đó là <code>printf(&quot;How are you&quot;)</code>. Dòng kế tiếp <code>printf(&quot;Hello&quot;)</code> là câu lệnh RIÊNG, nằm NGOÀI if/else, nên luôn chạy bất kể nhánh nào được chọn. Vì <code>x == 0</code> đúng nên in <code>Hi</code>, bỏ qua else, rồi <code>Hello</code> in ra vô điều kiện — kết quả <code>HiHello</code>. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the & operator?|||Toán tử & là gì?",
          "options": [
            {
              "text": "Bitwise AND|||AND theo bit (Bitwise AND)"
            },
            {
              "text": "Bitwise OR|||OR theo bit (Bitwise OR)"
            },
            {
              "text": "Logical AND|||AND logic (Logical AND)"
            },
            {
              "text": "Logical OR|||OR logic (Logical OR)"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A single <code>&amp;</code> is the BITWISE AND operator, comparing operands bit by bit. It must not be confused with <code>&amp;&amp;</code> (logical AND), <code>|</code> (bitwise OR) or <code>||</code> (logical OR).</div><div class=\"ml-vi\">Một dấu <code>&amp;</code> là toán tử AND THEO BIT, so sánh các toán hạng theo từng bit. Đừng nhầm với <code>&amp;&amp;</code> (AND logic), <code>|</code> (OR theo bit) hay <code>||</code> (OR logic).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which is incorrect statement in C programming?|||Phát biểu nào SAI trong lập trình C?",
          "options": [
            {
              "text": "#define is a preprocessor command often used to introduce named constants|||#define là lệnh tiền xử lý thường dùng để đặt tên cho hằng số"
            },
            {
              "text": "double and goto are keyword for declaring data type.|||double và goto là từ khoá để khai báo kiểu dữ liệu."
            },
            {
              "text": "return 0; is normally the last statement in main()|||return 0; thường là câu lệnh cuối cùng trong main()"
            },
            {
              "text": "The file stdio.h is the library where the compiler finds scanf().|||Tệp stdio.h là thư viện nơi trình biên dịch tìm thấy scanf()."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>double</code> IS a data-type keyword, but <code>goto</code> is a CONTROL-FLOW keyword (unconditional jump) — it does not declare any data type. Grouping them together as \"keywords for declaring data type\" is therefore false. A, C and D are all accurate.</div><div class=\"ml-vi\"><code>double</code> ĐÚNG là từ khoá kiểu dữ liệu, nhưng <code>goto</code> là từ khoá ĐIỀU KHIỂN LUỒNG (nhảy vô điều kiện) — nó không khai báo kiểu dữ liệu nào. Gộp chung hai từ này là \"từ khoá khai báo kiểu dữ liệu\" nên là phát biểu SAI. A, C, D đều đúng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What benefit does #define offer when dealing with magic values in code?|||Lợi ích của #define khi xử lý các giá trị \"ma thuật\" (magic values) trong mã là gì?",
          "options": [
            {
              "text": "It improves code portability|||Nó cải thiện tính khả chuyển (portability) của mã"
            },
            {
              "text": "It makes the code shorter|||Nó làm mã ngắn hơn"
            },
            {
              "text": "It prevents the use of symbolic names|||Nó ngăn việc dùng tên gợi nhớ (symbolic names)"
            },
            {
              "text": "It increases code complexity|||Nó làm tăng độ phức tạp của mã"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Naming a magic number with <code>#define</code> (e.g. <code>#define MAX_SIZE 100</code>) means that if the value ever needs to change for a different platform/build, you edit it in ONE place instead of hunting through the code — this is a portability/maintainability benefit. It does not make code shorter (same token count), it INTRODUCES symbolic names (opposite of C), and it reduces rather than increases complexity.</div><div class=\"ml-vi\">Đặt tên cho một số \"ma thuật\" bằng <code>#define</code> (vd <code>#define MAX_SIZE 100</code>) nghĩa là nếu giá trị cần đổi cho nền tảng/bản build khác, ta chỉ sửa MỘT chỗ thay vì lục tìm khắp mã — đây là lợi ích về khả chuyển/dễ bảo trì. Nó không làm mã ngắn hơn (số token như nhau), nó TẠO RA tên gợi nhớ (ngược với C), và làm GIẢM chứ không tăng độ phức tạp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the result of the following expression?<pre><code>int a = 8, b = 6, c = 4,  b++ * ++c + --a;</code></pre>|||Kết quả của biểu thức sau là gì?<pre><code>int a = 8, b = 6, c = 4,  b++ * ++c + --a;</code></pre>",
          "options": [
            {
              "text": "16|||16"
            },
            {
              "text": "28|||28"
            },
            {
              "text": "37|||37"
            },
            {
              "text": "32|||32"
            },
            {
              "text": "-28|||-28"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>b++</code> uses b's CURRENT value (6) then increments b to 7. <code>++c</code> increments c FIRST (to 5) then uses 5. So <code>b++ * ++c = 6 * 5 = 30</code>. <code>--a</code> decrements a first (to 7) then uses 7. Total: <code>30 + 7 = 37</code>. Verified by compiling and running: prints 37.</div><div class=\"ml-vi\"><code>b++</code> dùng giá trị HIỆN TẠI của b (6) rồi mới tăng b lên 7. <code>++c</code> tăng c TRƯỚC (lên 5) rồi mới dùng 5. Vậy <code>b++ * ++c = 6 * 5 = 30</code>. <code>--a</code> giảm a trước (còn 7) rồi mới dùng 7. Tổng: <code>30 + 7 = 37</code>. Đã biên dịch và chạy thử kiểm chứng: in ra 37.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements has a different result from the other statements?|||Câu lệnh nào sau đây cho kết quả KHÁC các câu còn lại?",
          "options": [
            {
              "text": "char c1 = 'B'; printf(\"%c\",c1);|||char c1 = 'B'; printf(\"%c\",c1);"
            },
            {
              "text": "char c2 = 066; printf(\"%c\",c2);|||char c2 = 066; printf(\"%c\",c2);"
            },
            {
              "text": "char c3 = 0x42; printf(\"%c\",c3);|||char c3 = 0x42; printf(\"%c\",c3);"
            },
            {
              "text": "char c4 = 0102; printf(\"%c\",c4);|||char c4 = 0102; printf(\"%c\",c4);"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">A literal starting with <code>0</code> is OCTAL, one starting with <code>0x</code> is HEX. <code>&#x27;B&#x27;</code> = 66 (ASCII). <code>0x42</code> (hex) = 66. <code>0102</code> (octal) = 1x64+0x8+2 = 66. But <code>066</code> (octal) = 6x8+6 = 54, which prints as <code>&#x27;6&#x27;</code> — different from the other three, which all equal 66 (<code>&#x27;B&#x27;</code>). Verified by compiling and running.</div><div class=\"ml-vi\">Một hằng số bắt đầu bằng <code>0</code> là BÁT PHÂN (octal), bắt đầu bằng <code>0x</code> là THẬP LỤC PHÂN (hex). <code>&#x27;B&#x27;</code> = 66 (ASCII). <code>0x42</code> (hex) = 66. <code>0102</code> (octal) = 1x64+0x8+2 = 66. Nhưng <code>066</code> (octal) = 6x8+6 = 54, in ra ký tự <code>&#x27;6&#x27;</code> — khác với ba câu còn lại đều bằng 66 (<code>&#x27;B&#x27;</code>). Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result displayed on the screen of the following program?<pre><code>#include&lt;stdio.h&gt;\nint isTriangle(float a, float b, float c)\n{\n    if ((a&gt;0)&amp;&amp;(b&gt;0)&amp;&amp;(c&gt;0)&amp;&amp;(a&lt;b+c)&amp;&amp;(b&lt;c+a)&amp;&amp;(c&lt;a+b))\n        return 1;\n    else\n        return 0;\n}\n\nint main()\n{\n    float a = 1, b = 1, c = 1.25;\n    if (isTriangle(a, b, c))\n        printf(&quot;%.2f, %.2f, %.2f: a triangle.\\n&quot;, a, b, c);\n    else\n        printf(&quot;%.2f, %.2f, %.2f: not a triangle.\\n&quot;, a, b, c);\n    return 0;\n}</code></pre>|||Kết quả hiển thị trên màn hình của chương trình sau là gì?<pre><code>#include&lt;stdio.h&gt;\nint isTriangle(float a, float b, float c)\n{\n    if ((a&gt;0)&amp;&amp;(b&gt;0)&amp;&amp;(c&gt;0)&amp;&amp;(a&lt;b+c)&amp;&amp;(b&lt;c+a)&amp;&amp;(c&lt;a+b))\n        return 1;\n    else\n        return 0;\n}\n\nint main()\n{\n    float a = 1, b = 1, c = 1.25;\n    if (isTriangle(a, b, c))\n        printf(&quot;%.2f, %.2f, %.2f: a triangle.\\n&quot;, a, b, c);\n    else\n        printf(&quot;%.2f, %.2f, %.2f: not a triangle.\\n&quot;, a, b, c);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "a, b, c: a triangle|||a, b, c: a triangle"
            },
            {
              "text": "1.00, 1.00, 1.25: a triangle|||1.00, 1.00, 1.25: a triangle"
            },
            {
              "text": "1, 1, 1.25: a triangle|||1, 1, 1.25: a triangle"
            },
            {
              "text": "1.00, 1.00, 1.25: not a triangle|||1.00, 1.00, 1.25: not a triangle"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">With a=1, b=1, c=1.25: all sides positive, and the triangle inequality holds (1&lt;2.25, 1&lt;2.25, 1.25&lt;2), so <code>isTriangle</code> returns 1 (true). The format specifier <code>%.2f</code> prints each float with exactly 2 decimal places: <code>1.00, 1.00, 1.25</code>, followed by \": a triangle.\". Verified by compiling and running.</div><div class=\"ml-vi\">Với a=1, b=1, c=1.25: cả 3 cạnh dương, và bất đẳng thức tam giác đúng (1&lt;2.25, 1&lt;2.25, 1.25&lt;2), nên <code>isTriangle</code> trả về 1 (true). Định dạng <code>%.2f</code> in mỗi số thực với đúng 2 chữ số thập phân: <code>1.00, 1.00, 1.25</code>, theo sau là \": a triangle.\". Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include &lt;stdio.h&gt;\nint  main()\n{\n    int n = 50, m = 60;\n    if (n &gt; 50)\n        if (m &gt; 50)\n        printf(&quot;True&quot;);\n        else\n        printf(&quot;False&quot;);\n    return 0;\n}</code></pre>|||Kết quả khi chạy đoạn mã sau là gì?<pre><code>#include &lt;stdio.h&gt;\nint  main()\n{\n    int n = 50, m = 60;\n    if (n &gt; 50)\n        if (m &gt; 50)\n        printf(&quot;True&quot;);\n        else\n        printf(&quot;False&quot;);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "No the output|||Không có kết quả in ra"
            },
            {
              "text": "True|||True"
            },
            {
              "text": "False|||False"
            },
            {
              "text": "Compile time error|||Lỗi biên dịch"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Indentation is misleading — the <code>else</code> actually binds to the NEAREST unmatched <code>if</code>, which is <code>if (m &gt; 50)</code>, not <code>if (n &gt; 50)</code>. Since <code>n = 50</code>, the condition <code>n &gt; 50</code> is FALSE, so the ENTIRE nested if-else (both the True and False branches) is skipped — nothing is printed at all. Verified by compiling and running: no output.</div><div class=\"ml-vi\">Cách thụt lề gây hiểu lầm — <code>else</code> thực ra gắn với <code>if</code> GẦN NHẤT chưa có else, tức <code>if (m &gt; 50)</code>, không phải <code>if (n &gt; 50)</code>. Vì <code>n = 50</code>, điều kiện <code>n &gt; 50</code> SAI, nên TOÀN BỘ if-else lồng bên trong (cả nhánh True lẫn False) bị bỏ qua — không in ra gì cả. Đã biên dịch và chạy thử kiểm chứng: không có output.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following about the switch case statement is true?|||Phát biểu nào sau đây về câu lệnh switch case là ĐÚNG?",
          "options": [
            {
              "text": "It can only be used with integer or character type expressions.|||Nó chỉ có thể dùng với biểu thức kiểu số nguyên hoặc ký tự."
            },
            {
              "text": "It can be used with any data type.|||Nó có thể dùng với bất kỳ kiểu dữ liệu nào."
            },
            {
              "text": "It can only be used in functions.|||Nó chỉ có thể dùng bên trong hàm."
            },
            {
              "text": "It can only have one case statement inside.|||Nó chỉ có thể có một câu lệnh case bên trong."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C's <code>switch</code> only accepts an expression that evaluates to an INTEGER type (int, char, enum) — it cannot switch on <code>float</code>, <code>double</code> or strings. B is false because of this restriction; C is false ( <code>switch</code> can appear anywhere a statement can, though it's normally inside a function like everything else); D is false — <code>switch</code> can have many <code>case</code> labels.</div><div class=\"ml-vi\"><code>switch</code> trong C chỉ chấp nhận biểu thức có kiểu SỐ NGUYÊN (int, char, enum) — không thể switch trên <code>float</code>, <code>double</code> hay chuỗi. B sai vì hạn chế này; C sai (<code>switch</code> có thể xuất hiện ở bất kỳ đâu một câu lệnh có thể xuất hiện, dù thường nằm trong hàm như mọi câu lệnh khác); D sai — <code>switch</code> có thể có nhiều nhãn <code>case</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int i,j,result=0;\n    for(i=3;i&lt;=5;i++){\n        for(j=5;j&gt;i;j--)\n        result+=j;\n    }\n    printf(&quot;%d&quot;,result);\n    return 0;\n}</code></pre>|||Kết quả khi chạy đoạn mã sau là gì?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int i,j,result=0;\n    for(i=3;i&lt;=5;i++){\n        for(j=5;j&gt;i;j--)\n        result+=j;\n    }\n    printf(&quot;%d&quot;,result);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "14|||14"
            },
            {
              "text": "15|||15"
            },
            {
              "text": "16|||16"
            },
            {
              "text": "20|||20"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">i=3: inner loop runs j=5,4 (j&gt;3) &rarr; result += 5+4 = 9. i=4: inner loop runs j=5 only (j&gt;4) &rarr; result += 5 &rarr; total 14. i=5: inner loop condition <code>j&gt;5</code> starting at j=5 is false immediately &rarr; adds nothing. Final result = 9+5+0 = 14. Verified by compiling and running: prints 14.</div><div class=\"ml-vi\">i=3: vòng trong chạy j=5,4 (j&gt;3) &rarr; result += 5+4 = 9. i=4: vòng trong chạy chỉ j=5 (j&gt;4) &rarr; result += 5 &rarr; tổng 14. i=5: điều kiện <code>j&gt;5</code> với j=5 sai ngay &rarr; không cộng gì. Kết quả cuối = 9+5+0 = 14. Đã biên dịch và chạy thử kiểm chứng: in ra 14.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements is used to move to the next loop without executing the remaining part of the loop?|||Câu lệnh nào sau đây dùng để chuyển sang lần lặp tiếp theo mà KHÔNG thực thi phần còn lại của vòng lặp?",
          "options": [
            {
              "text": "continue|||continue"
            },
            {
              "text": "goto|||goto"
            },
            {
              "text": "return|||return"
            },
            {
              "text": "break|||break"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>continue</code> skips the REST of the current iteration's body and jumps straight to the next iteration (re-checking the loop condition / running the update). <code>break</code> instead EXITS the loop entirely; <code>return</code> exits the whole function; <code>goto</code> is an unconditional unrelated jump.</div><div class=\"ml-vi\"><code>continue</code> bỏ qua PHẦN CÒN LẠI của thân vòng lặp ở lần lặp hiện tại và nhảy thẳng sang lần lặp kế tiếp (kiểm tra lại điều kiện / chạy bước cập nhật). <code>break</code> thì THOÁT HẲN khỏi vòng lặp; <code>return</code> thoát khỏi toàn bộ hàm; <code>goto</code> là lệnh nhảy vô điều kiện không liên quan.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the C program?<pre><code>int i = 5, j = 8;\nwhile(++i &lt; --j)\n    printf(&quot;loop&quot;);</code></pre>|||Chương trình C sau sẽ in ra gì?<pre><code>int i = 5, j = 8;\nwhile(++i &lt; --j)\n    printf(&quot;loop&quot;);</code></pre>",
          "options": [
            {
              "text": "loop|||loop"
            },
            {
              "text": "Infinite loop|||Infinite loop"
            },
            {
              "text": "loop loop loop|||loop loop loop"
            },
            {
              "text": "loop loop|||loop loop"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Both operators are PREFIX, so both increment/decrement BEFORE the comparison. 1st check: <code>++i</code>=6, <code>--j</code>=7, 6&lt;7 true &rarr; prints \"loop\" once, now i=6, j=7. 2nd check: <code>++i</code>=7, <code>--j</code>=6, 7&lt;6 false &rarr; loop stops. Total: one \"loop\". Verified by compiling and running.</div><div class=\"ml-vi\">Cả hai toán tử đều là TIỀN TỐ (prefix), nên tăng/giảm TRƯỚC khi so sánh. Lần kiểm tra 1: <code>++i</code>=6, <code>--j</code>=7, 6&lt;7 đúng &rarr; in \"loop\" một lần, giờ i=6, j=7. Lần kiểm tra 2: <code>++i</code>=7, <code>--j</code>=6, 7&lt;6 sai &rarr; vòng lặp dừng. Tổng cộng: một \"loop\". Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    const int a=5;\n    if(a&gt;3)\n        a++;\n        break;\n    else\n        a--;\n    printf(&quot;%d&quot;,a);\n    return 0;\n}</code></pre>|||Kết quả khi chạy đoạn mã sau là gì?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    const int a=5;\n    if(a&gt;3)\n        a++;\n        break;\n    else\n        a--;\n    printf(&quot;%d&quot;,a);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "Compile time error|||Lỗi biên dịch"
            },
            {
              "text": "6|||6"
            },
            {
              "text": "4|||4"
            },
            {
              "text": "5|||5"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Two separate compile errors here: (1) <code>a</code> is declared <code>const int</code> so <code>a++</code> tries to modify a read-only variable — illegal. (2) <code>break;</code> appears OUTSIDE any loop or switch statement — also illegal, and it breaks the if/else grammar (an <code>else</code> cannot follow two statements without braces). Verified by compiling: both errors are reported, so the program never runs.</div><div class=\"ml-vi\">Có hai lỗi biên dịch riêng biệt: (1) <code>a</code> được khai báo <code>const int</code> nên <code>a++</code> cố sửa một biến chỉ-đọc — không hợp lệ. (2) <code>break;</code> xuất hiện NGOÀI mọi vòng lặp hay switch — cũng không hợp lệ, và nó phá vỡ cú pháp if/else (một <code>else</code> không thể theo sau hai câu lệnh mà không có ngoặc). Đã biên dịch kiểm chứng: cả hai lỗi đều được báo, chương trình không chạy được.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which is the function returns the absolute value of a floating number?|||Hàm nào trả về giá trị tuyệt đối của một số thực (floating)?",
          "options": [
            {
              "text": "fabsf()|||fabsf()"
            },
            {
              "text": "abs()|||abs()"
            },
            {
              "text": "labs()|||labs()"
            },
            {
              "text": "absf()|||absf()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fabsf()</code> (from <code>math.h</code>) computes the absolute value of a <code>float</code> argument. <code>abs()</code> only works on <code>int</code>, <code>labs()</code> only on <code>long int</code> (both truncate/reject a fractional part), and <code>absf()</code> is not a standard C function.</div><div class=\"ml-vi\"><code>fabsf()</code> (trong <code>math.h</code>) tính giá trị tuyệt đối của tham số kiểu <code>float</code>. <code>abs()</code> chỉ dùng cho <code>int</code>, <code>labs()</code> chỉ dùng cho <code>long int</code> (cả hai đều cắt bỏ/không nhận phần thập phân), còn <code>absf()</code> không phải hàm chuẩn của C.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the correct order of the main components in the function?|||Thứ tự đúng của các thành phần chính trong một hàm là gì?",
          "options": [
            {
              "text": "Return type, function name, parameters, and function body.|||Kiểu trả về, tên hàm, tham số, và thân hàm."
            },
            {
              "text": "Return type, function name, return value, and function body|||Kiểu trả về, tên hàm, giá trị trả về, và thân hàm"
            },
            {
              "text": "Return type, function name, parameters, and return value|||Kiểu trả về, tên hàm, tham số, và giá trị trả về"
            },
            {
              "text": "Return value, function name, parameters, and function body|||Giá trị trả về, tên hàm, tham số, và thân hàm"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A C function is written as <code>returnType functionName(parameters) { functionBody }</code> — the return TYPE (e.g. int, void) comes first, then the name, then the parameter list, then the body containing the code (which may include a <code>return</code> statement, but \"return value\" itself is not a structural component written in the header).</div><div class=\"ml-vi\">Một hàm C được viết dưới dạng <code>kiểuTrảVề tênHàm(thamSố) { thânHàm }</code> — KIỂU TRẢ VỀ (vd int, void) đứng đầu, rồi đến tên, rồi danh sách tham số, rồi thân hàm chứa mã lệnh (có thể có câu lệnh <code>return</code>, nhưng \"giá trị trả về\" không phải một thành phần cấu trúc viết trong phần khai báo).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The function which will compute the average of two real numbers should be prototyped as:|||Hàm tính trung bình cộng của hai số thực nên được khai báo nguyên mẫu (prototype) như thế nào?",
          "options": [
            {
              "text": "int average( double, double);|||int average( double, double);"
            },
            {
              "text": "double average( double, double);|||double average( double, double);"
            },
            {
              "text": "char average( double, double);|||char average( double, double);"
            },
            {
              "text": "void average( double, double);|||void average( double, double);"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The average of two real (<code>double</code>) numbers is generally NOT a whole number, so the return type must be <code>double</code> to preserve the fractional part — <code>int</code> would truncate it, <code>char</code> makes no sense for a number, and <code>void</code> returns nothing at all (the caller could never get the result).</div><div class=\"ml-vi\">Trung bình cộng của hai số thực (<code>double</code>) nhìn chung KHÔNG phải số nguyên, nên kiểu trả về phải là <code>double</code> để giữ phần thập phân — <code>int</code> sẽ cắt bỏ phần lẻ, <code>char</code> vô nghĩa với một con số, còn <code>void</code> thì không trả về gì cả (bên gọi không thể lấy được kết quả).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which library contains the abs() function?|||Thư viện nào chứa hàm abs()?",
          "options": [
            {
              "text": "time.h|||time.h"
            },
            {
              "text": "conio.h|||conio.h"
            },
            {
              "text": "math.h|||math.h"
            },
            {
              "text": "stdlib.h|||stdlib.h"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><code>abs()</code> (absolute value of an <code>int</code>) is declared in <code>stdlib.h</code>, NOT <code>math.h</code> — a very common beginner mix-up. <code>math.h</code> instead declares the floating-point versions <code>fabs()</code>/<code>fabsf()</code>.</div><div class=\"ml-vi\"><code>abs()</code> (giá trị tuyệt đối của <code>int</code>) được khai báo trong <code>stdlib.h</code>, KHÔNG phải <code>math.h</code> — một lỗi nhầm lẫn rất thường gặp của người mới. <code>math.h</code> khai báo các phiên bản số thực <code>fabs()</code>/<code>fabsf()</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>#include &lt;stdio.h&gt;\nint change(int a)\n{\n    a =10;\n    return a;\n}\nvoid main()\n{\n    int i=5;\n    i = change(i);\n    printf(&quot;%d&quot;,i);\n}</code></pre>|||Kết quả của đoạn mã sau là gì?<pre><code>#include &lt;stdio.h&gt;\nint change(int a)\n{\n    a =10;\n    return a;\n}\nvoid main()\n{\n    int i=5;\n    i = change(i);\n    printf(&quot;%d&quot;,i);\n}</code></pre>",
          "options": [
            {
              "text": "10|||10"
            },
            {
              "text": "5|||5"
            },
            {
              "text": "15|||15"
            },
            {
              "text": "Compiler error|||Lỗi biên dịch"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C passes arguments BY VALUE: <code>change</code> receives a COPY of <code>i</code> (5), sets its local copy <code>a</code> to 10, and returns 10 — the original <code>i</code> in <code>main</code> is untouched by the function body itself. But the call site does <code>i = change(i)</code>, explicitly ASSIGNING the returned 10 back into <code>i</code>. So <code>i</code> becomes 10. Verified by compiling and running: prints 10.</div><div class=\"ml-vi\">C truyền tham số THEO GIÁ TRỊ: <code>change</code> nhận một BẢN SAO của <code>i</code> (5), gán bản sao cục bộ <code>a</code> thành 10, và trả về 10 — bản thân <code>i</code> gốc trong <code>main</code> không bị hàm thay đổi trực tiếp. Nhưng lời gọi <code>i = change(i)</code> đã GÁN giá trị trả về 10 ngược lại vào <code>i</code>. Vậy <code>i</code> trở thành 10. Đã biên dịch và chạy thử kiểm chứng: in ra 10.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the C program?<pre><code>#include&lt;stdio.h&gt;\nvoid myFunction(int i)\n{\n    printf(&quot;%d&quot;,i);\n}\nint main()\n{\n    myFunction();\n    return  0;\n}</code></pre>|||Chương trình C sau sẽ in ra gì?<pre><code>#include&lt;stdio.h&gt;\nvoid myFunction(int i)\n{\n    printf(&quot;%d&quot;,i);\n}\nint main()\n{\n    myFunction();\n    return  0;\n}</code></pre>",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "Compiler error.|||Lỗi biên dịch."
            },
            {
              "text": "4|||4"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>myFunction</code> is declared to take exactly ONE <code>int</code> parameter, but the call <code>myFunction();</code> passes ZERO arguments — a mismatch the compiler catches and rejects (\"too few arguments to function call\"). Verified by compiling: error, does not build.</div><div class=\"ml-vi\"><code>myFunction</code> được khai báo nhận đúng MỘT tham số <code>int</code>, nhưng lời gọi <code>myFunction();</code> truyền KHÔNG tham số nào — sự không khớp này bị trình biên dịch bắt và từ chối (\"quá ít tham số truyền vào\"). Đã biên dịch kiểm chứng: báo lỗi, không build được.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the main() function in C?|||Hàm main() trong C là gì?",
          "options": [
            {
              "text": "It is the function where the program's execution starts.|||Là hàm nơi chương trình bắt đầu thực thi."
            },
            {
              "text": "Every program has exactly one main function.|||Mỗi chương trình có đúng một hàm main."
            },
            {
              "text": "The main function always returns an integer value or void.|||Hàm main luôn trả về một giá trị số nguyên hoặc void."
            },
            {
              "text": "All answers are correct.|||Tất cả các câu trên đều đúng."
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">All three facts about <code>main</code> are true: execution always begins there, a program has exactly one <code>main</code> (multiple would be a linker error — duplicate symbol), and its return type is either <code>int</code> (standard, returned to the OS) or <code>void</code> (a common non-standard extension). So the umbrella answer \"All answers are correct\" is right.</div><div class=\"ml-vi\">Cả ba phát biểu về <code>main</code> đều đúng: chương trình luôn bắt đầu chạy tại đó, một chương trình có đúng MỘT hàm <code>main</code> (nhiều hơn sẽ là lỗi liên kết — trùng ký hiệu), và kiểu trả về là <code>int</code> (chuẩn, trả về cho hệ điều hành) hoặc <code>void</code> (một mở rộng không chuẩn nhưng phổ biến). Vậy đáp án bao trùm \"Tất cả các câu trên đều đúng\" là chính xác.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is incorrect about getchar() function?|||Điều nào SAI về hàm getchar()?",
          "options": [
            {
              "text": "The getchar() function is defined in the <stdio.h> header file.|||Hàm getchar() được định nghĩa trong tệp header <stdio.h>."
            },
            {
              "text": "getchar() gets a string from stdin.|||getchar() lấy một chuỗi (string) từ stdin."
            },
            {
              "text": "getchar() retrieves a single character from the standard input stream buffer without translating the input.|||getchar() lấy một ký tự đơn từ vùng đệm luồng nhập chuẩn mà không dịch/biến đổi input."
            },
            {
              "text": "getchar() gets a character (an unsigned char) from stdin.|||getchar() lấy một ký tự (dạng unsigned char) từ stdin."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>getchar()</code> reads exactly ONE character per call, never a whole string — that would be <code>gets()</code> or <code>fgets()</code>. A, C, D are all accurate descriptions of <code>getchar()</code> from <code>stdio.h</code>.</div><div class=\"ml-vi\"><code>getchar()</code> chỉ đọc ĐÚNG MỘT ký tự mỗi lần gọi, không bao giờ đọc cả chuỗi — việc đó là của <code>gets()</code> hay <code>fgets()</code>. A, C, D đều là mô tả đúng của <code>getchar()</code> từ <code>stdio.h</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the value of variable a after executing the following lines of codes:<pre><code>int a = 0;\nchar line1[] = &quot;Hi&quot;;\nchar line2[] = &quot;Hello&quot;;\na = strcmp(line1, line2);</code></pre>|||Giá trị của biến a sau khi thực thi các dòng mã sau là gì:<pre><code>int a = 0;\nchar line1[] = &quot;Hi&quot;;\nchar line2[] = &quot;Hello&quot;;\na = strcmp(line1, line2);</code></pre>",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "A positive value|||Một giá trị dương"
            },
            {
              "text": "A negative value|||Một giá trị âm"
            },
            {
              "text": "NAN|||NAN"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>strcmp</code> compares character by character. First characters match (<code>&#x27;H&#x27;</code>), second characters differ: <code>&#x27;i&#x27;</code> (105) vs <code>&#x27;e&#x27;</code> (101). Since 105 &gt; 101, <code>strcmp</code> returns a POSITIVE number (4 on this compiler). Verified by compiling and running.</div><div class=\"ml-vi\"><code>strcmp</code> so sánh từng ký tự. Ký tự đầu giống nhau (<code>&#x27;H&#x27;</code>), ký tự thứ hai khác: <code>&#x27;i&#x27;</code> (105) so với <code>&#x27;e&#x27;</code> (101). Vì 105 &gt; 101 nên <code>strcmp</code> trả về số DƯƠNG (bằng 4 trên trình biên dịch này). Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is incorrect about pointer?|||Điều nào SAI về con trỏ (pointer)?",
          "options": [
            {
              "text": "Pointers are containers for storing data values, like numbers and characters.|||Con trỏ là vật chứa để lưu các giá trị dữ liệu, như số hay ký tự."
            },
            {
              "text": "If one variable contains the address of another variable, the first variable is said to point to the second variable|||Nếu một biến chứa địa chỉ của biến khác, biến đầu được gọi là trỏ tới biến thứ hai"
            },
            {
              "text": "A pointer provides an indirect method of accessing the value of a data item|||Con trỏ cung cấp cách truy cập gián tiếp tới giá trị của một mục dữ liệu"
            },
            {
              "text": "Pointers can point to variables of other fundamental data types like int, char, or double or data aggregates like arrays or structures|||Con trỏ có thể trỏ tới biến của các kiểu dữ liệu cơ bản khác như int, char, double hoặc kiểu tổng hợp như mảng hay struct"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">That description (\"a container for storing data values like numbers and characters\") is what defines an ORDINARY variable, not specifically a pointer. A pointer's defining trait — missing from option A — is that it stores an ADDRESS of another variable, not a plain data value. B, C and D all correctly describe that address/indirection nature.</div><div class=\"ml-vi\">Mô tả đó (\"vật chứa để lưu giá trị dữ liệu như số hay ký tự\") là định nghĩa của một biến THÔNG THƯỜNG, không phải riêng con trỏ. Đặc điểm cốt lõi của con trỏ — bị thiếu trong câu A — là nó lưu ĐỊA CHỈ của một biến khác, chứ không phải một giá trị dữ liệu trần trụi. B, C, D đều mô tả đúng bản chất địa chỉ/gián tiếp đó.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is a variable storing the address of another variable or a variable storing the address of the dynamically allocated memory called?|||Một biến lưu địa chỉ của biến khác hoặc lưu địa chỉ của vùng nhớ cấp phát động được gọi là gì?",
          "options": [
            {
              "text": "String|||Chuỗi (String)"
            },
            {
              "text": "Pointer|||Con trỏ (Pointer)"
            },
            {
              "text": "Function|||Hàm (Function)"
            },
            {
              "text": "Array|||Mảng (Array)"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">This is exactly the definition of a POINTER — a variable whose value is a memory address (of another variable or of heap memory from <code>malloc</code>). A string is a char array's contents, a function is a block of code, an array is a fixed sequence of same-type elements — none of these is defined by \"storing an address\".</div><div class=\"ml-vi\">Đây chính là định nghĩa của CON TRỎ (pointer) — một biến có giá trị là ĐỊA CHỈ bộ nhớ (của biến khác hoặc của vùng nhớ heap từ <code>malloc</code>). Chuỗi là nội dung của mảng ký tự, hàm là một khối mã lệnh, mảng là dãy phần tử cùng kiểu cố định — không cái nào được định nghĩa bằng việc \"lưu một địa chỉ\".</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    char result = 125;\n    result = result + 5;\n    printf(&quot;%d&quot;, result);\n}</code></pre>|||Đoạn mã C sau sẽ in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    char result = 125;\n    result = result + 5;\n    printf(&quot;%d&quot;, result);\n}</code></pre>",
          "options": [
            {
              "text": "130|||130"
            },
            {
              "text": "-130|||-130"
            },
            {
              "text": "126|||126"
            },
            {
              "text": "-126|||-126"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">A (signed) <code>char</code> holds values from -128 to 127. <code>125 + 5 = 130</code> overflows this range and WRAPS AROUND (two's complement): <code>130 - 256 = -126</code>. So <code>result</code> actually stores -126, and <code>printf</code> with <code>%d</code> prints it as -126, not 130. Verified by compiling and running.</div><div class=\"ml-vi\">Một <code>char</code> (có dấu) chứa được giá trị từ -128 đến 127. <code>125 + 5 = 130</code> VƯỢT NGƯỠNG này và BỊ TRÀN, quay vòng (bù hai): <code>130 - 256 = -126</code>. Vậy <code>result</code> thực chất lưu -126, và <code>printf</code> với <code>%d</code> in ra -126 chứ không phải 130. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the C program?<pre><code>int arr[5] = { 2, 3, 5, 4, 7 };\nint *ptr = (&amp;arr + 1);\nprintf(&quot;%d %d\\n&quot;, *(arr + 1), *(ptr - 1));</code></pre>|||Chương trình C sau sẽ in ra gì?<pre><code>int arr[5] = { 2, 3, 5, 4, 7 };\nint *ptr = (&amp;arr + 1);\nprintf(&quot;%d %d\\n&quot;, *(arr + 1), *(ptr - 1));</code></pre>",
          "options": [
            {
              "text": "2 3|||2 3"
            },
            {
              "text": "3 2|||3 2"
            },
            {
              "text": "3 7|||3 7"
            },
            {
              "text": "2 6356728|||2 6356728"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>*(arr + 1)</code> is simply <code>arr[1] = 3</code>. <code>&amp;arr</code> is a pointer to the WHOLE array (type <code>int(*)[5]</code>); adding 1 to it jumps past the entire array (5 ints), landing exactly one-past-the-end — the same address as <code>&amp;arr[5]</code>. Treated as <code>int*</code>, <code>ptr - 1</code> steps back ONE int, landing on <code>arr[4] = 7</code>. Verified by compiling and running: prints \"3 7\".</div><div class=\"ml-vi\"><code>*(arr + 1)</code> đơn giản là <code>arr[1] = 3</code>. <code>&amp;arr</code> là con trỏ tới CẢ mảng (kiểu <code>int(*)[5]</code>); cộng 1 vào nó nhảy qua TOÀN BỘ mảng (5 số int), rơi đúng vào vị trí ngay sau phần tử cuối — cùng địa chỉ với <code>&amp;arr[5]</code>. Xem như <code>int*</code>, <code>ptr - 1</code> lùi lại MỘT int, rơi vào <code>arr[4] = 7</code>. Đã biên dịch và chạy thử kiểm chứng: in ra \"3 7\".</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following about linear search is true?|||Điều nào sau đây về tìm kiếm tuyến tính (linear search) là ĐÚNG?",
          "options": [
            {
              "text": "It sequentially checks each element in the array.|||Nó kiểm tra tuần tự từng phần tử trong mảng."
            },
            {
              "text": "It requires the array to be sorted.|||Nó yêu cầu mảng phải được sắp xếp."
            },
            {
              "text": "It is faster than binary search.|||Nó nhanh hơn tìm kiếm nhị phân (binary search)."
            },
            {
              "text": "It is the fastest way to find an element in the array|||Nó là cách nhanh nhất để tìm một phần tử trong mảng"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Linear search walks through the array ONE element at a time from the start, comparing each to the target — that is its defining trait, and it works on UNSORTED data (unlike binary search, which requires sorted data and is generally FASTER, O(log n) vs O(n)).</div><div class=\"ml-vi\">Tìm kiếm tuyến tính duyệt qua mảng TỪNG PHẦN TỬ MỘT từ đầu, so sánh mỗi phần tử với mục tiêu — đó là đặc điểm định nghĩa của nó, và nó hoạt động trên dữ liệu CHƯA sắp xếp (khác với tìm kiếm nhị phân, vốn yêu cầu dữ liệu đã sắp xếp và nói chung NHANH hơn, O(log n) so với O(n)).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following program?<pre><code>int main()\n{\n    int i = 1;\n    int *p = &amp;i;\n    int **k = &amp;p;\n    i+=2;\n    printf(&quot;%d%d%d&quot;, *p, **k, *(*k));\n    getchar();\n    return 0;\n}</code></pre>|||Chương trình sau sẽ in ra gì?<pre><code>int main()\n{\n    int i = 1;\n    int *p = &amp;i;\n    int **k = &amp;p;\n    i+=2;\n    printf(&quot;%d%d%d&quot;, *p, **k, *(*k));\n    getchar();\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "333|||333"
            },
            {
              "text": "111|||111"
            },
            {
              "text": "222|||222"
            },
            {
              "text": "Compile error|||Lỗi biên dịch"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>p</code> points to <code>i</code>, and <code>k</code> points to <code>p</code> (a pointer to a pointer). All three expressions <code>*p</code>, <code>**k</code> and <code>*(*k)</code> ultimately dereference down to the SAME variable <code>i</code>. After <code>i += 2</code>, <code>i</code> becomes <code>1 + 2 = 3</code>, so all three print as 3, giving <code>333</code>. Verified by compiling and running.</div><div class=\"ml-vi\"><code>p</code> trỏ tới <code>i</code>, và <code>k</code> trỏ tới <code>p</code> (con trỏ trỏ tới con trỏ). Cả ba biểu thức <code>*p</code>, <code>**k</code> và <code>*(*k)</code> cuối cùng đều dẫn tới CÙNG một biến <code>i</code>. Sau <code>i += 2</code>, <code>i</code> trở thành <code>1 + 2 = 3</code>, nên cả ba đều in ra 3, cho kết quả <code>333</code>. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What represents dynamic allocation in C?|||Cách nào thể hiện việc cấp phát bộ nhớ ĐỘNG (dynamic allocation) trong C?",
          "options": [
            {
              "text": "int* a = (int*)malloc(5*sizeof(int));|||int* a = (int*)malloc(5*sizeof(int));"
            },
            {
              "text": "int a[5];|||int a[5];"
            },
            {
              "text": "int a[5][5];|||int a[5][5];"
            },
            {
              "text": "free(a);|||free(a);"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>malloc()</code> requests memory from the HEAP at RUN TIME, which is exactly what \"dynamic allocation\" means — the size can even be decided by a variable computed while the program runs. <code>int a[5];</code> and <code>int a[5][5];</code> are STATIC arrays sized at compile time (on the stack); <code>free(a);</code> does the opposite of allocating — it RELEASES previously allocated memory.</div><div class=\"ml-vi\"><code>malloc()</code> xin cấp bộ nhớ từ HEAP tại THỜI ĐIỂM CHẠY, đúng nghĩa \"cấp phát động\" — kích thước thậm chí có thể do một biến tính toán lúc chạy quyết định. <code>int a[5];</code> và <code>int a[5][5];</code> là mảng TĨNH có kích thước cố định lúc biên dịch (trên stack); <code>free(a);</code> làm ngược lại việc cấp phát — nó GIẢI PHÓNG bộ nhớ đã cấp phát trước đó.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Consider the following array of integers: {8, 1, 2, 7, 9}. What will be the state of the array after one pass of selection sort?|||Xét mảng số nguyên: {8, 1, 2, 7, 9}. Trạng thái mảng sau MỘT lượt (pass) của selection sort là gì?",
          "options": [
            {
              "text": "{1, 8, 2, 7, 9}|||{1, 8, 2, 7, 9}"
            },
            {
              "text": "{8, 1, 2, 7, 9}|||{8, 1, 2, 7, 9}"
            },
            {
              "text": "{1, 2, 8, 7, 9}|||{1, 2, 8, 7, 9}"
            },
            {
              "text": "{1, 2, 7, 8, 9}|||{1, 2, 7, 8, 9}"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">One pass of selection sort scans the WHOLE array to find the SMALLEST element (here, 1 at index 1) and swaps it with the FIRST position (index 0, holding 8). Only that one swap happens — the rest stay untouched. Result: <code>{1, 8, 2, 7, 9}</code>. (Option D would be the result of ALL passes, i.e. the fully sorted array — not just one pass.)</div><div class=\"ml-vi\">Một lượt selection sort quét TOÀN BỘ mảng để tìm phần tử NHỎ NHẤT (ở đây là 1, tại chỉ số 1) rồi hoán đổi nó với vị trí ĐẦU TIÊN (chỉ số 0, đang là 8). Chỉ một lần hoán đổi đó xảy ra — phần còn lại giữ nguyên. Kết quả: <code>{1, 8, 2, 7, 9}</code>. (Phương án D là kết quả sau KHI SẮP XONG TOÀN BỘ, tức mảng đã sắp xếp hoàn chỉnh — không phải chỉ một lượt.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is used for single character I/O?|||Cặp hàm nào sau đây dùng cho nhập/xuất MỘT KÝ TỰ đơn (single character I/O)?",
          "options": [
            {
              "text": "getchar() and putchar()|||getchar() và putchar()"
            },
            {
              "text": "gets() and puts()|||gets() và puts()"
            },
            {
              "text": "scanf() and printf()|||scanf() và printf()"
            },
            {
              "text": "fgets() and fputs()|||fgets() và fputs()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>getchar()</code> reads exactly one character and <code>putchar()</code> writes exactly one character — the dedicated single-character I/O pair. <code>gets()</code>/<code>puts()</code> and <code>fgets()</code>/<code>fputs()</code> work on whole STRINGS/lines, while <code>scanf()</code>/<code>printf()</code> are general formatted I/O for any type.</div><div class=\"ml-vi\"><code>getchar()</code> đọc đúng một ký tự và <code>putchar()</code> ghi đúng một ký tự — cặp hàm chuyên dụng cho I/O từng ký tự. <code>gets()</code>/<code>puts()</code> và <code>fgets()</code>/<code>fputs()</code> làm việc trên cả CHUỖI/dòng, còn <code>scanf()</code>/<code>printf()</code> là I/O có định dạng tổng quát cho mọi kiểu dữ liệu.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the maximum index of the last character in a character array initialized with a size is 10?|||Chỉ số lớn nhất của ký tự cuối cùng trong một mảng ký tự khai báo với kích thước 10 là bao nhiêu?",
          "options": [
            {
              "text": "9|||9"
            },
            {
              "text": "10|||10"
            },
            {
              "text": "8|||8"
            },
            {
              "text": "It depends on the contents of the array|||Phụ thuộc vào nội dung của mảng"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">An array declared with size 10, e.g. <code>char arr[10];</code>, has valid indexes from 0 to 9 (C arrays are always zero-indexed) — so the LAST usable index is 9, regardless of what values are stored inside it.</div><div class=\"ml-vi\">Một mảng khai báo với kích thước 10, ví dụ <code>char arr[10];</code>, có chỉ số hợp lệ từ 0 đến 9 (mảng C luôn đánh chỉ số bắt đầu từ 0) — nên chỉ số CUỐI dùng được là 9, bất kể nội dung bên trong là gì.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is incorrect when output a string?|||Cách nào SAI khi xuất (in) một chuỗi (string)?",
          "options": [
            {
              "text": "putc(s)|||putc(s)"
            },
            {
              "text": "puts(s)|||puts(s)"
            },
            {
              "text": "printf(s)|||printf(s)"
            },
            {
              "text": "printf(\"%s\",s)|||printf(\"%s\",s)"
            }
          ],
          "correctIndexes": [
            0,
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>putc(s)</code> is a hard error: <code>putc</code> expects TWO arguments <code>(int character, FILE *stream)</code>, not a whole string — calling it with just <code>s</code> fails to compile (\"too few arguments\"), and even if it compiled it only writes ONE character, not a string. <code>printf(s)</code> is dangerous/incorrect practice: passing a variable directly as the FORMAT STRING means any <code>%</code> inside the string's actual content would be misinterpreted as a format specifier (undefined behavior) — the safe, correct form is <code>printf(&quot;%s&quot;, s)</code>. <code>puts(s)</code> and <code>printf(&quot;%s&quot;,s)</code> are both correct ways to print a string.</div><div class=\"ml-vi\"><code>putc(s)</code> là lỗi cứng: <code>putc</code> cần HAI tham số <code>(int character, FILE *stream)</code>, không phải cả một chuỗi — gọi chỉ với <code>s</code> sẽ KHÔNG biên dịch được (\"quá ít tham số\"), và dù có biên dịch được thì nó cũng chỉ ghi MỘT ký tự, không phải cả chuỗi. <code>printf(s)</code> là cách làm nguy hiểm/sai: truyền thẳng một biến làm CHUỖI ĐỊNH DẠNG nghĩa là bất kỳ ký tự <code>%</code> nào có trong nội dung thật của chuỗi sẽ bị hiểu nhầm thành đặc tả định dạng (hành vi không xác định) — cách an toàn, đúng là <code>printf(&quot;%s&quot;, s)</code>. <code>puts(s)</code> và <code>printf(&quot;%s&quot;,s)</code> đều là cách in chuỗi đúng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the return value of the strcmp(\"abc\",\"Abcdef\") function?|||Giá trị trả về của hàm strcmp(\"abc\",\"Abcdef\") là gì?",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "-1|||-1"
            },
            {
              "text": "2|||2"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>strcmp</code> compares the first differing characters: <code>&#x27;a&#x27;</code> (97, lowercase) vs <code>&#x27;A&#x27;</code> (65, uppercase). Since 97 &gt; 65, the result is positive — on this compiler, exactly 1. Verified by compiling and running.</div><div class=\"ml-vi\"><code>strcmp</code> so sánh ký tự khác nhau đầu tiên: <code>&#x27;a&#x27;</code> (97, chữ thường) so với <code>&#x27;A&#x27;</code> (65, chữ hoa). Vì 97 &gt; 65 nên kết quả là số dương — trên trình biên dịch này, đúng bằng 1. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>char str1[] = &quot;Hello&quot;;\nchar str2[10];\nstrcpy(str2, str1);</code></pre>|||Đoạn mã sau làm gì?<pre><code>char str1[] = &quot;Hello&quot;;\nchar str2[10];\nstrcpy(str2, str1);</code></pre>",
          "options": [
            {
              "text": "Copies content of str1 into str2|||Sao chép nội dung của str1 vào str2"
            },
            {
              "text": "Compares str1 with str2|||So sánh str1 với str2"
            },
            {
              "text": "Retrieves the length of str1|||Lấy độ dài của str1"
            },
            {
              "text": "Assign str2 to an empty string|||Gán str2 thành chuỗi rỗng"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>strcpy(dest, src)</code> copies the string <code>src</code> (here <code>str1</code> = \"Hello\") into <code>dest</code> (<code>str2</code>), including the terminating null byte — <code>str2</code> must have enough space (10 bytes is plenty for \"Hello\\0\", 6 bytes). Verified by compiling and running: <code>str2</code> prints as \"Hello\".</div><div class=\"ml-vi\"><code>strcpy(dest, src)</code> sao chép chuỗi <code>src</code> (ở đây <code>str1</code> = \"Hello\") vào <code>dest</code> (<code>str2</code>), kể cả byte null kết thúc — <code>str2</code> phải đủ chỗ (10 byte thừa sức cho \"Hello\\0\", 6 byte). Đã biên dịch và chạy thử kiểm chứng: <code>str2</code> in ra \"Hello\".</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code if the user enters the value \"20\"?<pre><code>int n;\nchar c;\nscanf(&quot;%d&quot;, &amp;n);\nc = getchar();\nprintf(&quot;%d&quot;,c);</code></pre>|||Đoạn mã sau in ra gì nếu người dùng nhập giá trị \"20\"?<pre><code>int n;\nchar c;\nscanf(&quot;%d&quot;, &amp;n);\nc = getchar();\nprintf(&quot;%d&quot;,c);</code></pre>",
          "options": [
            {
              "text": "10|||10"
            },
            {
              "text": "20|||20"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "Undefined|||Không xác định"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>scanf(&quot;%d&quot;, &amp;n)</code> reads only the digits <code>20</code> into <code>n</code> and stops — it does NOT consume the newline character (ASCII 10) left in the input buffer from pressing Enter. The very next <code>getchar()</code> then reads exactly that leftover newline, so <code>c</code> = 10 (the newline's ASCII code), and <code>printf(&quot;%d&quot;,c)</code> prints 10, not the number 20 itself. Verified by running with input \"20\".</div><div class=\"ml-vi\"><code>scanf(&quot;%d&quot;, &amp;n)</code> chỉ đọc các chữ số <code>20</code> vào <code>n</code> rồi dừng — nó KHÔNG tiêu thụ ký tự xuống dòng (ASCII 10) còn sót lại trong bộ đệm nhập do bấm Enter. <code>getchar()</code> ngay sau đó đọc đúng ký tự xuống dòng còn sót đó, nên <code>c</code> = 10 (mã ASCII của ký tự xuống dòng), và <code>printf(&quot;%d&quot;,c)</code> in ra 10, không phải số 20. Đã chạy thử kiểm chứng với input \"20\".</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Consider the following code snippet that reads and prints the contents of a text file named \"data.txt\":<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    FILE *file_ptr;\n    char ch;\n    file_ptr = fopen(&quot;data.txt&quot;, &quot;r&quot;);\n    if (file_ptr == NULL) {\n        printf(&quot;Unable to open the file.\\n&quot;);\n        return 1;\n    }\n    while ((ch = fgetc(file_ptr)) != EOF) {\n        printf(&quot;%c&quot;, ch);\n    }\n    fclose(file_ptr);\n    return 0;\n}</code></pre>What will be the output of this code when executed, assuming \"data.txt\" contains the following text:<pre><code>Hello\nThis is a sample text file.</code></pre>|||Xét đoạn mã sau đọc và in nội dung tệp văn bản \"data.txt\":<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    FILE *file_ptr;\n    char ch;\n    file_ptr = fopen(&quot;data.txt&quot;, &quot;r&quot;);\n    if (file_ptr == NULL) {\n        printf(&quot;Unable to open the file.\\n&quot;);\n        return 1;\n    }\n    while ((ch = fgetc(file_ptr)) != EOF) {\n        printf(&quot;%c&quot;, ch);\n    }\n    fclose(file_ptr);\n    return 0;\n}</code></pre>Đoạn mã này sẽ in ra gì khi chạy, giả sử \"data.txt\" chứa nội dung sau:<pre><code>Hello\nThis is a sample text file.</code></pre>",
          "options": [
            {
              "text": "Hello\nThis is a sample text file.|||Hello\nThis is a sample text file."
            },
            {
              "text": "Hello|||Hello"
            },
            {
              "text": "This is a sample text file.|||This is a sample text file."
            },
            {
              "text": "This is a sample text file.\nHello|||This is a sample text file.\nHello"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The loop reads and echoes the file ONE character at a time with <code>fgetc</code> until <code>EOF</code>, printing every character exactly as stored — including the newline between the two lines. So the program simply reproduces the file's full content verbatim: \"Hello\", a newline, then \"This is a sample text file.\". Verified by compiling and running against a matching test file.</div><div class=\"ml-vi\">Vòng lặp đọc và in lại tệp TỪNG KÝ TỰ MỘT bằng <code>fgetc</code> cho đến <code>EOF</code>, in ra mọi ký tự đúng như lưu trong tệp — kể cả ký tự xuống dòng giữa hai dòng. Vậy chương trình chỉ đơn giản tái hiện lại TOÀN BỘ nội dung tệp y nguyên: \"Hello\", xuống dòng, rồi \"This is a sample text file.\". Đã biên dịch và chạy thử kiểm chứng với tệp test tương ứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements shows an IMPLICIT type conversion in C?|||Câu lệnh nào sau đây thể hiện việc ép kiểu NGẦM ĐỊNH (implicit) trong C?",
          "options": [
            {
              "text": "<code>double t = 2;</code>|||<code>double t = 2;</code>"
            },
            {
              "text": "<code>double t = (double) 2;</code>|||<code>double t = (double) 2;</code>"
            },
            {
              "text": "<code>int i = (int) 2.7;</code>|||<code>int i = (int) 2.7;</code>"
            },
            {
              "text": "<code>double t = double(2);</code>|||<code>double t = double(2);</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">In <code>double t = 2;</code> the programmer writes NO cast at all — the compiler silently (implicitly) widens the <code>int</code> literal <code>2</code> to <code>double</code> because it is a safe, lossless conversion. The other three all use an explicit cast keyword or function-style syntax (<code>(double)</code>, <code>(int)</code>, <code>double(...)</code>), which is EXPLICIT casting written by the programmer.</div><div class=\"ml-vi\">Trong <code>double t = 2;</code> người viết mã KHÔNG ép kiểu gì cả — trình biên dịch tự động (ngầm định) mở rộng hằng <code>int</code> <code>2</code> thành <code>double</code> vì đây là chuyển đổi an toàn, không mất dữ liệu. Ba câu còn lại đều dùng từ khoá ép kiểu tường minh hoặc cú pháp giống hàm (<code>(double)</code>, <code>(int)</code>, <code>double(...)</code>), tức là ép kiểu TƯỜNG MINH do người viết mã chỉ định.</div>"
        }
      ]
    },
    {
      "kind": "FE",
      "code": "FE-D5",
      "source": "REAL",
      "sortOrder": 4,
      "title": "Đề 5 — SU25 Block 5 Exam|||Đề 5 — Block 5 Hè 2025",
      "description": "PRF192 real FE multiple-choice paper (Summer 2025, Block 5), transcribed from the exam images; answers reasoned and code-verified here. (50 questions)|||Đề trắc nghiệm FE thật môn PRF192 (kỳ Hè 2025, Block 5), chép từ ảnh đề; đáp án được suy luận và chạy thử mã để kiểm chứng. (50 câu)",
      "durationMinutes": 60,
      "totalPoints": 10,
      "passMark": 4,
      "shuffleQuestions": true,
      "shuffleOptions": false,
      "isPublished": true,
      "instructions": "<div class=\"ml-en\"><p>Choose the best answer for each question. Some questions show C source code — read it carefully, especially operator precedence, integer division and where a loop body actually ends. You can flag questions and come back. The timer auto-submits when it ends.</p></div><div class=\"ml-vi\"><p>Chọn đáp án đúng nhất cho mỗi câu. Một số câu có mã nguồn C — đọc kỹ, nhất là thứ tự ưu tiên toán tử, phép chia nguyên và chỗ thân vòng lặp thực sự kết thúc. Bạn có thể đánh dấu câu để quay lại. Hết giờ hệ thống tự nộp.</p></div>",
      "questions": [
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is a valid variable name?|||Tên biến nào sau đây HỢP LỆ?",
          "options": [
            {
              "text": "break|||break"
            },
            {
              "text": "_2|||_2"
            },
            {
              "text": "for|||for"
            },
            {
              "text": "2_|||2_"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">A C identifier must start with a letter or underscore, never a digit — so <code>2_</code> is illegal. <code>break</code> and <code>for</code> are reserved KEYWORDS, which cannot be used as variable names. <code>_2</code> starts with an underscore followed by a digit, which is a perfectly legal identifier.</div><div class=\"ml-vi\">Định danh (identifier) trong C phải bắt đầu bằng chữ cái hoặc dấu gạch dưới, KHÔNG BAO GIỜ bắt đầu bằng chữ số — nên <code>2_</code> không hợp lệ. <code>break</code> và <code>for</code> là các từ khoá DÀNH RIÊNG (reserved keyword), không thể dùng làm tên biến. <code>_2</code> bắt đầu bằng dấu gạch dưới rồi tới chữ số, đây là định danh hoàn toàn hợp lệ.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements is correct regarding the first character of an identifier?|||Phát biểu nào sau đây ĐÚNG về ký tự đầu tiên của một định danh (identifier)?",
          "options": [
            {
              "text": "The first character of an identifier can be a number|||Ký tự đầu của định danh có thể là chữ số"
            },
            {
              "text": "The first character of an identifier must be a special symbol|||Ký tự đầu của định danh phải là ký hiệu đặc biệt"
            },
            {
              "text": "The first character of an identifier must be a letter or an underscore|||Ký tự đầu của định danh phải là chữ cái hoặc dấu gạch dưới"
            },
            {
              "text": "The first character of an identifier can be a space|||Ký tự đầu của định danh có thể là khoảng trắng"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">C's identifier rule: the FIRST character must be a letter (a-z, A-Z) or an underscore <code>_</code> — never a digit, a special symbol like <code>@</code>/<code>#</code>, or whitespace (spaces are not even allowed anywhere inside an identifier).</div><div class=\"ml-vi\">Quy tắc định danh của C: ký tự ĐẦU TIÊN phải là chữ cái (a-z, A-Z) hoặc dấu gạch dưới <code>_</code> — không bao giờ là chữ số, ký hiệu đặc biệt như <code>@</code>/<code>#</code>, hay khoảng trắng (khoảng trắng thậm chí không được phép ở bất kỳ đâu bên trong định danh).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements is incorrect?|||Phát biểu nào sau đây là SAI?",
          "options": [
            {
              "text": "To make our programs longer, we use higher-level languages.|||Để làm chương trình DÀI hơn, ta dùng ngôn ngữ bậc cao."
            },
            {
              "text": "Program code in a high level language can not run, it must be translated to binary code (machine code) before running.|||Mã chương trình viết bằng ngôn ngữ bậc cao không thể chạy trực tiếp, nó phải được dịch sang mã nhị phân (mã máy) trước khi chạy."
            },
            {
              "text": "C is based on a view of structured programming.|||C dựa trên quan điểm lập trình có cấu trúc."
            },
            {
              "text": "Programs that perform relatively simple tasks and are written in assembly language contain a large number of statements.|||Chương trình thực hiện việc tương đối đơn giản nhưng viết bằng hợp ngữ (assembly) chứa một số lượng LỚN câu lệnh."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Higher-level languages exist to make programs SHORTER and easier to write (one line of C can replace many lines of assembly), not longer — so statement A reverses the real reason and is the incorrect one. B, C and D are all true: a simple task written in low-level assembly does indeed need many more statements than the same task in a high-level language.</div><div class=\"ml-vi\">Ngôn ngữ bậc cao ra đời để làm chương trình NGẮN gọn và dễ viết hơn (một dòng C có thể thay nhiều dòng hợp ngữ), không phải dài hơn — nên phát biểu A đã nói ngược lý do thật và là câu SAI. B, C, D đều đúng: một việc đơn giản viết bằng hợp ngữ mức thấp thực sự cần NHIỀU câu lệnh hơn hẳn so với cùng việc đó viết bằng ngôn ngữ bậc cao.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the numeric code of the NULL character?|||Mã số của ký tự NULL là gì?",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "-1|||-1"
            },
            {
              "text": "32|||32"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The NULL character (<code>&#x27;\\0&#x27;</code>) always has ASCII code 0 — it is the special sentinel value C uses to mark the end of a string. <code>32</code> is the space character's code, and <code>-1</code> is the value of <code>EOF</code>, not NULL.</div><div class=\"ml-vi\">Ký tự NULL (<code>&#x27;\\0&#x27;</code>) luôn có mã ASCII bằng 0 — đây là giá trị đặc biệt C dùng để đánh dấu kết thúc một chuỗi. <code>32</code> là mã của ký tự khoảng trắng, còn <code>-1</code> là giá trị của <code>EOF</code>, không phải NULL.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What function in C is used to read a single character from a file?|||Hàm nào trong C dùng để đọc MỘT ký tự đơn từ một tệp?",
          "options": [
            {
              "text": "fgetc()|||fgetc()"
            },
            {
              "text": "fgets()|||fgets()"
            },
            {
              "text": "fputc()|||fputc()"
            },
            {
              "text": "fread()|||fread()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fgetc(file)</code> reads exactly one character from the given file stream. <code>fgets()</code> reads a whole LINE, <code>fputc()</code> WRITES (not reads) a character, and <code>fread()</code> reads a block of raw binary data, not specifically one character.</div><div class=\"ml-vi\"><code>fgetc(file)</code> đọc đúng một ký tự từ luồng tệp cho trước. <code>fgets()</code> đọc cả một DÒNG, <code>fputc()</code> là GHI (không phải đọc) một ký tự, còn <code>fread()</code> đọc một khối dữ liệu nhị phân thô, không riêng một ký tự.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the scope of a global variable in C?|||Phạm vi (scope) của một biến toàn cục (global variable) trong C là gì?",
          "options": [
            {
              "text": "Throughout the entire program|||Trong toàn bộ chương trình"
            },
            {
              "text": "Only within the function where it's declared|||Chỉ trong hàm nơi nó được khai báo"
            },
            {
              "text": "Only within the block where it's declared|||Chỉ trong khối lệnh nơi nó được khai báo"
            },
            {
              "text": "Within the structure where it's defined|||Trong cấu trúc (structure) nơi nó được định nghĩa"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A global variable is declared OUTSIDE any function, at file scope, so every function in the file (and other files that <code>extern</code> it) can see and use it — its scope is the entire program. \"Only within a function/block\" describes a LOCAL variable instead.</div><div class=\"ml-vi\">Biến toàn cục được khai báo BÊN NGOÀI mọi hàm, ở phạm vi file, nên mọi hàm trong file (và file khác nếu khai báo <code>extern</code>) đều thấy và dùng được — phạm vi của nó là toàn chương trình. \"Chỉ trong một hàm/khối lệnh\" là mô tả của biến CỤC BỘ (local).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Choose the correct definition for \"Simple data types\" in C programming.|||Chọn định nghĩa ĐÚNG cho \"Kiểu dữ liệu đơn giản\" (Simple data types) trong lập trình C.",
          "options": [
            {
              "text": "Changing from one form of representation to another|||Việc chuyển đổi từ dạng biểu diễn này sang dạng khác"
            },
            {
              "text": "A category of data that represents individual, non-complex elements such as integers, floating-point numbers, and characters|||Một loại dữ liệu biểu diễn các phần tử đơn lẻ, không phức tạp như số nguyên, số thực dấu phẩy động, và ký tự"
            },
            {
              "text": "Performing operations and expressions on data|||Việc thực hiện các phép toán và biểu thức trên dữ liệu"
            },
            {
              "text": "Storing a collection of elements accessible by an index or a key|||Việc lưu trữ một tập hợp phần tử truy cập được qua chỉ số hoặc khoá"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">Simple (a.k.a. primitive/basic) data types — <code>int</code>, <code>float</code>, <code>double</code>, <code>char</code> — each hold ONE single, non-decomposable value. Option A describes type CASTING, C describes an EXPRESSION/operator, and D describes a data STRUCTURE like an array — none of those is the definition of a simple data type itself.</div><div class=\"ml-vi\">Kiểu dữ liệu đơn giản (còn gọi nguyên thuỷ/cơ bản) — <code>int</code>, <code>float</code>, <code>double</code>, <code>char</code> — mỗi kiểu chỉ chứa MỘT giá trị đơn lẻ, không thể phân rã thêm. Phương án A mô tả việc ÉP KIỂU, C mô tả BIỂU THỨC/toán tử, còn D mô tả một CẤU TRÚC dữ liệu như mảng — không cái nào là định nghĩa của kiểu dữ liệu đơn giản.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result of the expression !1?|||Kết quả của biểu thức !1 là gì?",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "10|||10"
            },
            {
              "text": "11|||11"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>!</code> is the LOGICAL NOT operator. Any non-zero value (like <code>1</code>) is treated as \"true\", and <code>!</code> flips true to <code>0</code> (false). Verified by compiling and running: prints 0.</div><div class=\"ml-vi\"><code>!</code> là toán tử PHỦ ĐỊNH LOGIC (NOT). Bất kỳ giá trị khác 0 nào (như <code>1</code>) được coi là \"đúng\" (true), và <code>!</code> đảo true thành <code>0</code> (false). Đã biên dịch và chạy thử kiểm chứng: in ra 0.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following operators has the lowest priority?|||Toán tử nào sau đây có độ ưu tiên THẤP NHẤT?",
          "options": [
            {
              "text": "+=|||+="
            },
            {
              "text": "+|||+"
            },
            {
              "text": "++|||++"
            },
            {
              "text": "-|||-"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Assignment operators like <code>+=</code> sit near the very BOTTOM of C's precedence table (only the comma operator is lower) — they are evaluated LAST, after every arithmetic operation on their right-hand side. <code>++</code> (increment) is near the TOP of the table, and binary <code>+</code>/<code>-</code> (addition/subtraction) sit in the middle, well above assignment.</div><div class=\"ml-vi\">Các toán tử gán như <code>+=</code> nằm gần ĐÁY BẢNG độ ưu tiên của C (chỉ có toán tử dấu phẩy thấp hơn) — chúng được tính SAU CÙNG, sau khi mọi phép toán số học ở vế phải đã xong. <code>++</code> (tăng) nằm gần ĐỈNH bảng, còn <code>+</code>/<code>-</code> (cộng/trừ hai ngôi) nằm ở giữa, cao hơn hẳn phép gán.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following symbols is used to denote the end statement?|||Ký hiệu nào sau đây dùng để đánh dấu KẾT THÚC một câu lệnh?",
          "options": [
            {
              "text": ";|||;"
            },
            {
              "text": "#|||#"
            },
            {
              "text": "!|||!"
            },
            {
              "text": "-|||-"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Every C statement ends with a semicolon <code>;</code> — this is how the compiler knows one statement has finished and the next begins. <code>#</code> starts a PREPROCESSOR directive, <code>!</code> is logical NOT, and <code>-</code> is subtraction/negation — none marks the end of a statement.</div><div class=\"ml-vi\">Mọi câu lệnh trong C kết thúc bằng dấu chấm phẩy <code>;</code> — đây là cách trình biên dịch biết một câu lệnh đã xong và câu tiếp theo bắt đầu. <code>#</code> mở đầu chỉ thị TIỀN XỬ LÝ, <code>!</code> là phủ định logic, còn <code>-</code> là trừ/lấy đối — không cái nào đánh dấu kết thúc câu lệnh.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the results will be displayed on the screen after executing the following code:<pre><code>char a[] = &quot;Ab&quot;;\nchar *s = a;\nint t=1;\nfor (; *s; ++s)\n    t *= *s;\nprintf(&quot;%d&quot;, t);</code></pre>|||Kết quả hiển thị trên màn hình sau khi chạy đoạn mã sau là gì:<pre><code>char a[] = &quot;Ab&quot;;\nchar *s = a;\nint t=1;\nfor (; *s; ++s)\n    t *= *s;\nprintf(&quot;%d&quot;, t);</code></pre>",
          "options": [
            {
              "text": "Garbage value|||Giá trị rác"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "Compiler error|||Lỗi biên dịch"
            },
            {
              "text": "6370|||6370"
            },
            {
              "text": "65|||65"
            },
            {
              "text": "98|||98"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">The loop walks the string \"Ab\" character by character until it hits the terminating <code>&#x27;\\0&#x27;</code> (which is 0/false, stopping the loop). It multiplies <code>t</code> by each character's ASCII code: <code>t = 1 * &#x27;A&#x27;(65) * &#x27;b&#x27;(98) = 65 * 98 = 6370</code>. Verified by compiling and running.</div><div class=\"ml-vi\">Vòng lặp duyệt chuỗi \"Ab\" từng ký tự cho tới khi gặp ký tự kết thúc <code>&#x27;\\0&#x27;</code> (bằng 0/false, dừng vòng lặp). Nó nhân <code>t</code> với mã ASCII của mỗi ký tự: <code>t = 1 * &#x27;A&#x27;(65) * &#x27;b&#x27;(98) = 65 * 98 = 6370</code>. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result of the \"printf(\\\"%d %d\\\",12<<2,8>>2);\" command?|||Kết quả của lệnh \"printf(\\\"%d %d\\\",12<<2,8>>2);\" là gì?",
          "options": [
            {
              "text": "6 4|||6 4"
            },
            {
              "text": "24 2|||24 2"
            },
            {
              "text": "48 4|||48 4"
            },
            {
              "text": "48 2|||48 2"
            },
            {
              "text": "0 0|||0 0"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><code>12 &lt;&lt; 2</code> (left shift by 2, i.e. multiply by 4) = <code>48</code>. <code>8 &gt;&gt; 2</code> (right shift by 2, i.e. integer-divide by 4) = <code>2</code>. Verified by compiling and running: prints <code>48 2</code>.</div><div class=\"ml-vi\"><code>12 &lt;&lt; 2</code> (dịch trái 2 bit, tức nhân 4) = <code>48</code>. <code>8 &gt;&gt; 2</code> (dịch phải 2 bit, tức chia nguyên cho 4) = <code>2</code>. Đã biên dịch và chạy thử kiểm chứng: in ra <code>48 2</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "In a for loop, what part of the loop is executed before the loop starts?|||Trong vòng lặp for, phần nào của vòng lặp được thực thi TRƯỚC KHI vòng lặp bắt đầu?",
          "options": [
            {
              "text": "The condition|||Điều kiện (condition)"
            },
            {
              "text": "The initialization block|||Khối khởi tạo (initialization block)"
            },
            {
              "text": "The iteration statement|||Câu lệnh lặp (iteration statement)"
            },
            {
              "text": "The body of the loop|||Thân vòng lặp (body)"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">A <code>for</code> header is <code>for (init; condition; iteration)</code>. The <code>init</code> block (e.g. <code>int i = 0</code>) runs EXACTLY ONCE, before anything else, to set up the loop variable. The condition is then checked before each iteration (including the first), and <code>iteration</code>/the body run AFTER, on every pass except this initial setup.</div><div class=\"ml-vi\">Đầu vòng lặp <code>for</code> là <code>for (khởi_tạo; điều_kiện; bước_lặp)</code>. Khối <code>khởi_tạo</code> (vd <code>int i = 0</code>) chạy ĐÚNG MỘT LẦN, trước mọi thứ khác, để thiết lập biến lặp. Điều kiện sau đó được kiểm tra trước MỖI lần lặp (kể cả lần đầu), còn <code>bước_lặp</code>/thân vòng chạy SAU, ở mỗi lượt trừ bước khởi tạo ban đầu này.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the primary purpose of logic constructs in programming?|||Mục đích chính của các cấu trúc điều khiển (logic constructs) trong lập trình là gì?",
          "options": [
            {
              "text": "To perform calculations and execute statements in a sequential order|||Thực hiện tính toán và thực thi các câu lệnh theo một trình tự"
            },
            {
              "text": "To store data in variables|||Lưu trữ dữ liệu vào biến"
            },
            {
              "text": "To allocate memory dynamically|||Cấp phát bộ nhớ động"
            },
            {
              "text": "To define the syntax of a programming language|||Định nghĩa cú pháp của một ngôn ngữ lập trình"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Logic constructs — sequence, selection (if/else) and iteration (loops) — control the ORDER in which a program's statements/calculations run. Storing data in variables is the job of variable declarations, allocating memory dynamically is <code>malloc()</code>'s job, and defining a language's syntax is the job of its grammar/specification, not of the constructs written inside a program.</div><div class=\"ml-vi\">Các cấu trúc điều khiển (logic construct) — tuần tự, rẽ nhánh (if/else) và lặp (loop) — điều khiển TRÌNH TỰ các câu lệnh/phép tính của chương trình chạy theo. Lưu dữ liệu vào biến là việc của khai báo biến, cấp phát bộ nhớ động là việc của <code>malloc()</code>, còn định nghĩa cú pháp ngôn ngữ là việc của ngữ pháp/đặc tả ngôn ngữ, không phải của các cấu trúc viết bên trong một chương trình.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int x = 0;\n    if (x == 0)\n        printf(&quot;Hi&quot;);\n    else\n        printf(&quot;How are you&quot;);\n        printf(&quot;Hello&quot;);\n}</code></pre>|||Đoạn mã C sau sẽ in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int x = 0;\n    if (x == 0)\n        printf(&quot;Hi&quot;);\n    else\n        printf(&quot;How are you&quot;);\n        printf(&quot;Hello&quot;);\n}</code></pre>",
          "options": [
            {
              "text": "Hi|||Hi"
            },
            {
              "text": "How are you|||How are you"
            },
            {
              "text": "Hello|||Hello"
            },
            {
              "text": "HiHello|||HiHello"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">Without braces, only the ONE statement right after <code>else</code> belongs to it — that is <code>printf(&quot;How are you&quot;)</code>. The next line <code>printf(&quot;Hello&quot;)</code> is a separate statement OUTSIDE the if/else, so it always runs regardless of the branch taken. Since <code>x == 0</code> is true, <code>Hi</code> prints, the else is skipped, then <code>Hello</code> prints unconditionally — giving <code>HiHello</code>. Verified by compiling and running.</div><div class=\"ml-vi\">Không có dấu ngoặc <code>{}</code>, chỉ MỘT câu lệnh ngay sau <code>else</code> thuộc về nó — đó là <code>printf(&quot;How are you&quot;)</code>. Dòng kế tiếp <code>printf(&quot;Hello&quot;)</code> là câu lệnh RIÊNG, nằm NGOÀI if/else, nên luôn chạy bất kể nhánh nào được chọn. Vì <code>x == 0</code> đúng nên in <code>Hi</code>, bỏ qua else, rồi <code>Hello</code> in ra vô điều kiện — kết quả <code>HiHello</code>. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How to declare a variable in C language?|||Khai báo một biến trong ngôn ngữ C như thế nào?",
          "options": [
            {
              "text": "All variables must be declared before we use them in C program.|||Mọi biến phải được khai báo trước khi sử dụng trong chương trình C."
            },
            {
              "text": "To declare a variable you specify its name and data type it can store.|||Để khai báo một biến, bạn chỉ ra tên biến và kiểu dữ liệu nó lưu trữ."
            },
            {
              "text": "All variable are always stored on the stack.|||Mọi biến luôn được lưu trên vùng nhớ stack."
            },
            {
              "text": "Reading a value from keyboard or other device with a OUT statement|||Đọc một giá trị từ bàn phím hoặc thiết bị khác bằng lệnh OUT"
            },
            {
              "text": "The scope of a variable is the range of program statements that can't access that variable.|||Phạm vi của biến là tập các câu lệnh KHÔNG truy cập được biến đó."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The question asks HOW to declare: a declaration is written as <code>&lt;type&gt; &lt;name&gt;;</code> — you state the data type and the name. Option A is a true rule about C but it does not describe how to declare; C is false (globals/statics live in static storage, not the stack); D describes input, not declaration, and there is no \"OUT statement\" in C; E inverts the definition of scope (scope is where a variable CAN be accessed).</div><div class=\"ml-vi\">Câu hỏi hỏi CÁCH khai báo: một khai báo viết dạng <code>&lt;kiểu&gt; &lt;tên&gt;;</code> — nêu kiểu dữ liệu và tên biến. Phương án A là quy tắc đúng của C nhưng không mô tả cách khai báo; C sai (biến toàn cục/static nằm ở vùng nhớ tĩnh, không phải stack); D mô tả việc nhập dữ liệu, và C không có \"lệnh OUT\"; E định nghĩa NGƯỢC về phạm vi (scope là nơi biến CÓ THỂ được truy cập).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What term is commonly used to specify both the type and name of a variable or constant in a C programming language?|||Thuật ngữ nào thường dùng để chỉ việc nêu ra cả KIỂU và TÊN của một biến hoặc hằng số trong ngôn ngữ lập trình C?",
          "options": [
            {
              "text": "Identification|||Định danh (Identification)"
            },
            {
              "text": "Name|||Tên (Name)"
            },
            {
              "text": "Declaration|||Khai báo (Declaration)"
            },
            {
              "text": "Definition|||Định nghĩa (Definition)"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">A DECLARATION is exactly this: <code>&lt;type&gt; &lt;name&gt;;</code>, telling the compiler both what kind of data the variable holds and what it's called. \"Name\" alone is just the identifier without a type; \"Identification\" is not a C term; \"Definition\" more precisely refers to where memory is actually reserved/initialized (relevant for functions and <code>extern</code> variables), a finer distinction than this question needs.</div><div class=\"ml-vi\">KHAI BÁO (declaration) chính là việc này: <code>&lt;kiểu&gt; &lt;tên&gt;;</code>, báo cho trình biên dịch biết cả biến chứa loại dữ liệu gì và tên gọi là gì. \"Tên\" (Name) chỉ là định danh, không có kiểu; \"Identification\" không phải thuật ngữ của C; \"Định nghĩa\" (Definition) chỉ chính xác hơn về nơi bộ nhớ thực sự được cấp/khởi tạo (liên quan tới hàm và biến <code>extern</code>), một phân biệt tinh hơn mức câu hỏi này cần.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of these is NOT a relational or logical operator?|||Toán tử nào KHÔNG phải toán tử quan hệ hay toán tử logic?",
          "options": [
            {
              "text": "=|||="
            },
            {
              "text": "&#124;&#124;|||&#124;&#124;"
            },
            {
              "text": "==|||=="
            },
            {
              "text": "!=|||!="
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A single <code>=</code> is the ASSIGNMENT operator — it stores a value. <code>||</code> is logical OR, while <code>==</code> and <code>!=</code> are the relational equality operators.</div><div class=\"ml-vi\">Một dấu <code>=</code> là toán tử GÁN — nó lưu giá trị. <code>||</code> là OR logic, còn <code>==</code> và <code>!=</code> là các toán tử quan hệ so sánh bằng/khác.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int total=0;\n    for(int s=1; s&lt;15; s++)\n        total=total+s;\n    printf(&quot;%d&quot;,total);\n}</code></pre>|||Đoạn mã C sau sẽ in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int total=0;\n    for(int s=1; s&lt;15; s++)\n        total=total+s;\n    printf(&quot;%d&quot;,total);\n}</code></pre>",
          "options": [
            {
              "text": "105|||105"
            },
            {
              "text": "150|||150"
            },
            {
              "text": "120|||120"
            },
            {
              "text": "210|||210"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The loop adds every integer from 1 up to 14 (<code>s &lt; 15</code> stops the loop once <code>s</code> reaches 15) into <code>total</code>: <code>1+2+...+14 = 14*15/2 = 105</code>. Verified by compiling and running.</div><div class=\"ml-vi\">Vòng lặp cộng dồn mọi số nguyên từ 1 đến 14 (<code>s &lt; 15</code> dừng vòng lặp khi <code>s</code> chạm 15) vào <code>total</code>: <code>1+2+...+14 = 14*15/2 = 105</code>. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Analyze the following C function and determine the output?<pre><code>int f(int a, int b, int c) {\n    int t = 2 * (a + b - c) / 5;\n    return t;\n}\n\nint main() {\n    int x = 5, y = 6, z = 7;\n    int t = 3 * f(x, y, z);\n    printf(&quot;%d&quot;, t);\n    return 0;\n}</code></pre>|||Phân tích hàm C sau và xác định kết quả in ra?<pre><code>int f(int a, int b, int c) {\n    int t = 2 * (a + b - c) / 5;\n    return t;\n}\n\nint main() {\n    int x = 5, y = 6, z = 7;\n    int t = 3 * f(x, y, z);\n    printf(&quot;%d&quot;, t);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "6|||6"
            },
            {
              "text": "3|||3"
            },
            {
              "text": "9|||9"
            },
            {
              "text": "0|||0"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">Inside <code>f(5, 6, 7)</code>: <code>a+b-c = 5+6-7 = 4</code>, so <code>2*4/5 = 8/5</code> which is INTEGER division, truncating to <code>1</code> (not 1.6). <code>f</code> returns 1. Back in <code>main</code>, <code>t = 3 * 1 = 3</code>. Verified by compiling and running.</div><div class=\"ml-vi\">Bên trong <code>f(5, 6, 7)</code>: <code>a+b-c = 5+6-7 = 4</code>, nên <code>2*4/5 = 8/5</code> là phép chia NGUYÊN, cắt xuống còn <code>1</code> (không phải 1.6). <code>f</code> trả về 1. Về <code>main</code>, <code>t = 3 * 1 = 3</code>. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will the following program print?<pre><code>#include &lt;stdio.h&gt;\n\nint main() {\n    int i = 1, j = 0;\n    do {\n        printf(&quot;%d %d &quot;, i, j);\n        i+=1;\n        j-=1;\n    } while (i &lt; j);\n\n    return 0;\n}</code></pre>|||Chương trình sau sẽ in ra gì?<pre><code>#include &lt;stdio.h&gt;\n\nint main() {\n    int i = 1, j = 0;\n    do {\n        printf(&quot;%d %d &quot;, i, j);\n        i+=1;\n        j-=1;\n    } while (i &lt; j);\n\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "4 -1|||4 -1"
            },
            {
              "text": "0 1|||0 1"
            },
            {
              "text": "1 0|||1 0"
            },
            {
              "text": "0 2|||0 2"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">A <code>do-while</code> loop ALWAYS runs its body at least once BEFORE checking the condition. First pass prints <code>i</code>=1, <code>j</code>=0, i.e. \"1 0 \", then updates <code>i</code>=2, <code>j</code>=-1. The condition <code>i &lt; j</code> (<code>2 &lt; -1</code>) is now false, so the loop stops after just one pass. Verified by compiling and running.</div><div class=\"ml-vi\">Vòng lặp <code>do-while</code> LUÔN chạy thân vòng ÍT NHẤT MỘT LẦN trước khi kiểm tra điều kiện. Lần đầu in <code>i</code>=1, <code>j</code>=0, tức \"1 0 \", rồi cập nhật <code>i</code>=2, <code>j</code>=-1. Điều kiện <code>i &lt; j</code> (<code>2 &lt; -1</code>) lúc này sai, nên vòng lặp dừng sau đúng một lần. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the loop in C language used for?|||Vòng lặp trong ngôn ngữ C dùng để làm gì?",
          "options": [
            {
              "text": "To execute a block of codes repeatedly as long as a specified condition is true.|||Thực thi một khối mã lặp đi lặp lại chừng nào một điều kiện cho trước còn đúng."
            },
            {
              "text": "To perform mathematical calculations.|||Thực hiện các phép tính toán học."
            },
            {
              "text": "To define variables within a program.|||Định nghĩa biến trong chương trình."
            },
            {
              "text": "To execute a statement based on a condition|||Thực thi một câu lệnh dựa trên một điều kiện"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">This is the defining trait of a loop (<code>for</code>/<code>while</code>/<code>do-while</code>): REPEAT a block while a condition holds. Performing math (B) is just one possible thing a loop's body might do, not the loop's purpose; defining variables (C) is unrelated; \"executing a statement based on a condition\" (D) describes <code>if</code>, which runs AT MOST once, not repeatedly.</div><div class=\"ml-vi\">Đây chính là đặc điểm định nghĩa của vòng lặp (<code>for</code>/<code>while</code>/<code>do-while</code>): LẶP LẠI một khối lệnh chừng nào điều kiện còn đúng. Tính toán (B) chỉ là MỘT việc thân vòng lặp có thể làm, không phải mục đích của vòng lặp; định nghĩa biến (C) không liên quan; \"thực thi câu lệnh dựa trên điều kiện\" (D) mô tả <code>if</code>, vốn chạy TỐI ĐA một lần, không lặp lại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is an incorrect iteration construct?|||Cấu trúc nào sau đây KHÔNG PHẢI một cấu trúc lặp (iteration construct)?",
          "options": [
            {
              "text": "(condition) ? True_Value : False_Value|||(condition) ? True_Value : False_Value"
            },
            {
              "text": "for ( InitBlock; Condition; Task2) Task1;|||for ( InitBlock; Condition; Task2) Task1;"
            },
            {
              "text": "do{ statements;} while (condition) ;|||do{ statements;} while (condition) ;"
            },
            {
              "text": "while (condition){ statements; }|||while (condition){ statements; }"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The <code>?:</code> TERNARY (conditional) operator picks ONE of two VALUES based on a condition — it does not repeat anything, so it is not an iteration construct at all; it belongs with <code>if/else</code>. <code>for</code>, <code>do-while</code> and <code>while</code> are C's three real looping constructs.</div><div class=\"ml-vi\">Toán tử BA NGÔI (ternary/conditional) <code>?:</code> chỉ chọn MỘT trong hai GIÁ TRỊ dựa trên điều kiện — nó không lặp lại gì cả, nên hoàn toàn không phải cấu trúc lặp; nó cùng nhóm với <code>if/else</code>. <code>for</code>, <code>do-while</code> và <code>while</code> mới là ba cấu trúc lặp thật sự của C.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will happen if the condition in a while loop is initially false?|||Điều gì xảy ra nếu điều kiện của vòng lặp while SAI ngay từ đầu?",
          "options": [
            {
              "text": "The loop is skipped entirely.|||Vòng lặp bị BỎ QUA hoàn toàn."
            },
            {
              "text": "The loop executes indefinitely.|||Vòng lặp chạy VÔ HẠN."
            },
            {
              "text": "The loop executes once and then terminates.|||Vòng lặp chạy MỘT LẦN rồi dừng."
            },
            {
              "text": "An error occurs.|||Xảy ra LỖI."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>while</code> checks its condition BEFORE every single pass, including the very first one — if it's false from the start, the body never runs at all, zero times. (This is the key difference from <code>do-while</code>, which always runs the body at least once because it checks the condition AFTER.)</div><div class=\"ml-vi\"><code>while</code> kiểm tra điều kiện TRƯỚC mỗi lượt, kể cả lượt ĐẦU TIÊN — nếu sai ngay từ đầu, thân vòng lặp không chạy lần nào cả, KHÔNG LẦN nào. (Đây là khác biệt then chốt so với <code>do-while</code>, vốn luôn chạy thân vòng ít nhất một lần vì nó kiểm tra điều kiện SAU.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the C program?<pre><code>int i = 1, j = 2;\nif(i-- == j)\n    printf(&quot;i = %d&quot;, --i);\nelse\n    printf(&quot;j = %d&quot;, ++j);</code></pre>|||Chương trình C sau sẽ in ra gì?<pre><code>int i = 1, j = 2;\nif(i-- == j)\n    printf(&quot;i = %d&quot;, --i);\nelse\n    printf(&quot;j = %d&quot;, ++j);</code></pre>",
          "options": [
            {
              "text": "i = 2|||i = 2"
            },
            {
              "text": "i = 0|||i = 0"
            },
            {
              "text": "j = 3|||j = 3"
            },
            {
              "text": "j = 1|||j = 1"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>i--</code> is POSTFIX: the COMPARISON uses i's value BEFORE decrementing, i.e. <code>1 == 2</code>, which is false (i becomes 0 afterward, but too late to matter here). So the <code>else</code> branch runs: <code>++j</code> is PREFIX, incrementing j to 3 FIRST, then printing \"j = 3\". Verified by compiling and running.</div><div class=\"ml-vi\"><code>i--</code> là HẬU TỐ (postfix): phép SO SÁNH dùng giá trị của i TRƯỚC KHI giảm, tức <code>1 == 2</code>, sai (i giảm còn 0 sau đó, nhưng đã muộn để ảnh hưởng ở đây). Vậy nhánh <code>else</code> chạy: <code>++j</code> là TIỀN TỐ, tăng j lên 3 TRƯỚC, rồi in \"j = 3\". Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements is used to move to the next loop without executing the remaining part of the loop?|||Câu lệnh nào sau đây dùng để chuyển sang lần lặp tiếp theo mà KHÔNG thực thi phần còn lại của vòng lặp?",
          "options": [
            {
              "text": "continue|||continue"
            },
            {
              "text": "goto|||goto"
            },
            {
              "text": "return|||return"
            },
            {
              "text": "break|||break"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>continue</code> skips the REST of the current iteration's body and jumps straight to the next iteration (re-checking the loop condition / running the update). <code>break</code> instead EXITS the loop entirely; <code>return</code> exits the whole function; <code>goto</code> is an unconditional unrelated jump.</div><div class=\"ml-vi\"><code>continue</code> bỏ qua PHẦN CÒN LẠI của thân vòng lặp ở lần lặp hiện tại và nhảy thẳng sang lần lặp kế tiếp (kiểm tra lại điều kiện / chạy bước cập nhật). <code>break</code> thì THOÁT HẲN khỏi vòng lặp; <code>return</code> thoát khỏi toàn bộ hàm; <code>goto</code> là lệnh nhảy vô điều kiện không liên quan.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements is used to stop the select or loop statement?|||Câu lệnh nào sau đây dùng để DỪNG một câu lệnh chọn (switch) hoặc lặp (loop)?",
          "options": [
            {
              "text": "break|||break"
            },
            {
              "text": "goto|||goto"
            },
            {
              "text": "continue|||continue"
            },
            {
              "text": "while|||while"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>break</code> immediately EXITS/stops the innermost enclosing <code>switch</code>, <code>for</code>, <code>while</code> or <code>do-while</code>. <code>continue</code> skips to the next iteration instead of stopping; <code>goto</code> is an unrelated unconditional jump; <code>while</code> itself starts a loop, it does not stop one.</div><div class=\"ml-vi\"><code>break</code> THOÁT/DỪNG NGAY LẬP TỨC câu lệnh <code>switch</code>, <code>for</code>, <code>while</code> hay <code>do-while</code> gần nhất đang bao nó. <code>continue</code> chuyển sang lần lặp tiếp theo thay vì dừng hẳn; <code>goto</code> là lệnh nhảy vô điều kiện không liên quan; bản thân <code>while</code> KHỞI ĐỘNG một vòng lặp, không phải để dừng nó.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Suppose there is a function in C as follows:<pre><code>double g (double x, double y){\n    return (x - 2)*(x - 2) + y*y;\n}</code></pre>What is the value of z after executing the statement z=g(2,0)?|||Giả sử có hàm C sau:<pre><code>double g (double x, double y){\n    return (x - 2)*(x - 2) + y*y;\n}</code></pre>Giá trị của z sau khi thực thi câu lệnh z=g(2,0) là gì?",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "4|||4"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "8|||8"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">With <code>x=2, y=0</code>: <code>(2-2)*(2-2) + 0*0 = 0*0 + 0 = 0</code>. Verified by compiling and running: z = 0.</div><div class=\"ml-vi\">Với <code>x=2, y=0</code>: <code>(2-2)*(2-2) + 0*0 = 0*0 + 0 = 0</code>. Đã biên dịch và chạy thử kiểm chứng: z = 0.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Consider the following program and answer the following questions.<pre><code>#include&lt;stdio.h&gt;\nvoid hours_and_minutes(int total, int&amp; phrs, int&amp; pmin)\n{\n   pmin = total % 60;\n   phrs = total / 60;\n}\n\nmain()\n{\n   int tmin, hr = 0, min = 0;\n   printf(&quot;Enter total minutes for videotape: &quot;);\n   scanf(&quot;%d&quot;, &amp;tmin);\n   hours_and_minutes(tmin, hr, min);\n   printf(&quot;That is %d hours and %d minutes\\n&quot;, hr, min);\n}</code></pre>What is the result displayed to the screen if the user inputs 85 ?|||Xét chương trình sau và trả lời câu hỏi.<pre><code>#include&lt;stdio.h&gt;\nvoid hours_and_minutes(int total, int&amp; phrs, int&amp; pmin)\n{\n   pmin = total % 60;\n   phrs = total / 60;\n}\n\nmain()\n{\n   int tmin, hr = 0, min = 0;\n   printf(&quot;Enter total minutes for videotape: &quot;);\n   scanf(&quot;%d&quot;, &amp;tmin);\n   hours_and_minutes(tmin, hr, min);\n   printf(&quot;That is %d hours and %d minutes\\n&quot;, hr, min);\n}</code></pre>Kết quả hiển thị trên màn hình nếu người dùng nhập 85 là gì?",
          "options": [
            {
              "text": "That is 8 hours and 5 minutes|||That is 8 hours and 5 minutes"
            },
            {
              "text": "That is 0 hours and 0 minutes|||That is 0 hours and 0 minutes"
            },
            {
              "text": "That is 1 hours and 25 minutes|||That is 1 hours and 25 minutes"
            },
            {
              "text": "That is 0 hours and 85 minutes|||That is 0 hours and 85 minutes"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">With <code>total = 85</code>: <code>pmin = 85 % 60 = 25</code> (remainder), <code>phrs = 85 / 60 = 1</code> (integer division). So the output is \"That is 1 hours and 25 minutes\" — 85 minutes = 1 full hour plus 25 leftover minutes. Verified by compiling (as pass-by-pointer, the C-legal equivalent of this pass-by-reference pseudocode) and running with input 85.</div><div class=\"ml-vi\">Với <code>total = 85</code>: <code>pmin = 85 % 60 = 25</code> (số dư), <code>phrs = 85 / 60 = 1</code> (chia nguyên). Vậy kết quả là \"That is 1 hours and 25 minutes\" — 85 phút = 1 giờ tròn cộng 25 phút dư. Đã biên dịch (dùng truyền qua con trỏ, dạng hợp lệ trong C tương đương giả mã truyền tham chiếu này) và chạy thử kiểm chứng với input 85.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is incorrect about function prototype?|||Điều gì SAI về nguyên mẫu (prototype) hàm sau đây?",
          "options": [
            {
              "text": "void printSum(int* a, int b);|||void printSum(int* a, int b);"
            },
            {
              "text": "int printSum(int* a, int b);|||int printSum(int* a, int b);"
            },
            {
              "text": "int printSum(int a, b);|||int printSum(int a, b);"
            },
            {
              "text": "int* printSum(int* a, int b);|||int* printSum(int* a, int b);"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">In C, EVERY parameter must have its OWN type written out — <code>int printSum(int a, b);</code> leaves <code>b</code> with NO type at all, which is illegal (modern compilers reject it: \"type specifier missing\"). It is not shorthand for <code>int a, int b</code> the way it might be in math notation. A, B and D each correctly give every parameter an explicit type.</div><div class=\"ml-vi\">Trong C, MỌI tham số đều phải có KIỂU RIÊNG được viết ra — <code>int printSum(int a, b);</code> để <code>b</code> KHÔNG có kiểu nào cả, đây là lỗi (trình biên dịch hiện đại từ chối: \"thiếu chỉ định kiểu\"). Nó không phải cách viết tắt cho <code>int a, int b</code> như trong ký hiệu toán học. A, B, D đều cho mỗi tham số một kiểu tường minh đúng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The pow() function in the math.h library is used to calculate the value of a number raised to a specified power. What is the return value type of the pow() function?|||Hàm pow() trong thư viện math.h dùng để tính giá trị một số được nâng lên luỹ thừa xác định. Kiểu trả về của hàm pow() là gì?",
          "options": [
            {
              "text": "double|||double"
            },
            {
              "text": "int|||int"
            },
            {
              "text": "long double|||long double"
            },
            {
              "text": "float|||float"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The standard C prototype is <code>double pow(double base, double exponent);</code> — both parameters and the return value are <code>double</code>, so fractional bases/exponents/results are handled correctly. If it returned <code>int</code> every fractional result would be destroyed by truncation.</div><div class=\"ml-vi\">Nguyên mẫu chuẩn của C là <code>double pow(double base, double exponent);</code> — cả hai tham số lẫn giá trị trả về đều là <code>double</code>, nên cơ số/số mũ/kết quả có phần thập phân đều được xử lý đúng. Nếu trả về <code>int</code> thì mọi kết quả có phần thập phân sẽ bị huỷ do làm tròn cắt bớt.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is incorrect about getchar() function?|||Điều nào SAI về hàm getchar()?",
          "options": [
            {
              "text": "The getchar() function is defined in the <stdio.h> header file.|||Hàm getchar() được định nghĩa trong tệp header <stdio.h>."
            },
            {
              "text": "getchar() gets a string from stdin.|||getchar() lấy một chuỗi (string) từ stdin."
            },
            {
              "text": "getchar() retrieves a single character from the standard input stream buffer without translating the input.|||getchar() lấy một ký tự đơn từ vùng đệm luồng nhập chuẩn mà không dịch/biến đổi input."
            },
            {
              "text": "getchar() gets a character (an unsigned char) from stdin.|||getchar() lấy một ký tự (dạng unsigned char) từ stdin."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>getchar()</code> reads exactly ONE character per call, never a whole string — that would be <code>gets()</code> or <code>fgets()</code>. A, C, D are all accurate descriptions of <code>getchar()</code> from <code>stdio.h</code>.</div><div class=\"ml-vi\"><code>getchar()</code> chỉ đọc ĐÚNG MỘT ký tự mỗi lần gọi, không bao giờ đọc cả chuỗi — việc đó là của <code>gets()</code> hay <code>fgets()</code>. A, C, D đều là mô tả đúng của <code>getchar()</code> từ <code>stdio.h</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The library stdio.h contains functions for printing out data, including ___________|||Thư viện stdio.h chứa các hàm dùng để IN dữ liệu ra, gồm ___________",
          "options": [
            {
              "text": "scanf, printf|||scanf, printf"
            },
            {
              "text": "putchar, printf|||putchar, printf"
            },
            {
              "text": "scanf, putchar|||scanf, putchar"
            },
            {
              "text": "printf, getchar|||printf, getchar"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The question asks specifically for OUTPUT (printing) functions: <code>putchar()</code> prints one character and <code>printf()</code> prints formatted data — both are pure output. <code>scanf()</code> and <code>getchar()</code> are INPUT functions (they read, not print), so any option pairing one of them in is wrong for this blank.</div><div class=\"ml-vi\">Câu hỏi hỏi cụ thể về các hàm XUẤT (in ra): <code>putchar()</code> in một ký tự và <code>printf()</code> in dữ liệu có định dạng — cả hai đều thuần XUẤT. <code>scanf()</code> và <code>getchar()</code> là các hàm NHẬP (đọc vào, không phải in ra), nên phương án nào ghép một trong hai hàm đó vào đều sai với chỗ trống này.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is an array in C programming?|||Mảng (array) trong lập trình C là gì?",
          "options": [
            {
              "text": "A collection of elements of the same data type stored in contiguous memory locations.|||Một tập hợp các phần tử CÙNG kiểu dữ liệu, được lưu ở các vị trí bộ nhớ LIÊN TIẾP nhau."
            },
            {
              "text": "A single variable that holds multiple values of different data types.|||Một biến đơn lưu nhiều giá trị thuộc các kiểu dữ liệu KHÁC nhau."
            },
            {
              "text": "A pointer to a single element in memory|||Một con trỏ trỏ tới một phần tử đơn lẻ trong bộ nhớ"
            },
            {
              "text": "A function that performs mathematical calculations.|||Một hàm thực hiện các phép tính toán học."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A C array is homogeneous (every element shares ONE data type, e.g. all <code>int</code>) and CONTIGUOUS in memory, which is exactly what lets <code>arr[i]</code> be computed as <code>base_address + i * sizeof(type)</code>. \"Different data types\" describes a <code>struct</code> instead; a pointer to one element is not the whole array; a function is unrelated.</div><div class=\"ml-vi\">Mảng trong C là ĐỒNG NHẤT (mọi phần tử cùng MỘT kiểu dữ liệu, vd tất cả <code>int</code>) và LIÊN TIẾP trong bộ nhớ, chính điều này cho phép <code>arr[i]</code> được tính bằng <code>địa_chỉ_gốc + i * sizeof(kiểu)</code>. \"Các kiểu dữ liệu khác nhau\" là mô tả của <code>struct</code>; con trỏ tới một phần tử không phải cả mảng; hàm thì không liên quan.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the result of performing a binary search on an unsorted array?|||Kết quả khi thực hiện tìm kiếm nhị phân (binary search) trên một mảng CHƯA sắp xếp là gì?",
          "options": [
            {
              "text": "The search may return an incorrect index or fail to locate the target element.|||Tìm kiếm có thể trả về chỉ số SAI hoặc KHÔNG tìm ra được phần tử mục tiêu."
            },
            {
              "text": "The search will always find the target element if it is present somewhere in the array.|||Tìm kiếm luôn tìm ra phần tử mục tiêu nếu nó tồn tại đâu đó trong mảng."
            },
            {
              "text": "The search will perform as expected, but only for elements in the lower half of the array.|||Tìm kiếm vẫn hoạt động đúng như mong đợi, nhưng chỉ với các phần tử ở nửa dưới của mảng."
            },
            {
              "text": "The search will automatically sort the array before locating the target element.|||Tìm kiếm sẽ tự động sắp xếp mảng trước khi tìm phần tử mục tiêu."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Binary search relies ENTIRELY on the array being sorted — it decides which half to discard by comparing the target to the MIDDLE element and assuming everything before is smaller / after is larger. On unsorted data that assumption breaks, so the algorithm can skip over the correct half and miss the target or land on the wrong index. It does NOT sort anything itself and gives no such guarantee.</div><div class=\"ml-vi\">Tìm kiếm nhị phân dựa HOÀN TOÀN vào việc mảng đã được sắp xếp — nó quyết định bỏ nửa nào bằng cách so sánh mục tiêu với phần tử Ở GIỮA và giả định mọi thứ trước đó nhỏ hơn / sau đó lớn hơn. Trên dữ liệu chưa sắp xếp, giả định đó sai, nên thuật toán có thể bỏ qua đúng nửa chứa mục tiêu và không tìm ra hoặc trả về chỉ số sai. Bản thân nó KHÔNG tự sắp xếp gì cả và không đảm bảo gì như vậy.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "In C programming, comments are used to add explanatory text that is ignored by the compiler. Which is a correct type of comment?|||Trong lập trình C, chú thích (comment) dùng để thêm văn bản giải thích mà trình biên dịch bỏ qua. Loại chú thích nào ĐÚNG?",
          "options": [
            {
              "text": "*/ Comments */|||*/ Comments */"
            },
            {
              "text": "** Comment **|||** Comment **"
            },
            {
              "text": "/* Comment */|||/* Comment */"
            },
            {
              "text": "{ Comment }|||{ Comment }"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>/* ... */</code> is C's block comment syntax — everything between <code>/*</code> and <code>*/</code> is ignored by the compiler (C also supports single-line <code>// ...</code> comments). <code>*/ ... */</code> has the delimiters reversed/duplicated, <code>** ... **</code> uses the wrong symbol, and <code>{ }</code> is reserved for code blocks, not comments.</div><div class=\"ml-vi\"><code>/* ... */</code> là cú pháp chú thích KHỐI của C — mọi thứ giữa <code>/*</code> và <code>*/</code> bị trình biên dịch bỏ qua (C cũng hỗ trợ chú thích một dòng <code>// ...</code>). <code>*/ ... */</code> đảo/lặp ký hiệu phân cách sai, <code>** ... **</code> dùng sai ký hiệu, còn <code>{ }</code> dành riêng cho khối lệnh, không phải chú thích.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is a pointer in C programming?|||Con trỏ (pointer) trong lập trình C là gì?",
          "options": [
            {
              "text": "A variable stores anything|||Một biến lưu bất kỳ thứ gì"
            },
            {
              "text": "A variable stores address of another variable or a variable stores address of the dynamically allocated memory|||Một biến lưu địa chỉ của biến khác hoặc lưu địa chỉ của vùng nhớ cấp phát động"
            },
            {
              "text": "An address in the memory|||Một địa chỉ trong bộ nhớ"
            },
            {
              "text": "A variable stores any number|||Một biến lưu bất kỳ con số nào"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">A pointer is specifically a VARIABLE whose stored value is an ADDRESS (of another variable or of heap memory from <code>malloc</code>). \"An address in memory\" (C) describes only the VALUE it holds, not the pointer variable itself; A and D are too vague — they describe any ordinary variable, not what makes a pointer special.</div><div class=\"ml-vi\">Con trỏ cụ thể là một BIẾN mà giá trị nó lưu là một ĐỊA CHỈ (của biến khác hoặc của bộ nhớ heap từ <code>malloc</code>). \"Một địa chỉ trong bộ nhớ\" (C) chỉ mô tả GIÁ TRỊ nó chứa, không phải bản thân biến con trỏ; A và D quá chung chung — mô tả một biến thông thường bất kỳ, không nêu được điều làm con trỏ đặc biệt.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is a valid code to use to declare and initialize a two-dimensional array?|||Cách viết nào sau đây là hợp lệ để khai báo và khởi tạo một mảng HAI CHIỀU?",
          "options": [
            {
              "text": "int a[2,3] = [[1,2,3],[4,5,6]];|||int a[2,3] = [[1,2,3],[4,5,6]];"
            },
            {
              "text": "int a[][] = {{1,2,3},{4,5,6}};|||int a[][] = {{1,2,3},{4,5,6}};"
            },
            {
              "text": "int a[2][3] = [[1,2,3],[4,5,6]];|||int a[2][3] = [[1,2,3],[4,5,6]];"
            },
            {
              "text": "int a[][3] = {{1,2,3},{4,5,6}};|||int a[][3] = {{1,2,3},{4,5,6}};"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">C array initializers use CURLY BRACES <code>{ }</code>, never square brackets <code>[ ]</code> for the VALUES — that rules out A and C (<code>[[1,2,3],...]</code>). For a 2D array, C requires the SECOND dimension's size (rows can be inferred from the initializer, but columns cannot) — <code>int a[][]</code> (B) is an incomplete type and fails to compile; <code>int a[][3]</code> (D) gives the column count and compiles correctly. Verified by compiling both B and D.</div><div class=\"ml-vi\">Bộ khởi tạo mảng trong C dùng DẤU NGOẶC NHỌN <code>{ }</code>, không bao giờ dùng ngoặc vuông <code>[ ]</code> cho các GIÁ TRỊ — loại ngay A và C (<code>[[1,2,3],...]</code>). Với mảng 2 chiều, C bắt buộc phải ghi kích thước CHIỀU THỨ HAI (số hàng có thể suy ra từ bộ khởi tạo, nhưng số cột thì không) — <code>int a[][]</code> (B) là kiểu KHÔNG ĐẦY ĐỦ và biên dịch lỗi; <code>int a[][3]</code> (D) cho biết số cột và biên dịch đúng. Đã biên dịch kiểm chứng cả B và D.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the results will be displayed on the screen after executing the following code:<pre><code>int a[] = {1,2,3,4};\nint i, s = 0;\nfor (i=0; i&lt;4; ++i)\n    s += a[i];\nprintf(&quot;%f&quot;, (float)(s/4));</code></pre>|||Kết quả hiển thị trên màn hình sau khi chạy đoạn mã sau là gì:<pre><code>int a[] = {1,2,3,4};\nint i, s = 0;\nfor (i=0; i&lt;4; ++i)\n    s += a[i];\nprintf(&quot;%f&quot;, (float)(s/4));</code></pre>",
          "options": [
            {
              "text": "2.5|||2.5"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "2.500000|||2.500000"
            },
            {
              "text": "2.000000|||2.000000"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">The loop sums all elements: <code>s = 1+2+3+4 = 10</code>, both <code>int</code>. <code>s/4</code> is computed FIRST as INTEGER division (<code>10/4 = 2</code>, the fraction is truncated) — the <code>(float)</code> cast only converts the already-truncated result 2 into 2.0, it does NOT undo the truncation. <code>%f</code> prints 6 decimals by default: <code>2.000000</code>. Verified by compiling and running.</div><div class=\"ml-vi\">Vòng lặp cộng dồn mọi phần tử: <code>s = 1+2+3+4 = 10</code>, đều là <code>int</code>. <code>s/4</code> được tính TRƯỚC dưới dạng chia NGUYÊN (<code>10/4 = 2</code>, phần lẻ bị cắt) — ép kiểu <code>(float)</code> chỉ chuyển kết quả ĐÃ BỊ CẮT là 2 thành 2.0, KHÔNG cứu lại được phần lẻ đã mất. <code>%f</code> mặc định in 6 chữ số thập phân: <code>2.000000</code>. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Binary search can be applied to which type of the below data structure in C?|||Tìm kiếm nhị phân (binary search) có thể áp dụng cho loại cấu trúc dữ liệu nào dưới đây trong C?",
          "options": [
            {
              "text": "One-dimensional array|||Mảng một chiều"
            },
            {
              "text": "Two-dimensional array|||Mảng hai chiều"
            },
            {
              "text": "Every kind of array|||Mọi loại mảng"
            },
            {
              "text": "All of the others|||Tất cả các đáp án còn lại"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Binary search is classically defined over a SORTED, linearly-ordered sequence — a one-dimensional array. A 2D array has no single natural ordering to binary-search over directly (you would need to flatten or search row/column separately), so \"every kind of array\" overstates what the plain algorithm handles.</div><div class=\"ml-vi\">Tìm kiếm nhị phân theo định nghĩa kinh điển hoạt động trên một dãy ĐÃ SẮP XẾP, có thứ tự tuyến tính — tức mảng MỘT CHIỀU. Mảng hai chiều không có một thứ tự tự nhiên duy nhất để tìm nhị phân trực tiếp (cần làm phẳng hoặc tìm riêng theo hàng/cột), nên \"mọi loại mảng\" là phóng đại so với những gì thuật toán thuần túy xử lý được.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>void main(){\n    int x = 4;\n    int *p = &amp;x;\n    int *k = p++;\n    int r = p - k;\n    printf(&quot;%d&quot;, r);\n}</code></pre>|||Kết quả của đoạn mã sau là gì?<pre><code>void main(){\n    int x = 4;\n    int *p = &amp;x;\n    int *k = p++;\n    int r = p - k;\n    printf(&quot;%d&quot;, r);\n}</code></pre>",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "4|||4"
            },
            {
              "text": "5|||5"
            },
            {
              "text": "0|||0"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>p++</code> is POSTFIX: <code>k</code> gets p's value BEFORE the increment (so k still points at x), THEN p is advanced by one <code>int</code>'s width. Subtracting two pointers of the same type gives the number of ELEMENTS between them, not bytes — since p moved exactly one int ahead of k, <code>p - k = 1</code>. Verified by compiling and running.</div><div class=\"ml-vi\"><code>p++</code> là HẬU TỐ: <code>k</code> nhận giá trị của p TRƯỚC KHI tăng (nên k vẫn trỏ tới x), RỒI p mới nhích thêm đúng một độ rộng <code>int</code>. Trừ hai con trỏ cùng kiểu cho ra số PHẦN TỬ giữa chúng, không phải số byte — vì p đã đi trước k đúng một int, <code>p - k = 1</code>. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following program?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int *pa = a;\n    int a = 10;\n    (*pa)++;\n    a=a+10;\n    printf(&quot;%d&quot;, ++a);\n    getchar();\n    return 0;\n}</code></pre>|||Chương trình sau sẽ in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    int *pa = a;\n    int a = 10;\n    (*pa)++;\n    a=a+10;\n    printf(&quot;%d&quot;, ++a);\n    getchar();\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "Compiler error|||Lỗi biên dịch"
            },
            {
              "text": "22|||22"
            },
            {
              "text": "21|||21"
            },
            {
              "text": "20|||20"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The line <code>int *pa = a;</code> tries to use <code>a</code> BEFORE it is declared (the declaration <code>int a = 10;</code> comes on the NEXT line) — C resolves identifiers top-to-bottom, so <code>a</code> does not exist yet at that point, giving \"use of undeclared identifier\". The program never reaches the arithmetic at all. Verified by compiling: fails with exactly this error.</div><div class=\"ml-vi\">Dòng <code>int *pa = a;</code> cố dùng <code>a</code> TRƯỚC KHI nó được khai báo (khai báo <code>int a = 10;</code> nằm ở dòng SAU) — C phân giải định danh từ trên xuống dưới, nên <code>a</code> chưa tồn tại ở thời điểm đó, báo lỗi \"dùng định danh chưa khai báo\". Chương trình không bao giờ chạy tới phần tính toán. Đã biên dịch kiểm chứng: lỗi đúng như vậy.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Assume we have the following code:<pre><code>int i=4;\nint *p = &amp;i;</code></pre>Suppose that an int occupies a memory block of 4 bytes, and the address of i is 1008. What is the result of the following expression: p + 4?|||Giả sử ta có đoạn mã sau:<pre><code>int i=4;\nint *p = &amp;i;</code></pre>Giả sử một int chiếm 4 byte bộ nhớ, và địa chỉ của i là 1008. Kết quả của biểu thức p + 4 là gì?",
          "options": [
            {
              "text": "1024|||1024"
            },
            {
              "text": "1020|||1020"
            },
            {
              "text": "1016|||1016"
            },
            {
              "text": "1012|||1012"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Pointer arithmetic is scaled by the POINTED-TO type's size — <code>p + 4</code> on an <code>int*</code> means \"4 <code>int</code>s ahead\", i.e. <code>4 * 4 bytes = 16 bytes</code> added to the address: <code>1008 + 16 = 1024</code>. This is why C lets you write <code>p + n</code> instead of manually computing <code>address + n * sizeof(type)</code>.</div><div class=\"ml-vi\">Số học con trỏ được NHÂN THEO kích thước kiểu nó trỏ tới — <code>p + 4</code> trên một <code>int*</code> nghĩa là \"4 <code>int</code> về phía trước\", tức cộng <code>4 * 4 byte = 16 byte</code> vào địa chỉ: <code>1008 + 16 = 1024</code>. Đây là lý do C cho phép viết <code>p + n</code> thay vì tự tính <code>địa_chỉ + n * sizeof(kiểu)</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following functions is used to read formatted input from the standard input in C?|||Hàm nào sau đây dùng để đọc dữ liệu CÓ ĐỊNH DẠNG từ luồng nhập chuẩn trong C?",
          "options": [
            {
              "text": "gets()|||gets()"
            },
            {
              "text": "printf()|||printf()"
            },
            {
              "text": "scanf()|||scanf()"
            },
            {
              "text": "fgets()|||fgets()"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>scanf()</code> reads input according to a FORMAT STRING (<code>%d</code>, <code>%f</code>, <code>%s</code>, …), converting text into the requested types. <code>printf()</code> is the OUTPUT counterpart (writes, not reads); <code>gets()</code> and <code>fgets()</code> read a raw line of text with no format/type conversion at all.</div><div class=\"ml-vi\"><code>scanf()</code> đọc input theo một CHUỖI ĐỊNH DẠNG (<code>%d</code>, <code>%f</code>, <code>%s</code>, …), chuyển văn bản thành các kiểu yêu cầu. <code>printf()</code> là hàm XUẤT tương ứng (ghi, không phải đọc); <code>gets()</code> và <code>fgets()</code> đọc một dòng văn bản thô, không hề chuyển đổi định dạng/kiểu nào.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    char char_array[] = {&#x27;a&#x27;, &#x27;b&#x27;, &#x27;c&#x27;, &#x27;d&#x27;, &#x27;e&#x27;};\n    int array_size = sizeof(char_array) / sizeof(char);\n    for (int i = 0; i &lt; array_size; i++) {\n        char_array[i] = char_array[i] + 1;\n    }\n    for (int i = 0; i &lt; array_size; i++) {\n        printf(&quot;%c &quot;, char_array[i]);\n    }\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint main() {\n    char char_array[] = {&#x27;a&#x27;, &#x27;b&#x27;, &#x27;c&#x27;, &#x27;d&#x27;, &#x27;e&#x27;};\n    int array_size = sizeof(char_array) / sizeof(char);\n    for (int i = 0; i &lt; array_size; i++) {\n        char_array[i] = char_array[i] + 1;\n    }\n    for (int i = 0; i &lt; array_size; i++) {\n        printf(&quot;%c &quot;, char_array[i]);\n    }\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "b c d e f|||b c d e f"
            },
            {
              "text": "a b c d e|||a b c d e"
            },
            {
              "text": "98 99 100 101 102|||98 99 100 101 102"
            },
            {
              "text": "c d e f g|||c d e f g"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The first loop adds 1 to EVERY character's ASCII code exactly once: <code>a→b, b→c, c→d, d→e, e→f</code>. The second loop then prints those already-shifted characters with <code>%c</code> (as characters, not numbers) — so the output is \"b c d e f\", each letter shifted forward by ONE, not two. Verified by compiling and running.</div><div class=\"ml-vi\">Vòng lặp đầu cộng 1 vào mã ASCII của MỌI ký tự đúng một lần: <code>a→b, b→c, c→d, d→e, e→f</code>. Vòng lặp thứ hai in các ký tự ĐÃ dịch đó bằng <code>%c</code> (dạng ký tự, không phải số) — nên kết quả là \"b c d e f\", mỗi chữ dịch tiến đúng MỘT bước, không phải hai. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the maximum index of the last character in a character array initialized with a size is 10?|||Chỉ số lớn nhất của ký tự cuối cùng trong một mảng ký tự khai báo với kích thước 10 là bao nhiêu?",
          "options": [
            {
              "text": "9|||9"
            },
            {
              "text": "10|||10"
            },
            {
              "text": "8|||8"
            },
            {
              "text": "It depends on the contents of the array|||Phụ thuộc vào nội dung của mảng"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">An array declared with size 10, e.g. <code>char arr[10];</code>, has valid indexes from 0 to 9 (C arrays are always zero-indexed) — so the LAST usable index is 9, regardless of what values are stored inside it.</div><div class=\"ml-vi\">Một mảng khai báo với kích thước 10, ví dụ <code>char arr[10];</code>, có chỉ số hợp lệ từ 0 đến 9 (mảng C luôn đánh chỉ số bắt đầu từ 0) — nên chỉ số CUỐI dùng được là 9, bất kể nội dung bên trong là gì.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following code?<pre><code>printf(&quot;%c&quot;, tolower(&#x27;c&#x27;));</code></pre>|||Đoạn mã sau sẽ in ra gì?<pre><code>printf(&quot;%c&quot;, tolower(&#x27;c&#x27;));</code></pre>",
          "options": [
            {
              "text": "'c'|||'c'"
            },
            {
              "text": "'C'|||'C'"
            },
            {
              "text": "'c' or 'C' (depending on IDE)|||'c' hoặc 'C' (tuỳ IDE)"
            },
            {
              "text": "Compilation error|||Lỗi biên dịch"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>tolower()</code> (from <code>ctype.h</code>) converts an UPPERCASE letter to lowercase and leaves any character that is ALREADY lowercase (or not a letter) completely unchanged. Since <code>&#x27;c&#x27;</code> is already lowercase, <code>tolower(&#x27;c&#x27;)</code> simply returns <code>&#x27;c&#x27;</code>. Verified by compiling and running.</div><div class=\"ml-vi\"><code>tolower()</code> (trong <code>ctype.h</code>) chuyển chữ HOA thành chữ thường và giữ NGUYÊN mọi ký tự đã là chữ thường (hoặc không phải chữ cái). Vì <code>&#x27;c&#x27;</code> đã là chữ thường sẵn, <code>tolower(&#x27;c&#x27;)</code> chỉ đơn giản trả về <code>&#x27;c&#x27;</code>. Đã biên dịch và chạy thử kiểm chứng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the maximum size required to store the string \"Hello\" in C?|||Kích thước tối đa cần để lưu chuỗi \"Hello\" trong C là bao nhiêu?",
          "options": [
            {
              "text": "5 bytes|||5 bytes"
            },
            {
              "text": "6 bytes|||6 bytes"
            },
            {
              "text": "4 bytes|||4 bytes"
            },
            {
              "text": "10 bytes|||10 bytes"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">\"Hello\" has 5 visible characters, but every C string needs one EXTRA byte for the terminating null character <code>&#x27;\\0&#x27;</code> that marks where it ends — so the buffer must be at least <code>5 + 1 = 6</code> bytes. Verified: <code>sizeof(&quot;Hello&quot;)</code> (which includes the implicit null terminator) evaluates to 6.</div><div class=\"ml-vi\">\"Hello\" có 5 ký tự hiển thị, nhưng mọi chuỗi C đều cần THÊM một byte cho ký tự null kết thúc <code>&#x27;\\0&#x27;</code> đánh dấu điểm kết thúc — nên bộ đệm cần tối thiểu <code>5 + 1 = 6</code> byte. Đã kiểm chứng: <code>sizeof(&quot;Hello&quot;)</code> (đã tính cả ký tự null ngầm định) cho ra 6.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which function is used to write a string to a file in C?|||Hàm nào dùng để GHI một chuỗi vào tệp trong C?",
          "options": [
            {
              "text": "fputs()|||fputs()"
            },
            {
              "text": "fscanf()|||fscanf()"
            },
            {
              "text": "fgets()|||fgets()"
            },
            {
              "text": "fopen()|||fopen()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fputs(str, file)</code> writes the string <code>str</code> to the given file stream. <code>fscanf()</code> reads formatted data FROM a file, <code>fgets()</code> reads a line FROM a file (both are input, the reverse direction), and <code>fopen()</code> only OPENS a file — it does not write any content itself.</div><div class=\"ml-vi\"><code>fputs(str, file)</code> ghi chuỗi <code>str</code> vào luồng tệp cho trước. <code>fscanf()</code> đọc dữ liệu có định dạng TỪ tệp, <code>fgets()</code> đọc một dòng TỪ tệp (cả hai đều là nhập, chiều ngược lại), còn <code>fopen()</code> chỉ MỞ tệp — bản thân nó không ghi nội dung nào cả.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The fopen function is used to open a file. Is the following true or false?<pre><code>&quot;r&quot; - tells fopen you will be reading data from the file. If no such file exists, fopen will fail.</code></pre>|||Hàm fopen dùng để mở một tệp. Phát biểu sau ĐÚNG hay SAI?<pre><code>&quot;r&quot; - báo cho fopen biết bạn sẽ đọc dữ liệu từ tệp. Nếu tệp đó không tồn tại, fopen sẽ thất bại.</code></pre>",
          "options": [
            {
              "text": "True|||Đúng"
            },
            {
              "text": "False|||Sai"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">This is an accurate description of mode <code>&quot;r&quot;</code>: it opens an EXISTING file for reading only, and <code>fopen</code> returns <code>NULL</code> (fails) if the file cannot be found — unlike mode <code>&quot;w&quot;</code>, which CREATES the file if it doesn't exist.</div><div class=\"ml-vi\">Đây là mô tả đúng của chế độ <code>&quot;r&quot;</code>: nó mở một tệp ĐÃ TỒN TẠI chỉ để đọc, và <code>fopen</code> trả về <code>NULL</code> (thất bại) nếu không tìm thấy tệp — khác với chế độ <code>&quot;w&quot;</code>, vốn TẠO MỚI tệp nếu chưa có.</div>"
        }
      ]
    },
    {
      "kind": "FE",
      "code": "FE-D6",
      "source": "REAL",
      "sortOrder": 5,
      "title": "Đề 6 — SU25 Final Exam|||Đề 6 — Thi cuối kỳ Hè 2025",
      "description": "PRF192 real FE multiple-choice paper (Summer 2025 final), transcribed from the exam images; answers reasoned and code-verified here. (50 questions)|||Đề trắc nghiệm FE thật môn PRF192 (thi cuối kỳ Hè 2025), chép từ ảnh đề; đáp án được suy luận và chạy thử mã để kiểm chứng. (50 câu)",
      "durationMinutes": 60,
      "totalPoints": 10,
      "passMark": 4,
      "shuffleQuestions": true,
      "shuffleOptions": false,
      "isPublished": true,
      "instructions": "<div class=\"ml-en\"><p>Choose the best answer for each question. Some questions show C source code — read it carefully, especially operator precedence, integer division and where a loop body actually ends. You can flag questions and come back. The timer auto-submits when it ends.</p></div><div class=\"ml-vi\"><p>Chọn đáp án đúng nhất cho mỗi câu. Một số câu có mã nguồn C — đọc kỹ, nhất là thứ tự ưu tiên toán tử, phép chia nguyên và chỗ thân vòng lặp thực sự kết thúc. Bạn có thể đánh dấu câu để quay lại. Hết giờ hệ thống tự nộp.</p></div>",
      "questions": [
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the incorrect definition?|||Định nghĩa nào SAI?",
          "options": [
            {
              "text": "Algorithm: a way to find out a solution|||Thuật toán (Algorithm): cách để tìm ra lời giải"
            },
            {
              "text": "Data: Values are used to describe information. So, information can be called as the mean of data|||Dữ liệu (Data): các giá trị dùng để mô tả thông tin. Vì vậy thông tin có thể coi là ý nghĩa của dữ liệu"
            },
            {
              "text": "Solution: A situation in which something is hidden|||Lời giải (Solution): một tình huống trong đó có điều gì đó bị giấu kín"
            },
            {
              "text": "Information: Knowledge about something|||Thông tin (Information): sự hiểu biết về điều gì đó"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">A \"solution\" is the answer/way to solve a problem, not \"a situation where something is hidden\" — that description is closer to a puzzle or a problem itself, not its solution. The other three definitions are the standard ones used in the course.</div><div class=\"ml-vi\">\"Lời giải\" (solution) là câu trả lời/cách giải quyết vấn đề, KHÔNG phải \"một tình huống có điều gì đó bị giấu kín\" — mô tả đó gần với một câu đố hay chính vấn đề, không phải lời giải của nó. Ba định nghĩa còn lại là định nghĩa chuẩn dùng trong môn học.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which is not a type of bus in a computer?|||Loại bus nào KHÔNG tồn tại trong máy tính?",
          "options": [
            {
              "text": "Address bus|||Bus địa chỉ (Address bus)"
            },
            {
              "text": "Signal bus|||Bus tín hiệu (Signal bus)"
            },
            {
              "text": "Control bus|||Bus điều khiển (Control bus)"
            },
            {
              "text": "Data bus|||Bus dữ liệu (Data bus)"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">A computer has exactly three kinds of bus: address (carries memory addresses), data (carries the actual data) and control (carries command/status signals). \"Signal bus\" is not a recognised category — it is a made-up name combining the idea of all three.</div><div class=\"ml-vi\">Máy tính chỉ có đúng ba loại bus: bus địa chỉ (mang địa chỉ bộ nhớ), bus dữ liệu (mang dữ liệu thật) và bus điều khiển (mang tín hiệu lệnh/trạng thái). \"Bus tín hiệu\" không phải một loại được công nhận — đây là tên bịa ra gộp ý của cả ba loại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "During the compilation process, what will be done with comments?|||Trong quá trình biên dịch, các chú thích (comment) sẽ được xử lý như thế nào?",
          "options": [
            {
              "text": "The comment mark will be removed. The content of the comments will be compiled line by line.|||Ký hiệu chú thích bị xoá. Nội dung chú thích sẽ được biên dịch theo từng dòng."
            },
            {
              "text": "The comment is treated as an array of characters.|||Chú thích được coi như một mảng ký tự."
            },
            {
              "text": "Comments are removed in the pre-processing step.|||Chú thích bị loại bỏ ở bước tiền xử lý (pre-processing)."
            },
            {
              "text": "Each comment is compiled as a statement that does nothing.|||Mỗi chú thích được biên dịch thành một câu lệnh không làm gì cả."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Comments are stripped out during pre-processing, BEFORE the actual compilation of code begins — the compiler never sees their text at all, so they are neither compiled line by line (A), treated as data (B), nor turned into a no-op statement (D).</div><div class=\"ml-vi\">Chú thích bị loại bỏ ở bước tiền xử lý, TRƯỚC KHI quá trình biên dịch mã thật sự bắt đầu — trình biên dịch hoàn toàn không thấy nội dung chú thích, nên nó không được biên dịch theo dòng (A), không được coi là dữ liệu (B), và không biến thành câu lệnh rỗng (D).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Errors that occur due to syntax errors belong to which of the following?|||Lỗi xảy ra do sai cú pháp thuộc loại nào sau đây?",
          "options": [
            {
              "text": "Compile time error|||Lỗi biên dịch (compile time)"
            },
            {
              "text": "Run time error|||Lỗi khi chạy (run time)"
            },
            {
              "text": "Input error|||Lỗi nhập liệu (input)"
            },
            {
              "text": "Linking error|||Lỗi liên kết (linking)"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Syntax is checked by the compiler itself before any executable is produced, so a syntax mistake is caught and reported at COMPILE time. Run-time errors happen only after a valid program starts executing; linking errors are about missing/duplicate symbols, not grammar.</div><div class=\"ml-vi\">Cú pháp được chính trình biên dịch kiểm tra trước khi tạo ra file thực thi, nên lỗi cú pháp bị bắt và báo ngay lúc BIÊN DỊCH. Lỗi runtime chỉ xảy ra sau khi một chương trình hợp lệ đã bắt đầu chạy; lỗi linking liên quan tới ký hiệu thiếu/trùng chứ không phải ngữ pháp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following code snippet:<pre><code>#include &lt;stdlib.h&gt;\n#include &lt;stdio.h&gt;\nint x = 5;\nvoid someFunction() {\n    int x = 10;\n    {\n        int x;\n        x = 15;\n        printf(&quot;%d &quot;, x);\n    }\n    printf(&quot;%d &quot;, x);\n}\nint main() {\n    someFunction();\n    printf(&quot;%d&quot;, x);\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdlib.h&gt;\n#include &lt;stdio.h&gt;\nint x = 5;\nvoid someFunction() {\n    int x = 10;\n    {\n        int x;\n        x = 15;\n        printf(&quot;%d &quot;, x);\n    }\n    printf(&quot;%d &quot;, x);\n}\nint main() {\n    someFunction();\n    printf(&quot;%d&quot;, x);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "15 10 5|||15 10 5"
            },
            {
              "text": "15 5 10|||15 5 10"
            },
            {
              "text": "10 15 15|||10 15 15"
            },
            {
              "text": "10 10 5|||10 10 5"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Three nested scopes, three different x's. The innermost block declares its own x = 15 and prints 15. Once that block ends, only someFunction's x = 10 remains visible, printed as 10. Back in main, none of the local x's exist, so the GLOBAL x = 5 is printed. Result: \"15 10 5\". (Verified by running the code.)</div><div class=\"ml-vi\">Ba phạm vi lồng nhau, ba biến x khác nhau. Khối trong cùng khai báo x riêng = 15 và in ra 15. Khi khối đó kết thúc, chỉ còn x = 10 của someFunction hiển thị, in ra 10. Quay lại main, không còn biến x cục bộ nào tồn tại nên biến TOÀN CỤC x = 5 được in. Kết quả: \"15 10 5\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is not a valid variable name declaration?|||Khai báo tên biến nào KHÔNG hợp lệ?",
          "options": [
            {
              "text": "<code>int _a3;</code>|||<code>int _a3;</code>"
            },
            {
              "text": "<code>int a_3;</code>|||<code>int a_3;</code>"
            },
            {
              "text": "<code>int 3_a;</code>|||<code>int 3_a;</code>"
            },
            {
              "text": "<code>int _3a</code>|||<code>int _3a</code>"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">An identifier in C may contain letters, digits and underscores, but it must NOT start with a digit. <code>3_a</code> begins with 3, so it is illegal. Starting with an underscore (options A and D) is allowed.</div><div class=\"ml-vi\">Định danh trong C có thể gồm chữ cái, chữ số và dấu gạch dưới, nhưng KHÔNG được bắt đầu bằng chữ số. <code>3_a</code> bắt đầu bằng số 3 nên không hợp lệ. Bắt đầu bằng dấu gạch dưới (phương án A và D) thì được phép.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the C program?<pre><code>char temp;\nchar arr[10] = {1, 2, 3, 4, 5, 6, 7, 8};\ntemp = (arr + 1)[2];\nprintf(&quot;%d\\n&quot;, temp);</code></pre>|||Chương trình C sau in ra gì?<pre><code>char temp;\nchar arr[10] = {1, 2, 3, 4, 5, 6, 7, 8};\ntemp = (arr + 1)[2];\nprintf(&quot;%d\\n&quot;, temp);</code></pre>",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "3|||3"
            },
            {
              "text": "4|||4"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><code>(arr + 1)[2]</code> means <code>*((arr + 1) + 2)</code> = <code>*(arr + 3)</code> = <code>arr[3]</code>. Since arr = {1,2,3,4,...} with 0-based indexing, arr[3] is the FOURTH element = 4. (Verified by running the code.)</div><div class=\"ml-vi\"><code>(arr + 1)[2]</code> nghĩa là <code>*((arr + 1) + 2)</code> = <code>*(arr + 3)</code> = <code>arr[3]</code>. Vì arr = {1,2,3,4,...} với chỉ số bắt đầu từ 0, arr[3] là phần tử THỨ TƯ = 4. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "A one dimensional array A has indices 1....100. Each element is a string and takes up three byte. The starting address of the array A[1] is 1110 decimal. The address of A[49] is ____|||Một mảng một chiều A có chỉ số 1....100. Mỗi phần tử là một chuỗi và chiếm ba byte. Địa chỉ bắt đầu của mảng A[1] là 1110 (thập phân). Địa chỉ của A[49] là ____",
          "options": [
            {
              "text": "1254|||1254"
            },
            {
              "text": "1158|||1158"
            },
            {
              "text": "1159|||1159"
            },
            {
              "text": "1257|||1257"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The address formula is base + (index − first_index) × element_size. A[49] is 48 elements after A[1], so its address is 1110 + 48 × 3 = 1110 + 144 = 1254.</div><div class=\"ml-vi\">Công thức địa chỉ là base + (chỉ số − chỉ số đầu) × kích thước phần tử. A[49] cách A[1] 48 phần tử nên địa chỉ là 1110 + 48 × 3 = 1110 + 144 = 1254.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result displayed on the screen of the following program?<pre><code>#include &lt;stdio.h&gt;\nint main(void)\n{\n    int a[] = {1, 2, 3, 5, 6, 7};\n    for (int i = 0; i &lt; 6; ++i)\n        printf(&quot;%3d&quot;, a[i]/2);\n    return 0;\n}</code></pre>|||Chương trình sau hiển thị kết quả nào trên màn hình?<pre><code>#include &lt;stdio.h&gt;\nint main(void)\n{\n    int a[] = {1, 2, 3, 5, 6, 7};\n    for (int i = 0; i &lt; 6; ++i)\n        printf(&quot;%3d&quot;, a[i]/2);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "0 1 1 2 3 3|||0 1 1 2 3 3"
            },
            {
              "text": "0.5 1.0 1.5 2.5 3.0 3.5|||0.5 1.0 1.5 2.5 3.0 3.5"
            },
            {
              "text": "1 1 2 3 3 4|||1 1 2 3 3 4"
            },
            {
              "text": "0 1 1 2 2 3|||0 1 1 2 2 3"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">a[i] and 2 are both int, so <code>a[i]/2</code> is INTEGER division (the fraction is truncated, not rounded): 1/2=0, 2/2=1, 3/2=1, 5/2=2, 6/2=3, 7/2=3 → \"0 1 1 2 3 3\". (Verified by running the code.)</div><div class=\"ml-vi\">a[i] và 2 đều là int nên <code>a[i]/2</code> là phép chia NGUYÊN (bỏ phần dư, không làm tròn): 1/2=0, 2/2=1, 3/2=1, 5/2=2, 6/2=3, 7/2=3 → \"0 1 1 2 3 3\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the issue with the following code?<pre><code>char str[1];\ngets(str);\nprintf(&quot;%s&quot;, str);</code></pre>|||Đoạn mã sau có vấn đề gì?<pre><code>char str[1];\ngets(str);\nprintf(&quot;%s&quot;, str);</code></pre>",
          "options": [
            {
              "text": "Runtime error.|||Lỗi khi chạy (runtime)."
            },
            {
              "text": "Logical error.|||Lỗi logic."
            },
            {
              "text": "Compilation error.|||Lỗi biên dịch."
            },
            {
              "text": "No issue.|||Không có vấn đề gì."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>gets()</code> never checks the size of the buffer it writes into. <code>str</code> has room for only 1 character (no space even for a terminator), so typing anything writes past the end of the array — undefined behaviour / stack buffer overflow at RUN time. The code compiles fine (gcc only emits a deprecation warning for gets), so it is not a compile-time error.</div><div class=\"ml-vi\"><code>gets()</code> không bao giờ kiểm tra kích thước vùng đệm nó ghi vào. <code>str</code> chỉ có chỗ cho 1 ký tự (không đủ cho cả ký tự kết thúc), nên gõ bất kỳ ký tự nào cũng ghi ĐÈ ra ngoài mảng — hành vi không xác định / tràn bộ đệm stack lúc CHẠY. Mã vẫn biên dịch được (gcc chỉ cảnh báo gets bị deprecated) nên không phải lỗi biên dịch.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the primary difference between global variables and local variables in C?|||Sự khác biệt CHÍNH giữa biến toàn cục và biến cục bộ trong C là gì?",
          "options": [
            {
              "text": "Global variables have a wider scope and can be accessed from any function, while local variables are limited to their function's scope.|||Biến toàn cục có phạm vi rộng hơn và có thể truy cập từ bất kỳ hàm nào, trong khi biến cục bộ chỉ giới hạn trong phạm vi hàm của nó."
            },
            {
              "text": "Global variables are initialized automatically to zero, while local variables require explicit initialization.|||Biến toàn cục tự động được khởi tạo bằng 0, trong khi biến cục bộ cần khởi tạo tường minh."
            },
            {
              "text": "Local variables cannot be modified after initialization, while global variables allow modification at any time.|||Biến cục bộ không thể thay đổi sau khi khởi tạo, trong khi biến toàn cục có thể thay đổi bất cứ lúc nào."
            },
            {
              "text": "Global variables can only be used within the main function, while local variables can be used throughout the program.|||Biến toàn cục chỉ có thể dùng trong hàm main, trong khi biến cục bộ có thể dùng xuyên suốt chương trình."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The defining difference is SCOPE/lifetime: a global is declared outside any function and is visible to every function in the file, while a local variable exists only inside the function (or block) that declares it and disappears when that function returns. B is a true side-fact but is secondary, not the primary difference; C is false (locals can absolutely be reassigned); D reverses the truth (globals are usable everywhere, not just in main).</div><div class=\"ml-vi\">Khác biệt CỐT LÕI là PHẠM VI/vòng đời: biến toàn cục khai báo bên ngoài mọi hàm và mọi hàm trong file đều thấy được, còn biến cục bộ chỉ tồn tại trong hàm (hoặc khối) khai báo nó và biến mất khi hàm đó kết thúc. B là một sự thật phụ đúng nhưng không phải khác biệt chính; C sai (biến cục bộ hoàn toàn có thể gán lại); D nói ngược (biến toàn cục dùng được ở khắp nơi chứ không chỉ trong main).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following code print?<pre><code>float a = 3.0;\nfloat b = 2.0;\nint r = a % b;\nprintf(&quot;%d&quot;, r);</code></pre>|||Đoạn mã sau in ra gì?<pre><code>float a = 3.0;\nfloat b = 2.0;\nint r = a % b;\nprintf(&quot;%d&quot;, r);</code></pre>",
          "options": [
            {
              "text": "Compiler error|||Lỗi biên dịch"
            },
            {
              "text": "1.000000|||1.000000"
            },
            {
              "text": "1.500000|||1.500000"
            },
            {
              "text": "1.0|||1.0"
            },
            {
              "text": "1.5|||1.5"
            },
            {
              "text": "1|||1"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The <code>%</code> (modulo) operator in C only accepts INTEGER operands. Here a and b are both <code>float</code>, so <code>a % b</code> does not compile — \"invalid operands to binary %\". To get a remainder of floats you must use <code>fmod(a, b)</code> from math.h instead. (Verified: gcc rejects this exact line.)</div><div class=\"ml-vi\">Toán tử <code>%</code> (chia lấy dư) trong C chỉ chấp nhận toán hạng kiểu SỐ NGUYÊN. Ở đây a và b đều là <code>float</code> nên <code>a % b</code> không biên dịch được — \"invalid operands to binary %\". Muốn lấy phần dư của số thực phải dùng <code>fmod(a, b)</code> trong math.h. (Đã xác nhận: gcc từ chối đúng dòng này.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Choose the best comment about the output of the following C code:<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int a = 1;\n    switch (a)\n    case 1:\n        printf(&quot;%d&quot;, a);\n    case 2:\n        printf(&quot;%d&quot;, a);\n    case 3:\n        printf(&quot;%d&quot;, a);\n    return 0;\n}</code></pre>|||Chọn nhận xét ĐÚNG NHẤT về kết quả của đoạn mã C sau:<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int a = 1;\n    switch (a)\n    case 1:\n        printf(&quot;%d&quot;, a);\n    case 2:\n        printf(&quot;%d&quot;, a);\n    case 3:\n        printf(&quot;%d&quot;, a);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "No error, output is 1111|||Không lỗi, in ra 1111"
            },
            {
              "text": "No error, output is 1|||Không lỗi, in ra 1"
            },
            {
              "text": "Compile time error, no break statements|||Lỗi biên dịch, thiếu break"
            },
            {
              "text": "Compile time error, case label outside switch statement|||Lỗi biên dịch, nhãn case nằm ngoài switch"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">There are no braces after <code>switch (a)</code>, so C's rule \"if/switch/while without braces controls only the single NEXT statement\" applies: only <code>case 1: printf(&quot;%d&quot;, a);</code> belongs to the switch. <code>case 2:</code> and <code>case 3:</code> are left as ordinary labeled statements OUTSIDE any switch, which is illegal — \"case label not within a switch statement\". (Verified: gcc rejects exactly this.)</div><div class=\"ml-vi\">Không có ngoặc nhọn sau <code>switch (a)</code> nên quy tắc của C \"if/switch/while không có ngoặc chỉ điều khiển ĐÚNG MỘT câu lệnh kế tiếp\" được áp dụng: chỉ <code>case 1: printf(&quot;%d&quot;, a);</code> thuộc về switch. <code>case 2:</code> và <code>case 3:</code> trở thành các câu lệnh có nhãn bình thường nằm NGOÀI mọi switch, điều này không hợp lệ — \"case label not within a switch statement\". (Đã xác nhận: gcc từ chối đúng như vậy.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the & operator?|||Toán tử & là gì?",
          "options": [
            {
              "text": "Bitwise AND|||Bitwise AND (AND theo bit)"
            },
            {
              "text": "Bitwise OR|||Bitwise OR (OR theo bit)"
            },
            {
              "text": "Logical AND|||Logical AND (AND logic)"
            },
            {
              "text": "Logical OR|||Logical OR (OR logic)"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">One <code>&amp;</code> is bitwise AND — it operates bit by bit on the whole value. Two <code>&amp;&amp;</code> would be the logical AND. Likewise a single <code>|</code> is bitwise OR and <code>||</code> is logical OR.</div><div class=\"ml-vi\">Một dấu <code>&amp;</code> là AND theo BIT — tác động từng bit của cả giá trị. Hai dấu <code>&amp;&amp;</code> mới là AND logic. Tương tự một dấu <code>|</code> là OR theo bit và <code>||</code> là OR logic.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following declaration is not supported by C?|||Khai báo nào sau đây KHÔNG được C hỗ trợ?",
          "options": [
            {
              "text": "<code>string a;</code>|||<code>string a;</code>"
            },
            {
              "text": "<code>float a = 3e2;</code>|||<code>float a = 3e2;</code>"
            },
            {
              "text": "<code>int* a;</code>|||<code>int* a;</code>"
            },
            {
              "text": "<code>float *a;</code>|||<code>float *a;</code>"
            },
            {
              "text": "<code>char * a;</code>|||<code>char * a;</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C has no built-in <code>string</code> keyword/type — strings in C are just arrays of <code>char</code> or <code>char*</code> pointers (that type belongs to C++'s <code>std::string</code>). <code>3e2</code> is valid scientific-notation syntax for 300.0, and spacing around <code>*</code> in a pointer declaration (<code>int* a</code>, <code>float *a</code>, <code>char * a</code>) never matters to the compiler.</div><div class=\"ml-vi\">C không có kiểu/từ khoá <code>string</code> sẵn có — chuỗi trong C chỉ là mảng <code>char</code> hoặc con trỏ <code>char*</code> (kiểu string thuộc về <code>std::string</code> của C++). <code>3e2</code> là cú pháp khoa học hợp lệ cho 300.0, và khoảng trắng quanh dấu <code>*</code> khi khai báo con trỏ (<code>int* a</code>, <code>float *a</code>, <code>char * a</code>) không hề ảnh hưởng tới trình biên dịch.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How does a \"for\" loop differ from a \"while\" loop in C programming?|||Vòng lặp \"for\" khác vòng lặp \"while\" như thế nào trong lập trình C?",
          "options": [
            {
              "text": "A \"for\" loop is used for iterating over a sequence of elements, while a \"while\" loop is used to execute a block of code repeatedly as long as a condition is true.|||Vòng lặp \"for\" dùng để duyệt qua một dãy phần tử (biết trước số lần lặp), còn vòng lặp \"while\" dùng để thực thi một khối lệnh lặp lại chừng nào điều kiện còn đúng."
            },
            {
              "text": "A \"for\" loop is primarily used for conditional statements, while a \"while\" loop is designed for sequential processing.|||Vòng lặp \"for\" chủ yếu dùng cho câu lệnh điều kiện, còn vòng lặp \"while\" dành cho xử lý tuần tự."
            },
            {
              "text": "The use of \"for\" and \"while\" loops is interchangeable; there is no substantial difference between them.|||Vòng lặp \"for\" và \"while\" có thể dùng thay nhau; không có khác biệt đáng kể."
            },
            {
              "text": "A \"for\" loop is exclusively used with arrays, while a \"while\" loop is used with numerical calculations.|||Vòng lặp \"for\" chỉ dùng với mảng, còn vòng lặp \"while\" dùng cho tính toán số học."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>for</code> bundles initialization, condition and update in one line, making it the natural choice when the number of iterations is known in advance (e.g. walking through an array). <code>while</code> only has a condition, fitting cases where the loop should keep running as long as something stays true, with no fixed iteration count. Both CAN express either pattern, but this is their idiomatic difference — options B and D are made-up restrictions, and C denies a real (if stylistic) difference.</div><div class=\"ml-vi\"><code>for</code> gộp khởi tạo, điều kiện và cập nhật trong một dòng, phù hợp khi biết trước số lần lặp (ví dụ duyệt mảng). <code>while</code> chỉ có điều kiện, phù hợp khi vòng lặp cần chạy tiếp chừng nào một điều gì đó còn đúng, không có số lần lặp cố định. Cả hai ĐỀU có thể diễn đạt cả hai kiểu, nhưng đây là khác biệt thông dụng của chúng — phương án B và D là những ràng buộc bịa ra, còn C phủ nhận một khác biệt có thật (dù mang tính phong cách).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What benefit does #define offer when dealing with magic values in code?|||Lợi ích của #define khi xử lý các giá trị \"ma thuật\" (magic values) trong mã là gì?",
          "options": [
            {
              "text": "It improves code portability|||Nó cải thiện tính khả chuyển (portability) của mã"
            },
            {
              "text": "It makes the code shorter|||Nó làm mã ngắn hơn"
            },
            {
              "text": "It prevents the use of symbolic names|||Nó ngăn việc dùng tên gợi nhớ (symbolic names)"
            },
            {
              "text": "It increases code complexity|||Nó làm tăng độ phức tạp của mã"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A \"magic value\" is a raw literal such as <code>3.14159</code> or <code>100</code> scattered through the code. Replacing it with <code>#define PI 3.14159</code> gives it a single symbolic name defined in one place, so a value that has to change per platform or per build is changed once — that is what makes the code portable and maintainable. Option C is the exact opposite of what #define does, and it neither shortens the code nor adds complexity.</div><div class=\"ml-vi\">Một \"magic value\" là một hằng số viết trực tiếp như <code>3.14159</code> hay <code>100</code> rải rác trong mã. Thay bằng <code>#define PI 3.14159</code> tạo cho nó MỘT tên gợi nhớ định nghĩa ở một chỗ, nên một giá trị cần đổi theo nền tảng hay theo bản build chỉ cần sửa một lần — đó là điều làm mã khả chuyển và dễ bảo trì. Phương án C ngược hẳn với tác dụng thật của #define, và nó cũng không làm mã ngắn hơn hay phức tạp hơn.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Choose the best comment about the output of the following C code:<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int i = 0;\n    while (i &lt; 5)\n    {\n        i++;\n        printf(&quot;Hi-&quot;);\n        while (i &lt; 4)\n        {\n            i++;\n            printf(&quot;Hello-&quot;);\n        }\n    }\n}</code></pre>|||Chọn nhận xét ĐÚNG NHẤT về kết quả của đoạn mã C sau:<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int i = 0;\n    while (i &lt; 5)\n    {\n        i++;\n        printf(&quot;Hi-&quot;);\n        while (i &lt; 4)\n        {\n            i++;\n            printf(&quot;Hello-&quot;);\n        }\n    }\n}</code></pre>",
          "options": [
            {
              "text": "Hi-Hi-Hi-Hi-Hello-Hello-Hello-Hi-|||Hi-Hi-Hi-Hi-Hello-Hello-Hello-Hi-"
            },
            {
              "text": "Hi-Hi-Hi-Hi-Hi-Hello-Hello-Hello-|||Hi-Hi-Hi-Hi-Hi-Hello-Hello-Hello-"
            },
            {
              "text": "Hi-Hello-Hello-Hello-Hello-Hi-|||Hi-Hello-Hello-Hello-Hello-Hi-"
            },
            {
              "text": "Hi-Hello-Hello-Hello-Hi-|||Hi-Hello-Hello-Hello-Hi-"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">Trace i: outer loop first pass — i=0&lt;5, so i becomes 1 and prints \"Hi-\". The inner while now runs while i&lt;4: i becomes 2,3,4 printing \"Hello-\" three times, then stops at i=4. Back to outer: i=4&lt;5, so i becomes 5 and prints one more \"Hi-\"; the inner while condition i&lt;4 is now false so it is skipped; outer condition i&lt;5 is now false too, loop ends. Total: \"Hi-\" + \"Hello-Hello-Hello-\" + \"Hi-\" = \"Hi-Hello-Hello-Hello-Hi-\". (Verified by running the code.)</div><div class=\"ml-vi\">Theo dõi i: vòng ngoài lượt 1 — i=0&lt;5, i tăng lên 1 và in \"Hi-\". Vòng trong chạy khi i&lt;4: i tăng lên 2,3,4, in \"Hello-\" ba lần rồi dừng khi i=4. Quay lại vòng ngoài: i=4&lt;5, i tăng lên 5 và in thêm một \"Hi-\"; điều kiện vòng trong i&lt;4 giờ sai nên bị bỏ qua; điều kiện vòng ngoài i&lt;5 cũng sai nên dừng hẳn. Tổng: \"Hi-\" + \"Hello-Hello-Hello-\" + \"Hi-\" = \"Hi-Hello-Hello-Hello-Hi-\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int i,j,result=0;\n    for(i=3;i&lt;=5;i++){\n        for(j=5;j&gt;i;j--)\n            result+=j;\n    }\n    printf(&quot;%d&quot;,result);\n    return 0;\n}</code></pre>|||Đoạn mã sau chạy ra kết quả gì?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int i,j,result=0;\n    for(i=3;i&lt;=5;i++){\n        for(j=5;j&gt;i;j--)\n            result+=j;\n    }\n    printf(&quot;%d&quot;,result);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "14|||14"
            },
            {
              "text": "15|||15"
            },
            {
              "text": "16|||16"
            },
            {
              "text": "20|||20"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">For i=3: j runs 5,4 (both &gt; 3), adding 5+4=9. For i=4: j runs only 5 (&gt; 4), adding 5 → result=14. For i=5: no j satisfies j&gt;5, nothing added. Final result = 9+5 = 14. (Verified by running the code.)</div><div class=\"ml-vi\">Với i=3: j chạy 5,4 (đều &gt; 3), cộng 5+4=9. Với i=4: j chỉ chạy 5 (&gt; 4), cộng thêm 5 → result=14. Với i=5: không có j nào thoả j&gt;5, không cộng gì. Kết quả cuối = 9+5 = 14. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How many times will the do-while loop execute the code if the condition is false?|||Vòng lặp do-while thực thi bao nhiêu lần nếu điều kiện SAI?",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "Loop infinitely|||Lặp vô hạn"
            },
            {
              "text": "Compile time error|||Lỗi biên dịch"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A <code>do { ... } while (condition);</code> loop runs its body FIRST and checks the condition only AFTER — that is the defining feature that separates it from a plain <code>while</code>. So even if the condition is false from the very start, the body has already executed exactly once before the check happens.</div><div class=\"ml-vi\">Vòng lặp <code>do { ... } while (condition);</code> chạy thân vòng lặp TRƯỚC rồi mới kiểm tra điều kiện SAU — đó là đặc điểm phân biệt nó với <code>while</code> thường. Vì vậy dù điều kiện sai ngay từ đầu, thân vòng lặp vẫn đã chạy đúng một lần trước khi việc kiểm tra diễn ra.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following is the correct syntax of the do-while statement?|||Cú pháp nào sau đây ĐÚNG cho câu lệnh do-while?",
          "options": [
            {
              "text": "<pre><code>do{ statements; }\nwhile(condition) ;</code></pre>|||<pre><code>do{ statements; }\nwhile(condition) ;</code></pre>"
            },
            {
              "text": "<pre><code>do while(condition)\n{ statements;}</code></pre>|||<pre><code>do while(condition)\n{ statements;}</code></pre>"
            },
            {
              "text": "<pre><code>do{ statements; }\nwhile (condition)</code></pre>|||<pre><code>do{ statements; }\nwhile (condition)</code></pre>"
            },
            {
              "text": "<pre><code>do( statements;)\nwhile (condition) ;</code></pre>|||<pre><code>do( statements;)\nwhile (condition) ;</code></pre>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The correct form is <code>do</code> then a brace-delimited block, then <code>while (condition)</code>, and — unlike a plain while loop — the do-while MUST end with a semicolon after the closing parenthesis. Option C is missing that trailing semicolon; option B puts the condition before the block (wrong order, that is a while-do); option D wraps the statements in parentheses instead of braces.</div><div class=\"ml-vi\">Cú pháp đúng là <code>do</code> rồi một khối lệnh trong ngoặc nhọn, tiếp đến <code>while (condition)</code>, và — khác với while thường — do-while BẮT BUỘC kết thúc bằng dấu chấm phẩy sau dấu ngoặc đóng. Phương án C thiếu dấu chấm phẩy cuối; phương án B đặt điều kiện trước khối lệnh (sai thứ tự, đó là while-do); phương án D bọc các câu lệnh trong ngoặc tròn thay vì ngoặc nhọn.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Why the following code is wrong?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    int choice;\n    scanf(&quot;%d&quot;,&amp;choice);\n    switch(choice)\n    {\n        case 1.5:\n            printf(&quot;You choice 1.5&quot;);\n        case 2.3:\n            printf(&quot;You choice 2.3&quot;);\n    }\n    return 0;\n}</code></pre>|||Vì sao đoạn mã sau SAI?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    int choice;\n    scanf(&quot;%d&quot;,&amp;choice);\n    switch(choice)\n    {\n        case 1.5:\n            printf(&quot;You choice 1.5&quot;);\n        case 2.3:\n            printf(&quot;You choice 2.3&quot;);\n    }\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "The case label is the real number|||Nhãn case là số thực"
            },
            {
              "text": "Missing “break” command|||Thiếu lệnh “break”"
            },
            {
              "text": "Missing “default” command|||Thiếu lệnh “default”"
            },
            {
              "text": "The variable name is wrong|||Tên biến sai"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Every <code>case</code> label in a switch must be an INTEGER constant expression. Here <code>1.5</code> and <code>2.3</code> are floating-point literals, which the compiler rejects outright — \"integer constant expression must have integer type, not double\". Missing break/default are just style issues that still compile; the variable name <code>choice</code> is used consistently. (Verified: gcc rejects exactly this.)</div><div class=\"ml-vi\">Mọi nhãn <code>case</code> trong switch phải là biểu thức hằng SỐ NGUYÊN. Ở đây <code>1.5</code> và <code>2.3</code> là số thực nên trình biên dịch từ chối thẳng — \"integer constant expression must have integer type, not double\". Thiếu break/default chỉ là vấn đề phong cách vẫn biên dịch được; tên biến <code>choice</code> được dùng nhất quán. (Đã xác nhận: gcc từ chối đúng như vậy.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following code print?<pre><code>int i = 0;\nwhile (i &lt; 5) {\n    printf(&quot;%d &quot;, i);\n    i--;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>int i = 0;\nwhile (i &lt; 5) {\n    printf(&quot;%d &quot;, i);\n    i--;\n}</code></pre>",
          "options": [
            {
              "text": "infinite loop|||lặp vô hạn"
            },
            {
              "text": "0 1 2 3 4|||0 1 2 3 4"
            },
            {
              "text": "5 4 3 2 1 0|||5 4 3 2 1 0"
            },
            {
              "text": "No output|||Không in gì"
            },
            {
              "text": "Compiler error|||Lỗi biên dịch"
            },
            {
              "text": "0|||0"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">i STARTS at 0 and only ever DECREASES (<code>i--</code>), so it moves away from 5, not toward it — the condition <code>i &lt; 5</code> stays true forever (0, -1, -2, -3, …). This prints an endless stream of decreasing numbers: an infinite loop. (Verified: the loop never stops on its own.)</div><div class=\"ml-vi\">i BẮT ĐẦU từ 0 và chỉ luôn GIẢM (<code>i--</code>), nên nó đi ra xa khỏi 5 chứ không tiến gần lại — điều kiện <code>i &lt; 5</code> mãi mãi đúng (0, -1, -2, -3, …). Nó in ra một chuỗi số giảm dần không dứt: lặp vô hạn. (Đã xác nhận: vòng lặp không bao giờ tự dừng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The statement for( ; ; ) does indeed represent an infinite loop, as it lacks the conditions that would cause the loop to terminate naturally. However, an infinite loop can still be terminated by using ________|||Câu lệnh for( ; ; ) đúng là một vòng lặp vô hạn vì thiếu điều kiện để tự dừng. Tuy nhiên một vòng lặp vô hạn vẫn có thể được KẾT THÚC bằng cách dùng ________",
          "options": [
            {
              "text": "exit(0)|||exit(0)"
            },
            {
              "text": "abort()|||abort()"
            },
            {
              "text": "break|||break"
            },
            {
              "text": "terminate|||terminate"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>break</code> is the C keyword designed exactly for this: placed inside the loop body (usually behind an <code>if</code>), it immediately exits the nearest enclosing loop or switch — e.g. <code>for(;;) { if (done) break; }</code>. <code>exit(0)</code> and <code>abort()</code> would end the WHOLE PROGRAM, not just the loop, and <code>terminate</code> is not a real C keyword/function.</div><div class=\"ml-vi\"><code>break</code> là từ khoá C dựng riêng cho việc này: đặt trong thân vòng lặp (thường sau một <code>if</code>), nó thoát NGAY khỏi vòng lặp hoặc switch gần nhất — ví dụ <code>for(;;) { if (done) break; }</code>. <code>exit(0)</code> và <code>abort()</code> sẽ kết thúc CẢ CHƯƠNG TRÌNH chứ không chỉ vòng lặp, còn <code>terminate</code> không phải từ khoá/hàm có thật trong C.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    const int a=5;\n    if(a&gt;3)\n        a++;\n        break;\n    else\n        a--;\n    printf(&quot;%d&quot;,a);\n    return 0;\n}</code></pre>|||Đoạn mã sau chạy ra kết quả gì?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    const int a=5;\n    if(a&gt;3)\n        a++;\n        break;\n    else\n        a--;\n    printf(&quot;%d&quot;,a);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "Compile time error|||Lỗi biên dịch"
            },
            {
              "text": "6|||6"
            },
            {
              "text": "4|||4"
            },
            {
              "text": "5|||5"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Two separate problems make this fail to compile. (1) <code>a</code> is declared <code>const int</code> but <code>a++</code> tries to modify it — \"cannot assign to variable with const-qualified type\". (2) Without braces, <code>if(a&gt;3) a++;</code> only owns the single statement <code>a++;</code>; the next line <code>break;</code> is a separate statement (and illegal outside a loop/switch besides), which then leaves a stray <code>else</code> with no <code>if</code> to attach to. (Verified: gcc rejects this exact code.)</div><div class=\"ml-vi\">Hai vấn đề riêng biệt khiến đoạn này không biên dịch được. (1) <code>a</code> được khai báo <code>const int</code> nhưng <code>a++</code> lại cố sửa nó — \"cannot assign to variable with const-qualified type\". (2) Không có ngoặc nhọn, <code>if(a&gt;3) a++;</code> chỉ sở hữu đúng một câu lệnh <code>a++;</code>; dòng <code>break;</code> kế tiếp trở thành câu lệnh riêng (mà bản thân nó cũng không hợp lệ ngoài vòng lặp/switch), khiến <code>else</code> còn lại bơ vơ không có <code>if</code> để gắn vào. (Đã xác nhận: gcc từ chối đúng đoạn mã này.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the correct order of the main components in the function?|||Thứ tự ĐÚNG của các thành phần chính trong một hàm là gì?",
          "options": [
            {
              "text": "Return type, function name, parameters, and function body.|||Kiểu trả về, tên hàm, tham số, và thân hàm."
            },
            {
              "text": "Return type, function name, return value, and function body|||Kiểu trả về, tên hàm, giá trị trả về, và thân hàm"
            },
            {
              "text": "Return type, function name, parameters, and return value|||Kiểu trả về, tên hàm, tham số, và giá trị trả về"
            },
            {
              "text": "Return value, function name, parameters, and function body|||Giá trị trả về, tên hàm, tham số, và thân hàm"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A definition is written <code>int sum(int a, int b) { ... }</code>: return type → name → parameter list in parentheses → body in braces. The return VALUE is not a structural component — it is produced inside the body by <code>return</code>.</div><div class=\"ml-vi\">Định nghĩa hàm viết theo dạng <code>int sum(int a, int b) { ... }</code>: kiểu trả về → tên → danh sách tham số trong ngoặc tròn → thân hàm trong ngoặc nhọn. GIÁ TRỊ trả về không phải một thành phần cấu trúc — nó được tạo ra bên trong thân hàm bằng <code>return</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which library contains the abs() function?|||Thư viện nào chứa hàm abs()?",
          "options": [
            {
              "text": "time.h|||time.h"
            },
            {
              "text": "conio.h|||conio.h"
            },
            {
              "text": "math.h|||math.h"
            },
            {
              "text": "stdlib.h|||stdlib.h"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><code>abs()</code> (absolute value of an INT) is declared in <code>stdlib.h</code>. The floating-point version <code>fabs()</code> is the one in <code>math.h</code> — that is the trap in this question.</div><div class=\"ml-vi\"><code>abs()</code> (trị tuyệt đối của số NGUYÊN) được khai báo trong <code>stdlib.h</code>. Bản dành cho số thực là <code>fabs()</code> mới nằm trong <code>math.h</code> — đó chính là bẫy của câu này.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n   int k = 5;\n   int *p = &amp;k;\n   int **m  = &amp;p;\n   **m = 6;\n   printf(&quot;%d\\n&quot;, k);\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n   int k = 5;\n   int *p = &amp;k;\n   int **m  = &amp;p;\n   **m = 6;\n   printf(&quot;%d\\n&quot;, k);\n}</code></pre>",
          "options": [
            {
              "text": "5|||5"
            },
            {
              "text": "Run time error|||Lỗi khi chạy"
            },
            {
              "text": "6|||6"
            },
            {
              "text": "Junk|||Giá trị rác"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Follow the chain: <code>p</code> points to k, and <code>m</code> points to p. So <code>*m</code> is p, and <code>**m</code> is k itself. Assigning <code>**m = 6</code> therefore writes 6 into k. (Verified by running the code.)</div><div class=\"ml-vi\">Lần theo chuỗi trỏ: <code>p</code> trỏ tới k, còn <code>m</code> trỏ tới p. Vậy <code>*m</code> chính là p, và <code>**m</code> chính là k. Do đó gán <code>**m = 6</code> ghi 6 vào k. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Assume we have a function such as:<pre><code>void swap(int a, int b){\n    int t = a;\n    a=b;\n    b=t;\n}</code></pre>What is the problem with a and b after executing the swap (a, b) function?|||Cho hàm sau:<pre><code>void swap(int a, int b){\n    int t = a;\n    a=b;\n    b=t;\n}</code></pre>Vấn đề với a và b sau khi gọi hàm swap(a, b) là gì?",
          "options": [
            {
              "text": "a and b do not change values.|||a và b KHÔNG đổi giá trị."
            },
            {
              "text": "cannot execute the swap(a,b) function.|||không gọi được hàm swap(a,b)."
            },
            {
              "text": "a has the old value of b, and b has the new value of t.|||a mang giá trị cũ của b, còn b mang giá trị mới của t."
            },
            {
              "text": "a and b change values for each other;|||a và b hoán đổi giá trị cho nhau;"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C passes arguments BY VALUE: a and b inside the function are copies. The swap really happens — but only on the copies, which disappear when the function returns. The caller's variables are untouched. To make it work you must pass addresses: <code>void swap(int *a, int *b)</code> called as <code>swap(&amp;x, &amp;y)</code>.</div><div class=\"ml-vi\">C truyền đối số THEO GIÁ TRỊ: a và b bên trong hàm chỉ là bản sao. Việc hoán đổi có thật sự xảy ra — nhưng chỉ trên bản sao, và chúng biến mất khi hàm kết thúc. Biến của nơi gọi không hề thay đổi. Muốn hoạt động phải truyền địa chỉ: <code>void swap(int *a, int *b)</code> và gọi <code>swap(&amp;x, &amp;y)</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What happens when the return statement has a double expression and the function return type is int?|||Điều gì xảy ra khi câu lệnh return có biểu thức kiểu double nhưng kiểu trả về của hàm là int?",
          "options": [
            {
              "text": "There is error|||Có lỗi"
            },
            {
              "text": "This causes a run-time error|||Gây ra lỗi lúc chạy (run-time)"
            },
            {
              "text": "This is system dependent|||Tuỳ hệ thống"
            },
            {
              "text": "There is a conversion from double to int|||Có sự chuyển đổi từ double sang int"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">C freely performs an IMPLICIT narrowing conversion here: the double value is truncated (fraction discarded) to fit the declared <code>int</code> return type. This compiles cleanly (good compilers may emit a warning) and behaves the same on every conforming system — it is neither an error nor a run-time failure.</div><div class=\"ml-vi\">C tự động thực hiện chuyển đổi THU HẸP ngầm định ở đây: giá trị double bị cắt bỏ phần thập phân để vừa với kiểu trả về <code>int</code> đã khai báo. Mã vẫn biên dịch sạch (trình biên dịch tốt có thể cảnh báo) và hoạt động giống nhau trên mọi hệ thống tuân chuẩn — đây không phải lỗi biên dịch cũng không phải lỗi runtime.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The function islower() returns a non-zero value if a character is:|||Hàm islower() trả về giá trị khác 0 nếu ký tự là:",
          "options": [
            {
              "text": "A lowercase letter|||Chữ cái thường"
            },
            {
              "text": "An uppercase letter|||Chữ cái hoa"
            },
            {
              "text": "A digit|||Chữ số"
            },
            {
              "text": "A punctuation character|||Ký tự dấu câu"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>islower(c)</code> tests exactly one thing: whether <code>c</code> is a lowercase alphabetic letter (a-z), returning non-zero (true) if so and 0 otherwise. Its counterpart <code>isupper()</code> tests for uppercase, <code>isdigit()</code> for digits, and <code>ispunct()</code> for punctuation.</div><div class=\"ml-vi\"><code>islower(c)</code> chỉ kiểm tra đúng một điều: <code>c</code> có phải chữ cái thường (a-z) hay không, trả về khác 0 (đúng) nếu phải và 0 nếu không. Hàm tương ứng <code>isupper()</code> kiểm tra chữ hoa, <code>isdigit()</code> kiểm tra chữ số, và <code>ispunct()</code> kiểm tra dấu câu.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "To generate a random integer, you need to declare the _____ library and then you can use the rand() function.|||Để sinh một số nguyên ngẫu nhiên, bạn cần khai báo thư viện _____ rồi mới dùng được hàm rand().",
          "options": [
            {
              "text": "stdio.h|||stdio.h"
            },
            {
              "text": "stdlib.h|||stdlib.h"
            },
            {
              "text": "ctype.h|||ctype.h"
            },
            {
              "text": "conio.h|||conio.h"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>rand()</code> (and <code>srand()</code> to seed it) are declared in <code>stdlib.h</code>. <code>stdio.h</code> is for input/output, <code>ctype.h</code> is for character-testing functions like isdigit, and <code>conio.h</code> is a non-standard DOS console header.</div><div class=\"ml-vi\"><code>rand()</code> (và <code>srand()</code> để đặt hạt giống) được khai báo trong <code>stdlib.h</code>. <code>stdio.h</code> lo nhập/xuất, <code>ctype.h</code> chứa các hàm kiểm tra ký tự như isdigit, còn <code>conio.h</code> là header console DOS không chuẩn.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the value of variable a after executing the following lines of codes:<pre><code>int a = 0;\nchar line1[] = &quot;Hi&quot;;\nchar line2[] = &quot;Hello&quot;;\na = strcmp(line1, line2);</code></pre>|||Giá trị của biến a là gì sau khi thực thi các dòng mã sau:<pre><code>int a = 0;\nchar line1[] = &quot;Hi&quot;;\nchar line2[] = &quot;Hello&quot;;\na = strcmp(line1, line2);</code></pre>",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "A positive value|||Một giá trị dương"
            },
            {
              "text": "A negative value|||Một giá trị âm"
            },
            {
              "text": "NAN|||NAN"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>strcmp</code> compares character by character. The first character is the same ('H' == 'H'), so the SECOND character decides: 'i' (code 105) is greater than 'e' (code 101), so line1 comes AFTER line2 alphabetically, and strcmp returns a POSITIVE value (not necessarily related to string length). (Verified by running the code — result 4.)</div><div class=\"ml-vi\"><code>strcmp</code> so sánh từng ký tự. Ký tự đầu giống nhau ('H' == 'H'), nên ký tự THỨ HAI quyết định: 'i' (mã 105) lớn hơn 'e' (mã 101), nên line1 đứng SAU line2 theo thứ tự từ điển, và strcmp trả về giá trị DƯƠNG (không nhất thiết liên quan tới độ dài chuỗi). (Đã chạy thử kiểm chứng — kết quả là 4.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Consider an array a with n elements. The code snippet above is executed to calculate the value s. Which of the following options correctly describes the value of s after executing the code snippet?<pre><code>int a[MAX_SIZE];\nint s = 0;\nfor (int i = 0; i &lt; n; i++)\n    s = s +  a[i] * a[i];</code></pre>|||Xét một mảng a có n phần tử. Đoạn mã trên được chạy để tính giá trị s. Phương án nào mô tả ĐÚNG giá trị của s sau khi chạy đoạn mã?<pre><code>int a[MAX_SIZE];\nint s = 0;\nfor (int i = 0; i &lt; n; i++)\n    s = s +  a[i] * a[i];</code></pre>",
          "options": [
            {
              "text": "The sum of squares of all elements in the array a.|||Tổng bình phương của tất cả phần tử trong mảng a."
            },
            {
              "text": "The sum of all even elements in the array a.|||Tổng các phần tử chẵn trong mảng a."
            },
            {
              "text": "The sum of all odd elements in the array a.|||Tổng các phần tử lẻ trong mảng a."
            },
            {
              "text": "The sum of all elements in the array a.|||Tổng tất cả các phần tử trong mảng a."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Each iteration adds <code>a[i] * a[i]</code> — the element multiplied by ITSELF, i.e. its square — to the running total s. There is no check for even/odd, so s accumulates the sum of squares of every element, not a filtered subset.</div><div class=\"ml-vi\">Mỗi vòng lặp cộng <code>a[i] * a[i]</code> — phần tử nhân với CHÍNH NÓ, tức bình phương của nó — vào tổng chạy s. Không có kiểm tra chẵn/lẻ nào, nên s tích luỹ tổng bình phương của MỌI phần tử, không phải một tập con đã lọc.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What happens when you try to access the 11th element of an array with a size of 10 in the C language?|||Điều gì xảy ra khi bạn cố truy cập phần tử thứ 11 của một mảng có kích thước 10 trong ngôn ngữ C?",
          "options": [
            {
              "text": "The program compiles and runs without any errors, but the behavior is undefined|||Chương trình biên dịch và chạy không lỗi, nhưng hành vi không xác định"
            },
            {
              "text": "The program compiles and runs without any errors, and the 11th element is accessed|||Chương trình biên dịch và chạy không lỗi, và phần tử thứ 11 được truy cập bình thường"
            },
            {
              "text": "The program fails to compile due to a compilation error|||Chương trình không biên dịch được do lỗi biên dịch"
            },
            {
              "text": "The program compiles and runs without any errors, and the 11th element is automatically added to the array|||Chương trình biên dịch và chạy không lỗi, và phần tử thứ 11 tự động được thêm vào mảng"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C performs NO bounds checking on array access. <code>a[10]</code> on a 10-element array (valid indices 0-9) simply computes an address one element past the end and reads/writes whatever memory happens to be there — this is classic undefined behaviour: it might \"work\" by accident, corrupt other data, or crash, and the compiler gives no error or warning for it.</div><div class=\"ml-vi\">C KHÔNG kiểm tra giới hạn khi truy cập mảng. <code>a[10]</code> trên mảng 10 phần tử (chỉ số hợp lệ 0-9) đơn giản tính ra địa chỉ nằm ngay sau phần tử cuối và đọc/ghi vào bất kỳ vùng nhớ nào đang ở đó — đây là hành vi không xác định kinh điển: có thể \"chạy được\" một cách tình cờ, làm hỏng dữ liệu khác, hoặc crash, và trình biên dịch không hề báo lỗi hay cảnh báo gì.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the following code print?<pre><code>#include &lt;stdio.h&gt;\nvoid swap(int a, int *b) {\n    int temp = a;\n    a = *b;\n    *b = temp;\n}\nint main() {\n    int x = 5;\n    int y = 10;\n    swap(x, y);\n    printf(&quot;x = %d, y = %d\\n&quot;, x, y);\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid swap(int a, int *b) {\n    int temp = a;\n    a = *b;\n    *b = temp;\n}\nint main() {\n    int x = 5;\n    int y = 10;\n    swap(x, y);\n    printf(&quot;x = %d, y = %d\\n&quot;, x, y);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "Runtime error.|||Lỗi khi chạy."
            },
            {
              "text": "Compiler error.|||Lỗi biên dịch."
            },
            {
              "text": "x = 5, y = 10|||x = 5, y = 10"
            },
            {
              "text": "x = 10, y = 5|||x = 10, y = 5"
            },
            {
              "text": "x = 10, y = 10|||x = 10, y = 10"
            },
            {
              "text": "x = 5, y = 5|||x = 5, y = 5"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The function expects <code>int *b</code> (an address) as its second parameter, but the call <code>swap(x, y)</code> passes <code>y</code>, a plain <code>int</code> — not its address <code>&amp;y</code>. A conforming compiler rejects this type mismatch: \"incompatible integer to pointer conversion\". (Verified: the exact code fails to compile; forcing it through as a warning instead crashes at runtime, confirming <code>&amp;y</code> was required.)</div><div class=\"ml-vi\">Hàm này cần <code>int *b</code> (một địa chỉ) làm tham số thứ hai, nhưng lời gọi <code>swap(x, y)</code> lại truyền <code>y</code>, một <code>int</code> thường — không phải địa chỉ <code>&amp;y</code> của nó. Trình biên dịch chuẩn từ chối kiểu không khớp này: \"incompatible integer to pointer conversion\". (Đã xác nhận: đúng đoạn mã này không biên dịch được; ép cho qua dưới dạng cảnh báo thì crash lúc chạy, xác nhận cần phải truyền <code>&amp;y</code>.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is not a loop in C programming language?|||Cấu trúc nào KHÔNG phải một vòng lặp trong ngôn ngữ C?",
          "options": [
            {
              "text": "While|||While"
            },
            {
              "text": "Do while|||Do while"
            },
            {
              "text": "For|||For"
            },
            {
              "text": "Repeat until|||Repeat until"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">C has exactly three loop constructs: <code>while</code>, <code>do-while</code> and <code>for</code>. \"Repeat until\" is a loop found in languages like Pascal — C has no such keyword at all.</div><div class=\"ml-vi\">C chỉ có đúng ba cấu trúc lặp: <code>while</code>, <code>do-while</code> và <code>for</code>. \"Repeat until\" là vòng lặp có ở các ngôn ngữ như Pascal — C hoàn toàn không có từ khoá này.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "<code>int *ptr = malloc( sizeof( int ) );</code><br>To reallocate ptr to be an array of 5 elements, which of the following statements generates an error?|||<code>int *ptr = malloc( sizeof( int ) );</code><br>Để cấp phát lại ptr thành mảng 5 phần tử, câu lệnh nào gây LỖI?",
          "options": [
            {
              "text": "<code>ptr = realloc( ptr, 5 * sizeof(int) );</code>|||<code>ptr = realloc( ptr, 5 * sizeof(int) );</code>"
            },
            {
              "text": "<code>realloc( ptr, 5 * sizeof(int) );</code>|||<code>realloc( ptr, 5 * sizeof(int) );</code>"
            },
            {
              "text": "<code>ptr += malloc( 5 * sizeof( int ) );</code>|||<code>ptr += malloc( 5 * sizeof( int ) );</code>"
            },
            {
              "text": "<code>realloc( ptr, 20);</code>|||<code>realloc( ptr, 20);</code>"
            },
            {
              "text": "<code>ptr = realloc( ptr, 20);</code>|||<code>ptr = realloc( ptr, 20);</code>"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Option C tries to ADD a pointer to a pointer. <code>malloc</code> returns a <code>void *</code>, and C has no <code>+</code> between two pointers — the compiler rejects it. The other four all compile: B and D ignore the return value (bad practice and a possible leak, but not an error), and 20 is simply 5 × sizeof(int) written out.</div><div class=\"ml-vi\">Phương án C cố CỘNG một con trỏ vào một con trỏ. <code>malloc</code> trả về <code>void *</code>, và C không có phép <code>+</code> giữa hai con trỏ — trình biên dịch từ chối. Bốn phương án còn lại đều biên dịch được: B và D bỏ qua giá trị trả về (thói quen xấu và có thể rò rỉ bộ nhớ nhưng không phải lỗi), còn 20 chính là 5 × sizeof(int) viết ra số.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following program?<pre><code>void func(int *p){\n    int j =11;\n    *p = j;\n}\nint main() {\n    int i = 1;\n    int *p = &amp;i;\n    func(p);\n    printf(&quot;%d,%d&quot;, i, *p);\n    getchar();\n    return 0;\n}</code></pre>|||Chương trình sau in ra gì?<pre><code>void func(int *p){\n    int j =11;\n    *p = j;\n}\nint main() {\n    int i = 1;\n    int *p = &amp;i;\n    func(p);\n    printf(&quot;%d,%d&quot;, i, *p);\n    getchar();\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "11,11|||11,11"
            },
            {
              "text": "1,1|||1,1"
            },
            {
              "text": "0,0|||0,0"
            },
            {
              "text": "0,1|||0,1"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">p holds the address of i, so <code>*p = j;</code> inside func writes 11 directly into i's memory — this is a REAL change visible after the function returns, because a pointer (address) was passed, not a copy of the value. Both <code>i</code> and <code>*p</code> refer to the same memory, so both print 11. (Verified by running the code.)</div><div class=\"ml-vi\">p giữ địa chỉ của i, nên <code>*p = j;</code> bên trong func ghi thẳng 11 vào vùng nhớ của i — đây là thay đổi THẬT SỰ và còn thấy được sau khi hàm kết thúc, vì một con trỏ (địa chỉ) được truyền chứ không phải bản sao giá trị. Cả <code>i</code> và <code>*p</code> đều trỏ tới cùng vùng nhớ nên đều in ra 11. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which sorting algorithm repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order?|||Thuật toán sắp xếp nào lặp đi lặp lại việc duyệt qua danh sách, so sánh CÁC PHẦN TỬ LIỀN KỀ và hoán đổi chúng nếu sai thứ tự?",
          "options": [
            {
              "text": "Bubble sort|||Bubble sort (nổi bọt)"
            },
            {
              "text": "Selection sort|||Selection sort (chọn)"
            },
            {
              "text": "Binary sort|||Binary sort"
            },
            {
              "text": "None of the others|||Không phải các đáp án trên"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">This is the textbook definition of BUBBLE SORT: each pass compares each pair of NEIGHBOURING elements and swaps them if out of order, letting the largest \"bubble up\" to the end. Selection sort instead picks the MINIMUM of the remaining elements each pass (no adjacent-swap pattern), and \"binary sort\" is not a standard sorting algorithm name.</div><div class=\"ml-vi\">Đây là định nghĩa kinh điển của BUBBLE SORT: mỗi lượt so sánh từng CẶP PHẦN TỬ LIỀN KỀ và hoán đổi nếu sai thứ tự, khiến phần tử lớn nhất dần \"nổi\" về cuối. Selection sort thì chọn phần tử NHỎ NHẤT trong các phần tử còn lại mỗi lượt (không có kiểu hoán đổi liền kề), còn \"binary sort\" không phải tên thuật toán sắp xếp chuẩn.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Consider the following array of integers: {8, 1, 2, 7, 9}. What will be the state of the array after one pass of selection sort?|||Cho mảng số nguyên: {8, 1, 2, 7, 9}. Trạng thái mảng sau MỘT lượt (pass) selection sort là gì?",
          "options": [
            {
              "text": "{1, 8, 2, 7, 9}|||{1, 8, 2, 7, 9}"
            },
            {
              "text": "{8, 1, 2, 7, 9}|||{8, 1, 2, 7, 9}"
            },
            {
              "text": "{1, 2, 8, 7, 9}|||{1, 2, 8, 7, 9}"
            },
            {
              "text": "{1, 2, 7, 8, 9}|||{1, 2, 7, 8, 9}"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">One pass of selection sort scans the WHOLE array to find the smallest element (1, at index 1) and swaps it into the first position. Only that single swap happens in one pass: 8 and 1 trade places, giving {1, 8, 2, 7, 9}. All later positions are untouched until the next pass.</div><div class=\"ml-vi\">Một lượt selection sort quét TOÀN BỘ mảng để tìm phần tử nhỏ nhất (1, ở chỉ số 1) rồi hoán đổi nó vào vị trí đầu tiên. Chỉ một phép hoán đổi duy nhất xảy ra trong một lượt: 8 và 1 đổi chỗ, cho ra {1, 8, 2, 7, 9}. Các vị trí sau chưa hề bị đụng tới cho tới lượt kế tiếp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The fopen function is used to open a file. Is the following true or false?<br>\"r\" - tells fopen you will be reading data from the file. If no such file exists, fopen will fail.|||Hàm fopen dùng để mở tệp. Phát biểu sau ĐÚNG hay SAI?<br>\"r\" - báo cho fopen biết bạn sẽ ĐỌC dữ liệu từ tệp. Nếu tệp không tồn tại, fopen sẽ thất bại.",
          "options": [
            {
              "text": "True|||Đúng"
            },
            {
              "text": "False|||Sai"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Mode <code>&quot;r&quot;</code> opens an EXISTING file for reading only — it never creates a new file. If the named file is not found, <code>fopen</code> returns <code>NULL</code> (failure), which is exactly why every real program must check the return value before using the FILE pointer. (Contrast with <code>&quot;w&quot;</code>, which creates the file if it does not exist.)</div><div class=\"ml-vi\">Chế độ <code>&quot;r&quot;</code> mở một tệp ĐÃ TỒN TẠI chỉ để đọc — nó không bao giờ tạo tệp mới. Nếu không tìm thấy tệp, <code>fopen</code> trả về <code>NULL</code> (thất bại), đó chính là lý do mọi chương trình thật sự đều phải kiểm tra giá trị trả về trước khi dùng con trỏ FILE. (Khác với <code>&quot;w&quot;</code>, chế độ này sẽ TẠO tệp nếu chưa có.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What functions to input strings? (Choose 2 answers)|||Những hàm nào dùng để NHẬP chuỗi? (Chọn 2 đáp án)",
          "options": [
            {
              "text": "scanf()|||scanf()"
            },
            {
              "text": "putc()|||putc()"
            },
            {
              "text": "gets()|||gets()"
            },
            {
              "text": "puts()|||puts()"
            },
            {
              "text": "getc()|||getc()"
            }
          ],
          "correctIndexes": [
            0,
            2
          ],
          "explanation": "<div class=\"ml-en\"><code>scanf(&quot;%s&quot;, ...)</code> and <code>gets()</code> both READ a string from standard input. <code>putc()</code> and <code>puts()</code> go the other way — they WRITE a character and a string respectively — and <code>getc()</code> reads only a SINGLE character, not a whole string.</div><div class=\"ml-vi\"><code>scanf(&quot;%s&quot;, ...)</code> và <code>gets()</code> đều ĐỌC một chuỗi từ đầu vào chuẩn. <code>putc()</code> và <code>puts()</code> làm chiều ngược lại — GHI một ký tự và một chuỗi — còn <code>getc()</code> chỉ đọc MỘT ký tự đơn, không phải cả chuỗi.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How can you initialize a character array in C?|||Làm sao khởi tạo một mảng ký tự trong C?",
          "options": [
            {
              "text": "<code>char arr[] = &quot;Hello&quot;;</code>|||<code>char arr[] = &quot;Hello&quot;;</code>"
            },
            {
              "text": "<code>char arr[] = [&#x27;H&#x27;, &#x27;e&#x27;, &#x27;l&#x27;, &#x27;l&#x27;, &#x27;o&#x27;,&#x27;/e&#x27;];</code>|||<code>char arr[] = [&#x27;H&#x27;, &#x27;e&#x27;, &#x27;l&#x27;, &#x27;l&#x27;, &#x27;o&#x27;,&#x27;/e&#x27;];</code>"
            },
            {
              "text": "<code>Char[] arr = &quot;Hello&quot;;</code>|||<code>Char[] arr = &quot;Hello&quot;;</code>"
            },
            {
              "text": "<code>Char[] arr = {&#x27;H&#x27;, &#x27;e&#x27;, &#x27;l&#x27;, &#x27;l&#x27;, &#x27;o&#x27;,&#x27;/0&#x27;};</code>|||<code>Char[] arr = {&#x27;H&#x27;, &#x27;e&#x27;, &#x27;l&#x27;, &#x27;l&#x27;, &#x27;o&#x27;,&#x27;/0&#x27;};</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>char arr[] = &quot;Hello&quot;;</code> is the standard, valid C syntax — it auto-sizes the array and appends the null terminator. The other options are invalid: C requires the lowercase keyword <code>char</code> (not <code>Char</code>, and never with <code>[]</code> between the type and the name — that is Java/C#-style syntax); array element lists must use curly braces <code>{ }</code>, not square brackets <code>[ ]</code>.</div><div class=\"ml-vi\"><code>char arr[] = &quot;Hello&quot;;</code> là cú pháp C hợp lệ, chuẩn — nó tự tính kích thước mảng và tự thêm ký tự kết thúc null. Các phương án còn lại đều sai: C yêu cầu từ khoá viết thường <code>char</code> (không phải <code>Char</code>, và không bao giờ có <code>[]</code> giữa kiểu và tên — đó là cú pháp kiểu Java/C#); danh sách phần tử mảng phải dùng ngoặc nhọn <code>{ }</code>, không phải ngoặc vuông <code>[ ]</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which function writes the character value of the argument c to the output stream referenced by fp?|||Hàm nào ghi giá trị ký tự của đối số c vào luồng xuất được tham chiếu bởi fp?",
          "options": [
            {
              "text": "<code>int fputc( int c, FILE *fp );</code>|||<code>int fputc( int c, FILE *fp );</code>"
            },
            {
              "text": "<code>int fputs( const char *s, FILE *fp );</code>|||<code>int fputs( const char *s, FILE *fp );</code>"
            },
            {
              "text": "<code>int fgetc( FILE * fp );</code>|||<code>int fgetc( FILE * fp );</code>"
            },
            {
              "text": "<code>char *fgets( char *buf, int n, FILE *fp );</code>|||<code>char *fgets( char *buf, int n, FILE *fp );</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fputc</code> writes exactly ONE character (its first argument <code>c</code>) to the stream <code>fp</code> — the description in the question is its literal definition. <code>fputs</code> writes a whole STRING, while <code>fgetc</code>/<code>fgets</code> go the opposite direction — they READ from the stream instead of writing to it.</div><div class=\"ml-vi\"><code>fputc</code> ghi đúng MỘT ký tự (đối số đầu <code>c</code>) vào luồng <code>fp</code> — mô tả trong câu hỏi chính là định nghĩa của nó. <code>fputs</code> ghi cả một CHUỖI, còn <code>fgetc</code>/<code>fgets</code> làm chiều ngược lại — chúng ĐỌC từ luồng thay vì ghi vào.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What function is used to find the length of a string in C?|||Hàm nào dùng để tìm ĐỘ DÀI của một chuỗi trong C?",
          "options": [
            {
              "text": "strlen()|||strlen()"
            },
            {
              "text": "lenstr()|||lenstr()"
            },
            {
              "text": "strnlen()|||strnlen()"
            },
            {
              "text": "strlength()|||strlength()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>strlen(s)</code> counts the characters in s up to (but not including) the terminating <code>&#x27;\\0&#x27;</code>. The other three names do not exist in the standard C library (note: <code>strnlen</code> does exist in POSIX/C11 Annex K with a bounded-length variant, but it is not the plain, universally available answer here).</div><div class=\"ml-vi\"><code>strlen(s)</code> đếm số ký tự trong s cho tới (không tính) ký tự kết thúc <code>&#x27;\\0&#x27;</code>. Ba tên còn lại không tồn tại trong thư viện chuẩn C (lưu ý: <code>strnlen</code> có tồn tại trong POSIX/C11 Annex K như một biến thể giới hạn độ dài, nhưng không phải đáp án phổ biến, có sẵn ở mọi nơi cho câu hỏi này).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>char words[4][11];\nstrcpy(words[0], &quot;apple&quot;);\nstrcat(words[0], &quot;juice&quot;);\nprintf(&quot;%s\\n&quot;, words[0]);</code></pre>|||Đoạn mã sau in ra gì?<pre><code>char words[4][11];\nstrcpy(words[0], &quot;apple&quot;);\nstrcat(words[0], &quot;juice&quot;);\nprintf(&quot;%s\\n&quot;, words[0]);</code></pre>",
          "options": [
            {
              "text": "applejuice|||applejuice"
            },
            {
              "text": "apple|||apple"
            },
            {
              "text": "juice|||juice"
            },
            {
              "text": "juiceapple|||juiceapple"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>strcpy</code> puts \"apple\" into words[0], then <code>strcat</code> APPENDS \"juice\" after it, giving \"applejuice\" (10 characters + terminator = 11, exactly the row size — it just fits). Order matters: strcat always appends to the FIRST argument, so \"juiceapple\" is impossible here. (Verified by running the code.)</div><div class=\"ml-vi\"><code>strcpy</code> đặt \"apple\" vào words[0], rồi <code>strcat</code> NỐI THÊM \"juice\" phía sau, được \"applejuice\" (10 ký tự + ký tự kết thúc = 11, vừa đúng kích thước mỗi dòng). Thứ tự quan trọng: strcat luôn nối vào đối số THỨ NHẤT nên \"juiceapple\" là không thể. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is a proper method of opening a file for writing as binary file?|||Cách nào ĐÚNG để mở một tệp để GHI dưới dạng tệp nhị phân (binary)?",
          "options": [
            {
              "text": "<code>FILE *f = fwrite( &quot;test.bin&quot;, &quot;b&quot; );</code>|||<code>FILE *f = fwrite( &quot;test.bin&quot;, &quot;b&quot; );</code>"
            },
            {
              "text": "<code>FILE *f = fopenb( &quot;test.bin&quot;, &quot;w&quot; );</code>|||<code>FILE *f = fopenb( &quot;test.bin&quot;, &quot;w&quot; );</code>"
            },
            {
              "text": "<code>FILE *f = fopen( &quot;test.bin&quot;, &quot;wb&quot; );</code>|||<code>FILE *f = fopen( &quot;test.bin&quot;, &quot;wb&quot; );</code>"
            },
            {
              "text": "<code>FILE *f = fwriteb( &quot;test.bin&quot; );</code>|||<code>FILE *f = fwriteb( &quot;test.bin&quot; );</code>"
            },
            {
              "text": "<code>FILE *f = fopen( &quot;test.bin&quot;, &quot;bw&quot; );</code>|||<code>FILE *f = fopen( &quot;test.bin&quot;, &quot;bw&quot; );</code>"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">Only <code>fopen</code> opens files — <code>fwrite</code> writes data to an ALREADY-open stream (wrong signature entirely), and <code>fopenb</code>/<code>fwriteb</code> are not real C functions. The standard mode string for \"write, binary\" is written with the base mode first: <code>&quot;wb&quot;</code> — that is the exact form defined by the C standard; <code>&quot;bw&quot;</code> reverses the canonical order and is not one of the standard's recognised mode strings.</div><div class=\"ml-vi\">Chỉ <code>fopen</code> mới mở tệp — <code>fwrite</code> ghi dữ liệu vào một luồng ĐÃ mở sẵn (chữ ký hàm hoàn toàn khác), còn <code>fopenb</code>/<code>fwriteb</code> không phải hàm C có thật. Chuỗi chế độ chuẩn cho \"ghi, nhị phân\" viết với ký tự chế độ gốc trước: <code>&quot;wb&quot;</code> — đúng dạng chuẩn C quy định; <code>&quot;bw&quot;</code> đảo ngược thứ tự chuẩn và không phải một trong các chuỗi chế độ được chuẩn công nhận.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the maximum size of a double variable?|||Kích thước của một biến double là bao nhiêu?",
          "options": [
            {
              "text": "8 bytes|||8 byte"
            },
            {
              "text": "4 bytes|||4 byte"
            },
            {
              "text": "2 bytes|||2 byte"
            },
            {
              "text": "16 bytes|||16 byte"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>double</code> is the double-precision floating-point type, universally implemented as 8 bytes (64 bits: 1 sign + 11 exponent + 52 mantissa bits under IEEE 754). <code>float</code> is 4 bytes and <code>long double</code> can be larger (often 16 on some platforms), but plain double is 8.</div><div class=\"ml-vi\"><code>double</code> là kiểu số thực dấu phẩy động độ chính xác kép, hầu như mọi nơi triển khai là 8 byte (64 bit: 1 bit dấu + 11 bit mũ + 52 bit định trị theo IEEE 754). <code>float</code> là 4 byte và <code>long double</code> có thể lớn hơn (thường 16 byte ở một số nền tảng), nhưng double thường là 8 byte.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result of the expression sizeof(int) in Windows?|||Kết quả của biểu thức sizeof(int) trên Windows là bao nhiêu?",
          "options": [
            {
              "text": "4|||4"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "8|||8"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>int</code> is 4 bytes (32 bits) on Windows in BOTH the 32-bit and 64-bit data models (Windows uses the LLP64 model, where only pointers and <code>long long</code> grow to 64-bit — plain <code>int</code> stays 4 bytes either way).</div><div class=\"ml-vi\"><code>int</code> chiếm 4 byte (32 bit) trên Windows ở CẢ mô hình 32-bit lẫn 64-bit (Windows dùng mô hình LLP64, trong đó chỉ con trỏ và <code>long long</code> mới lớn lên 64-bit — còn <code>int</code> thường vẫn giữ nguyên 4 byte).</div>"
        }
      ]
    },
    {
      "kind": "FE",
      "code": "FE-D7",
      "source": "REAL",
      "sortOrder": 6,
      "title": "Đề 7 — SU25 Retake Exam|||Đề 7 — Thi lại Hè 2025",
      "description": "PRF192 real FE multiple-choice paper (Summer 2025 retake), transcribed from the exam images; answers reasoned and code-verified here. (49 questions)|||Đề trắc nghiệm FE thật môn PRF192 (kỳ Hè 2025, thi lại), chép từ ảnh đề; đáp án được suy luận và chạy thử mã để kiểm chứng. (49 câu)",
      "durationMinutes": 60,
      "totalPoints": 10,
      "passMark": 4,
      "shuffleQuestions": true,
      "shuffleOptions": false,
      "isPublished": true,
      "instructions": "<div class=\"ml-en\"><p>Choose the best answer for each question. Some questions show C source code — read it carefully, especially operator precedence, integer division and where a loop body actually ends. You can flag questions and come back. The timer auto-submits when it ends.</p></div><div class=\"ml-vi\"><p>Chọn đáp án đúng nhất cho mỗi câu. Một số câu có mã nguồn C — đọc kỹ, nhất là thứ tự ưu tiên toán tử, phép chia nguyên và chỗ thân vòng lặp thực sự kết thúc. Bạn có thể đánh dấu câu để quay lại. Hết giờ hệ thống tự nộp.</p></div>",
      "questions": [
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Who is the inventor of the C programming language?|||Ai là người phát minh ra ngôn ngữ lập trình C?",
          "options": [
            {
              "text": "Dennis Ritchie|||Dennis Ritchie"
            },
            {
              "text": "Bjarne Stroustrup|||Bjarne Stroustrup"
            },
            {
              "text": "Brian Kernighan|||Brian Kernighan"
            },
            {
              "text": "Niklaus Wirth|||Niklaus Wirth"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Dennis Ritchie created C at Bell Labs in the early 1970s. Bjarne Stroustrup created C++ (built on top of C), Brian Kernighan co-authored the famous K&R C book but did not invent the language, and Niklaus Wirth created Pascal.</div><div class=\"ml-vi\">Dennis Ritchie tạo ra C tại Bell Labs vào đầu thập niên 1970. Bjarne Stroustrup tạo ra C++ (xây trên nền C), Brian Kernighan đồng tác giả cuốn sách K&R C nổi tiếng nhưng không phải người phát minh ngôn ngữ, còn Niklaus Wirth tạo ra Pascal.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "When a C program compiles without any errors or warnings, it means that the syntax of the program is correct, and the compiler successfully translates the code into machine-readable instructions. However, a program can still produce incorrect results if there are ________ in the code.|||Khi một chương trình C biên dịch không lỗi và không cảnh báo, nghĩa là cú pháp chương trình đúng và trình biên dịch đã dịch thành công mã sang chỉ thị máy. Tuy nhiên chương trình vẫn có thể cho kết quả SAI nếu trong mã có ________.",
          "options": [
            {
              "text": "compilation errors|||lỗi biên dịch"
            },
            {
              "text": "runtime errors|||lỗi khi chạy (runtime)"
            },
            {
              "text": "logic or semantic errors|||lỗi logic hoặc lỗi ngữ nghĩa"
            },
            {
              "text": "interpreter errors|||lỗi thông dịch"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">The premise says compilation succeeded, so A is ruled out by the question itself. Runtime errors would crash the program rather than silently give a wrong answer, and C has no interpreter. A logic/semantic error means the code is valid C but does the wrong thing.</div><div class=\"ml-vi\">Đề đã nói biên dịch thành công nên A bị loại ngay. Lỗi runtime sẽ làm chương trình sập chứ không âm thầm cho kết quả sai, còn C không có trình thông dịch. Lỗi logic/ngữ nghĩa nghĩa là mã vẫn hợp lệ nhưng làm SAI việc.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "How does compilation differ from interpretation in the context of C programming language?|||Biên dịch (compilation) khác thông dịch (interpretation) như thế nào trong ngữ cảnh ngôn ngữ C?",
          "options": [
            {
              "text": "Compilation involves converting source code to machine code, while interpretation involves executing code line by line.|||Biên dịch là chuyển mã nguồn thành mã máy, còn thông dịch là thực thi mã theo từng dòng."
            },
            {
              "text": "Compilation and interpretation are two terms that are used interchangeably.|||Biên dịch và thông dịch là hai thuật ngữ dùng thay thế cho nhau."
            },
            {
              "text": "Algorithm is another term for interpretation in programming languages.|||Thuật toán là một tên gọi khác của thông dịch trong các ngôn ngữ lập trình."
            },
            {
              "text": "IDE tools are responsible for both compilation and interpretation processes.|||Công cụ IDE chịu trách nhiệm cho cả hai quá trình biên dịch và thông dịch."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A compiler translates the WHOLE source file into machine code once, producing an executable — this is how C works. An interpreter reads and executes the source line by line every time it runs (Python, JavaScript). They are clearly different, so B is false; C confuses \"algorithm\" with a translation process; an IDE merely INVOKES the compiler.</div><div class=\"ml-vi\">Trình biên dịch dịch TOÀN BỘ mã nguồn thành mã máy một lần, tạo ra file thực thi — C hoạt động như vậy. Trình thông dịch đọc và thực thi mã theo từng dòng mỗi lần chạy (Python, JavaScript). Hai quá trình rõ ràng khác nhau nên B sai; C nhầm \"thuật toán\" với quá trình dịch; IDE chỉ GỌI trình biên dịch.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What translates a C source file into machine language so that the computer can execute it?|||Cái gì dịch tệp mã nguồn C sang ngôn ngữ máy để máy tính thực thi được?",
          "options": [
            {
              "text": "A compiler|||Trình biên dịch (compiler)"
            },
            {
              "text": "A text editor|||Trình soạn thảo văn bản"
            },
            {
              "text": "A file|||Một tệp"
            },
            {
              "text": "A program|||Một chương trình"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The compiler (gcc, clang, …) performs the translation. A text editor only lets you type the code; \"a file\" and \"a program\" are far too vague to be the answer.</div><div class=\"ml-vi\">Trình biên dịch (gcc, clang, …) thực hiện việc dịch. Trình soạn thảo chỉ giúp bạn gõ mã; \"một tệp\" và \"một chương trình\" quá chung chung để là đáp án.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Values used to describe information in programming are typically referred to as \"________.\"|||Các giá trị dùng để mô tả thông tin trong lập trình thường được gọi là \"________.\"",
          "options": [
            {
              "text": "Data|||Dữ liệu (Data)"
            },
            {
              "text": "Information|||Thông tin (Information)"
            },
            {
              "text": "Algorithm|||Thuật toán (Algorithm)"
            },
            {
              "text": "Computer program|||Chương trình máy tính"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">In programming, the raw values a program works with (numbers, characters, …) are called data. \"Information\" is the meaning derived from processed data, an algorithm is a set of steps, and a program is the code itself — none of those are the term for the raw values.</div><div class=\"ml-vi\">Trong lập trình, các giá trị thô mà chương trình xử lý (số, ký tự, …) được gọi là dữ liệu (data). \"Thông tin\" là ý nghĩa rút ra từ dữ liệu đã xử lý, thuật toán là tập hợp các bước, còn chương trình là chính đoạn mã — không cái nào là tên gọi cho các giá trị thô.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the purpose of the sizeof operator in C?|||Toán tử sizeof trong C dùng để làm gì?",
          "options": [
            {
              "text": "It returns the size of a variable in bytes|||Trả về kích thước của một biến tính bằng byte"
            },
            {
              "text": "It returns the value of a variable|||Trả về giá trị của một biến"
            },
            {
              "text": "It declares the size of an array|||Khai báo kích thước của một mảng"
            },
            {
              "text": "It calculates the sum of two numbers|||Tính tổng của hai số"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>sizeof</code> yields the number of bytes an object or type occupies, e.g. <code>sizeof(int)</code> is typically 4. It does not read the variable's value, declare an array size, or do arithmetic on two numbers.</div><div class=\"ml-vi\"><code>sizeof</code> cho biết số byte mà một đối tượng hoặc kiểu chiếm, ví dụ <code>sizeof(int)</code> thường là 4. Nó không đọc giá trị của biến, không khai báo kích thước mảng, và không tính tổng hai số.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following operators has the highest priority?|||Toán tử nào sau đây có ĐỘ ƯU TIÊN cao nhất?",
          "options": [
            {
              "text": "<code>++</code>|||<code>++</code>"
            },
            {
              "text": "<code>+=</code>|||<code>+=</code>"
            },
            {
              "text": "<code>*</code>|||<code>*</code>"
            },
            {
              "text": "<code>+</code>|||<code>+</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Precedence from highest to lowest here: unary <code>++</code> binds tightest (right after primary expressions), then multiplicative <code>*</code>, then additive <code>+</code>, and finally the assignment operator <code>+=</code> binds loosest of the four.</div><div class=\"ml-vi\">Độ ưu tiên từ cao xuống thấp ở đây: <code>++</code> (một ngôi) chặt nhất (chỉ sau biểu thức sơ cấp), rồi đến <code>*</code> (nhân), rồi <code>+</code> (cộng), và cuối cùng toán tử gán <code>+=</code> lỏng nhất trong bốn phương án.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Given the following code snippet:<pre><code>#include &lt;stdio.h&gt;\n#define MONTHS_IN_YEAR 12\nint main() {\n    const int WORKING_DAYS = 22;\n    printf(&quot;%d &quot;, MONTHS_IN_YEAR);\n    printf(&quot;%d&quot;, WORKING_DAYS);\n    return 0;\n}</code></pre>Choose the correct statement:|||Cho đoạn mã sau:<pre><code>#include &lt;stdio.h&gt;\n#define MONTHS_IN_YEAR 12\nint main() {\n    const int WORKING_DAYS = 22;\n    printf(&quot;%d &quot;, MONTHS_IN_YEAR);\n    printf(&quot;%d&quot;, WORKING_DAYS);\n    return 0;\n}</code></pre>Chọn phát biểu ĐÚNG:",
          "options": [
            {
              "text": "The output will be: 12 22|||Kết quả in ra là: 12 22"
            },
            {
              "text": "No output|||Không có kết quả in ra"
            },
            {
              "text": "Compile error|||Lỗi biên dịch"
            },
            {
              "text": "Runtime error|||Lỗi khi chạy"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>MONTHS_IN_YEAR</code> is a preprocessor macro that textually becomes 12 before compilation, and <code>WORKING_DAYS</code> is a normal <code>const int</code> (read-only, but still a value you can print). Both printf calls are valid, so the program compiles and prints \"12 22\". (Verified by running the code.)</div><div class=\"ml-vi\"><code>MONTHS_IN_YEAR</code> là macro tiền xử lý, được thay bằng 12 ngay trước khi biên dịch, còn <code>WORKING_DAYS</code> là <code>const int</code> bình thường (chỉ đọc nhưng vẫn in được). Cả hai lệnh printf đều hợp lệ nên chương trình biên dịch được và in \"12 22\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result of the statement <code>strcmp(&quot;abcdef&quot;,&quot;abdc&quot;)</code>?|||Kết quả của câu lệnh <code>strcmp(&quot;abcdef&quot;,&quot;abdc&quot;)</code> là gì?",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "-1|||-1"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\">strcmp compares character by character: 'a'='a', 'b'='b', then 'c' (99) vs 'd' (100) — the first string's character is SMALLER, so strcmp returns a negative value, -1 among the given options. (Verified by running the code.)</div><div class=\"ml-vi\">strcmp so sánh từng ký tự: 'a'='a', 'b'='b', rồi 'c' (99) so với 'd' (100) — ký tự của chuỗi đầu NHỎ HƠN nên strcmp trả về giá trị âm, -1 trong các phương án đã cho. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The <code>strcmp(S1, S2)</code> will return ____ even if the value of S1 is greater than the value of S2.|||Hàm <code>strcmp(S1, S2)</code> sẽ trả về ____ ngay cả khi giá trị của S1 lớn hơn giá trị của S2.",
          "options": [
            {
              "text": "Positive integer|||Số nguyên dương"
            },
            {
              "text": "Negative integer|||Số nguyên âm"
            },
            {
              "text": "Null|||Null"
            },
            {
              "text": "-1|||-1"
            },
            {
              "text": "0|||0"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">strcmp compares strings LEXICOGRAPHICALLY by character code, not by \"value\" in the everyday sense — so even when S1 would seem \"greater\" by some other measure, strcmp can still report S1 as the smaller string and return a negative integer (the exact negative value is implementation-defined, not guaranteed to be exactly -1).</div><div class=\"ml-vi\">strcmp so sánh chuỗi theo THỨ TỰ TỪ ĐIỂN dựa trên mã ký tự, không theo \"giá trị\" thông thường — nên dù S1 có vẻ \"lớn hơn\" theo cách hiểu khác, strcmp vẫn có thể coi S1 nhỏ hơn và trả về số nguyên âm (giá trị âm cụ thể tuỳ cài đặt, không chắc chắn là đúng -1).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>#include &lt;stdio.h&gt;\nint x = 9;\nvoid someFunction() {\n    int x = 8;\n    printf(&quot;%d &quot;, x);\n}\nint main() {\n    someFunction();\n    printf(&quot;%d&quot;, x);\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint x = 9;\nvoid someFunction() {\n    int x = 8;\n    printf(&quot;%d &quot;, x);\n}\nint main() {\n    someFunction();\n    printf(&quot;%d&quot;, x);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "8 9|||8 9"
            },
            {
              "text": "9 8|||9 8"
            },
            {
              "text": "8 8|||8 8"
            },
            {
              "text": "9 9|||9 9"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Inside someFunction the LOCAL x = 8 shadows the global x, so it prints 8. The local variable dies when the function returns, so main sees the global again and prints 9. Output: \"8 9\". (Verified by running the code.)</div><div class=\"ml-vi\">Bên trong someFunction, biến CỤC BỘ x = 8 che khuất biến toàn cục nên in ra 8. Biến cục bộ mất khi hàm kết thúc, main lại thấy biến toàn cục nên in 9. Kết quả: \"8 9\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The <code>^</code> operator in the C programming language is used to______|||Toán tử <code>^</code> trong ngôn ngữ C dùng để______",
          "options": [
            {
              "text": "XOR two bit sequences.|||XOR hai dãy bit."
            },
            {
              "text": "OR two bit sequences.|||OR hai dãy bit."
            },
            {
              "text": "AND two bit sequences.|||AND hai dãy bit."
            },
            {
              "text": "SHIFT UP a bit sequences.|||DỊCH LÊN một dãy bit."
            },
            {
              "text": "NOT a bit sequences.|||NOT (đảo) một dãy bit."
            },
            {
              "text": "Calculate the exponential value, for example 2^3 = 8.|||Tính giá trị luỹ thừa, ví dụ 2^3 = 8."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">In C, <code>^</code> is the bitwise XOR operator — it does NOT mean exponentiation (that trips up many beginners coming from math or other languages). OR is <code>|</code>, AND is <code>&amp;</code>, shifting uses <code>&lt;&lt;</code>/<code>&gt;&gt;</code>, and NOT is the unary <code>~</code>.</div><div class=\"ml-vi\">Trong C, <code>^</code> là toán tử XOR theo bit — KHÔNG phải phép luỹ thừa (đây là bẫy quen thuộc với người quen Toán hoặc ngôn ngữ khác). OR là <code>|</code>, AND là <code>&amp;</code>, dịch bit dùng <code>&lt;&lt;</code>/<code>&gt;&gt;</code>, còn NOT là toán tử một ngôi <code>~</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "In C, what is the purpose of <code>|</code> operator?|||Trong C, toán tử <code>|</code> dùng để làm gì?",
          "options": [
            {
              "text": "It is a bitwise operator OR|||Là toán tử BIT OR"
            },
            {
              "text": "It is a logical operator AND|||Là toán tử LOGIC AND"
            },
            {
              "text": "It is a bitwise operator AND|||Là toán tử BIT AND"
            },
            {
              "text": "It is a logical operator OR|||Là toán tử LOGIC OR"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Watch the doubling: one <code>|</code> is bitwise OR (works bit by bit on the whole value), while two <code>||</code> is logical OR (works on true/false). Likewise <code>&amp;</code> is bitwise AND and <code>&amp;&amp;</code> is logical AND.</div><div class=\"ml-vi\">Chú ý số ký tự: một dấu <code>|</code> là OR theo BIT (tác động từng bit của giá trị), còn hai dấu <code>||</code> là OR LOGIC (tác động trên đúng/sai). Tương tự <code>&amp;</code> là AND theo bit và <code>&amp;&amp;</code> là AND logic.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n   int x = 0;\n   if (x == 0)\n       printf(&quot;Hi&quot;);\n   else\n       printf(&quot;How are you&quot;);\n       printf(&quot;Hello&quot;);\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n   int x = 0;\n   if (x == 0)\n       printf(&quot;Hi&quot;);\n   else\n       printf(&quot;How are you&quot;);\n       printf(&quot;Hello&quot;);\n}</code></pre>",
          "options": [
            {
              "text": "Hi|||Hi"
            },
            {
              "text": "How are you|||How are you"
            },
            {
              "text": "Hello|||Hello"
            },
            {
              "text": "HiHello|||HiHello"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">Without braces, an <code>if/else</code> only controls the SINGLE statement right after it. So <code>printf(&quot;Hello&quot;);</code> is NOT part of the else branch — it is a separate statement that always runs. Since x == 0, the if-branch prints \"Hi\", then the unconditional line prints \"Hello\" — giving \"HiHello\". (Verified by running the code.)</div><div class=\"ml-vi\">Khi không có ngoặc nhọn, <code>if/else</code> chỉ điều khiển ĐÚNG MỘT câu lệnh ngay sau nó. Vì vậy <code>printf(&quot;Hello&quot;);</code> KHÔNG thuộc nhánh else — nó là câu lệnh độc lập luôn chạy. Vì x == 0 nên nhánh if in \"Hi\", rồi dòng không điều kiện in \"Hello\" — cho ra \"HiHello\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of these is NOT a relational or logical operator?|||Toán tử nào KHÔNG phải toán tử quan hệ hay toán tử logic?",
          "options": [
            {
              "text": "<code>=</code>|||<code>=</code>"
            },
            {
              "text": "<code>||</code>|||<code>||</code>"
            },
            {
              "text": "<code>==</code>|||<code>==</code>"
            },
            {
              "text": "<code>!=</code>|||<code>!=</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A single <code>=</code> is the ASSIGNMENT operator — it stores a value. The comparison for equality is the double <code>==</code>. Mixing them up is the classic bug <code>if (x = 5)</code>, which assigns 5 and is always true.</div><div class=\"ml-vi\">Một dấu <code>=</code> là toán tử GÁN — nó lưu giá trị. Toán tử so sánh bằng là hai dấu <code>==</code>. Nhầm hai thứ này chính là lỗi kinh điển <code>if (x = 5)</code>, vốn gán 5 và luôn đúng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Choose the best comment about the output of the following C code:<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n   int i = 0;\n   while (i &lt; 5)\n   {\n       i++;\n       printf(&quot;Hi-&quot;);\n       while (i &lt; 4)\n       {\n           i++;\n           printf(&quot;Hello-&quot;);\n       }\n   }\n}</code></pre>|||Chọn nhận xét ĐÚNG nhất về kết quả của đoạn mã C sau:<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n   int i = 0;\n   while (i &lt; 5)\n   {\n       i++;\n       printf(&quot;Hi-&quot;);\n       while (i &lt; 4)\n       {\n           i++;\n           printf(&quot;Hello-&quot;);\n       }\n   }\n}</code></pre>",
          "options": [
            {
              "text": "Hi-Hi-Hi-Hi-Hello-Hello-Hello-Hi-|||Hi-Hi-Hi-Hi-Hello-Hello-Hello-Hi-"
            },
            {
              "text": "Hi-Hi-Hi-Hi-Hi-Hello-Hello-Hello-|||Hi-Hi-Hi-Hi-Hi-Hello-Hello-Hello-"
            },
            {
              "text": "Hi-Hello-Hello-Hello-Hello-Hi-|||Hi-Hello-Hello-Hello-Hello-Hi-"
            },
            {
              "text": "Hi-Hello-Hello-Hello-Hi-|||Hi-Hello-Hello-Hello-Hi-"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">Outer loop pass 1: i=0→1, print \"Hi-\"; inner loop runs while i&lt;4: i=1→2 \"Hello-\", i=2→3 \"Hello-\", i=3→4 \"Hello-\", now i=4 stops inner. Outer checks i&lt;5 (4&lt;5 true): i=4→5, print \"Hi-\"; inner loop i&lt;4 is false (5), skipped. Outer checks i&lt;5 (5&lt;5 false), stop. Result: \"Hi-Hello-Hello-Hello-Hi-\".</div><div class=\"ml-vi\">Vòng ngoài lượt 1: i=0→1, in \"Hi-\"; vòng trong chạy khi i&lt;4: i=1→2 \"Hello-\", i=2→3 \"Hello-\", i=3→4 \"Hello-\", i=4 dừng vòng trong. Vòng ngoài kiểm i&lt;5 (4&lt;5 đúng): i=4→5, in \"Hi-\"; vòng trong i&lt;4 sai (5) nên bỏ qua. Vòng ngoài kiểm i&lt;5 (5&lt;5 sai), dừng. Kết quả: \"Hi-Hello-Hello-Hello-Hi-\".</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result displayed on the screen of the following program?<pre><code>#include&lt;stdio.h&gt;\n#include&lt;ctype.h&gt;\nint main()\n{\n   char a[] = &quot;hello world&quot;;\n   int i = 0;\n   while (!isspace(a[i]))\n       i++;\n   printf(&quot;%d, %c&quot;, i, a[i-1]);\n   return 0;\n}</code></pre>|||Chương trình sau in ra gì trên màn hình?<pre><code>#include&lt;stdio.h&gt;\n#include&lt;ctype.h&gt;\nint main()\n{\n   char a[] = &quot;hello world&quot;;\n   int i = 0;\n   while (!isspace(a[i]))\n       i++;\n   printf(&quot;%d, %c&quot;, i, a[i-1]);\n   return 0;\n}</code></pre>",
          "options": [
            {
              "text": "0, h|||0, h"
            },
            {
              "text": "5, o|||5, o"
            },
            {
              "text": "5, |||5, "
            },
            {
              "text": "5, w|||5, w"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><code>isspace</code> stops the loop at the first whitespace character. \"hello world\" has its space at index 5, so the loop advances i from 0 to 5 and stops (5 is NOT incremented past the space). Then <code>a[i-1]</code> = <code>a[4]</code> = 'o' (the last letter of \"hello\"). Output: \"5, o\". (Verified by running the code.)</div><div class=\"ml-vi\"><code>isspace</code> dừng vòng lặp ở ký tự khoảng trắng đầu tiên. \"hello world\" có dấu cách ở vị trí 5, nên i tăng dần từ 0 đến 5 rồi dừng (không tăng qua dấu cách). Rồi <code>a[i-1]</code> = <code>a[4]</code> = 'o' (chữ cuối của \"hello\"). Kết quả: \"5, o\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    int a=70,b=90,c=80;\n    if(a!=b){\n        a-=b; c/=10;\n    }\n    else\n        a+=c;\n    printf(&quot;%d;%d;%d&quot;,a,b,c);\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì khi chạy?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    int a=70,b=90,c=80;\n    if(a!=b){\n        a-=b; c/=10;\n    }\n    else\n        a+=c;\n    printf(&quot;%d;%d;%d&quot;,a,b,c);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "-20;90;8|||-20;90;8"
            },
            {
              "text": "70;90;80|||70;90;80"
            },
            {
              "text": "150;80;8|||150;80;8"
            },
            {
              "text": "150;90;80|||150;90;80"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">a (70) != b (90) is TRUE, so the if-block runs: <code>a -= b</code> gives a = 70-90 = -20, and <code>c /= 10</code> gives c = 80/10 = 8. b is never touched. Output: -20;90;8. (Verified by running the code.)</div><div class=\"ml-vi\">a (70) != b (90) là ĐÚNG nên khối if chạy: <code>a -= b</code> cho a = 70-90 = -20, và <code>c /= 10</code> cho c = 80/10 = 8. b không hề bị đổi. Kết quả: -20;90;8. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following about the switch case statement is true?|||Phát biểu nào sau đây về câu lệnh switch case là ĐÚNG?",
          "options": [
            {
              "text": "It can only be used with integer or character type expressions.|||Nó chỉ có thể dùng với biểu thức kiểu số nguyên hoặc ký tự."
            },
            {
              "text": "It can be used with any data type.|||Nó có thể dùng với bất kỳ kiểu dữ liệu nào."
            },
            {
              "text": "It can only be used in functions.|||Nó chỉ có thể dùng bên trong hàm."
            },
            {
              "text": "It can only have one case statement inside.|||Nó chỉ được có một câu lệnh case bên trong."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C's <code>switch</code> only accepts an integer-family expression (int, char, enum — char is promoted to int). It CANNOT switch on float/double or strings, so B is false. It can appear anywhere a statement can (not only inside functions — though top-level code is inside main/functions in practice), and it commonly has MANY case labels, so C and D are false.</div><div class=\"ml-vi\">Câu lệnh <code>switch</code> trong C chỉ chấp nhận biểu thức thuộc họ số nguyên (int, char, enum — char được thăng cấp thành int). KHÔNG thể switch trên float/double hay chuỗi nên B sai. Nó có thể xuất hiện ở bất cứ đâu có thể đặt câu lệnh, và thường có RẤT NHIỀU nhãn case nên C và D sai.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the purpose of an if-else statement in programming?|||Mục đích của câu lệnh if-else trong lập trình là gì?",
          "options": [
            {
              "text": "It is used to decide whether the part of the code will be executed or not based on the specified condition.|||Dùng để quyết định một phần mã có được thực thi hay không dựa trên điều kiện đã cho."
            },
            {
              "text": "It allows you to repeat a block of code a specified number of times.|||Cho phép lặp lại một khối mã một số lần xác định."
            },
            {
              "text": "It is used to define a function in a programming language.|||Dùng để định nghĩa một hàm trong ngôn ngữ lập trình."
            },
            {
              "text": "It is used to declare variables and assign values to them.|||Dùng để khai báo biến và gán giá trị cho chúng."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">if-else is a CONDITIONAL (branching) construct: it picks one of two paths based on a true/false condition. Repeating code a fixed number of times is what loops (for/while) do; defining a function uses a function header; declaring variables is a separate declaration statement.</div><div class=\"ml-vi\">if-else là cấu trúc RẼ NHÁNH (điều kiện): nó chọn một trong hai đường đi dựa trên điều kiện đúng/sai. Lặp lại mã một số lần cố định là việc của vòng lặp (for/while); định nghĩa hàm dùng phần khai báo hàm; khai báo biến là một câu lệnh khai báo riêng.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the C program?<pre><code>int a = 5;\nprintf(&quot;%dha&quot;+2,a);</code></pre>|||Chương trình C sau in ra gì?<pre><code>int a = 5;\nprintf(&quot;%dha&quot;+2,a);</code></pre>",
          "options": [
            {
              "text": "5ha|||5ha"
            },
            {
              "text": "ha|||ha"
            },
            {
              "text": "dha|||dha"
            },
            {
              "text": "7|||7"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">A string literal is really a <code>char*</code> pointing at its first character, so <code>&quot;%dha&quot; + 2</code> is pointer arithmetic: it points 2 characters INTO the literal, past <code>%d</code>, landing at \"ha\". printf then just prints that plain string \"ha\" — there is no <code>%d</code> left in it, so the extra argument <code>a</code> is simply ignored. (Verified by running the code.)</div><div class=\"ml-vi\">Chuỗi hằng thực chất là <code>char*</code> trỏ tới ký tự đầu, nên <code>&quot;%dha&quot; + 2</code> là phép cộng con trỏ: trỏ vào SÂU 2 ký tự trong chuỗi, vượt qua <code>%d</code>, rơi vào \"ha\". printf chỉ in chuỗi thường \"ha\" đó — không còn <code>%d</code> nào nên đối số thừa <code>a</code> bị bỏ qua. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the C program?<pre><code>int i = 5, j = 8;\nwhile(++i &lt; --j)\n    printf(&quot;loop&quot;);</code></pre>|||Chương trình C sau in ra gì?<pre><code>int i = 5, j = 8;\nwhile(++i &lt; --j)\n    printf(&quot;loop&quot;);</code></pre>",
          "options": [
            {
              "text": "loop|||loop"
            },
            {
              "text": "Infinite loop|||Infinite loop"
            },
            {
              "text": "loop loop loop|||loop loop loop"
            },
            {
              "text": "loop loop|||loop loop"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Both operators are PRE, so they change the variable before comparing. Pass 1: ++i makes i=6, --j makes j=7; 6&lt;7 is true, print \"loop\". Pass 2: ++i makes i=7, --j makes j=6; 7&lt;6 is false, loop stops. Printed exactly once. (Verified by running the code.)</div><div class=\"ml-vi\">Cả hai toán tử đều là TIỀN tố nên thay đổi biến trước khi so sánh. Lượt 1: ++i làm i=6, --j làm j=7; 6&lt;7 đúng, in \"loop\". Lượt 2: ++i làm i=7, --j làm j=6; 7&lt;6 sai, vòng lặp dừng. Chỉ in đúng một lần. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output when the sample code below is executed?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    int x=10,i;\n    for(i=0;i&lt;x;i+=3){\n        printf(&quot;One&quot;);\n        continue;\n        printf(&quot;Two&quot;);\n    }\n    return 0;\n}</code></pre>|||Đoạn mã sau in ra gì khi chạy?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    int x=10,i;\n    for(i=0;i&lt;x;i+=3){\n        printf(&quot;One&quot;);\n        continue;\n        printf(&quot;Two&quot;);\n    }\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "OneOneOneOne|||OneOneOneOne"
            },
            {
              "text": "OneTwoOneOne|||OneTwoOneOne"
            },
            {
              "text": "OneTwoTwoTwo|||OneTwoTwoTwo"
            },
            {
              "text": "TwoTwoTwoOne|||TwoTwoTwoOne"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">i takes 0, 3, 6, 9 (four iterations; the next value 12 fails i&lt;10). Every iteration prints \"One\", then hits <code>continue</code> which jumps straight to the next loop iteration — the <code>printf(&quot;Two&quot;)</code> right after it is NEVER reached. Result: \"OneOneOneOne\". (Verified by running the code.)</div><div class=\"ml-vi\">i nhận các giá trị 0, 3, 6, 9 (bốn lượt; giá trị kế tiếp 12 không thoả i&lt;10). Mỗi lượt in \"One\" rồi gặp <code>continue</code> nhảy thẳng sang lượt lặp kế — dòng <code>printf(&quot;Two&quot;)</code> ngay sau đó KHÔNG BAO GIỜ chạy tới. Kết quả: \"OneOneOneOne\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Consider the following program. What will be printed to the screen?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    char i, j;\n    for (i = &#x27;A&#x27;; i &lt; &#x27;E&#x27;; i++)\n    {\n        for (j = &#x27;A&#x27;; j &lt;= i; j++)\n        {\n            printf(&quot;%c&quot;, i);\n        }\n        printf(&quot;\\n&quot;);\n    }\n    return 0;\n}</code></pre>|||Xem chương trình sau. Kết quả in ra màn hình là gì?<pre><code>#include&lt;stdio.h&gt;\nint main()\n{\n    char i, j;\n    for (i = &#x27;A&#x27;; i &lt; &#x27;E&#x27;; i++)\n    {\n        for (j = &#x27;A&#x27;; j &lt;= i; j++)\n        {\n            printf(&quot;%c&quot;, i);\n        }\n        printf(&quot;\\n&quot;);\n    }\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "A\nBB\nCCC\nDDDD\nEEEEE|||A\nBB\nCCC\nDDDD\nEEEEE"
            },
            {
              "text": "AAAAA\nBBBB\nCCC\nDD\nE|||AAAAA\nBBBB\nCCC\nDD\nE"
            },
            {
              "text": "A\nAB\nABC\nABCD\nABCDE|||A\nAB\nABC\nABCD\nABCDE"
            },
            {
              "text": "A\nAA\nAAA\nAAAA\nAAAAA|||A\nAA\nAAA\nAAAA\nAAAAA"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Each outer row prints the CURRENT i, repeated (i - 'A' + 1) times: row 'A' → \"A\" (1×), row 'B' → \"BB\" (2×), row 'C' → \"CCC\" (3×), row 'D' → \"DDDD\" (4×). Only option A follows this exact growing-repeated-letter pattern. (Note: the loop condition <code>i &lt; &#x27;E&#x27;</code> actually stops after row D — running the code gives only 4 rows, so option A's 5th row \"EEEEE\" does not really print; A is still the intended answer since it is the only option matching the pattern of the first 4 rows.)</div><div class=\"ml-vi\">Mỗi hàng ngoài in ký tự i HIỆN TẠI, lặp lại (i - 'A' + 1) lần: hàng 'A' → \"A\" (1 lần), hàng 'B' → \"BB\" (2 lần), hàng 'C' → \"CCC\" (3 lần), hàng 'D' → \"DDDD\" (4 lần). Chỉ phương án A theo đúng quy luật lặp chữ tăng dần này. (Lưu ý: điều kiện vòng lặp <code>i &lt; &#x27;E&#x27;</code> thực ra dừng sau hàng D — chạy thử chỉ ra đúng 4 hàng nên hàng 5 \"EEEEE\" của A không thực sự in ra; A vẫn là đáp án đúng chủ ý vì là phương án duy nhất khớp quy luật ở 4 hàng đầu.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which is a function in C language?|||Cái nào là một hàm trong ngôn ngữ C?",
          "options": [
            {
              "text": "<code>is_prime()</code>|||<code>is_prime()</code>"
            },
            {
              "text": "<code>#include()</code>|||<code>#include()</code>"
            },
            {
              "text": "<code>int()</code>|||<code>int()</code>"
            },
            {
              "text": "<code>if()</code>|||<code>if()</code>"
            },
            {
              "text": "<code>return()</code>|||<code>return()</code>"
            },
            {
              "text": "<code>2ndElement()</code>|||<code>2ndElement()</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>is_prime</code> is a valid identifier (letters/underscore, does not start with a digit) that CAN be a function name. <code>#include</code> is a preprocessor directive, <code>int</code>/<code>if</code>/<code>return</code> are reserved keywords (cannot be used as function names), and <code>2ndElement</code> is illegal because identifiers cannot start with a digit.</div><div class=\"ml-vi\"><code>is_prime</code> là định danh hợp lệ (chữ cái/gạch dưới, không bắt đầu bằng số) nên CÓ THỂ là tên hàm. <code>#include</code> là chỉ thị tiền xử lý, <code>int</code>/<code>if</code>/<code>return</code> là từ khoá dành riêng (không thể dùng làm tên hàm), còn <code>2ndElement</code> không hợp lệ vì định danh không được bắt đầu bằng chữ số.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The function which will compute the average of two real numbers should be prototyped as:|||Hàm tính trung bình cộng của hai số thực nên được khai báo (prototype) như thế nào?",
          "options": [
            {
              "text": "<code>int average( double, double);</code>|||<code>int average( double, double);</code>"
            },
            {
              "text": "<code>double average( double, double);</code>|||<code>double average( double, double);</code>"
            },
            {
              "text": "<code>char average( double, double);</code>|||<code>char average( double, double);</code>"
            },
            {
              "text": "<code>void average( double, double);</code>|||<code>void average( double, double);</code>"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">The average of two real (double) numbers is itself a real number, so the RETURN TYPE must be <code>double</code> to preserve the fractional part. <code>int</code> would truncate it, <code>char</code> makes no sense for a numeric result, and <code>void</code> returns nothing at all.</div><div class=\"ml-vi\">Trung bình cộng của hai số thực (double) tự nó cũng là một số thực, nên KIỂU TRẢ VỀ phải là <code>double</code> để giữ phần thập phân. <code>int</code> sẽ làm mất phần thập phân, <code>char</code> vô nghĩa với kết quả số, còn <code>void</code> không trả về gì cả.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int *ptr, a = 10;\n    ptr = &amp;a;\n    *ptr += 1;\n    printf(&quot;%d,%d\\n&quot;, *ptr, a);\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    int *ptr, a = 10;\n    ptr = &amp;a;\n    *ptr += 1;\n    printf(&quot;%d,%d\\n&quot;, *ptr, a);\n}</code></pre>",
          "options": [
            {
              "text": "10,10|||10,10"
            },
            {
              "text": "10,11|||10,11"
            },
            {
              "text": "11,10|||11,10"
            },
            {
              "text": "11,11|||11,11"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">ptr points at a, so <code>*ptr</code> and <code>a</code> are the SAME memory cell. <code>*ptr += 1</code> changes that cell from 10 to 11. Reading it back through either name gives 11, so both printed values are 11. (Verified by running the code.)</div><div class=\"ml-vi\">ptr trỏ tới a nên <code>*ptr</code> và <code>a</code> là CÙNG một ô nhớ. <code>*ptr += 1</code> đổi ô đó từ 10 thành 11. Đọc lại qua tên nào cũng ra 11 nên cả hai giá trị in ra đều là 11. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>#include &lt;stdio.h&gt;\nint change(int a)\n{\n    a = 10;\n    return a;\n}\nvoid main()\n{\n    int i = 5;\n    i = change(i);\n    printf(&quot;%d&quot;, i);\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint change(int a)\n{\n    a = 10;\n    return a;\n}\nvoid main()\n{\n    int i = 5;\n    i = change(i);\n    printf(&quot;%d&quot;, i);\n}</code></pre>",
          "options": [
            {
              "text": "10|||10"
            },
            {
              "text": "5|||5"
            },
            {
              "text": "15|||15"
            },
            {
              "text": "Compiler error|||Compiler error"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">C passes <code>i</code> to <code>change</code> BY VALUE, so modifying the parameter <code>a</code> inside the function does not touch <code>i</code> directly. But here the RETURN value (10) is explicitly assigned back: <code>i = change(i);</code>. So i becomes 10. (Verified by running the code.)</div><div class=\"ml-vi\">C truyền <code>i</code> cho <code>change</code> THEO GIÁ TRỊ nên sửa tham số <code>a</code> bên trong hàm không ảnh hưởng trực tiếp tới <code>i</code>. Nhưng ở đây giá trị TRẢ VỀ (10) được gán ngược lại rõ ràng: <code>i = change(i);</code>. Vậy i trở thành 10. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the value of <code>ceil(2.55)</code> from the math.h library?|||Giá trị của <code>ceil(2.55)</code> trong thư viện math.h là bao nhiêu?",
          "options": [
            {
              "text": "3|||3"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "2.5|||2.5"
            },
            {
              "text": "2.6|||2.6"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>ceil</code> rounds UP to the nearest integer, so ceil(2.55) = 3. Its counterpart <code>floor</code> rounds down (floor(2.55) = 2). Note ceil never returns a fractional value, which rules out C and D immediately.</div><div class=\"ml-vi\"><code>ceil</code> làm tròn LÊN số nguyên gần nhất nên ceil(2.55) = 3. Hàm đối lập <code>floor</code> làm tròn xuống (floor(2.55) = 2). Lưu ý ceil không bao giờ cho kết quả có phần thập phân nên loại ngay C và D.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the <code>main()</code> function in C?|||Hàm <code>main()</code> trong C là gì?",
          "options": [
            {
              "text": "It is the function where the program's execution starts.|||Là hàm nơi chương trình bắt đầu thực thi."
            },
            {
              "text": "Every program has exactly one main function.|||Mỗi chương trình có đúng một hàm main."
            },
            {
              "text": "The main function always returns an integer value or void.|||Hàm main luôn trả về giá trị số nguyên hoặc void."
            },
            {
              "text": "All answers are correct.|||Tất cả các đáp án đều đúng."
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">All three statements are true: execution begins at main; a program has exactly one main; and it is written either <code>int main()</code> (standard) or <code>void main()</code> (accepted by many teaching compilers). So the correct choice is \"All answers are correct\".</div><div class=\"ml-vi\">Cả ba phát biểu đầu đều đúng: chương trình bắt đầu chạy từ main; mỗi chương trình có đúng một hàm main; và nó được viết là <code>int main()</code> (chuẩn) hoặc <code>void main()</code> (nhiều trình biên dịch dạy học chấp nhận). Vậy đáp án đúng là \"Tất cả các đáp án đều đúng\".</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the result of <code>floor(-5.9)</code> and <code>floor(5.9)</code>?|||Kết quả của <code>floor(-5.9)</code> và <code>floor(5.9)</code> là gì?",
          "options": [
            {
              "text": "-6 and 5.|||-6 và 5."
            },
            {
              "text": "-5 and 5.|||-5 và 5."
            },
            {
              "text": "-6 and 6.|||-6 và 6."
            },
            {
              "text": "-5 and 6.|||-5 và 6."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>floor</code> always rounds DOWN toward negative infinity, never toward zero. floor(5.9) = 5 (down from 5.9). floor(-5.9) = -6 — NOT -5 — because -6 is further down (more negative) than -5.9, while -5 is actually UP from -5.9.</div><div class=\"ml-vi\"><code>floor</code> luôn làm tròn XUỐNG về phía âm vô cực, không phải về phía 0. floor(5.9) = 5 (xuống từ 5.9). floor(-5.9) = -6 — KHÔNG phải -5 — vì -6 mới ở phía dưới (âm hơn) -5.9, còn -5 thực ra lại ở phía TRÊN -5.9.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "The correct function to remove characters that remain in the keyboard buffer in C programming is __________|||Hàm ĐÚNG để loại bỏ các ký tự còn sót trong bộ đệm bàn phím trong C là __________",
          "options": [
            {
              "text": "<code>clearbuffer()</code>|||<code>clearbuffer()</code>"
            },
            {
              "text": "<code>cleanbuffer()</code>|||<code>cleanbuffer()</code>"
            },
            {
              "text": "<code>flushall(in)</code>|||<code>flushall(in)</code>"
            },
            {
              "text": "<code>fflush(stdin)</code>|||<code>fflush(stdin)</code>"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><code>fflush(stdin)</code> is the function taught for this purpose (commonly used after <code>scanf</code> to discard a leftover newline before <code>gets</code>/<code>fgets</code>). <code>clearbuffer()</code> and <code>cleanbuffer()</code> do not exist in the standard library, and <code>flushall(in)</code> has the wrong syntax.</div><div class=\"ml-vi\"><code>fflush(stdin)</code> là hàm được dạy để dùng cho mục đích này (thường dùng sau <code>scanf</code> để loại bỏ ký tự xuống dòng còn sót trước khi gọi <code>gets</code>/<code>fgets</code>). <code>clearbuffer()</code> và <code>cleanbuffer()</code> không tồn tại trong thư viện chuẩn, còn <code>flushall(in)</code> sai cú pháp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the expression <code>sizeof(arr) / sizeof(arr[0])</code> evaluate to, where arr is an array?|||Biểu thức <code>sizeof(arr) / sizeof(arr[0])</code> cho kết quả gì, với arr là một mảng?",
          "options": [
            {
              "text": "The number of elements in arr|||Số phần tử trong arr"
            },
            {
              "text": "The size of arr in bytes|||Kích thước của arr tính bằng byte"
            },
            {
              "text": "The number of bytes occupied by each element in arr|||Số byte mỗi phần tử của arr chiếm"
            },
            {
              "text": "The total size of arr in bytes|||Tổng kích thước của arr tính bằng byte"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>sizeof(arr)</code> is the TOTAL bytes of the whole array, and <code>sizeof(arr[0])</code> is the bytes of ONE element; dividing total by per-element size gives the element COUNT. This is the standard idiom for getting an array's length in C (arrays don't store their own length).</div><div class=\"ml-vi\"><code>sizeof(arr)</code> là TỔNG số byte của cả mảng, còn <code>sizeof(arr[0])</code> là số byte của MỘT phần tử; lấy tổng chia cho kích thước mỗi phần tử ra SỐ LƯỢNG phần tử. Đây là cách chuẩn để lấy độ dài mảng trong C (mảng không tự lưu độ dài của mình).</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Given the following code snippet:<pre><code>int a[10] = {1, 2, 3};</code></pre>What is the value of <code>a[3]</code>?|||Cho đoạn mã sau:<pre><code>int a[10] = {1, 2, 3};</code></pre>Giá trị của <code>a[3]</code> là bao nhiêu?",
          "options": [
            {
              "text": "0|||0"
            },
            {
              "text": "1|||1"
            },
            {
              "text": "2|||2"
            },
            {
              "text": "3|||3"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">The array has 10 slots but the initializer list supplies only 3 values (for a[0], a[1], a[2] = 1, 2, 3). Every REMAINING element (a[3] through a[9]) is automatically zero-initialised, so a[3] = 0.</div><div class=\"ml-vi\">Mảng có 10 ô nhưng danh sách khởi tạo chỉ cho 3 giá trị (cho a[0], a[1], a[2] = 1, 2, 3). Mọi phần tử CÒN LẠI (a[3] đến a[9]) tự động được gán 0, nên a[3] = 0.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    char result = 125;\n    result = result + 5;\n    printf(&quot;%d&quot;, result);\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nvoid main()\n{\n    char result = 125;\n    result = result + 5;\n    printf(&quot;%d&quot;, result);\n}</code></pre>",
          "options": [
            {
              "text": "130|||130"
            },
            {
              "text": "-130|||-130"
            },
            {
              "text": "126|||126"
            },
            {
              "text": "-126|||-126"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\">A (signed) <code>char</code> only holds -128..127. 125 + 5 = 130 overflows that range and WRAPS AROUND: 130 - 256 = -126. This is the same kind of overflow as an 8-bit signed integer, just with a char. (Verified by running the code.)</div><div class=\"ml-vi\">Kiểu <code>char</code> (có dấu) chỉ chứa được -128..127. 125 + 5 = 130 vượt khỏi phạm vi này và BỊ TRÀN, quấn vòng: 130 - 256 = -126. Đây cùng kiểu tràn số như số nguyên 8-bit có dấu, chỉ khác là trên kiểu char. (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What will be the output of the following C code?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int a,b,c;\n    a = b = c = 10;\n    c = a++ || ++b &amp;&amp; ++c;\n    printf(&quot;%d %d %d&quot;,c, a, b);\n    return 0;\n}</code></pre>|||Đoạn mã C sau in ra gì?<pre><code>#include &lt;stdio.h&gt;\nint main()\n{\n    int a,b,c;\n    a = b = c = 10;\n    c = a++ || ++b &amp;&amp; ++c;\n    printf(&quot;%d %d %d&quot;,c, a, b);\n    return 0;\n}</code></pre>",
          "options": [
            {
              "text": "1 11 10|||1 11 10"
            },
            {
              "text": "10 11 1|||10 11 1"
            },
            {
              "text": "10 11 10|||10 11 10"
            },
            {
              "text": "1 1 10|||1 1 10"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>&amp;&amp;</code> binds tighter than <code>||</code>, but evaluation still goes LEFT to RIGHT: <code>a++</code> is evaluated first, its value is 10 (post-increment), which is TRUTHY — so <code>||</code> SHORT-CIRCUITS and <code>++b &amp;&amp; ++c</code> is NEVER evaluated (b and c stay at 10). The <code>||</code> expression itself evaluates to 1, so c = 1. But a WAS incremented to 11 by the <code>a++</code> side-effect. Printed as c, a, b: \"1 11 10\". (Verified by running the code.)</div><div class=\"ml-vi\"><code>&amp;&amp;</code> có độ ưu tiên cao hơn <code>||</code>, nhưng việc TÍNH vẫn theo thứ tự TRÁI sang PHẢI: <code>a++</code> được tính trước, giá trị của nó là 10 (hậu tố tăng), là ĐÚNG (khác 0) — nên <code>||</code> NGẮN MẠCH và <code>++b &amp;&amp; ++c</code> KHÔNG BAO GIỜ được tính (b và c giữ nguyên 10). Bản thân biểu thức <code>||</code> cho giá trị 1 nên c = 1. Nhưng a ĐÃ tăng lên 11 do hiệu ứng phụ của <code>a++</code>. In theo thứ tự c, a, b: \"1 11 10\". (Đã chạy thử kiểm chứng.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Choose the correct statement for declaring a pointer variable to an integer variable.|||Chọn câu lệnh ĐÚNG để khai báo một biến con trỏ trỏ tới biến kiểu số nguyên.",
          "options": [
            {
              "text": "<code>int *p;</code>|||<code>int *p;</code>"
            },
            {
              "text": "<code>int p*;</code>|||<code>int p*;</code>"
            },
            {
              "text": "<code>int +p;</code>|||<code>int +p;</code>"
            },
            {
              "text": "<code>int $p;</code>|||<code>int $p;</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">A pointer declaration puts the <code>*</code> BEFORE the variable name: <code>int *p;</code> declares p as \"pointer to int\". <code>int p*;</code> has the star in the wrong place (invalid syntax), and <code>+</code>/<code>$</code> are not pointer syntax in C at all.</div><div class=\"ml-vi\">Khai báo con trỏ đặt dấu <code>*</code> TRƯỚC tên biến: <code>int *p;</code> khai báo p là \"con trỏ trỏ tới int\". <code>int p*;</code> đặt dấu sao sai chỗ (sai cú pháp), còn <code>+</code>/<code>$</code> hoàn toàn không phải cú pháp con trỏ trong C.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements correctly declares a function that receives a float pointer parameter and returns a float pointer?|||Câu lệnh nào khai báo ĐÚNG một hàm nhận tham số con trỏ float và trả về con trỏ float?",
          "options": [
            {
              "text": "<code>float* fun(float *p );</code>|||<code>float* fun(float *p );</code>"
            },
            {
              "text": "<code>float fun(float *p);</code>|||<code>float fun(float *p);</code>"
            },
            {
              "text": "<code>float  fun(double *p);</code>|||<code>float  fun(double *p);</code>"
            },
            {
              "text": "<code>float* fun(int *p);</code>|||<code>float* fun(int *p);</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Both the RETURN TYPE and the PARAMETER must be <code>float*</code>/<code>float *</code>. Option A has a <code>float*</code> return type and a <code>float *p</code> parameter — matches exactly. B returns plain <code>float</code> (not a pointer). C and D take a <code>double *</code>/<code>int *</code> parameter instead of <code>float *</code>.</div><div class=\"ml-vi\">Cả KIỂU TRẢ VỀ lẫn THAM SỐ đều phải là <code>float*</code>/<code>float *</code>. Phương án A có kiểu trả về <code>float*</code> và tham số <code>float *p</code> — khớp chính xác. B trả về <code>float</code> thường (không phải con trỏ). C và D nhận tham số <code>double *</code>/<code>int *</code> thay vì <code>float *</code>.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the output of the following code snippet?<pre><code>void main()\n{\n    int const *p = 5;\n    printf(&quot;%d&quot;, ++(*p));\n    getchar();\n}</code></pre>|||Đoạn mã sau in ra gì?<pre><code>void main()\n{\n    int const *p = 5;\n    printf(&quot;%d&quot;, ++(*p));\n    getchar();\n}</code></pre>",
          "options": [
            {
              "text": "Compile error|||Compile error"
            },
            {
              "text": "5|||5"
            },
            {
              "text": "NULL|||NULL"
            },
            {
              "text": "6|||6"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Two compile errors here. First, <code>int const *p = 5;</code> tries to initialise a POINTER with the plain integer 5 (not an address) — an incompatible integer-to-pointer conversion. Second, <code>p</code> is \"pointer to CONST int\", so <code>*p</code> is read-only and <code>++(*p)</code> tries to modify it, which the compiler rejects. (Verified: gcc reports both errors.)</div><div class=\"ml-vi\">Có hai lỗi biên dịch ở đây. Thứ nhất, <code>int const *p = 5;</code> cố khởi tạo một CON TRỎ bằng số nguyên thường 5 (không phải địa chỉ) — chuyển đổi số nguyên sang con trỏ không tương thích. Thứ hai, <code>p</code> là \"con trỏ trỏ tới int HẰNG (const)\", nên <code>*p</code> chỉ đọc, và <code>++(*p)</code> cố sửa nó, bị trình biên dịch từ chối. (Đã kiểm chứng: gcc báo cả hai lỗi.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "In bubble sort, after each pass of sorting in ascending, where is the largest element in the unsorted part of the array?|||Trong bubble sort, sau mỗi lượt sắp xếp tăng dần, phần tử LỚN NHẤT trong phần chưa sắp xếp của mảng đi về đâu?",
          "options": [
            {
              "text": "It moved to the end of the sorted part|||Nó chuyển tới CUỐI phần đã sắp xếp"
            },
            {
              "text": "It moved to the beginning of the sorted part|||Nó chuyển tới ĐẦU phần đã sắp xếp"
            },
            {
              "text": "It stays in its position|||Nó giữ nguyên vị trí"
            },
            {
              "text": "It removed from the array|||Nó bị loại khỏi mảng"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\">Each pass \"bubbles\" the largest remaining element all the way to the LAST index of the array. Since ascending bubble sort builds its sorted region from the RIGHT end growing leftward, that newly-placed largest element becomes the FRONT (leftmost, i.e. \"beginning\") element of the sorted region, not swallowed into its far end.</div><div class=\"ml-vi\">Mỗi lượt \"đẩy bong bóng\" phần tử lớn nhất còn lại đi tới vị trí CUỐI CÙNG của mảng. Vì bubble sort tăng dần xây phần đã sắp xếp từ đầu BÊN PHẢI rồi lớn dần sang trái, phần tử lớn nhất vừa được đặt trở thành phần tử ĐẦU TIÊN (bên trái nhất, tức \"đầu\") của vùng đã sắp xếp, chứ không nằm sâu ở cuối vùng đó.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following statements is invalid?|||Câu lệnh nào sau đây KHÔNG hợp lệ?",
          "options": [
            {
              "text": "<code>printf(&#x27;\\\\&#x27;);</code>|||<code>printf(&#x27;\\\\&#x27;);</code>"
            },
            {
              "text": "<code>printf(&quot;abc&quot;);</code>|||<code>printf(&quot;abc&quot;);</code>"
            },
            {
              "text": "<code>printf(&quot;%%&quot;);</code>|||<code>printf(&quot;%%&quot;);</code>"
            },
            {
              "text": "<code>printf(&quot;\\n&quot;);</code>|||<code>printf(&quot;\\n&quot;);</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">printf's first parameter must be a <code>const char *</code> string in DOUBLE quotes. <code>&#x27;\\\\&#x27;</code> with SINGLE quotes is a character constant (type int), not a string — passing it as the format argument is an incompatible-type error. B, C (<code>%%</code> prints a literal percent sign) and D are all normal, valid double-quoted format strings. (Verified: gcc rejects the single-quote version.)</div><div class=\"ml-vi\">Tham số đầu của printf phải là chuỗi kiểu <code>const char *</code> trong NGOẶC KÉP. <code>&#x27;\\\\&#x27;</code> với NGOẶC ĐƠN là một hằng ký tự (kiểu int), không phải chuỗi — truyền nó làm đối số định dạng là lỗi kiểu không tương thích. B, C (<code>%%</code> in ra dấu phần trăm) và D đều là chuỗi định dạng ngoặc kép bình thường, hợp lệ. (Đã kiểm chứng: gcc từ chối phiên bản dùng ngoặc đơn.)</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which function is used to concatenate two strings in C?|||Hàm nào dùng để NỐI hai chuỗi trong C?",
          "options": [
            {
              "text": "strcat()|||strcat()"
            },
            {
              "text": "strcomb()|||strcomb()"
            },
            {
              "text": "strmerge()|||strmerge()"
            },
            {
              "text": "strconnect()|||strconnect()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>strcat(dest, src)</code> appends src to the end of dest (\"cat\" = concatenate). The other three names do not exist in the C standard library. Remember dest must have enough room for both strings plus the terminator.</div><div class=\"ml-vi\"><code>strcat(dest, src)</code> nối src vào cuối dest (\"cat\" = concatenate, nối). Ba tên còn lại không tồn tại trong thư viện chuẩn C. Nhớ rằng dest phải đủ chỗ cho cả hai chuỗi cộng ký tự kết thúc.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which character is commonly used to mark the end of a string in C?|||Ký tự nào thường dùng để đánh dấu kết thúc một chuỗi trong C?",
          "options": [
            {
              "text": "<code>&#x27;\\0&#x27;</code>|||<code>&#x27;\\0&#x27;</code>"
            },
            {
              "text": "<code>&#x27;\\n&#x27;</code>|||<code>&#x27;\\n&#x27;</code>"
            },
            {
              "text": "<code>&#x27;\\t&#x27;</code>|||<code>&#x27;\\t&#x27;</code>"
            },
            {
              "text": "<code>&#x27;\\&#x27;</code>|||<code>&#x27;\\&#x27;</code>"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>&#x27;\\0&#x27;</code> (the null character, code 0) terminates every C string — that is how strlen, printf and friends know where to stop. <code>&#x27;\\n&#x27;</code> is a newline and <code>&#x27;\\t&#x27;</code> is a tab; both are ordinary printable-stream characters, not terminators.</div><div class=\"ml-vi\"><code>&#x27;\\0&#x27;</code> (ký tự null, mã 0) kết thúc mọi chuỗi trong C — nhờ đó strlen, printf… biết dừng ở đâu. <code>&#x27;\\n&#x27;</code> là xuống dòng và <code>&#x27;\\t&#x27;</code> là tab; cả hai là ký tự thường trong luồng xuất chứ không phải ký tự kết thúc.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What does the statement <code>rewind(fp)</code> do?|||Câu lệnh <code>rewind(fp)</code> làm gì?",
          "options": [
            {
              "text": "Bring the pointer fp back to the beginning of the file|||Đưa con trỏ fp trở về ĐẦU tệp"
            },
            {
              "text": "Assign to the pointer fp the address 0x00 (NULL)|||Gán cho con trỏ fp địa chỉ 0x00 (NULL)"
            },
            {
              "text": "Bring the pointer fp to the end of the file|||Đưa con trỏ fp tới CUỐI tệp"
            },
            {
              "text": "Bring the pointer fp back to the beginning of the current line|||Đưa con trỏ fp về đầu DÒNG hiện tại"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>rewind(fp)</code> resets the file position indicator to the very START of the file, equivalent to <code>fseek(fp, 0, SEEK_SET)</code> — it does NOT close or NULL the pointer, does not move to the end, and works on the whole file rather than just the current line.</div><div class=\"ml-vi\"><code>rewind(fp)</code> đặt lại vị trí đọc/ghi về ĐÚNG ĐẦU tệp, tương đương <code>fseek(fp, 0, SEEK_SET)</code> — nó KHÔNG đóng hay gán NULL cho con trỏ, không di chuyển tới cuối, và tác động lên cả tệp chứ không chỉ dòng hiện tại.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which function is used to read a string from a file in C?|||Hàm nào dùng để ĐỌC một chuỗi từ tệp trong C?",
          "options": [
            {
              "text": "fgets()|||fgets()"
            },
            {
              "text": "fputs()|||fputs()"
            },
            {
              "text": "ftell()|||ftell()"
            },
            {
              "text": "fopen()|||fopen()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>fgets</code> reads; <code>fputs</code> WRITES a string (note the p = put); <code>ftell</code> reports the current position in the file; <code>fopen</code> only opens it.</div><div class=\"ml-vi\"><code>fgets</code> để đọc; <code>fputs</code> để GHI chuỗi (chữ p = put); <code>ftell</code> cho biết vị trí hiện tại trong tệp; <code>fopen</code> chỉ mở tệp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What function in C is used to check if the end of a file has been reached?|||Hàm nào trong C dùng để kiểm tra đã đến CUỐI tệp hay chưa?",
          "options": [
            {
              "text": "feof()|||feof()"
            },
            {
              "text": "eof()|||eof()"
            },
            {
              "text": "fscanf()|||fscanf()"
            },
            {
              "text": "checkEOF()|||checkEOF()"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><code>feof(fp)</code> returns non-zero once a read has reached the end of the file pointed to by fp. <code>eof()</code> and <code>checkEOF()</code> are not real C standard library functions, and <code>fscanf</code> is for READING formatted data, not for checking end-of-file.</div><div class=\"ml-vi\"><code>feof(fp)</code> trả về khác 0 khi việc đọc đã chạm tới cuối tệp mà fp trỏ tới. <code>eof()</code> và <code>checkEOF()</code> không phải hàm thật trong thư viện chuẩn C, còn <code>fscanf</code> dùng để ĐỌC dữ liệu định dạng, không phải để kiểm tra cuối tệp.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "What is the return value of the <code>strcmp(&quot;abc&quot;,&quot;Abcdef&quot;)</code> function?|||Giá trị trả về của hàm <code>strcmp(&quot;abc&quot;,&quot;Abcdef&quot;)</code> là gì?",
          "options": [
            {
              "text": "1|||1"
            },
            {
              "text": "0|||0"
            },
            {
              "text": "-1|||-1"
            },
            {
              "text": "2|||2"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">strcmp compares by character CODE. Lowercase 'a' (97) is compared with uppercase 'A' (65) at the very first character — 97 &gt; 65, so the first string is \"greater\", and strcmp returns a positive value (1 among the given options), regardless of the strings' lengths after that point.</div><div class=\"ml-vi\">strcmp so sánh theo MÃ ký tự. Chữ thường 'a' (97) so với chữ hoa 'A' (65) ngay ký tự đầu tiên — 97 &gt; 65 nên chuỗi đầu \"lớn hơn\", strcmp trả về giá trị dương (1 trong các phương án đã cho), bất kể độ dài chuỗi sau đó.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which sorting algorithm repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order?|||Thuật toán sắp xếp nào lặp lại việc duyệt qua danh sách, so sánh các phần tử KỀ NHAU và hoán đổi nếu chúng sai thứ tự?",
          "options": [
            {
              "text": "Bubble sort|||Bubble sort (nổi bọt)"
            },
            {
              "text": "Selection sort|||Selection sort (chọn)"
            },
            {
              "text": "Binary sort|||Binary sort"
            },
            {
              "text": "None of the others|||Không phải các đáp án trên"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">This is literally the textbook definition of BUBBLE SORT — comparing and swapping ADJACENT pairs repeatedly so large values \"bubble\" toward one end. Selection sort instead repeatedly finds the minimum/maximum and places it directly; \"binary sort\" is not a standard sorting algorithm name.</div><div class=\"ml-vi\">Đây chính là định nghĩa sách giáo khoa của BUBBLE SORT — lặp lại việc so sánh và hoán đổi các CẶP KỀ NHAU để giá trị lớn dần \"nổi bọt\" về một phía. Selection sort thay vào đó lặp lại việc tìm phần tử nhỏ/lớn nhất rồi đặt trực tiếp vào vị trí; \"binary sort\" không phải tên một thuật toán sắp xếp chuẩn.</div>"
        },
        {
          "kind": "MCQ",
          "points": 1,
          "prompt": "Which of the following operators can be applied to the pointer variable(s)?|||Toán tử nào sau đây có thể áp dụng cho (các) biến con trỏ?",
          "options": [
            {
              "text": "Increments|||Tăng (increment)"
            },
            {
              "text": "Square root|||Căn bậc hai"
            },
            {
              "text": "Division|||Chia"
            },
            {
              "text": "Multiplication|||Nhân"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\">Pointer arithmetic in C supports increment/decrement (<code>p++</code>, <code>p--</code>) and limited add/subtract with integers or another pointer of the same type — that is how you walk through an array via a pointer. Square root, division and multiplication are NOT defined for pointers; they only make sense for numeric values, not addresses.</div><div class=\"ml-vi\">Số học con trỏ trong C hỗ trợ tăng/giảm (<code>p++</code>, <code>p--</code>) và cộng/trừ giới hạn với số nguyên hoặc con trỏ khác cùng kiểu — đó là cách ta duyệt qua mảng bằng con trỏ. Căn bậc hai, chia và nhân KHÔNG được định nghĩa cho con trỏ; chúng chỉ có ý nghĩa với giá trị số, không phải địa chỉ.</div>"
        }
      ]
    }
  ]
};
