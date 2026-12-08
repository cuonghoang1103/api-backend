// Kịch bản video hướng dẫn trò chơi CT Language — mỗi trò × mỗi ngôn ngữ.
// doc = lời đọc (giọng cuong8 — CHỈ chữ Việt/La-tinh, không kana/Hán); chu = phụ đề; viDu = thẻ ví dụ (được có chữ Nhật/Trung).
const TEN = { ja: 'tiếng Nhật', zh: 'tiếng Trung', en: 'tiếng Anh' };

export const TRO = {
  'canh-troi': { ten: 'Gấu Canh Trời', mau: '#e2553f' },
  'viet-tay': { ten: 'Gấu Thư Pháp', mau: '#6b4fd8' },
  'cau-chu': { ten: 'Gấu Câu Chữ', mau: '#1c63c9' },
  'bep-gau': { ten: 'Bếp Gấu Bận Rộn', mau: '#e08a1e' },
  'chay-ghep-cau': { ten: 'Gấu Chạy Ghép Câu', mau: '#18a058' },
  'tai-thinh': { ten: 'Gấu Tai Thính', mau: '#e2553f' },
};

export function kichBan(ma, nn) {
  const t = TEN[nn];
  switch (ma) {
    case 'canh-troi': return {
      phuDe: nn === 'ja' ? 'Gõ romaji để hạ chữ rơi' : nn === 'zh' ? 'Gõ pinyin để hạ chữ rơi' : 'Gõ đúng chính tả để hạ chữ rơi',
      doan: [
        { doc: nn === 'en'
            ? 'Đây là Gấu Canh Trời. Nghĩa tiếng Việt rơi xuống, hạ nó trước khi chạm đất.'
            : `Đây là Gấu Canh Trời. Chữ ${t} rơi xuống, hạ nó trước khi chạm đất.`,
          chu: 'Chữ rơi từ trời xuống — hạ nó trước khi chạm đất!', viTri: 'giua' },
        nn === 'ja'
          ? { doc: 'Cách hạ: gõ cách đọc bằng chữ La-tinh, gọi là romaji.',
              chu: 'Gõ cách đọc bằng chữ La-tinh (romaji) trên bàn phím', viTri: 'giua', vung: 'banPhim' }
          : nn === 'zh'
            ? { doc: 'Cách hạ: gõ pinyin của chữ, không cần dấu thanh.',
                chu: 'Gõ PINYIN của chữ trên bàn phím — không cần dấu thanh', viTri: 'giua', vung: 'banPhim' }
            : { doc: 'Gấu đọc rõ từ tiếng Anh, bạn gõ đúng chính tả.',
                chu: 'Nghe Gấu đọc, gõ đúng CHÍNH TẢ từ tiếng Anh', viTri: 'giua', vung: 'banPhim' },
        nn === 'ja'
          ? { doc: 'Ví dụ chữ thể đọc là tai, bạn gõ tê, a, i là chữ nổ tung.', chu: 'Ví dụ: 体 đọc たい ⇒ gõ t · a · i', viTri: 'giua', viDu: '体  =  たい  ⇒  gõ  tai' }
          : nn === 'zh'
            ? { doc: 'Ví dụ hai chữ học tập, gõ đúng các chữ cái pinyin là chữ nổ tung.', chu: 'Ví dụ: 学习 (xuéxí) ⇒ gõ x u e x i', viTri: 'giua', viDu: '学习  =  xuéxí  ⇒  gõ  xuexi' }
            : { doc: 'Ví dụ chữ con mèo, nghe đọc cat, bạn gõ xê, a, tê là nổ tung.', chu: 'Ví dụ: thấy "con mèo", nghe "cat" ⇒ gõ c · a · t', viTri: 'giua', viDu: 'con mèo  ⇒  gõ  cat' },
        { doc: 'Gõ đúng chữ cái đầu, phím tiếp theo sáng lên chỉ đường.',
          chu: 'Gõ đúng chữ cái đầu ⇒ chữ được khoá, phím kế tiếp sáng lên', viTri: 'giua', vung: 'oGo' },
        { doc: 'Chạm đất là mất một tim. Quên thì bấm bóng đèn xem đáp án.',
          chu: 'Chạm đất = mất 1 tim ❤️ · Quên? Bấm 💡 xem đáp án', viTri: 'giua', vung: 'tim+den' },
        { doc: 'Hạ liền tay được combo. Bấm Chơi thử ngay nhé!', chu: 'Hạ liền tay = cộng combo 🔥 Bấm Chơi để thử ngay!', viTri: 'giua' },
      ],
    };
    case 'viet-tay': return {
      phuDe: nn === 'en' ? 'Viết tay từ tiếng Anh để hạ chữ' : 'Viết tay chữ để hạ chữ rơi',
      doan: [
        { doc: nn === 'en'
            ? 'Đây là Gấu Thư Pháp. Nghĩa tiếng Việt trôi chậm từ trời xuống, bạn phải viết từ tiếng Anh trước khi nó chạm đất.'
            : `Đây là Gấu Thư Pháp. Chữ ${t} trôi chậm từ trời xuống, bạn phải viết lại nó trước khi chạm đất.`,
          chu: nn === 'en' ? 'Nghĩa trôi xuống — viết từ tiếng Anh trước khi chạm đất!' : 'Chữ trôi xuống — viết lại nó trước khi chạm đất!', viTri: 'giua' },
        { doc: 'Dùng ngón tay hoặc bút, viết vào ô lớn ở nửa dưới màn hình.', chu: 'Viết vào ô ở nửa dưới màn hình (ngón tay hoặc bút)', viTri: 'giua', vung: 'oViet' },
        nn === 'en'
          ? { doc: 'Ví dụ nghĩa là con mèo, Gấu đọc cat, bạn viết tay chữ cat. Máy nhận ra đúng là chữ tự hạ.', chu: 'Ví dụ: "con mèo" ⇒ viết cat — máy nhận ra là chữ tự hạ', viTri: 'giua', viDu: 'con mèo  ⇒  viết  cat' }
          : { doc: 'Ví dụ chữ người chỉ có hai nét. Viết xong, máy nhận ra đúng là chữ tự hạ.', chu: `Ví dụ: 人 chỉ có 2 nét — máy nhận ra là chữ tự hạ`, viTri: 'giua', viDu: nn === 'ja' ? '人 (ひと)  =  2 nét' : '人 (rén)  =  2 nét' },
        { doc: nn === 'en'
            ? 'Không nhớ cách viết thì bấm bóng đèn, từ mẫu hiện mờ để bạn viết theo.'
            : 'Từ nhiều chữ thì viết lần lượt từng chữ. Không nhớ thì bấm bóng đèn, chữ mẫu hiện mờ để bạn tô theo.',
          chu: nn === 'en' ? 'Quên? Bấm 💡 — từ mẫu hiện mờ để viết theo' : 'Nhiều chữ? Viết lần lượt · Quên? 💡 hiện chữ mẫu mờ để tô', viTri: 'giua', vung: 'congCu' },
        { doc: 'Chữ chạm đất là mất một tim. Viết xong sớm được thêm điểm. Bấm Chơi và thử ngay nhé!', chu: 'Chạm đất = mất 1 tim ❤️ · Viết sớm = thêm điểm. Bấm Chơi!', viTri: 'giua', vung: 'tim' },
      ],
    };
    case 'cau-chu': return {
      phuDe: 'Chạm đúng con cá mang chữ',
      doan: [
        { doc: `Đây là Gấu Câu Chữ. Dưới hồ có nhiều con cá, mỗi con mang một từ ${t}.`, chu: `Mỗi con cá mang một từ ${t}`, viTri: 'tren', vung: 'ho' },
        { doc: 'Thẻ đề phía trên cho bạn nghĩa tiếng Việt. Hãy tìm con cá mang đúng từ có nghĩa đó.', chu: 'Thẻ đề cho NGHĨA tiếng Việt — tìm cá mang đúng từ', viTri: 'duoi', vung: 'de' },
        { doc: nn === 'en' ? 'Ví dụ đề là con mèo, bạn chạm vào con cá mang chữ cat. Gấu thả câu, giật cá lên giỏ.'
            : nn === 'ja' ? 'Ví dụ đề là con mèo, bạn chạm vào con cá mang chữ neko. Gấu thả câu, giật cá lên giỏ.'
              : 'Ví dụ đề là con mèo, bạn chạm vào con cá mang chữ mèo trong tiếng Trung. Gấu thả câu, giật cá lên giỏ.',
          chu: 'Chạm vào con cá đúng — Gấu thả câu, cá vào giỏ!', viTri: 'tren', viDu: nn === 'ja' ? 'con mèo  ⇒  chạm cá  ねこ' : nn === 'zh' ? 'con mèo  ⇒  chạm cá  猫' : 'con mèo  ⇒  chạm cá  cat' },
        { doc: 'Chạm nhầm cá là mất lượt, Gấu chỉ con đúng cho bạn xem. Cá vàng là từ khó, được nhiều điểm hơn.', chu: 'Nhầm cá = mất lượt (Gấu chỉ con đúng) · Cá vàng = từ khó, nhiều điểm', viTri: 'tren' },
        { doc: 'Bấm loa để nghe phát âm của đề. Giờ bấm Chơi và câu thử nhé!', chu: 'Bấm 🔊 để nghe phát âm. Bấm Chơi và câu thử nhé!', viTri: 'duoi', vung: 'de' },
      ],
    };
    case 'bep-gau': return {
      phuDe: 'Nghe khách gọi món, đặt đúng món',
      doan: [
        { doc: `Đây là Bếp Gấu Bận Rộn. Khách vào quán và gọi món bằng ${t}.`, chu: `Khách vào quán, gọi món bằng ${t}`, viTri: 'duoi', vung: 'khach' },
        { doc: 'Đọc bong bóng, nghe khách nói, rồi kéo thẻ món đúng vào khay, hoặc chạm vào thẻ cho nhanh.', chu: 'Kéo thẻ món đúng vào khay (hoặc chạm thẻ)', viTri: 'tren', vung: 'the' },
        { doc: nn === 'en' ? 'Ví dụ khách gọi noodles, bạn đặt thẻ bát mì.' : nn === 'ja' ? 'Ví dụ khách gọi ra-men, bạn đặt thẻ bát mì.' : 'Ví dụ khách gọi mì, bạn đặt thẻ bát mì.',
          chu: 'Khách gọi món nào, đặt đúng thẻ món đó', viTri: 'tren', viDu: nn === 'ja' ? 'ラーメン  ⇒  đặt thẻ 🍜' : nn === 'zh' ? '面 (miàn)  ⇒  đặt thẻ 🍜' : 'noodles  ⇒  đặt thẻ 🍜' },
        { doc: 'Thanh trên đầu khách là kiên nhẫn. Đặt sai thì khách bực. Hết kiên nhẫn, khách bỏ đi và bạn mất một tim.', chu: 'Thanh trên đầu khách = kiên nhẫn · Khách bỏ đi = mất 1 tim', viTri: 'duoi', vung: 'khach' },
        { doc: 'Chặng sau khách gọi nhiều món kèm số lượng. Bấm Chơi và mở quán thôi!', chu: 'Chặng sau: gọi nhiều món + số lượng. Bấm Chơi và mở quán!', viTri: 'duoi' },
      ],
    };
    case 'chay-ghep-cau': return {
      phuDe: 'Ăn từng mảnh để ghép câu',
      doan: [
        { doc: `Đây là Gấu Chạy Ghép Câu. Trên đầu là nghĩa tiếng Việt, bạn ghép câu ${t} đúng nghĩa đó.`, chu: `Trên đầu là NGHĨA của câu — ghép câu ${t} đúng nghĩa đó`, viTri: 'giua', vung: 'de' },
        { doc: 'Gấu tự chạy. Vuốt lên, vuốt xuống, hoặc chạm vào làn để đổi làn.', chu: 'Vuốt LÊN / XUỐNG để đổi làn (hoặc chạm vào làn muốn tới)', viTri: 'giua', vung: 'lan' },
        { doc: 'Mỗi đợt có vài ô chữ, chỉ một ô là mảnh tiếp theo của câu. Ăn đúng ô theo thứ tự.', chu: 'Chỉ MỘT ô là mảnh tiếp theo — ăn đúng theo thứ tự', viTri: 'giua' },
        { doc: nn === 'ja' ? 'Ví dụ câu tôi uống trà, tiếng Nhật xếp theo thứ tự: tôi, trà, rồi uống.' : nn === 'zh' ? 'Ví dụ câu tôi uống trà, tiếng Trung xếp: tôi, uống, trà.' : 'Ví dụ câu tôi uống trà, tiếng Anh xếp: I, drink, tea.',
          chu: 'Ví dụ: "Tôi uống trà"', viTri: 'giua', viDu: nn === 'ja' ? 'わたしは → おちゃを → のみます' : nn === 'zh' ? '我 → 喝 → 茶' : 'I → drink → tea' },
        { doc: 'Ăn sai mảnh, hoặc để mảnh đúng chạy qua, là mất một tim. Bấm Chơi và chạy thử nhé!', chu: 'Ăn sai / để lọt mảnh đúng = mất 1 tim ❤️. Bấm Chơi!', viTri: 'giua', vung: 'tim' },
      ],
    };
    case 'tai-thinh': return {
      phuDe: 'Nghe một từ, chạm đúng bức tranh',
      doan: [
        { doc: `Đây là Gấu Tai Thính. Gấu đeo tai nghe và đọc một từ ${t}.`, chu: `Gấu đọc một từ ${t} — nghe kỹ nhé`, viTri: 'duoi', vung: 'de' },
        { doc: 'Bạn chạm vào bức tranh đúng nghĩa trong bốn ô. Bấm Nghe lại để nghe bao nhiêu lần cũng được.', chu: 'Chạm bức tranh đúng nghĩa · Bấm "Nghe lại" thoải mái', viTri: 'duoi', vung: 'luoi' },
        { doc: nn === 'ja' ? 'Ví dụ nghe Gấu đọc a-ni, nghĩa là anh trai, bạn chạm vào tranh anh trai.'
            : nn === 'zh' ? 'Ví dụ nghe Gấu đọc từ con mèo, bạn chạm vào tranh con mèo.' : 'Ví dụ nghe Gấu đọc cat, bạn chạm vào tranh con mèo.',
          chu: 'Nghe xong, chạm đúng tranh', viTri: 'duoi', viDu: nn === 'ja' ? 'あに (anh trai)  ⇒  chạm tranh 👦' : nn === 'zh' ? '猫 māo  ⇒  chạm tranh 🐱' : 'cat  ⇒  chạm tranh 🐱' },
        { doc: 'Chọn sai thì Gấu đọc lại và hiện đáp án. Nói lớn theo một lần rồi bấm Tiếp tục. Từ đó sẽ quay lại sau ba câu.', chu: 'Sai? Nói to theo Gấu rồi bấm "Tiếp tục" — từ đó quay lại sau 3 câu', viTri: 'tren' },
        { doc: 'Trả lời trong ba giây được cộng điểm. Bấm Chơi và luyện tai thôi!', chu: 'Trả lời trong 3 giây = thêm điểm. Bấm Chơi và luyện tai!', viTri: 'duoi' },
      ],
    };
  }
}
