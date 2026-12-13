/**
 * 🗓 Theo slot của cô (13/12/2026) — sinh tự động từ dữ liệu trang MyNihongo của cô (mynihongo-jpd.netlify.app,
 * bản tải ở ~/Documents/jpd113-thi-noi/nguon-trang-co/, script scratchpad/sinh-slot-co.cjs). Bài 0 = Slot 1–8 (bảng chữ),
 * Bài 1–3 = các slot của từng bài + chữ Hán + đề ôn tập bộ môn (trắc nghiệm, đáp án theo bộ môn). KHÔNG sửa tay — sinh lại.
 */
import type { Lesson } from '@/components/sach-hoc/types';

export const THEO_SLOT_CO: Record<number, Lesson[]> = {
 "0": [
  {
   "id": "slot-co-s1",
   "kind": "kana",
   "title": "🗓 Slot 1 của cô · Giới thiệu môn học · Ba loại chữ · Hiragana あ–と",
   "goal": "Nắm đúng nội dung slot 1 trên lớp: Tổng quan môn JPD113 và đặc điểm tiếng Nhật; Ba loại chữ và romaji; Hiragana 20 chữ đầu: hàng あ, か, さ, た; Chào hỏi cơ bản 1.",
   "minutes": 35,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 1 học gì (theo trang của cô)",
     "items": [
      "Tổng quan môn JPD113 và đặc điểm tiếng Nhật",
      "Ba loại chữ và romaji",
      "Hiragana 20 chữ đầu: hàng あ, か, さ, た",
      "Chào hỏi cơ bản 1"
     ]
    },
    {
     "t": "h",
     "text": "📘 Ba loại chữ"
    },
    {
     "t": "p",
     "text": "Tiếng Nhật dùng ba loại chữ chính, thường xuất hiện cùng nhau trong một câu:"
    },
    {
     "t": "table",
     "head": [
      "Mục",
      "Giải thích"
     ],
     "rows": [
      [
       "Hiragana (chữ mềm)",
       "Viết từ gốc Nhật và các thành phần ngữ pháp như trợ từ, đuôi động từ, đuôi tính từ."
      ],
      [
       "Katakana (chữ cứng)",
       "Phiên âm từ nước ngoài, tên nước, tên người nước ngoài; dùng để nhấn mạnh."
      ],
      [
       "Kanji (chữ Hán)",
       "Viết từ gốc Hán, giúp làm rõ nghĩa."
      ],
      [
       "Romaji",
       "Chữ Latin, dùng cho tên riêng, logo công ty, quảng cáo, nhãn hàng."
      ]
     ]
    },
    {
     "t": "p",
     "text": "Câu ví dụ trong slide, mỗi màu là một loại chữ:"
    },
    {
     "t": "p",
     "text": "**私はFPTソフトウェア会社の新入社員です。**"
    },
    {
     "t": "p",
     "text": "Chữ nhỏ viết trên đầu chữ Hán để hướng dẫn cách đọc gọi là furigana."
    },
    {
     "t": "h",
     "text": "📘 Hiragana あ–と"
    },
    {
     "t": "p",
     "text": "20 chữ đầu gồm hàng あ (nguyên âm) và các hàng か, さ, た. Mỗi hàng sau thêm một phụ âm vào 5 nguyên âm a, i, u, e, o. Chú ý ba chữ đọc khác quy luật: し (shi), ち (chi), つ (tsu)."
    },
    {
     "t": "h",
     "text": "Từ ví dụ"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "あい",
       "pos": "",
       "ipa": "",
       "vi": "ai · tình yêu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あう",
       "pos": "",
       "ipa": "",
       "vi": "au · gặp",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いえ",
       "pos": "",
       "ipa": "",
       "vi": "ie · ngôi nhà",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あお",
       "pos": "",
       "ipa": "",
       "vi": "ao · màu xanh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "かお",
       "pos": "",
       "ipa": "",
       "vi": "kao · khuôn mặt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あか",
       "pos": "",
       "ipa": "",
       "vi": "aka · màu đỏ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いか",
       "pos": "",
       "ipa": "",
       "vi": "ika · con mực",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あき",
       "pos": "",
       "ipa": "",
       "vi": "aki · mùa thu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "えき",
       "pos": "",
       "ipa": "",
       "vi": "eki · nhà ga",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "かき",
       "pos": "",
       "ipa": "",
       "vi": "kaki · quả hồng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きく",
       "pos": "",
       "ipa": "",
       "vi": "kiku · nghe",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いけ",
       "pos": "",
       "ipa": "",
       "vi": "ike · cái ao",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "こえ",
       "pos": "",
       "ipa": "",
       "vi": "koe · giọng nói",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あさ",
       "pos": "",
       "ipa": "",
       "vi": "asa · buổi sáng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "かさ",
       "pos": "",
       "ipa": "",
       "vi": "kasa · cái ô",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "すし",
       "pos": "",
       "ipa": "",
       "vi": "sushi · món sushi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "せかい",
       "pos": "",
       "ipa": "",
       "vi": "sekai · thế giới",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "うそ",
       "pos": "",
       "ipa": "",
       "vi": "uso · lời nói dối",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "たかい",
       "pos": "",
       "ipa": "",
       "vi": "takai · cao, đắt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ちかい",
       "pos": "",
       "ipa": "",
       "vi": "chikai · gần",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "くつ",
       "pos": "",
       "ipa": "",
       "vi": "kutsu · đôi giày",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "そと",
       "pos": "",
       "ipa": "",
       "vi": "soto · bên ngoài",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あした",
       "pos": "",
       "ipa": "",
       "vi": "ashita · ngày mai",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ここ",
       "pos": "",
       "ipa": "",
       "vi": "koko · chỗ này",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "📘 Chào hỏi 1 · Theo buổi"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "おはようございます",
       "pos": "",
       "ipa": "ohayou gozaimasu",
       "vi": "Chào buổi sáng",
       "ex": "",
       "exVi": "Khi: gặp giảng viên ở cổng trường lúc 7 giờ sáng"
      },
      {
       "w": "こんにちは",
       "pos": "",
       "ipa": "konnichiwa",
       "vi": "Xin chào (ban ngày)",
       "ex": "",
       "exVi": "Khi: gặp người quen lúc 2 giờ chiều"
      },
      {
       "w": "こんばんは",
       "pos": "",
       "ipa": "konbanwa",
       "vi": "Chào buổi tối",
       "ex": "",
       "exVi": "Khi: gặp hàng xóm lúc 8 giờ tối"
      },
      {
       "w": "さようなら",
       "pos": "",
       "ipa": "sayounara",
       "vi": "Tạm biệt",
       "ex": "",
       "exVi": "Khi: chia tay giảng viên sau buổi học cuối kỳ"
      },
      {
       "w": "おやすみなさい",
       "pos": "",
       "ipa": "oyasuminasai",
       "vi": "Chúc ngủ ngon",
       "ex": "",
       "exVi": "Khi: trước khi đi ngủ, nói với người trong nhà"
      }
     ]
    },
    {
     "t": "h",
     "text": "🎌 Luyện bảng chữ"
    },
    {
     "t": "p",
     "text": "Luyện cho tới khi đọc đúng không cần gợi ý."
    },
    {
     "t": "luyenKana"
    }
   ]
  },
  {
   "id": "slot-co-s2",
   "kind": "kana",
   "title": "🗓 Slot 2 của cô · Hiragana な–ん · Âm đục, bán đục",
   "goal": "Nắm đúng nội dung slot 2 trên lớp: Hiragana 26 chữ: hàng な đến ん; Âm đục ゛ và bán đục ゜; Chào hỏi cơ bản 2.",
   "minutes": 35,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 2 học gì (theo trang của cô)",
     "items": [
      "Hiragana 26 chữ: hàng な đến ん",
      "Âm đục ゛ và bán đục ゜",
      "Chào hỏi cơ bản 2"
     ]
    },
    {
     "t": "h",
     "text": "📘 Hiragana な–ん"
    },
    {
     "t": "p",
     "text": "26 chữ còn lại từ hàng な đến ん. Chú ý ふ đọc gần “fu”, hàng や chỉ có 3 chữ, を đọc là “o” và chỉ dùng làm trợ từ, ん đứng một mình."
    },
    {
     "t": "h",
     "text": "Từ ví dụ"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "さかな",
       "pos": "",
       "ipa": "",
       "vi": "sakana · con cá",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "なつ",
       "pos": "",
       "ipa": "",
       "vi": "natsu · mùa hè",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "くに",
       "pos": "",
       "ipa": "",
       "vi": "kuni · đất nước",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "にく",
       "pos": "",
       "ipa": "",
       "vi": "niku · thịt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "かに",
       "pos": "",
       "ipa": "",
       "vi": "kani · con cua",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いぬ",
       "pos": "",
       "ipa": "",
       "vi": "inu · con chó",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ねこ",
       "pos": "",
       "ipa": "",
       "vi": "neko · con mèo",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ぬの",
       "pos": "",
       "ipa": "",
       "vi": "nuno · vải",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "はは",
       "pos": "",
       "ipa": "",
       "vi": "haha · mẹ (của mình)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "はな",
       "pos": "",
       "ipa": "",
       "vi": "hana · bông hoa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ひくい",
       "pos": "",
       "ipa": "",
       "vi": "hikui · thấp",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ふね",
       "pos": "",
       "ipa": "",
       "vi": "fune · con thuyền",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "へそ",
       "pos": "",
       "ipa": "",
       "vi": "heso · cái rốn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ほね",
       "pos": "",
       "ipa": "",
       "vi": "hone · xương",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "しま",
       "pos": "",
       "ipa": "",
       "vi": "shima · hòn đảo",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "みみ",
       "pos": "",
       "ipa": "",
       "vi": "mimi · cái tai",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "みなみ",
       "pos": "",
       "ipa": "",
       "vi": "minami · phía nam",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "むね",
       "pos": "",
       "ipa": "",
       "vi": "mune · ngực",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "まめ",
       "pos": "",
       "ipa": "",
       "vi": "mame · hạt đậu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "もも",
       "pos": "",
       "ipa": "",
       "vi": "momo · quả đào",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "くも",
       "pos": "",
       "ipa": "",
       "vi": "kumo · đám mây",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "やくそく",
       "pos": "",
       "ipa": "",
       "vi": "yakusoku · lời hứa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "やま",
       "pos": "",
       "ipa": "",
       "vi": "yama · ngọn núi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ゆき",
       "pos": "",
       "ipa": "",
       "vi": "yuki · tuyết",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "はなよめ",
       "pos": "",
       "ipa": "",
       "vi": "hanayome · cô dâu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "まくら",
       "pos": "",
       "ipa": "",
       "vi": "makura · cái gối",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "くるま",
       "pos": "",
       "ipa": "",
       "vi": "kuruma · ô tô",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "れきし",
       "pos": "",
       "ipa": "",
       "vi": "rekishi · lịch sử",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きいろ",
       "pos": "",
       "ipa": "",
       "vi": "kiiro · màu vàng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "わたし",
       "pos": "",
       "ipa": "",
       "vi": "watashi · tôi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ほん",
       "pos": "",
       "ipa": "",
       "vi": "hon · quyển sách",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "はさみ",
       "pos": "",
       "ipa": "",
       "vi": "hasami · cái kéo",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "📘 Âm đục, bán đục"
    },
    {
     "t": "p",
     "text": "Thêm dấu ゛ (tenten) vào hàng か, さ, た, は để được âm đục; thêm dấu ゜ (maru) vào hàng は để được âm bán đục."
    },
    {
     "t": "table",
     "head": [
      "Mục",
      "Giải thích"
     ],
     "rows": [
      [
       "か + ゛",
       "g: が ぎ ぐ げ ご"
      ],
      [
       "さ + ゛",
       "z: ざ じ ず ぜ ぞ"
      ],
      [
       "た + ゛",
       "d: だ ぢ づ で ど (ぢ, づ đọc giống じ, ず)"
      ],
      [
       "は + ゛",
       "b: ば び ぶ べ ぼ"
      ],
      [
       "は + ゜",
       "p: ぱ ぴ ぷ ぺ ぽ"
      ]
     ]
    },
    {
     "t": "h",
     "text": "Từ ví dụ"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "がくせい",
       "pos": "",
       "ipa": "",
       "vi": "gakusei · học sinh, sinh viên",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ふたご",
       "pos": "",
       "ipa": "",
       "vi": "futago · sinh đôi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "かぎ",
       "pos": "",
       "ipa": "",
       "vi": "kagi · chìa khóa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "めぐすり",
       "pos": "",
       "ipa": "",
       "vi": "megusuri · thuốc nhỏ mắt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ふじさん",
       "pos": "",
       "ipa": "",
       "vi": "fujisan · núi Phú Sĩ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "みず",
       "pos": "",
       "ipa": "",
       "vi": "mizu · nước",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "かぞく",
       "pos": "",
       "ipa": "",
       "vi": "kazoku · gia đình",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あんぜん",
       "pos": "",
       "ipa": "",
       "vi": "anzen · an toàn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "こども",
       "pos": "",
       "ipa": "",
       "vi": "kodomo · trẻ em",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "でぐち",
       "pos": "",
       "ipa": "",
       "vi": "deguchi · lối ra",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "だいがく",
       "pos": "",
       "ipa": "",
       "vi": "daigaku · trường đại học",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "びじん",
       "pos": "",
       "ipa": "",
       "vi": "bijin · người đẹp",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ぶた",
       "pos": "",
       "ipa": "",
       "vi": "buta · con lợn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "でんわ",
       "pos": "",
       "ipa": "",
       "vi": "denwa · điện thoại",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "たべもの",
       "pos": "",
       "ipa": "",
       "vi": "tabemono · đồ ăn",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "📘 Chào hỏi 2 · Lần đầu gặp"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "はじめまして",
       "pos": "",
       "ipa": "hajimemashite",
       "vi": "Rất vui được gặp (lần đầu)",
       "ex": "",
       "exVi": "Khi: lần đầu gặp một bạn người nhật"
      },
      {
       "w": "どうぞよろしくおねがいします",
       "pos": "",
       "ipa": "douzo yoroshiku onegaishimasu",
       "vi": "Rất mong được giúp đỡ",
       "ex": "",
       "exVi": "Khi: kết thúc phần tự giới thiệu"
      }
     ]
    },
    {
     "t": "p",
     "text": "Hai câu này mở đầu và kết thúc phần tự giới thiệu ở Bài 1."
    },
    {
     "t": "h",
     "text": "🎌 Luyện bảng chữ"
    },
    {
     "t": "p",
     "text": "Luyện cho tới khi đọc đúng không cần gợi ý."
    },
    {
     "t": "luyenKana"
    }
   ]
  },
  {
   "id": "slot-co-s3",
   "kind": "kana",
   "title": "🗓 Slot 3 của cô · Âm ghép · Âm mũi ん · Câu dùng trong lớp",
   "goal": "Nắm đúng nội dung slot 3 trên lớp: Ôn Hiragana; Âm ghép: 33 âm きゃ đến ぴょ; Âm mũi ん: cách đọc đổi theo âm sau; Chào hỏi cơ bản 3, câu dùng trong lớp học.",
   "minutes": 35,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 3 học gì (theo trang của cô)",
     "items": [
      "Ôn Hiragana",
      "Âm ghép: 33 âm きゃ đến ぴょ",
      "Âm mũi ん: cách đọc đổi theo âm sau",
      "Chào hỏi cơ bản 3, câu dùng trong lớp học"
     ]
    },
    {
     "t": "h",
     "text": "📘 Âm ghép"
    },
    {
     "t": "p",
     "text": "Âm ghép gồm các chữ có đuôi i (き, し, ち, に, ひ, み, り, ぎ, じ, び, ぴ) cộng với ゃ, ゅ, ょ viết nhỏ. Cả cụm đọc thành một âm tiết."
    },
    {
     "t": "p",
     "text": "きや ki-ya (2 âm tiết) ↔ きゃ kya (1 âm tiết)"
    },
    {
     "t": "h",
     "text": "Từ ví dụ"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "かのじょ",
       "pos": "",
       "ipa": "",
       "vi": "kanojo · cô ấy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "でんしゃ",
       "pos": "",
       "ipa": "",
       "vi": "densha · tàu điện",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "としょかん",
       "pos": "",
       "ipa": "",
       "vi": "toshokan · thư viện",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "じんじゃ",
       "pos": "",
       "ipa": "",
       "vi": "jinja · đền thờ Thần đạo",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ひゃく",
       "pos": "",
       "ipa": "",
       "vi": "hyaku · một trăm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "かいしゃ",
       "pos": "",
       "ipa": "",
       "vi": "kaisha · công ty",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きんぎょ",
       "pos": "",
       "ipa": "",
       "vi": "kingyo · cá vàng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きゃく",
       "pos": "",
       "ipa": "",
       "vi": "kyaku · khách",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "しゃしん",
       "pos": "",
       "ipa": "",
       "vi": "shashin · bức ảnh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "しょくじ",
       "pos": "",
       "ipa": "",
       "vi": "shokuji · bữa ăn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ちゃいろ",
       "pos": "",
       "ipa": "",
       "vi": "chairo · màu nâu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "りょかん",
       "pos": "",
       "ipa": "",
       "vi": "ryokan · nhà trọ kiểu Nhật",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "しゅくだい",
       "pos": "",
       "ipa": "",
       "vi": "shukudai · bài tập về nhà",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "おきゃくさん",
       "pos": "",
       "ipa": "",
       "vi": "okyakusan · khách hàng",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "📘 Âm mũi ん"
    },
    {
     "t": "p",
     "text": "ん luôn là một nhịp riêng, nhưng cách phát âm đổi theo âm đứng sau nó:"
    },
    {
     "t": "table",
     "head": [
      "Âm đứng sau",
      "ん đọc gần",
      "Ví dụ"
     ],
     "rows": [
      [
       "t, d, n",
       "n",
       ""
      ],
      [
       "p, b, m",
       "m",
       ""
      ],
      [
       "k, g",
       "ng",
       ""
      ]
     ]
    },
    {
     "t": "p",
     "text": "Khi viết romaji vẫn ghi là n (shinbun), một số tài liệu ghi m (shimbun). Hệ thống chấp nhận cả hai."
    },
    {
     "t": "h",
     "text": "📘 Cảm ơn · Câu dùng trong lớp"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "どうもありがとうございます",
       "pos": "",
       "ipa": "doumo arigatou gozaimasu",
       "vi": "Cảm ơn nhiều",
       "ex": "",
       "exVi": "Khi: bạn cho em mượn bút"
      },
      {
       "w": "どういたしまして",
       "pos": "",
       "ipa": "douitashimashite",
       "vi": "Không có chi",
       "ex": "",
       "exVi": "Khi: bạn cảm ơn vì em đã giúp"
      }
     ]
    },
    {
     "t": "h",
     "text": "Câu dùng trong lớp học"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "はじめましょう",
       "pos": "",
       "ipa": "hajimemashou",
       "vi": "Chúng ta bắt đầu nào",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "おわりましょう",
       "pos": "",
       "ipa": "owarimashou",
       "vi": "Chúng ta kết thúc nào",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "やすみましょう",
       "pos": "",
       "ipa": "yasumimashou",
       "vi": "Chúng ta nghỉ giải lao nào",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "わかりますか",
       "pos": "",
       "ipa": "wakarimasu ka",
       "vi": "Các em có hiểu không?",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "はい、わかります",
       "pos": "",
       "ipa": "hai, wakarimasu",
       "vi": "Vâng, em hiểu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いいえ、わかりません",
       "pos": "",
       "ipa": "iie, wakarimasen",
       "vi": "Không, em không hiểu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "もういちど おねがいします",
       "pos": "",
       "ipa": "mou ichido onegaishimasu",
       "vi": "Xin nhắc lại một lần nữa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "みてください",
       "pos": "",
       "ipa": "mite kudasai",
       "vi": "Hãy nhìn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きいてください",
       "pos": "",
       "ipa": "kiite kudasai",
       "vi": "Hãy nghe",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "かいてください",
       "pos": "",
       "ipa": "kaite kudasai",
       "vi": "Hãy viết",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いってください",
       "pos": "",
       "ipa": "itte kudasai",
       "vi": "Hãy nói",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ゆっくり おねがいします",
       "pos": "",
       "ipa": "yukkuri onegaishimasu",
       "vi": "Xin nói chậm lại",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "🎌 Luyện bảng chữ"
    },
    {
     "t": "p",
     "text": "Luyện cho tới khi đọc đúng không cần gợi ý."
    },
    {
     "t": "luyenKana"
    }
   ]
  },
  {
   "id": "slot-co-s4",
   "kind": "kana",
   "title": "🗓 Slot 4 của cô · Trường âm · Âm ngắt · Số đếm",
   "goal": "Nắm đúng nội dung slot 4 trên lớp: Trường âm: kéo dài gấp đôi; Âm ngắt っ; Số đếm đến 100.000.",
   "minutes": 35,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 4 học gì (theo trang của cô)",
     "items": [
      "Trường âm: kéo dài gấp đôi",
      "Âm ngắt っ",
      "Số đếm đến 100.000"
     ]
    },
    {
     "t": "h",
     "text": "📘 Trường âm"
    },
    {
     "t": "p",
     "text": "Trường âm là nguyên âm được kéo dài gấp đôi. Khi viết romaji, có thể ghi dấu gạch trên đầu (ā) hoặc viết hai nguyên âm."
    },
    {
     "t": "table",
     "head": [
      "Mục",
      "Giải thích"
     ],
     "rows": [
      [
       "a + あ",
       "おかあさん okāsan"
      ],
      [
       "i + い",
       "ちいさい chīsai"
      ],
      [
       "u + う",
       "くうこう kūkō"
      ],
      [
       "e + え hoặc い",
       "おねえさん onēsan · せんせい sensē"
      ],
      [
       "o + お hoặc う",
       "おおきい ōkī · とうめい tōmei"
      ],
      [
       "Katakana",
       "dùng dấu ー: ケーキ, ノート"
      ]
     ]
    },
    {
     "t": "h",
     "text": "Nghe so sánh"
    },
    {
     "t": "h",
     "text": "Từ ví dụ"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "おばあさん",
       "pos": "",
       "ipa": "",
       "vi": "obaasan · bà",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "おじいさん",
       "pos": "",
       "ipa": "",
       "vi": "ojiisan · ông",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "おばさん",
       "pos": "",
       "ipa": "",
       "vi": "obasan · cô, dì",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "おじさん",
       "pos": "",
       "ipa": "",
       "vi": "ojisan · chú, bác",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "おかあさん",
       "pos": "",
       "ipa": "",
       "vi": "okaasan · mẹ (người khác)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "おねえさん",
       "pos": "",
       "ipa": "",
       "vi": "oneesan · chị gái",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ちいさい",
       "pos": "",
       "ipa": "",
       "vi": "chiisai · nhỏ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "おおきい",
       "pos": "",
       "ipa": "",
       "vi": "ookii · to, lớn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "とおか",
       "pos": "",
       "ipa": "",
       "vi": "tooka · ngày mùng 10",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "とけい",
       "pos": "",
       "ipa": "",
       "vi": "tokei · đồng hồ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "せんせい",
       "pos": "",
       "ipa": "",
       "vi": "sensei · giáo viên",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "どうろ",
       "pos": "",
       "ipa": "",
       "vi": "douro · đường xá",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "くうこう",
       "pos": "",
       "ipa": "",
       "vi": "kuukou · sân bay",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ゆうめい",
       "pos": "",
       "ipa": "",
       "vi": "yuumei · nổi tiếng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ほしい",
       "pos": "",
       "ipa": "",
       "vi": "hoshii · muốn có",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "📘 Âm ngắt"
    },
    {
     "t": "p",
     "text": "Âm ngắt viết bằng つ nhỏ (っ). Khi đọc, ngắt một nhịp như vấp phải vật cản, rồi gấp đôi phụ âm phía sau. Katakana dùng ッ."
    },
    {
     "t": "h",
     "text": "Nghe so sánh"
    },
    {
     "t": "h",
     "text": "Từ ví dụ"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "もっと",
       "pos": "",
       "ipa": "",
       "vi": "motto · hơn nữa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "おっと",
       "pos": "",
       "ipa": "",
       "vi": "otto · chồng (của mình)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きっさてん",
       "pos": "",
       "ipa": "",
       "vi": "kissaten · quán cà phê",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "しっぱい",
       "pos": "",
       "ipa": "",
       "vi": "shippai · thất bại",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "けってい",
       "pos": "",
       "ipa": "",
       "vi": "kettei · quyết định",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きって",
       "pos": "",
       "ipa": "",
       "vi": "kitte · con tem",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "がっこう",
       "pos": "",
       "ipa": "",
       "vi": "gakkou · trường học",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "📘 Số đếm"
    },
    {
     "t": "p",
     "text": "Số 1–10: いち, に, さん, よん (し), ご, ろく, なな (しち), はち, きゅう (く), じゅう. Số lớn hơn ghép từ hàng chục, trăm, nghìn, vạn (10.000 = いちまん)."
    },
    {
     "t": "table",
     "head": [
      "Số",
      "Đọc",
      "Lưu ý"
     ],
     "rows": [
      [
       "100",
       "ひゃく",
       ""
      ],
      [
       "300",
       "さんびゃく",
       "biến âm"
      ],
      [
       "600",
       "ろっぴゃく",
       "biến âm"
      ],
      [
       "800",
       "はっぴゃく",
       "biến âm"
      ],
      [
       "1.000",
       "せん",
       "không đọc いちせん"
      ],
      [
       "3.000",
       "さんぜん",
       "biến âm"
      ],
      [
       "8.000",
       "はっせん",
       "biến âm"
      ],
      [
       "10.000",
       "いちまん",
       "phải có いち"
      ],
      [
       "100.000",
       "じゅうまん",
       "10 vạn"
      ]
     ]
    },
    {
     "t": "h",
     "text": "Thử đọc một số bất kỳ"
    },
    {
     "t": "p",
     "text": "**せんきゅうひゃくきゅうじゅうさん**"
    },
    {
     "t": "h",
     "text": "🎌 Luyện bảng chữ"
    },
    {
     "t": "p",
     "text": "Luyện cho tới khi đọc đúng không cần gợi ý."
    },
    {
     "t": "luyenKana"
    }
   ]
  },
  {
   "id": "slot-co-s5",
   "kind": "kana",
   "title": "🗓 Slot 5 của cô · Luyện đọc, viết từ · Gõ tiếng Nhật · Chào hỏi 4",
   "goal": "Nắm đúng nội dung slot 5 trên lớp: Luyện đọc và viết từ dài; Chào hỏi cơ bản 4: xin lỗi, trước và sau bữa ăn; Gõ tiếng Nhật trên máy tính.",
   "minutes": 35,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 5 học gì (theo trang của cô)",
     "items": [
      "Luyện đọc và viết từ dài",
      "Chào hỏi cơ bản 4: xin lỗi, trước và sau bữa ăn",
      "Gõ tiếng Nhật trên máy tính"
     ]
    },
    {
     "t": "h",
     "text": "📘 Gõ tiếng Nhật"
    },
    {
     "t": "p",
     "text": "Ở Slot 5, em cần tự gõ được chữ Nhật trên máy. Bộ gõ chuyển romaji em gõ thành Hiragana, rồi cho đổi sang Katakana hoặc Kanji."
    },
    {
     "t": "h",
     "text": "Windows"
    },
    {
     "t": "note",
     "title": "Các bước",
     "items": [
      "Settings → Time & Language → Language & region → Add a language → Japanese.",
      "Chuyển bộ gõ bằng Windows + Space, rồi Alt + ` để bật chế độ chữ Nhật (biểu tượng あ).",
      "Gõ romaji; nhấn F7 để đổi sang Katakana."
     ]
    },
    {
     "t": "h",
     "text": "macOS và điện thoại"
    },
    {
     "t": "note",
     "title": "Các bước",
     "items": [
      "macOS: System Settings → Keyboard → Input Sources → thêm Japanese – Romaji.",
      "Điện thoại: thêm bàn phím Tiếng Nhật (Romaji hoặc Kana) trong phần cài đặt bàn phím."
     ]
    },
    {
     "t": "table",
     "head": [
      "Muốn gõ",
      "Gõ phím"
     ],
     "rows": [
      [
       "ん",
       "nn"
      ],
      [
       "っ (âm ngắt)",
       "gõ đôi phụ âm: kitte → きって"
      ],
      [
       "ー (Katakana)",
       "phím -"
      ],
      [
       "を",
       "wo"
      ],
      [
       "chữ nhỏ ぁ ゃ っ",
       "thêm x hoặc l phía trước: xya → ゃ"
      ]
     ]
    },
    {
     "t": "h",
     "text": "Thử gõ"
    },
    {
     "t": "p",
     "text": "Hệ thống sẽ cho biết em đã gõ ra chữ Nhật chưa."
    },
    {
     "t": "h",
     "text": "📘 Xin lỗi · Bữa ăn · Ra vào nhà"
    },
    {
     "t": "h",
     "text": "Xin lỗi, xin phép"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "すみません",
       "pos": "",
       "ipa": "sumimasen",
       "vi": "Xin lỗi / xin phép",
       "ex": "",
       "exVi": "Khi: muốn gọi nhân viên cửa hàng"
      },
      {
       "w": "ごめんなさい",
       "pos": "",
       "ipa": "gomennasai",
       "vi": "Xin lỗi (thân mật)",
       "ex": "",
       "exVi": "Khi: lỡ làm rơi đồ của bạn thân"
      },
      {
       "w": "しつれいします",
       "pos": "",
       "ipa": "shitsurei shimasu",
       "vi": "Xin phép (vào, ra)",
       "ex": "",
       "exVi": "Khi: gõ cửa và bước vào phòng giảng viên"
      },
      {
       "w": "しつれいですが",
       "pos": "",
       "ipa": "shitsurei desu ga",
       "vi": "Xin lỗi, cho tôi hỏi",
       "ex": "",
       "exVi": "Khi: muốn hỏi tên một người lạ một cách lịch sự"
      }
     ]
    },
    {
     "t": "h",
     "text": "Bữa ăn, ra vào nhà"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "いただきます",
       "pos": "",
       "ipa": "itadakimasu",
       "vi": "Mời, tôi xin ăn",
       "ex": "",
       "exVi": "Khi: ngay trước khi bắt đầu ăn"
      },
      {
       "w": "ごちそうさまでした",
       "pos": "",
       "ipa": "gochisousama deshita",
       "vi": "Cảm ơn vì bữa ăn",
       "ex": "",
       "exVi": "Khi: vừa ăn xong"
      },
      {
       "w": "いってきます",
       "pos": "",
       "ipa": "ittekimasu",
       "vi": "Tôi đi đây",
       "ex": "",
       "exVi": "Khi: ra khỏi nhà để đi học"
      },
      {
       "w": "いってらっしゃい",
       "pos": "",
       "ipa": "itterasshai",
       "vi": "Đi nhé",
       "ex": "",
       "exVi": "Khi: người nhà chuẩn bị ra khỏi nhà"
      },
      {
       "w": "ただいま",
       "pos": "",
       "ipa": "tadaima",
       "vi": "Tôi về rồi",
       "ex": "",
       "exVi": "Khi: vừa đi học về đến nhà"
      },
      {
       "w": "おかえりなさい",
       "pos": "",
       "ipa": "okaerinasai",
       "vi": "Đã về đấy à",
       "ex": "",
       "exVi": "Khi: người nhà vừa về đến nhà"
      }
     ]
    },
    {
     "t": "h",
     "text": "🎌 Luyện bảng chữ"
    },
    {
     "t": "p",
     "text": "Luyện cho tới khi đọc đúng không cần gợi ý."
    },
    {
     "t": "luyenKana"
    }
   ]
  },
  {
   "id": "slot-co-s6",
   "kind": "kana",
   "title": "🗓 Slot 6 của cô · Katakana ア–ト",
   "goal": "Nắm đúng nội dung slot 6 trên lớp: Giới thiệu Katakana và công dụng; Katakana 20 chữ đầu: hàng ア, カ, サ, タ; Từ ngoại lai.",
   "minutes": 35,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 6 học gì (theo trang của cô)",
     "items": [
      "Giới thiệu Katakana và công dụng",
      "Katakana 20 chữ đầu: hàng ア, カ, サ, タ",
      "Từ ngoại lai"
     ]
    },
    {
     "t": "h",
     "text": "📘 Katakana ア–ト"
    },
    {
     "t": "p",
     "text": "Katakana dùng để phiên âm từ ngoại lai, tên nước, tên người và địa điểm nước ngoài, từ tượng thanh, tên động thực vật trong khoa học. Mỗi chữ Katakana có cùng cách đọc với chữ Hiragana tương ứng."
    },
    {
     "t": "h",
     "text": "Từ ngoại lai"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "エア",
       "pos": "",
       "ipa": "",
       "vi": "ea · không khí",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "アイス",
       "pos": "",
       "ipa": "",
       "vi": "aisu · kem, đá",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "キス",
       "pos": "",
       "ipa": "",
       "vi": "kisu · nụ hôn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "キオスク",
       "pos": "",
       "ipa": "",
       "vi": "kiosuku · ki-ốt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "スイス",
       "pos": "",
       "ipa": "",
       "vi": "suisu · Thụy Sĩ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "テスト",
       "pos": "",
       "ipa": "",
       "vi": "tesuto · bài kiểm tra",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ソース",
       "pos": "",
       "ipa": "",
       "vi": "soosu · nước sốt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ケーキ",
       "pos": "",
       "ipa": "",
       "vi": "keeki · bánh ngọt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "タクシー",
       "pos": "",
       "ipa": "",
       "vi": "takushii · taxi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ウイスキー",
       "pos": "",
       "ipa": "",
       "vi": "uisukii · rượu whisky",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ケア",
       "pos": "",
       "ipa": "",
       "vi": "kea · chăm sóc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "コスト",
       "pos": "",
       "ipa": "",
       "vi": "kosuto · chi phí",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "🎌 Luyện bảng chữ"
    },
    {
     "t": "p",
     "text": "Luyện cho tới khi đọc đúng không cần gợi ý."
    },
    {
     "t": "luyenKana"
    }
   ]
  },
  {
   "id": "slot-co-s7",
   "kind": "kana",
   "title": "🗓 Slot 7 của cô · Katakana ナ–ン",
   "goal": "Nắm đúng nội dung slot 7 trên lớp: Katakana 26 chữ: hàng ナ đến ン; Tên nước, đồ vật bằng Katakana.",
   "minutes": 35,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 7 học gì (theo trang của cô)",
     "items": [
      "Katakana 26 chữ: hàng ナ đến ン",
      "Tên nước, đồ vật bằng Katakana"
     ]
    },
    {
     "t": "h",
     "text": "📘 Katakana ナ–ン"
    },
    {
     "t": "p",
     "text": "26 chữ Katakana còn lại. Hai cặp hay nhầm nhất là シ/ツ và ソ/ン: chú ý hướng của nét dài."
    },
    {
     "t": "h",
     "text": "Từ ví dụ"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "テニス",
       "pos": "",
       "ipa": "",
       "vi": "tenisu · quần vợt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ネクタイ",
       "pos": "",
       "ipa": "",
       "vi": "nekutai · cà vạt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ノート",
       "pos": "",
       "ipa": "",
       "vi": "nooto · quyển vở",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ナイフ",
       "pos": "",
       "ipa": "",
       "vi": "naifu · con dao",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ソフト",
       "pos": "",
       "ipa": "",
       "vi": "sofuto · phần mềm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "マイク",
       "pos": "",
       "ipa": "",
       "vi": "maiku · micro",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ハム",
       "pos": "",
       "ipa": "",
       "vi": "hamu · giăm bông",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "メモ",
       "pos": "",
       "ipa": "",
       "vi": "memo · ghi chú",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ライト",
       "pos": "",
       "ipa": "",
       "vi": "raito · đèn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "リスト",
       "pos": "",
       "ipa": "",
       "vi": "risuto · danh sách",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ルール",
       "pos": "",
       "ipa": "",
       "vi": "ruuru · quy tắc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ワイン",
       "pos": "",
       "ipa": "",
       "vi": "wain · rượu vang",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "マスク",
       "pos": "",
       "ipa": "",
       "vi": "masuku · khẩu trang",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "カメラ",
       "pos": "",
       "ipa": "",
       "vi": "kamera · máy ảnh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ミシン",
       "pos": "",
       "ipa": "",
       "vi": "mishin · máy may",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "クラス",
       "pos": "",
       "ipa": "",
       "vi": "kurasu · lớp học",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "テキスト",
       "pos": "",
       "ipa": "",
       "vi": "tekisuto · giáo trình",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "タオル",
       "pos": "",
       "ipa": "",
       "vi": "taoru · khăn tắm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "カラオケ",
       "pos": "",
       "ipa": "",
       "vi": "karaoke · karaoke",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "アメリカ",
       "pos": "",
       "ipa": "",
       "vi": "amerika · nước Mỹ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "タイ",
       "pos": "",
       "ipa": "",
       "vi": "tai · Thái Lan",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ケニア",
       "pos": "",
       "ipa": "",
       "vi": "kenia · Kenya",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "メキシコ",
       "pos": "",
       "ipa": "",
       "vi": "mekishiko · Mexico",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ホテル",
       "pos": "",
       "ipa": "",
       "vi": "hoteru · khách sạn",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "🎌 Luyện bảng chữ"
    },
    {
     "t": "p",
     "text": "Luyện cho tới khi đọc đúng không cần gợi ý."
    },
    {
     "t": "luyenKana"
    }
   ]
  },
  {
   "id": "slot-co-s8",
   "kind": "kana",
   "title": "🗓 Slot 8 của cô · Katakana: âm đục, ghép, ー, ッ · Ôn tập tổng hợp",
   "goal": "Nắm đúng nội dung slot 8 trên lớp: Katakana âm đục, bán đục, âm ghép; Trường âm ー, âm ngắt ッ; Kiểu ghép đặc biệt ファ, ティ, ウィ…; Ôn tập tổng hợp chữ mềm, chữ cứng.",
   "minutes": 35,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 8 học gì (theo trang của cô)",
     "items": [
      "Katakana âm đục, bán đục, âm ghép",
      "Trường âm ー, âm ngắt ッ",
      "Kiểu ghép đặc biệt ファ, ティ, ウィ…",
      "Ôn tập tổng hợp chữ mềm, chữ cứng"
     ]
    },
    {
     "t": "h",
     "text": "📘 Katakana: âm đục, ghép, ー, ッ"
    },
    {
     "t": "p",
     "text": "Katakana có âm đục, bán đục và âm ghép giống Hiragana. Trường âm viết bằng dấu ー, âm ngắt viết bằng ッ nhỏ."
    },
    {
     "t": "h",
     "text": "Từ ví dụ"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "バス",
       "pos": "",
       "ipa": "",
       "vi": "basu · xe buýt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "バイク",
       "pos": "",
       "ipa": "",
       "vi": "baiku · xe máy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "アルバイト",
       "pos": "",
       "ipa": "",
       "vi": "arubaito · việc làm thêm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "インド",
       "pos": "",
       "ipa": "",
       "vi": "indo · Ấn Độ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ブラジル",
       "pos": "",
       "ipa": "",
       "vi": "burajiru · Brazil",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ドア",
       "pos": "",
       "ipa": "",
       "vi": "doa · cánh cửa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "パソコン",
       "pos": "",
       "ipa": "",
       "vi": "pasokon · máy tính cá nhân",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ライター",
       "pos": "",
       "ipa": "",
       "vi": "raitaa · bật lửa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "スキー",
       "pos": "",
       "ipa": "",
       "vi": "sukii · trượt tuyết",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "コート",
       "pos": "",
       "ipa": "",
       "vi": "kooto · áo khoác",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "コンサート",
       "pos": "",
       "ipa": "",
       "vi": "konsaato · buổi hòa nhạc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ベッド",
       "pos": "",
       "ipa": "",
       "vi": "beddo · cái giường",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "コップ",
       "pos": "",
       "ipa": "",
       "vi": "koppu · cái cốc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "サッカー",
       "pos": "",
       "ipa": "",
       "vi": "sakkaa · bóng đá",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ヘルメット",
       "pos": "",
       "ipa": "",
       "vi": "herumetto · mũ bảo hiểm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ヨーロッパ",
       "pos": "",
       "ipa": "",
       "vi": "yooroppa · châu Âu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "シャツ",
       "pos": "",
       "ipa": "",
       "vi": "shatsu · áo sơ mi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ジュース",
       "pos": "",
       "ipa": "",
       "vi": "juusu · nước ép",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "コンピューター",
       "pos": "",
       "ipa": "",
       "vi": "konpyuutaa · máy tính",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "シャワー",
       "pos": "",
       "ipa": "",
       "vi": "shawaa · vòi sen",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ニュース",
       "pos": "",
       "ipa": "",
       "vi": "nyuusu · tin tức",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ジョギング",
       "pos": "",
       "ipa": "",
       "vi": "jogingu · chạy bộ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ベトナム",
       "pos": "",
       "ipa": "",
       "vi": "betonamu · Việt Nam",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ハノイ",
       "pos": "",
       "ipa": "",
       "vi": "hanoi · Hà Nội",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "📘 Kiểu ghép đặc biệt"
    },
    {
     "t": "p",
     "text": "Một số kiểu ghép chỉ có trong Katakana, dùng để ghi những âm nước ngoài mà tiếng Nhật vốn không có."
    },
    {
     "t": "h",
     "text": "Từ ví dụ"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "パーティー",
       "pos": "",
       "ipa": "",
       "vi": "paatii · bữa tiệc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "チェック",
       "pos": "",
       "ipa": "",
       "vi": "chekku · kiểm tra",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "フォーク",
       "pos": "",
       "ipa": "",
       "vi": "fooku · cái nĩa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ファックス",
       "pos": "",
       "ipa": "",
       "vi": "fakkusu · máy fax",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ミーティング",
       "pos": "",
       "ipa": "",
       "vi": "miitingu · cuộc họp",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "h",
     "text": "🎌 Luyện bảng chữ"
    },
    {
     "t": "p",
     "text": "Luyện cho tới khi đọc đúng không cần gợi ý."
    },
    {
     "t": "luyenKana"
    }
   ]
  },
  {
   "id": "slot-co-b0-de-bo-mon",
   "kind": "review",
   "title": "📝 Đề ôn tập bộ môn · Bảng chữ cái + số đếm",
   "goal": "Làm đúng ≥85% câu chữ cái và số đếm của đề ôn tập bộ môn trước khi làm bài kiểm tra chính thức.",
   "minutes": 60,
   "blocks": [
    {
     "t": "note",
     "title": "Cách dùng",
     "items": [
      "Đây là kho câu ôn tập (không tính điểm) trên trang của cô, đáp án theo bộ môn.",
      "Làm từng phần; sai câu nào thì xem lại chữ đó ở các mục Bài 0.",
      "Đạt ≥85% thì mới làm bài Kiểm tra chính thức trên trang cô (lần đầu là điểm chính thức)."
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-kata-1",
     "title": "Katakana · phần 1/3",
     "items": [
      {
       "q": "Chọn chữ Katakana đúng cho: amerika",
       "options": [
        "アメリカ",
        "アメーリカ",
        "アメッリカ",
        "アメリガ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: itaria",
       "options": [
        "イターリア",
        "イタリア",
        "イタッリア",
        "イダリア"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: oosutoraria",
       "options": [
        "オストラリア",
        "オースットラリア",
        "オーストラリア",
        "オーズトラリア"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: tai",
       "options": [
        "ターイ",
        "タッイ",
        "ダイ",
        "タイ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: roshia",
       "options": [
        "ロシア",
        "ロシーア",
        "ロッシア",
        "ロジア"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: burajiru",
       "options": [
        "ブラージル",
        "ブラジル",
        "ブラッジル",
        "フラジル"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: supootsu",
       "options": [
        "スポツ",
        "スポッーツ",
        "スポーツ",
        "ズポーツ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: sakkaa",
       "options": [
        "サッカ",
        "サツカー",
        "ザッカー",
        "サッカー"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: tenisu",
       "options": [
        "テニス",
        "テニース",
        "テッニス",
        "デニス"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: infomeeshon",
       "options": [
        "インフォメション",
        "インフォメーション",
        "インフォメーシヨン",
        "インブォメーション"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: esukareetaa",
       "options": [
        "エスカレター",
        "エスカッレーター",
        "エスカレーター",
        "エズカレーター"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: erebeetaa",
       "options": [
        "エレベター",
        "エレベッーター",
        "エレヘーター",
        "エレベーター"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: toire",
       "options": [
        "トイレ",
        "トイーレ",
        "トッイレ",
        "ドイレ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: reji",
       "options": [
        "レージ",
        "レジ",
        "レッジ",
        "レシ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: suupaa",
       "options": [
        "スパー",
        "スーッパー",
        "スーパー",
        "ズーパー"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: shoppu",
       "options": [
        "ショーップ",
        "ショツプ",
        "ジョップ",
        "ショップ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: resutoran",
       "options": [
        "レストラン",
        "レスートラン",
        "レスットラン",
        "レズトラン"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: kamera",
       "options": [
        "カメーラ",
        "カメラ",
        "カッメラ",
        "ガメラ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: pasokon",
       "options": [
        "パソーコン",
        "パソッコン",
        "パソコン",
        "バソコン"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: pen",
       "options": [
        "ペーン",
        "ペッン",
        "ベン",
        "ペン"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: keeki",
       "options": [
        "ケーキ",
        "ケキ",
        "ケッーキ",
        "ゲーキ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: zubon",
       "options": [
        "ズボーン",
        "ズボン",
        "ズッボン",
        "スボン"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: tii shatsu",
       "options": [
        "Tシーャツ",
        "Tシヤツ",
        "Tシャツ",
        "Tジャツ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: karee",
       "options": [
        "カレ",
        "カッレー",
        "ガレー",
        "カレー"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: suupu",
       "options": [
        "スープ",
        "スプ",
        "スッープ",
        "ズープ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-kata-2",
     "title": "Katakana · phần 2/3",
     "items": [
      {
       "q": "Chọn chữ Katakana đúng cho: hanbaagu",
       "options": [
        "ハンバグ",
        "ハンバーグ",
        "ハンッバーグ",
        "バンバーグ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: juusu",
       "options": [
        "ジュス",
        "ジユース",
        "ジュース",
        "シュース"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: koohii",
       "options": [
        "コヒー",
        "コーッヒー",
        "ゴーヒー",
        "コーヒー"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: biiru",
       "options": [
        "ビール",
        "ビル",
        "ビッール",
        "ヒール"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Katakana đúng cho: wain",
       "options": [
        "ワイーン",
        "ワイン",
        "ワッイン",
        "ワエン"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: スケジュール",
       "options": [
        "sukejuru",
        "ssukejuuru",
        "sukejuuru",
        "sugejuuru"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: アルバイト",
       "options": [
        "aarubaito",
        "arubaitto",
        "arupaito",
        "arubaito"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: スキー",
       "options": [
        "sukii",
        "suki",
        "ssukii",
        "sugii"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: パーティー",
       "options": [
        "patii",
        "paatii",
        "ppaatii",
        "baatii"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: バーベキュー",
       "options": [
        "babekyuu",
        "baabekkyuu",
        "baabekyuu",
        "baabegyuu"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ホームステイ",
       "options": [
        "homusutei",
        "hoomussutei",
        "hoomusudei",
        "hoomusutei"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ゴールデンウイーク",
       "options": [
        "gooruden uiiku",
        "gooruden uiku",
        "gooruden uiikku",
        "kooruden uiiku"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: カラオケ",
       "options": [
        "kaaraoke",
        "karaoke",
        "kkaraoke",
        "garaoke"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: コンサート",
       "options": [
        "konsato",
        "kkonsaato",
        "konsaato",
        "gonsaato"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: セール",
       "options": [
        "seru",
        "sseeru",
        "zeeru",
        "seeru"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: チケット",
       "options": [
        "chiketto",
        "chiiketto",
        "chiketo",
        "chigetto"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ドライブ",
       "options": [
        "dooraibu",
        "doraibu",
        "doraipu",
        "daraibu"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ラーメン",
       "options": [
        "ramen",
        "roamen",
        "raamen",
        "raamenx"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: コース",
       "options": [
        "kosu",
        "kkoosu",
        "goosu",
        "koosu"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: コメディー",
       "options": [
        "komedii",
        "komedi",
        "kkomedii",
        "gomedii"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ジャズ",
       "options": [
        "jaazu",
        "jazu",
        "jasu",
        "jozu"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ツアー",
       "options": [
        "tsua",
        "ttsuaa",
        "tsuaa",
        "dsuaa"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ポスト",
       "options": [
        "poosuto",
        "pposuto",
        "bosuto",
        "posuto"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: テーブル",
       "options": [
        "teeburu",
        "teburu",
        "tteeburu",
        "teepuru"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: コップ",
       "options": [
        "kooppu",
        "koppu",
        "kopu",
        "goppu"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-kata-3",
     "title": "Katakana · phần 3/3",
     "items": [
      {
       "q": "Chọn phiên âm đúng của: スプーン",
       "options": [
        "supun",
        "ssupuun",
        "supuun",
        "subuun"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ナイフ",
       "options": [
        "naaifu",
        "noifu",
        "naif",
        "naifu"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: フォーク",
       "options": [
        "fooku",
        "foku",
        "fookku",
        "foogu"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ギター",
       "options": [
        "gita",
        "gitaa",
        "gittaa",
        "kitaa"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ピザ",
       "options": [
        "piiza",
        "ppiza",
        "piza",
        "biza"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ペット",
       "options": [
        "peetto",
        "peto",
        "betto",
        "petto"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ピアノ",
       "options": [
        "piano",
        "piiano",
        "ppiano",
        "biano"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: チョコレート",
       "options": [
        "chokoreto",
        "chokoreeto",
        "chokkoreeto",
        "chogoreeto"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: ネックレス",
       "options": [
        "neekkuresu",
        "nekuresu",
        "nekkuresu",
        "negkuresu"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng của: プレゼント",
       "options": [
        "puurezento",
        "ppurezento",
        "burezento",
        "purezento"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-hlong-1",
     "title": "Hiragana · trường âm, âm ngắt · phần 1/6",
     "items": [
      {
       "q": "Chọn hiragana đúng cho: otōsan",
       "options": [
        "おとうさんん",
        "おとさん",
        "おとうさん",
        "おとうさ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kōkōsei",
       "options": [
        "こうこうせいい",
        "こおこうせい",
        "こうこうせい",
        "ここうせい"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: suppai",
       "options": [
        "すぱい",
        "すっはい",
        "すっぱい",
        "すっぱいい"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: imōto",
       "options": [
        "いもうと",
        "いもう",
        "いもうとと",
        "いもと"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kekkon shimasu",
       "options": [
        "けこっんします",
        "けっこんしますす",
        "けっこんしま",
        "けっこんします"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kitto",
       "options": [
        "きっ",
        "きっと",
        "きっとと",
        "きとっ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: gakkō",
       "options": [
        "がこう",
        "がこっう",
        "がつこう",
        "がっこう"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: zasshi",
       "options": [
        "ざっし",
        "ざつし",
        "ざし",
        "さっし"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kōkō",
       "options": [
        "こうこうう",
        "こうこう",
        "こうこ",
        "ここう"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: ryōri",
       "options": [
        "りょうり",
        "りょおり",
        "りょり",
        "りょう"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: ginkō",
       "options": [
        "ぎんこ",
        "ぎんこうう",
        "ぎんこう",
        "ぎんこお"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: tanjōbi",
       "options": [
        "たんじようび",
        "たんじょうび",
        "たんじょうびび",
        "たんしょうび"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: ippai",
       "options": [
        "いっぱい",
        "いつぱい",
        "いっぱいい",
        "いっはい"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kyōdai",
       "options": [
        "きょうたい",
        "きょうだいい",
        "きようだい",
        "きょうだい"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: yūbinkyoku",
       "options": [
        "ゆうびんきょくく",
        "ゆうびんきよく",
        "ゆうひんきょく",
        "ゆうびんきょく"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: ryōshin",
       "options": [
        "りょおしん",
        "りょうしん",
        "りょうし",
        "りようしん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kōcha",
       "options": [
        "こうち",
        "こうちや",
        "こおちゃ",
        "こうちゃ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kyōshi",
       "options": [
        "きようし",
        "きょうし",
        "きょおし",
        "きょし"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: nikki",
       "options": [
        "にっ",
        "にっきき",
        "にっき",
        "にきっ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: gyūniku",
       "options": [
        "きゅうにく",
        "ぎゅうにく",
        "ぎゅうにくく",
        "ぎゆうにく"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: obentō",
       "options": [
        "おへんとう",
        "おべんと",
        "おべんとお",
        "おべんとう"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kyōkai",
       "options": [
        "きょうかいい",
        "きようかい",
        "きょうかい",
        "きょうか"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: hikkoshi shimasu",
       "options": [
        "ひっこししますす",
        "ひっこしします",
        "ひこしします",
        "ひっこししま"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kōhai",
       "options": [
        "こおはい",
        "こうは",
        "こうはいい",
        "こうはい"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kissaten",
       "options": [
        "きっさてんん",
        "きっさて",
        "きっさてん",
        "きさてん"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-hlong-2",
     "title": "Hiragana · trường âm, âm ngắt · phần 2/6",
     "items": [
      {
       "q": "Chọn hiragana đúng cho: onēsan",
       "options": [
        "おねえざん",
        "おねえさん",
        "おねえさ",
        "おねええさん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: gyūnyū",
       "options": [
        "きゅうにゅう",
        "ぎゅうにゅう",
        "ぎゅにゅう",
        "ぎゅうにゅ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: otōto",
       "options": [
        "おとう",
        "おとおと",
        "おとうとと",
        "おとうと"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: shōyu",
       "options": [
        "しょおゆ",
        "しょうゆ",
        "しょゆ",
        "しようゆ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: byōin",
       "options": [
        "ひょういん",
        "びょういん",
        "びょいん",
        "びょおいん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: ryūgakusei",
       "options": [
        "りゆうがくせい",
        "りゅうがくせ",
        "りゅうがくせい",
        "りゅおがくせい"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kōen",
       "options": [
        "こうえんん",
        "こうえん",
        "こうえ",
        "こえん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: issho",
       "options": [
        "いっしょ",
        "いっしよ",
        "いっしょょ",
        "いつしょ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kakkoii",
       "options": [
        "かこっいい",
        "かっこいえ",
        "かっこい",
        "かっこいい"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: chotto",
       "options": [
        "ちょっと",
        "ちょっとと",
        "ちよっと",
        "ちょと"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kekkonshiki",
       "options": [
        "けつこんしき",
        "けっこんしきき",
        "けこんしき",
        "けっこんしき"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: shokken",
       "options": [
        "しょけん",
        "しょつけん",
        "しょっけん",
        "しよっけん"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kitte",
       "options": [
        "きって",
        "きてっ",
        "きて",
        "きつて"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: jōzu",
       "options": [
        "じょおず",
        "しょうず",
        "じょうず",
        "じょう"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: massugu",
       "options": [
        "まっすく",
        "ますっぐ",
        "まっすぐ",
        "ますぐ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: hikōki",
       "options": [
        "ひこうき",
        "ひこき",
        "ひこおき",
        "ひこうきき"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: asatte",
       "options": [
        "あさってて",
        "あさて",
        "あさてっ",
        "あさって"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: okāsan",
       "options": [
        "おかさん",
        "おかあさ",
        "おかおさん",
        "おかあさん"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: chūmon",
       "options": [
        "ちゅうも",
        "ちゅうもん",
        "ちゅおもん",
        "ちゅうもんん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: yukkuri",
       "options": [
        "ゆくり",
        "ゆっくり",
        "ゆつくり",
        "ゆっく"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: jugyō",
       "options": [
        "じゆぎょう",
        "じゅきょう",
        "じゅぎよう",
        "じゅぎょう"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: onīsan",
       "options": [
        "おにさん",
        "おにいざん",
        "おにいさんん",
        "おにいさん"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: ikkaimo",
       "options": [
        "いっかいも",
        "いつかいも",
        "いっかい",
        "いっかいもも"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: ryokō",
       "options": [
        "りょこうう",
        "りよこう",
        "りょこう",
        "りょこお"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: yakkyoku",
       "options": [
        "やっきょ",
        "やっきょく",
        "やっきよく",
        "やつきょく"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-hlong-3",
     "title": "Hiragana · trường âm, âm ngắt · phần 3/6",
     "items": [
      {
       "q": "Chọn phiên âm đúng cho: りょこう",
       "options": [
        "ryukō",
        "ryōkō",
        "ryokō",
        "ryokū"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: おとうと",
       "options": [
        "ototo",
        "otōtō",
        "otōtu",
        "otōto"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ぎゅうにゅう",
       "options": [
        "gyunyū",
        "gyōnyū",
        "gyūniyū",
        "gyūnyū"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: けっこんしき",
       "options": [
        "kekkonshike",
        "kekonshiki",
        "kekkonshiki",
        "kekkonshikī"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ゆうびんきょく",
       "options": [
        "yōbinkyoku",
        "yubinkyoku",
        "yūbinkiyoku",
        "yūbinkyoku"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: おとうさん",
       "options": [
        "otōsen",
        "otōsan",
        "otosan",
        "otōsān"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: いっかいも",
       "options": [
        "ikkaimō",
        "ikkaīmo",
        "ikkaimo",
        "ikkāimo"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: きっさてん",
       "options": [
        "kissaten",
        "kisaten",
        "kissāten",
        "kissatēn"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: きょうかい",
       "options": [
        "kyūkai",
        "kyōkai",
        "kyokai",
        "kyōkāi"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: すっぱい",
       "options": [
        "suppaī",
        "suppai",
        "supai",
        "suppae"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: あさって",
       "options": [
        "asattē",
        "asatte",
        "asate",
        "āsatte"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ひっこしします",
       "options": [
        "hikoshi shimasu",
        "hikkoshi shimāsu",
        "hikkoshi shimasu",
        "hikkkoshi shimasu"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: しょっけん",
       "options": [
        "shiyokken",
        "shokkēn",
        "shokken",
        "shotten"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: おかあさん",
       "options": [
        "okāsan",
        "okasan",
        "okāsen",
        "ōkāsan"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: いっぱい",
       "options": [
        "ippai",
        "ippae",
        "ippaī",
        "īppai"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: りょうしん",
       "options": [
        "riyōshin",
        "ryoshin",
        "ryōshīn",
        "ryōshin"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: きっと",
       "options": [
        "kittu",
        "kittō",
        "kito",
        "kitto"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: おべんとう",
       "options": [
        "obento",
        "obintō",
        "obēntō",
        "obentō"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: こうえん",
       "options": [
        "kūen",
        "kōēn",
        "kōin",
        "kōen"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: いっしょ",
       "options": [
        "issho",
        "ittho",
        "īssho",
        "isshu"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: こうこう",
       "options": [
        "kōkō",
        "koko",
        "kokō",
        "kūkō"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: たんじょうび",
       "options": [
        "tānjōbi",
        "tanjōbī",
        "tanjōbi",
        "tanjōbe"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: おねえさん",
       "options": [
        "onēsan",
        "onīsan",
        "onēsen",
        "ōnēsan"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ひこうき",
       "options": [
        "hikōkī",
        "hīkōki",
        "hikōki",
        "hikōke"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: こうちゃ",
       "options": [
        "kōchā",
        "kōche",
        "kūcha",
        "kōcha"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-hlong-4",
     "title": "Hiragana · trường âm, âm ngắt · phần 4/6",
     "items": [
      {
       "q": "Chọn phiên âm đúng cho: こうはい",
       "options": [
        "kōhai",
        "kūhai",
        "kōhāi",
        "kohai"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ゆっくり",
       "options": [
        "yutturi",
        "yukkurī",
        "yukkuri",
        "yukkūri"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: いもうと",
       "options": [
        "imōto",
        "imūto",
        "imoto",
        "īmōto"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: かっこいい",
       "options": [
        "kakkōii",
        "kakkkoii",
        "kakkoiī",
        "kakkoii"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: おにいさん",
       "options": [
        "onīsen",
        "onīsan",
        "onīsān",
        "onēsan"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: じゅぎょう",
       "options": [
        "jugiyō",
        "jugyō",
        "jūgyō",
        "jogyō"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ぎゅうにく",
       "options": [
        "gyūniku",
        "gyūnīku",
        "giyūniku",
        "gyūnikū"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ちゅうもん",
       "options": [
        "chūmōn",
        "chūmun",
        "chūmon",
        "chumon"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: きょうし",
       "options": [
        "kyōshī",
        "kyūshi",
        "kyōshi",
        "kyoshi"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: びょういん",
       "options": [
        "byōin",
        "byūin",
        "byōīn",
        "byoin"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: がっこう",
       "options": [
        "gakkū",
        "gākkō",
        "gakkō",
        "gekkō"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: しょうゆ",
       "options": [
        "shoyu",
        "shiyōyu",
        "shōyu",
        "shūyu"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: りゅうがくせい",
       "options": [
        "ryūgākusei",
        "riyūgakusei",
        "ryūgakusee",
        "ryūgakusei"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: きって",
       "options": [
        "kikke",
        "kite",
        "kitti",
        "kitte"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: けっこんします",
       "options": [
        "kēkkon shimasu",
        "kekkon shīmasu",
        "kekkon shimāsu",
        "kekkon shimasu"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: やっきょく",
       "options": [
        "yakkyoku",
        "yakkyōku",
        "yattyoku",
        "yakkkyoku"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: にっき",
       "options": [
        "nikki",
        "nikkki",
        "nitti",
        "niki"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ぎんこう",
       "options": [
        "gīnkō",
        "ginkū",
        "ginko",
        "ginkō"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: きょうだい",
       "options": [
        "kiyōdai",
        "kyōdāi",
        "kyōdai",
        "kyōdaī"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: まっすぐ",
       "options": [
        "massugu",
        "massūgu",
        "māssugu",
        "masugu"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ちょっと",
       "options": [
        "chottto",
        "chōtto",
        "chotto",
        "chiyotto"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: じょうず",
       "options": [
        "jozu",
        "jōzo",
        "jōzu",
        "jūzu"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: りょうり",
       "options": [
        "riyōri",
        "ryōrī",
        "ryūri",
        "ryōri"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: ざっし",
       "options": [
        "zassshi",
        "zasshi",
        "zasshī",
        "zasshe"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn phiên âm đúng cho: こうこうせい",
       "options": [
        "kōkōsēi",
        "kōkōseī",
        "kōkōsei",
        "kūkōsei"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-hlong-5",
     "title": "Hiragana · trường âm, âm ngắt · phần 5/6",
     "items": [
      {
       "q": "Chọn hiragana đúng cho: chīsai",
       "options": [
        "ちいざい",
        "ちいいさい",
        "ちさい",
        "ちいさい"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: tōka (ngày mùng 10)",
       "options": [
        "とうか",
        "とか",
        "とおか",
        "とおが"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: yūmei",
       "options": [
        "ゆめい",
        "ゆうめい",
        "ゆうめえ",
        "ゆうめ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kūkō",
       "options": [
        "くうこう",
        "くこう",
        "くうこお",
        "くうごう"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: dokkai",
       "options": [
        "どかい",
        "どっかい",
        "どつかい",
        "どっがい"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: shippai",
       "options": [
        "しっぱい",
        "しぱい",
        "しつぱい",
        "じっぱい"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kettei",
       "options": [
        "けてい",
        "けつてい",
        "けってい",
        "けってえ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: gakki",
       "options": [
        "がき",
        "がっき",
        "がつき",
        "かっき"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kippu",
       "options": [
        "きっぷ",
        "きぷ",
        "きつぷ",
        "きっぶ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: ippiki",
       "options": [
        "いぴき",
        "いつぴき",
        "いっぴき",
        "いっびき"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của こうこう là gì?",
       "options": [
        "Kokō",
        "Kōkō",
        "Kōko",
        "Koko"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của どうろ là gì?",
       "options": [
        "Doro",
        "Dōrō",
        "Dōroo",
        "Dōro"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của こうえん là gì?",
       "options": [
        "Kōen",
        "Koen",
        "Kōēn",
        "Kōon"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của ひこうき là gì?",
       "options": [
        "Hikoki",
        "Hikōkī",
        "Hikōki",
        "Hikkōki"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của りょうり là gì?",
       "options": [
        "Ryori",
        "Ryōri",
        "Ryōrri",
        "Riyōri"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của じゅぎょう là gì?",
       "options": [
        "Jugyo",
        "Jūgyo",
        "Jugyōō",
        "Jugyō"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của りゅうがくせい là gì?",
       "options": [
        "Ryūgakusei",
        "Ryugakusei",
        "Ryūgakūsei",
        "Ryūgakuseī"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của ぎゅうにく là gì?",
       "options": [
        "Gyuniku",
        "Gyūnīku",
        "Gyūniku",
        "Giyūniku"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của おねえさん là gì?",
       "options": [
        "Onesan",
        "Onēsan",
        "Onīsan",
        "Onēssan"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của ゆうめい là gì?",
       "options": [
        "Yumei",
        "Yūmē",
        "Yūmmei",
        "Yūmei"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của しっぱい là gì?",
       "options": [
        "Shippai",
        "Shipai",
        "Shippāi",
        "Shibpai"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của めっき là gì?",
       "options": [
        "Meki",
        "Mekkī",
        "Mekki",
        "Mēkki"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của ほっぺた là gì?",
       "options": [
        "Hopeta",
        "Hoppeta",
        "Hōppeta",
        "Hoppetta"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của いっかい là gì?",
       "options": [
        "Ikai",
        "Ikkāi",
        "Ikkaii",
        "Ikkai"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của いっさい là gì?",
       "options": [
        "Issai",
        "Isai",
        "Issāi",
        "Isssai"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-hlong-6",
     "title": "Hiragana · trường âm, âm ngắt · phần 6/6",
     "items": [
      {
       "q": "Phiên âm đúng của けっしん là gì?",
       "options": [
        "Keshin",
        "Kesshīn",
        "Kesshin",
        "Kessin"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của けっせき là gì?",
       "options": [
        "Keseki",
        "Kesseki",
        "Kessēki",
        "Kessekki"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của こっそり là gì?",
       "options": [
        "Kosori",
        "Kōssori",
        "Kossorri",
        "Kossori"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của けっちゃく là gì?",
       "options": [
        "Ketchaku",
        "Kechaku",
        "Kecaku",
        "Ketchyaku"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm đúng của きっと là gì?",
       "options": [
        "Kito",
        "Kittō",
        "Kitto",
        "Kittto"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-hdaku-1",
     "title": "Hiragana · âm đục, âm ghép · phần 1/2",
     "items": [
      {
       "q": "Chọn hiragana đúng cho: gakusei (sinh viên / học sinh)",
       "options": [
        "かくせい",
        "がくぜい",
        "がぐせい",
        "がくせい"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kagi (chìa khóa)",
       "options": [
        "がぎ",
        "かじ",
        "かぎ",
        "かき"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: okoge (cơm cháy / lớp cơm cháy)",
       "options": [
        "おこげ",
        "おごけ",
        "おこけ",
        "おごげ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: futago (cặp song sinh)",
       "options": [
        "ぶたご",
        "ふだこ",
        "ふたこ",
        "ふたご"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: megusuri (thuốc nhỏ mắt)",
       "options": [
        "めくすり",
        "めぐずり",
        "めくずり",
        "めぐすり"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: fujisan (Núi Phú Sĩ)",
       "options": [
        "ぶじさん",
        "ふじざん",
        "ふしさん",
        "ふじさん"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: mizu (nước)",
       "options": [
        "みづ",
        "みず",
        "びず",
        "みす"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: anzen (an toàn)",
       "options": [
        "あんでん",
        "あんせん",
        "あんぜ",
        "あんぜん"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kazoku (gia đình)",
       "options": [
        "がぞく",
        "かそく",
        "かぞく",
        "かぞぐ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kodomo (trẻ em)",
       "options": [
        "こどぼ",
        "こども",
        "ことも",
        "ごども"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: deguchi (lối ra)",
       "options": [
        "でぐじ",
        "でくち",
        "てくち",
        "でぐち"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: daigaku (đại học)",
       "options": [
        "だいがく",
        "だいがぐ",
        "だいかく",
        "たいがく"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: bijin (mỹ nhân / phụ nữ đẹp)",
       "options": [
        "びしん",
        "びじん",
        "ぴじん",
        "ひじん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: hanbai (bán hàng / kinh doanh)",
       "options": [
        "はんはい",
        "ばんばい",
        "はんぱい",
        "はんばい"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: shinpai (lo lắng)",
       "options": [
        "しんぱい",
        "じんぱい",
        "しんはい",
        "しんばい"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kyaku (khách)",
       "options": [
        "きゃく",
        "きやく",
        "きゅく",
        "ぎゃく"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: kingyo (cá vàng)",
       "options": [
        "きんご",
        "きんぎょう",
        "きんぎょ",
        "きんきょ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: shashin (ảnh / bức ảnh)",
       "options": [
        "しやしん",
        "じゃしん",
        "しゅしん",
        "しゃしん"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: dokusho (đọc sách)",
       "options": [
        "とくしょ",
        "どくしょう",
        "どくしよ",
        "どくしょ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn hiragana đúng cho: jinja (đền Thần đạo)",
       "options": [
        "じんじゃ",
        "じんじや",
        "しんじゃ",
        "じんちゃ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của おちゃ (trà) là gì?",
       "options": [
        "oja",
        "ocha",
        "ochya",
        "osya"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của ちょくせつ (trực tiếp) là gì?",
       "options": [
        "chokusetsu",
        "chyokusetsu",
        "chokusets",
        "chokuzetsu"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của でんしゃ (tàu điện) là gì?",
       "options": [
        "denja",
        "densha",
        "tensha",
        "denshya"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của としょかん (thư viện) là gì?",
       "options": [
        "dojokan",
        "toshoukan",
        "toshyokan",
        "toshokan"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của ちゃくしん (cuộc gọi/tín hiệu đến) là gì?",
       "options": [
        "chyaku shin",
        "chakushin",
        "jakushin",
        "chakusin"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-hdaku-2",
     "title": "Hiragana · âm đục, âm ghép · phần 2/2",
     "items": [
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của かいしゃ (công ty) là gì?",
       "options": [
        "kaisha",
        "kaishya",
        "kaisa",
        "gaisha"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của しょくじ (bữa ăn / việc ăn uống) là gì?",
       "options": [
        "shokuzi",
        "shiyokuji",
        "shokuji",
        "jokuji"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của ちゃいろ (màu nâu) là gì?",
       "options": [
        "chairo",
        "jairo",
        "chyairo",
        "chaiiro"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của ぎゅうにく (thịt bò) là gì?",
       "options": [
        "kyuuniku",
        "gyuunigu",
        "gyuuniku",
        "gyuniku"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của りょうり (món ăn / nấu ăn) là gì?",
       "options": [
        "ryuuri",
        "ryouri",
        "ryuouri",
        "ryori"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của びょういん (bệnh viện) là gì?",
       "options": [
        "hyouin",
        "byoin",
        "biyouin",
        "byouin"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của じゅぎょう (giờ học / tiết học) là gì?",
       "options": [
        "shugyou",
        "jogyou",
        "jyugyo",
        "jugyou"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của ゆうびんきょく (bưu điện) là gì?",
       "options": [
        "yuubinkyoku",
        "yuubinkyouku",
        "yuubinkyokku",
        "yuubinshoku"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của りゅうがくせい (du học sinh) là gì?",
       "options": [
        "ryugakusei",
        "ryuugakusei",
        "ryuugakuzai",
        "ryuukakusei"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của きょうかい (nhà thờ) là gì?",
       "options": [
        "kyokai",
        "gyoukai",
        "kyoukya",
        "kyoukai"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của しゅみ (sở thích) là gì?",
       "options": [
        "shyumi",
        "shumi",
        "shyomi",
        "jumi"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của きつえんじょ (nơi hút thuốc) là gì?",
       "options": [
        "kitsuenzho",
        "kitsuenjyo",
        "kitsuencho",
        "kitsuenjo"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của しんぶん (báo / tờ báo) là gì?",
       "options": [
        "jinbun",
        "shinbun",
        "shinmun",
        "shinpun"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của さんぽ (đi dạo) là gì?",
       "options": [
        "sanpho",
        "shanpo",
        "sanpo",
        "sanbo"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Phiên âm Hepburn (nguyên âm dài viết uu/ou) của ぎんざ (Ginza - khu phố ở Tokyo) là gì?",
       "options": [
        "kinza",
        "ginsa",
        "ginza",
        "ginsha"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-num-1",
     "title": "Số đếm (百・千・万) · phần 1/2",
     "items": [
      {
       "q": "次の数字の読み方はどれですか。「3,600」",
       "options": [
        "さんぜんきゅうひゃく",
        "さんせんろくひゃく",
        "さんまんろくせん",
        "さんぜんろっぴゃく"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「さんびゃくごじゅうはち」は数字でどれですか。",
       "options": [
        "358",
        "558",
        "3,580",
        "359"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「1,000」",
       "options": [
        "ひゃく",
        "せん",
        "せんさんじゅう",
        "いちせん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「さんぜん」は数字でどれですか。",
       "options": [
        "3,090",
        "300",
        "30,000",
        "3,000"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「1,000,000」",
       "options": [
        "いちひゃくまん",
        "ひゃくきゅうじゅうまん",
        "ひゃくまん",
        "ひゃくにじゅうまん"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「さんまん」は数字でどれですか。",
       "options": [
        "300,000",
        "20,000",
        "40,000",
        "30,000"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「47,800」",
       "options": [
        "よんまんはっぴゃく",
        "よんまんななせんはちひゃく",
        "よんまんななせんはちじゅう",
        "よんまんななせんはっぴゃく"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「にひゃくさんじゅうよん」は数字でどれですか。",
       "options": [
        "134",
        "264",
        "2,340",
        "234"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「407」",
       "options": [
        "よんひゃくにじゅうなな",
        "よんひゃくなな",
        "よんせんななじゅう",
        "さんびゃくなな"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「ひゃく」は数字でどれですか。",
       "options": [
        "200",
        "101",
        "100",
        "1,000"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「60,300」",
       "options": [
        "ろくまんさんひゃく",
        "ろくまんさんびゃく",
        "はちまんさんびゃく",
        "ろくまんさんびゃくきゅうじゅう"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「ななひゃくはちじゅう」は数字でどれですか。",
       "options": [
        "780",
        "870",
        "781",
        "78"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「2,468」",
       "options": [
        "にせんよんひゃくろくじゅうなな",
        "さんぜんよんひゃくろくじゅうはち",
        "にせんよんひゃくろくじゅうはち",
        "にまんよんせんろっぴゃくはちじゅう"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「せんさんびゃく」は数字でどれですか。",
       "options": [
        "3,300",
        "130",
        "1,030",
        "1,300"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「30,000,000」",
       "options": [
        "さんせんまん",
        "さんぜんにまん",
        "にせんまん",
        "さんぜんまん"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「よんせんななじゅう」は数字でどれですか。",
       "options": [
        "4,270",
        "40,700",
        "4,070",
        "4,970"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「972」",
       "options": [
        "きゅうひゃくななじゅうに",
        "にひゃくななじゅうに",
        "ひゃくななじゅうに",
        "きゅうひゃくななじゅうさん"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「はっせんまん」は数字でどれですか。",
       "options": [
        "8,000,000",
        "80,000,003",
        "80,000,000",
        "80,000,009"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「3,333」",
       "options": [
        "よんせんさんびゃくさんじゅうさん",
        "さんせんさんひゃくさんじゅうさん",
        "さんぜんさんびゃくさんじゅうさん",
        "さんぜんさんびゃくよんじゅうさん"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「ろっぴゃく」は数字でどれですか。",
       "options": [
        "60",
        "600",
        "800",
        "620"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「8,000,000」",
       "options": [
        "はっぴゃくまん",
        "はっぴゃくさんじゅうまん",
        "はちひゃくまん",
        "ひゃくまん"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「はっせん」は数字でどれですか。",
       "options": [
        "8,000",
        "800",
        "8,002",
        "80,000"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「300」",
       "options": [
        "さんひゃく",
        "さんびゃくきゅうじゅう",
        "さんびゃくにじゅう",
        "さんびゃく"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「ごせんろっぴゃくさん」は数字でどれですか。",
       "options": [
        "5,703",
        "56,030",
        "5,903",
        "5,603"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「38,600」",
       "options": [
        "さんまんはちせんろくひゃく",
        "さんまんはっせんろくじゅう",
        "さんまんはっせんろっぴゃくいち",
        "さんまんはっせんろっぴゃく"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-num-2",
     "title": "Số đếm (百・千・万) · phần 2/2",
     "items": [
      {
       "q": "「さんじゅうまん」は数字でどれですか。",
       "options": [
        "300,100",
        "3,000,000",
        "300,000",
        "300,002"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「123,000」",
       "options": [
        "じゅうごまんさんぜん",
        "じゅうにまんさんせん",
        "いちまんにせんさんびゃく",
        "じゅうにまんさんぜん"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「きゅうせんはち」は数字でどれですか。",
       "options": [
        "9,000",
        "9,008",
        "9,028",
        "90,080"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「6,300」",
       "options": [
        "ななせんさんびゃく",
        "きゅうせんさんびゃく",
        "ろくせんさんひゃく",
        "ろくせんさんびゃく"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「きゅうひゃくいち」は数字でどれですか。",
       "options": [
        "901",
        "9,010",
        "921",
        "904"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「6,800,000」",
       "options": [
        "ろくせんはっぴゃくまん",
        "ろくひゃくはちじゅうまん",
        "ろっぴゃくはちじゅうまん",
        "はっぴゃくはちじゅうまん"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「ななせんひゃくごじゅう」は数字でどれですか。",
       "options": [
        "7,105",
        "7,140",
        "7,150",
        "715"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「800」",
       "options": [
        "はっぴゃく",
        "はっせん",
        "はちひゃく",
        "はっぴゃくいち"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「ろっぴゃくよんじゅう」は数字でどれですか。",
       "options": [
        "640",
        "64",
        "6,400",
        "642"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「699」",
       "options": [
        "きゅうひゃくろくじゅうきゅう",
        "ろっぴゃくきゅうじゅうきゅう",
        "ろくせんきゅうひゃくきゅうじゅう",
        "ろくひゃくきゅうじゅうきゅう"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「はっせんはっぴゃく」は数字でどれですか。",
       "options": [
        "8,000",
        "8,800",
        "88,000",
        "8,801"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「25,300」",
       "options": [
        "にまんごせんさんひゃく",
        "にせんごひゃくさんじゅう",
        "にまんごせんさんびゃく",
        "さんまんごせんさんびゃく"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「はっぴゃくじゅうご」は数字でどれですか。",
       "options": [
        "815",
        "115",
        "915",
        "185"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「10,000,000」",
       "options": [
        "いっせんまん",
        "さんぜんまん",
        "いっせんまんいち",
        "いちまんまん"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「さんびゃくまん」は数字でどれですか。",
       "options": [
        "300,000",
        "3,000,000",
        "3,000,900",
        "30,000,000"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「10,000」",
       "options": [
        "じゅうまん",
        "いちまんさんぜん",
        "いちまん",
        "いちまんにせん"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「いっせんろっぴゃくまん」は数字でどれですか。",
       "options": [
        "16,000,000",
        "1,600,000",
        "18,000,000",
        "19,000,000"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「186」",
       "options": [
        "ひゃくろくじゅうはち",
        "せんはっぴゃくろくじゅう",
        "ひゃくはちじゅうろく",
        "いちひゃくはちじゅうろく"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「ごひゃくろくじゅうさん」は数字でどれですか。",
       "options": [
        "563",
        "463",
        "564",
        "536"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「830,000」",
       "options": [
        "はちじゅうさんまん",
        "はっぴゃくさんじゅうまん",
        "はちじゅうろくまん",
        "はちじゅうさんまんにじゅう"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「いちまんはっせん」は数字でどれですか。",
       "options": [
        "180,000",
        "18,000",
        "28,000",
        "81,000"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「2,500,000」",
       "options": [
        "さんびゃくごじゅうまん",
        "にひゃくごじゅうまん",
        "にせんごひゃくまん",
        "にひゃくごまん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「ろくせんろく」は数字でどれですか。",
       "options": [
        "6,008",
        "9,006",
        "6,060",
        "6,006"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "次の数字の読み方はどれですか。「100,000」",
       "options": [
        "ひゃくまん",
        "じゅうまんきゅうひゃく",
        "じゅうまん",
        "じゅうまんじゅう"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "「せんはっぴゃくはちじゅう」は数字でどれですか。",
       "options": [
        "3,880",
        "1,880",
        "1,890",
        "1,870"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    }
   ]
  }
 ],
 "1": [
  {
   "id": "slot-co-b1-lo-trinh",
   "kind": "intro",
   "title": "🗓 Bài 1 theo slot của cô — lộ trình",
   "goal": "Biết mỗi slot trên lớp học gì và mục tiêu Can-do của Bài 1.",
   "minutes": 10,
   "blocks": [
    {
     "t": "table",
     "head": [
      "Slot",
      "Nội dung"
     ],
     "rows": [
      [
       "Slot 10",
       "Bài 1 · ST1: Tên, quốc tịch\nMục tiêu Bài 1, 話してみよう, 聞いてみよう · チャレンジ1–3: はじめまして, N1は N2です · ～人 (じん): người nước nào · お国は どちらですか"
      ],
      [
       "Slot 11",
       "Bài 1 · ST1: Nghề nghiệp, nơi học\nチャレンジ4–6: お仕事は？ · ～ですか / はい / いいえ、～じゃありません · N1の N2: sinh viên của trường nào · やってみよう ST1"
      ],
      [
       "Slot 12",
       "Bài 1 · ST2: Tuổi, ngày sinh\n～さいです; cách nói tuổi đặc biệt · Cách nói tháng: ～がつ · Cách nói ngày: ～にち và ngày đặc biệt · たんじょうびは いつですか"
      ],
      [
       "Slot 13",
       "Bài 1 · ST2: やってみよう, ôn chữ\nやってみよう ST2: phỏng vấn tuổi, ngày sinh · Ôn Hiragana, Katakana qua từ của các bài sau · Từ ngoại lai, kiểu ghép đặc biệt"
      ],
      [
       "Slot 14",
       "Bài 1 · ST3: Sở thích\nチャレンジ1: しゅみは なんですか · チャレンジ2: N1と N2 (và) · チャレンジ3: N3も N2です (cũng) · やってみよう ST3"
      ],
      [
       "Slot 15",
       "Bài 1 · Chữ Hán 1, tự giới thiệu\nTổng quan chữ Hán: tượng hình, quy tắc viết, âm On, âm Kun, âm Hán Việt · 9 chữ Hán Bài 1: 私 人 才 学 生 校 日 本 語 · 作文1: 簡単な自己紹介, chuẩn bị trình bày"
      ]
     ]
    },
    {
     "t": "note",
     "title": "Mục tiêu Can-do (tự đánh giá cuối mỗi chủ đề)",
     "items": [
      "ST1 私の名前・国・仕事 (Tên, đất nước, công việc của tôi): Nói được tên, đất nước, công việc của mình và hỏi được người khác.",
      "ST2 私の誕生日 (Sinh nhật của tôi): Nói được tuổi; nói và hỏi được ngày sinh.",
      "ST3 私の趣味 (Sở thích của tôi): Nói và hỏi được sở thích."
     ]
    }
   ]
  },
  {
   "id": "slot-co-u9",
   "kind": "review",
   "title": "🗓 Slot 10 của cô · Bài 1 · ST1: Tên, quốc tịch",
   "goal": "Học đủ nội dung Slot 10 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 10 học gì (theo trang của cô)",
     "items": [
      "Mục tiêu Bài 1, 話してみよう, 聞いてみよう",
      "チャレンジ1–3: はじめまして, N1は N2です",
      "～人 (じん): người nước nào",
      "お国は どちらですか"
     ]
    },
    {
     "t": "h",
     "text": "📘 Bài 1 · Mục tiêu và cách học"
    },
    {
     "t": "p",
     "text": "**簡単に自分のこと（名前・国・趣味など）を話したり相手のことを聞いたりすることができる。**"
    },
    {
     "t": "p",
     "text": "Nói đơn giản về bản thân (tên, đất nước, sở thích…) và hỏi được về người đối diện."
    },
    {
     "t": "h",
     "text": "Ba tiểu chủ đề (ST)"
    },
    {
     "t": "note",
     "title": "Mục tiêu Can-do",
     "items": [
      "ST1 · 私の名前・国・仕事 — Tên, đất nước, công việc của tôi — Có thể làm được: Nói được tên, đất nước, công việc của mình và hỏi được người khác. — Slot 10, Slot 11",
      "ST2 · 私の誕生日 — Sinh nhật của tôi — Có thể làm được: Nói được tuổi; nói và hỏi được ngày sinh. — Slot 12, Slot 13",
      "ST3 · 私の趣味 — Sở thích của tôi — Có thể làm được: Nói và hỏi được sở thích. — Slot 14"
     ]
    },
    {
     "t": "h",
     "text": "Mỗi ST học như thế nào"
    },
    {
     "t": "note",
     "title": "Các bước",
     "items": [
      "**Thử nói trước** (チャレンジ！): em nhìn tình huống và tự nghĩ cách nói bằng những gì đã biết, trước khi xem mẫu.",
      "**Luyện** (言ってみよう): luyện từ và mẫu câu với gợi ý theo bậc, gợi ý rút dần khi em làm được.",
      "**Làm cùng bạn** (やってみよう): phỏng vấn bạn cùng nhóm để dùng mẫu câu thật.",
      "**Tự đánh giá**: chấm Can-do của slot, so với kết quả luyện tập."
     ]
    },
    {
     "t": "note",
     "title": "話してみよう · Cùng nghĩ trước giờ học",
     "items": [
      "Khi gặp một người lần đầu, em muốn biết những gì về họ? Em đã nói được những gì bằng tiếng Nhật? Ghi ra 3 điều em muốn hỏi và mang đến lớp để thảo luận cùng nhóm."
     ]
    },
    {
     "t": "h",
     "text": "📘 Tên, quốc tịch"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "私",
       "pos": "",
       "ipa": "わたし",
       "vi": "Tôi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "名前",
       "pos": "",
       "ipa": "なまえ",
       "vi": "Tên (お名前: tên của bạn)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "国",
       "pos": "",
       "ipa": "くに",
       "vi": "Đất nước (お国: nước của bạn)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "日本",
       "pos": "",
       "ipa": "にほん",
       "vi": "Nhật Bản",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "韓国",
       "pos": "",
       "ipa": "かんこく",
       "vi": "Hàn Quốc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "中国",
       "pos": "",
       "ipa": "ちゅうごく",
       "vi": "Trung Quốc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "アメリカ",
       "pos": "",
       "ipa": "",
       "vi": "Mỹ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "イタリア",
       "pos": "",
       "ipa": "",
       "vi": "Ý",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "オーストラリア",
       "pos": "",
       "ipa": "",
       "vi": "Úc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "タイ",
       "pos": "",
       "ipa": "",
       "vi": "Thái Lan",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ロシア",
       "pos": "",
       "ipa": "",
       "vi": "Nga",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ベトナム",
       "pos": "",
       "ipa": "",
       "vi": "Việt Nam · từ thêm trong slide",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～さん",
       "pos": "",
       "ipa": "さん",
       "vi": "Anh, chị, ông, bà, bạn ～",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～人",
       "pos": "",
       "ipa": "じん",
       "vi": "Người (nước nào)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "どちら",
       "pos": "",
       "ipa": "",
       "vi": "Ở đâu, phía nào (lịch sự)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "はじめまして",
       "pos": "",
       "ipa": "",
       "vi": "Xin chào (lần đầu gặp mặt)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "よろしくお願いします",
       "pos": "",
       "ipa": "よろしくおねがいします",
       "vi": "Rất mong được giúp đỡ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "こちらこそ",
       "pos": "",
       "ipa": "",
       "vi": "Tôi cũng vậy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あのう",
       "pos": "",
       "ipa": "",
       "vi": "Anh, chị ơi… (mở lời)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "すみません",
       "pos": "",
       "ipa": "",
       "vi": "Xin lỗi, cho tôi hỏi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "そうですか",
       "pos": "",
       "ipa": "",
       "vi": "Thế à",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "はい",
       "pos": "",
       "ipa": "",
       "vi": "Dạ, vâng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いいえ",
       "pos": "",
       "ipa": "",
       "vi": "Không, không phải",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "N1 は N2 です",
     "items": [
      "**わたし は ワン です。**",
      "は đọc là “wa”, đánh dấu chủ đề; です kết câu một cách lịch sự. Khi nói tên mình không thêm さん; gọi người khác thì thêm さん: ワンさん."
     ]
    },
    {
     "t": "note",
     "title": "Tên nước + 人 (じん)",
     "items": [
      "**わたしは ベトナムじん です。**",
      "ベトナム → ベトナムじん (người Việt Nam); にほん → にほんじん; かんこく → かんこくじん."
     ]
    },
    {
     "t": "note",
     "title": "お国は どちらですか",
     "items": [
      "**A：おくには どちらですか。 B：タイです。**",
      "Hỏi đất nước một cách lịch sự. Trả lời bằng tên nước, không thêm 人."
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "はじめまして。わたしは ハーです。よろしく おねがいします。",
       "vi": "Rất vui được gặp. Tôi là Hà. Rất mong được giúp đỡ."
      },
      {
       "who": "B",
       "role": "b",
       "text": "はじめまして。たなかです。こちらこそ、よろしく おねがいします。",
       "vi": "Rất vui được gặp. Tôi là Tanaka. Tôi cũng vậy."
      },
      {
       "who": "B",
       "role": "b",
       "text": "ハーさん、おくには どちらですか。",
       "vi": "Chị Hà, nước chị là nước nào?"
      }
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u9-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Ngày đầu vào lớp tiếng Nhật, em gặp một bạn lần đầu. Hãy chào, nói tên mình và nhờ bạn giúp đỡ.",
     "goiY": [
      "Từ khóa: はじめまして",
      "よろしく おねがいします",
      "Khung câu: はじめまして。わたしは ＿＿です。よろしく おねがいします。"
     ],
     "mau": [
      {
       "en": "はじめまして。わたしは ハーです。よろしく おねがいします。",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u9-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Em muốn hỏi một bạn mới quen đến từ nước nào. Bạn ấy đến từ Thái Lan.",
     "goiY": [
      "Từ khóa: おくに",
      "どちら",
      "Khung câu: A：おくには ＿＿ですか。 B：＿＿です。"
     ],
     "mau": [
      {
       "en": "A：おくには どちらですか。 B：タイです。",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "h",
     "text": "📋 Bảng từ vựng của slot"
    },
    {
     "t": "table",
     "head": [
      "Từ",
      "Cách đọc",
      "Nghĩa"
     ],
     "rows": [
      [
       "私",
       "わたし",
       "Tôi"
      ],
      [
       "名前",
       "なまえ",
       "Tên (お名前: tên của bạn)"
      ],
      [
       "国",
       "くに",
       "Đất nước (お国: nước của bạn)"
      ],
      [
       "日本",
       "にほん",
       "Nhật Bản"
      ],
      [
       "韓国",
       "かんこく",
       "Hàn Quốc"
      ],
      [
       "中国",
       "ちゅうごく",
       "Trung Quốc"
      ],
      [
       "アメリカ",
       "アメリカ",
       "Mỹ"
      ],
      [
       "イタリア",
       "イタリア",
       "Ý"
      ],
      [
       "オーストラリア",
       "オーストラリア",
       "Úc"
      ],
      [
       "タイ",
       "タイ",
       "Thái Lan"
      ],
      [
       "ロシア",
       "ロシア",
       "Nga"
      ],
      [
       "ベトナム",
       "ベトナム",
       "Việt Nam"
      ],
      [
       "～さん",
       "さん",
       "Anh, chị, ông, bà, bạn ～"
      ],
      [
       "～人",
       "じん",
       "Người (nước nào)"
      ],
      [
       "どちら",
       "どちら",
       "Ở đâu, phía nào (lịch sự)"
      ],
      [
       "はじめまして",
       "はじめまして",
       "Xin chào (lần đầu gặp mặt)"
      ],
      [
       "よろしくお願いします",
       "よろしくおねがいします",
       "Rất mong được giúp đỡ"
      ],
      [
       "こちらこそ",
       "こちらこそ",
       "Tôi cũng vậy"
      ],
      [
       "あのう",
       "あのう",
       "Anh, chị ơi… (mở lời)"
      ],
      [
       "すみません",
       "すみません",
       "Xin lỗi, cho tôi hỏi"
      ],
      [
       "そうですか",
       "そうですか",
       "Thế à"
      ],
      [
       "はい",
       "はい",
       "Dạ, vâng"
      ],
      [
       "いいえ",
       "いいえ",
       "Không, không phải"
      ]
     ]
    }
   ]
  },
  {
   "id": "slot-co-u10",
   "kind": "review",
   "title": "🗓 Slot 11 của cô · Bài 1 · ST1: Nghề nghiệp, nơi học",
   "goal": "Học đủ nội dung Slot 11 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 11 học gì (theo trang của cô)",
     "items": [
      "チャレンジ4–6: お仕事は？",
      "～ですか / はい / いいえ、～じゃありません",
      "N1の N2: sinh viên của trường nào",
      "やってみよう ST1"
     ]
    },
    {
     "t": "h",
     "text": "📘 Nghề nghiệp, nơi học"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "仕事",
       "pos": "",
       "ipa": "しごと",
       "vi": "Công việc (お仕事: công việc của bạn)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "学生",
       "pos": "",
       "ipa": "がくせい",
       "vi": "Học sinh, sinh viên",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "先生",
       "pos": "",
       "ipa": "せんせい",
       "vi": "Thầy, cô giáo (gọi người khác)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "教師",
       "pos": "",
       "ipa": "きょうし",
       "vi": "Giáo viên (nói về nghề của mình)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "会社員",
       "pos": "",
       "ipa": "かいしゃいん",
       "vi": "Nhân viên công ty",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "社員",
       "pos": "",
       "ipa": "しゃいん",
       "vi": "Nhân viên (của công ty nào đó)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "高校",
       "pos": "",
       "ipa": "こうこう",
       "vi": "Trường THPT (cấp 3)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "大学",
       "pos": "",
       "ipa": "だいがく",
       "vi": "Trường đại học",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "日本語学校",
       "pos": "",
       "ipa": "にほんごがっこう",
       "vi": "Trường tiếng Nhật",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "銀行員",
       "pos": "",
       "ipa": "ぎんこういん",
       "vi": "Nhân viên ngân hàng · từ thêm trong slide",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "医者",
       "pos": "",
       "ipa": "いしゃ",
       "vi": "Bác sĩ · từ thêm trong slide",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "お仕事は？",
     "items": [
      "**A：あのう、パクさん、おしごとは？ B：がくせいです。**",
      "Hỏi nghề nghiệp. あのう dùng để mở lời nhẹ nhàng."
     ]
    },
    {
     "t": "note",
     "title": "N1 は N2 ですか / はい・いいえ",
     "items": [
      "**A：かいしゃいんですか。B：はい、かいしゃいんです。 / いいえ、かいしゃいんじゃ ありません。**",
      "Thêm か cuối câu để hỏi. Phủ định: N じゃ ありません."
     ]
    },
    {
     "t": "note",
     "title": "N1 の N2",
     "items": [
      "**わたしは FPTだいがくの がくせいです。**",
      "の nối hai danh từ: N1 làm rõ cho N2 (sinh viên của trường nào, nhân viên của công ty nào)."
     ]
    },
    {
     "t": "note",
     "title": "Chú ý cách dùng từ",
     "items": [
      "**しゃいん / かいしゃいん:** FPTの しゃいん (nhân viên của FPT); nói nghề chung thì かいしゃいん.**きょうし / せんせい:** nói nghề của mình dùng きょうし; gọi hoặc nói về giáo viên khác dùng せんせい."
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "ベトナムです。たなかさん、おしごとは？",
       "vi": "Việt Nam. Anh Tanaka làm nghề gì?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "かいしゃいんです。ハーさんは がくせいですか。",
       "vi": "Tôi là nhân viên công ty. Chị Hà là sinh viên à?"
      },
      {
       "who": "A",
       "role": "a",
       "text": "はい、FPTだいがくの がくせいです。",
       "vi": "Vâng, tôi là sinh viên Đại học FPT."
      }
     ]
    },
    {
     "t": "h",
     "text": "やってみよう ST1"
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u10-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Ở buổi giao lưu, em hỏi nghề của anh Tanaka. Anh ấy là nhân viên công ty.",
     "goiY": [
      "Từ khóa: あのう",
      "おしごと",
      "Khung câu: A：あのう、＿＿さん、おしごとは？ B：＿＿です。"
     ],
     "mau": [
      {
       "en": "A：あのう、たなかさん、おしごとは？ B：かいしゃいんです。",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u10-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Bạn hỏi em có phải nhân viên công ty không. Em trả lời không phải, em là sinh viên Đại học FPT.",
     "goiY": [
      "Từ khóa: いいえ",
      "じゃありません",
      "の",
      "Khung câu: いいえ、＿＿じゃありません。＿＿の がくせいです。"
     ],
     "mau": [
      {
       "en": "いいえ、かいしゃいんじゃありません。FPTだいがくの がくせいです。",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "h",
     "text": "📋 Bảng từ vựng của slot"
    },
    {
     "t": "table",
     "head": [
      "Từ",
      "Cách đọc",
      "Nghĩa"
     ],
     "rows": [
      [
       "仕事",
       "しごと",
       "Công việc (お仕事: công việc của bạn)"
      ],
      [
       "学生",
       "がくせい",
       "Học sinh, sinh viên"
      ],
      [
       "先生",
       "せんせい",
       "Thầy, cô giáo (gọi người khác)"
      ],
      [
       "教師",
       "きょうし",
       "Giáo viên (nói về nghề của mình)"
      ],
      [
       "会社員",
       "かいしゃいん",
       "Nhân viên công ty"
      ],
      [
       "社員",
       "しゃいん",
       "Nhân viên (của công ty nào đó)"
      ],
      [
       "高校",
       "こうこう",
       "Trường THPT (cấp 3)"
      ],
      [
       "大学",
       "だいがく",
       "Trường đại học"
      ],
      [
       "日本語学校",
       "にほんごがっこう",
       "Trường tiếng Nhật"
      ],
      [
       "銀行員",
       "ぎんこういん",
       "Nhân viên ngân hàng"
      ],
      [
       "医者",
       "いしゃ",
       "Bác sĩ"
      ]
     ]
    }
   ]
  },
  {
   "id": "slot-co-u11",
   "kind": "review",
   "title": "🗓 Slot 12 của cô · Bài 1 · ST2: Tuổi, ngày sinh",
   "goal": "Học đủ nội dung Slot 12 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 12 học gì (theo trang của cô)",
     "items": [
      "～さいです; cách nói tuổi đặc biệt",
      "Cách nói tháng: ～がつ",
      "Cách nói ngày: ～にち và ngày đặc biệt",
      "たんじょうびは いつですか"
     ]
    },
    {
     "t": "h",
     "text": "📘 Tuổi, ngày sinh"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "誕生日",
       "pos": "",
       "ipa": "たんじょうび",
       "vi": "Ngày sinh, sinh nhật",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ブラジル",
       "pos": "",
       "ipa": "",
       "vi": "Brazil",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～月",
       "pos": "",
       "ipa": "がつ",
       "vi": "Tháng ～",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～日",
       "pos": "",
       "ipa": "にち",
       "vi": "Ngày (mùng) ～",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～歳",
       "pos": "",
       "ipa": "さい",
       "vi": "～ tuổi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いつ",
       "pos": "",
       "ipa": "",
       "vi": "Khi nào",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "Tuổi: số + さい",
     "items": [
      "**Ghi nhớ:** 1 tuổi いっさい, 8 tuổi はっさい, 10 tuổi じゅっさい, 20 tuổi はたち; các số có đuôi 1, 8, 0 cũng biến âm như vậy (21 にじゅういっさい, 18 じゅうはっさい, 30 さんじゅっさい).",
      "いっさい — 1 tuổi · はっさい — 8 tuổi · じゅっさい — 10 tuổi · じゅうはっさい — 18 tuổi · はたち — 20 tuổi · にじゅういっさい — 21 tuổi · にじゅうはっさい — 28 tuổi · さんじゅっさい — 30 tuổi"
     ]
    },
    {
     "t": "note",
     "title": "Tháng: số + がつ",
     "items": [
      "Chú ý tháng 4, 7, 9.",
      "いちがつ — Tháng 1 · にがつ — Tháng 2 · さんがつ — Tháng 3 · しがつ — Tháng 4 · ごがつ — Tháng 5 · ろくがつ — Tháng 6 · しちがつ — Tháng 7 · はちがつ — Tháng 8 · くがつ — Tháng 9 · じゅうがつ — Tháng 10 · じゅういちがつ — Tháng 11 · じゅうにがつ — Tháng 12"
     ]
    },
    {
     "t": "note",
     "title": "Ngày: số + にち",
     "items": [
      "Ngày 1–10, 14, 20, 24 có cách đọc riêng.",
      "ついたち — Ngày 1 · ふつか — Ngày 2 · みっか — Ngày 3 · よっか — Ngày 4 · いつか — Ngày 5 · むいか — Ngày 6 · なのか — Ngày 7 · ようか — Ngày 8 · ここのか — Ngày 9 · とおか — Ngày 10 · じゅうよっか — Ngày 14 · はつか — Ngày 20 · にじゅうよっか — Ngày 24 · じゅういちにち — Ngày 11 · じゅうしちにち — Ngày 17 · じゅうくにち — Ngày 19"
     ]
    },
    {
     "t": "note",
     "title": "たんじょうびは いつですか",
     "items": [
      "**A：たんじょうびは いつですか。 B：じゅうがつ はつかです。**",
      "いつ hỏi “khi nào”. Trả lời: ～がつ ～にち です."
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "ハーさん、なんさいですか。",
       "vi": "Hà bao nhiêu tuổi?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "じゅうはっさいです。",
       "vi": "18 tuổi."
      },
      {
       "who": "A",
       "role": "a",
       "text": "たんじょうびは いつですか。",
       "vi": "Sinh nhật bạn là khi nào?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "じゅうがつ はつかです。",
       "vi": "Ngày 20 tháng 10."
      },
      {
       "who": "A",
       "role": "a",
       "text": "そうですか。",
       "vi": "Thế à."
      }
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u11-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Hãy nói tuổi của em.",
     "goiY": [
      "Từ khóa: ～さい (chú ý 1, 8, 10, 20 tuổi)",
      "Khung câu: わたしは ＿＿さいです。"
     ],
     "mau": [
      {
       "en": "わたしは じゅうはっさいです。（18 tuổi）",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u11-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Em hỏi ngày sinh của bạn. Bạn sinh ngày 20 tháng 10.",
     "goiY": [
      "Từ khóa: たんじょうび",
      "いつ",
      "ngày 20 đọc đặc biệt",
      "Khung câu: A：たんじょうびは ＿＿ですか。 B：＿＿がつ ＿＿です。"
     ],
     "mau": [
      {
       "en": "A：たんじょうびは いつですか。 B：じゅうがつ はつかです。",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "h",
     "text": "📋 Bảng từ vựng của slot"
    },
    {
     "t": "table",
     "head": [
      "Từ",
      "Cách đọc",
      "Nghĩa"
     ],
     "rows": [
      [
       "誕生日",
       "たんじょうび",
       "Ngày sinh, sinh nhật"
      ],
      [
       "ブラジル",
       "ブラジル",
       "Brazil"
      ],
      [
       "～月",
       "がつ",
       "Tháng ～"
      ],
      [
       "～日",
       "にち",
       "Ngày (mùng) ～"
      ],
      [
       "～歳",
       "さい",
       "～ tuổi"
      ],
      [
       "いつ",
       "いつ",
       "Khi nào"
      ]
     ]
    }
   ]
  },
  {
   "id": "slot-co-u12",
   "kind": "review",
   "title": "🗓 Slot 13 của cô · Bài 1 · ST2: やってみよう, ôn chữ",
   "goal": "Học đủ nội dung Slot 13 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 13 học gì (theo trang của cô)",
     "items": [
      "やってみよう ST2: phỏng vấn tuổi, ngày sinh",
      "Ôn Hiragana, Katakana qua từ của các bài sau",
      "Từ ngoại lai, kiểu ghép đặc biệt"
     ]
    },
    {
     "t": "h",
     "text": "📘 やってみよう · Ôn chữ"
    },
    {
     "t": "h",
     "text": "やってみよう ST2"
    },
    {
     "t": "h",
     "text": "Ôn chữ qua từ mới (theo slide Slot 13)"
    },
    {
     "t": "p",
     "text": "Các từ này sẽ xuất hiện ở Bài 2 và Bài 3. Đọc được là đủ, chưa cần nhớ nghĩa."
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "きっさてん",
       "pos": "",
       "ipa": "",
       "vi": "kissaten · quán giải khát",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きつえんじょ",
       "pos": "",
       "ipa": "",
       "vi": "kitsuenjo · nơi hút thuốc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "けいたいでんわ",
       "pos": "",
       "ipa": "",
       "vi": "keitaidenwa · điện thoại di động",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "でんしじしょ",
       "pos": "",
       "ipa": "",
       "vi": "denshijisho · từ điển điện tử",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "けしゴム",
       "pos": "",
       "ipa": "",
       "vi": "keshigomu · cục tẩy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ぎゅうにく",
       "pos": "",
       "ipa": "",
       "vi": "gyuuniku · thịt bò",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ぶたにく",
       "pos": "",
       "ipa": "",
       "vi": "butaniku · thịt lợn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "こうちゃ",
       "pos": "",
       "ipa": "",
       "vi": "koucha · trà đen",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ちゅうもん",
       "pos": "",
       "ipa": "",
       "vi": "chuumon · gọi món",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "としょかん",
       "pos": "",
       "ipa": "",
       "vi": "toshokan · thư viện",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ぎんこう",
       "pos": "",
       "ipa": "",
       "vi": "ginkou · ngân hàng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "じゅぎょう",
       "pos": "",
       "ipa": "",
       "vi": "jugyou · giờ học",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "べんとう",
       "pos": "",
       "ipa": "",
       "vi": "bentou · cơm hộp",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "トイレ",
       "pos": "",
       "ipa": "",
       "vi": "toire · nhà vệ sinh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "インフォメーション",
       "pos": "",
       "ipa": "",
       "vi": "infomeeshon · quầy thông tin",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "エスカレーター",
       "pos": "",
       "ipa": "",
       "vi": "esukareetaa · thang cuốn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "エレベーター",
       "pos": "",
       "ipa": "",
       "vi": "erebeetaa · thang máy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "レジ",
       "pos": "",
       "ipa": "",
       "vi": "reji · quầy thu ngân",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "スーパー",
       "pos": "",
       "ipa": "",
       "vi": "suupaa · siêu thị",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "レストラン",
       "pos": "",
       "ipa": "",
       "vi": "resutoran · nhà hàng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "カメラ",
       "pos": "",
       "ipa": "",
       "vi": "kamera · máy ảnh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "パソコン",
       "pos": "",
       "ipa": "",
       "vi": "pasokon · máy tính cá nhân",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "トイレットペーパー",
       "pos": "",
       "ipa": "",
       "vi": "toirettopeepaa · giấy vệ sinh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ケーキ",
       "pos": "",
       "ipa": "",
       "vi": "keeki · bánh ngọt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ズボン",
       "pos": "",
       "ipa": "",
       "vi": "zubon · quần dài",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "シャツ",
       "pos": "",
       "ipa": "",
       "vi": "shatsu · áo sơ mi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "カレー",
       "pos": "",
       "ipa": "",
       "vi": "karee · cà ri",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "スープ",
       "pos": "",
       "ipa": "",
       "vi": "suupu · súp",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ハンバーグ",
       "pos": "",
       "ipa": "",
       "vi": "hanbaagu · thịt băm viên",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ジュース",
       "pos": "",
       "ipa": "",
       "vi": "juusu · nước ép",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "コーヒー",
       "pos": "",
       "ipa": "",
       "vi": "koohii · cà phê",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ビール",
       "pos": "",
       "ipa": "",
       "vi": "biiru · bia",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ワイン",
       "pos": "",
       "ipa": "",
       "vi": "wain · rượu vang",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "インド",
       "pos": "",
       "ipa": "",
       "vi": "indo · Ấn Độ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ドイツ",
       "pos": "",
       "ipa": "",
       "vi": "doitsu · Đức",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "フランス",
       "pos": "",
       "ipa": "",
       "vi": "furansu · Pháp",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ソフトウェア",
       "pos": "",
       "ipa": "",
       "vi": "sofutowea · phần mềm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ファッション",
       "pos": "",
       "ipa": "",
       "vi": "fasshon · thời trang",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "フィリピン",
       "pos": "",
       "ipa": "",
       "vi": "firipin · Philippines",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ニュース",
       "pos": "",
       "ipa": "",
       "vi": "nyuusu · tin tức",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "コンピューター",
       "pos": "",
       "ipa": "",
       "vi": "konpyuutaa · máy tính",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "パーティー",
       "pos": "",
       "ipa": "",
       "vi": "paatii · bữa tiệc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ファイル",
       "pos": "",
       "ipa": "",
       "vi": "fairu · tệp tin",
       "ex": "",
       "exVi": ""
      }
     ]
    }
   ]
  },
  {
   "id": "slot-co-u13",
   "kind": "review",
   "title": "🗓 Slot 14 của cô · Bài 1 · ST3: Sở thích",
   "goal": "Học đủ nội dung Slot 14 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 14 học gì (theo trang của cô)",
     "items": [
      "チャレンジ1: しゅみは なんですか",
      "チャレンジ2: N1と N2 (và)",
      "チャレンジ3: N3も N2です (cũng)",
      "やってみよう ST3"
     ]
    },
    {
     "t": "h",
     "text": "📘 Sở thích"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "趣味",
       "pos": "",
       "ipa": "しゅみ",
       "vi": "Sở thích",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "スポーツ",
       "pos": "",
       "ipa": "",
       "vi": "Thể thao",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "サッカー",
       "pos": "",
       "ipa": "",
       "vi": "Bóng đá",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "テニス",
       "pos": "",
       "ipa": "",
       "vi": "Quần vợt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "水泳",
       "pos": "",
       "ipa": "すいえい",
       "vi": "Bơi lội",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "映画",
       "pos": "",
       "ipa": "えいが",
       "vi": "Phim, điện ảnh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "音楽",
       "pos": "",
       "ipa": "おんがく",
       "vi": "Âm nhạc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "読書",
       "pos": "",
       "ipa": "どくしょ",
       "vi": "Đọc sách",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "旅行",
       "pos": "",
       "ipa": "りょこう",
       "vi": "Du lịch",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "料理",
       "pos": "",
       "ipa": "りょうり",
       "vi": "Nấu ăn, món ăn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "何",
       "pos": "",
       "ipa": "なん",
       "vi": "Cái gì",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あ（っ）",
       "pos": "",
       "ipa": "あ",
       "vi": "A! (khi chợt nhận ra)",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "しゅみは なんですか",
     "items": [
      "**A：しゅみは なんですか。 B：サッカーです。**",
      "なん (何): cái gì."
     ]
    },
    {
     "t": "note",
     "title": "N1 と N2 (và)",
     "items": [
      "**しゅみは りょこうと えいがです。**",
      "と nối hai danh từ."
     ]
    },
    {
     "t": "note",
     "title": "N3 も N2 です (cũng)",
     "items": [
      "**A：しゅみは どくしょです。 B：あ、わたしの しゅみも どくしょです。**",
      "も thay cho は khi điều mình nói giống với điều vừa được nói."
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "キムさん、しゅみは なんですか。",
       "vi": "Kim, sở thích của bạn là gì?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "りょこうと えいがです。ハーさんは？",
       "vi": "Du lịch và xem phim. Còn Hà?"
      },
      {
       "who": "A",
       "role": "a",
       "text": "あ、わたしの しゅみも えいがです。",
       "vi": "A, sở thích của mình cũng là xem phim."
      },
      {
       "who": "B",
       "role": "b",
       "text": "そうですか。",
       "vi": "Thế à."
      }
     ]
    },
    {
     "t": "h",
     "text": "やってみよう ST3"
    },
    {
     "t": "p",
     "text": "Tìm trong nhóm một bạn có cùng sở thích với em, rồi nói câu có も."
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u13-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Em hỏi sở thích của bạn. Bạn thích du lịch và xem phim.",
     "goiY": [
      "Từ khóa: しゅみ",
      "なん",
      "と",
      "Khung câu: A：しゅみは ＿＿ですか。 B：＿＿と ＿＿です。"
     ],
     "mau": [
      {
       "en": "A：しゅみは なんですか。 B：りょこうと えいがです。",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u13-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Bạn vừa nói sở thích của bạn là nấu ăn. Em cũng thích nấu ăn. Em nói gì?",
     "goiY": [
      "Từ khóa: あ",
      "も",
      "Khung câu: あ、わたしの しゅみ＿＿ ＿＿です。"
     ],
     "mau": [
      {
       "en": "あ、わたしの しゅみも りょうりです。",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "h",
     "text": "📋 Bảng từ vựng của slot"
    },
    {
     "t": "table",
     "head": [
      "Từ",
      "Cách đọc",
      "Nghĩa"
     ],
     "rows": [
      [
       "趣味",
       "しゅみ",
       "Sở thích"
      ],
      [
       "スポーツ",
       "スポーツ",
       "Thể thao"
      ],
      [
       "サッカー",
       "サッカー",
       "Bóng đá"
      ],
      [
       "テニス",
       "テニス",
       "Quần vợt"
      ],
      [
       "水泳",
       "すいえい",
       "Bơi lội"
      ],
      [
       "映画",
       "えいが",
       "Phim, điện ảnh"
      ],
      [
       "音楽",
       "おんがく",
       "Âm nhạc"
      ],
      [
       "読書",
       "どくしょ",
       "Đọc sách"
      ],
      [
       "旅行",
       "りょこう",
       "Du lịch"
      ],
      [
       "料理",
       "りょうり",
       "Nấu ăn, món ăn"
      ],
      [
       "何",
       "なん",
       "Cái gì"
      ],
      [
       "あ（っ）",
       "あ",
       "A! (khi chợt nhận ra)"
      ]
     ]
    }
   ]
  },
  {
   "id": "slot-co-u14",
   "kind": "review",
   "title": "🗓 Slot 15 của cô · Bài 1 · Chữ Hán 1, tự giới thiệu",
   "goal": "Học đủ nội dung Slot 15 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 15 học gì (theo trang của cô)",
     "items": [
      "Tổng quan chữ Hán: tượng hình, quy tắc viết, âm On, âm Kun, âm Hán Việt",
      "9 chữ Hán Bài 1: 私 人 才 学 生 校 日 本 語",
      "作文1: 簡単な自己紹介, chuẩn bị trình bày"
     ]
    },
    {
     "t": "h",
     "text": "📘 Chữ Hán Bài 1"
    },
    {
     "t": "p",
     "text": "Chữ Hán gốc là chữ tượng hình. Viết theo quy tắc: trên trước dưới sau, trái trước phải sau. Mỗi chữ có **âm On** (âm đọc gốc Hán, thường dùng khi ghép với chữ khác), **âm Kun** (âm Nhật, thường dùng khi đứng một mình), và **âm Hán Việt** giúp người Việt nhớ nghĩa."
    },
    {
     "t": "table",
     "head": [
      "Chữ",
      "Hán Việt",
      "Nghĩa",
      "Âm On · Kun",
      "Từ ví dụ"
     ],
     "rows": [
      [
       "私",
       "TƯ",
       "tôi",
       "On: し · Kun: わたし",
       "私 (わたし) tôi"
      ],
      [
       "人",
       "NHÂN",
       "người",
       "On: じん, にん · Kun: ひと",
       "日本人 (にほんじん) người Nhật · ベトナム人 (ベトナムじん) người Việt Nam · あの人 (あのひと) người kia · ３人 (さんにん) ba người"
      ],
      [
       "才",
       "TÀI",
       "tuổi (viết thay cho 歳)",
       "On: さい · Kun: –",
       "２才 (にさい) 2 tuổi · ８才 (はっさい) 8 tuổi · 何才 (なんさい) mấy tuổi"
      ],
      [
       "学",
       "HỌC",
       "học",
       "On: がく · Kun: –",
       "大学 (だいがく) đại học · 学生 (がくせい) sinh viên · 学校 (がっこう) trường học · 日本語学校 (にほんごがっこう) trường tiếng Nhật"
      ],
      [
       "生",
       "SINH",
       "sinh, sống",
       "On: せい · Kun: –",
       "学生 (がくせい) sinh viên · 先生 (せんせい) giáo viên"
      ],
      [
       "校",
       "HIỆU",
       "trường",
       "On: こう · Kun: –",
       "学校 (がっこう) trường học · 日本語学校 (にほんごがっこう) trường tiếng Nhật"
      ],
      [
       "日",
       "NHẬT",
       "ngày, mặt trời",
       "On: にち, じつ · Kun: ひ, び, か",
       "日本人 (にほんじん) người Nhật · 日本 (にほん) Nhật Bản · 日本語 (にほんご) tiếng Nhật · １０日 (とおか) mùng 10"
      ],
      [
       "本",
       "BẢN",
       "gốc; sách",
       "On: ほん · Kun: –",
       "日本人 (にほんじん) người Nhật · 日本 (にほん) Nhật Bản · 本 (ほん) sách · 日本語 (にほんご) tiếng Nhật"
      ],
      [
       "語",
       "NGỮ",
       "ngôn ngữ",
       "On: ご · Kun: –",
       "日本語 (にほんご) tiếng Nhật · ベトナム語 (ベトナムご) tiếng Việt · 日本語学校 (にほんごがっこう) trường tiếng Nhật"
      ]
     ]
    },
    {
     "t": "h",
     "text": "📘 Tự giới thiệu (作文1)"
    },
    {
     "t": "p",
     "text": "作文1 là bài tự giới thiệu đơn giản, dùng các mẫu câu của Bài 1. Theo đề cương, em chuẩn bị bài viết ở nhà (có thể dùng AI để kiểm tra), rồi trình bày trước lớp và trả lời 3 câu hỏi của giảng viên. Thang điểm: trình bày 40 điểm, mỗi câu trả lời 20 điểm."
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u14-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Hãy tự giới thiệu trong 5–7 câu: chào, tên, nước, trường hoặc nghề, tuổi, sinh nhật, sở thích, lời chào cuối.",
     "goiY": [
      "Ý cần có: はじめまして → tên → người nước nào → trường/nghề → tuổi → sinh nhật → sở thích → よろしく",
      "Khung: はじめまして。わたしは ＿です。＿じんです。＿の がくせいです。＿さいです。たんじょうびは ＿です。しゅみは ＿です。よろしく おねがいします。"
     ],
     "mau": [
      {
       "en": "はじめまして。わたしは ハーです。ベトナムじんです。FPTだいがくの がくせいです。じゅうはっさいです。たんじょうびは さんがつ にじゅういちにちです。しゅみは りょこうと えいがです。よろしく おねがいします。",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "write",
     "id": "slotco-viet-b1",
     "title": "✍️ Tập viết chữ Hán Bài 1",
     "chars": [
      "私",
      "人",
      "才",
      "学",
      "生",
      "校",
      "日",
      "本",
      "語"
     ]
    }
   ]
  },
  {
   "id": "slot-co-b1-de-bo-mon",
   "kind": "review",
   "title": "📝 Đề ôn tập bộ môn · Bài 1",
   "goal": "Làm đúng ≥85% đề ôn tập bộ môn trước khi làm bài kiểm tra chính thức.",
   "minutes": 45,
   "blocks": [
    {
     "t": "note",
     "title": "Cách dùng",
     "items": [
      "Kho câu ôn tập (không tính điểm) trên trang của cô, đáp án theo bộ môn.",
      "Đạt ≥85% rồi mới làm bài Kiểm tra chính thức trên trang cô — lần làm đầu là điểm chính thức."
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b1-1",
     "title": "Đề ôn tập Bài 1 · phần 1/2",
     "items": [
      {
       "q": "Câu Chào buổi sáng trong tiếng Nhật là gì?",
       "options": [
        "おはようございます",
        "こんにちは",
        "こんばんは",
        "さようなら"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Chào buổi tối trong tiếng Nhật là gì?",
       "options": [
        "おはようございます",
        "こんばんは",
        "さようなら",
        "こんにちは"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Tôi đi đây trong tiếng Nhật là gì?",
       "options": [
        "いってきます",
        "おかえりなさい",
        "いっていらっしゃい",
        "ただいま"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Hẹn gặp lại ngày mai trong tiếng Nhật là gì?",
       "options": [
        "またあした",
        "またね",
        "さようなら"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Anh đã về đấy à trong tiếng Nhật là gì?",
       "options": [
        "おかえりなさい",
        "ただいま",
        "いってきます",
        "いっていらっしゃい"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Anh đi nhé (người ở nhà nói) trong tiếng Nhật là gì?",
       "options": [
        "いっていらっしゃい",
        "ただいま",
        "おかえりなさい",
        "いってきます"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Tôi đã về đây trong tiếng Nhật là gì?",
       "options": [
        "ただいま",
        "おかえりなさい",
        "いってきます",
        "いっていらっしゃい"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Các em hãy đọc trong tiếng Nhật là gì?",
       "options": [
        "よんでください",
        "きいてください",
        "みてください",
        "くりかえしてください"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Hãy nhắc lại trong tiếng Nhật là gì?",
       "options": [
        "もういちどいってください",
        "きいてください",
        "みてください",
        "よんでください"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Em không hiểu trong tiếng Nhật là gì?",
       "options": [
        "わかりました",
        "わかりません"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Lần đầu tiên gặp mặt trong tiếng Nhật là gì?",
       "options": [
        "はじめまして",
        "よろしくおねがいします",
        "こちらこそ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Rất mong sự giúp đỡ trong tiếng Nhật là gì?",
       "options": [
        "はじめまして",
        "よろしくおねがいします",
        "こちらこそ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Hãy trật tự trong tiếng Nhật là gì?",
       "options": [
        "しずかにしてください",
        "おおきいこえで",
        "わかりました",
        "くりかえしてください"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu Hãy nói to lên trong tiếng Nhật là gì?",
       "options": [
        "しずかにしてください",
        "おおきいこえで",
        "わかりました",
        "くりかえしてください"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: 私（ ）やまだです。",
       "options": [
        "は",
        "の",
        "(không điền)"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: 私（ ）FPT（ ）しゃいんです。",
       "options": [
        "は／の",
        "の／は"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: さとうさん（ ）たんじょうび（ ）いつですか。",
       "options": [
        "は／の",
        "の／は",
        "の／も",
        "の／の"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: A：私のしゅみはおんがく（ ）りょこうです。B：私のしゅみ（ ）りょこうです。",
       "options": [
        "と／は",
        "と／も",
        "の／も",
        "の／は"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: A：おしごとは？ B：（ ）です。",
       "options": [
        "しゃいん",
        "かいしゃいん",
        "がっこう",
        "だいがく"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: A：おしごとは？ B：FPTの（ ）です。",
       "options": [
        "しゃいん",
        "かいしゃいん",
        "がっこう",
        "だいがく"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: A：さとうさんはきょうしですか。B：いいえ、（ ）。",
       "options": [
        "かいしゃいんです",
        "きょうしです",
        "かいしゃいんじゃありません"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: A：（ ）。B：いいえ、かいしゃいんじゃありません。",
       "options": [
        "おしごとは？",
        "かいしゃいんですか。",
        "おなまえは？",
        "おくにはどちらですか。"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: A：おくにはどちらですか。B：（ ）です。",
       "options": [
        "やまだ",
        "日本",
        "日本人",
        "せんせい"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: A：しゅみは（ ）ですか。B：りょうりです。",
       "options": [
        "なん",
        "なん才",
        "どちら"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: 私（ ）しゅみはすいえいです。",
       "options": [
        "の",
        "は",
        "と",
        "も"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b1-2",
     "title": "Đề ôn tập Bài 1 · phần 2/2",
     "items": [
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: A：（ ）。おなまえは？ B：パクです。",
       "options": [
        "あのう、すみません",
        "そうですか",
        "よろしくおねがいします",
        "こちらこそ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: A：（ ）。私はメアリーです。",
       "options": [
        "あのう、すみません",
        "そうですか。",
        "はじめまして"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án phù hợp điền vào chỗ trống: はじめまして。ワンです。（ ）。",
       "options": [
        "こちらこそ",
        "よろしくおねがいします",
        "あのう"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chữ Hán gạch chân trong câu sau có cách đọc như thế nào: 私はベトナム人です。",
       "options": [
        "ひと",
        "にん",
        "じん",
        "びと"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chữ Hán gạch chân trong câu sau có cách đọc như thế nào: 私は２０才です。",
       "options": [
        "にじゅうさい",
        "はたち",
        "はたちさい"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chữ Hán gạch chân trong câu sau có cách đọc như thế nào: 私は日本語学校の学生です。",
       "options": [
        "にほんご",
        "にほんじん",
        "にほんこ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chữ Hán gạch chân trong câu sau có cách đọc như thế nào: 私は日本語学校の学生です。",
       "options": [
        "がくこう",
        "がつこう",
        "がっこう",
        "がくこ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chữ Hán gạch chân trong câu sau có cách đọc như thế nào: 私は日本語学校の学生です。",
       "options": [
        "がくせい",
        "がっせい",
        "がせい",
        "がくせ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm chữ Hán đúng với chữ Hiragana được gạch chân trong câu sau: 私はアメリカじんです。",
       "options": [
        "人",
        "入",
        "大"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm chữ Hán đúng với chữ Hiragana được gạch chân trong câu sau: 私のせんもんは にほんごです。",
       "options": [
        "日本語",
        "日本言",
        "本日語",
        "本日言"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm chữ Hán đúng với chữ Hiragana được gạch chân trong câu sau: 私はFPT大学のがくせいです。",
       "options": [
        "学生",
        "字性",
        "字生",
        "学性"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm chữ Hán đúng với chữ Hiragana được gạch chân trong câu sau: 日本語がっこうのがくせいです。",
       "options": [
        "学校",
        "字校",
        "学交",
        "字交"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chữ số sau đây có cách viết trong tiếng Nhật như thế nào: 3800.",
       "options": [
        "さんぜんはっぴゃく",
        "さんせんはっぴゃく",
        "さんぜんはっびゃく",
        "さんせんはっびゃく"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chữ số sau đây có cách viết trong tiếng Nhật như thế nào: 85000",
       "options": [
        "はちじゅうせん",
        "はちまんごせん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chữ số sau đây có cách viết trong tiếng Nhật như thế nào: 670000",
       "options": [
        "ろっぴゃくななじゅうせん",
        "ろくじゅうななまん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chữ số sau đây có cách viết trong tiếng Nhật như thế nào: 185",
       "options": [
        "いちひゃくはちじゅうご",
        "ひゃくはちじゅうご"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu tiếng Việt sau đây tương ứng với câu tiếng Nhật nào: Tôi không phải là nhân viên công ty FPT.",
       "options": [
        "私はFPTしゃいんじゃありません。",
        "私はFPTのしゃいんじゃありません。",
        "私はFPTのかいしゃいんじゃありません。",
        "私はFPTのしゃいんです。"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu tiếng Việt sau đây tương ứng với câu tiếng Nhật nào: Tôi là giáo viên trường THPT Sakura.",
       "options": [
        "私はさくらがっこうのきょうしです。",
        "私はさくらこうこうのきょうしです。",
        "私はさくらがっこうのがくせいです。",
        "私はさくらこうこうのしゃいんです。"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu tiếng Việt sau đây tương ứng với câu tiếng Nhật nào: Tôi là Thu người Việt Nam.",
       "options": [
        "私はベトナム人のThuです。",
        "私はベトナム語のThuです。",
        "私はベトナムのThuです。"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu tiếng Việt sau đây tương ứng với câu tiếng Nhật nào: Sinh nhật của tôi là mùng 8 tháng 4",
       "options": [
        "私のたんじょうびはしがつよっかです。",
        "私のたんじょうびはよんがつようかです。",
        "私のたんじょうびはしがつようかです。",
        "私のたんじょうびはよんがつよっかです。"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu tiếng Việt sau đây tương ứng với câu tiếng Nhật nào: Sở thích của bạn cũng là đọc sách à.",
       "options": [
        "しゅみはどくしょですか。",
        "しゅみもどくしょですか。",
        "しゅみはおんがくですか。",
        "しゅみもおんがくですか。"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu tiếng Nhật sau đây tương ứng với câu tiếng Việt nào: 私のたんじょうびはしちがつとおかです。",
       "options": [
        "Sinh nhật của tôi là mùng 10 tháng 4",
        "Sinh nhật của tôi là mùng 10 tháng 7",
        "Sinh nhật của tôi là mùng 10 tháng 4 phải không?",
        "Sinh nhật của tôi là mùng 10 tháng 7 phải không?"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu tiếng Nhật sau đây tương ứng với câu tiếng Việt nào: 私のしゅみはりょこうとすいえいです。",
       "options": [
        "Sở thích của tôi là du lịch và đọc sách.",
        "Sở thích của tôi là du lịch và bơi lội.",
        "Sở thích của tôi là nấu ăn và đọc sách.",
        "Sở thích của tôi là nấu ăn và bơi lội."
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu tiếng Nhật sau đây tương ứng với câu tiếng Việt nào: こちらこそ。よろしくおねがいします。",
       "options": [
        "Lần đầu gặp mặt, mong anh giúp đỡ.",
        "Tôi cũng vậy, mong anh giúp đỡ."
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Câu tiếng Nhật sau đây tương ứng với câu tiếng Việt nào: あのう、すみません。おしごとはかいしゃいんですか。",
       "options": [
        "Xin lỗi cho tôi hỏi. Công việc của bạn là gì?",
        "Xin lỗi cho tôi hỏi. Công việc của bạn là nhân viên công ty à?",
        "Xin lỗi cho tôi hỏi. Công việc của bạn là giáo viên à?",
        "Xin lỗi cho tôi hỏi. Tên bạn là gì?"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    }
   ]
  }
 ],
 "2": [
  {
   "id": "slot-co-b2-lo-trinh",
   "kind": "intro",
   "title": "🗓 Bài 2 theo slot của cô — lộ trình",
   "goal": "Biết mỗi slot trên lớp học gì và mục tiêu Can-do của Bài 2.",
   "minutes": 10,
   "blocks": [
    {
     "t": "table",
     "head": [
      "Slot",
      "Nội dung"
     ],
     "rows": [
      [
       "Slot 16",
       "Bài 2 · ST1: Ở đâu? Tầng mấy?\nMục tiêu Bài 2 · チャレンジ1: ～は なんかいですか (tầng mấy) · チャレンジ2: ～は どこですか; ここ, そこ, あそこ · こちら, そちら, あちら: cách nói lịch sự"
      ],
      [
       "Slot 17",
       "Bài 2 · ST2: Bao nhiêu tiền?\nチャレンジ1: これは いくらですか; ～えん · これ, それ, あれ; これは なんですか · チャレンジ2: この, その, あの + N · Hội thoại mua hàng: いらっしゃいませ"
      ],
      [
       "Slot 18",
       "Bài 2 · ST2–3: Mua hàng, món ăn\nチャレンジ3: じゃ、～を ください · やってみよう ST2: đóng vai mua hàng · ST3 レストラン: từ vựng món ăn · なんの りょうり (N1の N2: làm từ) · ～は ～ごで なんですか"
      ],
      [
       "Slot 19",
       "Bài 2 · ST3: Gọi món, đồ của ai\nチャレンジ3: どこの N (xuất xứ) · チャレンジ4: ～つ; N を ～つ ください · ちゅうもんを おねがいします · チャレンジ5: だれの N · やってみよう ST3: đóng vai gọi món"
      ],
      [
       "Slot 20",
       "Bài 2 · Chữ Hán 2, ôn tập\n14 chữ Hán: 一 二 三 四 五 六 七 八 九 十 百 千 万 円 · 聞いてみよう, ôn tập Bài 2"
      ]
     ]
    },
    {
     "t": "note",
     "title": "Mục tiêu Can-do (tự đánh giá cuối mỗi chủ đề)",
     "items": [
      "ST1 どこですか (Ở đâu?): Hỏi được món đồ mình muốn mua ở đâu.",
      "ST2 いくらですか (Bao nhiêu tiền?): Hỏi được giá món đồ mình muốn mua.",
      "ST3 レストラン (Nhà hàng): Gọi được món ở nhà hàng; hỏi được đồ bỏ quên là của ai."
     ]
    }
   ]
  },
  {
   "id": "slot-co-u15",
   "kind": "review",
   "title": "🗓 Slot 16 của cô · Bài 2 · ST1: Ở đâu? Tầng mấy?",
   "goal": "Học đủ nội dung Slot 16 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 16 học gì (theo trang của cô)",
     "items": [
      "Mục tiêu Bài 2",
      "チャレンジ1: ～は なんかいですか (tầng mấy)",
      "チャレンジ2: ～は どこですか; ここ, そこ, あそこ",
      "こちら, そちら, あちら: cách nói lịch sự"
     ]
    },
    {
     "t": "h",
     "text": "📘 Bài 2 · Mục tiêu"
    },
    {
     "t": "p",
     "text": "**お店の人や友達と簡単なやりとりをして、買い物をしたり料理の注文をしたりすることができる。**"
    },
    {
     "t": "p",
     "text": "Trao đổi đơn giản với nhân viên cửa hàng hoặc bạn bè để mua đồ và gọi món."
    },
    {
     "t": "h",
     "text": "Ba tiểu chủ đề (ST)"
    },
    {
     "t": "note",
     "title": "Mục tiêu Can-do",
     "items": [
      "ST1 · どこですか — Ở đâu? — Có thể làm được: Hỏi được món đồ mình muốn mua ở đâu. — Slot 16",
      "ST2 · いくらですか — Bao nhiêu tiền? — Có thể làm được: Hỏi được giá món đồ mình muốn mua. — Slot 17, Slot 18",
      "ST3 · レストラン — Nhà hàng — Có thể làm được: Gọi được món ở nhà hàng; hỏi được đồ bỏ quên là của ai. — Slot 18, Slot 19"
     ]
    },
    {
     "t": "note",
     "title": "話してみよう · Cùng nghĩ trước giờ học",
     "items": [
      "Ở Nhật, khi vào một trung tâm thương mại hay nhà hàng lần đầu, em cần hỏi những gì? Ghi ra 3 câu em muốn nói được sau Bài 2."
     ]
    },
    {
     "t": "h",
     "text": "📘 Tầng mấy? Ở đâu?"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "ここ",
       "pos": "",
       "ipa": "",
       "vi": "Chỗ này, ở đây",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "そこ",
       "pos": "",
       "ipa": "",
       "vi": "Chỗ đó",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あそこ",
       "pos": "",
       "ipa": "",
       "vi": "Chỗ kia, đằng kia",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "こちら",
       "pos": "",
       "ipa": "",
       "vi": "Phía này (lịch sự)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "そちら",
       "pos": "",
       "ipa": "",
       "vi": "Phía đó (lịch sự)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あちら",
       "pos": "",
       "ipa": "",
       "vi": "Phía kia (lịch sự)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "どこ",
       "pos": "",
       "ipa": "",
       "vi": "Ở đâu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "インフォメーション",
       "pos": "",
       "ipa": "",
       "vi": "Quầy thông tin",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "エスカレーター",
       "pos": "",
       "ipa": "",
       "vi": "Thang cuốn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "エレベーター",
       "pos": "",
       "ipa": "",
       "vi": "Thang máy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きつえんじょ",
       "pos": "",
       "ipa": "",
       "vi": "Nơi hút thuốc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "トイレ",
       "pos": "",
       "ipa": "",
       "vi": "Nhà vệ sinh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "レジ",
       "pos": "",
       "ipa": "",
       "vi": "Quầy thu ngân",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "きっさてん",
       "pos": "",
       "ipa": "",
       "vi": "Quán giải khát",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "１００円ショップ",
       "pos": "",
       "ipa": "ひゃくえんショップ",
       "vi": "Cửa hàng 100 Yên",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "レストラン",
       "pos": "",
       "ipa": "",
       "vi": "Nhà hàng, quán ăn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "地下",
       "pos": "",
       "ipa": "ちか",
       "vi": "Tầng hầm, dưới lòng đất",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～階",
       "pos": "",
       "ipa": "かい",
       "vi": "Tầng ～",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～屋",
       "pos": "",
       "ipa": "や",
       "vi": "Cửa hàng, hiệu ～ (本屋: hiệu sách)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "カメラ",
       "pos": "",
       "ipa": "",
       "vi": "Máy ảnh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "携帯電話",
       "pos": "",
       "ipa": "けいたいでんわ",
       "vi": "Điện thoại di động",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "電子辞書",
       "pos": "",
       "ipa": "でんしじしょ",
       "vi": "Kim từ điển",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "パソコン",
       "pos": "",
       "ipa": "",
       "vi": "Máy tính cá nhân",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "くつ",
       "pos": "",
       "ipa": "",
       "vi": "Giày",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "消しゴム",
       "pos": "",
       "ipa": "けしゴム",
       "vi": "Cục tẩy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ペン",
       "pos": "",
       "ipa": "",
       "vi": "Bút",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "トイレットペーパー",
       "pos": "",
       "ipa": "",
       "vi": "Giấy vệ sinh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "油",
       "pos": "",
       "ipa": "あぶら",
       "vi": "Dầu ăn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "米",
       "pos": "",
       "ipa": "こめ",
       "vi": "Gạo",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "卵",
       "pos": "",
       "ipa": "たまご",
       "vi": "Trứng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "パン",
       "pos": "",
       "ipa": "",
       "vi": "Bánh mì",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "水",
       "pos": "",
       "ipa": "みず",
       "vi": "Nước",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "～は なんかいですか",
     "items": [
      "**A：すみません、くつやは なんかいですか。 B：にかいです。**",
      "**Ghi nhớ:** tầng 1 いっかい, 3 さんがい (hoặc さんかい), 6 ろっかい, 8 はっかい, 10 じゅっかい; hỏi tầng: なんかい. Tầng hầm: ちか いっかい.",
      "いっかい — Tầng 1 · にかい — Tầng 2 · さんがい — Tầng 3 · よんかい — Tầng 4 · ごかい — Tầng 5 · ろっかい — Tầng 6 · ななかい — Tầng 7 · はっかい — Tầng 8 · きゅうかい — Tầng 9 · じゅっかい — Tầng 10"
     ]
    },
    {
     "t": "note",
     "title": "ここ · そこ · あそこ · どこ",
     "items": [
      "**A：すみません、エスカレーターは どこですか。 B：あそこです。**",
      "ここ: chỗ gần người nói; そこ: chỗ gần người nghe; あそこ: chỗ xa cả hai; どこ: hỏi ở đâu. Câu ここは トイレです nghĩa là “chỗ này là nhà vệ sinh”."
     ]
    },
    {
     "t": "note",
     "title": "こちら · そちら · あちら",
     "items": [
      "**A：カメラは どこですか。 B：カメラは あちらです。**",
      "Cách nói lịch sự (nhân viên hay dùng với khách), mang nghĩa phương hướng: phía này, phía đó, phía kia."
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "いらっしゃいませ。",
       "vi": "Kính chào quý khách."
      },
      {
       "who": "B",
       "role": "b",
       "text": "すみません、くつやは なんかいですか。",
       "vi": "Xin lỗi, hiệu giày ở tầng mấy?"
      },
      {
       "who": "A",
       "role": "a",
       "text": "さんがいです。エスカレーターは あちらです。",
       "vi": "Tầng 3 ạ. Thang cuốn ở phía kia."
      },
      {
       "who": "B",
       "role": "b",
       "text": "そうですか。ありがとうございます。",
       "vi": "Vậy à. Cảm ơn chị."
      }
     ]
    },
    {
     "t": "note",
     "title": "👥 やってみよう · Hỏi chỗ trong trung tâm thương mại",
     "items": [
      "**Vai A ·**Khách: hỏi 3 thứ em muốn mua ở tầng mấy, ở đâu.",
      "**Vai B ·**Nhân viên quầy thông tin: xem sơ đồ và trả lời, dùng こちら/あちら.",
      "Mẫu câu dùng: すみません、～は なんかいですか。 · ～かいです。 · ～は どこですか。 · あちらです。 · ありがとうございます。"
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u15-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Ở trung tâm thương mại, em muốn hỏi nhà hàng ở tầng mấy. Nhà hàng ở tầng 5.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u15-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Em hỏi nhân viên nhà vệ sinh ở đâu. Nhân viên chỉ về phía đằng kia.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    }
   ]
  },
  {
   "id": "slot-co-u16",
   "kind": "review",
   "title": "🗓 Slot 17 của cô · Bài 2 · ST2: Bao nhiêu tiền?",
   "goal": "Học đủ nội dung Slot 17 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 17 học gì (theo trang của cô)",
     "items": [
      "チャレンジ1: これは いくらですか; ～えん",
      "これ, それ, あれ; これは なんですか",
      "チャレンジ2: この, その, あの + N",
      "Hội thoại mua hàng: いらっしゃいませ"
     ]
    },
    {
     "t": "h",
     "text": "📘 Bao nhiêu tiền?"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "これ",
       "pos": "",
       "ipa": "",
       "vi": "Cái này",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "それ",
       "pos": "",
       "ipa": "",
       "vi": "Cái đó",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あれ",
       "pos": "",
       "ipa": "",
       "vi": "Cái kia",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "この～",
       "pos": "",
       "ipa": "この",
       "vi": "Cái ～ này",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "その～",
       "pos": "",
       "ipa": "その",
       "vi": "Cái ～ đó",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "あの～",
       "pos": "",
       "ipa": "あの",
       "vi": "Cái ～ kia",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "かばん",
       "pos": "",
       "ipa": "",
       "vi": "Cặp, túi xách",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ズボン",
       "pos": "",
       "ipa": "",
       "vi": "Quần dài",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "Tシャツ",
       "pos": "",
       "ipa": "ティーシャツ",
       "vi": "Áo phông",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "時計",
       "pos": "",
       "ipa": "とけい",
       "vi": "Đồng hồ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～円",
       "pos": "",
       "ipa": "えん",
       "vi": "～ Yên",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いくら",
       "pos": "",
       "ipa": "",
       "vi": "Bao nhiêu tiền",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "店員",
       "pos": "",
       "ipa": "てんいん",
       "vi": "Nhân viên bán hàng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いらっしゃいませ",
       "pos": "",
       "ipa": "",
       "vi": "Kính chào quý khách",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ありがとうございます",
       "pos": "",
       "ipa": "",
       "vi": "Xin cảm ơn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "じゃ",
       "pos": "",
       "ipa": "",
       "vi": "Thế thì, vậy thì",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "これ · それ · あれ",
     "items": [
      "**A：これは なんですか。 B：それは でんしじしょです。**",
      "Chỉ đồ vật: これ (gần người nói), それ (gần người nghe), あれ (xa cả hai). Người hỏi nói これ thì người trả lời nói それ."
     ]
    },
    {
     "t": "note",
     "title": "～は いくらですか · ～えんです",
     "items": [
      "**A：すみません、これは いくらですか。 B：よんせんえんです。**",
      "**Ghi nhớ:** 300 さんびゃく, 600 ろっぴゃく, 800 はっぴゃく, 1.000 せん, 3.000 さんぜん, 8.000 はっせん, 10.000 いちまん; + えん.",
      "さんびゃくえん — 300 yên · ろっぴゃくえん — 600 yên · はっぴゃくえん — 800 yên · せんえん — 1.000 yên · さんぜんえん — 3.000 yên · はっせんえん — 8.000 yên · いちまんえん — 10.000 yên"
     ]
    },
    {
     "t": "note",
     "title": "この · その · あの + N",
     "items": [
      "**A：あの Tシャツは いくらですか。 B：さんぜんえんです。**",
      "Khi có danh từ phía sau thì dùng この/その/あの, không dùng これ/それ/あれ."
     ]
    },
    {
     "t": "note",
     "title": "～ですか · はい · いいえ",
     "items": [
      "**A：これは エスカレーターですか。 B：いいえ、エスカレーターじゃ ありません。エレベーターです。**"
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "いらっしゃいませ。",
       "vi": "Kính chào quý khách."
      },
      {
       "who": "B",
       "role": "b",
       "text": "すみません、この かばんは いくらですか。",
       "vi": "Xin lỗi, cái cặp này bao nhiêu tiền?"
      },
      {
       "who": "A",
       "role": "a",
       "text": "にせんはっぴゃくえんです。",
       "vi": "2.800 yên ạ."
      }
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u16-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Ở cửa hàng, em chỉ vào chiếc đồng hồ ở cạnh nhân viên và hỏi giá. Giá 3.500 yên.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u16-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Em cầm một món đồ lạ trong cửa hàng và hỏi đây là cái gì. Đó là kim từ điển.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    }
   ]
  },
  {
   "id": "slot-co-u17",
   "kind": "review",
   "title": "🗓 Slot 18 của cô · Bài 2 · ST2–3: Mua hàng, món ăn",
   "goal": "Học đủ nội dung Slot 18 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 18 học gì (theo trang của cô)",
     "items": [
      "チャレンジ3: じゃ、～を ください",
      "やってみよう ST2: đóng vai mua hàng",
      "ST3 レストラン: từ vựng món ăn",
      "なんの りょうり (N1の N2: làm từ)",
      "～は ～ごで なんですか"
     ]
    },
    {
     "t": "h",
     "text": "📘 Mua hàng · Món ăn"
    },
    {
     "t": "note",
     "title": "じゃ、～を ください",
     "items": [
      "**A：その Tシャツは いくらですか。 B：にせんえんです。 A：じゃ、それを ください。**",
      "N を ください: lấy cho tôi N, tôi mua N. じゃ: vậy thì (khi đã quyết định)."
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "B",
       "role": "b",
       "text": "そうですか。その かばんは？",
       "vi": "Vậy à. Còn cái cặp đó?"
      },
      {
       "who": "A",
       "role": "a",
       "text": "せんごひゃくえんです。",
       "vi": "1.500 yên ạ."
      },
      {
       "who": "B",
       "role": "b",
       "text": "じゃ、それを ください。",
       "vi": "Vậy cho tôi cái đó."
      }
     ]
    },
    {
     "t": "note",
     "title": "👥 やってみよう · Mua đồ ở cửa hàng",
     "items": [
      "**Vai A ·**Khách: hỏi giá ít nhất 2 món, chọn mua 1 món với tổng không quá 5.000 yên.",
      "**Vai B ·**Nhân viên: chào khách, trả lời giá theo bảng.",
      "Mẫu câu dùng: いらっしゃいませ。 · すみません、この ～は いくらですか。 · ～えんです。 · その ～は？ · じゃ、それを ください。"
     ]
    },
    {
     "t": "h",
     "text": "ST3 · レストラン"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "魚",
       "pos": "",
       "ipa": "さかな",
       "vi": "Cá",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "肉",
       "pos": "",
       "ipa": "にく",
       "vi": "Thịt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "牛肉",
       "pos": "",
       "ipa": "ぎゅうにく",
       "vi": "Thịt bò",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "鶏肉",
       "pos": "",
       "ipa": "とりにく",
       "vi": "Thịt gà",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "豚肉",
       "pos": "",
       "ipa": "ぶたにく",
       "vi": "Thịt lợn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "野菜",
       "pos": "",
       "ipa": "やさい",
       "vi": "Rau",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "イチゴ",
       "pos": "",
       "ipa": "",
       "vi": "Quả dâu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "リンゴ",
       "pos": "",
       "ipa": "",
       "vi": "Quả táo",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "カレー",
       "pos": "",
       "ipa": "",
       "vi": "Cà ri",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "スープ",
       "pos": "",
       "ipa": "",
       "vi": "Canh, súp",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "とんかつ",
       "pos": "",
       "ipa": "",
       "vi": "Thịt lợn chiên xù",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ハンバーグ",
       "pos": "",
       "ipa": "",
       "vi": "Thịt băm viên",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ご飯",
       "pos": "",
       "ipa": "ごはん",
       "vi": "Cơm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ライス",
       "pos": "",
       "ipa": "",
       "vi": "Cơm (gọi trong nhà hàng)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ジュース",
       "pos": "",
       "ipa": "",
       "vi": "Nước ép, nước ngọt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "コーヒー",
       "pos": "",
       "ipa": "",
       "vi": "Cà phê",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "紅茶",
       "pos": "",
       "ipa": "こうちゃ",
       "vi": "Trà đen",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "お茶",
       "pos": "",
       "ipa": "おちゃ",
       "vi": "Trà",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ビール",
       "pos": "",
       "ipa": "",
       "vi": "Bia",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ワイン",
       "pos": "",
       "ipa": "",
       "vi": "Rượu vang",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "なんの りょうりですか (N1の N2: làm từ)",
     "items": [
      "**A：とんかつは なんの りょうりですか。 B：ぶたにくの りょうりです。**",
      "イチゴの ケーキ (bánh dâu), やさいの ジュース (nước ép rau), さかなの スープ (súp cá)."
     ]
    },
    {
     "t": "note",
     "title": "～は ～ごで なんですか",
     "items": [
      "**A：ぶたにくは えいごで なんですか。 B：Porkです。**",
      "Hỏi một từ trong tiếng khác gọi là gì. Câu rất hữu ích khi gặp từ mới."
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u17-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Em hỏi giá chiếc áo phông ở gần nhân viên (2.000 yên), thấy rẻ nên quyết định mua.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u17-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Ở nhà hàng Nhật, em hỏi món とんかつ được làm từ gì. Đó là món thịt lợn.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    }
   ]
  },
  {
   "id": "slot-co-u18",
   "kind": "review",
   "title": "🗓 Slot 19 của cô · Bài 2 · ST3: Gọi món, đồ của ai",
   "goal": "Học đủ nội dung Slot 19 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 19 học gì (theo trang của cô)",
     "items": [
      "チャレンジ3: どこの N (xuất xứ)",
      "チャレンジ4: ～つ; N を ～つ ください",
      "ちゅうもんを おねがいします",
      "チャレンジ5: だれの N",
      "やってみよう ST3: đóng vai gọi món"
     ]
    },
    {
     "t": "h",
     "text": "📘 Gọi món · Đồ của ai"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "インド",
       "pos": "",
       "ipa": "",
       "vi": "Ấn Độ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ドイツ",
       "pos": "",
       "ipa": "",
       "vi": "Đức",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "フランス",
       "pos": "",
       "ipa": "",
       "vi": "Pháp",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "財布",
       "pos": "",
       "ipa": "さいふ",
       "vi": "Ví tiền",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "英語",
       "pos": "",
       "ipa": "えいご",
       "vi": "Tiếng Anh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～語",
       "pos": "",
       "ipa": "ご",
       "vi": "Tiếng (nước nào)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～つ",
       "pos": "",
       "ipa": "つ",
       "vi": "～ cái, chiếc (cách đếm)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "だれ",
       "pos": "",
       "ipa": "",
       "vi": "Ai",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "注文をお願いします",
       "pos": "",
       "ipa": "ちゅうもんをおねがいします",
       "vi": "Cho tôi gọi món",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "どうぞ",
       "pos": "",
       "ipa": "",
       "vi": "Xin mời",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "どこの N (xuất xứ)",
     "items": [
      "**A：これは どこの ビールですか。 B：ドイツの ビールです。**"
     ]
    },
    {
     "t": "note",
     "title": "～つ · N を ～つ ください",
     "items": [
      "**Ghi nhớ:** ひとつ, ふたつ, みっつ, よっつ, いつつ, むっつ, ななつ, やっつ, ここのつ, とお.",
      "ひとつ — 1 cái · ふたつ — 2 cái · みっつ — 3 cái · よっつ — 4 cái · いつつ — 5 cái · むっつ — 6 cái · ななつ — 7 cái · やっつ — 8 cái · ここのつ — 9 cái · とお — 10 cái",
      "**とんかつを ふたつと カレーを ひとつ ください。**"
     ]
    },
    {
     "t": "note",
     "title": "ちゅうもんを おねがいします",
     "items": [
      "**A：すみません、ちゅうもんを おねがいします。 B：はい、どうぞ。**"
     ]
    },
    {
     "t": "note",
     "title": "だれの N",
     "items": [
      "**A：これは だれの さいふですか。 B：わたしの さいふです。**",
      "N1の N2 có ba nghĩa trong Bài 1–2: thuộc về (たなかさんの かばん), làm từ (イチゴの ケーキ), xuất xứ (アメリカの ビール)."
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "すみません、ちゅうもんを おねがいします。",
       "vi": "Xin lỗi, cho tôi gọi món."
      },
      {
       "who": "B",
       "role": "b",
       "text": "はい、どうぞ。",
       "vi": "Vâng, xin mời."
      },
      {
       "who": "A",
       "role": "a",
       "text": "これは なんの りょうりですか。",
       "vi": "Món này làm từ gì vậy?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "とりにくの りょうりです。",
       "vi": "Món thịt gà ạ."
      },
      {
       "who": "A",
       "role": "a",
       "text": "じゃ、それを ふたつと ビールを ひとつ ください。",
       "vi": "Vậy cho tôi 2 suất món đó và 1 bia."
      },
      {
       "who": "B",
       "role": "b",
       "text": "はい。",
       "vi": "Vâng."
      }
     ]
    },
    {
     "t": "note",
     "title": "👥 やってみよう · Gọi món ở nhà hàng",
     "items": [
      "**Vai A ·**Khách (2–3 người): hỏi 1 món làm từ gì, rồi gọi món và đồ uống cho cả nhóm.",
      "**Vai B ·**Nhân viên: trả lời nguyên liệu, nhắc lại món khách gọi.",
      "Mẫu câu dùng: すみません、ちゅうもんを おねがいします。 · はい、どうぞ。 · これは なんの りょうりですか。 · ～の りょうりです。 · ～を ～つと ～を ～つ ください。"
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u18-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Em gọi món ở nhà hàng: 2 suất cà ri và 1 cà phê.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u18-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Em thấy một chiếc ví trên bàn và hỏi mọi người đây là ví của ai. Bạn Anna nhận là của mình.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u18-noi-3",
     "kieu": "doan",
     "title": "Tình huống 3",
     "de": "Em hỏi bạn chai rượu vang này là của nước nào. Đó là rượu vang Pháp.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    }
   ]
  },
  {
   "id": "slot-co-u19",
   "kind": "review",
   "title": "🗓 Slot 20 của cô · Bài 2 · Chữ Hán 2, ôn tập",
   "goal": "Học đủ nội dung Slot 20 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 20 học gì (theo trang của cô)",
     "items": [
      "14 chữ Hán: 一 二 三 四 五 六 七 八 九 十 百 千 万 円",
      "聞いてみよう, ôn tập Bài 2"
     ]
    },
    {
     "t": "h",
     "text": "📘 Chữ Hán Bài 2"
    },
    {
     "t": "p",
     "text": "14 chữ Hán về số và tiền. Chú ý cách đọc thay đổi theo từ đi kèm: 一日 ついたち, 一人 ひとり, 一つ ひとつ."
    },
    {
     "t": "table",
     "head": [
      "Chữ",
      "Hán Việt",
      "Nghĩa",
      "Âm On · Kun",
      "Từ ví dụ"
     ],
     "rows": [
      [
       "一",
       "NHẤT",
       "một",
       "On: いち · Kun: ひと・つ",
       "一日 (ついたち) ngày mùng 1 · 一つ (ひとつ) 1 cái · 一人 (ひとり) 1 người"
      ],
      [
       "二",
       "NHỊ",
       "hai",
       "On: に · Kun: ふた・つ",
       "二日 (ふつか) ngày mùng 2 · 二つ (ふたつ) 2 cái · 二人 (ふたり) 2 người"
      ],
      [
       "三",
       "TAM",
       "ba",
       "On: さん · Kun: みっ・つ",
       "三日 (みっか) ngày mùng 3 · 三つ (みっつ) 3 cái · 三人 (さんにん) 3 người"
      ],
      [
       "四",
       "TỨ",
       "bốn",
       "On: し · Kun: よん, よっ・つ",
       "四日 (よっか) ngày mùng 4 · 四つ (よっつ) 4 cái · 四人 (よにん) 4 người"
      ],
      [
       "五",
       "NGŨ",
       "năm",
       "On: ご · Kun: いつ・つ",
       "五日 (いつか) ngày mùng 5 · 五つ (いつつ) 5 cái"
      ],
      [
       "六",
       "LỤC",
       "sáu",
       "On: ろく · Kun: むっ・つ",
       "六日 (むいか) ngày mùng 6 · 六つ (むっつ) 6 cái · 六百 (ろっぴゃく) 600"
      ],
      [
       "七",
       "THẤT",
       "bảy",
       "On: しち · Kun: なな・つ",
       "七日 (なのか) ngày mùng 7 · 七つ (ななつ) 7 cái"
      ],
      [
       "八",
       "BÁT",
       "tám",
       "On: はち · Kun: やっ・つ",
       "八日 (ようか) ngày mùng 8 · 八つ (やっつ) 8 cái"
      ],
      [
       "九",
       "CỬU",
       "chín",
       "On: きゅう, く · Kun: ここの・つ",
       "九日 (ここのか) ngày mùng 9 · 九つ (ここのつ) 9 cái"
      ],
      [
       "十",
       "THẬP",
       "mười",
       "On: じゅう · Kun: とお",
       "十日 (とおか) ngày mùng 10"
      ],
      [
       "百",
       "BÁCH",
       "trăm",
       "On: ひゃく · Kun: –",
       "三百 (さんびゃく) 300 · 六百 (ろっぴゃく) 600 · 百円 (ひゃくえん) 100 yên"
      ],
      [
       "千",
       "THIÊN",
       "nghìn",
       "On: せん · Kun: –",
       "千 (せん) 1.000 · 三千 (さんぜん) 3.000 · 千円 (せんえん) 1.000 yên"
      ],
      [
       "万",
       "VẠN",
       "vạn (10.000)",
       "On: まん · Kun: –",
       "一万 (いちまん) 10.000 · 三万 (さんまん) 30.000"
      ],
      [
       "円",
       "VIÊN",
       "tròn; đơn vị Yên",
       "On: えん · Kun: –",
       "百円 (ひゃくえん) 100 yên · 千円 (せんえん) 1.000 yên"
      ]
     ]
    },
    {
     "t": "write",
     "id": "slotco-viet-b2",
     "title": "✍️ Tập viết chữ Hán Bài 2",
     "chars": [
      "一",
      "二",
      "三",
      "四",
      "五",
      "六",
      "七",
      "八",
      "九",
      "十",
      "百",
      "千",
      "万",
      "円"
     ]
    }
   ]
  },
  {
   "id": "slot-co-b2-de-bo-mon",
   "kind": "review",
   "title": "📝 Đề ôn tập bộ môn · Bài 2",
   "goal": "Làm đúng ≥85% đề ôn tập bộ môn trước khi làm bài kiểm tra chính thức.",
   "minutes": 45,
   "blocks": [
    {
     "t": "note",
     "title": "Cách dùng",
     "items": [
      "Kho câu ôn tập (không tính điểm) trên trang của cô, đáp án theo bộ môn.",
      "Đạt ≥85% rồi mới làm bài Kiểm tra chính thức trên trang cô — lần làm đầu là điểm chính thức."
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b2-1",
     "title": "Đề ôn tập Bài 2 · phần 1/2",
     "items": [
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại:",
       "options": [
        "さかな",
        "やさい",
        "にく",
        "さいふ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại:",
       "options": [
        "ぶたにく",
        "ぎゅうにく",
        "こうちゃ",
        "とりにく"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại:",
       "options": [
        "コーヒー",
        "カレー",
        "ジュース",
        "ワイン"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại:",
       "options": [
        "パソコン",
        "でんしじしょ",
        "カメラ",
        "スープ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại:",
       "options": [
        "えいご",
        "フランス",
        "インド",
        "ドイツ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: これはリンゴの（　　）です。",
       "options": [
        "くつ",
        "ジュース",
        "とけい",
        "かばん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: ほん（　　）は３かいです。",
       "options": [
        "や",
        "えん",
        "じん",
        "ご"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：すみません。（　　）。　B：はい、どうぞ。",
       "options": [
        "こちらこそ",
        "いらっしゃいませ",
        "はじめまして",
        "ちゅうもんをおねがいします"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: とんかつは（　　）のりょうりです。",
       "options": [
        "とりにく",
        "やさい",
        "ぶたにく",
        "さかな"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: ケーキと（　　）をください。",
       "options": [
        "こうちゃ",
        "けしゴム",
        "ズボン",
        "エレベーター"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa đúng của từ: きっさてん",
       "options": [
        "Quán giải khát",
        "Siêu thị",
        "Nhà hàng",
        "Quầy thu ngân"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa đúng của từ: さいふ",
       "options": [
        "Ví tiền",
        "Cặp, túi xách",
        "Giầy",
        "Đồng hồ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa đúng của từ: レジ",
       "options": [
        "Quầy thu ngân",
        "Nơi hút thuốc",
        "Thang máy",
        "Quầy thông tin"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa đúng của từ: てんいん",
       "options": [
        "Nhân viên văn phòng",
        "Giáo viên",
        "Nhân viên bán hàng",
        "Học sinh"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa đúng của từ: やさい",
       "options": [
        "Cá",
        "Thịt",
        "Rau",
        "Trứng"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: 「tea」はにほんご（　）なんですか。",
       "options": [
        "に",
        "で",
        "を",
        "の"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: これはアメリカ（　）ビールです。",
       "options": [
        "で",
        "(không điền)",
        "を",
        "の"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: ケーキ（　）ふたつ（　）ください。",
       "options": [
        "を／(không điền)",
        "(không điền)／を",
        "の／(không điền)",
        "の／を"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: コーヒー（　）ケーキをください。",
       "options": [
        "の",
        "(không điền)",
        "と",
        "で"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：ほんやはどこですか。　B：（　　）です。",
       "options": [
        "その",
        "それ",
        "どこ",
        "そこ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：（　　）パソコンはいくらですか。　B：これは48,900えんです。",
       "options": [
        "その",
        "どの",
        "それ",
        "そこ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：これは（　　）のスープですか。　B：さかなとやさいのスープです。",
       "options": [
        "いくら",
        "なん",
        "だれ",
        "どこ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：これは（　　）のけいたいでんわですか。　B：アンナさんのです。",
       "options": [
        "なん",
        "だれ",
        "どこ",
        "いつ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu phù hợp với tình huống: Nhân viên chào khách khi khách bước vào cửa hàng.",
       "options": [
        "ありがとうございました。",
        "いらっしゃいませ。",
        "はじめまして。",
        "こちらこそ。"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu phù hợp với tình huống: Bạn muốn hỏi giá chiếc đồng hồ ở gần người bán hàng.",
       "options": [
        "あのう、そのとけいはどこですか。",
        "あのう、とけいはなんですか。",
        "あのう、そのとけいはだれのですか。",
        "あのう、そのとけいはいくらですか。"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b2-2",
     "title": "Đề ôn tập Bài 2 · phần 2/2",
     "items": [
      {
       "q": "Chọn câu phù hợp với tình huống: Lần đầu gặp mặt, A nói: 「はじめまして。リンです。よろしくおねがいします。」 B trả lời:",
       "options": [
        "ちゅうもんをおねがいします。",
        "いらっしゃいませ。",
        "こちらこそ、よろしくおねがいします。",
        "ありがとうございます。"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Việt phù hợp với câu sau: トイレはどこですか。",
       "options": [
        "Nhà vệ sinh ở đằng kia.",
        "Nhà vệ sinh ở tầng mấy?",
        "Nhà vệ sinh ở đâu?",
        "Đây có phải nhà vệ sinh không?"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Nhật phù hợp với câu sau: Cho tôi 3 cốc cà phê.",
       "options": [
        "コーヒーはみっつです。",
        "コーヒーをみっつください。",
        "コーヒーのみっつください。",
        "コーヒーをみっつですか。"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Việt phù hợp với câu sau: これはどこのワインですか。",
       "options": [
        "Rượu vang này bao nhiêu tiền?",
        "Đây là rượu vang của nước nào?",
        "Đây là rượu vang của ai?",
        "Rượu vang ở đâu?"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Nhật phù hợp với câu sau: Cái đồng hồ kia giá bao nhiêu?",
       "options": [
        "あのとけいはどこですか。",
        "このとけいはいくらですか。",
        "あれとけいはいくらですか。",
        "あのとけいはいくらですか。"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-v2-1",
     "title": "Từ vựng Bài 2 · phần 1/2",
     "items": [
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Quầy thông tin",
       "options": [
        "レジ",
        "インフォメーション",
        "トイレ",
        "きっさてん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Máy rút tiền tự động",
       "options": [
        "ＡＴＭ",
        "エレベーター",
        "カメラ",
        "レジ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Thang cuốn",
       "options": [
        "エレベーター",
        "エスカレーター",
        "地下",
        "レストラン"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Thang máy",
       "options": [
        "エレベーター",
        "エスカレーター",
        "きつえんじょ",
        "レジ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Nhà vệ sinh",
       "options": [
        "レストラン",
        "トイレ",
        "きっさてん",
        "インフォメーション"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Quầy thu ngân",
       "options": [
        "レジ",
        "ＡＴＭ",
        "店員",
        "地下"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Quán giải khát",
       "options": [
        "レストラン",
        "きっさてん",
        "本屋",
        "１００円ショップ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Nhà hàng",
       "options": [
        "きっさてん",
        "レジ",
        "レストラン",
        "トイレ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Dưới lòng đất / tầng hầm",
       "options": [
        "地下",
        "あちら",
        "そこ",
        "～階"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Máy ảnh",
       "options": [
        "パソコン",
        "カメラ",
        "携帯電話",
        "電子辞書"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Điện thoại di động",
       "options": [
        "電子辞書",
        "パソコン",
        "携帯電話",
        "カメラ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Kim từ điển",
       "options": [
        "電子辞書",
        "携帯電話",
        "本",
        "パソコン"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Giày",
       "options": [
        "ズボン",
        "くつ",
        "Tシャツ",
        "かばん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Cục tẩy",
       "options": [
        "ペン",
        "本",
        "消しゴム",
        "トイレットペーパー"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Giấy vệ sinh",
       "options": [
        "トイレットペーパー",
        "消しゴム",
        "ペン",
        "本"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Gạo",
       "options": [
        "ご飯",
        "パン",
        "米",
        "卵"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Trứng",
       "options": [
        "油",
        "卵",
        "米",
        "パン"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Nhân viên bán hàng",
       "options": [
        "店員",
        "だれ",
        "レストラン",
        "きっさてん"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Cặp / túi xách",
       "options": [
        "財布",
        "かばん",
        "ズボン",
        "時計"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn từ tiếng Nhật tương ứng với: Đồng hồ",
       "options": [
        "時計",
        "カメラ",
        "財布",
        "携帯電話"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: これ",
       "options": [
        "cái kia",
        "cái đó",
        "cái này",
        "ở đâu"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: それ",
       "options": [
        "cái đó",
        "cái này",
        "cái kia",
        "chỗ này"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: あれ",
       "options": [
        "cái này",
        "cái kia",
        "cái đó",
        "phía này"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: この～",
       "options": [
        "cái ～ này",
        "cái ～ đó",
        "cái ～ kia",
        "ở đâu"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: その～",
       "options": [
        "cái ～ kia",
        "cái ～ này",
        "cái ～ đó",
        "bao nhiêu tiền"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-v2-2",
     "title": "Từ vựng Bài 2 · phần 2/2",
     "items": [
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: あの～",
       "options": [
        "cái ～ đó",
        "cái ～ kia",
        "cái ～ này",
        "nơi nào"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: ズボン",
       "options": [
        "áo phông",
        "quần dài",
        "giày",
        "túi xách"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: Tシャツ",
       "options": [
        "áo phông",
        "quần dài",
        "đồng hồ",
        "giày"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 魚（さかな）",
       "options": [
        "thịt",
        "cá",
        "rau",
        "trứng"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 牛肉（ぎゅうにく）",
       "options": [
        "thịt gà",
        "thịt lợn",
        "thịt bò",
        "cá"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 鶏肉（とりにく）",
       "options": [
        "thịt gà",
        "thịt bò",
        "thịt lợn",
        "rau"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 豚肉（ぶたにく）",
       "options": [
        "thịt bò",
        "thịt gà",
        "cá",
        "thịt lợn"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 野菜（やさい）",
       "options": [
        "rau",
        "trái cây",
        "thịt",
        "cơm"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: イチゴ",
       "options": [
        "quả táo",
        "quả dâu",
        "trứng",
        "bánh ngọt"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: リンゴ",
       "options": [
        "quả táo",
        "quả dâu",
        "rau",
        "gạo"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: カレー",
       "options": [
        "súp",
        "cà ri",
        "thịt lợn chiên xù",
        "thịt băm viên"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: スープ",
       "options": [
        "cơm",
        "súp",
        "cà ri",
        "nước trái cây"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: とんかつ",
       "options": [
        "thịt lợn chiên xù",
        "thịt bò",
        "thịt băm viên",
        "cơm"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: ハンバーグ",
       "options": [
        "cà ri",
        "thịt băm viên",
        "súp",
        "thịt gà"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 財布（さいふ）",
       "options": [
        "túi xách",
        "ví tiền",
        "đồng hồ",
        "điện thoại"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "カメラ",
        "携帯電話",
        "電子辞書",
        "ケーキ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "消しゴム",
        "ペン",
        "本",
        "卵"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "ジュース",
        "コーヒー",
        "紅茶",
        "カレー"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "牛肉",
        "鶏肉",
        "豚肉",
        "魚"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "インド",
        "ドイツ",
        "フランス",
        "英語"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "これ",
        "それ",
        "あれ",
        "どこ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "この",
        "その",
        "あの",
        "いくら"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "店員",
        "レストラン",
        "きっさてん",
        "１００円ショップ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "パン",
        "米",
        "ご飯",
        "携帯電話"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "魚",
        "肉",
        "野菜",
        "ワイン"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    }
   ]
  }
 ],
 "3": [
  {
   "id": "slot-co-b3-lo-trinh",
   "kind": "intro",
   "title": "🗓 Bài 3 theo slot của cô — lộ trình",
   "goal": "Biết mỗi slot trên lớp học gì và mục tiêu Can-do của Bài 3.",
   "minutes": 10,
   "blocks": [
    {
     "t": "table",
     "head": [
      "Slot",
      "Nội dung"
     ],
     "rows": [
      [
       "Slot 24",
       "Bài 3 · ST1: Mấy giờ? Đến mấy giờ?\nMục tiêu Bài 3 · いま なんじですか; ～じ ～ふん, ～じはん · ごぜん, ごご · ～から ～までです (giờ mở cửa, giờ học) · やすみは なんようびですか"
      ],
      [
       "Slot 25",
       "Bài 3 · Chữ Hán 3\n12 chữ Hán: 月 火 水 木 金 土 曜 何 年 時 間 分 · Đọc thứ, tháng, giờ, phút viết bằng chữ Hán"
      ],
      [
       "Slot 26",
       "Bài 3 · ST2: Lịch của tôi (1)\nチャレンジ1: なにを しますか; N を Vます · Động từ dạng ます: たべます, のみます, みます, します · チャレンジ2: どこへ いきますか; ～へ (đọc “e”) · Phản hồi: いいですね, へえ, えっ"
      ],
      [
       "Slot 27",
       "Bài 3 · ST2: Lịch của tôi (2)\nチャレンジ3: Vません (phủ định) · チャレンジ4: N(nơi chốn)で N を Vます · Bốn mùa, kỳ nghỉ trong năm · やってみよう ST2: kế hoạch một năm"
      ],
      [
       "Slot 28",
       "Bài 3 · ST3: Một ngày thế nào? (1)\nチャレンジ1: まいにち, まいあさ, まいばん + Vます · チャレンジ2: N1や N2など · チャレンジ3: なにも Vません · チャレンジ4: N(giờ)に V; なんじに おきますか"
      ],
      [
       "Slot 29",
       "Bài 3 · ST3: Một ngày thế nào? (2)\nチャレンジ5: N1から N2まで V · チャレンジ6: どこ(へ)も いきません · やってみよう ST3: phỏng vấn một ngày của bạn · 作文2: 私の1週間 (từ 100 chữ)"
      ]
     ]
    },
    {
     "t": "note",
     "title": "Mục tiêu Can-do (tự đánh giá cuối mỗi chủ đề)",
     "items": [
      "ST1 何時までですか (Đến mấy giờ?): Hỏi được giờ mở cửa, giờ học và ngày nghỉ.",
      "ST2 私のスケジュール (Lịch của tôi): Hỏi về lịch trong năm của trường; nói được kế hoạch một năm của mình.",
      "ST3 どんな毎日？ (Một ngày thế nào?): Nói và hỏi được về sinh hoạt hằng ngày."
     ]
    }
   ]
  },
  {
   "id": "slot-co-u20",
   "kind": "review",
   "title": "🗓 Slot 24 của cô · Bài 3 · ST1: Mấy giờ? Đến mấy giờ?",
   "goal": "Học đủ nội dung Slot 24 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 24 học gì (theo trang của cô)",
     "items": [
      "Mục tiêu Bài 3",
      "いま なんじですか; ～じ ～ふん, ～じはん",
      "ごぜん, ごご",
      "～から ～までです (giờ mở cửa, giờ học)",
      "やすみは なんようびですか"
     ]
    },
    {
     "t": "h",
     "text": "📘 Bài 3 · Mục tiêu"
    },
    {
     "t": "p",
     "text": "**時間や曜日を聞いたり、1年の予定や毎日の生活について簡単に話したりすることができる。**"
    },
    {
     "t": "p",
     "text": "Hỏi được giờ, thứ; nói chuyện đơn giản về kế hoạch trong năm và sinh hoạt hằng ngày."
    },
    {
     "t": "h",
     "text": "Ba tiểu chủ đề (ST)"
    },
    {
     "t": "note",
     "title": "Mục tiêu Can-do",
     "items": [
      "ST1 · 何時までですか — Đến mấy giờ? — Có thể làm được: Hỏi được giờ mở cửa, giờ học và ngày nghỉ. — Slot 24, Slot 25",
      "ST2 · 私のスケジュール — Lịch của tôi — Có thể làm được: Hỏi về lịch trong năm của trường; nói được kế hoạch một năm của mình. — Slot 26, Slot 27",
      "ST3 · どんな毎日？ — Một ngày thế nào? — Có thể làm được: Nói và hỏi được về sinh hoạt hằng ngày. — Slot 28, Slot 29"
     ]
    },
    {
     "t": "p",
     "text": "Bài 3 bắt đầu dùng động từ (dạng ～ます). Cuối bài em viết 作文2 “私の1週間” (từ 100 chữ trở lên) và trình bày trước lớp."
    },
    {
     "t": "note",
     "title": "話してみよう · Cùng nghĩ trước giờ học",
     "items": [
      "Một tuần của em thường thế nào? Em dậy lúc mấy giờ, đi đâu, làm gì vào cuối tuần? Ghi ra 3 việc em muốn kể được bằng tiếng Nhật sau Bài 3."
     ]
    },
    {
     "t": "h",
     "text": "📘 Mấy giờ? Thứ mấy?"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "今",
       "pos": "",
       "ipa": "いま",
       "vi": "Bây giờ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "午前",
       "pos": "",
       "ipa": "ごぜん",
       "vi": "Buổi sáng (trước 12 giờ trưa), AM",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "午後",
       "pos": "",
       "ipa": "ごご",
       "vi": "Buổi chiều (sau 12 giờ trưa), PM",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "昼",
       "pos": "",
       "ipa": "ひる",
       "vi": "Buổi trưa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "銀行",
       "pos": "",
       "ipa": "ぎんこう",
       "vi": "Ngân hàng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "体育館",
       "pos": "",
       "ipa": "たいいくかん",
       "vi": "Nhà thi đấu, nhà tập thể dục",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "図書館",
       "pos": "",
       "ipa": "としょかん",
       "vi": "Thư viện",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "病院",
       "pos": "",
       "ipa": "びょういん",
       "vi": "Bệnh viện",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "郵便局",
       "pos": "",
       "ipa": "ゆうびんきょく",
       "vi": "Bưu điện",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "授業",
       "pos": "",
       "ipa": "じゅぎょう",
       "vi": "Giờ học",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "テスト",
       "pos": "",
       "ipa": "",
       "vi": "Bài kiểm tra",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "休み",
       "pos": "",
       "ipa": "やすみ",
       "vi": "Nghỉ, ngày nghỉ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "時間",
       "pos": "",
       "ipa": "じかん",
       "vi": "Thời gian, giờ giấc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "何時",
       "pos": "",
       "ipa": "なんじ",
       "vi": "Mấy giờ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "何曜日",
       "pos": "",
       "ipa": "なんようび",
       "vi": "Thứ mấy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～時",
       "pos": "",
       "ipa": "じ",
       "vi": "～ giờ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～分",
       "pos": "",
       "ipa": "ふん",
       "vi": "～ phút",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～時半",
       "pos": "",
       "ipa": "じはん",
       "vi": "～ giờ rưỡi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "～曜日",
       "pos": "",
       "ipa": "ようび",
       "vi": "Thứ ～",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "月曜日",
       "pos": "",
       "ipa": "げつようび",
       "vi": "Thứ Hai",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "火曜日",
       "pos": "",
       "ipa": "かようび",
       "vi": "Thứ Ba",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "水曜日",
       "pos": "",
       "ipa": "すいようび",
       "vi": "Thứ Tư",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "木曜日",
       "pos": "",
       "ipa": "もくようび",
       "vi": "Thứ Năm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "金曜日",
       "pos": "",
       "ipa": "きんようび",
       "vi": "Thứ Sáu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "土曜日",
       "pos": "",
       "ipa": "どようび",
       "vi": "Thứ Bảy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "日曜日",
       "pos": "",
       "ipa": "にちようび",
       "vi": "Chủ nhật",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "いま なんじですか · ～じ",
     "items": [
      "**A：いま なんじですか。 B：よじです。**",
      "**Ghi nhớ:** 4 giờ よじ, 7 giờ しちじ, 9 giờ くじ; giờ rưỡi: ～じはん; hỏi giờ: なんじ.",
      "いちじ — 1 giờ · にじ — 2 giờ · さんじ — 3 giờ · よじ — 4 giờ · ごじ — 5 giờ · ろくじ — 6 giờ · しちじ — 7 giờ · はちじ — 8 giờ · くじ — 9 giờ · じゅうじ — 10 giờ · じゅういちじ — 11 giờ · じゅうにじ — 12 giờ"
     ]
    },
    {
     "t": "note",
     "title": "～ふん / ～ぷん · ～じはん",
     "items": [
      "**いま くじ にじゅっぷんです。 いま しちじはんです。**",
      "**Ghi nhớ:** 1 いっぷん, 3 さんぷん, 4 よんぷん, 6 ろっぷん, 8 はっぷん, 10 じゅっぷん; còn 2 にふん, 5 ごふん, 7 ななふん, 9 きゅうふん. Hỏi phút: なんぷん.",
      "いっぷん — 1 phút · にふん — 2 phút · さんぷん — 3 phút · よんぷん — 4 phút · ごふん — 5 phút · ろっぷん — 6 phút · ななふん — 7 phút · はっぷん — 8 phút · きゅうふん — 9 phút · じゅっぷん — 10 phút · じゅうごふん — 15 phút · にじゅっぷん — 20 phút · さんじゅっぷん — 30 phút"
     ]
    },
    {
     "t": "note",
     "title": "ごぜん · ごご",
     "items": [
      "**ごぜん くじ (9 giờ sáng) · ごご さんじ (3 giờ chiều)**",
      "ごぜん: trước 12 giờ trưa; ごご: sau 12 giờ trưa. Nói ごぜん/ごご trước giờ."
     ]
    },
    {
     "t": "note",
     "title": "～から ～までです",
     "items": [
      "**A：ぎんこうは なんじから なんじまでですか。 B：くじから さんじまでです。**",
      "から: từ; まで: đến. Có thể hỏi riêng: なんじからですか / なんじまでですか."
     ]
    },
    {
     "t": "note",
     "title": "～ようび · やすみは なんようびですか",
     "items": [
      "**A：やすみは なんようびですか。 B：にちようびです。**",
      "げつようび — Thứ Hai · かようび — Thứ Ba · すいようび — Thứ Tư · もくようび — Thứ Năm · きんようび — Thứ Sáu · どようび — Thứ Bảy · にちようび — Chủ nhật"
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "すみません、としょかんは なんじからですか。",
       "vi": "Xin lỗi, thư viện mở từ mấy giờ?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "ごぜん はちじからです。",
       "vi": "Từ 8 giờ sáng."
      },
      {
       "who": "A",
       "role": "a",
       "text": "なんじまでですか。",
       "vi": "Đến mấy giờ?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "よる くじまでです。",
       "vi": "Đến 9 giờ tối."
      },
      {
       "who": "A",
       "role": "a",
       "text": "やすみは なんようびですか。",
       "vi": "Ngày nghỉ là thứ mấy?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "げつようびです。",
       "vi": "Thứ Hai."
      },
      {
       "who": "A",
       "role": "a",
       "text": "そうですか。ありがとうございます。",
       "vi": "Vậy à. Cảm ơn."
      }
     ]
    },
    {
     "t": "note",
     "title": "👥 やってみよう · Hỏi giờ mở cửa",
     "items": [
      "**Vai A ·**Du học sinh mới đến: hỏi 2 nơi mở từ mấy giờ đến mấy giờ và nghỉ thứ mấy.",
      "**Vai B ·**Người địa phương: trả lời theo bảng, dùng ごぜん/ごご.",
      "Mẫu câu dùng: すみません、～は なんじからですか。 · なんじまでですか。 · やすみは なんようびですか。 · ～じから ～じまでです。 · ありがとうございます。"
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u20-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Em hỏi một người bên cạnh bây giờ là mấy giờ. Bây giờ là 9 giờ 20 sáng.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u20-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Em hỏi nhân viên bưu điện mở cửa từ mấy giờ đến mấy giờ và ngày nghỉ là thứ mấy. Bưu điện mở 9:00–17:00, nghỉ Chủ nhật.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    }
   ]
  },
  {
   "id": "slot-co-u21",
   "kind": "review",
   "title": "🗓 Slot 25 của cô · Bài 3 · Chữ Hán 3",
   "goal": "Học đủ nội dung Slot 25 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 25 học gì (theo trang của cô)",
     "items": [
      "12 chữ Hán: 月 火 水 木 金 土 曜 何 年 時 間 分",
      "Đọc thứ, tháng, giờ, phút viết bằng chữ Hán"
     ]
    },
    {
     "t": "h",
     "text": "📘 Chữ Hán Bài 3"
    },
    {
     "t": "p",
     "text": "12 chữ Hán về thứ, tháng, năm, giờ, phút. Chú ý cách đọc đổi theo từ: 月 げつ (月よう日) · がつ (四月); 分 ふん (五分) · ぷん (十分) · わ (分かります)."
    },
    {
     "t": "table",
     "head": [
      "Chữ",
      "Hán Việt",
      "Nghĩa",
      "Âm On · Kun",
      "Từ ví dụ"
     ],
     "rows": [
      [
       "月",
       "NGUYỆT",
       "mặt trăng; tháng",
       "On: げつ, がつ · Kun: つき",
       "月よう日 (げつようび) thứ Hai · 一月 (いちがつ) tháng 1 · 四月 (しがつ) tháng 4"
      ],
      [
       "火",
       "HỎA",
       "lửa",
       "On: か · Kun: ひ",
       "火よう日 (かようび) thứ Ba"
      ],
      [
       "水",
       "THỦY",
       "nước",
       "On: すい · Kun: みず",
       "水よう日 (すいようび) thứ Tư · 水 (みず) nước"
      ],
      [
       "木",
       "MỘC",
       "cây",
       "On: もく · Kun: き",
       "木よう日 (もくようび) thứ Năm · 木 (き) cây"
      ],
      [
       "金",
       "KIM",
       "vàng; tiền",
       "On: きん · Kun: かね",
       "金よう日 (きんようび) thứ Sáu"
      ],
      [
       "土",
       "THỔ",
       "đất",
       "On: ど, と · Kun: つち",
       "土よう日 (どようび) thứ Bảy"
      ],
      [
       "曜",
       "DIỆU",
       "ngày trong tuần",
       "On: よう · Kun: –",
       "曜日 (ようび) thứ (trong tuần)"
      ],
      [
       "何",
       "HÀ",
       "cái gì",
       "On: – · Kun: なに, なん",
       "何よう日 (なんようび) thứ mấy · 何月 (なんがつ) tháng mấy · 何日 (なんにち) ngày mấy"
      ],
      [
       "年",
       "NIÊN",
       "năm",
       "On: ねん · Kun: とし",
       "何年 (なんねん) năm nào; mấy năm · 一年 (いちねん) 1 năm"
      ],
      [
       "時",
       "THỜI",
       "giờ, thời gian",
       "On: じ · Kun: とき",
       "四時 (よじ) 4 giờ · 七時 (しちじ) 7 giờ · 九時 (くじ) 9 giờ"
      ],
      [
       "間",
       "GIAN",
       "khoảng, giữa",
       "On: かん · Kun: あいだ",
       "時間 (じかん) thời gian · 三時間 (さんじかん) 3 tiếng · 何時間 (なんじかん) mấy tiếng"
      ],
      [
       "分",
       "PHÂN",
       "phút; chia; hiểu",
       "On: ふん, ぷん, ぶん · Kun: わ(かります)",
       "一分 (いっぷん) 1 phút · 六分 (ろっぷん) 6 phút · 十分 (じゅっぷん) 10 phút"
      ]
     ]
    },
    {
     "t": "note",
     "title": "Bảy ngày trong tuần",
     "items": [
      "Mỗi ngày gắn với một chữ Hán: 月 thứ hai · 火 thứ ba · 水 thứ tư · 木 thứ năm · 金 thứ sáu · 土 thứ bảy · 日 chủ nhật.",
      "げつようび — 月よう日 · かようび — 火よう日 · すいようび — 水よう日 · もくようび — 木よう日 · きんようび — 金よう日 · どようび — 土よう日 · にちようび — 日よう日"
     ]
    },
    {
     "t": "write",
     "id": "slotco-viet-b3",
     "title": "✍️ Tập viết chữ Hán Bài 3",
     "chars": [
      "月",
      "火",
      "水",
      "木",
      "金",
      "土",
      "曜",
      "何",
      "年",
      "時",
      "間",
      "分"
     ]
    }
   ]
  },
  {
   "id": "slot-co-u22",
   "kind": "review",
   "title": "🗓 Slot 26 của cô · Bài 3 · ST2: Lịch của tôi (1)",
   "goal": "Học đủ nội dung Slot 26 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 26 học gì (theo trang của cô)",
     "items": [
      "チャレンジ1: なにを しますか; N を Vます",
      "Động từ dạng ます: たべます, のみます, みます, します",
      "チャレンジ2: どこへ いきますか; ～へ (đọc “e”)",
      "Phản hồi: いいですね, へえ, えっ"
     ]
    },
    {
     "t": "h",
     "text": "📘 Làm gì? Đi đâu?"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "スケジュール",
       "pos": "",
       "ipa": "",
       "vi": "Kế hoạch, lịch",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "アルバイト",
       "pos": "",
       "ipa": "",
       "vi": "Việc làm thêm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "スキー",
       "pos": "",
       "ipa": "",
       "vi": "Trượt tuyết",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "パーティー",
       "pos": "",
       "ipa": "",
       "vi": "Bữa tiệc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "バーベキュー",
       "pos": "",
       "ipa": "",
       "vi": "Tiệc nướng ngoài trời",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "花火",
       "pos": "",
       "ipa": "はなび",
       "vi": "Pháo hoa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "（お）花見",
       "pos": "",
       "ipa": "はなみ",
       "vi": "Ngắm hoa (anh đào)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "（お）祭り",
       "pos": "",
       "ipa": "まつり",
       "vi": "Lễ hội",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "桜",
       "pos": "",
       "ipa": "さくら",
       "vi": "Hoa anh đào",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "（お）酒",
       "pos": "",
       "ipa": "さけ",
       "vi": "Rượu (Nhật)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "（お）すし",
       "pos": "",
       "ipa": "すし",
       "vi": "Món sushi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "（お）弁当",
       "pos": "",
       "ipa": "べんとう",
       "vi": "Cơm hộp",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "何",
       "pos": "",
       "ipa": "なに",
       "vi": "Cái gì (なに: trước を)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "行きます",
       "pos": "",
       "ipa": "いきます",
       "vi": "Đi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "帰ります",
       "pos": "",
       "ipa": "かえります",
       "vi": "Về, trở về",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "飲みます",
       "pos": "",
       "ipa": "のみます",
       "vi": "Uống",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "食べます",
       "pos": "",
       "ipa": "たべます",
       "vi": "Ăn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "見ます",
       "pos": "",
       "ipa": "みます",
       "vi": "Xem, nhìn",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "します",
       "pos": "",
       "ipa": "",
       "vi": "Làm, chơi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "いいですね",
       "pos": "",
       "ipa": "",
       "vi": "Hay quá nhỉ!",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "Động từ dạng ～ます",
     "items": [
      "**たべます · のみます · みます · します · いきます · かえります**",
      "Dạng lịch sự, dùng nhiều trong hội thoại; nói việc ở hiện tại, thói quen hoặc tương lai. Câu: N は Vます (わたしは たべます)."
     ]
    },
    {
     "t": "note",
     "title": "N を Vます · なにを しますか",
     "items": [
      "**A：なにを しますか。 B：バーベキューを します。**",
      "を (đọc “o”) đánh dấu đối tượng của hành động: すしを たべます, さくらを みます, ビールを のみます. なにを しますか dùng để hỏi chung “làm gì?”."
     ]
    },
    {
     "t": "note",
     "title": "どこへ いきますか · ～へ いきます",
     "items": [
      "**A：どこへ いきますか。 B：ほっかいどうへ いきます。**",
      "へ (đọc “e”) chỉ hướng đi tới, dùng với いきます, かえります, きます: くにへ かえります."
     ]
    },
    {
     "t": "note",
     "title": "Phản hồi",
     "items": [
      "**いいですね (hay quá nhỉ) · へえ (chà) · えっ (ơ, hả)**"
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u22-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Bạn kể: ngày 21 tháng 5 có tiệc du học sinh. Em tỏ ra thích thú và hỏi ở tiệc sẽ làm gì. Bạn nói: ăn món ăn, uống nước ép.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u22-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Bạn hỏi kỳ nghỉ đông em đi đâu. Em sẽ đi Hokkaido và trượt tuyết.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    }
   ]
  },
  {
   "id": "slot-co-u23",
   "kind": "review",
   "title": "🗓 Slot 27 của cô · Bài 3 · ST2: Lịch của tôi (2)",
   "goal": "Học đủ nội dung Slot 27 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 27 học gì (theo trang của cô)",
     "items": [
      "チャレンジ3: Vません (phủ định)",
      "チャレンジ4: N(nơi chốn)で N を Vます",
      "Bốn mùa, kỳ nghỉ trong năm",
      "やってみよう ST2: kế hoạch một năm"
     ]
    },
    {
     "t": "h",
     "text": "📘 Vません · Làm gì ở đâu"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "海",
       "pos": "",
       "ipa": "うみ",
       "vi": "Biển",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "公園",
       "pos": "",
       "ipa": "こうえん",
       "vi": "Công viên",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ホームステイ",
       "pos": "",
       "ipa": "",
       "vi": "Ở cùng gia đình bản địa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "バス",
       "pos": "",
       "ipa": "",
       "vi": "Xe buýt",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "留学生",
       "pos": "",
       "ipa": "りゅうがくせい",
       "vi": "Du học sinh",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "１年",
       "pos": "",
       "ipa": "いちねん",
       "vi": "1 năm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "春",
       "pos": "",
       "ipa": "はる",
       "vi": "Mùa xuân",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "夏",
       "pos": "",
       "ipa": "なつ",
       "vi": "Mùa hè",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "秋",
       "pos": "",
       "ipa": "あき",
       "vi": "Mùa thu",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "冬",
       "pos": "",
       "ipa": "ふゆ",
       "vi": "Mùa đông",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "ゴールデンウイーク",
       "pos": "",
       "ipa": "",
       "vi": "Tuần lễ vàng (đầu tháng 5)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "えっ",
       "pos": "",
       "ipa": "",
       "vi": "Ơ! Hả?",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "へえ",
       "pos": "",
       "ipa": "",
       "vi": "Chà, ồ",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "Vません (phủ định)",
     "items": [
      "**A：くにへ かえりますか。 B：いいえ、かえりません。**",
      "Đổi ～ます thành ～ません: いきます → いきません, します → しません. Câu hỏi bằng động từ thì trả lời bằng động từ, không dùng じゃありません."
     ]
    },
    {
     "t": "note",
     "title": "N(nơi chốn)で N を Vます",
     "items": [
      "**ほっかいどうで スキーを します。 こうえんで おべんとうを たべます。**",
      "で: nơi diễn ra hành động. So sánh: ほっかいどうへ いきます (đi tới) và ほっかいどうで スキーを します (làm ở đó)."
     ]
    },
    {
     "t": "note",
     "title": "Bốn mùa và kỳ nghỉ",
     "items": [
      "**はる · なつ · あき · ふゆ · なつやすみ · ふゆやすみ · ゴールデンウイーク**"
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "ハーさん、なつやすみ、くにへ かえりますか。",
       "vi": "Hà ơi, nghỉ hè bạn có về nước không?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "いいえ、かえりません。とうきょうで アルバイトを します。",
       "vi": "Không, mình không về. Mình làm thêm ở Tokyo."
      },
      {
       "who": "A",
       "role": "a",
       "text": "そうですか。",
       "vi": "Vậy à."
      },
      {
       "who": "B",
       "role": "b",
       "text": "リンさんは？",
       "vi": "Còn Linh?"
      },
      {
       "who": "A",
       "role": "a",
       "text": "わたしは ほっかいどうへ いきます。ほっかいどうで はなびを みます。",
       "vi": "Mình đi Hokkaido. Mình xem pháo hoa ở Hokkaido."
      },
      {
       "who": "B",
       "role": "b",
       "text": "へえ、いいですね。",
       "vi": "Chà, hay quá nhỉ."
      }
     ]
    },
    {
     "t": "note",
     "title": "👥 やってみよう · Kế hoạch một năm",
     "items": [
      "**Vai A ·**Hỏi bạn về 3 dịp trong năm: đi đâu, làm gì ở đó. Phản hồi bằng いいですね / へえ.",
      "**Vai B ·**Trả lời theo kế hoạch thật của em, hoặc chọn từ bảng gợi ý.",
      "Mẫu câu dùng: ～やすみ、どこへ いきますか。 · ～へ いきます。 · ～で なにを しますか。 · ～を します。 · いいえ、～ません。 · へえ、いいですね。"
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u23-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Bạn hỏi nghỉ hè em có về nước không. Em không về, em ở lại làm thêm.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u23-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Bạn hỏi Tuần lễ vàng em làm gì. Em đi Osaka và ăn sushi ở đó.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    }
   ]
  },
  {
   "id": "slot-co-u24",
   "kind": "review",
   "title": "🗓 Slot 28 của cô · Bài 3 · ST3: Một ngày thế nào? (1)",
   "goal": "Học đủ nội dung Slot 28 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 28 học gì (theo trang của cô)",
     "items": [
      "チャレンジ1: まいにち, まいあさ, まいばん + Vます",
      "チャレンジ2: N1や N2など",
      "チャレンジ3: なにも Vません",
      "チャレンジ4: N(giờ)に V; なんじに おきますか"
     ]
    },
    {
     "t": "h",
     "text": "📘 Mỗi ngày · ～や～など · ～じに"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "朝",
       "pos": "",
       "ipa": "あさ",
       "vi": "Buổi sáng (sớm)",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "夜",
       "pos": "",
       "ipa": "よる",
       "vi": "Buổi tối, đêm",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "毎日",
       "pos": "",
       "ipa": "まいにち",
       "vi": "Hằng ngày",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "毎朝",
       "pos": "",
       "ipa": "まいあさ",
       "vi": "Hằng sáng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "毎晩",
       "pos": "",
       "ipa": "まいばん",
       "vi": "Mỗi tối",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "朝ご飯",
       "pos": "",
       "ipa": "あさごはん",
       "vi": "Bữa sáng",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "昼ごはん",
       "pos": "",
       "ipa": "ひるごはん",
       "vi": "Bữa trưa",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "家",
       "pos": "",
       "ipa": "うち",
       "vi": "Nhà",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "コンビニ",
       "pos": "",
       "ipa": "",
       "vi": "Cửa hàng tiện lợi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "牛乳",
       "pos": "",
       "ipa": "ぎゅうにゅう",
       "vi": "Sữa bò",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "果物",
       "pos": "",
       "ipa": "くだもの",
       "vi": "Hoa quả, trái cây",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "サラダ",
       "pos": "",
       "ipa": "",
       "vi": "Món salad",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "チーズ",
       "pos": "",
       "ipa": "",
       "vi": "Pho mát",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "インターネット",
       "pos": "",
       "ipa": "",
       "vi": "Mạng internet",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "新聞",
       "pos": "",
       "ipa": "しんぶん",
       "vi": "Báo",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "テレビ",
       "pos": "",
       "ipa": "",
       "vi": "Ti vi",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "買います",
       "pos": "",
       "ipa": "かいます",
       "vi": "Mua",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "聞きます",
       "pos": "",
       "ipa": "ききます",
       "vi": "Nghe",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "読みます",
       "pos": "",
       "ipa": "よみます",
       "vi": "Đọc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "起きます",
       "pos": "",
       "ipa": "おきます",
       "vi": "Thức dậy",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "寝ます",
       "pos": "",
       "ipa": "ねます",
       "vi": "Ngủ",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "来ます",
       "pos": "",
       "ipa": "きます",
       "vi": "Tới, đến",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "まいにち · まいあさ · まいばん + Vます",
     "items": [
      "**まいあさ、ぎゅうにゅうを のみます。 まいばん、テレビを みます。**",
      "Các từ chỉ thời gian lặp lại (まいにち, まいあさ, まいばん) và いま không đi với に."
     ]
    },
    {
     "t": "note",
     "title": "N1や N2など",
     "items": [
      "**A：なにを たべますか。 B：パンや たまごなどを たべます。**",
      "Liệt kê vài thứ tiêu biểu, ngụ ý còn thứ khác. と liệt kê đủ: パンと たまごを たべます (chỉ hai thứ)."
     ]
    },
    {
     "t": "note",
     "title": "なにも Vません",
     "items": [
      "**A：あさ、なにを たべますか。 B：なにも たべません。**",
      "なにも luôn đi với động từ phủ định: không … gì cả."
     ]
    },
    {
     "t": "note",
     "title": "N(giờ)に V · なんじに おきますか",
     "items": [
      "**A：なんじに おきますか。 B：ろくじはんに おきます。**",
      "Mốc giờ cụ thể + に. Hỏi: なんじに ～ますか."
     ]
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u24-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Bạn hỏi sáng nào em cũng ăn sáng không và ăn gì. Em ăn bánh mì, trứng… và uống sữa.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u24-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Bạn hỏi em mấy giờ dậy, mấy giờ đi ngủ. Em dậy lúc 6 giờ rưỡi, ngủ lúc 11 giờ.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    }
   ]
  },
  {
   "id": "slot-co-u25",
   "kind": "review",
   "title": "🗓 Slot 29 của cô · Bài 3 · ST3: Một ngày thế nào? (2)",
   "goal": "Học đủ nội dung Slot 29 như trên lớp: từ vựng, mẫu câu, hội thoại, thử nói.",
   "minutes": 30,
   "blocks": [
    {
     "t": "note",
     "title": "Slot 29 học gì (theo trang của cô)",
     "items": [
      "チャレンジ5: N1から N2まで V",
      "チャレンジ6: どこ(へ)も いきません",
      "やってみよう ST3: phỏng vấn một ngày của bạn",
      "作文2: 私の1週間 (từ 100 chữ)"
     ]
    },
    {
     "t": "h",
     "text": "📘 ～から～まで · どこへも"
    },
    {
     "t": "vocab",
     "items": [
      {
       "w": "会社",
       "pos": "",
       "ipa": "かいしゃ",
       "vi": "Công ty",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "学校",
       "pos": "",
       "ipa": "がっこう",
       "vi": "Trường học",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "働きます",
       "pos": "",
       "ipa": "はたらきます",
       "vi": "Làm việc",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "勉強します",
       "pos": "",
       "ipa": "べんきょうします",
       "vi": "Học, học bài",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "何も",
       "pos": "",
       "ipa": "なにも",
       "vi": "(+ phủ định) Không… gì cả",
       "ex": "",
       "exVi": ""
      },
      {
       "w": "どこ（へ）も",
       "pos": "",
       "ipa": "どこへも",
       "vi": "(+ phủ định) Không… đâu cả",
       "ex": "",
       "exVi": ""
      }
     ]
    },
    {
     "t": "note",
     "title": "N1から N2まで V",
     "items": [
      "**くじから ごじまで はたらきます。 ごご いちじから さんじまで べんきょうします。**"
     ]
    },
    {
     "t": "note",
     "title": "どこ(へ)も Vません",
     "items": [
      "**A：にちようび、どこへ いきますか。 B：どこへも いきません。**",
      "Giống なにも: どこへも + phủ định = không đi đâu cả."
     ]
    },
    {
     "t": "dialogue",
     "title": "Hội thoại luyện nghe",
     "lines": [
      {
       "who": "A",
       "role": "a",
       "text": "まいあさ なんじに おきますか。",
       "vi": "Mỗi sáng bạn dậy lúc mấy giờ?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "ろくじはんに おきます。",
       "vi": "Mình dậy lúc 6 giờ rưỡi."
      },
      {
       "who": "A",
       "role": "a",
       "text": "あさごはんを たべますか。",
       "vi": "Bạn có ăn sáng không?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "はい。パンや くだものなどを たべます。",
       "vi": "Có. Mình ăn bánh mì, hoa quả…"
      },
      {
       "who": "A",
       "role": "a",
       "text": "がっこうは なんじから なんじまでですか。",
       "vi": "Trường học từ mấy giờ đến mấy giờ?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "ごぜん はちじから ごご さんじまでです。",
       "vi": "Từ 8 giờ sáng đến 3 giờ chiều."
      },
      {
       "who": "A",
       "role": "a",
       "text": "よるは なにを しますか。",
       "vi": "Buổi tối bạn làm gì?"
      },
      {
       "who": "B",
       "role": "b",
       "text": "うちで にほんごを べんきょうします。テレビは みません。",
       "vi": "Mình học tiếng Nhật ở nhà. Mình không xem ti vi."
      }
     ]
    },
    {
     "t": "note",
     "title": "👥 やってみよう · Một ngày của bạn",
     "items": [
      "**Vai A ·**Phỏng vấn bạn: mấy giờ dậy, ăn sáng gì, học hoặc làm từ mấy giờ đến mấy giờ, tối làm gì, mấy giờ ngủ. Ghi lại để so với bài 作文2 của bạn.",
      "**Vai B ·**Trả lời về một ngày thật của em.",
      "Mẫu câu dùng: なんじに おきますか。 · あさごはんは なにを たべますか。 · なんじから なんじまで ～ますか。 · よるは なにを しますか。 · なんじに ねますか。 · なにも ～ません。"
     ]
    },
    {
     "t": "h",
     "text": "📘 私の1週間 (作文2)"
    },
    {
     "t": "p",
     "text": "作文2 “私の1週間” là bài viết từ 100 chữ trở lên về một tuần của em, dùng các mẫu câu Bài 3: giờ + に, ～へ いきます, ～で ～を Vます, ～から ～まで, Vません, ～や ～など. Em lập lịch tuần, dùng khung câu do hệ thống tạo để bắt đầu, rồi tự viết lại; bạn cùng nhóm và giảng viên nhận xét trước buổi trình bày."
    },
    {
     "t": "h",
     "text": "🗣 Thử nói trước (チャレンジ)"
    },
    {
     "t": "p",
     "text": "Đọc tình huống, tự nói thành tiếng (hoặc viết ra) bằng những gì đã biết, rồi mới mở câu mẫu để so. Tên trong câu mẫu thay bằng tên của bạn."
    },
    {
     "t": "giayViet",
     "id": "slotco-u25-noi-1",
     "kieu": "doan",
     "title": "Tình huống 1",
     "de": "Bạn hỏi em làm thêm từ mấy giờ đến mấy giờ. Em làm ở cửa hàng tiện lợi từ 6 giờ đến 10 giờ tối.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    },
    {
     "t": "giayViet",
     "id": "slotco-u25-noi-2",
     "kieu": "doan",
     "title": "Tình huống 2",
     "de": "Bạn hỏi Chủ nhật em đi đâu. Em không đi đâu cả, ở nhà xem ti vi.",
     "goiY": [],
     "mau": [
      {
       "en": "—",
       "vi": ""
      }
     ],
     "dong": 2
    }
   ]
  },
  {
   "id": "slot-co-b3-de-bo-mon",
   "kind": "review",
   "title": "📝 Đề ôn tập bộ môn · Bài 3 + tổng hợp 1–3",
   "goal": "Làm đúng ≥85% đề ôn tập bộ môn trước khi làm bài kiểm tra chính thức.",
   "minutes": 45,
   "blocks": [
    {
     "t": "note",
     "title": "Cách dùng",
     "items": [
      "Kho câu ôn tập (không tính điểm) trên trang của cô, đáp án theo bộ môn.",
      "Đạt ≥85% rồi mới làm bài Kiểm tra chính thức trên trang cô — lần làm đầu là điểm chính thức."
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b3v-1",
     "title": "Từ vựng Bài 3 · phần 1/4",
     "items": [
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Bây giờ",
       "options": [
        "朝（あさ）",
        "午前（ごぜん）",
        "今（いま）",
        "今晩（こんばん）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Buổi sáng / AM",
       "options": [
        "今（いま）",
        "午前（ごぜん）",
        "今晩（こんばん）",
        "毎日（まいにち）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Buổi chiều / PM",
       "options": [
        "今（いま）",
        "今晩（こんばん）",
        "午後（ごご）",
        "毎日（まいにち）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Buổi trưa",
       "options": [
        "朝（あさ）",
        "午前（ごぜん）",
        "昼（ひる）",
        "夜（よる）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Ngân hàng",
       "options": [
        "レストラン",
        "銀行（ぎんこう）",
        "体育館（たいいくかん）",
        "映画館（えいがかん）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Nhà thi đấu / Nhà tập thể dục",
       "options": [
        "美術館（びじゅつかん）",
        "図書館（としょかん）",
        "体育館（たいいくかん）",
        "銀行（ぎんこう）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Thư viện",
       "options": [
        "レストラン",
        "図書館（としょかん）",
        "学校（がっこう）",
        "駅（えき）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Bệnh viện",
       "options": [
        "銀行（ぎんこう）",
        "映画館（えいがかん）",
        "病院（びょういん）",
        "レストラン"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Bưu điện",
       "options": [
        "郵便局（ゆうびんきょく）",
        "会社（かいしゃ）",
        "図書館（としょかん）",
        "レストラン"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Giờ học",
       "options": [
        "会話（かいわ）",
        "授業（じゅぎょう）",
        "テスト",
        "勉強（べんきょう）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Bài kiểm tra",
       "options": [
        "授業（じゅぎょう）",
        "テスト",
        "勉強（べんきょう）",
        "宿題（しゅくだい）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Nghỉ / Ngày nghỉ",
       "options": [
        "スケジュール",
        "約束（やくそく）",
        "用事（ようじ）",
        "休み（やすみ）"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Thời gian / Giờ giấc",
       "options": [
        "時間（じかん）",
        "１年（いちねん）",
        "～時半（～じはん）",
        "～回（～かい）"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: ～ giờ",
       "options": [
        "時間（じかん）",
        "～月（～がつ）",
        "～日（～にち／～か）",
        "～時（～じ）"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: ～ phút",
       "options": [
        "～週間（～しゅうかん）",
        "～回（～かい）",
        "～分（～ふん）",
        "時間（じかん）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: ～ giờ rưỡi",
       "options": [
        "１年（いちねん）",
        "～時（～じ）",
        "～時半（～じはん）",
        "～回（～かい）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Thứ ～",
       "options": [
        "～時（～じ）",
        "～回（～かい）",
        "～か月（～かげつ）",
        "～曜日（～ようび）"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Kế hoạch, lịch",
       "options": [
        "予定（よてい）",
        "スケジュール",
        "休み（やすみ）",
        "約束（やくそく）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Việc làm thêm",
       "options": [
        "料理（りょうり）",
        "旅行（りょこう）",
        "アルバイト",
        "買い物（かいもの）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Trượt tuyết",
       "options": [
        "サッカー",
        "野球（やきゅう）",
        "スキー",
        "テニス"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Bữa tiệc",
       "options": [
        "パーティー",
        "コンサート",
        "（お）祭り（（お）まつり）",
        "試合（しあい）"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Tiệc nướng ngoài trời",
       "options": [
        "コンテスト",
        "バーベキュー",
        "飲み会（のみかい）",
        "花火（はなび）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Pháo hoa",
       "options": [
        "花火（はなび）",
        "（お）祭り（（お）まつり）",
        "イベント",
        "飲み会（のみかい）"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Ngắm hoa anh đào",
       "options": [
        "コンテスト",
        "（お）花見（（お）はなみ）",
        "（お）祭り（（お）まつり）",
        "花火（はなび）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Ở cùng gia đình bản địa",
       "options": [
        "ホームステイ",
        "買い物（かいもの）",
        "読書（どくしょ）",
        "料理（りょうり）"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b3v-2",
     "title": "Từ vựng Bài 3 · phần 2/4",
     "items": [
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Lễ hội",
       "options": [
        "（お）祭り（（お）まつり）",
        "コンテスト",
        "飲み会（のみかい）",
        "花火（はなび）"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Biển",
       "options": [
        "公園（こうえん）",
        "海（うみ）",
        "川（かわ）",
        "山（やま）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Công viên",
       "options": [
        "山（やま）",
        "海（うみ）",
        "町（まち）",
        "公園（こうえん）"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Hoa anh đào",
       "options": [
        "木（き）",
        "雨（あめ）",
        "桜（さくら）",
        "雪（ゆき）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Rượu Nhật",
       "options": [
        "（お）酒（（お）さけ）",
        "紅茶（こうちゃ）",
        "（お）茶（（お）ちゃ）",
        "コーヒー"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Món sushi",
       "options": [
        "パン",
        "お好み焼き（おこのみやき）",
        "カレー",
        "（お）すし"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Xe buýt",
       "options": [
        "飛行機（ひこうき）",
        "地下鉄（ちかてつ）",
        "電車（でんしゃ）",
        "バス"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Cơm hộp",
       "options": [
        "べんとう",
        "カレー",
        "ラーメン",
        "パン"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Du học sinh / Lưu học sinh",
       "options": [
        "学生（がくせい）",
        "先生（せんせい）",
        "高校生（こうこうせい）",
        "留学生（りゅうがくせい）"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: 1 năm",
       "options": [
        "～時（～じ）",
        "１年（いちねん）",
        "～週間（～しゅうかん）",
        "～日（～にち／～か）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Mùa xuân",
       "options": [
        "夏（なつ）",
        "冬（ふゆ）",
        "春（はる）",
        "秋（あき）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Mùa hè",
       "options": [
        "冬（ふゆ）",
        "夏（なつ）",
        "春（はる）",
        "秋（あき）"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Mùa thu",
       "options": [
        "夏（なつ）",
        "冬（ふゆ）",
        "春（はる）",
        "秋（あき）"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Mùa đông",
       "options": [
        "秋（あき）",
        "夏（なつ）",
        "冬（ふゆ）",
        "春（はる）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Tuần lễ vàng",
       "options": [
        "夏休み（なつやすみ）",
        "バレンタインデー",
        "ゴールデンウイーク",
        "週末（しゅうまつ）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Cái gì",
       "options": [
        "だれ",
        "何（なに）",
        "どちら",
        "いつ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Đi",
       "options": [
        "来ます［来る］（きます／くる）",
        "入ります［入る］（はいります）",
        "降ります［降りる］（おります）",
        "行きます［行く］（いきます）"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Về / Trở về",
       "options": [
        "かえります",
        "かえます",
        "いきます",
        "きます"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Uống",
       "options": [
        "ちゅうもんします",
        "たべます",
        "のみます",
        "みます"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Ăn",
       "options": [
        "たべます",
        "かいます",
        "ねます",
        "おきます"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Xem / Nhìn",
       "options": [
        "よみます",
        "みます",
        "べんきょうします",
        "はたらきます"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Làm / Chơi",
       "options": [
        "おきます",
        "します",
        "よみます",
        "ききます"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Hay quá nhỉ!",
       "options": [
        "そうしましょう",
        "いいですよ",
        "いいですね",
        "わかりました"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Ơ! / Hả?",
       "options": [
        "あれ？",
        "えっ",
        "本当だ（ほんとうだ）",
        "そうですか"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn tiếng Nhật đúng với nghĩa: Chà / Wow",
       "options": [
        "えっ",
        "わあ",
        "へえ",
        "本当だ（ほんとうだ）"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b3v-3",
     "title": "Từ vựng Bài 3 · phần 3/4",
     "items": [
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 今（いま）",
       "options": [
        "Hàng ngày",
        "Bây giờ",
        "Buổi tối / Đêm",
        "Buổi sáng / AM"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 午前（ごぜん）",
       "options": [
        "Buổi tối / Đêm",
        "Buổi chiều / PM",
        "Buổi trưa",
        "Buổi sáng / AM"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 午後（ごご）",
       "options": [
        "Buổi chiều / PM",
        "Buổi sáng",
        "Tối nay",
        "Bây giờ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 昼（ひる）",
       "options": [
        "Buổi trưa",
        "Buổi chiều / PM",
        "Buổi sáng",
        "Buổi sáng / AM"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 銀行（ぎんこう）",
       "options": [
        "Ngân hàng",
        "Công ty",
        "Nhà ga",
        "Bảo tàng mỹ thuật"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 体育館（たいいくかん）",
       "options": [
        "Bưu điện",
        "Nhà thi đấu / Nhà tập thể dục",
        "Bệnh viện",
        "Bảo tàng mỹ thuật"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 図書館（としょかん）",
       "options": [
        "Ngân hàng",
        "Thư viện",
        "Nhà hàng",
        "Nhà ga"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 病院（びょういん）",
       "options": [
        "Bệnh viện",
        "Nhà ga",
        "Công ty",
        "Bưu điện"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 郵便局（ゆうびんきょく）",
       "options": [
        "Nhà thi đấu / Nhà tập thể dục",
        "Trường học",
        "Bưu điện",
        "Bảo tàng mỹ thuật"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 授業（じゅぎょう）",
       "options": [
        "Việc học",
        "Giờ học",
        "Bài tập về nhà",
        "Hội thoại"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: テスト",
       "options": [
        "Bài kiểm tra",
        "Hội thoại",
        "Giờ học",
        "Bài tập về nhà"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 休み（やすみ）",
       "options": [
        "Cuối tuần",
        "Dự định / Lịch trình",
        "Nghỉ / Ngày nghỉ",
        "Việc bận"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 時間（じかん）",
       "options": [
        "Tháng ～",
        "～ tuần",
        "Ngày ～",
        "Thời gian / Giờ giấc"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: ～時（～じ）",
       "options": [
        "Ngày ～",
        "～ giờ",
        "Tháng ～",
        "～ phút"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: ～分（～ふん）",
       "options": [
        "～ giờ",
        "～ phút",
        "～ tuần",
        "～ giờ rưỡi"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: ～時半（～じはん）",
       "options": [
        "～ giờ rưỡi",
        "Tháng ～",
        "Ngày ～",
        "1 năm"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: ～曜日（～ようび）",
       "options": [
        "Thứ ～",
        "～ lần",
        "～ tuần",
        "～ tháng"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: スケジュール",
       "options": [
        "Việc bận",
        "Nghỉ / Ngày nghỉ",
        "Kế hoạch, lịch",
        "Cuối tuần"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: アルバイト",
       "options": [
        "Ở cùng gia đình bản địa",
        "Nấu ăn / Món ăn",
        "Du lịch",
        "Việc làm thêm"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: スキー",
       "options": [
        "Bóng đá",
        "Bơi lội",
        "Trượt tuyết",
        "Bóng chày"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: パーティー",
       "options": [
        "Tiệc nướng ngoài trời",
        "Bữa tiệc",
        "Cuộc thi",
        "Bữa nhậu"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: バーベキュー",
       "options": [
        "Buổi hòa nhạc",
        "Trận đấu",
        "Sự kiện",
        "Tiệc nướng ngoài trời"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 花火（はなび）",
       "options": [
        "Bữa nhậu",
        "Cuộc thi",
        "Pháo hoa",
        "Bữa tiệc"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: （お）花見（（お）はなみ）",
       "options": [
        "Trận đấu",
        "Ngắm hoa anh đào",
        "Tiệc nướng ngoài trời",
        "Lễ hội"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: ホームステイ",
       "options": [
        "Nấu ăn / Món ăn",
        "Đọc sách",
        "Ở cùng gia đình bản địa",
        "Mua sắm"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b3v-4",
     "title": "Từ vựng Bài 3 · phần 4/4",
     "items": [
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: （お）祭り（（お）まつり）",
       "options": [
        "Pháo hoa",
        "Bữa nhậu",
        "Cuộc thi",
        "Lễ hội"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 海（うみ）",
       "options": [
        "Núi",
        "Công viên",
        "Sông",
        "Biển"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 公園（こうえん）",
       "options": [
        "Núi",
        "Suối nước nóng",
        "Công viên",
        "Sông"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 桜（さくら）",
       "options": [
        "Mưa",
        "Hoa anh đào",
        "Cây / Gỗ",
        "Hoa"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: （お）酒（（お）さけ）",
       "options": [
        "Bia",
        "Rượu vang",
        "Cà phê",
        "Rượu Nhật"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: （お）すし",
       "options": [
        "Món cà-ri",
        "Cơm",
        "Món sushi",
        "Bánh mì"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: バス",
       "options": [
        "Xe buýt",
        "Tàu điện ngầm",
        "Tàu điện",
        "Máy bay"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: （お）弁当（（お）べんとう）",
       "options": [
        "Cơm",
        "Món cà-ri",
        "Cơm hộp",
        "Bánh xèo Nhật"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 留学生（りゅうがくせい）",
       "options": [
        "Học sinh cấp ba",
        "Sinh viên đại học",
        "Du học sinh / Lưu học sinh",
        "Nhân viên văn phòng"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: １年（いちねん）",
       "options": [
        "Tháng ～",
        "1 năm",
        "～ tuần",
        "Thứ ～"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 春（はる）",
       "options": [
        "Mùa đông",
        "Mùa xuân",
        "Mùa thu",
        "Mùa hè"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 夏（なつ）",
       "options": [
        "Mùa thu",
        "Mùa xuân",
        "Mùa đông",
        "Mùa hè"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 秋（あき）",
       "options": [
        "Mùa đông",
        "Mùa xuân",
        "Mùa thu",
        "Mùa hè"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 冬（ふゆ）",
       "options": [
        "Mùa đông",
        "Mùa thu",
        "Mùa hè",
        "Mùa xuân"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: ゴールデンウイーク",
       "options": [
        "Cuối tuần",
        "Ngày lễ tình nhân",
        "Giáng sinh",
        "Tuần lễ vàng"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 何（なに）",
       "options": [
        "Ai",
        "Ở đâu / Phía nào",
        "Khi nào",
        "Cái gì"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 行きます［行く］（いきます）",
       "options": [
        "Đi ra ngoài",
        "Xuống xe / Xuống tàu",
        "Tới / Đến",
        "Đi"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 帰ります［帰る］（かえります）",
       "options": [
        "Đi ra ngoài",
        "Về / Trở về",
        "Vào",
        "Đi"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 飲みます［飲む］（のみます）",
       "options": [
        "Uống",
        "Ăn",
        "Nấu ăn",
        "Gọi món / Đặt hàng"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 食べます［食べる］（たべます）",
       "options": [
        "Ăn",
        "Uống",
        "Nấu ăn",
        "Gọi món / Đặt hàng"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: 見ます［見る］（みます）",
       "options": [
        "Học",
        "Xem / Nhìn",
        "Nghe / Hỏi",
        "Đọc"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: します［する］",
       "options": [
        "Viết",
        "Làm / Chơi",
        "Đọc",
        "Xem / Nhìn"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: いいですね",
       "options": [
        "Hay quá nhỉ!",
        "Được đấy",
        "Tôi hiểu rồi",
        "Làm như thế đi"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: えっ",
       "options": [
        "Chà / Wow",
        "Ơ! / Hả?",
        "Đúng thật!",
        "Oa!"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn nghĩa tiếng Việt đúng của từ: へえ",
       "options": [
        "Đúng thật!",
        "Ơ? Gì vậy nhỉ?",
        "Chà / Wow",
        "Ơ! / Hả?"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b3g-1",
     "title": "Mẫu câu Bài 3 · phần 1/2",
     "items": [
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: ゆうびんきょくは ごぜん８じ４５ふん（　）ごご５じ（　）です。",
       "options": [
        "から／に",
        "から／まで",
        "まで／から",
        "に／まで"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: こうえん（　）いきます。",
       "options": [
        "へ",
        "で",
        "が",
        "を"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: こうえん（　）バーベキューをします。",
       "options": [
        "に",
        "へ",
        "で",
        "を"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: よこはまで はなび（　）みます。",
       "options": [
        "で",
        "に",
        "へ",
        "を"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：まいにち、なんじ（　）かいしゃへいきますか。　B：８じ（　）いきます。",
       "options": [
        "に／に",
        "(không điền)／に",
        "に／(không điền)",
        "(không điền)／(không điền)"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: まいあさ（　）ぎゅうにゅうをのみます。",
       "options": [
        "を",
        "で",
        "に",
        "(không điền)"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: わたしはあさ、なに（　）たべません。",
       "options": [
        "を",
        "や",
        "へ",
        "も"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: パン（　）たまごなどをたべます。",
       "options": [
        "で",
        "も",
        "や",
        "に"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：どこへいきますか。　B：どこ（　）いきません。",
       "options": [
        "も",
        "へも",
        "へ",
        "をも"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: きっさてん（　）コーヒー（　）のみます。",
       "options": [
        "へ／を",
        "で／を",
        "で／で",
        "を／で"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：くにへかえりますか。　B：いいえ、（　　）。",
       "options": [
        "かえりません",
        "かえりませんか",
        "かえります",
        "かえりじゃありません"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：まいあさ、なにをたべますか。　B：（　　）。",
       "options": [
        "はい、たべます",
        "いいえ、たべません",
        "パンをたべます",
        "なにもたべます"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：おさけをのみますか。　B：はい、（　　）。",
       "options": [
        "のみますか",
        "のみます",
        "おさけです",
        "のみません"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：やすみは（　　）ですか。　B：すいようびです。",
       "options": [
        "だれ",
        "どこ",
        "いつ",
        "なに"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：３がつ２５にちは はなみです。　B：（　　）をしますか。",
       "options": [
        "なに",
        "どこ",
        "いつ",
        "なんじ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：パクさんは ごご、（　　）へいきますか。　B：としょかんへいきます。",
       "options": [
        "いつ",
        "どこ",
        "なんじ",
        "なに"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：なつやすみ、りょこうをしますか。　B：いいえ、（　　）。",
       "options": [
        "りょこうではありません",
        "りょこうじゃありません",
        "りょこうをします",
        "りょこうをしません"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：（　　）おきますか。　B：７じにおきます。",
       "options": [
        "なにに",
        "なんじに",
        "なんじから",
        "なんじ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：まいにち、なんじから なんじまで はたらきますか。　B：（　　）。",
       "options": [
        "９じまで６じから はたらきます",
        "９じから６じまで はたらきます",
        "はい、はたらきます",
        "９じに はたらきます"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：あさごはんをたべますか。　B：いいえ、わたしはあさ、（　　）。",
       "options": [
        "なにもたべません",
        "なにもたべます",
        "なにをたべません",
        "どこもたべません"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn đáp án đúng điền vào chỗ trống: A：５がつ２１にちは りゅうがくせいパーティーです。　B：（　　）",
       "options": [
        "パーティー？いいですね。なにをしますか。",
        "パーティー？どこへもいきません。",
        "はい、パーティーをのみます。",
        "いいえ、パーティーじゃありません。"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Việt phù hợp với câu sau: まいばん、テレビをみます。",
       "options": [
        "Mỗi tối, tôi xem tivi.",
        "Mỗi sáng, tôi xem tivi.",
        "Tối nay, tôi xem tivi.",
        "Mỗi tối, tôi không xem tivi."
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Nhật phù hợp với câu sau: Tôi học từ 9 giờ đến 12 giờ.",
       "options": [
        "９じから１２じまで べんきょうします。",
        "９じに１２じまで べんきょうします。",
        "９じから１２じに べんきょうします。",
        "９じまで１２じから べんきょうします。"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Việt phù hợp với câu sau: どこへもいきません。うちでインターネットをします。",
       "options": [
        "Bạn đi đâu? Tôi dùng Internet ở nhà.",
        "Tôi đi đâu đó. Tôi dùng Internet ở nhà.",
        "Tôi không đi đâu cả. Tôi về nhà dùng Internet.",
        "Tôi không đi đâu cả. Tôi dùng Internet ở nhà."
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Nhật phù hợp với câu sau: Ở công viên, tôi ăn cơm hộp.",
       "options": [
        "こうえんに おべんとうをたべます。",
        "こうえんを おべんとうでたべます。",
        "こうえんで おべんとうをたべます。",
        "こうえんへ おべんとうをたべます。"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-b3g-2",
     "title": "Mẫu câu Bài 3 · phần 2/2",
     "items": [
      {
       "q": "Chọn câu tiếng Việt phù hợp với câu sau: きょうは なんようびですか。",
       "options": [
        "Hôm nay là tháng mấy?",
        "Bây giờ là mấy giờ?",
        "Hôm nay là thứ mấy?",
        "Hôm nay là ngày mấy?"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Nhật phù hợp với câu sau: Tôi đi Hokkaido. Ở Hokkaido tôi trượt tuyết.",
       "options": [
        "ほっかいどうへいきます。ほっかいどうを スキーをします。",
        "ほっかいどうでいきます。ほっかいどうへ スキーをします。",
        "ほっかいどうへいきます。ほっかいどうで スキーをします。",
        "ほっかいどうをいきます。ほっかいどうで スキーをします。"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn câu tiếng Việt phù hợp với câu sau: パンや たまごなどを たべます。",
       "options": [
        "Tôi ăn bánh mì hay trứng?",
        "Tôi chỉ ăn bánh mì và trứng.",
        "Tôi không ăn bánh mì và trứng.",
        "Tôi ăn bánh mì, trứng, v.v."
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của giờ: 4:00",
       "options": [
        "よっじ",
        "しじ",
        "よんじ",
        "よじ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của giờ: 9:30",
       "options": [
        "くじはんぶん",
        "くじはん",
        "ここのじはん",
        "きゅうじはん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-kj-1",
     "title": "Chữ Hán Bài 1–3 · phần 1/4",
     "items": [
      {
       "q": "Chọn chữ Hán đúng cho từ: みなみ",
       "options": [
        "南",
        "西",
        "商",
        "北"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 私",
       "options": [
        "あなた",
        "わたし",
        "わし",
        "わたくしい"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 日本人",
       "options": [
        "にっぽんひと",
        "にほんにん",
        "にほんじん",
        "にほんびと"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: あのひと",
       "options": [
        "あの入",
        "あの大",
        "あの八",
        "あの人"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 三人",
       "options": [
        "みっつにん",
        "さんじん",
        "さんにん",
        "みにん"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: にさい",
       "options": [
        "２木",
        "２寸",
        "２才",
        "２オ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: ８才",
       "options": [
        "はっさい",
        "やっさい",
        "はちさい",
        "はっせい"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 何才",
       "options": [
        "なにさい",
        "なんさい",
        "なんせい",
        "いくさい"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: だいがく",
       "options": [
        "大学校",
        "大字",
        "太学",
        "大学"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 学生",
       "options": [
        "がっせい",
        "がくせい",
        "がくしょう",
        "がくいき"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: せんせい",
       "options": [
        "先性",
        "失生",
        "洗生",
        "先生"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 学校",
       "options": [
        "がくこう",
        "がっこ",
        "がっこう",
        "がくごう"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 十日 (ngày mùng 10)",
       "options": [
        "じゅうにち",
        "とおにち",
        "とうか",
        "とおか"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: じゅういちにち",
       "options": [
        "11目",
        "11日",
        "11白",
        "11月"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: にほん",
       "options": [
        "白本",
        "目本",
        "日本",
        "日木"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: ほん",
       "options": [
        "体",
        "本",
        "休",
        "木"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 日本語",
       "options": [
        "にほんがく",
        "にほんご",
        "にほんこ",
        "にっぽんご"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: ベトナムご",
       "options": [
        "ベトナム話",
        "ベトナム吾",
        "ベトナム誤",
        "ベトナム語"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 一日 (ngày mùng 1)",
       "options": [
        "いちにち",
        "いっか",
        "ついたち",
        "ひとひ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: ひとり",
       "options": [
        "二人",
        "一大",
        "一入",
        "一人"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 一つ",
       "options": [
        "ひとつ",
        "ひとっつ",
        "いちつ",
        "いっつ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: ふつか",
       "options": [
        "二目",
        "三日",
        "二日",
        "二月"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 二つ",
       "options": [
        "ふたつ",
        "ふたっつ",
        "につ",
        "ふつ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 二人",
       "options": [
        "にじん",
        "ふたり",
        "ふたにん",
        "ににん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: みっか",
       "options": [
        "二日",
        "三月",
        "三日",
        "三目"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-kj-2",
     "title": "Chữ Hán Bài 1–3 · phần 2/4",
     "items": [
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 三つ",
       "options": [
        "みっか",
        "みっつ",
        "みつ",
        "さんつ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 四日",
       "options": [
        "よか",
        "よっか",
        "しにち",
        "よんにち"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: よにん",
       "options": [
        "四入",
        "四人",
        "四大",
        "西人"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 四つ",
       "options": [
        "よつか",
        "しつ",
        "よんつ",
        "よっつ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: いつか",
       "options": [
        "五日",
        "五目",
        "互日",
        "五月"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 五つ",
       "options": [
        "いつか",
        "ごっつ",
        "いつつ",
        "ごつ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 六日",
       "options": [
        "むいにち",
        "むっか",
        "ろくにち",
        "むいか"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: むっつ",
       "options": [
        "穴つ",
        "大つ",
        "六日",
        "六つ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 七日",
       "options": [
        "なのにち",
        "なのか",
        "ななか",
        "しちにち"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: ななつ",
       "options": [
        "十つ",
        "匕つ",
        "七日",
        "七つ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 八日",
       "options": [
        "やっか",
        "はちにち",
        "よっか",
        "ようか"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: やっつ",
       "options": [
        "人つ",
        "入つ",
        "八日",
        "八つ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 九日",
       "options": [
        "ここのか",
        "くにち",
        "きゅうにち",
        "ここのつ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: ここのつ",
       "options": [
        "九日",
        "力つ",
        "九つ",
        "丸つ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: とお",
       "options": [
        "十",
        "千",
        "干",
        "土"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 二百",
       "options": [
        "ふたひゃく",
        "にぴゃく",
        "にびゃく",
        "にひゃく"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: さんびゃく",
       "options": [
        "三首",
        "三白",
        "三百",
        "三千"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 六百",
       "options": [
        "ろくびゃく",
        "ろっぴゃく",
        "ろくひゃく",
        "ろっひゃく"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 八百",
       "options": [
        "はっぴゃく",
        "はちひゃく",
        "はちびゃく",
        "やっぴゃく"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: せん",
       "options": [
        "十",
        "千",
        "干",
        "于"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 三千",
       "options": [
        "さんぜん",
        "さんぜ",
        "さんせん",
        "みせん"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 八千",
       "options": [
        "はっせん",
        "やっせん",
        "はちせん",
        "はっぜん"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: いちまん",
       "options": [
        "一方",
        "一刀",
        "一万",
        "一万円"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: えん",
       "options": [
        "円",
        "丹",
        "冊",
        "内"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 一月 (tháng Một)",
       "options": [
        "いちがつ",
        "いちげつ",
        "いっがつ",
        "いちつき"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-kj-3",
     "title": "Chữ Hán Bài 1–3 · phần 3/4",
     "items": [
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 四月",
       "options": [
        "よがつ",
        "しげつ",
        "しがつ",
        "よんがつ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: しちがつ",
       "options": [
        "七日",
        "七目",
        "匕月",
        "七月"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 十二月",
       "options": [
        "じゅうふたがつ",
        "じゅうにがつ",
        "じゅうにげつ",
        "じゅにがつ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 月よう日",
       "options": [
        "げっようび",
        "がつようび",
        "げつようび",
        "つきようび"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: つき",
       "options": [
        "月",
        "日",
        "目",
        "用"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 火よう日",
       "options": [
        "けようび",
        "かよび",
        "かようび",
        "ひようび"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: ひ",
       "options": [
        "火",
        "灯",
        "大",
        "水"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: すいようび",
       "options": [
        "永よう日",
        "水よう日",
        "氷よう日",
        "木よう日"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: みず",
       "options": [
        "木",
        "水",
        "永",
        "氷"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 木よう日",
       "options": [
        "きようび",
        "もっようび",
        "ぼくようび",
        "もくようび"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 木 (cây)",
       "options": [
        "ほん",
        "き",
        "こ",
        "もく"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: きんようび",
       "options": [
        "金よう日",
        "金よう目",
        "土よう日",
        "全よう日"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: かね",
       "options": [
        "会",
        "今",
        "金",
        "全"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 土よう日",
       "options": [
        "どよび",
        "つちようび",
        "とようび",
        "どようび"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 土 (đất)",
       "options": [
        "ち",
        "と",
        "つち",
        "ど"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: にちようび",
       "options": [
        "日躍日",
        "日曜日",
        "目曜日",
        "日曜目"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 何月",
       "options": [
        "なんげつ",
        "なんがつ",
        "なにがつ",
        "なにつき"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: なんにち",
       "options": [
        "何日",
        "荷日",
        "何目",
        "河日"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 何人",
       "options": [
        "なんにん",
        "なんひと",
        "なににん",
        "なんじん"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: なんようび",
       "options": [
        "何曜月",
        "何躍日",
        "河曜日",
        "何曜日"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: なに",
       "options": [
        "向",
        "荷",
        "何",
        "河"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: なんねん",
       "options": [
        "何午",
        "何手",
        "何牛",
        "何年"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 四時",
       "options": [
        "よじ",
        "よんじ",
        "よっじ",
        "しじ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 九時",
       "options": [
        "くじ",
        "ここのじ",
        "くうじ",
        "きゅうじ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: なんじ",
       "options": [
        "何時",
        "何持",
        "何特",
        "何詩"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-kj-4",
     "title": "Chữ Hán Bài 1–3 · phần 4/4",
     "items": [
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 時間",
       "options": [
        "じあいだ",
        "じかん",
        "ときかん",
        "じがん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: さんじかん",
       "options": [
        "三時問",
        "三時門",
        "三持間",
        "三時間"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 何時間",
       "options": [
        "なんじかん",
        "なんときかん",
        "なにじかん",
        "なんじがん"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 一分",
       "options": [
        "いちぶん",
        "いっぶん",
        "いちふん",
        "いっぷん"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn chữ Hán đúng cho từ: ろっぷん",
       "options": [
        "六今",
        "六公",
        "六分",
        "六兮"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Chọn cách đọc đúng của chữ Hán: 分かります",
       "options": [
        "ぶかります",
        "わけります",
        "わかります",
        "ふんかります"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-final-1",
     "title": "Tổng hợp Bài 1–3 · phần 1/3",
     "items": [
      {
       "q": "Penは日本語（ ）何ですか。",
       "options": [
        "で",
        "に",
        "から",
        "の"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：TEAは日本語で（ ）ですか。\nB：おちゃです。",
       "options": [
        "なに",
        "なん",
        "いつ",
        "どこ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "これはドイツ（ ）ビールです。",
       "options": [
        "から",
        "まで",
        "の",
        "を"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "ケーキ（ ）２つ（ ）こうちゃ（ ）２つください。",
       "options": [
        "を／の／を",
        "を／と／を",
        "は／と／を",
        "は／と／は"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "ケーキ（ ）３つ（ ）ください。",
       "options": [
        "を／（không điền）",
        "（không điền）／を",
        "の／（không điền）",
        "の／を"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：ほんやは どこですか。\nB：（ ）です。",
       "options": [
        "あそこ",
        "あれ",
        "あの",
        "あの人"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：ほんやは（ ）ですか。\nB：ここです。",
       "options": [
        "いつ",
        "なん",
        "どこ",
        "だれ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "（ ）ズボンをください。",
       "options": [
        "これ",
        "この",
        "ここ",
        "こちら"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：このペンはいくらですか。\nB：（ ）は100円です。",
       "options": [
        "これ",
        "ここ",
        "この"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：これはどこのワインですか。\nB：（ ）です。",
       "options": [
        "イタリア",
        "イタリアの",
        "私",
        "私の"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：これは（ ）のワインですか。\nB：フランスのです。",
       "options": [
        "だれ",
        "いつ",
        "なん",
        "どこ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：これはなんのりょうりですか。\nB：（ ）のりょうりです。",
       "options": [
        "本",
        "私",
        "にく",
        "くに"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：これはだれのワインですか。\nB：（ ）のです。",
       "options": [
        "せんせい",
        "フランス",
        "くだもの",
        "イタリア"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：あれは何ですか。\nB：（ ）はとけいです。",
       "options": [
        "これ",
        "それ",
        "あれ",
        "あそこ"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：このズボンは（ ）ですか。\nB：200ドルです。",
       "options": [
        "いつ",
        "なん",
        "どこ",
        "いくら"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：きっさてんは（ ）ですか。\nB：２かいです。",
       "options": [
        "どちら",
        "なん",
        "だれ",
        "いくら"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "（ ）。ごちゅうもんをどうぞ。",
       "options": [
        "ありがとうございました",
        "おねがいします",
        "こちらこそ",
        "いらっしゃいませ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "（ ）はいくらですか。",
       "options": [
        "トイレ",
        "てんいん",
        "ぶたにく"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "そこは（ ）やです。",
       "options": [
        "くつ",
        "ドイツ",
        "日本"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "これは（ ）語です。",
       "options": [
        "オーストラリア",
        "アメリカ",
        "ドイツ",
        "日本語"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "あそこは（ ）です。",
       "options": [
        "カメラ",
        "みず",
        "かばん",
        "スーパー"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "（ ）はにくのりょうりです。",
       "options": [
        "とんかつ",
        "やさい",
        "くだもの",
        "こうちゃ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "コーヒーを（ ）ください。",
       "options": [
        "いっつ",
        "いつつ",
        "いつか",
        "ごつ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：すみません。（ ）。\nB：はい。",
       "options": [
        "ごちゅうもんをおねがいします",
        "ありがとうございます",
        "いらっしゃいませ"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：（ ）はどこですか。\nB：あそこです。",
       "options": [
        "エスカレーター",
        "タイ",
        "ロシア"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-final-2",
     "title": "Tổng hợp Bài 1–3 · phần 2/3",
     "items": [
      {
       "q": "学校は月曜日（ ）土曜日（ ）です。",
       "options": [
        "から／まで",
        "まで／から",
        "に／まで",
        "に／から"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "こうえん（ ）いきます。",
       "options": [
        "で",
        "へ"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "まいあさ（ ）ごはんをたべます。",
       "options": [
        "に",
        "から",
        "まで",
        "（không điền）"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "デパート（ ）くつをかいます。",
       "options": [
        "で",
        "（không điền）",
        "を",
        "に"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "よこはまで はなび（ ）みます。",
       "options": [
        "を",
        "で",
        "に",
        "は"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "まいにち、なんじ（ ）学校へいきますか。",
       "options": [
        "に",
        "から",
        "まで"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "まいあさ（ ）しんぶんをよみます。",
       "options": [
        "に",
        "から",
        "まで",
        "（không điền）"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：まいあさ、なにをたべますか。\nB：なに（ ）たべません。",
       "options": [
        "を",
        "も",
        "は",
        "に"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "日曜日、どこ（ ）いきません。",
       "options": [
        "へ",
        "へも",
        "に",
        "を"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "私はごはん（ ）さかななどをたべます。",
       "options": [
        "と",
        "の",
        "や",
        "で"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "なつやすみ、くにへ（ ）。",
       "options": [
        "きます",
        "かえります",
        "ねます"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：なつやすみ、りょこうをしますか。\nB：いいえ、（ ）。",
       "options": [
        "いきます",
        "いきません",
        "いきますせん",
        "いきましせん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：まいばん、何をべんきょうしますか。\nB：（ ）。",
       "options": [
        "はい、べんきょうします",
        "いいえ、日本語をべんきょうします",
        "日本語をべんきょうします",
        "はい、日本語をべんきょうします"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "土曜日、どこも（ ）。",
       "options": [
        "いきます",
        "きます",
        "いきません",
        "きません"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "やすみは（ ）ですか。",
       "options": [
        "いつ",
        "なん",
        "なに",
        "いくら"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "まいばん、インタネットを（ ）。",
       "options": [
        "いきます",
        "みます",
        "きます",
        "します"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "日曜日、（ ）をします。",
       "options": [
        "はなび",
        "さくら",
        "おはなみ",
        "インフォメーション"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "かいしゃ（ ）はたらきます。",
       "options": [
        "で",
        "を",
        "に"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "おんがくを（ ）。",
       "options": [
        "ききます",
        "みます",
        "のみます",
        "ねます"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "あさ、６じ（ ）おきます。",
       "options": [
        "に",
        "から",
        "まで"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "おさけを（ ）。",
       "options": [
        "たべます",
        "のみます",
        "ねます",
        "おきます"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "学校で日本語を（ ）。",
       "options": [
        "かいます",
        "します",
        "べんきょうします",
        "きます"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "はる",
        "あき",
        "なつ",
        "うみ"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "くだもの",
        "ぎゅうにゅう",
        "たまご",
        "ごはん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "ひる",
        "ふゆ",
        "あさ",
        "よる"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    },
    {
     "t": "mcq",
     "id": "slotco-final-3",
     "title": "Tổng hợp Bài 1–3 · phần 3/3",
     "items": [
      {
       "q": "Tìm 1 từ khác loại với những từ còn lại.",
       "options": [
        "いきます",
        "かえります",
        "きます",
        "みます"
       ],
       "correct": 3,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "（ ）にねます。",
       "options": [
        "きゅうじ",
        "くじ",
        "くじばん",
        "きゅうじはん"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "日本語のじゅぎょうは（ ）からです。（7:20）",
       "options": [
        "しちじにじゅうふん",
        "しちじにじゅうぷん",
        "しちじにじゅっぷん",
        "ななじにじゅうふん"
       ],
       "correct": 2,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "A：なつやすみ、うみへいきます。\nB：（ ）。",
       "options": [
        "いいです",
        "いいですね",
        "そうですね"
       ],
       "correct": 1,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      },
      {
       "q": "CDを（ ）。",
       "options": [
        "ききます",
        "みます",
        "します",
        "かえります"
       ],
       "correct": 0,
       "why": "Đáp án theo đề ôn tập của bộ môn (trang MyNihongo của cô)."
      }
     ]
    }
   ]
  }
 ]
};
