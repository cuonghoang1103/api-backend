/**
 * Tên in trên bìa đĩa của từng ngày: [tiếng Anh, nghĩa tiếng Việt], theo điểm chính của ngày. Chỉ là nhãn: tên bài thật nằm ở
 * tờ ghi cạnh đĩa. Người mới chưa biết tiếng Anh nên chỗ nào hiện tên tiếng Anh cũng phải kèm nghĩa (vo.test.ts kiểm đủ ngày).
 */
type Ten = readonly [en: string, vi: string];
export const TEN_NGAY: Record<string, readonly Ten[]> = {
  sach1: [
    ['Simple Present', 'Thì hiện tại đơn'], ['Keywords', 'Từ khoá'], ['Pronouns', 'Đại từ'], ['Yes or No', 'Câu hỏi có hay không'], ['Countable Nouns', 'Danh từ đếm được'],
    ['My Opinion', 'Nêu ý kiến của mình'], ['Adjectives & Adverbs', 'Tính từ và trạng từ'], ['Free Time', 'Thời gian rảnh'], ['Past & Present', 'Quá khứ và hiện tại'], ['Habits', 'Thói quen'],
    ['Collocation', 'Các từ hay đi cùng nhau'], ['Not Given', 'Bài không nói tới'], ['Modal Verbs', 'Can, must, should…'], ['Both Views', 'Bàn cả hai phía'], ['Passive Voice', 'Câu bị động'],
  ],
  sach2: [
    ['A, An, The', 'Mạo từ'], ['Environment', 'Môi trường'], ['Prepositions', 'Giới từ'], ['Health & Diet', 'Sức khoẻ và ăn uống'], ['Present Perfect', 'Thì hiện tại hoàn thành'], ['Technology', 'Công nghệ'],
    ['The Future', 'Nói về tương lai'], ['City Life', 'Giao thông và đời sống đô thị'], ['Comparisons', 'Câu so sánh'], ['Trends', 'Tả xu hướng tăng giảm'], ['V-ing or To V', 'Động từ thêm -ing hay to'], ['Food & Farming', 'Thực phẩm và nông nghiệp'],
    ['If & Unless', 'Câu điều kiện loại 0 và 1'], ['Travel', 'Du lịch'], ['Who, Which, That', 'Mệnh đề quan hệ'], ['Money', 'Tiền bạc và mua sắm'], ['Linking Words', 'Từ nối'], ['Media & News', 'Truyền thông và tin tức'],
    ['Asking Questions', 'Đặt câu hỏi'], ['Sport & Leisure', 'Thể thao và giải trí'], ['Used To', 'Thói quen trước đây'], ['Family', 'Gia đình và các thế hệ'], ['Too & Enough', 'Quá và đủ'], ['Homes & Cities', 'Nhà ở và thành phố'],
  ],
  sach3: [
    ['Twelve Tenses', 'Mười hai thì'], ['Education', 'Giáo dục và xã hội'], ['The, Again', 'Mạo từ, lượt hai'], ['Crime & Law', 'Tội phạm và pháp luật'], ['By Next Year', 'Tương lai hoàn thành, dự báo'], ['Government', 'Chính phủ và chi tiêu công'],
    ['Verb Patterns', 'Mẫu động từ'], ['Architecture', 'Nhà ở và kiến trúc'], ['Word Partners', 'Giới từ đi kèm cố định'], ['Science & Space', 'Khoa học và vũ trụ'], ['Twice as Many', 'So sánh nâng cao'], ['History', 'Lịch sử và di sản'],
    ['Passive, Again', 'Câu bị động, lượt ba'], ['Work', 'Việc làm'], ['If Only', 'Giá như, câu điều kiện 2 và 3'], ['Business', 'Kinh doanh và kinh tế'], ['Extra Details', 'Mệnh đề quan hệ rút gọn'], ['Personality', 'Tính cách và mạng xã hội'],
    ['She Said That', 'Câu tường thuật'], ['Transport', 'Giao thông'], ['Although', 'Nhượng bộ và nguyên nhân'], ['Wildlife', 'Động vật và thiên nhiên'], ['Noun Clauses', 'Mệnh đề danh ngữ'], ['Energy', 'Năng lượng và tài nguyên'],
    ['Noun Phrases', 'Cụm danh từ phức'], ['Culture Trips', 'Du lịch và văn hoá'], ['Punctuation', 'Dấu câu và tự soát lỗi'], ['Language', 'Ngôn ngữ và sách'], ['Have It Done', 'Nhờ, thuê người khác làm'], ['Idioms', 'Thành ngữ tự nhiên'],
  ],
  sach4: [
    ['Precise Nouns', 'Cụm danh từ chính xác'], ['Our Planet', 'Môi trường, lượt hai'], ['Academic Tenses', 'Thì trong văn học thuật'], ['Happiness', 'Tâm lý và hạnh phúc'], ['Participles', 'Mệnh đề phân từ'], ['Research Verbs', 'Động từ học thuật'],
    ['It Was She Who', 'Câu chẻ và đảo ngữ'], ['Healthcare', 'Y tế và gia đình'], ['Forecasts', 'So sánh và dự báo'], ['Art & Music', 'Nghệ thuật và âm nhạc'], ['Complex Clauses', 'Câu phức dài'], ['Group the Data', 'Gộp nhóm số liệu'],
    ['Hedging', 'Nói có chừng mực'], ['Volunteering', 'Tình nguyện và chi tiêu'], ['Right Connector', 'Từ nối đúng liều'], ['Population', 'Dân số và di cư'], ['According To', 'Tường thuật học thuật'], ['Register', 'Trang trọng hay thân mật'],
    ['Mixed If', 'Điều kiện hỗn hợp'], ['Innovation', 'Công nghệ, lượt hai'], ['Noun or Verb', 'Danh hoá đúng lúc'], ['Raising Children', 'Nuôi dạy con'], ['Spoken Grammar', 'Ngữ pháp khi nói'], ['Exact Words', 'Kết hợp từ nâng cao'],
    ['Untangle It', 'Gỡ câu phức khi đọc'], ['Food Safety', 'An toàn thực phẩm và báo chí'], ['Formal Style', 'Cấu trúc trang trọng'], ['Word Match', 'Ôn ghép từ'], ['Grammar Review', 'Ôn tổng ngữ pháp'], ['Strange Topics', 'Chủ đề lạ và thành ngữ'],
  ],
  sach5: [
    ['Full Control', 'Kiểm soát thì và mức chắc chắn'], ['570 Words', 'Ôn trọn từ học thuật AWL'], ['Stubborn Errors', 'Lỗi dai dẳng'], ['Rare Words 1', 'Từ hiếm đáng giá, phần 1'], ['Layered Clauses', 'Câu nhiều tầng'], ['Shades of Meaning', 'Sắc thái của từ'],
    ['How It Is Made', 'Tả quy trình bằng câu bị động'], ['Crime & Ageing', 'Tội phạm, kinh doanh, già hoá'], ['Parallel Lines', 'Cấu trúc song song'], ['Phrasebank', 'Mẫu câu học thuật'], ['Natural Speech', 'Câu phức khi nói'], ['Four Sciences', 'Từ học thuật bốn ngành'],
    ['Quiet Emphasis', 'Nhấn mạnh vừa đủ'], ['Sport & History', 'Thể thao, lịch sử, tâm lý'], ['Tone', 'Giọng văn'], ['33 Topics', 'Ôn 33 chủ đề'], ['Last Mistakes', 'Chuỗi lỗi từ 7 lên 8'], ['Nuance', 'Thành ngữ và sắc thái'],
    ['What If', 'Giả định, lượt ba'], ['Trust in Science', 'Khoa học, động vật, trẻ em'], ['Rare Structures', 'Ba cấu trúc hiếm'], ['Ethics & AI', 'Đạo đức và trí tuệ nhân tạo'], ['Six Checks', 'Tự soát sáu lượt'], ['30 Frames', 'Ba mươi câu khung'],
    ['Fix the Essay', 'Sửa lỗi trong bài viết'], ['Energy & Books', 'Năng lượng, ngôn ngữ, sách'], ['44 Points', 'Ôn tổng 44 điểm ngữ pháp'], ['Rare Words 2', 'Từ hiếm đáng giá, phần 2'], ['Test Day', 'Ngày thi thật'], ['The Finale', 'Tổng kết và Đề 12'],
  ],
};
