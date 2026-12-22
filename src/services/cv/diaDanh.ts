/** Địa danh hay gặp trong CV — dùng chung cho khối đầu CV và từng mục. */
/** 34 tỉnh/thành sau 07/2025, tên cũ vẫn hay gặp trong CV, và vài thành phố lớn. So không phân biệt hoa thường. */
const NOI = ('hà nội|hồ chí minh|tp\\.? ?hcm|tphcm|hcmc|sài gòn|đà nẵng|hải phòng|cần thơ|huế|thừa thiên huế|an giang|bắc ninh|bắc giang|cà mau|cao bằng|đắk lắk|đắk nông|'
  + 'điện biên|đồng nai|đồng tháp|gia lai|hà tĩnh|hưng yên|khánh hoà|khánh hòa|nha trang|lai châu|lâm đồng|đà lạt|lạng sơn|lào cai|yên bái|nghệ an|vinh|ninh bình|nam định|hà nam|phú thọ|'
  + 'vĩnh phúc|hoà bình|hòa bình|quảng ngãi|quảng nam|quảng ninh|hạ long|quảng trị|quảng bình|sơn la|tây ninh|long an|thái nguyên|bắc kạn|thanh hoá|thanh hóa|tuyên quang|hà giang|vĩnh long|'
  + 'bến tre|trà vinh|tiền giang|bình dương|thủ dầu một|bình phước|bình định|quy nhơn|phú yên|ninh thuận|bình thuận|phan thiết|bà rịa|vũng tàu|kiên giang|phú quốc|hậu giang|sóc trăng|bạc liêu|'
  + 'hải dương|thái bình|kon tum|hoà lạc|hòa lạc|ha ?noi|ho chi minh(?: city)?|saigon|da ?nang|hai phong|can tho|hue|nha trang');
export const NOI_RE = new RegExp(`(?<![\\p{L}])(?:${NOI})(?![\\p{L}])`, 'iu');
/** Đoạn chỉ gồm địa danh, kèm quận/huyện, quốc gia, "Remote"/"Hybrid" — không phải tên công ty có chữ "Hà Nội". */
export const CHI_LA_NOI = new RegExp(`^(?:(?:tp|tp\\.|thành phố|tỉnh)\\s*)?(?:${NOI})(?:\\s*,?\\s*(?:việt nam|vietnam|vn))?(?:\\s*[(-]?\\s*(?:remote|hybrid|onsite)\\)?)?$`, 'iu');
