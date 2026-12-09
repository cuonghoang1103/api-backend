/**
 * 📝 KIỂM TRA BÀI 1 · 2 · 3 (khoá できる日本語, JPD113 — 07/12/2026). Cùng khuôn `kiemTraBai49.ts` (Bài 4–9), thêm
 * ngân hàng câu lớn + thi nói với AI. Mỗi bài 5 mục (kind `review`), chèn cuối bài (bai/index.ts › loadBai):
 *
 *   `bN-kiem-tra-ngan-hang`  ① Ngân hàng 280–330 câu (khối `nganHang`, dữ liệu nganHangB13.ts): xáo, làm lại câu sai, tới 100%.
 *   `bN-kiem-tra-viet`       ② Bài VIẾT 40 câu đúng form lớp: từ vựng 1–10 · chữ Hán 11–20 · ngữ pháp 21–35 (ghi ポイント)
 *                            · đọc hiểu 36–40 — thang 10 + bảng "sai câu nào ôn ポイント nào".
 *   `bN-kiem-tra-doc-hieu`   ③ Hai bài đọc có chữ Hán `{漢字|かな}` (nút ẩn/hiện furigana của trang) + câu hỏi.
 *   `bN-kiem-tra-noi`        ④ NÓI như thi JPD113: 2 đoạn đọc to (chữ Hán của lớp in đậm, máy chấm phát âm) + 8 câu Q&A cá
 *                            nhân, mỗi câu 2 cách trả lời mẫu, khối 🎤 (AI chấm tiếng Nhật).
 *   `bN-kiem-tra-noi-ai`     ⑤ Thi nói với AI: (a) hỏi về bản thân, dễ → khó · (b) nhìn tranh + thẻ thông tin.
 *   + `b3-on-tong-b13` (cuối Bài 3): ôn tổng Bài 1–3 — ngân hàng gộp ~940 câu + thi nói với AI trộn ba bài.
 *
 * Mọi câu, đoạn đọc VIẾT MỚI (không chép sách/đề của cô); chỉ dùng từ, ngữ pháp, chữ Hán của bài đó và bài trước.
 * Tranh của phần (b) là ảnh minh hoạ `ai-dtn-jpd113-noi-de-*` đã có trên CDN (KHÔNG có chữ trong ảnh) — thẻ thông tin
 * (tên, giá, giờ) ở đây tự đặt, mô tả gửi cho máy chấm ở `moTa`.
 * DSL câu Nhật của mục ④ (khoiDoan/qa): xem chú thích đầu thiCuoiKy123.ts.
 */
import type { Block, CauNoiAi, Lesson } from '@/components/sach-hoc/types';
import { H, P, TABLE, RECAP, NOTE, Q, MC, qa, khoiDoan, khoiNhom } from './thiCuoiKy123';
import type { Doan, QA, QI } from './thiCuoiKy123';

/** Câu ngữ pháp có số ポイント (bảng "sai câu nào ôn ポイント nào"). */
type NP = { pt: number; q: QI };
const G = (pt: number, q: string, ok: string, bad: string, why: string): NP => ({ pt, q: Q(q, ok, bad, `**ポイント ${pt}** — ${why}`) });

type DocHieu = { tieuDe: string; gioiThieu?: string; paras: string[]; cau: QI[] };
type KT = {
  n: number;
  ten: string;
  pts: string;
  doan: [Doan, Doan];
  qa: QA[];
  tu: QI[];
  han: QI[];
  ngu: NP[];
  doc: { tieuDe: string; paras: string[]; cau: QI[] };
  docHieu: [DocHieu, DocHieu];
  banThan: CauNoiAi[];
  tranh: CauNoiAi[];
};

const MUC: { id: string; label: string; vi: string }[] = [
  { id: 'kiem-tra-ngan-hang', label: '① Ngân hàng câu luyện', vi: 'xáo · làm lại câu sai · ôn tới 100%' },
  { id: 'kiem-tra-viet', label: '② Bài viết 40 câu', vi: 'đúng form lớp · thang 10' },
  { id: 'kiem-tra-doc-hieu', label: '③ Đọc hiểu', vi: 'chữ Hán có furigana ẩn/hiện' },
  { id: 'kiem-tra-noi', label: '④ Nói: đọc to + Q&A', vi: 'như thi JPD113' },
  { id: 'kiem-tra-noi-ai', label: '⑤ Thi nói với AI', vi: 'AI hỏi · bạn nói · AI chấm' },
];
const dieuHuong = (n: number, tru: string): Block => ({
  t: 'moBai',
  title: `📝 Kiểm tra Bài ${n} — 5 phần`,
  items: [
    ...MUC.filter((m) => m.id !== tru).map((m) => ({ id: `b${n}-${m.id}`, label: m.label, vi: m.vi })),
    { id: 'b3-on-tong-b13', label: '🔁 Ôn tổng Bài 1–3', vi: 'gộp cả ba bài' },
  ],
});

function kiemTra(k: KT): Lesson[] {
  const n = k.n;
  const nganHang: Lesson = {
    id: `b${n}-kiem-tra-ngan-hang`,
    kind: 'review',
    title: `📝 Kiểm tra Bài ${n} · ① Ngân hàng câu luyện — xáo ngẫu nhiên, làm lại câu sai, ôn tới 100%`,
    goal: `Làm đi làm lại đủ 10 loại câu của Bài ${n} (từ vựng 2 chiều, chữ Hán, katakana, số–ngày–giờ, chào hỏi, ngữ pháp, ghép câu, dịch, nghe) tới khi thuộc 100%.`,
    minutes: 20,
    blocks: [
      RECAP(`Cách ôn tới 100% — Bài ${n}: ${k.ten}`, [
        'Mỗi ngày bấm **🎲 Xáo 20 câu** (5–7 phút). Câu sai tự vào hộp **🔁 Làm lại câu sai**.',
        'Trước bài kiểm tra trên lớp: **🎯 Câu chưa thuộc** cho tới khi thanh tiến độ lên **100%**.',
        'Lọc theo **loại câu** để luyện đúng chỗ yếu (vd. chỉ "Số · ngày · giờ" hoặc chỉ "Katakana"). Câu nghe: bật loa.',
        'Câu gõ chấp nhận hiragana hoặc romaji (vd. **hatsuka** = はつか). Tiến độ lưu trên máy này.',
        ...(n <= 2 ? ['Luyện như thi trên lớp: chuyển sang thẻ **📝 Đề thi 50 câu** — 5 đề × 50 câu kiểu Socrative, có đồng hồ, chấm khi nộp, điểm theo chủ đề.'] : []),
      ]),
      { t: 'nganHang', id: `b${n}-ngan-hang`, bai: [n], title: `Ngân hàng câu luyện Bài ${n} — ${k.ten}` },
      dieuHuong(n, 'kiem-tra-ngan-hang'),
    ],
  };

  const bang: string[][] = [];
  const nhomPt = new Map<number, number[]>();
  k.ngu.forEach((x, i) => { const so = 21 + i; nhomPt.set(x.pt, [...(nhomPt.get(x.pt) ?? []), so]); });
  bang.push(['1–10 (từ vựng)', `\`b${n}-tu-vung\` — Từ vựng Bài ${n} + ① Ngân hàng câu, lọc "Từ vựng"`]);
  bang.push(['11–20 (chữ Hán)', `\`b${n}-han-lop\` — Chữ Hán của lớp Bài ${n} + \`b${n}-kanji\`; ① lọc "Đọc chữ Hán"`]);
  for (const [pt, cs] of [...nhomPt.entries()].sort((a, b) => a[0] - b[0])) bang.push([cs.map((c) => `Câu ${c}`).join(', '), `**ポイント ${pt}** trong \`b${n}-ngu-phap\`; ① lọc "Ngữ pháp"`]);
  bang.push(['36–40 (đọc hiểu)', `③ Đọc hiểu Bài ${n}: đọc lại cả đoạn, gạch chân từ để hỏi và con số`]);

  const viet: Lesson = {
    id: `b${n}-kiem-tra-viet`,
    kind: 'review',
    title: `📝 Kiểm tra Bài ${n} · ② Bài viết 40 câu đúng form lớp (từ vựng · chữ Hán · ngữ pháp · đọc) — thang 10`,
    goal: `Làm bài kiểm tra 40 câu của Bài ${n} (ポイント ${k.pts}) trong 30 phút, tự chấm thang 10 và biết sai câu nào thì ôn ポイント nào.`,
    minutes: 30,
    blocks: [
      RECAP(`Kiểm tra viết Bài ${n} — 40 câu · 30 phút · 0,25 điểm/câu`, [
        'Khuôn **bài kiểm tra trên lớp**: từ vựng · chữ Hán (đáp án nhiễu là chữ na ná / cách đọc gần giống) · ngữ pháp · đọc hiểu.',
        'Phần chữ Hán **không có furigana**. Làm hết một phần rồi mới bấm xem đáp án.',
        'Mục tiêu **≥ 36/40 câu (9 điểm)**. Câu sai: xem bảng cuối bài để biết ôn ポイント nào.',
      ]),
      TABLE(['Phần', 'Câu', 'Số câu', 'Điểm'], [
        ['I. Từ vựng', '1–10', '10', '2,5'],
        ['II. Chữ Hán', '11–20', '10', '2,5'],
        ['III. Ngữ pháp', '21–35', '15', '3,75'],
        ['IV. Đọc hiểu', '36–40', '5', '1,25'],
        ['Tổng', '', '**40**', '**10**'],
      ]),
      H('I. Từ vựng (câu 1–10)'),
      MC(`b${n}-ktv-tu`, `I. Từ vựng Bài ${n} — câu 1–10`, k.tu),
      H('II. Chữ Hán (câu 11–20)'),
      MC(`b${n}-ktv-han`, 'II. Chữ Hán — câu 11–20: chữ trong 【 】 đọc thế nào / viết bằng chữ nào', k.han),
      H('III. Ngữ pháp (câu 21–35)'),
      MC(`b${n}-ktv-ngu`, `III. Ngữ pháp Bài ${n} — câu 21–35 (mỗi câu ghi ポイント cần ôn)`, k.ngu.map((x) => x.q)),
      H('IV. Đọc hiểu (câu 36–40)'),
      { t: 'passage', title: k.doc.tieuDe, intro: 'Đọc đoạn văn rồi trả lời. Chỗ trống（①）（②）（③）chọn từ thích hợp; câu 39–40 hỏi nội dung.', paras: k.doc.paras.map((text) => ({ text })) },
      MC(`b${n}-ktv-doc`, 'IV. Đọc hiểu — câu 36–40', k.doc.cau),
      H('Thang điểm & sai câu nào ôn ポイント nào'),
      TABLE(
        ['Số câu đúng (/40)', 'Điểm (/10)', 'Làm gì tiếp'],
        [
          ['38 – 40', '9,5 – 10', `✅ Vững Bài ${n} — sang phần ④ Nói và ⑤ Thi nói với AI`],
          ['36 – 37', '9 – 9,25', '✅ Đạt mục tiêu — ôn riêng câu sai'],
          ['32 – 35', '8 – 8,75', 'Ôn ポイント của câu sai rồi làm lại phần đó'],
          ['24 – 31', '6 – 7,75', `Đọc lại ngữ pháp + từ vựng Bài ${n}, làm ① Ngân hàng câu tới ≥ 80%, làm lại bài này sau 1 ngày`],
          ['< 24', '< 6', `⚠️ Học lại Bài ${n} từ đầu (hội thoại → từ vựng → ngữ pháp)`],
        ],
        'Điểm = số câu đúng × 0,25',
      ),
      TABLE(['Câu sai', 'Ôn ở đâu'], bang),
      dieuHuong(n, 'kiem-tra-viet'),
    ],
  };

  const docHieu: Lesson = {
    id: `b${n}-kiem-tra-doc-hieu`,
    kind: 'review',
    title: `📝 Kiểm tra Bài ${n} · ③ Đọc hiểu — 2 bài đọc có chữ Hán (ẩn/hiện furigana)`,
    goal: `Đọc hiểu hai đoạn văn chỉ dùng từ và ngữ pháp đến Bài ${n}, bắt đúng con số, ngày giờ và thông tin được hỏi.`,
    minutes: 15,
    blocks: [
      RECAP('Cách làm', [
        'Lần 1: **bật** furigana, đọc to cả đoạn. Lần 2: **tắt** furigana (nút trên thanh trang) và đọc lại — như đề thật.',
        'Đọc câu hỏi trước, gạch chân từ để hỏi (いつ・どちら・なんさい・いくら・なんじ…) rồi tìm đúng câu trong bài.',
        'Chạm vào chữ Hán bất kỳ để mở thẻ chữ (cách đọc, Hán Việt, thứ tự nét).',
      ]),
      ...k.docHieu.flatMap((d, i): Block[] => [
        { t: 'passage', title: d.tieuDe, intro: d.gioiThieu, paras: d.paras.map((text) => ({ text })) },
        MC(`b${n}-ktd-${i + 1}`, `Câu hỏi — ${d.tieuDe}`, d.cau),
      ]),
      dieuHuong(n, 'kiem-tra-doc-hieu'),
    ],
  };

  const noi: Lesson = {
    id: `b${n}-kiem-tra-noi`,
    kind: 'review',
    title: `📝 Kiểm tra Bài ${n} · ④ Nói như thi JPD113 — 2 đoạn đọc to + 8 câu hỏi về bản thân`,
    goal: `Đọc trôi chảy 2 đoạn chỉ dùng từ và ngữ pháp đến Bài ${n}, và trả lời trọn câu 8 câu hỏi về bản thân như trong phòng thi.`,
    minutes: 25,
    blocks: [
      RECAP(`Kiểm tra nói Bài ${n} — ${k.ten}`, [
        'Làm như thi thật JPD113: **30 giây** nhìn đoạn đọc → đọc to MỘT lượt → mở máy chấm phát âm từng câu.',
        'Chữ **in đậm** = chữ Hán của lớp bị gạch chân trên đề thật (không furigana).',
        'Q&A: nghe câu hỏi ở khối 🎤, ghi âm câu trả lời **trọn câu + 1 ý thêm**, so với 2 cách trả lời mẫu, rồi bấm **AI chấm**.',
      ]),
      ...khoiDoan(k.doan[0], `b${n}-ktn-r1`, `Đọc to 1 — ${k.doan[0].ten}`),
      ...khoiDoan(k.doan[1], `b${n}-ktn-r2`, `Đọc to 2 — ${k.doan[1].ten}`),
      ...khoiNhom({ ma: `Q&A Bài ${n}`, ten: k.ten, slug: 'qa', ds: k.qa }, `b${n}-ktn`),
      NOTE('Giữ điểm ở phần hỏi–đáp', [
        'Câu có/không (～ですか) ⇒ **はい／いいえ + nhắc lại cả câu**. Câu có từ để hỏi (どちら・いつ・何・いくら・何時) ⇒ **không** mở đầu bằng はい.',
        'Không nghe rõ ⇒ nói 「もう いちど おねがいします」 (được hỏi lại tối đa 3 lần) — đừng im lặng.',
        'Nói về mình: không thêm **さん**, không thêm **お** (~~わたしの おなまえ~~).',
      ]),
      dieuHuong(n, 'kiem-tra-noi'),
    ],
  };

  const noiAi: Lesson = {
    id: `b${n}-kiem-tra-noi-ai`,
    kind: 'review',
    title: `📝 Kiểm tra Bài ${n} · ⑤ Thi nói với AI — AI hỏi về bạn + hỏi theo tranh, chấm và sửa từng câu`,
    goal: `Trả lời bằng lời nói các câu hỏi của Bài ${n} từ dễ đến khó, được AI chấm thang 10, chỉ lỗi ngữ pháp/từ và gợi ý câu đúng + câu nâng cao.`,
    minutes: 20,
    blocks: [
      RECAP('Thi nói với AI — làm thế nào', [
        'Bấm **Trả lời (ghi âm)** → nói → **Xong** → **Nộp cho AI chấm**. Không có micro / đang ở chỗ ồn: bấm **Gõ thay vì nói**.',
        'AI chấm **thang 10**: đúng câu hỏi (4) · ngữ pháp & trợ từ (3) · từ & số đọc đúng (2) · trả lời trọn câu (1).',
        'Muốn khó hơn: bật **Ẩn chữ câu hỏi** — chỉ nghe như thi thật.',
        'Cần **đăng nhập** để AI chấm (mỗi lượt chấm tốn tiền máy — đừng nộp lặp một câu). Chưa đăng nhập vẫn luyện được với **Xem câu mẫu**.',
      ]),
      H('(a) AI hỏi về bản thân bạn'),
      { t: 'thiNoiAi', id: `b${n}-noi-ai-ban-than`, bai: n, kieu: 'ban-than', cau: k.banThan },
      H('(b) AI đưa tranh rồi hỏi'),
      { t: 'thiNoiAi', id: `b${n}-noi-ai-tranh`, bai: n, kieu: 'tranh', cau: k.tranh },
      dieuHuong(n, 'kiem-tra-noi-ai'),
    ],
  };

  return [nganHang, viet, docHieu, noi, noiAi];
}

/* ═══════════════════════════ BÀI 1 — tên · nước · nghề · tuổi · sinh nhật · sở thích ═══════════════════════════ */

const KT1: KT = {
  n: 1, ten: 'Tự giới thiệu: tên, nước, nghề, tuổi, sinh nhật, sở thích', pts: '1–6',
  doan: [
    {
      ma: 'K1-1', ten: 'Tự giới thiệu',
      cau: [
        ['はじめまして。', 'Rất vui được gặp.'],
        ['{!私|わたし} は ^ラン です。', 'Tôi là Lan.'],
        ['^ベトナム-{!人|じん} です。', 'Tôi là người Việt Nam.'],
        ['^FPT {大学|だいがく} の {!学生|がくせい} です。 はたち です。', 'Tôi là sinh viên Đại học FPT. Tôi 20 tuổi.'],
        ['{誕生日|たんじょうび} は {八月|はちがつ} {四日|よっか} です。', 'Sinh nhật tôi là ngày 4 tháng 8.'],
        ['{趣味|しゅみ} は サッカー と テニス です。', 'Sở thích là bóng đá và tennis.'],
        ['{!私|わたし} の {!日本語|にほんご} の {先生|せんせい} は ^タナカ-{先生|せんせい} です。', 'Giáo viên tiếng Nhật của tôi là thầy Tanaka.'],
        ['どうぞ よろしく お{願|ねが}いします。', 'Rất mong được giúp đỡ.'],
      ],
      meo: ['{八月|はちがつ}{四日|よっか}: ngày 4 = **よっか** (không phải よんにち).', '学生 = がく**せい** (trường âm), 日本語 = にほん**ご**.'],
    },
    {
      ma: 'K1-2', ten: 'Giới thiệu cô Mai',
      cau: [
        ['^マイ-さん は ^ベトナム-{!人|じん} です。', 'Chị Mai là người Việt Nam.'],
        ['^ハノイ の {!日本語|にほんご} {!学校|がっこう} の {先生|せんせい} です。', 'Chị là giáo viên trường tiếng Nhật ở Hà Nội.'],
        ['{二十五歳|にじゅうごさい} です。', 'Chị 25 tuổi.'],
        ['{誕生日|たんじょうび} は {十二月|じゅうにがつ} {二十日|はつか} です。', 'Sinh nhật là ngày 20 tháng 12.'],
        ['{趣味|しゅみ} は {映画|えいが} と {料理|りょうり} です。', 'Sở thích là phim và nấu ăn.'],
        ['^ケン-さん も {先生|せんせい} です。 {!日本人|にほんじん} です。', 'Anh Ken cũng là giáo viên. Anh là người Nhật.'],
        ['^ケン-さん の {趣味|しゅみ} も {映画|えいが} です。', 'Sở thích của anh Ken cũng là phim.'],
      ],
      meo: ['{二十日|はつか} = ngày 20 — khác {二十歳|はたち} (20 tuổi).', 'Nói nghề của NGƯỜI KHÁC dùng {先生|せんせい}; {日本人|にほんじん} đọc **じん**.'],
    },
  ],
  qa: [
    qa('お{名前|なまえ} は？', 'Tên bạn là gì?', ['{私|わたし} の {名前|なまえ} は ^ラン です。', 'Tên tôi là Lan.'], ['^ラン です。 どうぞ よろしく お{願|ねが}いします。', 'Tôi là Lan. Rất mong được giúp đỡ.'], 'Nói về mình: **không** thêm お／さん (~~わたしの おなまえ~~, ~~ランさんです~~) — ポイント 1, 4.'),
    qa('お{国|くに} は どちら です か。', 'Bạn đến từ nước nào?', ['^ベトナム です。', 'Việt Nam.'], ['^ベトナム です。 ^ベトナム-{人|じん} です。', 'Việt Nam. Tôi là người Việt Nam.'], 'どちら ⇒ tên nước, **không** mở đầu はい (ポイント 3).'),
    qa('お{仕事|しごと} は？', 'Bạn làm nghề gì?', ['{学生|がくせい} です。', 'Tôi là sinh viên.'], ['{学生|がくせい} です。 ^FPT {大学|だいがく} の {学生|がくせい} です。', 'Tôi là sinh viên. Sinh viên Đại học FPT.'], 'Thêm 1 ý bằng **N1 の N2** (ポイント 4).'),
    qa('{何歳|なんさい} です か。', 'Bạn bao nhiêu tuổi?', ['はたち です。', 'Tôi 20 tuổi.'], ['{十九歳|じゅうきゅうさい} です。', 'Tôi 19 tuổi.'], '20 tuổi = **はたち**; 19 = じゅう**きゅう**さい; 18 = じゅう**はっ**さい.'),
    qa('{誕生日|たんじょうび} は いつ です か。', 'Sinh nhật bạn khi nào?', ['{四月|しがつ} {一日|ついたち} です。', 'Ngày 1 tháng 4.'], ['{私|わたし} の {誕生日|たんじょうび} は {九月|くがつ} {二十日|はつか} です。', 'Sinh nhật tôi là ngày 20 tháng 9.'], 'Tháng trước, ngày sau. Bất quy tắc: しがつ・しちがつ・くがつ; ついたち・はつか・よっか (ポイント 3).'),
    qa('{趣味|しゅみ} は {何|なん} です か。', 'Sở thích của bạn là gì?', ['{音楽|おんがく} です。', 'Âm nhạc.'], ['{私|わたし} の {趣味|しゅみ} は サッカー と {映画|えいが} です。', 'Sở thích của tôi là bóng đá và phim.'], 'Hai sở thích nối bằng **と** (ポイント 5).'),
    qa('{会社員|かいしゃいん} です か。', 'Bạn là nhân viên công ty à?', ['いいえ、 {会社員|かいしゃいん} じゃ ありません。 {学生|がくせい} です。', 'Không, tôi không phải nhân viên công ty. Tôi là sinh viên.'], ['いいえ、 {学生|がくせい} です。 ^FPT {大学|だいがく} の {学生|がくせい} です。', 'Không, tôi là sinh viên. Sinh viên Đại học FPT.'], 'Câu có/không ⇒ **いいえ + じゃありません** + câu đúng (ポイント 2).'),
    qa('どこ の {学生|がくせい} です か。', 'Bạn là sinh viên trường nào?', ['^FPT {大学|だいがく} の {学生|がくせい} です。', 'Tôi là sinh viên Đại học FPT.'], ['^ハノイ の ^FPT {大学|だいがく} の {学生|がくせい} です。', 'Tôi là sinh viên Đại học FPT ở Hà Nội.'], 'Trả lời bằng **tên trường の 学生です** (ポイント 4).'),
  ],
  tu: [
    Q('わたしの（　）は サッカーです。', 'しゅみ', 'なまえ | くに | しごと', 'Sở thích = **しゅみ**.'),
    Q('「おくには どちらですか。」「（　）です。」', 'タイ', 'がくせい | はたち | テニス', 'Hỏi nước ⇒ tên nước: **タイ**.'),
    Q('マリアさんは（　）じんです。(Brazil)', 'ブラジル', 'ブラシル | プラジル | ブラジリ', 'Brazil = **ブラジル** (ブ có ゛, ジ có ゛).'),
    Q('「どうぞ よろしく おねがいします。」「（　）、よろしく おねがいします。」', 'こちらこそ', 'そうですか | すみません | どういたしまして', 'Đáp よろしく ⇒ **こちらこそ**.'),
    Q('Từ nào là NGHỀ NGHIỆP?', 'かいしゃいん', 'たんじょうび | しゅみ | おくに', '会社員 = nhân viên công ty.'),
    Q('わたしの（　）は ５がつ みっかです。', 'たんじょうび', 'しごと | なまえ | しゅみ', 'Ngày tháng ⇒ **たんじょうび** (sinh nhật).'),
    Q('「（　）は どちらですか。」「ロシアです。」', 'おくに', 'おなまえ | おしごと | しゅみ', 'Trả lời ロシア (tên nước) ⇒ hỏi **お国**.'),
    Q('「おんがく」 nghĩa là:', 'âm nhạc', 'phim | du lịch | bơi lội', '音楽 = **âm nhạc**; 映画 = phim.'),
    Q('「りょこう」 nghĩa là:', 'du lịch', 'nấu ăn | đọc sách | thể thao', '旅行 = **du lịch**; 料理 = nấu ăn.'),
    Q('「（　）。わたしは ランです。」 — câu chào khi gặp lần đầu:', 'はじめまして', 'こちらこそ | いただきます | おやすみなさい', 'Lần đầu gặp ⇒ **はじめまして**.'),
  ],
  han: [
    Q('【私】', 'わたし', 'わだし | わたく | わし', '私 = **わたし**.'),
    Q('【学生】', 'がくせい', 'がっせい | がくしょう | せいがく', '学生 = **がくせい**.'),
    Q('【学校】', 'がっこう', 'がくこう | がっこ | こうがく', '学校 = **がっこう** (っ + trường âm).'),
    Q('【日本人】', 'にほんじん', 'にほんひと | にほんにん | にほんご', '～人 sau tên nước = **じん**.'),
    Q('【日本語】', 'にほんご', 'にほんじん | にほんごう | にちほんご', '日本語 = **にほんご**.'),
    Q('【この人】', 'このひと', 'このじん | このにん | このひど', '人 đứng riêng = **ひと**.'),
    Q('【１９才】', 'じゅうきゅうさい', 'じゅうくさい | じゅうきゅうざい | じゅうここのさい', '才 (= 歳) đọc **さい**; 19 tuổi = じゅう**きゅう**さい.'),
    Q('がくせい【　】', '学生', '学先 | 字生 | 学正', 'がくせい = **学生**.'),
    Q('にほんご【　】', '日本語', '日木語 | 目本語 | 日本話', 'にほんご = **日本語** (本 có nét ngang dưới).'),
    Q('がっこう【　】', '学校', '学交 | 字校 | 学枚', 'がっこう = **学校**.'),
  ],
  ngu: [
    G(1, 'わたし（　）キムです。', 'は', 'の | も | と', '**N1 は N2 です**.'),
    G(1, 'Câu nào ĐÚNG?', 'わたしは かいしゃいんです。', 'わたしは かいしゃいんさんです。 | わたしの かいしゃいんです。 | わたしは です かいしゃいん。', 'Không thêm さん cho mình; です ở cuối câu.'),
    G(2, 'ナタポンさんは タイじん（　）。(câu hỏi)', 'ですか', 'です | じゃありません | の', 'Câu hỏi = **～ですか**.'),
    G(2, '「ワンさんは がくせいですか。」「いいえ、がくせい（　）。」', 'じゃありません', 'です | ですか | も', 'Phủ định = **じゃありません**.'),
    G(2, '「ミラーさんは アメリカじんですか。」「（　）、アメリカじんです。」', 'はい', 'いいえ | どちら | そうですか', 'Khẳng định ⇒ **はい**.'),
    G(3, '「（　）さいですか。」「はたちです。」', 'なん', 'いつ | どちら | なに', 'Hỏi tuổi = **なんさい**.'),
    G(3, '「おくには（　）ですか。」「ベトナムです。」', 'どちら', 'いつ | なんさい | なん', 'Hỏi nước (lịch sự) = **どちら**.'),
    G(3, '「たんじょうびは（　）ですか。」「２がつ じゅうよっかです。」', 'いつ', 'どちら | なんさい | なん', 'Hỏi thời điểm = **いつ**.'),
    G(3, '「しゅみは なんですか。」 — câu trả lời đúng:', 'りょうりです。', 'はい、りょうりです。 | りょうりじゃありません。 | いつですか。', 'Từ để hỏi ⇒ **không** dùng はい／いいえ.'),
    G(4, 'わたしは にほんごがっこう（　）がくせいです。', 'の', 'は | と | も', '**N1 の N2**: sinh viên CỦA trường tiếng Nhật.'),
    G(4, '「どこの がくせいですか。」 — câu trả lời đúng:', 'ハノイだいがくの がくせいです。', 'ハノイだいがくです がくせい。 | がくせいの ハノイだいがくです。 | ハノイだいがくと がくせいです。', 'Trường **の** 学生です.'),
    G(4, 'Câu nào SAI?', 'わたしの おなまえは ランです。', 'わたしの なまえは ランです。 | おなまえは？ | ランです。', 'Không thêm **お** cho tên của MÌNH.'),
    G(5, 'わたしの しゅみは えいが（　）どくしょです。', 'と', 'も | の | は', 'Nối hai danh từ = **と**.'),
    G(6, 'ランさんは １９さいです。ホアさん（　）１９さいです。', 'も', 'と | の | か', 'Giống thông tin trước ⇒ **も**.'),
    G(6, '「マイさんも がくせいですか。」「いいえ、マイさんは（　）。」', 'かいしゃいんです', 'がくせいです | がくせいも です | かいしゃいんも です', 'Khác ⇒ quay về **は** + thông tin đúng.'),
  ],
  doc: {
    tieuDe: 'IV. Đọc hiểu — 「わたしと キムさん」',
    paras: [
      'わたしは グエン・ミンです。ベトナム（①）です。FPTだいがくの がくせいです。はたちです。たんじょうびは しちがつ ようかです。しゅみは サッカー（②）えいがです。',
      'キムさんは かんこくじんです。キムさん（③）FPTだいがくの がくせいです。キムさんは じゅうきゅうさいです。キムさんの しゅみは りょこうと りょうりです。',
    ],
    cau: [
      Q('（①）に はいる ことば', 'じん', 'ご | の | さん', 'Người Việt Nam = ベトナム**じん**.'),
      Q('（②）に はいる ことば', 'と', 'も | の | は', 'Hai sở thích ⇒ **と**.'),
      Q('（③）に はいる ことば', 'も', 'と | の | か', 'Kim **cũng** là sinh viên FPT ⇒ **も**.'),
      Q('Câu nào ĐÚNG với đoạn văn?', 'Sinh nhật của Minh là ngày 8 tháng 7.', 'Minh 19 tuổi. | Kim là người Việt Nam. | Kim học trường khác Minh.', 'しちがつ ようか = **ngày 8 tháng 7**.'),
      Q('Sở thích của Kim là gì?', 'Du lịch và nấu ăn', 'Bóng đá và phim | Nấu ăn và đọc sách | Du lịch và âm nhạc', 'りょこう と りょうり.'),
    ],
  },
  docHieu: [
    {
      tieuDe: 'Bài đọc A — 「わたしの クラス」',
      gioiThieu: 'Hoa giới thiệu mình và lớp tiếng Nhật.',
      paras: [
        '{私|わたし}は グエン・ホアです。ベトナム{人|じん}です。FPT{大学|だいがく}の{学生|がくせい}です。{十九歳|じゅうきゅうさい}です。{誕生日|たんじょうび}は{十月|じゅうがつ}{九日|ここのか}です。{趣味|しゅみ}は{読書|どくしょ}と{音楽|おんがく}です。',
        'クラスの{先生|せんせい}は{山田|やまだ}{先生|せんせい}です。{日本人|にほんじん}です。{先生|せんせい}の{趣味|しゅみ}は{旅行|りょこう}です。',
        'ワンさんは{中国人|ちゅうごくじん}です。ワンさんも{十九歳|じゅうきゅうさい}です。ワンさんの{趣味|しゅみ}は サッカーです。',
      ],
      cau: [
        Q('ホアさんは なんさいですか。', '19 tuổi', '20 tuổi | 9 tuổi | 10 tuổi', '{十九歳|じゅうきゅうさい} = 19 tuổi.'),
        Q('ホアさんの たんじょうびは いつですか。', 'Ngày 9 tháng 10', 'Ngày 10 tháng 9 | Ngày 19 tháng 10 | Ngày 9 tháng 4', '{十月|じゅうがつ}{九日|ここのか} = ngày 9 tháng 10.'),
        Q('Thầy/cô Yamada là người nước nào?', 'Nhật Bản', 'Trung Quốc | Việt Nam | Hàn Quốc', '{日本人|にほんじん}です.'),
        Q('Ai thích bóng đá?', 'Wang', 'Hoa | Thầy/cô Yamada | Không ai', 'ワンさんの{趣味|しゅみ}は サッカーです.'),
        Q('Câu nào ĐÚNG?', 'Hoa và Wang cùng 19 tuổi.', 'Wang là người Việt Nam. | Sở thích của Hoa là du lịch. | Thầy/cô Yamada là sinh viên.', 'ワンさん**も**{十九歳|じゅうきゅうさい}です.'),
      ],
    },
    {
      tieuDe: 'Bài đọc B — 「マリアさんの じこしょうかい」',
      gioiThieu: 'Chị Maria tự giới thiệu ở buổi gặp mặt.',
      paras: [
        'こんにちは。{私|わたし}は マリア・シルバです。ブラジル{人|じん}です。IMCの{社員|しゃいん}です。',
        '{二十八歳|にじゅうはっさい}です。{誕生日|たんじょうび}は{三月|さんがつ}{三日|みっか}です。{趣味|しゅみ}は{料理|りょうり}です。ブラジルの{料理|りょうり}と{日本|にほん}の{料理|りょうり}です。どうぞ よろしく お{願|ねが}いします。',
      ],
      cau: [
        Q('マリアさんの おくには どちらですか。', 'Brazil', 'Mỹ | Ý | Úc', 'ブラジル{人|じん}です.'),
        Q('Công việc của Maria là gì?', 'Nhân viên công ty IMC', 'Sinh viên | Giáo viên | Du học sinh', 'IMCの{社員|しゃいん} = nhân viên của công ty IMC.'),
        Q('Maria bao nhiêu tuổi?', '28 tuổi', '38 tuổi | 18 tuổi | 23 tuổi', '{二十八歳|にじゅうはっさい} = 28 tuổi.'),
        Q('Sinh nhật của Maria là ngày nào?', 'Ngày 3 tháng 3', 'Ngày 3 tháng 1 | Ngày 30 tháng 3 | Ngày 13 tháng 3', '{三月|さんがつ}{三日|みっか}.'),
        Q('Sở thích của Maria là gì?', 'Nấu ăn (món Brazil và món Nhật)', 'Du lịch Nhật Bản | Âm nhạc Brazil | Đọc sách', '{趣味|しゅみ}は{料理|りょうり}です.'),
      ],
    },
  ],
  banThan: [
    { muc: 1, hoi: 'お{名前|なまえ}は？', vi: 'Tên bạn là gì?', mau: ['{私|わたし}の{名前|なまえ}は ランです。', 'ランです。どうぞ よろしく お{願|ねが}いします。'] },
    { muc: 1, hoi: 'お{国|くに}は どちらですか。', vi: 'Bạn đến từ nước nào?', mau: ['ベトナムです。', 'ベトナムです。ベトナム{人|じん}です。'] },
    { muc: 1, hoi: 'お{仕事|しごと}は？', vi: 'Bạn làm nghề gì?', mau: ['{学生|がくせい}です。', '{学生|がくせい}です。FPT{大学|だいがく}の{学生|がくせい}です。'] },
    { muc: 2, hoi: '{何歳|なんさい}ですか。', vi: 'Bạn bao nhiêu tuổi?', mau: ['はたちです。', '{十九歳|じゅうきゅうさい}です。'] },
    { muc: 2, hoi: '{誕生日|たんじょうび}は いつですか。', vi: 'Sinh nhật bạn khi nào?', mau: ['{八月|はちがつ}{四日|よっか}です。', '{私|わたし}の{誕生日|たんじょうび}は {四月|しがつ}{一日|ついたち}です。'] },
    { muc: 2, hoi: '{趣味|しゅみ}は {何|なん}ですか。', vi: 'Sở thích của bạn là gì?', mau: ['{音楽|おんがく}です。', '{私|わたし}の{趣味|しゅみ}は サッカーと{映画|えいが}です。'] },
    { muc: 3, hoi: 'どこの{学生|がくせい}ですか。', vi: 'Bạn là sinh viên trường nào?', mau: ['FPT{大学|だいがく}の{学生|がくせい}です。'] },
    { muc: 3, hoi: '{日本人|にほんじん}ですか。', vi: 'Bạn là người Nhật à?', mau: ['いいえ、{日本人|にほんじん}じゃありません。ベトナム{人|じん}です。'] },
    { muc: 3, hoi: 'はじめまして。{自己紹介|じこしょうかい}を お{願|ねが}いします。', vi: 'Chào bạn. Bạn hãy tự giới thiệu.', mau: ['はじめまして。{私|わたし}は ランです。ベトナム{人|じん}です。FPT{大学|だいがく}の{学生|がくせい}です。はたちです。{趣味|しゅみ}は{音楽|おんがく}です。どうぞ よろしく お{願|ねが}いします。'] },
  ],
  tranh: [
    {
      muc: 1, anh: 'ai-dtn-jpd113-noi-de-1', the: ['なまえ：ナリン', 'くに：タイ', 'しごと：{学生|がくせい}', 'とし：18{才|さい}', 'たんじょうび：7月7日'],
      moTa: 'Tranh: chân dung một cô gái trẻ khoảng 18–20 tuổi, áo sơ mi xanh nhạt, đeo túi sinh viên. Thẻ: tên ナリン, nước タイ (Thái Lan), nghề 学生 (sinh viên), 18 tuổi, sinh nhật 7/7 (しちがつ なのか).',
      hoi: 'この{人|ひと}の お{名前|なまえ}は？', vi: 'Tên của người này là gì?', mau: ['この{人|ひと}の{名前|なまえ}は ナリンさんです。', 'ナリンさんです。'],
    },
    {
      muc: 1, anh: 'ai-dtn-jpd113-noi-de-1', the: ['なまえ：ナリン', 'くに：タイ', 'しごと：{学生|がくせい}', 'とし：18{才|さい}', 'たんじょうび：7月7日'],
      moTa: 'Như trên: ナリン, タイ, 学生, 18 tuổi, sinh nhật 7/7.',
      hoi: 'ナリンさんの お{国|くに}は どちらですか。', vi: 'Narin đến từ nước nào?', mau: ['タイです。', 'ナリンさんは タイ{人|じん}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-1', the: ['なまえ：ナリン', 'くに：タイ', 'しごと：{学生|がくせい}', 'とし：18{才|さい}', 'たんじょうび：7月7日'],
      moTa: 'Như trên: ナリン, タイ, 学生, 18 tuổi (じゅうはっさい), sinh nhật 7/7.',
      hoi: 'ナリンさんは {何歳|なんさい}ですか。', vi: 'Narin bao nhiêu tuổi?', mau: ['{十八歳|じゅうはっさい}です。', 'ナリンさんは {十八歳|じゅうはっさい}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-1', the: ['なまえ：ナリン', 'くに：タイ', 'しごと：{学生|がくせい}', 'とし：18{才|さい}', 'たんじょうび：7月7日'],
      moTa: 'Như trên. Sinh nhật 7/7 = しちがつ なのか.',
      hoi: 'ナリンさんの{誕生日|たんじょうび}は いつですか。', vi: 'Sinh nhật của Narin khi nào?', mau: ['{七月|しちがつ}{七日|なのか}です。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-1', the: ['なまえ：ナリン', 'くに：タイ', 'しごと：{学生|がくせい}', 'とし：18{才|さい}', 'たんじょうび：7月7日'],
      moTa: 'Như trên. Narin là sinh viên, không phải nhân viên công ty.',
      hoi: 'ナリンさんは {会社員|かいしゃいん}ですか。', vi: 'Narin là nhân viên công ty à?', mau: ['いいえ、{会社員|かいしゃいん}じゃありません。{学生|がくせい}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-21', the: ['なまえ：アナ', 'くに：イタリア', 'しごと：かいしゃいん', 'とし：24{才|さい}', 'しゅみ：りょうり'],
      moTa: 'Tranh: một phụ nữ trẻ mặc vest, đeo thẻ nhân viên, cầm sách nấu ăn. Thẻ: tên アナ, nước イタリア (Ý), nghề 会社員, 24 tuổi (にじゅうよんさい), sở thích 料理 (nấu ăn).',
      hoi: 'アナさんの お{仕事|しごと}は？', vi: 'Công việc của Ana là gì?', mau: ['{会社員|かいしゃいん}です。', 'アナさんは {会社員|かいしゃいん}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-21', the: ['なまえ：アナ', 'くに：イタリア', 'しごと：かいしゃいん', 'とし：24{才|さい}', 'しゅみ：りょうり'],
      moTa: 'Như trên: アナ, イタリア, 会社員, 24 tuổi, sở thích nấu ăn.',
      hoi: 'アナさんの {趣味|しゅみ}は {何|なん}ですか。', vi: 'Sở thích của Ana là gì?', mau: ['{料理|りょうり}です。', 'アナさんの{趣味|しゅみ}は{料理|りょうり}です。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-21', the: ['なまえ：アナ', 'くに：イタリア', 'しごと：かいしゃいん', 'とし：24{才|さい}', 'しゅみ：りょうり'],
      moTa: 'Như trên. Ana là người Ý, 24 tuổi.',
      hoi: 'アナさんは アメリカ{人|じん}ですか。', vi: 'Ana là người Mỹ à?', mau: ['いいえ、アメリカ{人|じん}じゃありません。イタリア{人|じん}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-20', the: ['なまえ：ジョン', 'くに：アメリカ', 'しごと：{高校|こうこう}の{学生|がくせい}', 'しゅみ：サッカーと{音楽|おんがく}'],
      moTa: 'Tranh: một nam sinh trẻ tóc ngắn, ôm quả bóng đá, đeo tai nghe. Thẻ: tên ジョン, nước アメリカ (Mỹ), học sinh trường cấp 3 (高校), sở thích bóng đá và âm nhạc.',
      hoi: 'ジョンさんの {趣味|しゅみ}は {何|なん}ですか。', vi: 'Sở thích của John là gì?', mau: ['サッカーと{音楽|おんがく}です。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-20', the: ['なまえ：ジョン', 'くに：アメリカ', 'しごと：{高校|こうこう}の{学生|がくせい}', 'しゅみ：サッカーと{音楽|おんがく}'],
      moTa: 'Như trên. John học trường cấp 3, không phải đại học.',
      hoi: 'ジョンさんは {大学|だいがく}の{学生|がくせい}ですか。', vi: 'John là sinh viên đại học à?', mau: ['いいえ、{大学|だいがく}の{学生|がくせい}じゃありません。{高校|こうこう}の{学生|がくせい}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-9', the: ['{先生|せんせい}：{山田|やまだ}（{日本人|にほんじん}）', '{学生|がくせい}：リン（ベトナム{人|じん}）', '{日本語学校|にほんごがっこう}'],
      moTa: 'Tranh: lớp học — một người đàn ông đeo kính đứng giảng ở bảng (thầy 山田, người Nhật) và một cô gái trẻ ngồi học (リン, người Việt Nam). Trường tiếng Nhật.',
      hoi: 'この{人|ひと}は {学生|がくせい}ですか。', vi: '(Chỉ người đàn ông đeo kính) Người này là sinh viên à?', mau: ['いいえ、{学生|がくせい}じゃありません。{先生|せんせい}です。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-9', the: ['{先生|せんせい}：{山田|やまだ}（{日本人|にほんじん}）', '{学生|がくせい}：リン（ベトナム{人|じん}）', '{日本語学校|にほんごがっこう}'],
      moTa: 'Như trên. Thầy 山田 dạy ở trường tiếng Nhật; リン là người Việt Nam.',
      hoi: 'リンさんも {日本人|にほんじん}ですか。', vi: 'Linh cũng là người Nhật à?', mau: ['いいえ、リンさんは ベトナム{人|じん}です。', 'いいえ、{日本人|にほんじん}じゃありません。ベトナム{人|じん}です。'],
    },
  ],
};

/* ═══════════════════════════ BÀI 2 — mua sắm · ăn uống · số tiền · ここ／これ／この ═══════════════════════════ */

const KT2: KT = {
  n: 2, ten: 'Mua sắm, ăn uống: giá tiền, tầng, của ai, của nước nào', pts: '7–15',
  doan: [
    {
      ma: 'K2-1', ten: 'Ở nhà hàng Sakura',
      cau: [
        ['ここ は ^サクラ-レストラン です。', 'Đây là nhà hàng Sakura.'],
        ['レストラン は {!五|ご}かい です。 エレベーター は あそこ です。', 'Nhà hàng ở tầng 5. Thang máy ở đằng kia.'],
        ['カレー は {!八百円|はっぴゃくえん} です。', 'Cà ri 800 yên.'],
        ['ハンバーグ は {!千二百円|せんにひゃくえん} です。', 'Thịt băm viên 1.200 yên.'],
        ['コーヒー は {!三百円|さんびゃくえん} です。', 'Cà phê 300 yên.'],
        ['すみません。 カレー を {!一|ひと}つ ください。', 'Xin lỗi, cho tôi một suất cà ri.'],
        ['それから、 コーヒー を {!二|ふた}つ ください。', 'Và cho tôi hai cà phê.'],
      ],
      meo: ['{八百円|はっぴゃくえん} · {三百円|さんびゃくえん}: chú ý ぴゃく／びゃく.', '{一|ひと}つ · {二|ふた}つ — đếm đồ vật, không đọc いち／に.'],
    },
    {
      ma: 'K2-2', ten: 'Ở siêu thị',
      cau: [
        ['ここ は ^ハノイ の スーパー です。', 'Đây là siêu thị ở Hà Nội.'],
        ['{!一|いっ}かい は {野菜|やさい} と {魚|さかな} です。', 'Tầng 1 là rau và cá.'],
        ['{!二|に}かい は {肉|にく} と パン です。', 'Tầng 2 là thịt và bánh mì.'],
        ['この リンゴ は {!一|ひと}つ {!百五十円|ひゃくごじゅうえん} です。', 'Táo này 150 yên một quả.'],
        ['イチゴ は {!六百円|ろっぴゃくえん} です。 {!日本|にほん} の イチゴ です。', 'Dâu tây 600 yên. Dâu tây của Nhật.'],
        ['じゃ、 リンゴ を {!三|みっ}つ ください。', 'Thế thì cho tôi ba quả táo.'],
        ['レジ は あそこ です。', 'Quầy thu ngân ở đằng kia.'],
      ],
      meo: ['{一|いっ}かい = tầng 1 (いっかい); {三|みっ}つ = 3 cái (みっつ).', '{六百円|ろっぴゃくえん}: ろっ**ぴゃく**.'],
    },
  ],
  qa: [
    qa('それ は {何|なん} です か。', '(Giám thị chỉ vào điện thoại trong tay bạn) Đó là cái gì?', ['これ は {携帯|けいたい} {電話|でんわ} です。', 'Đây là điện thoại di động.'], ['これ は {私|わたし} の {携帯|けいたい} {電話|でんわ} です。', 'Đây là điện thoại của tôi.'], 'Đồ trong tay BẠN: giám thị hỏi それ ⇒ bạn đáp **これ** (ポイント 7).'),
    qa('その かばん は だれ の です か。', 'Cái túi đó là của ai?', ['{私|わたし} の です。', 'Của tôi.'], ['この かばん は {私|わたし} の です。', 'Cái túi này là của tôi.'], 'Bỏ danh từ sau の: **わたしのです** (ポイント 14).'),
    qa('その {時計|とけい} は どこ の {時計|とけい} です か。', 'Đồng hồ đó là đồng hồ nước nào?', ['{日本|にほん} の {時計|とけい} です。', 'Đồng hồ Nhật.'], ['{中国|ちゅうごく} の {時計|とけい} です。 {三千円|さんぜんえん} です。', 'Đồng hồ Trung Quốc. Giá 3.000 yên.'], 'どこの ⇒ **nước の N** (ポイント 13); 3.000 = さん**ぜん**.'),
    qa('その {本|ほん} は {何|なん} の {本|ほん} です か。', 'Quyển sách đó là sách gì?', ['{日本語|にほんご} の {本|ほん} です。', 'Sách tiếng Nhật.'], ['{料理|りょうり} の {本|ほん} です。 {私|わたし} の です。', 'Sách nấu ăn. Của tôi.'], 'なんの ⇒ NỘI DUNG (ポイント 12).'),
    qa('トイレ は どこ です か。', 'Nhà vệ sinh ở đâu?', ['あそこ です。', 'Ở đằng kia.'], ['トイレ は {二階|にかい} です。 エレベーター は あそこ です。', 'Nhà vệ sinh ở tầng 2. Thang máy ở đằng kia.'], 'Nơi chốn ⇒ ここ／そこ／あそこ／～階 (ポイント 9).'),
    qa('コーヒー は いくら です か。', 'Cà phê bao nhiêu tiền?', ['{三百円|さんびゃくえん} です。', '300 yên.'], ['コーヒー は {三百五十円|さんびゃくごじゅうえん} です。', 'Cà phê 350 yên.'], '300 = さん**びゃく** (ポイント 11).'),
    qa('「ví」 は {日本語|にほんご} で {何|なん} です か。', '“Ví” tiếng Nhật là gì?', ['{財布|さいふ} です。', 'Là さいふ.'], ['{日本語|にほんご} で {財布|さいふ} です。', 'Tiếng Nhật là さいふ.'], '**～は 日本語で 何ですか** (ポイント 15).'),
    qa('レストラン は {何階|なんがい} です か。', 'Nhà hàng ở tầng mấy?', ['{五階|ごかい} です。', 'Tầng 5.'], ['レストラン は {五階|ごかい} です。 エスカレーター は あそこ です。', 'Nhà hàng ở tầng 5. Thang cuốn ở đằng kia.'], '何階 = なん**がい**; tầng 5 = ごかい (ポイント 9).'),
  ],
  tu: [
    Q('(Bạn muốn trả tiền)「すみません、（　）は どこですか。」「あそこです。」', 'レジ', 'ペン | カメラ | パン', 'Quầy thu ngân = **レジ**.'),
    Q('Khách vào cửa hàng, nhân viên nói 「（　）。」', 'いらっしゃいませ', 'いただきます | どういたしまして | おかえりなさい', 'Chào khách = **いらっしゃいませ**.'),
    Q('「（　）は ぶたにくの りょうりです。」', 'とんかつ', 'ケーキ | コーヒー | パン', 'Món thịt lợn chiên xù = **とんかつ**.'),
    Q('“thang máy” tiếng Nhật là:', 'エレベーター', 'エスカレーター | レストラン | インフォメーション', 'Thang máy = **エレベーター**; thang cuốn = エスカレーター.'),
    Q('「これは わたしの（　）です。」(ví tiền)', 'さいふ', 'とけい | かばん | くつ', 'Ví = **さいふ** (財布).'),
    Q('「この みずは（　）ですか。」「１００えんです。」', 'いくら', 'いくつ | なんがい | だれの', 'Hỏi giá = **いくら**.'),
    Q('(Ở nhà hàng)「すみません。（　）を おねがいします。」', 'ちゅうもん', 'どうぞ | いくら | てんいん', 'Gọi món = **注文を お願いします**.'),
    Q('「けしゴム」 nghĩa là:', 'cục tẩy', 'bút | sách | giày', '消しゴム = **cục tẩy**.'),
    Q('「やさい」 nghĩa là:', 'rau', 'thịt | cá | trứng', '野菜 = **rau**.'),
    Q('「こうちゃ」 nghĩa là:', 'trà đen (hồng trà)', 'cà phê | nước hoa quả | bia', '紅茶 = **trà đen**; お茶 = trà xanh.'),
  ],
  han: [
    Q('【三百円】', 'さんびゃくえん', 'さんひゃくえん | さんぴゃくえん | みひゃくえん', '300 = さん**びゃく**.'),
    Q('【六千円】', 'ろくせんえん', 'ろっせんえん | ろくぜんえん | むせんえん', '6.000 = **ろくせん** (không biến âm).'),
    Q('【八百】', 'はっぴゃく', 'はちひゃく | はっひゃく | やつひゃく', '800 = **はっぴゃく**.'),
    Q('【一万円】', 'いちまんえん', 'ひとまんえん | いっまんえん | まんえん', '10.000 yên = **いちまんえん**.'),
    Q('【九十円】', 'きゅうじゅうえん', 'くじゅうえん | ここのじゅうえん | きゅうとおえん', '90 = **きゅうじゅう**.'),
    Q('【四千】', 'よんせん', 'しせん | よせん | よんぜん', '4.000 = **よんせん**.'),
    Q('【七つ】', 'ななつ', 'しちつ | なのつ | ななっつ', '7 cái = **ななつ**.'),
    Q('ごひゃくえん【　】', '五百円', '五白円 | 五百丹 | 王百円', '500 yên = **五百円**.'),
    Q('にまんえん【　】', '二万円', '二方円 | 三万円 | 二万内', '20.000 yên = **二万円**.'),
    Q('せんえん【　】', '千円', '干円 | 十円 | 午円', '1.000 yên = **千円**.'),
  ],
  ngu: [
    G(7, '(Chỉ cuốn sách người nghe đang cầm)「（　）は なんの ほんですか。」', 'それ', 'これ | あれ | その', 'Gần người nghe = **それ**.'),
    G(7, 'Bạn của bạn chỉ vào cái kim từ điển bạn đang cầm và hỏi 「それは なんですか。」 Bạn đáp:', 'これは でんしじしょです。', 'それは でんしじしょです。 | あれは でんしじしょです。 | この でんしじしょです。', 'Đồ trong tay MÌNH ⇒ **これ**.'),
    G(8, '「（　）ズボンは いくらですか。」(cái quần NÀY)', 'この', 'これ | ここ | あの', '**この + N**.'),
    G(8, '「あの（　）は だれですか。」', 'ひと', 'あれ | ここ | どこ', '**あの + N** (あの ひと = người kia).'),
    G(9, '「すみません、エレベーターは（　）ですか。」', 'どこ', 'だれ | なん | いくら', 'Hỏi nơi chốn = **どこ**.'),
    G(9, '「ほんやは なんがいですか。」「（　）です。」', '３がい', 'あそこ | ３つ | ３００えん', 'Hỏi tầng ⇒ **～階**.'),
    G(9, '(Bạn đang đứng trong nhà hàng)「（　）は レストランです。」', 'ここ', 'そこ | あそこ | どこ', 'Nơi mình đang đứng = **ここ**.'),
    G(10, '「この ケーキ（　）ふたつ ください。」', 'を', 'へ | の | で', '**N を ～つ ください**.'),
    G(10, '「ジュースを（　）ください。」(4 cốc)', 'よっつ', 'よんつ | よっか | しつ', '4 cái = **よっつ**.'),
    G(11, '「その とけいは（　）ですか。」「８,５００えんです。」', 'いくら', 'いくつ | どこ | なん', 'Hỏi giá = **いくら**.'),
    G(12, '「これは（　）の ほんですか。」「えいごの ほんです。」', 'なん', 'だれ | どこ | いくら', 'Nội dung ⇒ **何の N**.'),
    G(13, '「この くつは（　）の くつですか。」「イタリアの くつです。」', 'どこ', 'なん | だれ | いくら', 'Xuất xứ ⇒ **どこの N**.'),
    G(14, '「この さいふは（　）のですか。」「キムさんのです。」', 'だれ', 'どこ | なん | いくら', 'Chủ sở hữu ⇒ **誰の**.'),
    G(14, '「この ペンは だれのですか。」 — trả lời đúng:', 'わたしのです。', 'わたしです。 | わたしの ペンですか。 | わたしは ペンです。', 'Bỏ danh từ sau の: **わたしのです**.'),
    G(15, '「“cái bút” は にほんご（　）なんですか。」', 'で', 'の | を | は', '**～語で** = bằng tiếng ～.'),
  ],
  doc: {
    tieuDe: 'IV. Đọc hiểu — 「サクラスーパーで」 (Kim mua 2 cái bánh)',
    paras: [
      'ここは サクラスーパーです。ちか いっかいは にくと さかなです。いっかいは やさいと パンです。にかいは ケーキと コーヒーです。',
      'キム：すみません、レストランは（①）ですか。　てんいん：ろっかいです。',
      'キム：この ケーキは（②）ですか。　てんいん：３５０えんです。',
      'キム：じゃ、この ケーキを（③）ください。',
    ],
    cau: [
      Q('（①）に はいる ことば', 'なんがい', 'いくら | だれの | なんの', 'Trả lời ろっかい ⇒ hỏi **なんがい**.'),
      Q('（②）に はいる ことば', 'いくら', 'なんがい | どこ | いくつ', 'Trả lời giá ⇒ **いくら**.'),
      Q('（③）に はいる ことば (Kim mua 2 cái)', 'ふたつ', 'ふつか | ふたり | にかい', '2 cái = **ふたつ**.'),
      Q('Câu nào ĐÚNG với đoạn văn?', 'Thịt và cá ở tầng hầm 1.', 'Bánh mì ở tầng hầm 1. | Nhà hàng ở tầng 2. | Bánh giá 530 yên.', 'ちか いっかいは にくと さかなです.'),
      Q('Kim mua mấy cái bánh, hết bao nhiêu tiền?', '2 cái, 700 yên', '2 cái, 350 yên | 3 cái, 1.050 yên | 1 cái, 350 yên', '350 × 2 = 700 yên.'),
    ],
  },
  docHieu: [
    {
      tieuDe: 'Bài đọc A — 「とけいと かばん」',
      gioiThieu: 'Kim mua đồ ở cửa hàng.',
      paras: [
        '{店員|てんいん}：いらっしゃいませ。',
        'キム：すみません、この{時計|とけい}は いくらですか。',
        '{店員|てんいん}：{八千五百円|はっせんごひゃくえん}です。',
        'キム：どこの{時計|とけい}ですか。',
        '{店員|てんいん}：{日本|にほん}の{時計|とけい}です。',
        'キム：そうですか。あの かばんは いくらですか。',
        '{店員|てんいん}：あれは{一万二千円|いちまんにせんえん}です。イタリアの かばんです。',
        'キム：そうですか。じゃ、この{時計|とけい}を ください。',
      ],
      cau: [
        Q('Đồng hồ giá bao nhiêu?', '8.500 yên', '5.800 yên | 8.050 yên | 80.500 yên', '{八千五百円|はっせんごひゃくえん} = 8.500 yên.'),
        Q('Đồng hồ của nước nào?', 'Nhật Bản', 'Ý | Pháp | Trung Quốc', '{日本|にほん}の{時計|とけい}です.'),
        Q('Cái túi giá bao nhiêu?', '12.000 yên', '2.000 yên | 1.200 yên | 20.000 yên', '{一万二千円|いちまんにせんえん} = 12.000 yên.'),
        Q('Cái túi của nước nào?', 'Ý', 'Nhật Bản | Pháp | Đức', 'イタリアの かばんです.'),
        Q('Cuối cùng Kim mua gì?', 'Chỉ mua đồng hồ', 'Chỉ mua túi | Mua cả đồng hồ và túi | Không mua gì', 'じゃ、この{時計|とけい}を ください.'),
      ],
    },
    {
      tieuDe: 'Bài đọc B — Bảng chỉ dẫn siêu thị 「さくらスーパー」',
      paras: [
        '{地下|ちか}{一階|いっかい}：{肉|にく}・{魚|さかな}・{野菜|やさい}',
        '{一階|いっかい}：パン・ケーキ・コーヒー',
        '{二階|にかい}：くつ・かばん・{時計|とけい}',
        '{三階|さんがい}：{本屋|ほんや}・{電子辞書|でんしじしょ}・パソコン',
        '{四階|よんかい}：レストラン（カレー {八百円|はっぴゃくえん}・ハンバーグ {千円|せんえん}）',
        'トイレは{二階|にかい}と{四階|よんかい}です。エレベーターは あそこです。',
      ],
      cau: [
        Q('Muốn mua sách, đi tầng mấy?', 'Tầng 3', 'Tầng 2 | Tầng 4 | Tầng hầm 1', '{三階|さんがい}：{本屋|ほんや}.'),
        Q('Muốn mua cá, đi tầng mấy?', 'Tầng hầm 1', 'Tầng 1 | Tầng 3 | Tầng 4', '{地下|ちか}{一階|いっかい}：{肉|にく}・{魚|さかな}.'),
        Q('Cà ri ở nhà hàng giá bao nhiêu?', '800 yên', '1.000 yên | 600 yên | 8.000 yên', 'カレー {八百円|はっぴゃくえん}.'),
        Q('Nhà vệ sinh ở tầng mấy?', 'Tầng 2 và tầng 4', 'Tầng 1 và tầng 3 | Chỉ tầng 4 | Tầng hầm 1', 'トイレは{二階|にかい}と{四階|よんかい}です.'),
        Q('「くつは なんがいですか。」 — trả lời đúng:', 'にかいです。', 'さんがいです。 | ちか いっかいです。 | よんかいです。', 'くつ ở {二階|にかい}.'),
      ],
    },
  ],
  banThan: [
    { muc: 1, hoi: 'それは {何|なん}ですか。', vi: '(Giám khảo chỉ vào điện thoại trong tay bạn) Đó là cái gì?', mau: ['これは{携帯電話|けいたいでんわ}です。', 'これは{私|わたし}の{携帯電話|けいたいでんわ}です。'] },
    { muc: 1, hoi: 'その かばんは だれのですか。', vi: 'Cái túi đó là của ai?', mau: ['{私|わたし}のです。', 'この かばんは{私|わたし}のです。'] },
    { muc: 2, hoi: '{時計|とけい}は どこの{時計|とけい}ですか。', vi: 'Đồng hồ của bạn là đồng hồ nước nào?', mau: ['{日本|にほん}の{時計|とけい}です。', '{中国|ちゅうごく}の{時計|とけい}です。'] },
    { muc: 2, hoi: 'その ペンは いくらですか。', vi: 'Cái bút đó (của bạn) bao nhiêu tiền?', mau: ['この ペンは{百円|ひゃくえん}です。', '{二百円|にひゃくえん}です。'] },
    { muc: 2, hoi: 'すみません、トイレは どこですか。', vi: '(Giả sử bạn đang ở trường) Nhà vệ sinh ở đâu?', mau: ['あそこです。', 'トイレは{二階|にかい}です。'] },
    { muc: 2, hoi: '「ví」は {日本語|にほんご}で {何|なん}ですか。', vi: '“Ví” tiếng Nhật là gì?', mau: ['{財布|さいふ}です。', '{日本語|にほんご}で{財布|さいふ}です。'] },
    { muc: 3, hoi: 'これは {何|なん}の{本|ほん}ですか。', vi: '(Giám khảo cầm quyển sách tiếng Nhật) Đây là sách gì?', mau: ['それは{日本語|にほんご}の{本|ほん}です。'] },
    { muc: 3, hoi: 'いらっしゃいませ。ご{注文|ちゅうもん}は？', vi: '(Bạn ở nhà hàng, nhân viên hỏi) Quý khách gọi món gì ạ?', mau: ['コーヒーを{二|ふた}つ ください。', 'カレーを{一|ひと}つと コーヒーを{一|ひと}つ ください。'] },
  ],
  tranh: [
    {
      muc: 1, anh: 'ai-dtn-jpd113-noi-de-2', the: ['カメラ', '{日本|にほん}', '38,000{円|えん}', 'キムさんの カメラ'],
      moTa: 'Tranh: một chiếc máy ảnh (カメラ) màu đen trên bàn gỗ. Thẻ: máy ảnh của Nhật, giá 38.000 yên (さんまんはっせんえん), là máy ảnh của キムさん.',
      hoi: 'これは {何|なん}ですか。', vi: 'Đây là cái gì?', mau: ['カメラです。', 'それは カメラです。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-2', the: ['カメラ', '{日本|にほん}', '38,000{円|えん}', 'キムさんの カメラ'],
      moTa: 'Như trên: máy ảnh của Nhật, 38.000 yên, của キムさん.',
      hoi: 'どこの カメラですか。', vi: 'Máy ảnh của nước nào?', mau: ['{日本|にほん}の カメラです。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-2', the: ['カメラ', '{日本|にほん}', '38,000{円|えん}', 'キムさんの カメラ'],
      moTa: 'Như trên. Giá 38.000 yên = さんまんはっせんえん.',
      hoi: 'この カメラは いくらですか。', vi: 'Máy ảnh này bao nhiêu tiền?', mau: ['{三万八千円|さんまんはっせんえん}です。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-2', the: ['カメラ', '{日本|にほん}', '38,000{円|えん}', 'キムさんの カメラ'],
      moTa: 'Như trên. Chủ của máy ảnh là キムさん.',
      hoi: 'だれの カメラですか。', vi: 'Máy ảnh của ai?', mau: ['キムさんの カメラです。', 'キムさんのです。'],
    },
    {
      muc: 1, anh: 'ai-dtn-jpd113-noi-de-3', the: ['ちか1かい：スーパー', '1かい：ケーキ', '2かい：くつ', '3かい：{本屋|ほんや}', '4かい：かばん', '5かい：レストラン'],
      moTa: 'Tranh mặt cắt một toà nhà mua sắm 6 tầng. Bảng tầng: tầng hầm 1 siêu thị, tầng 1 bánh ngọt, tầng 2 giày, tầng 3 hiệu sách, tầng 4 túi xách, tầng 5 nhà hàng.',
      hoi: '{本屋|ほんや}は {何階|なんがい}ですか。', vi: 'Hiệu sách ở tầng mấy?', mau: ['{三階|さんがい}です。', '{本屋|ほんや}は{三階|さんがい}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-3', the: ['ちか1かい：スーパー', '1かい：ケーキ', '2かい：くつ', '3かい：{本屋|ほんや}', '4かい：かばん', '5かい：レストラン'],
      moTa: 'Như trên. Siêu thị ở tầng hầm 1 (ちか いっかい).',
      hoi: 'スーパーは どこですか。', vi: 'Siêu thị ở đâu?', mau: ['{地下|ちか}{一階|いっかい}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-3', the: ['ちか1かい：スーパー', '1かい：ケーキ', '2かい：くつ', '3かい：{本屋|ほんや}', '4かい：かばん', '5かい：レストラン'],
      moTa: 'Như trên. Giày ở tầng 2 (にかい).',
      hoi: 'くつは {何階|なんがい}ですか。', vi: 'Giày ở tầng mấy?', mau: ['くつは{二階|にかい}です。'],
    },
    {
      muc: 1, anh: 'ai-dtn-jpd113-noi-de-5', the: ['カレー：650{円|えん}', 'ハンバーグ：1,100{円|えん}', 'コーヒー：350{円|えん}', 'ジュース：280{円|えん}'],
      moTa: 'Tranh nhà hàng có nhân viên phục vụ và bàn bày cà ri, mì, hamburg, cà phê, nước cam. Thực đơn: カレー 650 yên, ハンバーグ 1.100 yên, コーヒー 350 yên, ジュース 280 yên.',
      hoi: 'カレーは いくらですか。', vi: 'Cà ri bao nhiêu tiền?', mau: ['{六百五十円|ろっぴゃくごじゅうえん}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-5', the: ['カレー：650{円|えん}', 'ハンバーグ：1,100{円|えん}', 'コーヒー：350{円|えん}', 'ジュース：280{円|えん}'],
      moTa: 'Như trên. ハンバーグ 1.100 yên = せんひゃくえん.',
      hoi: 'ハンバーグは いくらですか。', vi: 'Thịt băm viên bao nhiêu tiền?', mau: ['{千百円|せんひゃくえん}です。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-5', the: ['カレー：650{円|えん}', 'ハンバーグ：1,100{円|えん}', 'コーヒー：350{円|えん}', 'ジュース：280{円|えん}'],
      moTa: 'Như trên. Người học đóng vai NHÂN VIÊN: khách gọi 2 cà phê ⇒ 350 × 2 = 700 yên (ななひゃくえん).',
      hoi: 'コーヒーを {二|ふた}つ ください。いくらですか。', vi: '(Bạn là nhân viên) Khách: “Cho tôi 2 cà phê. Bao nhiêu tiền?”', mau: ['{七百円|ななひゃくえん}です。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-5', the: ['カレー：650{円|えん}', 'ハンバーグ：1,100{円|えん}', 'コーヒー：350{円|えん}', 'ジュース：280{円|えん}'],
      moTa: 'Như trên. Người học đóng vai KHÁCH, gọi món có trên thực đơn bằng N を（～つ）ください.',
      hoi: 'いらっしゃいませ。ご{注文|ちゅうもん}は？', vi: '(Bạn là khách) Quý khách gọi món gì ạ?', mau: ['ハンバーグと ジュースを ください。', 'カレーを{一|ひと}つ ください。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-14', the: ['ネクタイ (cà vạt)：4,800{円|えん}・フランス', 'ズボン：10,200{円|えん}'],
      moTa: 'Tranh cửa hàng quần áo: một chiếc cà vạt (ネクタイ) và một chiếc quần dài (ズボン). Thẻ: cà vạt 4.800 yên, của Pháp; quần 10.200 yên (いちまんにひゃくえん).',
      hoi: 'ズボンは いくらですか。', vi: 'Quần dài bao nhiêu tiền?', mau: ['{一万二百円|いちまんにひゃくえん}です。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-14', the: ['ネクタイ (cà vạt)：4,800{円|えん}・フランス', 'ズボン：10,200{円|えん}'],
      moTa: 'Như trên. Cà vạt của Pháp (フランス).',
      hoi: 'ネクタイは どこの ネクタイですか。', vi: 'Cà vạt là của nước nào?', mau: ['フランスの ネクタイです。'],
    },
  ],
};

/* ═══════════════════════════ BÀI 3 — lịch trình: giờ · thứ · động từ ます／ません · へ・を・に・で ═══════════════════════════ */

const KT3: KT = {
  n: 3, ten: 'Lịch trình: giờ giấc, thứ, làm gì ở đâu lúc mấy giờ', pts: '16–23',
  doan: [
    {
      ma: 'K3-1', ten: 'Một ngày của tôi',
      cau: [
        ['{!私|わたし} は {毎朝|まいあさ} {!六時|ろくじ} に {起|お}きます。', 'Mỗi sáng tôi dậy lúc 6 giờ.'],
        ['{朝|あさ}ご{飯|はん} は パン と {牛乳|ぎゅうにゅう} です。', 'Bữa sáng là bánh mì và sữa.'],
        ['{!七時|しちじ} {半|はん} に {!学校|がっこう} へ {行|い}きます。', '7 giờ rưỡi tôi đi đến trường.'],
        ['{授業|じゅぎょう} は {!八時|はちじ} から {!十二時|じゅうにじ} まで です。', 'Giờ học từ 8 giờ đến 12 giờ.'],
        ['{午後|ごご} は {図書館|としょかん} で {!日本語|にほんご} を {勉強|べんきょう} します。', 'Buổi chiều tôi học tiếng Nhật ở thư viện.'],
        ['{!月曜日|げつようび} から {!金曜日|きんようび} まで、 {夜|よる} コンビニ で アルバイト を します。', 'Từ thứ Hai đến thứ Sáu, buổi tối tôi làm thêm ở cửa hàng tiện lợi.'],
        ['{!十一時|じゅういちじ} に {寝|ね}ます。', 'Tôi ngủ lúc 11 giờ.'],
      ],
      meo: ['{七時|しちじ} = **しちじ**; {四時|よじ}, {九時|くじ} cũng bất quy tắc.', 'へ đọc **e**, を đọc **o**: がっこう**へ** (e), にほんご**を** (o).'],
    },
    {
      ma: 'K3-2', ten: 'Ngày nghỉ',
      cau: [
        ['{!日曜日|にちようび} は {休|やす}み です。', 'Chủ nhật là ngày nghỉ.'],
        ['{朝|あさ} {!十時|じゅうじ} に {起|お}きます。', 'Buổi sáng tôi dậy lúc 10 giờ.'],
        ['{昼|ひる}ごはん は うち で すし を {食|た}べます。', 'Bữa trưa tôi ăn sushi ở nhà.'],
        ['{午後|ごご} は {公園|こうえん} で テニス を します。', 'Buổi chiều tôi chơi tennis ở công viên.'],
        ['{夜|よる} は テレビ や インターネット など を {見|み}ます。', 'Buổi tối tôi xem ti vi, internet, v.v.'],
        ['{!水曜日|すいようび} と {!木曜日|もくようび} は テスト です。', 'Thứ Tư và thứ Năm có bài kiểm tra.'],
        ['{!土曜日|どようび} は {図書館|としょかん} で {勉強|べんきょう} します。', 'Thứ Bảy tôi học ở thư viện.'],
      ],
      meo: ['{水曜日|すいようび} — 水 trong thứ đọc **すい** (đứng riêng: みず).', '{土曜日|どようび} — **ど**ようび (không phải と).'],
    },
  ],
  qa: [
    qa('{毎朝|まいあさ} {何時|なんじ} に {起|お}きます か。', 'Mỗi sáng bạn dậy lúc mấy giờ?', ['{六時|ろくじ} に {起|お}きます。', 'Tôi dậy lúc 6 giờ.'], ['{六時|ろくじ} {半|はん} に {起|お}きます。 {七時|しちじ} に {学校|がっこう} へ {行|い}きます。', 'Tôi dậy lúc 6 giờ rưỡi. 7 giờ tôi đi đến trường.'], 'Giờ + **に** (ポイント 19); よじ・しちじ・くじ bất quy tắc.'),
    qa('{毎晩|まいばん} {何時|なんじ} に {寝|ね}ます か。', 'Mỗi tối bạn ngủ lúc mấy giờ?', ['{十一時|じゅういちじ} に {寝|ね}ます。', 'Tôi ngủ lúc 11 giờ.'], ['{十二時|じゅうにじ} に {寝|ね}ます。 {毎晩|まいばん} {日本語|にほんご} を {勉強|べんきょう} します。', 'Tôi ngủ lúc 12 giờ. Tối nào tôi cũng học tiếng Nhật.'], '毎晩・毎朝・毎日 **không** thêm に (ポイント 19).'),
    qa('{授業|じゅぎょう} は {何時|なんじ} から {何時|なんじ} まで です か。', 'Giờ học từ mấy giờ đến mấy giờ?', ['{七時|しちじ} {半|はん} から {九時|くじ} {半|はん} まで です。', 'Từ 7 giờ rưỡi đến 9 giờ rưỡi.'], ['{午前|ごぜん} {七時|しちじ} から {十一時|じゅういちじ} まで です。 {月曜日|げつようび} から {金曜日|きんようび} まで です。', 'Từ 7 giờ đến 11 giờ sáng. Từ thứ Hai đến thứ Sáu.'], '**～から ～まで** (ポイント 21).'),
    qa('{日曜日|にちようび} {何|なに} を します か。', 'Chủ nhật bạn làm gì?', ['テニス を します。', 'Tôi chơi tennis.'], ['{午前|ごぜん} は {図書館|としょかん} で {勉強|べんきょう} します。 {午後|ごご} は テニス を します。', 'Buổi sáng tôi học ở thư viện. Buổi chiều chơi tennis.'], 'N を します (ポイント 18); nơi + **で** (ポイント 20).'),
    qa('{朝|あさ}ご{飯|はん} は {何|なに} を {食|た}べます か。', 'Bữa sáng bạn ăn gì?', ['パン を {食|た}べます。', 'Tôi ăn bánh mì.'], ['パン や {果物|くだもの} など を {食|た}べます。 {牛乳|ぎゅうにゅう} を {飲|の}みます。', 'Tôi ăn bánh mì, hoa quả v.v. Tôi uống sữa.'], '**や…など** (ポイント 22); 何 trước を đọc **なに**.'),
    qa('どこ で {昼|ひる}ごはん を {食|た}べます か。', 'Bạn ăn trưa ở đâu?', ['{学校|がっこう} で {食|た}べます。', 'Tôi ăn ở trường.'], ['{学校|がっこう} で お{弁当|べんとう} を {食|た}べます。', 'Tôi ăn cơm hộp ở trường.'], 'どこで ⇒ nơi + **で** (ポイント 20).'),
    qa('{夜|よる} {何|なに} を します か。', 'Buổi tối bạn làm gì?', ['テレビ を {見|み}ます。', 'Tôi xem ti vi.'], ['{日本語|にほんご} を {勉強|べんきょう} します。 それから、 {音楽|おんがく} を {聞|き}きます。', 'Tôi học tiếng Nhật. Sau đó nghe nhạc.'], 'Hai việc nối bằng **それから** (sau đó).'),
    qa('{土曜日|どようび} どこ へ {行|い}きます か。', 'Thứ Bảy bạn đi đâu?', ['{公園|こうえん} へ {行|い}きます。', 'Tôi đi công viên.'], ['どこ も {行|い}きません。 うち で テレビ を {見|み}ます。', 'Tôi không đi đâu cả. Tôi xem ti vi ở nhà.'], 'どこへ (ポイント 17); không đi đâu = **どこも 行きません** (ポイント 23).'),
  ],
  tu: [
    Q('まいあさ ７じに（　）。', 'おきます', 'ねます | かいます | ききます', 'Mỗi sáng 7 giờ **thức dậy** = 起きます.'),
    Q('（　）で ほんを よみます。', 'としょかん', 'ゆうびんきょく | テスト | すし', 'Đọc sách ở **thư viện** (図書館).'),
    Q('まいばん １１じに（　）。', 'ねます', 'おきます | いきます | かいます', 'Mỗi tối 11 giờ **ngủ** = 寝ます.'),
    Q('コンビニで パンを（　）。', 'かいます', 'ききます | ねます | おきます', 'Mua = **買います**.'),
    Q('「びょういん」 nghĩa là:', 'bệnh viện', 'ngân hàng | bưu điện | thư viện', '病院 = **bệnh viện** (びょう**いん**, khác 美容院 びよういん = tiệm làm tóc).'),
    Q('「（　）は ９じから ３じまでです。」(nơi gửi, rút tiền)', 'ぎんこう', 'うみ | はなび | さくら', 'Ngân hàng = **銀行**.'),
    Q('「ゆうびんきょく」 nghĩa là:', 'bưu điện', 'bệnh viện | công ty | nhà thi đấu', '郵便局 = **bưu điện**.'),
    Q('（　）を ききます。', 'おんがく', 'しんぶん | テレビ | すし', 'Nghe **nhạc**: 音楽を 聞きます.'),
    Q('「いいですね」 nghĩa là:', 'Hay quá nhỉ!', 'Không sao đâu. | Cảm ơn nhé. | Xin lỗi nhé.', '**いいですね** = hay nhỉ, được đấy nhỉ.'),
    Q('「やすみ」 nghĩa là:', 'ngày nghỉ, nghỉ', 'giờ học | bài kiểm tra | lịch trình', '休み = **nghỉ, ngày nghỉ**.'),
  ],
  han: [
    Q('【火曜日】', 'かようび', 'ひようび | かいようび | がようび', '火曜日 = **かようび** (thứ Ba).'),
    Q('【木曜日】', 'もくようび', 'きようび | もっようび | ぼくようび', '木曜日 = **もくようび** (thứ Năm).'),
    Q('【土曜日】', 'どようび', 'つちようび | とようび | どうようび', '土曜日 = **どようび** (thứ Bảy).'),
    Q('【何時】', 'なんじ', 'なにじ | なんし | なにとき', '何時 = **なんじ**.'),
    Q('【時間】', 'じかん', 'ときかん | じっかん | しかん', '時間 = **じかん**.'),
    Q('【四分】', 'よんぷん', 'よっふん | しぷん | よっぷん', '4 phút = **よんぷん**.'),
    Q('【二年】', 'にねん', 'ふたねん | にとし | にんねん', '2 năm = **にねん**.'),
    Q('げつようび【　】', '月曜日', '目曜日 | 月曜目 | 用曜日', 'げつようび = **月曜日**.'),
    Q('すいようび【　】', '水曜日', '氷曜日 | 木曜日 | 永曜日', 'すいようび = **水曜日**.'),
    Q('なんぷん【　】', '何分', '何公 | 可分 | 何今', 'なんぷん = **何分**.'),
  ],
  ngu: [
    G(16, '「まいにち テレビを み（　）か。」「いいえ、みません。」', 'ます', 'まし | です | じゃ', 'Câu hỏi **V ますか**.'),
    G(16, 'わたしは にくを（　）。(không ăn)', 'たべません', 'たべます | たべまない | たべじゃありません', 'Phủ định: **ます → ません**.'),
    G(17, '「どようび どこ（　）いきますか。」', 'へ', 'を | で | と', 'Đi ĐẾN đâu = **へ**.'),
    G(17, '(Bạn đang ở Việt Nam) 「たなかさんは ベトナムへ（　）。」(Tanaka sang chỗ bạn)', 'きます', 'いきます | かえります | ねます', 'Đến chỗ người nói ⇒ **来ます**.'),
    G(18, '「なにを のみますか。」「ジュース（　）のみます。」', 'を', 'へ | で | に', 'Tân ngữ + **を**.'),
    G(18, '「しんぶん（　）よみます。」', 'を', 'へ | で | の', 'Đọc báo = 新聞**を** 読みます.'),
    G(19, '「まいばん １０じ（　）ねます。」', 'に', 'で | を | へ', 'Giờ cụ thể + **に**.'),
    G(19, '「まいあさ（　）パンを たべます。」', '(không cần trợ từ)', 'に | で | を', '毎朝 **không** thêm に.'),
    G(20, '「どこ（　）ひるごはんを たべますか。」', 'で', 'へ | を | の', 'Nơi hành động = **で**.'),
    G(20, '「ぎんこう（①）いきます。ぎんこう（②）はたらきます。」', '① へ　② で', '① で　② へ | ① を　② で | ① へ　② を', 'Đi ĐẾN = へ; làm việc Ở = **で**.'),
    G(21, '「ゆうびんきょくは ９じ（　）５じまでです。」', 'から', 'まで | に | で', '**～から ～まで**.'),
    G(21, '「アルバイトは なんじ（　）ですか。」「５じまでです。」', 'まで', 'から | に | へ', 'Trả lời ～まで ⇒ hỏi **何時まで**.'),
    G(22, '「スーパーで にく（　）やさいなどを かいます。」', 'や', 'の | を | で', '**N1 や N2 など**.'),
    G(23, '「にちようびは なにも（　）。」', 'しません', 'します | しますか | です', '**何も + V ません**.'),
    G(23, '「どようびは どこも いきません。」 nghĩa là:', 'Thứ Bảy tôi không đi đâu cả.', 'Thứ Bảy tôi đi khắp nơi. | Thứ Bảy bạn đi đâu? | Thứ Bảy đi đâu cũng được.', '**どこも + V ません** = không đi đâu cả.'),
  ],
  doc: {
    tieuDe: 'IV. Đọc hiểu — 「わたしの いちにち」',
    paras: [
      'わたしは まいあさ ６じに おきます。７じに がっこうへ いきます。じゅぎょうは ７じはんから １１じはん（①）です。',
      'ひるごはんは がっこう（②）たべます。ごごは としょかんで べんきょうします。',
      'どようびと にちようびは アルバイトを します。コンビニで ごぜん ８じから ごご ２じまで はたらきます。よるは テレビや インターネット（③）を みます。',
    ],
    cau: [
      Q('（①）に はいる ことば', 'まで', 'から | に | へ', '７じはん**から** １１じはん**まで**.'),
      Q('（②）に はいる ことば', 'で', 'へ | を | の', 'Ăn Ở trường ⇒ **で**.'),
      Q('（③）に はいる ことば', 'など', 'や | と | も', 'テレビや インターネット**など**を.'),
      Q('Câu nào ĐÚNG với đoạn văn?', 'Thứ Bảy và Chủ nhật bạn ấy làm thêm ở cửa hàng tiện lợi.', 'Bạn ấy dậy lúc 7 giờ. | Bạn ấy làm thêm vào thứ Hai. | Giờ học từ 7:00 đến 11:00.', 'どようびと にちようびは アルバイトを します.'),
      Q('Mỗi ngày làm thêm, bạn ấy làm mấy tiếng?', '6 tiếng', '8 tiếng | 2 tiếng | 4 tiếng', '8 giờ sáng → 2 giờ chiều = **6 tiếng**.'),
    ],
  },
  docHieu: [
    {
      tieuDe: 'Bài đọc A — 「ミンさんの スケジュール」',
      gioiThieu: 'Minh là du học sinh ở Nhật, kể lịch trong tuần.',
      paras: [
        '{私|わたし}は{留学生|りゅうがくせい}です。{毎日|まいにち}{七時|しちじ}に{起|お}きます。',
        '{月曜日|げつようび}から{金曜日|きんようび}まで{学校|がっこう}へ{行|い}きます。{授業|じゅぎょう}は{九時|くじ}から{三時|さんじ}までです。',
        '{火曜日|かようび}と{木曜日|もくようび}は{夜|よる}、レストランで アルバイトを します。{六時|ろくじ}から{十時|じゅうじ}までです。',
        '{土曜日|どようび}は{図書館|としょかん}で{勉強|べんきょう}します。{日曜日|にちようび}は どこも{行|い}きません。うちで{音楽|おんがく}を{聞|き}きます。',
      ],
      cau: [
        Q('Minh thức dậy lúc mấy giờ?', '7 giờ', '6 giờ | 9 giờ | 10 giờ', '{七時|しちじ}に{起|お}きます.'),
        Q('Giờ học của Minh là:', '9:00 – 3:00', '7:00 – 3:00 | 9:00 – 10:00 | 6:00 – 10:00', '{九時|くじ}から{三時|さんじ}まで.'),
        Q('Minh làm thêm vào những ngày nào?', 'Thứ Ba và thứ Năm', 'Thứ Hai và thứ Tư | Thứ Bảy và Chủ nhật | Mỗi ngày', '{火曜日|かようび}と{木曜日|もくようび}.'),
        Q('Mỗi lần làm thêm mấy tiếng?', '4 tiếng', '6 tiếng | 10 tiếng | 3 tiếng', '6 giờ → 10 giờ = 4 tiếng.'),
        Q('Chủ nhật Minh làm gì?', 'Ở nhà nghe nhạc', 'Đi thư viện học | Đi làm thêm | Đi công viên', '{日曜日|にちようび}は どこも{行|い}きません。うちで{音楽|おんがく}を{聞|き}きます.'),
      ],
    },
    {
      tieuDe: 'Bài đọc B — Thông báo của thư viện 「さくら図書館」',
      paras: [
        '{時間|じかん}：{午前|ごぜん}{九時|くじ}〜{午後|ごご}{八時|はちじ}',
        '{土曜日|どようび}と{日曜日|にちようび}：{午前|ごぜん}{十時|じゅうじ}〜{午後|ごご}{五時|ごじ}',
        '{休|やす}み：{月曜日|げつようび}',
        '{一階|いっかい}は{新聞|しんぶん}や{日本語|にほんご}の{本|ほん}などです。{二階|にかい}は CDや DVDなどです。',
      ],
      cau: [
        Q('Thư viện nghỉ ngày nào?', 'Thứ Hai', 'Chủ nhật | Thứ Bảy | Thứ Tư', '{休|やす}み：{月曜日|げつようび}.'),
        Q('Thứ Tư thư viện mở từ mấy giờ đến mấy giờ?', '9 giờ sáng – 8 giờ tối', '10 giờ sáng – 5 giờ chiều | 9 giờ sáng – 5 giờ chiều | 10 giờ sáng – 8 giờ tối', 'Ngày thường: {午前|ごぜん}{九時|くじ}〜{午後|ごご}{八時|はちじ}.'),
        Q('Chủ nhật thư viện mở cửa lúc mấy giờ?', '10 giờ sáng', '9 giờ sáng | 8 giờ sáng | Không mở', '{土曜日|どようび}と{日曜日|にちようび}：{午前|ごぜん}{十時|じゅうじ}〜.'),
        Q('Báo ở tầng mấy?', 'Tầng 1', 'Tầng 2 | Tầng hầm | Không có báo', '{一階|いっかい}は{新聞|しんぶん}や…'),
        Q('「としょかんは なんじまでですか。」(thứ Sáu) — trả lời đúng:', 'ごご はちじまでです。', 'ごご ごじまでです。 | ごぜん くじまでです。 | げつようびまでです。', 'Thứ Sáu là ngày thường ⇒ đến **8 giờ tối**.'),
      ],
    },
  ],
  banThan: [
    { muc: 1, hoi: '{今|いま} {何時|なんじ}ですか。', vi: 'Bây giờ là mấy giờ? (nói giờ thật lúc bạn luyện)', mau: ['{十時|じゅうじ}です。', '{午後|ごご}{三時半|さんじはん}です。'] },
    { muc: 1, hoi: '{毎朝|まいあさ} {何時|なんじ}に {起|お}きますか。', vi: 'Mỗi sáng bạn dậy lúc mấy giờ?', mau: ['{六時|ろくじ}に{起|お}きます。', '{毎朝|まいあさ}{六時半|ろくじはん}に{起|お}きます。'] },
    { muc: 1, hoi: '{毎晩|まいばん} {何時|なんじ}に {寝|ね}ますか。', vi: 'Mỗi tối bạn ngủ lúc mấy giờ?', mau: ['{十一時|じゅういちじ}に{寝|ね}ます。'] },
    { muc: 2, hoi: '{授業|じゅぎょう}は {何時|なんじ}から {何時|なんじ}までですか。', vi: 'Giờ học của bạn từ mấy giờ đến mấy giờ?', mau: ['{七時半|しちじはん}から{十一時半|じゅういちじはん}までです。'] },
    { muc: 2, hoi: '{朝|あさ}ご{飯|はん}は {何|なに}を {食|た}べますか。', vi: 'Bữa sáng bạn ăn gì?', mau: ['パンを{食|た}べます。', '{朝|あさ}ご{飯|はん}は {食|た}べません。'] },
    { muc: 2, hoi: 'どこで {昼|ひる}ごはんを {食|た}べますか。', vi: 'Bạn ăn trưa ở đâu?', mau: ['{学校|がっこう}で{食|た}べます。'] },
    { muc: 3, hoi: '{日曜日|にちようび} {何|なに}を しますか。', vi: 'Chủ nhật bạn làm gì?', mau: ['うちで テレビを{見|み}ます。', '{午前|ごぜん}は{図書館|としょかん}で{勉強|べんきょう}します。{午後|ごご}は テニスを します。'] },
    { muc: 3, hoi: 'アルバイトを しますか。', vi: 'Bạn có làm thêm không?', mau: ['はい、します。{土曜日|どようび}と{日曜日|にちようび}、コンビニで アルバイトを します。', 'いいえ、しません。'] },
    { muc: 3, hoi: '{夜|よる} {何|なに}を しますか。', vi: 'Buổi tối bạn làm gì?', mau: ['{日本語|にほんご}を{勉強|べんきょう}します。それから、{音楽|おんがく}を{聞|き}きます。'] },
  ],
  tranh: [
    {
      muc: 1, anh: 'ai-dtn-jpd113-noi-de-4', the: ['{図書館|としょかん}', '{午前|ごぜん} 8:30 〜 {午後|ごご} 9:00', '{休|やす}み：{水曜日|すいようび}'],
      moTa: 'Tranh: thư viện có giá sách, bàn đọc, 2 người đang đọc sách. Thẻ: thư viện mở 8:30 sáng (はちじはん) đến 9:00 tối (くじ), nghỉ thứ Tư (すいようび).',
      hoi: '{休|やす}みは {何曜日|なんようび}ですか。', vi: 'Ngày nghỉ là thứ mấy?', mau: ['{水曜日|すいようび}です。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-4', the: ['{図書館|としょかん}', '{午前|ごぜん} 8:30 〜 {午後|ごご} 9:00', '{休|やす}み：{水曜日|すいようび}'],
      moTa: 'Như trên. Giờ mở cửa: ごぜん はちじはん から ごご くじ まで.',
      hoi: '{図書館|としょかん}は {何時|なんじ}から {何時|なんじ}までですか。', vi: 'Thư viện mở từ mấy giờ đến mấy giờ?', mau: ['{午前|ごぜん}{八時半|はちじはん}から{午後|ごご}{九時|くじ}までです。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-4', the: ['{図書館|としょかん}', '{午前|ごぜん} 8:30 〜 {午後|ごご} 9:00', '{休|やす}み：{水曜日|すいようび}'],
      moTa: 'Như trên. Hai người trong tranh đang ĐỌC SÁCH ở thư viện.',
      hoi: '{図書館|としょかん}で {何|なに}を しますか。', vi: 'Ở thư viện (người ta) làm gì?', mau: ['{本|ほん}を{読|よ}みます。', '{図書館|としょかん}で{本|ほん}を{読|よ}みます。'],
    },
    {
      muc: 1, anh: 'ai-dtn-jpd113-noi-de-6', the: ['{毎朝|まいあさ}', '7:00', 'パン・ジュース'],
      moTa: 'Tranh: một nam sinh viên ăn sáng ở nhà; trên bàn có bánh mì (パン) và nước cam (ジュース); đồng hồ chỉ 7 giờ. Thẻ: mỗi sáng 7:00.',
      hoi: 'この{人|ひと}は {毎朝|まいあさ} {何時|なんじ}に {朝|あさ}ご{飯|はん}を {食|た}べますか。', vi: 'Mỗi sáng người này ăn sáng lúc mấy giờ?', mau: ['{七時|しちじ}に{食|た}べます。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-6', the: ['{毎朝|まいあさ}', '7:00', 'パン・ジュース'],
      moTa: 'Như trên. Bữa sáng: bánh mì (パン) và nước cam (ジュース).',
      hoi: '{何|なに}を {食|た}べますか。{何|なに}を {飲|の}みますか。', vi: 'Người này ăn gì? Uống gì?', mau: ['パンを{食|た}べます。ジュースを{飲|の}みます。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-8', the: ['{土曜日|どようび}', '{午後|ごご} 4:00', 'テニス'],
      moTa: 'Tranh: công viên (こうえん), một cô gái chơi tennis; đồng hồ chỉ 4 giờ. Thẻ: thứ Bảy, 4:00 chiều (ごご よじ), tennis.',
      hoi: 'この{人|ひと}は どこで テニスを しますか。', vi: 'Người này chơi tennis ở đâu?', mau: ['{公園|こうえん}で します。', '{公園|こうえん}で テニスを します。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-8', the: ['{土曜日|どようび}', '{午後|ごご} 4:00', 'テニス'],
      moTa: 'Như trên. Thứ Bảy, 4 giờ chiều = どようび、ごご よじ.',
      hoi: '{何曜日|なんようび}の {何時|なんじ}に テニスを しますか。', vi: 'Người này chơi tennis vào thứ mấy, lúc mấy giờ?', mau: ['{土曜日|どようび}の{午後|ごご}{四時|よじ}に します。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-10', the: ['バス', '{学校|がっこう}へ', '{午前|ごぜん} 7:30'],
      moTa: 'Tranh: buổi sáng, một nữ sinh viên đeo ba lô bước lên xe buýt; đồng hồ ở trạm chỉ 7:30. Thẻ: đi đến trường (がっこうへ), 7:30 sáng (しちじはん).',
      hoi: 'この{人|ひと}は どこへ {行|い}きますか。', vi: 'Người này đi đâu?', mau: ['{学校|がっこう}へ{行|い}きます。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-10', the: ['バス', '{学校|がっこう}へ', '{午前|ごぜん} 7:30'],
      moTa: 'Như trên. 7:30 sáng = ごぜん しちじはん.',
      hoi: '{何時|なんじ}に {学校|がっこう}へ {行|い}きますか。', vi: 'Người này đi đến trường lúc mấy giờ?', mau: ['{午前|ごぜん}{七時半|しちじはん}に{行|い}きます。'],
    },
    {
      muc: 2, anh: 'ai-dtn-jpd113-noi-de-19', the: ['{体育館|たいいくかん}', '{午前|ごぜん} 6:00 〜 {午後|ごご} 10:00', '{休|やす}み：{日曜日|にちようび}'],
      moTa: 'Tranh: bên trong nhà thi đấu (たいいくかん) có sàn gỗ và rổ bóng rổ. Thẻ: mở 6:00 sáng (ろくじ) đến 10:00 tối (じゅうじ), nghỉ Chủ nhật (にちようび).',
      hoi: '{体育館|たいいくかん}は {何時|なんじ}から {何時|なんじ}までですか。', vi: 'Nhà thi đấu mở từ mấy giờ đến mấy giờ?', mau: ['{午前|ごぜん}{六時|ろくじ}から{午後|ごご}{十時|じゅうじ}までです。'],
    },
    {
      muc: 3, anh: 'ai-dtn-jpd113-noi-de-19', the: ['{体育館|たいいくかん}', '{午前|ごぜん} 6:00 〜 {午後|ごご} 10:00', '{休|やす}み：{日曜日|にちようび}'],
      moTa: 'Như trên. Chủ nhật nhà thi đấu NGHỈ.',
      hoi: '{日曜日|にちようび}は {休|やす}みですか。', vi: 'Chủ nhật có nghỉ không?', mau: ['はい、{休|やす}みです。', 'はい、{日曜日|にちようび}は{休|やす}みです。'],
    },
  ],
};

/* ═══════════════════════════ ÔN TỔNG BÀI 1–3 (cuối Bài 3) ═══════════════════════════ */

/** Lấy câu thi nói theo chỉ số từ ba bài — trộn đều cơ bản → nâng cao. */
const chon = (ds: CauNoiAi[], idx: number[]) => idx.map((i) => ds[i]).filter(Boolean);

const ON_TONG: Lesson = {
  id: 'b3-on-tong-b13',
  kind: 'review',
  title: '🔁 Ôn tổng Bài 1–3 — ngân hàng ~940 câu gộp + thi nói với AI trộn ba bài (trước thi JPD113)',
  goal: 'Ôn trộn toàn bộ Bài 1–3 (từ vựng, chữ Hán, số–ngày–giờ, ngữ pháp ポイント 1–23, nghe, nói) tới khi thuộc 100% và trả lời trôi chảy câu hỏi về bản thân + theo tranh.',
  minutes: 30,
  blocks: [
    RECAP('Ôn tổng Bài 1–3 — làm theo thứ tự', [
      '① **Ngân hàng câu gộp** bên dưới: bỏ chọn bài đã vững, lọc loại câu yếu; làm tới khi thanh tiến độ **100%**.',
      '② Làm lại **bài viết 40 câu** của từng bài (nút bên dưới) — mục tiêu ≥ 9 điểm mỗi bài.',
      '③ **Thi nói với AI** trộn ba bài (cuối trang) — mục tiêu ≥ 8/10 mỗi câu.',
      '④ Cuối cùng làm **đề thi thử JPD113** (3 đề) ở cuối Bài 3.',
    ]),
    {
      t: 'moBai',
      title: 'Bài kiểm tra từng bài + đề thi thử',
      items: [
        { id: 'b1-kiem-tra-viet', label: 'Bài 1 · Bài viết 40 câu', vi: 'ポイント 1–6' },
        { id: 'b2-kiem-tra-viet', label: 'Bài 2 · Bài viết 40 câu', vi: 'ポイント 7–15' },
        { id: 'b3-kiem-tra-viet', label: 'Bài 3 · Bài viết 40 câu', vi: 'ポイント 16–23' },
        { id: 'b3-thi-thu-113-de-1', label: 'Đề thi thử JPD113 số 1', vi: 'nói + viết' },
        { id: 'b3-thi-thu-113-de-2', label: 'Đề thi thử JPD113 số 2', vi: 'nói + viết' },
        { id: 'b3-thi-thu-113-de-3', label: 'Đề thi thử JPD113 số 3', vi: 'nói + viết' },
      ],
    },
    H('① Ngân hàng câu gộp Bài 1–3'),
    { t: 'nganHang', id: 'b13-ngan-hang', bai: [1, 2, 3], title: 'Ngân hàng câu Bài 1–3 (gộp)' },
    H('② Thi nói với AI — câu hỏi về bản thân, trộn ba bài'),
    { t: 'thiNoiAi', id: 'b13-noi-ai-ban-than', bai: 3, kieu: 'ban-than', cau: [...chon(KT1.banThan, [0, 3, 4, 5]), ...chon(KT2.banThan, [1, 2, 7]), ...chon(KT3.banThan, [1, 3, 6, 7])] },
    H('③ Thi nói với AI — nhìn tranh, trộn ba bài'),
    { t: 'thiNoiAi', id: 'b13-noi-ai-tranh', bai: 3, kieu: 'tranh', cau: [...chon(KT1.tranh, [2, 5, 9]), ...chon(KT2.tranh, [2, 4, 9]), ...chon(KT3.tranh, [1, 6, 8])] },
    NOTE('Dấu hiệu đã sẵn sàng thi JPD113', [
      'Ngân hàng câu gộp ≥ **95%**, không còn câu sai ở loại **Số · ngày · giờ** (bẫy hay gặp nhất: はつか／はたち, よっか／ようか, しがつ／しちがつ, よじ／くじ).',
      'Ba bài viết mỗi bài ≥ **36/40**.',
      'Thi nói với AI: trả lời được mọi câu **trọn câu**, không mở đầu はい cho câu có từ để hỏi, điểm trung bình ≥ **8/10**.',
    ]),
  ],
};

/** Mục "Kiểm tra Bài N" — chèn cuối bài N (bai/index.ts › loadBai và scripts/course-manifest.mts). */
export const KIEM_TRA: Record<number, Lesson[]> = {
  1: kiemTra(KT1),
  2: kiemTra(KT2),
  3: [...kiemTra(KT3), ON_TONG],
};
