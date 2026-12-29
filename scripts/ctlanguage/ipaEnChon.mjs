/** Những chỗ người soạn phải quyết khi dựng IPA (sinh-ipa-en.mjs): chữ viết tắt, số, từ đọc khác theo từ loại, và chỗ nguồn với sổ ghi khác nhau. */

/** Viết tắt đọc từng chữ cái. */
export const LA_CHU_CAI = new Set(['CEO', 'dna', 'GPU', 'GPA', 'IT', 'ID', 'TCP', 'IP', 'CI', 'CD', 'ARQ', 'JSP', 'API', 'SKU', 'FYI', 'IV', 'CC', 'DB', 'JS', 'VAT', 'IO', 'IPV', 'M', 'S', 'ASAP']);

/** Mục có số, ký hiệu: viết lại đúng như khi đọc thành tiếng. */
export const VIET_RA = {
  'CI/CD': 'CI CD', cc: 'CC', '5S': 'five S', 'level 1 cache': 'level one cache', 'Internet Protocol version 4': 'Internet Protocol version four',
  'Choose 1 answer': 'Choose one answer', 'Choose 2 answers': 'Choose two answers', 'Choose 3 answers': 'Choose three answers',
  'We surveyed 120 students and found that': 'We surveyed one hundred twenty students and found that',
  'IPv6 over Low-Power Wireless Personal Area Networks': 'IPV six over Low-Power Wireless Personal Area Networks',
  'type 1 hypervisor': 'type one hypervisor', 'type 2 hypervisor': 'type two hypervisor', 'full m-ary tree': 'full M ary tree',
  '4+1 view model': 'four plus one view model', 'Good morning, we are Team 3': 'Good morning, we are Team three', "St. Patrick's Day": "Saint Patrick's Day",
  'Our stack is MongoDB, Express, React and Node.js': 'Our stack is Mongo DB, Express, React and Node JS', 'device I/O boundary object': 'device IO boundary object',
};

/** Từ đọc khác theo từ loại: cách đọc dùng trong MỌI mục đang thiếu IPA có từ đó (đã soát từng mục, 29/12/2026). */
export const TU_LOAI_CHUNG = {
  project: 'NOUN', object: 'NOUN', objects: 'NOUN', record: 'NOUN', certificate: 'NOUN', abstract: 'ADJ', content: 'NOUN', contents: 'NOUN', conflict: 'NOUN', discount: 'NOUN', refund: 'NOUN', contract: 'NOUN',
  overhead: 'NOUN', entrance: 'NOUN', essay: 'NOUN', interchange: 'NOUN', reject: 'VERB', progress: 'NOUN', defect: 'NOUN', transport: 'NOUN', discourse: 'NOUN', consists: 'VERB', use: 'NOUN', document: 'NOUN',
  attribute: 'NOUN', reuse: 'NOUN', import: 'NOUN', permit: 'NOUN', estimate: 'NOUN', house: 'NOUN', used: 'VERB', excuse: 'VERB', learned: 'VERB', update: 'NOUN',
};
/** Riêng từng mục. */
export const TU_LOAI = {
  'I live in...': { live: 'VERB' }, 'time to live': { live: 'VERB' }, 'live chat': { live: 'ADJ' },
  'programmable read-only memory': { read: 'VERB' }, 'erasable programmable read-only memory': { read: 'VERB' }, 'electrically erasable programmable read-only memory': { read: 'VERB' },
};

/** Nguồn và sổ chuyên ngành ghi khác nhau, cả hai đều dùng được ở Mỹ: giữ cách của sổ cho khớp với mục từ đơn. */
export const THEO_SO = new Set(['reference', 'difference', 'per', 'database', 'segmentation', 'boundary', 'interaction', 'interactions', 'presentation', 'documentation', 'abstraction', 'authentication', 'elementary', 'connectivity', 'exit', 'concrete', 'collaborative', 'excess', 'transfer', 'object', 'progress']);
/** Khác nhau và lấy theo nguồn: "address" nhấn âm hai đúng cho cả danh từ lẫn động từ; "task" trong sổ là giọng Anh. */
export const THEO_NGUON = new Set(['address', 'binary', 'task', 'update', 'reject', 'estimate', 'reuse', 'import']);

/** Nguồn không có: chỉ làm GỢI Ý cho người xem, không tự điền vào kho. */
export const GOI_Y_TU = {
  fuji: 'ˈfuːdʒi', eiffel: 'ˈaɪfl', minh: 'mɪn', santa: 'ˈsæntə', claus: 'klɔːz', "patrick's": 'ˈpætrɪks', von: 'vɑːn', neumann: 'ˈnɔɪmɑːn', codd: 'kɑːd', de: 'də', congruential: 'ˌkɑːŋɡruˈenʃl', ary: 'ˈeri',
  nonpositional: 'ˌnɑːnpəˈzɪʃənl', lookaside: 'ˈlʊkəsaɪd', tagout: 'ˈtæɡaʊt', datagram: 'ˈdeɪtəɡræm', subnet: 'ˈsʌbnet', interdomain: 'ˌɪntərdoʊˈmeɪn', autoconfiguration: 'ˌɔːtoʊkənˌfɪɡjəˈreɪʃn', inline: 'ˈɪnlaɪn',
  incoterms: 'ˈɪŋkoʊtɜːrmz', mongo: 'ˈmɑːŋɡoʊ', json: 'ˈdʒeɪsn', sous: 'suː',
};
/** Có hai cách đọc cùng được dùng: để người xem chọn. */
export const NGUOI_XEM = {
  'read receipt': { lyDo: '"read" ở đây có người đọc /red/ (đã đọc), có người đọc /riːd/', goiY: '/red rɪˈsiːt/' },
  'arithmetic logic unit': { lyDo: '"arithmetic" là danh từ /əˈrɪθmətɪk/, tính từ /ˌærɪθˈmetɪk/; trong tên khối ALU nghe được cả hai', goiY: '/əˈrɪθmətɪk ˈlɑːdʒɪk ˈjuːnɪt/' },
  'arithmetic and logic unit': { lyDo: '"arithmetic" là danh từ /əˈrɪθmətɪk/, tính từ /ˌærɪθˈmetɪk/; trong tên khối ALU nghe được cả hai', goiY: '/əˈrɪθmətɪk ənd ˈlɑːdʒɪk ˈjuːnɪt/' },
  'capture and replay': { lyDo: '"replay" động từ /ˌriːˈpleɪ/, danh từ /ˈriːpleɪ/; tên kỹ thuật này dùng được cả hai', goiY: '/ˈkæptʃər ənd ˌriːˈpleɪ/' },
  'record and playback': { lyDo: '"record" động từ /rɪˈkɔːrd/, danh từ /ˈrekərd/; đi với "playback" thường hiểu là động từ', goiY: '/rɪˈkɔːrd ənd ˈpleɪbæk/' },
  'recognition rather than recall': { lyDo: '"recall" danh từ nhấn âm hai /rɪˈkɔːl/ hoặc âm đầu /ˈriːkɔːl/', goiY: '/ˌrekəɡˈnɪʃn ˈræðər ðən rɪˈkɔːl/' },
};

/** Từ có gạch nối mà nguồn không có, lấy chỗ nhấn từ chính mục ấy đã soạn ở chỗ khác trong kho (chu-de-tu/en/khach-san, nha-hang). */
export const THEO_KHO = { 'check-out': 'ˈtʃekaʊt', 'well-done': 'ˌwelˈdʌn' };
/** Nguồn có nhưng ghi lạ ("sit-up" thành /ˈsɪtəp/, "computer-aided" dính âm r), nên đọc theo từng từ. */
export const TACH_GACH = new Set(['computer-aided', 'sit-up']);
/** Nguồn hoặc phép ghép đuôi cho kết quả sai ("sous" thành /suːz/), nên coi như không có. */
export const NGUON_SAI = new Set(['sous']);
/** Từ chức năng ở đây là từ khoá, đọc dạng đủ. */
export const DOC_DU = { 'enhanced for loop': 'for' };
/** Gợi ý viết cho cả mục khi nguồn không có; không tự điền, người xem quyết. */
export const GOI_Y_MUC = { 'pre-order': '/ˌpriːˈɔːrdər/', 'well-dressed': '/ˌwelˈdrest/', 'push-up': '/ˈpʊʃʌp/', 'sit-up': '/ˈsɪtʌp/', 'pick-up': '/ˈpɪkʌp/', 'cross-section': '/ˈkrɔːssekʃn/', 'Ho Chi Minh City': '/ˌhoʊ tʃiː ˈmɪn ˈsɪti/', 'full m-ary tree': '/fʊl ˈeməri triː/' };

/** Mục đã có IPA mà thiếu dấu trọng âm: chỉ thêm dấu, giữ nguyên giọng và ký hiệu đang ghi. Chỗ nhấn theo us_gold/gb_gold; 'chu-cai' là viết tắt đọc từng chữ, nhấn chữ cuối. */
export const TRONG_AM = {
  CPR: ['/ˌsiː piː ˈɑːr/', 'chu-cai'], AI: ['/ˌeɪ ˈaɪ/', 'chu-cai'], LLM: ['/ˌel el ˈem/', 'chu-cai'],
  fire: ['/ˈfaɪər/', 'vang'], blueberry: ['/ˈbluːˌber.i/', 'vang'], 'So-so': ['/ˌsoʊ ˈsoʊ/', 'vang'], vibrate: ['/ˈvaɪbreɪt/', 'vang'], toothpaste: ['/ˈtuːθpeɪst/', 'vang'], towel: ['/ˈtaʊəl/', 'vang'],
  peacock: ['/ˈpiːkɒk/', 'vang'], acid: ['/ˈæs.ɪd/', 'vang'], flour: ['/ˈflaʊə/', 'vang'], watercolor: ['/ˈwɔːtə(r)ˌkʌlə(r)/', 'vang'], swollen: ['/ˈswoʊlən/', 'vang'], medal: ['/ˈmedl/', 'vang'], trophy: ['/ˈtrəʊfi/', 'vang'],
  schoolbag: ['/ˈskuːlbæɡ/', 'bac'], 'time-bound': ['/ˈtaɪm baʊnd/', 'vang'],
};
