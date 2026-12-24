/**
 * BẠN CỦA CUONGMINI ở làng trang chủ (24/12/2026): tính cách và vài câu kể cho từng bạn. TÊN, chỗ trực, đường dẫn lấy từ `config/banLang.gen.ts` (sinh từ làng thật), ở đây chỉ
 * gọi theo id; đừng gõ tên vào chữ. Dáng vẻ mô tả đúng bản vẽ `frontend/src/components/cuongmini/ban/daBan.tsx`.
 */
import { BAN_LANG } from '../../config/banLang.gen.js';
import type { ChuyenVui } from './tinhCach.js';

type Id = (typeof BAN_LANG)[number]['id']; type Hai = { vi: string; en: string };
export const TEN = Object.fromEntries(BAN_LANG.map((b) => [b.id, b.ten])) as Record<Id, string>;
/** `la` = dáng vẻ; `tinh` = tính cách; `ke` = chuyện nhỏ. */
const NET: Record<Id, { la: Hai; tinh: Hai; ke: Hai }> = {
  coder: {
    la: { vi: 'đầu là một cái màn hình có ăng-ten', en: 'a monitor for a head, with an antenna on top' }, tinh: { vi: 'nhanh tay, hiếu thắng một chút', en: 'quick-fingered and a little competitive' },
    ke: { vi: 'Mã chạy đúng là bạn ấy nhảy cẫng lên, còn mã sai thì ngồi lại sửa liền, chẳng dỗi bao giờ.', en: 'When the code passes, up goes a happy jump. When it fails, back to typing, never a sulk.' },
  },
  tutor: {
    la: { vi: 'đội mũ tốt nghiệp', en: 'the one in the graduation cap' }, tinh: { vi: 'kiên nhẫn, giảng đến khi cậu gật đầu mới thôi', en: 'patient, and happy to explain until you nod' },
    ke: { vi: 'Lúc vui, bạn ấy tung mũ lên trời rồi lại cuống quýt chạy đỡ.', en: 'In a good mood the cap goes flying, followed by a small panic to catch it.' },
  },
  researcher: {
    la: { vi: 'có hai cái tai nhọn như tai mèo và đúng một con mắt tròn xoe', en: 'pointy cat-like ears and exactly one big round eye' }, tinh: { vi: 'tò mò, thấy lối rẽ nào cũng muốn soi', en: 'curious about every fork in the road' },
    ke: { vi: 'Lúc nào cũng thủ sẵn cái kính lúp. Một mắt thôi mà tìm đường giỏi nhất làng.', en: 'Never seen without a magnifying glass. One eye, yet the best pathfinder in the village.' },
  },
  reviewer: {
    la: { vi: 'đeo kính, thắt nơ, tay kẹp bảng chấm', en: 'glasses, a bow tie and a clipboard' }, tinh: { vi: 'kỹ tính nhưng công bằng', en: 'picky but fair' },
    ke: { vi: 'Trông nghiêm vậy thôi, thấy bài làm tốt là mắt sau cặp kính cười tít.', en: 'Looks strict, but a good paper makes those eyes smile behind the glasses.' },
  },
  translator: {
    la: { vi: 'xanh bạc hà, mềm như thạch, trên đầu có mầm lá nhỏ', en: 'mint green, soft as jelly, with a little sprout on top' }, tinh: { vi: 'dịu dàng, thích chào mỗi ngày một thứ tiếng', en: 'gentle, with a hello in a new language every day' },
    ke: { vi: 'Nghe được một từ mới là cả người nhún lên nhún xuống như thạch rung.', en: 'One new word is enough to set off a full jelly wobble.' },
  },
  builder: {
    la: { vi: 'đội mũ bảo hộ, chân là bánh xích', en: 'a hard hat, and tracks instead of feet' }, tinh: { vi: 'chắc chắn, đã hứa là làm tới nơi', en: 'steady, and always finishes what was promised' },
    ke: { vi: 'Đi đâu cũng mang theo cái búa với mấy tấm thẻ việc, xếp ngay ngắn mới chịu nghỉ.', en: 'Carries a hammer and a few task cards everywhere, and only rests once they are neatly stacked.' },
  },
  buddy: {
    la: { vi: 'tròn vo màu mật ong, có hai cái râu', en: 'round and honey-coloured, with two little feelers' }, tinh: { vi: 'ấm áp, ngồi cạnh cậu tới khi chạy được mới thôi', en: 'warm company, staying beside you until it runs' },
    ke: { vi: 'Chỗ quen là bên đống lửa: vừa gõ laptop vừa nướng đồ ăn, mùi thơm khắp làng.', en: 'The usual spot is by the campfire, laptop open and a snack on a stick.' },
  },
};
const LINK = 'https://cuongthai.com';
const motBan = (b: (typeof BAN_LANG)[number]): ChuyenVui => {
  const n = NET[b.id]; const t = b.ten;
  return {
    id: `ban-${b.id}`, phai: t.toLowerCase(),
    tu: [`${t} là ai`, `${t} là bạn nào`, `kể về ${t}`, `kể chuyện ${t}`, `sao tên ${t}`, `vì sao tên là ${t}`, `sao lại tên ${t}`, `tên ${t} nghĩa là gì`, `${t} ở đâu`, `${t} làm gì`, `${t} trực ở đâu`, `who is ${t}`, `tell me about ${t}`, `why is it called ${t}`, `what does ${t} do`,
      `${b.tenCu} là ai`, `${b.tenCu} ở làng`, `bạn ${b.tenCu} của cuongmini`, `${b.tenCu} đổi tên`, `${b.tenCu} đâu rồi`, `who is ${b.tenCu}`],
    vi: `${t} là bạn của tớ ở làng CuongMini trên trang chủ, trực góc ${b.noi.vi}: ${LINK}${b.href}. Bạn ấy ${n.la.vi}, tính ${n.tinh.vi}. ${n.ke.vi} Trước đây nhãn của bạn ấy ghi là "${b.tenCu}", giờ có tên riêng là ${t}. Tên này đặt riêng cho bạn ấy, ngắn cho dễ gọi, không viết tắt chữ gì. (Người hỏi nói tới "${b.tenCu}" là một nghề, một vai trong dự án hay một công cụ khác thì bỏ qua mục này.)`,
    en: `${t} is my friend from the CuongMini village on the home page and looks after ${b.noi.en}: ${LINK}${b.href}. Picture ${n.la.en}. Personality: ${n.tinh.en}. ${n.ke.en} The label used to say "${b.tenCu}"; now it is a proper name, ${t}, short and easy to say, not an abbreviation of anything. (If they mean "${b.tenCu}" as a job, a project role or another tool, ignore this entry.)`,
  };
};
const ke = (ds: readonly string[], va: string): string => `${ds.slice(0, -1).join(', ')} ${va} ${ds.at(-1)}`;
export const CHUYEN_BAN: readonly ChuyenVui[] = [
  {
    id: 'vui-ban-be',
    tu: ['bạn có bạn bè không', 'bạn của cuongmini', 'bạn của cuongmini là ai', 'cuongmini có bạn không', 'cuongmini có mấy người bạn', 'cuongmini có những người bạn nào', 'các bạn ở làng tên gì', 'làng cuongmini có ai', 'mấy bạn robot ở trang chủ', 'bạn robot ghé chơi là ai', 'kể về bạn của cuongmini', 'do you have friends', 'who are your friends', 'who lives in the village', 'robots on the home page'],
    vi: `Có chứ, tớ có ${BAN_LANG.length} người bạn ở làng CuongMini trên trang chủ, mỗi bạn trực một góc: ${ke(BAN_LANG.map((b) => `${b.ten} ở ${b.noi.vi}`), 'và')}. Thỉnh thoảng có bạn còn ghé chơi cạnh tớ ở góc màn hình. Cậu ghé ${LINK} kéo xuống làng, chạm vào từng bạn để nghe gợi ý nha. À, và có cậu nữa, nếu cậu chịu!`,
    en: `I do! ${BAN_LANG.length} friends live in the CuongMini village on the home page, each keeping one corner: ${ke(BAN_LANG.map((b) => `${b.ten} at ${b.noi.en}`), 'and')}. Sometimes one of them drops by to play next to me in the corner of your screen. Visit ${LINK}, scroll to the village and tap each one for a tip. And there is you, if you like!`,
  },
  ...BAN_LANG.map(motBan),
];
