/** FDE 2.2 — chọn công cụ cho từng bước và phân loại phiếu bằng từ khoá nguyên chữ. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-2-2-chon-cong-cu', '2.2 Rule, query, AI or person?', [
  bai({
    ten: 'Pick the tool for each step', kho: 'EASY', phut: 10, ham: 'chooseTool',
    kieu: '(bool[] stored, int[] ruleLines, bool[] mistakeCaught, int[] monthlyCount) -> string[]',
    kn: ['decision tree', 'conditionals'],
    en: '<p>You are choosing the tool for each step of Co Trang’s ticket flow. For step <em>i</em>, you know:</p><ul><li><code>stored[i]</code>: <code>true</code> if the answer is already stored in a database or table.</li><li><code>ruleLines[i]</code>: how many lines an exact rule would take, or <code>0</code> if no fixed rule can cover it.</li><li><code>mistakeCaught[i]</code>: <code>true</code> if a mistake is cheap or caught by a person before anything goes out.</li><li><code>monthlyCount[i]</code>: how many times a month this step happens (at least 0).</li></ul><p>Check the questions in this exact order and return <code>"QUERY"</code>, <code>"RULE"</code>, <code>"AI"</code>, or <code>"PERSON"</code> for each step:</p><ul><li>If <code>stored[i]</code> is <code>true</code>, return <code>"QUERY"</code>.</li><li>Else if <code>ruleLines[i]</code> is between <code>1</code> and <code>5</code> inclusive, return <code>"RULE"</code>.</li><li>Else if <code>mistakeCaught[i]</code> is <code>true</code> and <code>monthlyCount[i] &gt; 5</code>, return <code>"AI"</code>.</li><li>Otherwise, return <code>"PERSON"</code>.</li></ul>',
    vi: '<p>Bạn đang chọn công cụ cho từng bước trong luồng xử lý phiếu của Cò Trắng. Với bước <em>i</em>, bạn biết:</p><ul><li><code>stored[i]</code>: <code>true</code> nếu câu trả lời đã lưu sẵn trong cơ sở dữ liệu hay bảng.</li><li><code>ruleLines[i]</code>: số dòng cần để viết thành luật chính xác, hoặc <code>0</code> nếu không viết thành luật cố định được.</li><li><code>mistakeCaught[i]</code>: <code>true</code> nếu sai thì rẻ hoặc có người bắt lỗi trước khi gửi ra ngoài.</li><li><code>monthlyCount[i]</code>: số lần bước này xảy ra mỗi tháng (ít nhất là 0).</li></ul><p>Xét các câu hỏi theo đúng thứ tự sau và trả về <code>"QUERY"</code>, <code>"RULE"</code>, <code>"AI"</code> hoặc <code>"PERSON"</code> cho từng bước:</p><ul><li>Nếu <code>stored[i]</code> là <code>true</code>, trả về <code>"QUERY"</code>.</li><li>Nếu không, và <code>ruleLines[i]</code> nằm từ <code>1</code> tới <code>5</code> (tính cả 1 và 5), trả về <code>"RULE"</code>.</li><li>Nếu không, và <code>mistakeCaught[i]</code> là <code>true</code> đồng thời <code>monthlyCount[i] &gt; 5</code>, trả về <code>"AI"</code>.</li><li>Còn lại, trả về <code>"PERSON"</code>.</li></ul>',
    yc: [
      ['All four arrays have the same length. If they are empty, return <code>[]</code>.', 'Cả bốn mảng có cùng độ dài. Nếu rỗng, trả về <code>[]</code>.'],
      ['A <code>ruleLines[i]</code> of 0 means no fixed rule works, so it must NOT pick <code>"RULE"</code>.', '<code>ruleLines[i]</code> bằng 0 nghĩa là không viết luật cố định được, nên KHÔNG chọn <code>"RULE"</code>.'],
      ['Something happening 5 times a month or fewer is too rare for AI, so it falls back to <code>"PERSON"</code>.', 'Việc xảy ra từ 5 lần một tháng trở xuống thì quá hiếm để dùng AI, nên giao cho <code>"PERSON"</code>.'],
    ],
    goiY: [
      ['Translate the four bullet points directly into an <code>if / else if / else</code> chain in the exact order stated.', 'Chuyển thẳng bốn gạch đầu dòng thành chuỗi <code>if / else if / else</code> theo đúng thứ tự trong đề.'],
      ['Be sure to check <code>ruleLines[i] &gt;= 1 &amp;&amp; ruleLines[i] &lt;= 5</code>, not just <code>&lt;= 5</code>.', 'Nhớ kiểm <code>ruleLines[i] &gt;= 1 &amp;&amp; ruleLines[i] &lt;= 5</code>, đừng chỉ kiểm <code>&lt;= 5</code>.'],
    ],
    loi: [
      ['Writing <code>ruleLines[i] &lt;= 5</code> without checking <code>&gt;= 1</code>: steps with <code>0</code> (no rule possible) wrongly get <code>"RULE"</code>.', 'Viết <code>ruleLines[i] &lt;= 5</code> mà quên <code>&gt;= 1</code>: bước ghi <code>0</code> (không viết luật được) bị chọn nhầm thành <code>"RULE"</code>.'],
      ['Forgetting <code>monthlyCount[i] &gt; 5</code>: building an AI step for four requests a month costs more than a phone call.', 'Quên điều kiện <code>monthlyCount[i] &gt; 5</code>: dựng AI cho bốn ca một tháng tốn hơn gọi một cuộc điện thoại.'],
      ['Checking <code>"RULE"</code> before <code>"QUERY"</code> when a fact is already stored in the database.', 'Xét <code>"RULE"</code> trước <code>"QUERY"</code> khi sự thật vốn đã nằm sẵn trong cơ sở dữ liệu.'],
    ],
    gt: [
      'Walking through these three questions in a workshop shows the customer why only one or two of seven steps need a language model. Saying "we do not need AI here" builds trust for the step where you do.',
      'Đi qua ba câu hỏi này ngay trong buổi họp giúp khách thấy vì sao trong bảy bước chỉ có một hai bước cần mô hình ngôn ngữ. Một lần nói "chỗ này không cần AI" sẽ giúp lần sau bạn nói cần, khách sẽ tin.',
    ],
    tns: [tn('human in the loop', 'con người duyệt trước'), tn('decision tree', 'cây quyết định')],
    dau: "/** Returns \"QUERY\", \"RULE\", \"AI\", or \"PERSON\" for each step */\nfunction chooseTool(stored, ruleLines, mistakeCaught, monthlyCount) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function chooseTool(stored, ruleLines, mistakeCaught, monthlyCount) {\n  const out = [];\n  for (let i = 0; i < stored.length; i++) {\n    if (stored[i]) out.push('QUERY');\n    else if (ruleLines[i] >= 1 && ruleLines[i] <= 5) out.push('RULE');\n    else if (mistakeCaught[i] && monthlyCount[i] > 5) out.push('AI');\n    else out.push('PERSON');\n  }\n  return out;\n}\n",
    cases: [
      { args: [[false, true, false, false], [2, 1, 0, 0], [true, false, true, false], [1300, 1300, 700, 700]] },
      { args: [[false, false, false], [5, 6, 300], [true, true, false], [200, 200, 200]] },
      { args: [[false, false], [0, 0], [true, true], [5, 6]] },
      { args: [[], [], [], []], an: true },
      { args: [[true, true, false], [0, 3, 1], [false, true, false], [1, 2, 0]], an: true },
      { args: [[false, false, false], [0, 5, 6], [false, false, true], [100, 3, 5]], an: true },
      { args: [[false, true, false, false], [1, 5, 0, 10], [true, false, true, true], [0, 0, 10, 6]], an: true },
    ],
    saiMau: [
      {
        ten: ['Treats ruleLines === 0 as a valid rule', 'Coi ruleLines === 0 là luật hợp lệ'],
        ma: "function chooseTool(stored, ruleLines, mistakeCaught, monthlyCount) {\n  return stored.map((s, i) => s ? 'QUERY' : ruleLines[i] <= 5 ? 'RULE' : (mistakeCaught[i] && monthlyCount[i] > 5) ? 'AI' : 'PERSON');\n}\n",
      },
      {
        ten: ['Ignores monthlyCount <= 5 when picking AI', 'Bỏ qua điều kiện monthlyCount > 5 khi chọn AI'],
        ma: "function chooseTool(stored, ruleLines, mistakeCaught, monthlyCount) {\n  return stored.map((s, i) => s ? 'QUERY' : (ruleLines[i] >= 1 && ruleLines[i] <= 5) ? 'RULE' : mistakeCaught[i] ? 'AI' : 'PERSON');\n}\n",
      },
      {
        ten: ['Uses < 5 instead of <= 5 for ruleLines', 'Dùng < 5 thay vì <= 5 cho ruleLines'],
        ma: "function chooseTool(stored, ruleLines, mistakeCaught, monthlyCount) {\n  return stored.map((s, i) => s ? 'QUERY' : (ruleLines[i] >= 1 && ruleLines[i] < 5) ? 'RULE' : (mistakeCaught[i] && monthlyCount[i] > 5) ? 'AI' : 'PERSON');\n}\n",
      },
    ],
  }),
  bai({
    ten: 'Match keyword rules on whole words', kho: 'MEDIUM', phut: 16, ham: 'classifyByKeywords',
    kieu: '(string[] messages, string[] labels, string[][] keywords) -> string[]',
    kn: ['tokenization', 'subarray match'],
    en: '<p>You stripped accents from Co Trang’s tickets and want to test a cheap keyword table before paying for a model. Each rule <em>r</em> has a label <code>labels[r]</code> and a list of ASCII keyword phrases <code>keywords[r]</code>.</p><p>Turn each message and each keyword phrase into a list of lowercase <strong>words</strong> (unbroken runs of ASCII letters <code>a-z</code> and digits <code>0-9</code>). A non-empty phrase matches a message if and only if its words appear in the same order, right next to each other, inside the message’s words. That way <code>"huy"</code> does not match inside <code>"chuyen"</code>, and <code>"o kho"</code> does not match inside <code>"o do khong"</code>.</p><p>For each message, check rules from index <code>0</code> upwards and return the label of the <strong>first</strong> rule that has at least one matching phrase, or <code>"KHAC"</code> if no rule matches.</p>',
    vi: '<p>Bạn đã bỏ dấu các phiếu ở Cò Trắng và muốn thử bộ luật từ khoá miễn phí trước khi trả tiền gọi mô hình. Mỗi luật <em>r</em> có nhãn <code>labels[r]</code> và danh sách cụm từ khoá ASCII <code>keywords[r]</code>.</p><p>Đổi mỗi lời nhắn và mỗi cụm từ khoá thành danh sách <strong>từ</strong> viết thường (các chuỗi chữ cái ASCII <code>a-z</code> và chữ số <code>0-9</code> liền nhau). Một cụm từ khoá khác rỗng khớp với lời nhắn khi và chỉ khi các từ của nó xuất hiện theo đúng thứ tự, nằm sát nhau trong danh sách từ của lời nhắn. Nhờ vậy <code>"huy"</code> không khớp nhầm vào <code>"chuyen"</code>, và <code>"o kho"</code> không khớp nhầm vào <code>"o do khong"</code>.</p><p>Với mỗi lời nhắn, xét các luật từ chỉ số <code>0</code> trở đi và trả về nhãn của luật <strong>đầu tiên</strong> có ít nhất một cụm từ khoá khớp, hoặc <code>"KHAC"</code> nếu không luật nào khớp.</p>',
    yc: [
      ['Matching is case-insensitive: <code>"COD"</code> matches <code>"cod"</code>.', 'Khớp không phân biệt hoa thường: <code>"COD"</code> khớp <code>"cod"</code>.'],
      ['Punctuation and extra spaces separate words: <code>"dau, roi?"</code> becomes <code>["dau", "roi"]</code>.', 'Dấu câu và nhiều dấu cách tách từ: <code>"dau, roi?"</code> thành <code>["dau", "roi"]</code>.'],
      ['If <code>messages</code> is empty, return <code>[]</code>. If <code>labels</code> is empty or a message has no words, return <code>"KHAC"</code> for that message.', 'Nếu <code>messages</code> rỗng, trả về <code>[]</code>. Nếu <code>labels</code> rỗng hoặc lời nhắn không có từ nào, trả về <code>"KHAC"</code> cho lời nhắn đó.'],
      ['Ignore empty keyword phrases (phrases with no words).', 'Bỏ qua cụm từ khoá rỗng (không có từ nào).'],
    ],
    goiY: [
      ['Write a small helper <code>words(s)</code> that lowercases <code>s</code> and extracts all runs of <code>[a-z0-9]+</code>.', 'Viết hàm nhỏ <code>words(s)</code> chuyển <code>s</code> về chữ thường rồi tách mọi dãy <code>[a-z0-9]+</code>.'],
      ['To check if word list <code>pat</code> appears contiguously inside <code>msg</code>, loop over every starting index <code>i</code> from <code>0</code> to <code>msg.length - pat.length</code> and compare word by word.', 'Để kiểm danh sách từ <code>pat</code> có nằm liền nhau trong <code>msg</code> không, duyệt mọi vị trí bắt đầu <code>i</code> từ <code>0</code> tới <code>msg.length - pat.length</code> rồi so từng từ.'],
      ['Stop as soon as the first rule matches a message, so later rules cannot overwrite an earlier priority label.', 'Dừng ngay khi luật đầu tiên khớp lời nhắn, để luật phía sau không ghi đè nhãn ưu tiên hơn.'],
    ],
    loi: [
      ['Using <code>msg.includes(phrase)</code>: <code>"chuyen"</code> matches <code>"huy"</code> and <code>"tai khoan"</code> matches <code>"hoan"</code>.', 'Dùng <code>msg.includes(phrase)</code>: <code>"chuyen"</code> bị khớp nhầm <code>"huy"</code> và <code>"tai khoan"</code> khớp nhầm <code>"hoan"</code>.'],
      ['Not breaking out of the rule loop on the first match, which returns the last matching label instead of the first.', 'Không dừng vòng lặp luật ngay khi khớp lần đầu, khiến kết quả lấy nhãn cuối thay vì nhãn đầu.'],
      ['Forgetting to lowercase messages or keywords before comparing.', 'Quên chuyển lời nhắn hoặc từ khoá sang chữ thường trước khi so.'],
    ],
    gt: [
      'Always test a cheap rule baseline on your labeled sample and inspect every mistake before paying for an LLM. Fixing whole-word matching turned 37/50 into 40/50 at Co Trang in two minutes.',
      'Luôn thử trước một bộ luật rẻ trên bộ mẫu có nhãn và đọc từng câu sai trước khi trả tiền gọi LLM. Chỉ riêng sửa lỗi khớp nguyên chữ đã kéo bộ luật ở Cò Trắng từ 37/50 lên 40/50 trong hai phút.',
    ],
    tns: [tn('word boundary', 'ranh giới từ'), tn('baseline', 'mức nền đối chiếu')],
    dau: "/** Classifies each message using whole-word phrase matching in rule order, fallback \"KHAC\" */\nfunction classifyByKeywords(messages, labels, keywords) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function classifyByKeywords(messages, labels, keywords) {\n  const toWords = (s) => s.toLowerCase().match(/[a-z0-9]+/g) || [];\n  const parsed = keywords.map((list) => list.map(toWords).filter((w) => w.length > 0));\n  const hasSeq = (arr, pat) => {\n    for (let i = 0; i + pat.length <= arr.length; i++) {\n      let ok = true;\n      for (let j = 0; j < pat.length; j++) {\n        if (arr[i + j] !== pat[j]) { ok = false; break; }\n      }\n      if (ok) return true;\n    }\n    return false;\n  };\n  const out = [];\n  for (const msg of messages) {\n    const mw = toWords(msg);\n    let label = 'KHAC';\n    for (let r = 0; r < labels.length; r++) {\n      if (parsed[r].some((pat) => hasSeq(mw, pat))) {\n        label = labels[r];\n        break;\n      }\n    }\n    out.push(label);\n  }\n  return out;\n}\n",
    cases: [
      { args: [['Tai xe noi chuyen tho lo qua, don CT111845', 'tien COD don CT113291 chua ve tai khoan?', 'CT112708 co ai o do khong vay?'], ['HUY_HOAN', 'COD', 'DON_O_DAU'], [['huy', 'hoan'], ['cod', 'tien', 'thu ho'], ['dau roi', 'o kho']]] },
      { args: [['CT110291: hang, dau   roi?!', 'Huy don CT118002, chua thay tien cod'], ['HUY_HOAN', 'COD', 'DON_O_DAU'], [['huy', 'hoan'], ['cod', 'tien'], ['dau roi']]] },
      { args: [['sao im re vay, khach la qua troi'], ['DON_O_DAU'], [['dau roi', 'tre']]] },
      { args: [[], ['COD'], [['cod']]], an: true },
      { args: [['don CT118001 dau roi', '???', ''], [], []], an: true },
      { args: [['o kho Quan 7 roi', 'o khong co ai', 'doi  dia-chi gap!'], ['DOI_DIA_CHI', 'DON_O_DAU'], [['', 'doi dia chi'], ['o kho']]], an: true },
      { args: [['HOAN don giup minh', 'bao gia phi giao'], ['BANG_GIA', 'HUY_HOAN'], [['phi giao', 'bang gia'], ['huy', 'hoan']]], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses substring includes() instead of whole words', 'Dùng includes() tìm chuỗi con thay vì nguyên chữ'],
        ma: "function classifyByKeywords(messages, labels, keywords) {\n  return messages.map((msg) => {\n    const low = msg.toLowerCase();\n    for (let r = 0; r < labels.length; r++) {\n      if (keywords[r].some((kw) => kw.length > 0 && low.includes(kw.toLowerCase()))) return labels[r];\n    }\n    return 'KHAC';\n  });\n}\n",
      },
      {
        ten: ['Does not stop at the first matching rule', 'Không dừng ở luật đầu tiên khớp'],
        ma: "function classifyByKeywords(messages, labels, keywords) {\n  const toWords = (s) => s.toLowerCase().match(/[a-z0-9]+/g) || [];\n  return messages.map((msg) => {\n    const mw = toWords(msg);\n    let hit = 'KHAC';\n    for (let r = 0; r < labels.length; r++) {\n      for (const kw of keywords[r]) {\n        const pw = toWords(kw);\n        if (!pw.length) continue;\n        for (let i = 0; i + pw.length <= mw.length; i++) {\n          if (pw.every((w, j) => mw[i + j] === w)) hit = labels[r];\n        }\n      }\n    }\n    return hit;\n  });\n}\n",
      },
      {
        ten: ['Forgets case-insensitivity', 'Quên không phân biệt hoa thường'],
        ma: "function classifyByKeywords(messages, labels, keywords) {\n  const toWords = (s) => s.match(/[A-Za-z0-9]+/g) || [];\n  return messages.map((msg) => {\n    const mw = toWords(msg);\n    for (let r = 0; r < labels.length; r++) {\n      for (const kw of keywords[r]) {\n        const pw = toWords(kw);\n        if (!pw.length) continue;\n        for (let i = 0; i + pw.length <= mw.length; i++) {\n          if (pw.every((w, j) => mw[i + j] === w)) return labels[r];\n        }\n      }\n    }\n    return 'KHAC';\n  });\n}\n",
      },
    ],
  }),
]);
