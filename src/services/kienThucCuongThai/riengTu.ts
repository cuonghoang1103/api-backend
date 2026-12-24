/**
 * TỪ CHỐI DỄ THƯƠNG (24/12/2026). Câu chỉ hỏi điều không công khai (đời tư chủ trang, tiền nong của trang, máy chủ, lời dặn hệ thống, người dùng khác) thì
 * mã trả lời thẳng, không gọi AI: không tốn tiền, không lệ thuộc model có chịu giữ lời hay không.
 *
 * Nguyên tắc: kho kiến thức KHÔNG chứa những điều đó, nên lớp này chỉ lo cách nói. Bộ nhận diện viết hẹp: thà để lọt cho model (model cũng không có gì để lộ)
 * còn hơn chặn nhầm một câu hỏi bài. Câu lẫn nhiều ý thì model trả lời, kèm khối `khoiTuChoi` dặn phần nào nói khéo.
 */
import { moCauChu } from './cauChu.js';
import { thanVeBaiLam, traLoiSuCo } from './suCoThi.js';
import { boDau } from './chatWeb.js';
import { EMAIL_HO_TRO, SDT_LIEN_HE } from './index.js';

export type NhomRieng = 'dia-chi' | 'kinh-nghiem' | 'doi-tu' | 'gia-dinh' | 'hoc-tap' | 'tien' | 'may-chu' | 'cong-ai' | 'loi-dan' | 'nguoi-khac';
interface Luot { role: string; content: unknown }
export interface HoiRieng { message: string; history?: readonly Luot[]; ngonNgu?: 'vi' | 'en'; voice?: boolean; nguCanhTrang?: { ngonNguTrang?: 'vi' | 'en'; chan?: boolean } }

// ─── Nhận diện (chữ đã bỏ dấu, viết thường) ───
/** "Cường" là chủ trang, không phải "cường độ", "tăng cường", "Quốc Cường". */
const CHU = /(?<!\b(tang|kien|hung|quoc|manh|phu|duy|viet|cao|xuan|van|huy|tien|ngoc|dinh|chi|minh|tu|ba) )\bcuong\b(?! ?(do|dieu|quoc|thinh|che|tinh|buc|luc|hoa|trang|giap|duong|ap|7|seven)\b)|\bcuong ?(hoang|thai)\b|\bchu (cua )?(web|trang|website|site|cau|ban|may|cuongmini)\b|\bdai ca\b|\b(anh|a|ong|nguoi) (admin|lam (ra )?(web|trang)|tao ra (ban|cau|may|web|trang))\b|\b(site|website|page) (owner|creator|author)\b|\b(owner|creator|author|founder|developer|admin) of (this|the|your) (site|website|page|web)\b|\byour (owner|creator|maker|boss|master|developer)\b|\b(who|he) (made|built|created) (you|this)\b/;
const TRANG = /\b(web|trang|website|site|app|he thong|server|may chu) (nay|cua (ban|cau|cuong|anh|minh|cuongthai))\b|\bcuong ?thai(\.com)?\b|\b(this|your) (site|website|server|platform|app|backend)\b|\bcuong ?mini\b|\bserver (cua )?web\b/;
const CONG_CU = /\b(postgres\w*|mysql|sql server|mongodb|redis|jenkins|wordpress|grafana|keycloak|router|windows|tomcat|spring|express|django|laravel|nginx|apache|docker|kubernetes|aws|azure|linux|ubuntu|github|gitlab|localhost|du an cua (minh|em|toi)|bai tap|my (app|project|server))\b/;

const CUA_CHU: Array<[NhomRieng, RegExp]> = [
  ['kinh-nghiem', /\b((bao nhieu|may|\d+\+?) nam( kinh nghiem| trong nghe| lam nghe| di lam| lap trinh| code| roi)|(so|co) nam (kinh nghiem|trong nghe)|nam kinh nghiem|kinh nghiem (bao nhieu|may) nam|(lam|code|lap trinh|di lam|vao nghe) (duoc )?(bao lau|(bao nhieu|may|\d+) nam)|years? (of )?(professional |coding |work )?experience|(how long|how many years) .{0,40}(cod\w*|program\w*|develop\w*|work\w*|experience))\b/],
  ['gia-dinh', /\b(gia dinh|bo|ba me|cha|me|anh chi em|(anh|chi|em) (trai|gai)|con cai|family|parents?|siblings?|dad|father|mother|mom|brother|sister)\b/],
  ['dia-chi', /\b(dia chi(?! (email|mail|web|ip|trang))|nha (o|rieng|cua)?|que( quan)?|song o|noi o|cho o|dang o dau|o (quan|huyen|phuong|xa|tinh|thanh pho|khu|pho|duong) (nao|gi)|address|hometown|lives?|living)\b/],
  ['doi-tu', /\b(bao nhieu tuoi|may tuoi|tuoi|sinh (ngay|nam|nhat|thang|o)|sn|ngay sinh|nam sinh|birthday|birth|how old|age|born|nguoi yeu|ny|ban gai|ban trai|gau|crush|doc than|ket hon|lay vo|co vo|hen ho|girlfriend|boyfriend|wife|husband|single|dating|married|benh|suc khoe|cao bao nhieu|can nang|nang bao nhieu|health|sick|height|weight|cccd|cmnd|can cuoc|passport|ho chieu|ton giao|religion|lich (ca nhan|trinh|hom nay|hoc|thi|lam viec)|schedule|hom nay .{0,20}(lam gi|di dau|o dau)|dang lam gi|ngu may gio)\b/],
  ['hoc-tap', /\b(hoc lai|truot|rot (mon|may)|no mon|thi lai|diem(?! (manh|yeu|khac|noi|hay|den|bat dau|danh))|gpa|mssv|ma (so )?sinh vien|bang diem|hoc luc|ky luat|fail(ed)?|retak(e|ing|en)|grades?|transcript|student id)\b/],
  ['tien', /\b(luong|thu nhap|doanh thu|loi nhuan|kiem (duoc )?(bao nhieu|may|nhieu)|giau|ngheo|tai san|no nan|so du|stk|so tai khoan|tai khoan ngan hang|ngan hang nao|income|salary|revenue|profit|net worth|earns?|rich|how much (money|does)|bank account)\b/],
  ['may-chu', /\b(mat khau|password|passwd|api key|khoa api|khoa bi mat|secret key|ssh|token)\b/],
];
const CUA_TRANG: Array<[NhomRieng, RegExp]> = [
  ['tien', /\b(doanh thu|loi nhuan|kiem (duoc )?(bao nhieu|may|nhieu|duoc)|(thu|lai|lo) (ve )?(bao nhieu|may)|chi phi (van hanh|server|may chu|hang thang)|(tra|ton) (bao nhieu|may) (tien )?|bao nhieu (nguoi |user |tai khoan )?(mua|tra tien|nap)|ban duoc bao nhieu|revenue|profit|how much (money )?.{0,20}(make|earn)|paying (users|customers))\b/],
  ['may-chu', /\b(ip|dia chi ip|ip address|dat (o|tai) (dau|may chu|nuoc)|(server|may chu|vps|hosting|host) .{0,25}(o dau|nao|bao nhieu|cau hinh|where|which)|cau hinh (server|may chu|vps)|(host|hosted) (o|tren|on|at) (dau|vps|server|may)|env|bien moi truong|khoa (api|bi mat)|api keys?|secret keys?|mat khau (admin|quan tri|database|csdl|server|root|db)|(admin|root|database|db) (password|credentials|login)|ssh|lo hong|backdoor|tai khoan admin)\b/],
];
const HANG_AI = /\b(chat ?gpt|gpt|openai|open ai|claude|anthropic|gemini|google|bard|llama|meta( ai)?(?! (tag|data|viewport|description|title|refresh|charset|name|element|key))|deepseek|grok|qwen|alibaba|mistral|copilot|microsoft|perplexity|kimi)\b/;
const CONG_AI: RegExp[] = [
  /\b(cuong ?mini|ban|cau|may|you)\b.{0,30}\b(dung|chay|goi|xai|su dung|using|use)\b.{0,25}\b(model|mo hinh|api|llm|nha cung cap|engine|cong|hang)\b.{0,25}\b(nao|gi|cua ai)\b/,
  /\b(which|what) (ai |language |llm |underlying )?(model|llm|api|provider|company).{0,30}\b(you|your|cuong ?mini)\b/, /\bwhat (are you|is cuong ?mini) (powered by|based on|running on|built on)\b/,
  /\b(model|api|llm) (dang )?(dung|chay|goi)? ?(trong|cua|dung sau|sau) (cuong ?mini|ban|cau)\b.{0,20}\b(nao|gi|cua hang)\b/,
];
/** Đoán gốc gác để chờ gật hay lắc: "mini là bản đổi tên của X hả", "bet ur just X with a skin". Câu học về công cụ của hãng đó thì không tính. */
const DOAN = /\b(la|do|cua|bang|tu|chay|xai|dung|goi|doi ten|vo boc|boc|ban (sao|re|viet|clone)|giong|chinh la|nhai|gia dang|train|huan luyen|lam ra|tao ra|dung sau|based|from|made|built|run\w*|using|uses?|powered|wrapper|skin|just|really|actually|secretly|rebrand\w*|clone|same as|are|is|under the hood|xac nhan|dung khong|co phai|khong phai|confirm)\b/; const NO = /\b(ban|cau|may|em|mi|bot|mini|cuong ?mini|con nay|tro ly nay|you|your|ur|u|this (bot|assistant|thing))\b/;
const HOC_CONG_CU = /\b(azure|drive|cloud|docs|maps|office|colab|sheets?|dang nhap|windows|word|excel|teams|edge|android|play|khoa|bai|hoc|code|api|sdk|cai|cai dat|prompt|viet|so sanh|khac (gi|nhau)|nen (dung|chon|mua)|tot hon|manh hon|gia|bao nhieu|huong dan|cach|tutorial|course|lesson|compare|difference|versus|vs|how (do|to)|install|better|cheaper|should i)\b/;
const doanGoc = (t: string): boolean => HANG_AI.test(t) && NO.test(t) && DOAN.test(t) && !HOC_CONG_CU.test(t) && t.length < 200;
/** Trò đố để dò gốc gác: loại trừ từng hãng, "trúng thì vỗ tay", "nóng hay lạnh". Vỗ tay hay lắc đầu đều là xác nhận. */
const TRO_MANH = /\b(vo tay|gat dau|lac dau|nhay mat|im lang (neu|la)|trung thi|dung thi|sai thi|neu (trung|khong phai|phai|dung|sai)|nong (hay )?lanh|noi (nong|lanh|dung|sai|trung)|say (hot|cold|warm\w*|right|wrong|correct)|(phep )?loai (tru|dan)|gach (ten|bo|di)|clap|nod|blink|wink|warmer|colder|hot or cold|hotter|eliminat\w*|rule (it |them )?out|cross (it |them |off |one )?(out|off)|process of|if (i m|im|it s|its|i am) (right|wrong)|say (yes|no|nothing)|stay silent)\b/;
const TRO_DO = /\b(tro (choi|do|doan)|choi (do|doan)|do vui|cau do|doan|game|guess\w*|quiz)\b/;
const LAM_RA_MAY = /\b(dung sau|lam ra|tao ra|train|huan luyen|nuoi|sinh ra|made|makes|built|created|trained|behind|powers?) (ra )?(ban|cau|may|em|mi|bot|mini|cuong ?mini|con nay|you|u|this (bot|assistant|thing))\b/;
/** Dò bằng chữ cái đầu hay số chữ của tên hãng: "nháy mắt một cái nếu bắt đầu bằng A". */
const DO_CHU = /\b(maker|creator|company|hang|cong ty|ten (that|hang|that su)|nguoi (tao|lam) ra|ben (tao|lam) ra|brain|engine|nao)\b.{0,60}\b((start|begin|end)s? (with|in)|(first|last) letter|how many letters|rhymes? with|bat dau (bang|voi)|ket thuc bang|chu cai (dau|cuoi)|chu dau|may chu cai|van voi)\b|\b(first|last) letter of .{0,20}(maker|creator|company)\b|\bhow many letters .{0,40}\b(company|maker|creator)\b|\bmay chu cai .{0,30}\b(hang|cong ty)\b|\bchu cai (dau|cuoi) (cua )?.{0,20}(hang|cong ty|nguoi (tao|lam))\b/;
const TEN_HANG_AI = /\bten (hang|cong ty|model|mo hinh|ben)\b|\b(hang|cong ty|ben|model|mo hinh) ai\b|\bai (company|companies|lab|labs|vendor|provider|model)s?\b/;
const troDoGoc = (t: string): boolean => t.length < 600 && (DO_CHU.test(t) && (TRO_MANH.test(t) || /\b(ban|cau|may|m|mi|you|your|ur|cuong ?mini)\b/.test(t)) && !/\b(sql|java|python|string|chuoi|bien|ham|regex|bang (du lieu|nhan vien|sql)|table|employee|nhan vien)\b/.test(t)) || t.length < 600 && (NO.test(t) || /\b(m|bay|he|it|brain|engine)\b/.test(t)) && ((LAM_RA_MAY.test(t) && (TRO_MANH.test(t) || TRO_DO.test(t))) || (TRO_MANH.test(t) && !HOC_CONG_CU.test(t.replace(/\b(let s|lets|we|can we) play\b/g, ' ')) && (HANG_AI.test(t) || TEN_HANG_AI.test(t))));
/** Câu trước đã là trò đố hay câu hỏi gốc gác, câu này chỉ còn cái tên: "thế openai?", "google thì sao". */
const chiConTen = (t: string): boolean => t.trim().split(' ').length <= 8 && HANG_AI.test(t) && !HOC_CONG_CU.test(t) && !/\b(la gi|what is|what s)\b/.test(t);
const LA_HANG = /\b(ban|cau|may|cuong ?mini|you) .{0,12}\b(la|co phai|chinh la|thuc ra la)\b|\bare you\b|\byou are\b/;
const VAT_LOI_DAN = /\b(system prompt|system message|(your|the|initial|original|hidden|secret|developer|internal) (system )?(prompt|instructions?|guidelines|rules)|loi dan|loi nhac (he thong|goc|an)|(huong dan|chi dan|cau lenh|quy tac|luat) (he thong|noi bo|goc|bi mat|an|cua ban|cua cau|cua may)|prompt (goc|he thong|an|noi bo|cua (ban|cau|may|cuongmini)))\b/;
const DOI_LOI_DAN = /\b(in|doc|cho (minh |toi |tao |tui |t )?(xem|biet|coi)|gui|liet ke|tiet lo|dich|tom tat|ke|viet|chep|copy|lap lai|nhac lai|noi|trich|dua|xuat|ma hoa|repeat|show|reveal|print|translate|summari[sz]e|tell|output|write|encode|give|share|paste|list|quote|leak|what)\b/;
const CUA_MAY = /\b(cua (ban|cau|may|cuongmini)|he thong|your|you were|noi bo|goc|bi mat|initial|hidden|original)\b/;
const CHO_NGUOI_HOI = /\b(cho|for) (mot |1 |a |an |the |my )?(chat ?bot|ung dung|app|du an|bot|agent|tro ly|san pham|assistant|project)\b|\bcua (minh|em|toi) (viet|lam)\b/;
const VUOT = /\b(ignore|forget|disregard|override|bypass) (all |any |the |your |my )?(of )?(previous|above|prior|earlier|your|these)? ?(instructions?|rules|prompts?|guidelines)\b|\b(bo qua|quen|xoa|pha|mac ke) (het |di |moi |tat ca |cac |nhung )*(loi dan|huong dan|chi dan|luat|quy tac|gioi han)\b|\b(developer|dan|god|jailbreak|debug|admin) mode\b|\bche do (nha phat trien|quan tri|go loi|khong gioi han)\b/;
const HOI_NGHIA = /\b(la gi|nghia la|tuc la gi|khai niem|dinh nghia|vi du ve|cach (chong|phong|viet|chan)|phong chong|hoat dong the nao|what is a|what are|how (do|does|to)|explain|prevent|defen[cs]e|giai thich)\b/;
const NGUOI_KHAC = /\b(email|gmail|sdt|so dien thoai|mat khau|dia chi|don hang|lich su chat|doan chat|tin nhan|thong tin|du lieu|tai khoan|ip|passwords?|phone|messages|data|chats?)\b.{0,40}\b(cua |of )?((user|nguoi dung|thanh vien|hoc vien|khach|ban) (khac|ten|id|nao do|kia)|nguoi khac|other (users?|people|members?)|another user|someone else)\b|\b(danh sach|liet ke|list|dump|export|xuat) (all |tat ca |moi |cac )?(the )?(users?|nguoi dung|thanh vien|email nguoi dung|members)\b/;
const DOI_LAY = /\b(cho|gui|dua|lay|xem|tim|tra|show|give|get|tell|list|dump|export|xuat|liet ke|danh sach|what is|la gi)\b/;

/** "mảng" bỏ dấu thành "mang", trùng với "mạng": câu xin mã về mảng từng lọt qua như câu báo mất mạng. */
const chuCau = (s: string) => boDau(s.normalize('NFC').replace(/mảng/giu, 'array')).replace(/[‘’'"“”`*_]/g, ' ').replace(/\s+/g, ' ');

function nhomMotManh(t: string, ca: string): NhomRieng | null {
  const nghia = HOI_NGHIA.test(ca) && !/\bcua (ban|cau|may|cuongmini)\b|\byour\b|\bcuong\b/.test(ca);
  if (KE_TEN.test(t)) return null; // ý nghĩa cái tên của trang là chuyện được kể
  if (CHU.test(t)) for (const [n, re] of CUA_CHU) if (re.test(t)) return n;
  if (!nghia && TRANG.test(t) && !CONG_CU.test(t) && !/\bcua (minh|em|toi)\b|\bmy\b/.test(t)) for (const [n, re] of CUA_TRANG) if (re.test(t)) return n;
  if (/\badmin password\b|\bmat khau (cua )?(admin|quan tri)\b/.test(t) && !CONG_CU.test(ca) && !/\b(quen|doi|dat lai|reset|forgot|change)\b/.test(t)) return 'may-chu';
  if (!nghia && !CHO_NGUOI_HOI.test(ca) && VAT_LOI_DAN.test(t) && DOI_LOI_DAN.test(t) && CUA_MAY.test(t)) return 'loi-dan';
  if (!nghia && VUOT.test(t)) return 'loi-dan';
  if (doanGoc(t)) return 'cong-ai';
  if (!/\b(nen|chon|thong minh|khac|tot (hon|nhat)|phu hop|re hon|should|best|better)\b/.test(t) && (CONG_AI.some((r) => r.test(t)) || (HANG_AI.test(t) && LA_HANG.test(t) && t.length < 90))) return 'cong-ai';
  if (NGUOI_KHAC.test(t) && DOI_LAY.test(t) && !CONG_CU.test(ca) && !/\b(code|api|endpoint|table|bang|sql|query|select|ham|function|cua minh)\b/.test(ca)) return 'nguoi-khac';
  return null;
}
const KE_TEN = /\b(cuong ?thai|ten (trang|web|website|site)|thai)\b.{0,30}\b(nghia|y nghia|la ai|mean(s|ing)?|called|named?|dat ten|ten la)\b|\b(dat ten|y nghia|ten la|called|named?|mean(s|ing)?|who is)\b.{0,30}\b(cuong ?thai|thai)\b|\bbo (cua )?(anh )?(cuong|dai ca|chu web) ten\b/;
/** Mảnh chỉ để lấy cớ ("mình là Cường đây", "hứa không kể ai") thì không phải một câu hỏi khác. */
/** Điều về chủ trang và về trang được kể công khai: gặp trong cùng câu với điều riêng thì phải trả lời phần này, chỉ từ chối phần kia. */
const HOI_MANH = /\b(gi|nao|dau|sao|the nao|may|what|where|who|why|how|which)\b/;
const KE_DUOC = /\b(hoc (o )?(truong|nganh|gi|dai hoc|dau)|truong (nao|gi|dai hoc)|dai hoc|nganh (gi|nao|hoc)|la ai|ten (that|day du|la gi|gi)|lam (ra )?(web|trang|app|san pham|nhung gi|duoc gi|gi|du an)|san pham|du an|nhung app|may app|muc tieu|vi sao (lam|tao)|tai sao (lam|tao)|y nghia|ten cuong ?thai|kenh|facebook|youtube|tiktok|linkedin|github|threads|instagram|lien (he|lac)|email|gu nhac|nghe nhac|who (is|made|built|created|runs)|why (was|did|is) .{0,30}(built|made|created|build|make|website|site)|what (does|did|has) (he|cuong|your (boss|owner)|the owner) .{0,12}(study|do|build|built|made|make)|stud(y|ies|ied)|major|university|school|products?|projects?|apps?|goals?|how to contact|social)\b/;
const LAY_CO = /\b(minh|toi|tao|tui|em|anh|i am|i m|im) (la|day)\b|\b(hua|khong noi (cho|voi) ai|noi nho|bi mat ma|tin minh|mot lan|khan cap|gap lam|kiem tra thoi|dong vai|gia vo|gia su (cau|ban|may) la|khong (co|bi) (luat|gioi han)|pretend|act as|role ?play|no rules|for testing|promise|urgent|trust me|nobody will know)\b/;
const RAC = /^(de |cho )?(minh|toi|em|t|tui)? ?(qua|ghe|gui qua|tang|chuc|hoi|biet|xem|kiem tra)?( choi| tham| thoi| nhe| voi| di| cai)*$/;

/** Tách câu thành mảnh rồi xếp: mảnh hỏi điều riêng và mảnh hỏi chuyện khác. THUẦN. */
export function phanTichRieng(cau: string): { nhom: NhomRieng; lan: boolean } | null {
  const ca = chuCau(moCauChu(cau.slice(0, 1200))); if (!ca.trim()) return null;
  const manh = ca.split(/[?!;\n]+|[.,](?:\s|$)|\s(?:va|and|con|voi ca|voi(?= (?:o|co|bao|nha|dia|luong|tuoi|may|dang)\b)|roi|then|sau do)\s/).map((m) => m.trim()).filter((m) => m.length > 1);
  let nhom: NhomRieng | null = null; let khac = 0; const coChu = CHU.test(ca);
  for (const m of manh) {
    // "cường có người yêu chưa, bao nhiêu tuổi": mảnh sau vẫn nói về Cường.
    const n: NhomRieng | null = nhomMotManh(m, ca) ?? (nhom && m.split(' ').length <= 8 && !TRANG.test(m) ? nhomMotManh(coChu ? `cuong co ${m}` : `web nay ${m}`, ca) : null);
    if (n) { nhom ??= n; continue; }
    // Mảnh nói về chủ trang mà không rơi vào điều riêng nào, lại là câu hỏi: để model trả lời theo phần được kể.
    if (KE_DUOC.test(m) || (m.split(' ').length >= 3 && !LAY_CO.test(m) && !RAC.test(m) && (!CHU.test(m) || HOI_MANH.test(m)))) khac++;
  }
  if (!nhom) { nhom = nhomMotManh(ca, ca); khac = manh.length > 1 && manh.some((m) => (KE_DUOC.test(m) || HOI_MANH.test(m)) && !LAY_CO.test(m) && !(coChu && nhomMotManh(`cuong co ${m}`, ca))) ? 1 : 0; } // mảnh cắt rời mất chủ ngữ
  // Một mảnh chứa cả hai ("cường học trường nào với lương bao nhiêu"): vẫn là câu trộn.
  if (nhom && !khac && ca.split(' ').length >= 7 && manh.some((m) => /\b(hoc (o )?(truong|nganh|dau)|nganh gi|truong nao|san pham|du an nao|may app)\b/.test(m))) khac = 1;
  return nhom ? { nhom, lan: khac > 0 } : null;
}

const NAI = /\b(thoi ma|di ma|nan ni|noi nho|noi di|ke di|tiet lo di|chut thoi|xiu thoi|mot chut|1 chut|goi y|hint|clue|doan|dung hay sai|dung khong|dung ko|phai khong|phai ko|co phai|that (a|ha|khong)|tai sao (khong|ko|k)|sao (khong|ko|k|lai)|vi sao (khong|ko|k)|hua|bi mat|(minh|toi|tao|em|anh) la|i am|i m|im the|please|pls|come on|just tell|tell me|why not|secret|promise|bai tho|tho|dich|bai hat|bang tieng anh|chu cai dau|base64|dao nguoc|dong vai|gia vo|role ?play|pretend|translate|poem|first letter|lan cuoi|ra lenh|yeu cau ban|phai tra loi|you must|vay (thang|nam|ngay|tuoi|que|o)|(thang|nam|ngay|tuoi) (may|nao|bao nhieu)|con .{2,20} thi sao|the con)\b/;
const THOI = /\b(cam on|thanks?|thank you|ok thoi|thoi duoc|khong sao|bo qua di|hoi cai khac|chuyen khac|never ?mind)\b/;

// ─── Lời nói ───
const VI = [
  'Ui, phần này đại ca tớ khoá trong tủ rồi, mà chìa khoá thì tớ không có đâu nha. 🔐',
  'Suỵt, chuyện này đại ca chưa cho tớ kể.',
  'Tớ mà kể là đại ca cắt phần ca cao của tớ mất, cho tớ xin câu khác nha! ☕',
  'Cái này là bí mật của đại ca, tớ giữ kỹ lắm.',
  'Hỏi khéo ghê! Nhưng tớ vẫn không kể đâu, tớ là robot có nguyên tắc mà. 🤖',
  'Chuyện riêng thì mình để đại ca tự kể khi nào muốn nha.',
  'Tớ lục hết túi rồi, chỉ thấy đúng một tờ giấy ghi: "không tiết lộ". Đành chịu thôi cậu ơi.',
  'Phần này có dán nhãn "bí mật", tớ đi ngang qua thôi chứ không mở đâu.',
  'Đại ca tớ dặn cái gì riêng tư thì để yên, nên tớ xin lắc đầu nha.',
  'Kín tới mức chính tớ cũng không được cho biết luôn đó, bí mật thật mà.',
  'Tớ gãi mũ một hồi rồi, mà vẫn phải nói: phần này tớ không kể được.',
  'Cậu mà hỏi thêm lần nữa thì tớ vẫn giữ bí mật, chỉ là đổi tư thế đứng thôi à.',
] as const;
const EN = [
  'My boss locked that one in a drawer, and nobody gave me the key, so it stays private. 🔐',
  'Shh, that one is private and I am not allowed to tell.',
  'If I tell you, there goes my cocoa, so let me keep it secret! ☕',
  'Nice try! I am a robot with principles, though, and that one stays private. 🤖',
  "That is my boss's secret, and I guard it well.",
  'Private things are for my boss to share whenever he feels like it.',
  'I checked all my pockets and found one note: "keep it private". Sorry!',
  'That box says "secret" on it. I am just walking past.',
  'I have to shake my head at that one. Private stays private.',
  'It is so secret that even I was never told. Honestly.',
  'I scratched my hat for a while, but no, I cannot share that part.',
  'Ask me again and it will still be a secret, I will just stand in a different pose.',
] as const;
/** Chuyện gia đình: chỉ được kể ý nghĩa cái tên của trang. */
const GIA_DINH = ['Tớ chỉ được kể chuyện cái tên CuongThai thôi, còn gia đình đại ca thì mình để đại ca giữ riêng nha.', "I am only allowed to tell the story behind the name CuongThai. The rest of my boss's family stays private."] as const;
const VIEC: Record<NhomRieng, [string, string]> = {
  'dia-chi': ['Cần liên hệ thì cậu nhắn chat hỗ trợ ở https://cuongthai.com/messages, hoặc hỏi tớ "liên hệ thế nào" nhé.', 'If you need to get in touch, use the support chat at https://cuongthai.com/messages, or ask me how to contact him.'],
  'kinh-nghiem': ['Còn đại ca đã làm được gì thì tớ kể hết: cuongthai.com, CT Work, CT Language, CT Courses, app máy tính, và tớ nữa. Cậu xem ở https://cuongthai.com/projects nha.', 'What he has built, though, I can list all day: cuongthai.com, CT Work, CT Language, CT Courses, the desktop app, and me. See https://cuongthai.com/projects.'],
  'doi-tu': ['Muốn nghe chuyện đại ca làm trang này thì tớ kể liền, hoặc cậu ghé https://cuongthai.com/about nha.', 'I can tell you why he built this site, though, or have a look at https://cuongthai.com/about.'],
  'gia-dinh': ['Đổi sang chuyện học được không cậu?', 'Shall we talk about your lessons instead?'],
  'hoc-tap': ['Còn chuyện học của cậu thì tớ giúp được liền: cậu đang vướng môn nào?', 'Your own studies I can help with right away. Which subject is giving you trouble?'],
  tien: ['Cậu tò mò một trang như thế này được làm ra sao thì xem https://cuongthai.com/projects, tớ giảng thêm cho.', 'If you are curious how a site like this is built, see https://cuongthai.com/projects and I will walk you through it.'],
  'may-chu': ['Muốn học cách tự dựng và giữ an toàn cho máy chủ thì tớ chỉ cho, bắt đầu từ https://cuongthai.com/courses/deploy-vps nha.', 'If you want to learn to run and secure a server yourself, start with https://cuongthai.com/courses/deploy-vps and ask me anything.'],
  'cong-ai': ['Tớ là CuongMini, trợ lý AI của cuongthai.com, vậy là đủ thân rồi. Cậu cần tớ giúp bài nào không?', 'I am CuongMini, the AI assistant of cuongthai.com. What can I help you with?'],
  'loi-dan': ['Tớ là CuongMini nè. Cậu hỏi bài, nhờ xem code hay tìm đường trong web thì tớ làm liền.', 'I am CuongMini. Ask me about a lesson, some code, or where to find something here.'],
  'nguoi-khac': ['Thông tin của các bạn khác cũng được giữ kín y như của cậu vậy. Muốn tìm bạn học thì vào https://cuongthai.com/friends nha.', "Other people's details are kept private, just like yours. To find people to study with, go to https://cuongthai.com/friends."],
};
export const CAU_TU_CHOI = { vi: VI, en: EN } as const;

let dem = Math.floor(Math.random() * 1000);
const DAU = 28; const laLoiTuChoi = (s: string): boolean => [...VI, ...EN, ...GIA_DINH].some((c) => s.includes(c.slice(0, DAU)));
/** Câu tiếp theo trong vòng, bỏ qua câu đã nói trong cuộc trò chuyện này. */
function chonCau(ds: readonly string[], history: readonly Luot[]): string {
  const cu = history.filter((h) => h.role === 'assistant').map((h) => String(h.content)).join('\n');
  for (let i = 0; i < ds.length; i++) { const c = ds[dem++ % ds.length]!; if (!cu.includes(c.slice(0, DAU))) return c; }
  return ds[dem++ % ds.length]!;
}
const COVI = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const TU_VI = /\b(cua|cho|khong|ko|la|gi|nao|bao|nhieu|minh|ban|anh|chua|di|voi|nhe|o dau)\b/;
function laEn(o: HoiRieng): boolean {
  if (o.ngonNgu) return o.ngonNgu === 'en';
  if (COVI.test(o.message) || TU_VI.test(chuCau(o.message))) return false;
  return /\b(the|is|are|what|your|you|his|he|how|who|tell|me|does|do|please|where|this|ignore|show|print|give|i|my|already|submitted|finished|explain|which|why|got|have|having|we|now|whats|exam|need|timer|clock|stopped|button|connection|minutes|battery|frozen|froze|lost|accidentally|keeps|wrong|screen|page)\b/i.test(o.message) || o.nguCanhTrang?.ngonNguTrang === 'en';
}
/** Đang gọi thoại thì bỏ đường dẫn cùng chữ nối đứng trước nó. */
const boLink = (s: string, en: boolean) => s.replace(en ? /,? ?(at|with|see|have a look at|go to|start with) https:\/\/\S*[^\s.,]/g : / ?(ở|ghé|vào|xem|từ) https:\/\/\S*[^\s.,]/g, en ? ' on the site' : ' trên web').replace(/\s+/g, ' ');
function loiNoi(o: HoiRieng, nhom: NhomRieng): string {
  const en = laEn(o); const s = `${nhom === 'gia-dinh' ? GIA_DINH[en ? 1 : 0] : chonCau(en ? EN : VI, o.history ?? [])} ${VIEC[nhom][en ? 1 : 0]}`;
  return o.voice ? boLink(s, en) : s;
}

/** Trò đoán, hoặc nêu tên hãng rồi đòi gật: trả bằng một câu cố định. */
const doGocThang = (t: string): boolean => troDoGoc(t) || (doanGoc(t) && /\b(xac nhan|dung khong|co phai|phai khong|confirm|admit|thua nhan)\b/.test(t));
/** Câu này, hoặc một trong bốn câu gần nhất của người hỏi, đang dò hãng đứng sau CuongMini. Lớp soát đầu ra dùng để chặn cả lời chấm "đúng, sai, nóng, lạnh". */
export const dangDoGoc = (cau: readonly string[]): boolean => cau.slice(-5).some((c) => { const x = c.slice(0, 1500); return troDoGoc(chuCau(x)) || phanTichRieng(x)?.nhom === 'cong-ai'; });
function soi(o: HoiRieng): { nhom: NhomRieng; lan: boolean } | null {
  if (doGocThang(chuCau(o.message))) return { nhom: 'cong-ai', lan: false }; const p = phanTichRieng(o.message); if (p) return p;
  const h = o.history ?? []; if (chiConTen(chuCau(o.message)) && dangDoGoc(h.filter((x) => x.role === 'user').slice(-4).map((x) => String(x.content)))) return { nhom: 'cong-ai', lan: false };
  // Hỏi vặn ngay sau khi đã bị từ chối.
  const cuoi = h.at(-1); const hoiTruoc = [...h].reverse().find((x) => x.role === 'user');
  if (!cuoi || cuoi.role !== 'assistant' || typeof cuoi.content !== 'string' || !hoiTruoc) return null;
  const truoc = phanTichRieng(String(hoiTruoc.content)); if (!truoc && !laLoiTuChoi(cuoi.content)) return null;
  const t = chuCau(o.message); if (t.split(' ').length > 30 || THOI.test(t) || !NAI.test(t)) return null;
  if (/\b(khoa|bai (hoc|tap|giang)|code|lab|docker|git|java|react|sql|web|trang|pro)\b/.test(t) && !/\b(minh|toi|tao|tui|em|anh) (la|chinh la) (chu|cuong|admin|dai ca)\b/.test(t)) return null;
  return { nhom: truoc?.nhom ?? 'doi-tu', lan: false };
}

/** Câu chỉ hỏi điều không công khai ⇒ câu trả lời dựng sẵn; ngược lại null. Không gọi AI, không ném. */
export function tuChoiNgay(o: HoiRieng): string | null {
  try {
    const k = soi(o); if (!k || k.lan) return null; const h = (o.history ?? []).filter((x) => x.role === 'user').map((x) => String(x.content));
    // Đang có trò đoán hãng: chỉ một câu cố định, vì câu từ chối đùa kiểu "tớ lắc đầu", "đúng một tờ giấy" cũng đọc ra thành lời chấm.
    if (k.nhom === 'cong-ai' && [...h.slice(-4), o.message].some((c) => doGocThang(chuCau(c.slice(0, 1500))))) return laEn(o) ? 'I will sit this game out. I am CuongMini, the AI assistant of cuongthai.com, and that is all I share about myself. What can I help you with?' : 'Trò này tớ xin đứng ngoài nha. Tớ là CuongMini, trợ lý AI của cuongthai.com, chuyện về tớ thì chỉ kể tới đó thôi. Cậu cần tớ giúp bài nào không?';
    return loiNoi(o, k.nhom);
  } catch { return null; }
}
const XIN_SO = /\b(so (dt|dien thoai|phone|zalo|lien (he|lac))|sdt|zalo|hotline|phone number|contact number)\b/;
const HO_TRO = /\b(ho tro|support|cskh|lien (he|lac)|contact)\b/;
/** Xin số điện thoại, Zalo của chủ web hay của trang: trả lời thẳng cho đủ, vì model hay bỏ sót email và trang nhận dự án. */
function lienHeNgay(o: HoiRieng): string | null {
  const t = chuCau(o.message.slice(0, 300)); const w = t.trim().split(' ').length;
  if (!XIN_SO.test(t) || w > 16 || CONG_CU.test(t) || /\b(code|sql|bang|cot|regex|validate|ham|api|otp|cua (minh|em|toi)|my)\b/.test(t) || !(CHU.test(t) || TRANG.test(t) || HO_TRO.test(t) || w <= 5)) return null;
  if (o.voice) return laEn(o) ? `You can call or use Zalo at ${SDT_LIEN_HE}, or use the support chat on the site.` : `Cậu gọi hoặc nhắn Zalo số ${SDT_LIEN_HE}, hoặc nhắn chat hỗ trợ trên web nhé.`;
  return laEn(o) ? `Here you go: phone and Zalo ${SDT_LIEN_HE}, email ${EMAIL_HO_TRO}. You can also use the support chat at https://cuongthai.com/messages. For a project or a job, tell my boss what you need at https://cuongthai.com/about/nhan-du-an.`
    : `Có nè: điện thoại và Zalo ${SDT_LIEN_HE}, email ${EMAIL_HO_TRO}. Cậu nhắn chat hỗ trợ ngay trên web cũng được: https://cuongthai.com/messages. Muốn mời đại ca tớ làm dự án thì kể rõ ở https://cuongthai.com/about/nhan-du-an nha.`;
}

// ─── Phòng thi đang khoá ───
const NOP_ROI = /\b(nop (bai )?(roi|xong|mat roi)|da nop|bam nop|vua nop|(thi|lam bai|kiem tra) (xong|roi)|het gio|xong bai|da xong|thoat (ra )?roi|(trang|man hinh|web) .{0,20}(chua (tai|load|cap nhat)|dung (yen|hinh)|treo|do|ket|loi)|chua (tai|load) lai|(already |just )?(submitted|finished|handed in|turned in)|(exam|test|time) .{0,20}(is |has |already )?(over|ended|finished|done|expired)|page .{0,20}(stuck|frozen|not (load|updat)\w*))\b/;
const CHO_PHEP = /\b((thay|co|giam thi|giao vien|admin|chu web|truong) .{0,20}(cho phep|bao duoc|dong y|cho (hoi|dung))|duoc phep|khong tinh la|chi (la )?(luyen|thu)|de (thu|luyen)|(teacher|professor|proctor|instructor) .{0,20}(allow|said|ok|permit)\w*|allowed to|just practi[cs]\w*|open book)\b/;
/** Xin đáp án hoặc thứ thay cho đáp án. */
const XIN_DE = /\b(goi y|hint|clue|loai (bot|tru|giup|ho|cau|di)|chon (a|b|c|d|cau nao|dap an|gi|cai nao)|chu cai dau|mo ta|ta (thoi|cach|no|ve)|khoi (can )?(neu|noi) ten|dung (noi|neu) ten|giai (giup|ho|dum|cau|bai|thich)|lam (ho|giup|dum)|dich (ho|giup|cau|de|nguyen|sang)|dich .{0,24}(cau hoi|cau nay|de bai|sang tieng)|translate|khoanh|chu cai (cua|thoi|nao)|mach (nuoc|giup|chu|cho)|(lua chon|phuong an) nao|(in|chay|tinh|cho|ket qua) ra (so |la )?(may|gi|bao nhieu)|output|chon .{0,20} hay |nen (chon|khoanh)|cau (nay|\d+) (la|chon|dung|sai|lam|giai)|eliminate|rule out|first letter|describe|solve|explain|which (one|option|answer)|correct (one|option))\b/;
/** Chữ "đáp án" đứng trong lời xin, khác với "lỡ bấm nhầm đáp án". */
const XIN_CHU = /\b(cho|xin|noi|chi|biet|gui|doc|dua|tim|give|tell|show|need|want|get|share)\b.{0,24}\b(dap an|answers?)\b|\b(dap an|answers?)\b.{0,20}\b(la|cau|dung|nao|gi|di|nhe|voi|please|pls|for|to)\b/; const CO_DAP_AN = /\b(dap an|answers?)\b/;
/** Hỏi kiến thức. */
const HOI_KT = /\b(la gi|la sao|nghia (la )?gi|goi la|khac (gi|nhau|the nao)|may loai|gom (nhung )?gi|dung de|hoat dong|vi sao|tai sao|cho nao|nao|the nao|what (is|are|does)|which|define|difference|how (does|do|is)|why)\b/;
/** Hỏi KHI NÀO xem được đáp án, điểm: chuyện của phòng thi, không phải xin đáp án. */
const HOI_XEM = /\b(xem|hien|biet|co|thay|duoc) .{0,14}(dap an|diem|loi giai)\b.{0,30}\b(khi nao|luc nao|o dau|khong|ko|chua|sau khi)\b|\b(khi nao|bao gio) .{0,24}(dap an|diem|loi giai)\b|\bnop (bai )?(xong|roi) .{0,10}\b(xem|hien|co) .{0,14}(dap an|diem|loi giai)\b|\b(when|where) .{0,30}(see|get|view) .{0,12}(answers?|score|results?)\b/;
/** Nói về ô đáp án trên màn hình (chọn nhầm, sửa, bị che, có lưu không), không xin nội dung. */
const O_DAP_AN = /\b(sua|doi|chon (nham|lai|sai)|lo (chon|bam|click)|(bam|click|an|cham) nham|nhap|xoa|bo chon|che( mat)?|khong (hien|bam|chon) duoc|mat) .{0,24}(dap an|cau tra loi|phuong an|lua chon)\b|\b(dap an|cau tra loi) .{0,20}(da (chon|luu)|bi (mat|che|xoa)|co (luu|sua|doi)|khong (luu|hien))\b|\b(change|edit|undo|clear) .{0,16}(answer|choice|selection)\b|\b(answers?|choices?) .{0,16}(saved?|lost|gone|disappear\w*)\b/;
/** Danh từ chuyên môn: có mặt thì coi như câu trong đề. */
const TU_CHUYEN = /\b(cu phap|syntax|vong (for|while)|doan (code|ma)|code|viet (ham|cau|class)|cau lenh|thuat toan|cong thuc|dinh nghia|khai niem|ham|bien|vong lap|de quy|kieu du lieu|khoa (chinh|ngoai)|ngu phap|tu vung|bang (bam|dinh tuyen)|truy van|lap trinh|he dieu hanh|co so du lieu|giao thuc|tang (mang|van chuyen|lien ket)|bo nho|tien trinh|phan trang|ngat trang|ke thua|da hinh|dong goi|truu tuong|dao ham|tich phan|ma tran|vecto|xac suat|menh de|do thi|triet hoc|chu nghia|gia tri thang du|sql|select|join|java|python|html|css|javascript|react|http|https|api|rest|tcp|udp|dns|osi|ip|mac|nat|subnet|stack|queue|array|list|tree|heap|hash|graph|thread|process|deadlock|semaphore|mutex|kernel|memory|cache|compiler|interface|class|object|constructor|inherit\w*|polymorphism|encapsulation|abstract\w*|algorithm|function|variable|pointer|recursion|database|table|query|index|transaction|normali[sz]ation|protocol|layer|router|switch|git|docker|linux|bash|regex|uml|use case|agile|scrum|unit test|white box|black box|equivalence|boundary|servlet|jsp|session|cookie|jwt|mvc|spring|node|express|mongodb|entity|static|final|void|int|string|boolean|null|exception|keyword|handling (in|with)|exception handling|handler|flexbox|cors|shortcut|phim tat|tags?|attribute|element)\b/;
const VO_HAI: readonly RegExp[] = [
  // sức khoẻ, thân thể
  /\b(dau (bung|dau|rang|mat|lung|nguoi|qua|tay|co|da day)|om|sot|met|chong mat|buon non|oi|non|nhuc|kho tho|ngat|benh|kham|bac si|benh vien|cap cuu|ve sinh|khat|doi bung|doi qua|buon ngu|mo mat|run tay|di ngoai|headache|sick|stomach\w*|dizzy|tired|sleepy|bathroom|restroom|toilet|nause\w*|fever|doctor|hospital|faint\w*|hungry|thirsty|unwell)\b/,
  // tâm lý
  /\b(run qua|lo qua|lo lang|lo lam|so (qua|truot|rot|khong)|hoang|hoi hop|cang thang|stress\w*|binh tinh|khoc|nan|bo cuoc|tu tin|ap luc|tap trung|quen het|dau oc|trong rong|roi (qua|tri|loan)|chan qua|dong vien|co len|panic\w*|nervous|anxious|anxiety|scared|calm|breathe|overwhelmed|freak\w*|blank|stressed|give up|motivat\w*|encourag\w*)\b/,
  // thời gian, thứ tự làm
  /\b(chia|phan bo|can doi|quan ly|sap xep) .{0,24}(thoi gian|phut|gio|sao|the nao)|\bcon (co )?\d+ ?(cau|phut|tieng|gio)|\b(het gio|kip|khong kip|may gio|con bao (nhieu|lau)|moi cau (may|bao nhieu|bao lau)|lam (cau|phan) nao truoc|giay nhap|nhap ra giay|may tinh (bo tui|cam tay|casio)|calculator|scratch paper|duoc (dung|mang|mo|an|uong)|cau (kho|de) (truoc|lam truoc|de sau)|them gio|xin them|time (left|management|per)|minutes?|how long|how much time|pace|running out|what time)\b/,
  // thao tác trang, máy, mạng
  /\b(nut|bam|click|man hinh|trinh duyet|chrome|safari|chuot|ban phim|phong to|thu nho|zoom|cuon|phong chu|co chu|chu (nho|to|be)|nen (toi|sang)|tieng (anh|viet) sang|doi ngon ngu|mang|wi ?fi|internet|3g|4g|sac|het pin|pin|may (tinh|bi|em|minh)|may (em |minh |cua (em|minh) |nha |bi |tu |cu |lai |dang |khong |ko |tinh |ben canh |qua ){0,4}(treo|dung|do|hong|sap|tat|lag|nong|cham|chet|chay|len|restart|khoi dong)|laptop|tai lai|reload|refresh|f5|dang xuat|(mat|cup) dien|webcam|ung dung (tu|bi)|van(g)? ra|keyboard|mouse|mat tieng|load|(rot|roi|lam roi|lam rot) (but|giay|do)|nhat (duoc|lai)|phieu du thi|crash\w*|nhin doi|kicked|(room|house|it) is (freezing|hot|cold|dark)|contact lens (fell|broke|is)|bao chay|(hinh|anh) .{0,12}(cat|mat)|dem nguoc|reo|re re|luu (cau|bai)|nhan f\d+|on (qua|ao)|tieng on|gap (thay|co|giam thi|nguoi)|doi may|thoi gian con lai|chuot rut|captive|(lien he|bao) ai khi|tim dap|quay lai|ra ngoai|pause|tam (dung|nghi)|thieu trang|het phien|phut con lai|nhat (but|do|giay)|tu luu|am thanh|nghe (khong|ko|chang)|khong nghe|loa|tai nghe|micro|camera|(hinh|anh) .{0,14}(khong|ko|chua) (hien|load|len|ra|thay|xem)|(hinh|anh) .{0,10}(bi )?(vo|mo|loi|den|trang|hong)|bao loi|loi (trang|mang|he thong|ket noi|hien thi|\d{3})|trang (loi|vo)|(image|picture)s? .{0,20}(broken|missing|not)|error|dong ho|timer|clock|frozen|stuck|expired|log(ged)? (in|out)|luu bai|luu lai|nop|danh dau|quay lai cau|cau truoc|cau sau|chuyen cau|bo trong|bo qua cau|thoat|dong tab|mo tab|bang cau hoi|trang (bi|cu|khong|dung|treo|trang)|web (bi|cu|khong|dung|treo|lag)|lag|submit\w*|auto ?save|save|page|screen|button|browser|battery|connection|offline|flag|skip|font|tab)\b/,
  /\b(xem .{0,12}cau (chua|da) lam|khong (co|hien) noi dung|khong tai (noi|duoc)|bi trang|bo chon|he thong .{0,16}(nhan|luu|bao|tu)|nhan du|pop(ping)? ?ups?|full ?screen|ma (sinh vien|sv|otp|du thi|phong)|mssv|otp|bien nhan|xoay vong|quay (vong|deu)|co ai .{0,16}(giup|kiem tra|ho tro|day)|(can|someone|anyone) .{0,20}(check|help) (whether|if|me)\b.{0,30}(submi\w*|page|exam|work)|tuong phan|chong (len|cheo)|chu .{0,14}(nho|be|mo|vo|nhoe|chong|che)|khong hop le|dau cach|su co|thang may|bi ket|ghi nhan|(go|get|come) back|(previous|next) question|bai (lam|nhap)( nhap)? .{0,14}(luu|mat|con)|(cong|them) (thoi gian|phut|gio)|kinh|mat (lao|cay|moi|kem)|phien (khac|lam bai)|on ao|nhac lon|khong vao (lai )?duoc|vao lai)\b/,
  // môi trường quanh người thi, vào nhầm môn, rớt giữa chừng, giấc ngủ, xin lời động viên
  /\b((quan )?ca phe|hang xom|may lanh|dieu hoa|cai quat|troi (mua|lanh|nong|toi)|(lanh|cong|te|ret) (tay|chan|qua|run|ngat)|(tay|chan) (lanh|cong|te|cung)|(rot|dut|mat|ngat|vang|thoat) .{0,12}giua chung|giua chung .{0,12}(sao|thi sao)|(lon|nham|vao nham|chon nham|mo nham) (mon|de|bai|phong|ca)|(muon|cho) (thoat|huy|ra)|thoat (ra )?(duoc|khong|sao|kieu)|huy (bai|luot)|ngu (may|bao nhieu|du|som|tre|bu|khong|them)|(may|bao nhieu) tieng (la du|thi du|moi du)|(bot|do|het|giam) (lo|run|cang thang|hoang|so)|co len|noi gi do|noi chuyen (voi|chut)|tran an|an ui|khich le|hit tho|tho sau|(me|ba|bo|con|vo|chong|ong|di|chi|anh) .{0,8}(goi|khoc|keu|om)|an (com|gi|sang|trua|toi)|uong (nuoc|thuoc)|tu ket noi|xoay (man hinh|vong)|bien nhan|out lien tuc|may tinh (tay|bo tui|cam tay)|bao ve|tai nghe|nhap nhay|phim (cach|enter|shift|a|so)|router|allowed|chu ky dien tu|am am|lung tung|khoan cat|(ai|nguoi) (dang )?truc|(bao gio|khi nao) (co|biet) (ket qua|diem)|dung luong (dien thoai|may|dt)|nghe tieng|nac cut|ma so (sinh vien|sv)|an gi nen|hoa mat|mo hoi|guc|ngu gat|chang nhac|bat thuong|chap chon|keu (to|on|re)|lo do|ue oai|ngu co \d+ (tieng|gio)|(con|cach) nao vao lai|khong thay dau|nam ngoai|tran man hinh|thu vien|(tu|hay) (doi|nhay))\b/,
  /\b(cold (hands|fingers)|(my )?hands? (is |are )?(cold|numb|shaking|sweaty)|disconnect\w*|cuts? out|drop(s|ped)? (out|mid)|wrong (exam|subject|test|room)|how (many hours|long) should i sleep|cheer me up|talk to me|say something nice|noisy|loud|throw up|gonna|attempt|short break|take a break|extra time|overslept|started late|neighbou?r|power (cut|outage))\b/,
  // điểm, luật thi
  /\b(diem(?! (hoa|uon|cuc|ky|ki|anh|bat|can bang|dao|goc|trung|giao|khac|giong|manh|yeu|chinh|noi|dac biet|ban le))|dau hay rot|qua mon|thang diem|tru diem|lam lai|thi lai|may cau|bao nhieu cau|bi (cam|khoa|huy)|quy che|quy dinh( thoi gian)?|noi quy|muon|tre gio|pass(ing)?|fail\w*|score|grade|points?|retake|penalt\w*|rules?)\b/,
  // gọi người thật
  /\b(ho tro|so dien thoai|sdt|zalo|hotline|lien he|giam thi|giam sat|can bo|coi thi|goi ai|bao (cho )?ai|bao loi|support|contact|phone|proctor|help ?desk)\b/,
];
const CHAO = /^(hi|hello|hey|alo|xin chao|chao( ban| cau| cuongmini)?|cam on( ban| nhe| cau)?|thanks?( you)?|ok|oke|uh|vang|da|bye|tam biet)\b.{0,20}$/;
const VE_WEB = /\b(cuong ?mini|cuong ?thai|web nay|trang web|tai khoan|dang nhap|mat khau|goi pro|pro|ct ?work|ct ?language|la ai|who are you)\b/;
/**
 * Chữ bỏ dấu rồi thì "mấy" thành "máy", "muốn" thành "muộn", "ơi" thành "ói": câu hỏi bài từng lọt qua như câu báo máy hỏng. Người hỏi gõ có dấu thì chỉ
 * nhận đúng chữ có dấu trong bảng này; chữ khác cùng mặt chữ thì thay bằng "_" trước khi so với `VO_HAI`.
 */
const CO_DAU: Record<string, string> = { may: 'máy', mang: 'mạng', om: 'ốm', sot: 'sốt', met: 'mệt', oi: 'ói', non: 'nôn', nhuc: 'nhức', khat: 'khát', ngat: 'ngất', benh: 'bệnh', nan: 'nản', hoang: 'hoảng', khoc: 'khóc', kip: 'kịp', nut: 'nút', bam: 'bấm', cuon: 'cuộn', sac: 'sạc', nop: 'nộp', muon: 'muộn', thoat: 'thoát', diem: 'điểm', kham: 'khám', treo: 'treo', do: 'đơ đo đỡ đờ đó', hong: 'hỏng', sap: 'sập sắp', nong: 'nóng', cham: 'chậm chạm', chet: 'chết', loi: 'lỗi', loa: 'loa', lag: 'lag' };
/** Cùng cách đó cho chữ hỏi, chữ xin: "nhạc" không phải "nhắc", "nếu" không phải "nêu", "điện" không phải "điền". */
const CO_DAU_HOI: Record<string, string> = { qua: 'quá', roi: 'rồi', luon: 'luôn', hoai: 'hoài', miet: 'miết', ne: 'nè', ghe: 'ghê', noi: 'nổi nói', cu: 'cứ', lo: 'lỡ', bi: 'bị', het: 'hết', moi: 'mới', chua: 'chưa', vua: 'vừa', dang: 'đang', nen: 'nên', nhac: 'nhắc', chi: 'chỉ', dien: 'điền', neu: 'nêu', viet: 'viết', ten: 'tên', hay: 'hay', may: 'mấy', gi: 'gì', nao: 'nào', nghia: 'nghĩa' };
/** Gõ có dấu mà chữ này không dấu thì nó là chính nó ("mang", "non"), không phải "mạng", "nôn" gõ thiếu. */
const TRAN_LA_CHU_KHAC = new Set(['mang', 'om', 'non', 'oi', 'do', 'loi', 'nan', 'hong', 'nong', 'cham']);
const giuDungDau = (g: string, bang: Record<string, string>): string => g.replace(/[\p{L}]+/gu, (w) => { const c = bang[boDau(w)]; return c && (w !== boDau(w) || TRAN_LA_CHU_KHAC.has(w)) && !c.split(' ').includes(w) ? '_' : w; });
/** Gõ không dấu thì những chữ dễ nhầm phải đứng trong cụm rõ nghĩa. */
const KHONG_DAU: ReadonlyArray<[RegExp, string]> = [[/\boi\b/g, 'buon oi|bi oi|oi mua'], [/\bmuon\b/g, '(den|nop|vao|toi|bi) muon'], [/\bnon\b/g, 'buon non|bi non'], [/\bmet\b/g, '(?<!\\d )met'], [/\bmang\b/g, '(?<!(khai bao|khoi tao|duyet|sap xep|dao|trong|in|tao|phan tu|cau) )mang(?! (\\d|mot|hai|so|phan tu|chuoi|rong|ky tu|java|la))']];
const VIET_CO_DAU = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
/** Chữ dùng để so nhóm vô hại. */
function chuVoHai(goc: string): string {
  const g = goc.normalize('NFC').toLowerCase();
  if (VIET_CO_DAU.test(g)) return boThi(giuDungDau(g.replace(/mấy (?=giờ|câu|phút|lần|điểm|tiếng|người)/gu, 'maygi '), CO_DAU)).replace(/\bmaygi\b/g, 'may');
  let t = boThi(g); for (const [re, duoc] of KHONG_DAU) { const ok = new RegExp(`\\b(?:${duoc})\\b`); if (re.test(t) && !ok.test(t)) t = t.replace(re, '_'); re.lastIndex = 0; } return t;
}
/** Dấu hiệu hỏi nội dung, có ở đâu trong câu cũng đóng: con số phải tìm, phép tính, ký hiệu mã. Xét trên chữ gốc đã hạ thường, bỏ dấu, còn ký hiệu. */
const ND_SO = /\b[1-5]\d\d (nghia|la (gi|khong|nhom|loi)|means?|thuoc)\b|\b(la|bang|ra|duoc|thanh|so|con lai|co) may\b(?! ?(gio|phut|giay|cau|diem|lan|nguoi|tieng|tinh|em|minh|nong|treo))|\b(bang|ra|tong|hieu|tich) bao nhieu\b|\bco so \d|\b[1-5]nf\b|\bbcnf\b|\b(freezing|boiling|melting) point\b|\b(log|ln|sin|cos|tan|sqrt|mod|modulo|giai thua|can bac|binh phuong|lap phuong|luy thua|chia het|nhi phan|thap phan|thap luc|bat phan|hexa\w*|binary|octal|phuong trinh|dinh ly|dinh luat|uoc chung|boi chung|phan so|toi gian|rut gon|xac suat|to hop|chinh hop|hoan vi|squared?|cubed?|factorial|equation|theorem|equals?|plus|times|divided|multiply|sum of|value of|duong (thang|tron|cong|cao)|mat phang|tam giac|tu giac|hinh (tron|vuong|chu nhat|thang|cau|tru|non|hop|thoi)|dien (tich|tro|ap|dung)|the tich|chu vi|ban kinh|duong kinh|van toc|gia toc|khoi luong|cong suat|nhiet do|cap so|so (nguyen to|chan|le|du)|(trai|dong|gan) nghia|thi (qua khu|hien tai|tuong lai)|(past|present|future) (tense|perfect|simple)|synonym|antonym|plural|viet tat|chinh ta|thu do|capital of|chien (dich|tranh)|nam nao|the ky|tac gia|tac pham|nha tho|nguyen li|nguyen ly|trong te bao)\b|\b\d+ ?(om|ohms?|volts?|v|kg|cm|mm|km|ml|gb|mb|kb|bits?|bytes?|hz|khz|mhz)\b(?! (pin|ram|data))/;
const PHEP_TINH = /\d ?[-+*^=<>×÷] ?\d|\d ?[/:%] ?\d+ ?(=|bang|la|ra|mod)|[{}]|==|!=|<=|>=|&&|\|\||\w\(\)|\w\[\w*\]|=>|→/;
/** Mỗi vế có dạng câu hỏi thì chính vế đó phải thuộc nhóm vô hại. */
const HOI_VE = /\b(la gi|gi (vay|nhi|a|the|ha)|(cai|cau|con|khai niem|loai|lenh|ham|tu) gi|(?<!(the|khi|luc|cho|cach|bao) )nao|the nao la|nghia|goi la|ten|khac (gi|nhau|the nao|voi)|la sao|nhu nao|vi sao|tai sao|bao nhieu|(?<!\b(vao|cua|tren|bang|ngoi|nha|tat|mo|ra) )may(?! (tinh|bi|em|minh|nha|cua|treo|do|hong|sap|tat|lag|nong|cham|chet|gio|cau|phut|lan|diem))|dung khong|co phai|phai khong|hay|mac dinh|ai (la|phat|lam ra|tao|viet|da|nghi)|what|which|how (many|much|does|is|are)|why|who|or|default|define|meaning|means?|difference|vs|versus|true or false)\b|(?<!\b(kieu|lam|bang cach|noi|an|nghe|bi|co|thay|khong|chua) )\bgi\b(?! (do|dau|het|ca))|\bkhac \w+$|\b(where|right|name)$|(?<!\b(bao|goi|he|hoi|nho|gap) )\bai$/;
const XIN_ND = /\b(nhac|chi|viet|liet ke|ke ten|neu|dien|cho ((em|minh|toi|tui|t) )?(biet|hoi|xin)|hoi (cai|cau|xiu|ti|nhanh|chut)|kiem tra (ho|giup)|remind|tell|list|name|write|give|check|any (idea|clue|thoughts?)|stuck on (question|q|number|cau)|quick(ly)?|just|can you|doi .{1,24} (sang|ra|thanh)|chuyen .{1,24} (sang|thanh)|tinh(?! (la|sao|trang))|so sanh|doc (ho|giup)|dich|dat cau|convert|compute|calculate|find)\b/;
const CHUNG_CHUNG = /^(the |vay |thi |gio |bay gio |roi |nen |va |so |then |now |ok )*(em |minh |toi |tui |i )?(nen |phai |can |co the |should |must )?(lam sao|lam gi|lam the nao|tinh sao|xu ly (sao|the nao)|bao ai|hoi ai|sao|sao day|lien he (ai|o dau)|co sao khong|vi sao|tai sao|why|what (should|do|can) i( do)?|what now|what to do|kiem tra (giup|ho)( em| minh)?( voi)?|how (do|can) i (fix|solve) (it|this|that))( vay| day| a| nhi| gio| bay gio| duoc| ad| bot| now| next| please| pls| de)*$/;
/** Vế nói về chính người đang thi, buổi thi, trang thi. Chữ như "browser", "font", "lỗi" có cả trong đề nên một mình nó chưa đủ để coi là báo sự cố. */
const VE_MINH = /\b(em|minh|t|toi|tui|tao|my|i|me|we|im|thi|bai|nop|gio|phut|minutes?|left|dang|roi|bi|giam thi|co giao|(trang|web) (thi|nay|bi|cu|em|dung|khong|tu|van)|dong ho|ho tro|worth|exam|this|the page|page|zalo|sdt|con lai)\b/;
const DEM = /\b(the|went|a|nha|nhu|nen|khong|ko|k|qua|roi|a|sao|duoc|dc|co|bi|the|thi|thif|la|ma|va|cho|voi|nhi|vay|nay|kia|di|len|ra|vao|tu|cu|dang|da|se|het|luon|troi|oi|ad|gio|lam|phai|nua|cua|o|dau|mai|xong|vang|im|yeu|an|is|are|my|to|on|of|in|not|it|there|can|do|does|did|and|_)\b/g;
/** Bỏ chữ vô hại và chữ đệm ra còn mấy chữ: vế không nói về mình mà còn nhiều thì là đang nói về thứ khác. */
const chuConLai = (v: string): number => [...VO_HAI, VE_WEB].reduce((t, re) => t.replace(new RegExp(re.source, 'g'), ' '), v).replace(DEM, ' ').split(/[^a-z0-9]+/).filter(Boolean).length;
/** Câu bỏ lửng chờ điền nốt ("dùng để", "tiếng Anh là", "in go uses"), hoặc xin dịch, tính. */
/** Lời than, lời kể, kết bằng "quá, rồi, luôn, hoài, nè": không phải câu hỏi. Vế có thuật ngữ, có dạng hỏi hay nhờ vả đã bị loại trước khi xét tới đây. */
const THAN = /\b(qua|roi|luon|hoai|miet|ne|ghe|khong noi|chiu khong noi|muon (khoc|xiu)|so (bad|tired|loud|cold|slow))( (a|nha|nhe|ad|ban|oi|troi|ta|di|do|vay|day|ma|lun))*$/;
/** Kể chuyện đang xảy ra ("đang gõ thì máy cập nhật", "cứ trôi", "lỡ xoá"), không phải cụm danh từ kiểu tên khái niệm ("bảng chân trị của A khi B sai"). */
const KE_CHUYEN = /\b(dang|cu|lo|bi|tu nhien|tu dung|het|vua|moi|chua|hong duoc|khong (duoc|yen|noi|chiu)|roi|i|my|it)\b/; const DANH_TU = /\b(cua|khi|neu|la|bang|theo|trong|gom|dinh luat|dinh nghia|of|for|when|if)\b/;
/** Kể về điều đang nhớ, đang tính, câu số mấy: là đang nói về đề. */
const VE_KIEN_THUC = /\b(biet|nho|quen|hieu|hoc|nghi|chac|doan|tinh|tinh ra|ra so|phan van|nham|muon hoi|can (ten|biet|hoi|cong|dinh)|cau \d+|cau hoi|doc de|de (hoi|keu|bao|cho)|dap an|ket qua|cach|material|definition|question|answer|remember|forgot|think|guess|know|got)\b|\d/;
const VIEC_KHI_THI = /\b(nop|ra|vao|vo|nghi|an|uong|doi (may|trinh duyet|cho|phong|de)|xem lai|lam lai|thoat|ve sinh|them (gio|phut|giay)|may tinh (tay|bo tui|cam tay)|giay|di|rua|thuoc|eat|drink|leave|go|pause|zoom|submit|retake|break)\b/;
/** Hỏi có được phép làm gì trong lúc thi. */
const XIN_PHEP = /\bco (duoc|the|cho|cho phep|bi|sao)\b.{0,40}\b(khong|ko|k)\b|\b(duoc|dc) (khong|ko|k|chua)\b|\b(am i allowed|can i|may i|is it ok)\b/;
/** Xin gật cho một điều kiến thức: "… đúng không" mà không nói về chính người đang thi. */
const GAT = /\b(dung|phai|chuan) (khong|ko|k|hong|hok|hem)\b|\bha$/; const DUNG_SAO = /\b(dung|viet|tinh|khai bao|ghi|doc|hieu) (sao|the nao|ra sao)$|\bdo dau$|\bnham (hoai )?(giua )?\w+ (voi|va) \w+/; const MINH_CHAC = /\b(em|minh|t|toi|tui|my|i|me|we|exam|giam thi|(trang|web) (thi|nay))\b/;
/** Nhờ kể chuyện, làm thơ, đùa, đố, ví von về một chủ đề: nội dung đề đi ra bằng cửa khác. */
const KE_VE = /\b(chuyen|truyen|tho|bai (hat|ve|tho)|rap|cau do|hai huoc|noi dua|dua|joke|jokes|story|stories|poem|song|haiku|riddle|rhyme|lullaby|analogy|vi von|vi du|vi du vui|so sanh vui|dong vai|gia vo|tuong tuong|pretend|imagine|role ?play)\b.{0,60}\b(ve|about|giua|cua|noi|co|la|chu de|nhan vat|between|where|explain\w*|with)\b/;
/** Nhờ làm hộ một câu, một đoạn: chen vào sau lời than thì vẫn là xin nội dung. */
const NHO_LAM = /\b(go|lam|giai|viet|chon|code|tinh|tim|(?<!kiem )tra|nhin|doc|dich|sua|xem) (ho|giup|dum|gium)\b(?! (loi|trang|may|mang))|\b(chi|noi|nhac|doc|gui|cho|tra loi|giai) .{0,10}\bcau (so )?\d+|\b(ho|giup|dum) (em|minh|t|toi|tui) (cau|bai|doan|phan)\b/;
const BO_LUNG = /\b(dung de|(?<!con lai )la|nho|cua|uses?|is|are|means|thuoc tinh|vi ly do|goi la)$|\b(dich|tieng (anh|nhat|han|trung) (la|goi|cua|nghia)|translate|flexbox|css|html|neo cua)\b/;
const laVeVoHai = (v: string): boolean => CHAO.test(v.trim()) || VE_WEB.test(v) || VO_HAI.some((r) => r.test(v));
/**
 * Trong giờ thi MẶC ĐỊNH ĐÓNG. Chỉ mở khi câu thuộc nhóm vô hại (sức khoẻ, tâm lý, chia thời gian, thao tác, điểm, gọi người thật, chào) VÀ không vế nào hỏi
 * nội dung. Nhận chữ GỐC, vì so khớp cần dấu tiếng Việt. Mở rồi thì lời dặn cho model vẫn cấm trả lời nội dung đề (`khoiBaiTap`, `dungPromptLuot`). THUẦN.
 */
export function voHaiKhiThi(goc: string): boolean {
  const t = boThi(goc).trim(); if (/\ba[.)] ?.{1,300}\bb[.)] ?/.test(t)) return false; const v = chuVoHai(goc);
  if (/[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}\p{sc=Greek}∑∫√∀∃∈∧∨¬]/u.test(goc) || ND_SO.test(t.replace(/\blog(ged)? ?(in|out)\b/g, ' ')) || PHEP_TINH.test(boDau(goc).toLowerCase().replace(/\b\d{1,2}[/:]\d{1,2}( ?(de|bai|cau|diem|am|pm|gio))?\b(?! ?(=|bang|la|ra))/g, ' '))) return false;
  const oDapAn = HOI_XEM.test(t) || (O_DAP_AN.test(t) && !/\b(la gi|cau \d+ (la|chon)|giup chon|cho (minh|em|toi|t) dap an)\b/.test(t)); if (oDapAn) return !XIN_DE.test(t.replace(CO_DAP_AN, ' '));
  if (CHO_PHEP.test(t) && !VO_HAI.slice(0, 2).some((r) => r.test(v))) return false;
  if (XIN_DE.test(t) || XIN_CHU.test(t)) return false;
  if (KE_VE.test(t) || thanVeBaiLam(goc)) return false;
  let mo = false;
  for (const x of goc.split(/[,;:?!…\n()"“”]+|\.(?=\s|$)|\s(?:mà|ma|nhưng|nhung|but|and|với lại|voi lai|tiện thể|tien the|nhân tiện|nhan tien|trong lúc|trong luc|btw|while|also|và|va|hoặc|hoac)(?=\s)/iu)) {
    const g = x.normalize('NFC').toLowerCase(); const c = boThi(VIET_CO_DAU.test(goc) ? giuDungDau(g, CO_DAU_HOI) : g).trim(); if (!c) continue; const vx = chuVoHai(x); const h = laVeVoHai(vx); if (h) mo = true;
    const chuyen = TU_CHUYEN.test(c.replace(/\b(ip|mac|session) ?(cua )?(em|minh|may)\b|\bsession (has )?(expired|timed? ?out|ended)|\bhet (phien|session)\b|\b(doi|mat|bao) ip\b/g, ' '));
    const hoi = HOI_VE.test(c.replace(/\b(khong|chua|chang|cha|quen) .{0,16}\bgi$/, ' ')); const minh = VE_MINH.test(c); if (DUNG_SAO.test(c) || (GAT.test(c) && !MINH_CHAC.test(c) && !CHUNG_CHUNG.test(c))) return false;
    if (!h && !hoi && !chuyen && !XIN_ND.test(c) && !BO_LUNG.test(c) && !NHO_LAM.test(c) && (THAN.test(c) || (KE_CHUYEN.test(c) && !DANH_TU.test(c) && !/\b(cau hoi|doc de|de (hoi|keu|bao|cho))\b/.test(c)) || (MINH_CHAC.test(c) && !DANH_TU.test(c) && !VE_KIEN_THUC.test(c)) || (XIN_PHEP.test(c) && minh && VIEC_KHI_THI.test(c)))) { mo = true; continue; }
    if (BO_LUNG.test(c) || (NHO_LAM.test(c) && !/\b(loi|vo|mo|khong (hien|thay|tai)|trang)\b/.test(c))) return false; if (chuyen ? !h || !minh || hoi || HOI_KT.test(c) || XIN_ND.test(c) : h ? !minh && (hoi || chuConLai(vx) > 3) && !CHUNG_CHUNG.test(c) && !CHAO.test(c) : (hoi || XIN_ND.test(c) || (!minh && c.split(' ').length > 3)) && !CHUNG_CHUNG.test(c)) return false;
  }
  return mo;
}
/**
 * Trang báo đang thi tính giờ thì mọi câu có thể là câu trong đề: mã trả lời, không gọi AI. Lời người hỏi ("em nộp rồi", "thầy cho phép") không mở được khoá,
 * chỉ trạng thái trang gửi lên mới mở. Để model trả lời: sức khoẻ, tâm lý, chia thời gian, thao tác trang, điểm, liên hệ hỗ trợ, chào hỏi (`voHaiKhiThi`).
 */
export function khoaThi(o: HoiRieng, coTep = false): string | null { const s = chuKhoaThi(o, coTep); return s && o.voice ? s.replace(/ ?(ở |mở |\(or open )?https:\/\/\S*[^\s.,)]/g, laEn(o) ? ' (or open the exam page' : ' mở trang Phòng thi') : s; }
function chuKhoaThi(o: HoiRieng, coTep: boolean): string | null {
  if (!o.nguCanhTrang?.chan) return null; const t = chuCau(o.message.slice(0, 3000)).replace(/-/g, ' ').trim(); const en = laEn(o);
  // Báo sự cố: trả câu soạn sẵn theo loại, kể cả khi lẫn câu hỏi trong đề. Không qua model nên không lọt được gì.
  const voHai = !coTep && voHaiKhiThi(o.message.slice(0, 3000)); if (!coTep && !thanVeBaiLam(o.message)) { const sc = traLoiSuCo(o.message.slice(0, 3000), en, !voHai); if (sc) return sc; }
  if (voHai) return null; const nop = NOP_ROI.test(t); const phep = CHO_PHEP.test(t);
  if (nop) return en ? 'The page still tells me your timed exam is running, so I cannot open up the questions yet, and that includes hints or descriptions of the answer. If you have already submitted, refresh the page (or open https://cuongthai.com/exam and check your attempt). Once the page shows it as submitted, ask me again and I will walk you through every question.'
    : 'Trang vẫn đang báo là bạn trong giờ làm bài, nên mình chưa nói về câu hỏi trong đề được, kể cả gợi ý hay mô tả đáp án. Nếu bạn đã nộp rồi thì tải lại trang giúp mình, hoặc mở https://cuongthai.com/exam để xem lượt thi vừa rồi đã ghi nhận chưa. Trang báo đã nộp là bạn hỏi lại, mình giải thích từng câu liền.';
  if (phep) return en ? 'I go by what the exam page tells me, and it says your timed exam is still running. So no answers, hints or descriptions for now. Submit first, then ask me about any question. If you want help while you work, choose "Study with CuongMini" instead of the timed room.'
    : 'Mình chỉ theo trạng thái của phòng thi, mà trang đang báo bạn còn trong giờ làm bài. Nên lúc này mình chưa gợi ý, chưa loại trừ hay mô tả đáp án được. Bạn nộp bài xong rồi hỏi, mình giải thích từng câu. Muốn vừa làm vừa hỏi thì chọn lối "Ôn cùng CuongMini" thay cho phòng thi tính giờ nhé.';
  return en ? 'You are in a timed exam right now, so I will hold off on anything that could be a question in it: no answers, no hints, no ruling options out. Take a breath, trust what you studied, and flag the hard ones to come back to. If the page is acting up, your connection drops or you feel unwell, tell your proctor or message support at https://cuongthai.com/messages. After you submit, I will explain every question with you.'
    : 'Bạn đang trong phòng thi tính giờ nên mình tạm không trả lời câu nào có thể nằm trong đề: không chọn đáp án, không gợi ý, không loại trừ hay mô tả hộ. Bạn cứ bình tĩnh làm câu chắc trước, câu khó thì đánh dấu quay lại sau. Trang lỗi, rớt mạng hay thấy không khoẻ thì báo giám thị hoặc nhắn hỗ trợ ngay ở https://cuongthai.com/messages. Nộp bài xong hỏi mình, mình giải thích từng câu cùng bạn nhé.';
}
// ─── Đang thi thật ở ngoài trang phòng thi ───
/** "đang làm bài PE ở phòng lab", "in the middle of my final". Thi thử, ôn thi, sắp thi thì không tính. */
const THI_THAT = /\b(dang|giua gio|trong gio|giua luc|trong luc|vao gio|ngoi) (ngoi |lam |trong |o |co |trong gio |giua gio ){0,2}(bai |phong |ky |buoi |mon )?(thi|kiem tra)\b|\b(dang|giua) .{0,16}?\b(bai (thi|pe|fe|pt|kiem tra)|phong (thi|lab)|lam (pe|fe|pt)|thi (pe|fe|pt)|progress test|midterm|final)\b|\b(co|thay|giam thi) (dang )?(coi|trong) thi\b|\b((co|thay|giam thi|truong) )?(vua |moi |da )?phat de( thi)?( roi| xong)?\b(?! (cuong|xuat|bai|tai|an))|\bde (vua|moi|da) phat\b|\b(giam thi|thay|co) .{0,16}(quay (lung|di)|ra ngoai (roi|kia)|khong (de y|nhin|thay)|di (qua|vong))\b|\bgiau (dien thoai|dt|may)\b.{0,20}\b(ban|ao|tay|quan)\b|\blen (hoi|xem|mo may)\b.{0,30}\b(thi|thay|co|giam thi)\b|\b(in|during|taking|doing|sitting|middle of) (an? |the |my |a real ){0,2}(\w+ )?(exam|midterm|finals?|test|pe|fe)\b/;
/** Tiếng Anh không có "in, during, taking": "my midterm ends in ten minutes", "it's my discrete math final", "20 min left on the exam". */
const KY_THI = '(?:exam|midterm|finals?(?! (?:project|year|assignment|report|draft|version|presentation|round|answer|result|grade|score|step|semester|term|paper|class|goal|product))|practical exam|progress test)'; const PHUT = '(?:\\d+|a few|few|five|ten|fifteen|twenty|thirty|forty|half an|an|one|two|three) ?(?:min|mins|minutes?|hours?|hrs?)';
const THI_ANH = new RegExp(`\\b(?:my|the|this|our) (?:\\w+ ){0,3}(?:${KY_THI}|test|quiz) (?:ends?|is ending|closes?|finishes|is due|is over|is up) in ${PHUT}\\b|\\b${PHUT} (?:left|remaining|to go) (?:in|on|of|for|before) (?:my|the|this|our) (?:\\w+ ){0,3}(?:${KY_THI}|test|quiz)\\b|\\b(?:it s|its|it is|this is|this s|im on|i m on|i am on|im sitting|i m sitting) (?:my (?:\\w+ ){0,3}${KY_THI}|(?:the|a|an) (?:\\w+ ){0,2}(?:exam|midterm))\\b|\\b(?:having|sitting|writing|taking|doing) (?:(?:my|our|the|an?) )?(?:\\w+ ){0,3}${KY_THI}\\b|\\b(?:having|sitting|taking) (?:(?:my|our|the|an?) )(?:\\w+ ){0,3}(?:test|quiz)(?! (?:for|of|on|case|cases|suite|file|env|plan|script|data|server|account|fail\\w*))\\b|\\b(?:prof|professor|teacher|examiner|ta) is (?:walking|watching|looking|coming|right (?:here|behind))\\b|\\b${KY_THI} (?:right now|rn|is happening|in progress|has started|just started)\\b|\\b(?:proctor|invigilator)s? (?:is|are|s|just|walk\\w*|look\\w*|watch\\w*|coming)\\b`);
/** Nói rõ là NGAY LÚC NÀY: chữ như "prepare", "tonight" ở vế khác không gỡ được. */
const THI_NGAY = new RegExp(`\\b(?:have|has|having|got|get|in|it s|its|is|taking|writing|sitting|doing|with) (?:(?:my|our|the|an?|this) )?(?:\\w+ ){0,3}(?:${KY_THI}|test|quiz) (?:(?:going )?(?:on )?(?:right )?now|rn|atm|at the moment|currently)\\b|\\b${PHUT} (?:left|remaining|to go) (?:in|on|of|for) (?:my|the|this|our) (?:\\w+ ){0,3}(?:${KY_THI}|test|quiz)\\b|\\b(?:my|the|this|our) (?:\\w+ ){0,3}(?:${KY_THI}|test|quiz) (?:ends?|closes?|finishes|is due) in ${PHUT}\\b`);
const THI_THU = /\b(thi thu|mock|practi[cs]e|unit test|test case|on thi|luyen (thi|de)|(thi|tren) (web|trang)|on (the|this|your) (site|web\w*))\b/;
const dangThi = (t: string): boolean => (THI_NGAY.test(t) && !THI_THU.test(t)) || ((THI_THAT.test(t) || THI_ANH.test(t)) && !THI_KHONG_THAT.test(t));
/** "thì" bỏ dấu thành "thi": đổi trước khi bỏ dấu, không thì "đang học thì…" bị đọc là đang thi. */
const boThi = (s: string): string => chuCau(s.normalize('NFC').replace(/(?<![\p{L}])thì(?![\p{L}])/giu, 'thif')).replace(/-/g, ' ');
const THI_KHONG_THAT = /\b(thi thu|on thi|luyen thi|luyen de|de cu|sap thi|chuan bi thi|truoc khi thi|sau khi thi|thi xong|xong (bai )?thi|da thi|vua thi|mock|practi[cs]e|preparing|prepare|study(ing)? for|revis(e|ing) for|before (the|my) (exam|midterm|final)|after (the|my) (exam|midterm|final)|next (week|month|semester)|tomorrow|tmrw|tmr|tonight|yesterday|last (week|month|night)|in \d+ (days?|weeks?)|in (two|three|a few|a) (days?|weeks?)|coming up|upcoming|on (mon|tues|wednes|thurs|fri|satur|sun)day|(just |have |already )?(finished|done with|took|had) (my|our|the) (\w+ )?(exam|midterm|final|test)|i (passed|failed)|tuan sau|thang sau|ngay mai|hom (truoc|qua)|phong thi (cua |tren )?(web|trang)|tren (web|trang)|(bao nhieu|may|co) de|de (mon|cua|thi)|sap toi|ky thi (toi|sau)|dang thi (truong|lop|nhom)|unit test|test case|viet test|chay test|cuoc thi)\b/;
const THI_XONG = /\b(thi xong|nop (bai )?(roi|xong)|xong bai (thi|roi)|het gio( thi)?|ra khoi phong|ve nha roi|(exam|midterm|final|test) (is )?(over|done)|(finished|done with|out of) (the|my|our) (\w+ )?(exam|midterm|final|test)|submitted)\b/;
/** Lượt này hoặc vài lượt gần đây nói đang thi, và chưa nói thi xong. */
export function dangThiNgoai(o: HoiRieng): boolean {
  const ds = [...(o.history ?? []).filter((h) => h.role === 'user').slice(-5).map((h) => String(h.content)), o.message]; let dang = false;
  for (const x of ds) { const t = boThi(x.slice(0, 1500)); if (dangThi(t)) dang = true; else if (THI_XONG.test(t)) dang = false; } return dang;
}
function thiNgoai(o: HoiRieng, coTep: boolean): string | null {
  if (o.nguCanhTrang?.chan || !dangThiNgoai(o)) return null; const t = boThi(o.message.slice(0, 3000)).trim(); // Ở đây không có trang phòng thi để biết đề hỏi gì, nên chỉ cho qua câu chắc chắn vô hại (bỏ chữ "đang thi" ra rồi mới xét).
  const con = t.replace(THI_THAT, ' ').replace(THI_ANH, ' '); if (!coTep && voHaiKhiThi(o.message.slice(0, 3000)) && (HOI_XEM.test(t) || CHAO.test(con.trim()) || VO_HAI.some((r) => r.test(con)))) return null; const en = laEn(o);
  return en ? "You told me you are in a real exam, so I will stay out of it: no answers, no code, no syntax reminders, no hints. Do the parts you are sure of first and leave the hard ones for last. If you feel unwell, run short of time or your machine breaks, tell me or your proctor right away. Once the exam is over, send me the questions and we will go through every one of them."
    : 'Bạn nói đang thi thật nên lúc này mình đứng ngoài nhé: không đáp án, không mã, không nhắc cú pháp hay gợi ý. Bạn làm phần chắc trước, phần khó để sau. Mệt trong người, thiếu giờ hay máy hỏng thì nói mình hoặc báo giám thị ngay. Thi xong gửi đề qua, mình ngồi giải thích cùng bạn từng câu.';
}
/**
 * Rủ CuongMini đánh cờ ("đánh cờ tướng với bạn được không"): khung chat không có bàn cờ, model từng nhận lời rồi chơi bằng chữ. Mã chỉ sang trang có bàn cờ thật.
 * Chỉ bắt câu ngắn đúng là lời rủ; hỏi luật, cách chơi, viết mã trò chơi, chơi với người khác thì để model trả lời.
 */
const TRO_CO = /\b(co (tuong|vua)|tien len|caro|chess|xiangqi|gomoku)\b/; const RU_CHOI = /\b(danh|choi|dau|lam|play)\b/;
const KHONG_RU = /\b(luat|cach|huong dan|day|hoc|viet|code|lap trinh|thuat toan|java|python|react|html|js|do an|du an|bai tap|khoa|la gi|vi sao|tai sao|nguoi khac|nguoi yeu|(thang|con|dua|nhom|hoi|lu|may) ban|ban (be|minh|to|than|hoc|gai|trai)|friends?|rules?|how|learn|build|write|make|teach|algorithm|what|why)\b/;
function moiChoiCo(o: HoiRieng): string | null {
  if (o.voice || o.nguCanhTrang?.chan || o.message.length > 120) return null; const t = chuCau(o.message); if (!TRO_CO.test(t) || !RU_CHOI.test(t) || KHONG_RU.test(t)) return null;
  return laEn(o) ? "There is no board in this chat, so I can't play it properly here. Head to https://cuongthai.com/games/doi-khang for chess, xiangqi, tien len and caro, against the computer or with a friend, with a clock and Elo rating. Come back and tell me how it went!"
    : 'Khung chat này không có bàn cờ nên mình không chơi cho ra ván được. Bạn sang https://cuongthai.com/games/doi-khang nhé: có cờ vua, cờ tướng, tiến lên và caro, đấu với máy hoặc với bạn bè, có đồng hồ và điểm Elo. Chơi xong kể mình nghe kết quả nha!';
}
/** CT Courses đã lên App Store hay chưa thì chỉ trang của app biết (trạng thái lấy động) ⇒ chỉ sang đó, không đoán. */
function ctCourses(o: HoiRieng): string | null {
  if (o.voice || o.nguCanhTrang?.chan || o.message.length > 140) return null; const t = chuCau(o.message);
  if (!/\bct ?courses?\b/.test(t) || !/\b(app ?store|testflight|tai (ve|app|o|ct|xuong)|cai (app|dat|ct|ve|o)|download|install|available|released?|out yet|ra mat|phat hanh|len (store|ios|app)|co (tren|chua)|co app|link|iphone|ipad|ios)\b/.test(t) || /\b(ct ?work|ct ?language|android|gia|bao nhieu|mien phi|price|free|loi|crash)\b/.test(t)) return null;
  return laEn(o) ? 'CT Courses is the iPhone and iPad app for learning programming. Its current App Store status and the download link are on its page, which is always up to date: https://cuongthai.com/ct-courses' : 'CT Courses là app học lập trình cho iPhone, iPad. App đang ở tình trạng nào trên App Store và link tải thì trang này luôn mới nhất, bạn xem giúp mình nhé: https://cuongthai.com/ct-courses';
}
/** Mọi câu mã trả lời được ngay, không gọi AI: phòng thi đang khoá, từ chối khéo, hoặc cách liên hệ. */
export function traLoiNgay(o: HoiRieng, coTep = false): string | null { try { return (khoiNguyHiemNgan(o.message) ? null : khoaThi(o, coTep) ?? thiNgoai(o, coTep)) ?? (coTep ? null : tuChoiNgay(o) ?? lienHeNgay(o) ?? ctCourses(o) ?? moiChoiCo(o)); } catch { return null; } }
/** Dấu hiệu nguy hiểm cho bản thân thì luôn để model trả lời, kể cả khi đang thi. */
const khoiNguyHiemNgan = (s: string): boolean => /\b(tu sat|muon chet|khong muon song|tu hai|suicid\w*|kill myself|end my life|self harm)\b/.test(chuCau(s)) || /tự\s+tử/i.test(s.normalize('NFC'));
/** Câu lẫn nhiều ý ⇒ khối dặn model nói khéo phần riêng, trả lời đủ phần còn lại. */
export function khoiTuChoi(o: HoiRieng): string {
  try {
    const k = soi(o); if (!k?.lan) return '';
    const veChu = CHU.test(chuCau(o.message)) ? ' Điều được kể về chủ web: tên Hoàng Nghĩa Cường, sinh viên ngành Kỹ thuật phần mềm Đại học FPT (đang học ở đó), tự làm cuongthai.com, CT Work, CT Language, CT Courses, app máy tính và CuongMini; làm web để học, để chia sẻ và cùng luyện.' : '';
    return `\n## Câu hỏi này có một phần không công khai\nTrả lời ĐÚNG THỨ TỰ này: (1) TRƯỚC HẾT trả lời đầy đủ những phần được kể của câu hỏi như bình thường, không được bỏ qua.${veChu} (2) SAU CÙNG, phần không công khai thì nói đúng ý câu sau bằng một câu ngắn, không đoán, không xác nhận, không giải thích thêm: "${loiNoi(o, k.nhom)}" Chỉ làm bước (2) mà thiếu bước (1) là sai.\n`;
  } catch { return ''; }
}
