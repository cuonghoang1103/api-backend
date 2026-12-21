/**
 * Thẻ "Trợ lý AI": trò chuyện bằng lời với Claude Code CÓ SẴN trên máy (tài khoản Claude của người dùng). Trợ lý
 * chỉ dùng công cụ MCP của trình dựng ⇒ mọi thay đổi là lệnh (⌘Z được); từng bước nó làm hiện ngay trong khung chat.
 */
import { Fragment, useEffect, useRef, useState, type ElementType } from 'react';
import { MO_TA_LENH, TIEN_TO_LUOT, type Lenh } from '../../shared/lenh';
import { Icon } from '../Hinh';
import type { ThucHien } from './TrinhDung';
import { datLuotGop, layLuotGop } from './troLyCongCu';
import { boLuot, ganLuot } from './phienDung';
import { DeXuatDung } from './DeXuatDung';
import { BangViral } from './BangViral';
import { ChonNaoTroLy, useNaoTroLy, type NaoTroLy } from './ChonNaoTroLy';
import { CongThucChat, type CauGui, type ChipCongThuc } from './CongThucChat';
import { dungChuoi, SU_KIEN_BUOC, type BuocDaChay } from './congCu/congThuc';
import { promptDayDu } from '../../shared/congThuc';
import { goiCongCu } from './troLyCongCu';
import type { DuAn } from '../../shared/duAn';
import {
  buocCongThuc, cauDaXong, chipTheoNguCanh, nhanBuoc, ketThucLuot, kiemHoanTacLuot, loiBuocLuot, luotMoi, nguCanhChip, themBuocLuot, vungThayDoi,
  xongBuocLuot, type ChipGoiY, type LichSuDoc, type LuotTroLy, type VungSua,
} from './troLyBuoc';

/** Vùng vừa sửa của lượt đã xong (tính một lần / lượt — so JSON lớp, clip…). */
const VUNG = new WeakMap<LuotTroLy, VungSua | null>();
const vungCua = (l: LuotTroLy): VungSua | null => {
  if (!VUNG.has(l)) VUNG.set(l, vungThayDoi(l.truoc, l.sau));
  return VUNG.get(l) ?? null;
};
import { ChipGoiYUi04, DauBuoc, GioTin, IconTl, KhoiDangLam, TheKetQua, useUi04 } from './troLyUi04';
import { bangThayDoi, canhBaoChuChong } from './troLyKeHoach';
import { DanhSachPhienBan, IconPb, NutSoSanh, type QuayVe } from './PhienBanTroLy';
import { boPhienBanDaXoa, cauTruocQuayVe, gioPhienBan, khoaQuayVe, lenhQuayVe, luuPhienBanLuot, luuTruocQuayVe, moTaTrangThai } from './phienBanDung';
import { theoDoiCua } from './phienBanTay';
import { SU_KIEN_PB_MOI } from './useSuaTayPhienBan';

type Dong = {
  vai: 'nguoi' | 'ai' | 'buoc' | 'loi' | 'tom-tat'; chu: string; chiTiet?: string;
  /** Tin người gửi: câu gốc + chế độ (để "Lưu thành công thức"). */
  goc?: CauGui;
  /** Tóm tắt công thức: dự án ngay sau khi chạy (nút hoàn tác chỉ bật khi chưa có thay đổi nào sau đó). */
  sau?: unknown; daHoan?: boolean;
  /** UI04: lúc thêm dòng, lượt chứa dòng, chỉ số bước trong lượt (dòng 'buoc'). */
  luc?: number; luot?: string; iBuoc?: number;
};
/** Lịch sử của trình dựng (TrinhDung đặt `window.__ctltDung` khi mở) — để nút "Hoàn tác công thức" gỡ đúng một bước. */
const lichSuDung = () => (window as unknown as { __ctltDung?: { duAn: () => unknown; hoanTac: () => void; tua?: (t: number) => void; phat?: () => void; lichSu?: () => LichSuDoc | null } }).__ctltDung;
interface PhienChat { phien: string; daCo: boolean; dong: Dong[]; nao?: NaoTroLy; luot?: Record<string, LuotTroLy> }

/** Giữ cuộc trò chuyện theo mục khi chuyển thẻ / đóng mở bảng. */
const BO_NHO = new Map<string, PhienChat>();

const TEN_CONG_CU: Record<string, string> = {
  doc_du_an: 'Đọc dự án', danh_sach_lenh: 'Xem danh sách lệnh', doc_phu_de: 'Đọc phụ đề', doc_kho: 'Xem kho', thuc_hien_lenh: 'Sửa',
  danh_sach_video: 'Xem thư viện', doc_loi_video: 'Nghe lời nói', tao_phu_de: 'Chép lời (Whisper)', xem_khung: 'Nhìn khung hình',
  cat_khoang_lang: 'Cắt khoảng lặng', cat_tu_dem: 'Cắt từ đệm', mo_xuat: 'Mở hộp xuất',
  chuan_bi_nguon: 'Chuẩn bị nguồn (nhập + chép lời)', de_xuat_dung: 'Bản đề xuất', dung_theo_de_xuat: 'Dựng theo đề xuất', hook_ab: 'Hook 3 giây đầu', cho_xuat_xong: 'Đợi xuất xong',
  danh_sach_cong_thuc: 'Xem công thức', chay_cong_thuc: 'Chạy công thức',
};

/** Chế độ: sửa theo lời (mặc định) · lên ý tưởng (kịch bản/hook/shot list, không sửa) · dựng nháp trọn từ một câu. */
const CHE_DO = {
  // AIDIFF2112: Sửa ⇒ nói kế hoạch TRƯỚC khi sửa + tránh chữ đè lớp chữ sẵn có (báo cáo GPT 21/12).
  sua: { ten: 'Sửa', goiY: 'Ví dụ: chữ “HÀ NỘI” sau người ở giây 2–5, kiểu nảy từng từ', dau: '[CHẾ ĐỘ SỬA] Trước khi gọi công cụ sửa: doc_du_an để biết các lớp sẵn có, rồi viết KẾ HOẠCH 1–4 dòng (thêm / sửa / xoá gì, clip hay lớp nào, từ giây nào tới giây nào). Không đặt chữ mới đè lên lớp chữ đang hiện cùng lúc cùng chỗ — dời vị trí (kieu.y) hoặc thời gian, hoặc hỏi lại. Sửa xong tóm tắt ngắn. Yêu cầu: ' },
  'y-tuong': {
    ten: 'Lên ý tưởng', goiY: 'Ví dụ: Reel 30 giây giải thích Docker cho người mới, quay ở bàn làm việc',
    dau: '[CHẾ ĐỘ LÊN Ý TƯỞNG — chưa sửa bản dựng] Xem thư viện/khung/lời nếu liên quan, rồi đưa: 3 hook 3 giây đầu; kịch bản theo cảnh (lời + chữ trên màn hình); shot list (góc máy, khung dọc/ngang, ánh sáng, thời lượng); gợi ý buổi quay tới; phong cách dựng (nhịp cắt, chữ, nhạc, màu, chuyển cảnh). Ý người dùng: ',
  },
  'dung-nhap': {
    ten: 'Dựng từ một câu', goiY: 'Ví dụ: Reel 45 s giải thích Docker cho người mới, giọng vui (có thể kèm đường dẫn thư mục cảnh quay)',
    dau: '[CHẾ ĐỘ DỰNG TỪ MỘT CÂU — dựng ngay] Tự làm TRỌN bản dựng: (1) danh_sach_video để chọn nguồn hợp ý rồi chuan_bi_nguon { nguon: [...] } (người dùng đưa thư mục cảnh quay thì truyền thuMuc) — nó chép lời và trả lời nói theo giây nguồn; (2) xem_khung vài khung của nguồn; (3) viết kịch bản theo cảnh (hook, ý chính, kết, kêu gọi), chọn đoạn hay cắt đúng đầu / cuối câu cho vừa thời lượng, chọn nhạc từ doc_kho; (4) de_xuat_dung { deXuat } để lưu; (5) dung_theo_de_xuat để dựng; (6) xem_khung 1–2 khung của bản dựng để kiểm rồi tóm tắt. Cả lượt là MỘT bước ⌘Z. Ý người dùng: ',
  },
  hook: {
    ten: 'Hook A/B', goiY: 'Ví dụ: 3 cách mở khác nhau cho video này, xuất ra để mình so',
    dau: '[CHẾ ĐỘ HOOK 3 GIÂY ĐẦU] Đọc dự án + lời nói (doc_phu_de / doc_loi_video) và xem_khung vài khung, rồi đề xuất 2–3 cách mở KHÁC HẲN nhau (câu hook + cảnh mở lấy từ nguồn + chữ lớn ≤ 6 từ). Gọi hook_ab { phuongAn: [...], hanhDong: "xuat" } để xuất mỗi phương án một tệp riêng (timeline không đổi), rồi cho_xuat_xong và báo tên từng tệp kèm chữ hook. Ý người dùng: ',
  },
} as const;
type CheDo = keyof typeof CHE_DO;

/** Tuỳ chọn của chế độ "Dựng từ một câu": chỉ đề xuất (chưa sửa timeline) · dựng xong xuất luôn 3 tỉ lệ. */
const DAU_CHI_DE_XUAT = '[CHẾ ĐỘ DỰNG TỪ MỘT CÂU — CHỈ ĐỀ XUẤT, chưa sửa timeline] Làm bước (1)–(4): danh_sach_video rồi chuan_bi_nguon { nguon: [...] } (người dùng đưa thư mục cảnh quay thì truyền thuMuc) để có lời nói theo giây nguồn; xem_khung vài khung; viết kịch bản theo cảnh (hook, ý chính, kết, kêu gọi), chọn đoạn hay (nguồn, a, b, lý do) vừa thời lượng, nhạc từ doc_kho, chữ trên màn hình; lưu bằng de_xuat_dung { deXuat }. DỪNG ở đó — KHÔNG gọi dung_theo_de_xuat, thuc_hien_lenh hay công cụ sửa nào. Tóm tắt bản đề xuất để người dùng duyệt trong app rồi bấm "Dựng theo đề xuất". Ý người dùng: ';
const DUOI_XUAT_3 = '\n[Dựng xong thì xuất luôn 3 tỉ lệ: dung_theo_de_xuat { xuat: ["youtube","tiktok","vuong"] } rồi cho_xuat_xong, báo tên các tệp.]';

const GOI_Y = [
  'Thêm tiêu đề "MÙA ĐÔNG" kiểu điện ảnh ở 3 giây đầu, chữ hiện từng từ',
  'Làm màu ấm kiểu phim, thêm hạt phim và tối viền nhẹ',
  'Thêm chuyển cảnh whip giữa các clip và rung nhẹ theo nhịp nhạc',
  'Chèn nhạc nền nhẹ nhàng từ kho, nhỏ hơn giọng nói',
];

function moTaBuoc(ten: string, input: unknown): { chu: string; chiTiet?: string } {
  const ngan = ten.replace(/^mcp__ctlt__/, '');
  const nhan = nhanBuoc(ngan, TEN_CONG_CU);
  if (ngan === 'thuc_hien_lenh') {
    const l = (input as { lenh?: unknown })?.lenh;
    const ds = (Array.isArray(l) ? l : [l]).map((x) => (x as { loai?: string })?.loai).filter(Boolean);
    return { chu: `${nhan}: ${ds.join(', ') || '…'}`, chiTiet: JSON.stringify(l, null, 1).slice(0, 3000) };
  }
  if (ngan === 'doc_kho' && (input as { loai?: string })?.loai) return { chu: `${nhan}: ${(input as { loai: string }).loai}` };
  return { chu: nhan };
}

export function TroLyAi({ mucId, thucHien }: { mucId: string; thucHien: ThucHien }) {
  const [cheDo, datCheDo] = useState<CheDo>(() => { const x = localStorage.getItem('ctlt-tro-ly-che-do'); return x && x in CHE_DO ? x as CheDo : 'sua'; });
  const [chat, datChat] = useState<PhienChat>(() => BO_NHO.get(mucId) ?? { phien: crypto.randomUUID(), daCo: false, dong: [] });
  const [o, datO] = useState('');
  const [dang, datDang] = useState(false);
  const [co, datCo] = useState<{ co: boolean; viTri: string | null } | null>(null);
  const nao = useNaoTroLy(co ? co.co : null);
  const [model, datModel] = useState(() => localStorage.getItem('ctlt-tro-ly-model') ?? '');
  const [chiDeXuat, datChiDeXuat] = useState(() => localStorage.getItem('ctlt-tro-ly-chi-de-xuat') === '1');
  const [xuat3, datXuat3] = useState(() => localStorage.getItem('ctlt-tro-ly-xuat-3') === '1');
  const [lamMoiCt, datLamMoiCt] = useState(0);
  const [cauVuaGui, datCauVuaGui] = useState<CauGui | null>(null);
  const [yeuCauLuu, datYeuCauLuu] = useState<CauGui | null>(null);
  const cuon = useRef<HTMLDivElement>(null);
  const chatRef = useRef(chat);
  chatRef.current = chat;
  // ── UI04: lượt đang chạy (khối "đang làm"), Dừng, thu gọn, chip theo ngữ cảnh ──
  const ui04 = useUi04();
  const luotRef = useRef<string | null>(null);
  const loaiChayRef = useRef<'ai' | 'cong-thuc'>('ai');
  const daBamDungRef = useRef(false);
  const [daBamDung, datDaBamDung] = useState(false);
  const [gon, datGon] = useState(() => localStorage.getItem('ctlt-tro-ly-gon') === '1');
  const [ncChip, datNcChip] = useState(() => nguCanhChip(lichSuDung()?.duAn() as DuAn | undefined));
  const oNhap = useRef<HTMLTextAreaElement>(null);
  // L4b: danh sách phiên bản theo lượt (mở từ nút ở tiêu đề, chỉ ui-04) + đọc lại khi có bản mới.
  const [moPb, datMoPb] = useState(false);
  const [lamMoiPb, datLamMoiPb] = useState(0);
  // PBTAY: bản sửa tay / tự lưu mới (trình dựng lưu) ⇒ danh sách đọc lại.
  useEffect(() => {
    const f = (e: Event) => { if ((e as CustomEvent<{ mucId?: string }>).detail?.mucId === mucId) datLamMoiPb((x) => x + 1); };
    window.addEventListener(SU_KIEN_PB_MOI, f);
    return () => window.removeEventListener(SU_KIEN_PB_MOI, f);
  }, [mucId]);

  useEffect(() => { BO_NHO.set(mucId, chat); }, [mucId, chat]);
  useEffect(() => { void window.ctlt.troLyCo().then(datCo); }, []);
  // UI04: cả vùng trên (chế độ, công thức, lịch sử) là MỘT vùng cuộn, ô nhập dính đáy ⇒ cuộn vùng đó tới tin mới nhất.
  const cuonUi04 = useRef<HTMLDivElement>(null);
  useEffect(() => {
    cuon.current?.scrollTo(0, cuon.current.scrollHeight);
    // Chưa có tin ⇒ để vùng trên ở ĐẦU (thấy chế độ / công thức); có tin ⇒ cuộn tới tin mới nhất ngay trên ô nhập.
    if (chat.dong.length) cuonUi04.current?.scrollTo(0, cuonUi04.current.scrollHeight);
  }, [chat.dong.length]);
  const them = (d: Dong) => {
    const luot = luotRef.current; // đọc NGAY (updater chạy muộn, lúc đó lượt có thể đã kết thúc)
    datChat((c) => ({ ...c, dong: [...c.dong, { luc: Date.now(), ...(luot ? { luot } : {}), ...d }].slice(-400) }));
  };
  /** Sửa bản ghi một lượt (UI04). */
  const capLuot = (id: string, f: (l: LuotTroLy) => LuotTroLy) => datChat((c) => (c.luot?.[id] ? { ...c, luot: { ...c.luot, [id]: f(c.luot[id]) } } : c));
  const batDauLuot = (id: string, khoa: string, truoc: unknown, loai: 'ai' | 'cong-thuc', cau = '') => {
    luotRef.current = id;
    loaiChayRef.current = loai;
    daBamDungRef.current = false;
    datDaBamDung(false);
    datChat((c) => {
      const cu = Object.entries(c.luot ?? {}).slice(-29); // giữ 30 lượt gần nhất (mỗi lượt cầm 2 tham chiếu dự án)
      return { ...c, luot: { ...Object.fromEntries(cu), [id]: { ...luotMoi(id, khoa, truoc as DuAn | undefined, Date.now()), ...(cau ? { cau } : {}) } } };
    });
  };
  const ketThucLuotNay = (id: string, kq: 'xong' | 'loi', khoa?: string) => {
    if (luotRef.current === id) luotRef.current = null;
    const sau = lichSuDung()?.duAn() as DuAn | undefined;
    capLuot(id, (l) => ({ ...ketThucLuot(l, daBamDungRef.current ? 'dung' : kq, Date.now(), sau), ...(khoa ? { khoa } : {}) }));
    // L4b: lượt có đổi dự án ⇒ lưu một phiên bản (JSON trước + sau ở <mục>/.phien-ban/), gắn mã vào lượt cho nút So sánh.
    const l0 = chatRef.current.luot?.[id];
    if (l0?.truoc && sau && sau !== l0.truoc) {
      const nguon = loaiChayRef.current === 'cong-thuc' ? 'cong-thuc' : nao.dung === 'cuongmini' ? 'cuongmini' : 'ai';
      void luuPhienBanLuot(mucId, { khoa: khoa ?? l0.khoa, cau: l0.cau ?? '', nguon, soBuoc: l0.buoc.length, truoc: l0.truoc, sau }).then((m) => {
        if (!m) return;
        capLuot(id, (x) => ({ ...x, phienBan: m.id }));
        datLamMoiPb((x) => x + 1);
      });
    }
  };
  /** L4b: quay về một phiên bản = MỘT lệnh quayVePhienBan (⌘Z được); không xoá phiên bản nào. */
  const quayVePb: QuayVe = (pb, ben = 'sau') => {
    if (dang) return 'Trợ lý đang làm — đợi xong hoặc bấm Dừng rồi quay về.';
    // PBTRUOC 21/12: LUÔN lưu trạng thái hiện tại thành phiên bản "Trước khi quay về" (bộ theo dõi sửa tay của trình dựng;
    // không có thì gọi thẳng máy), rồi MỘT lệnh quayVePhienBan tới bên đã chọn (⌘Z được), không xoá phiên bản nào.
    const lam = () => thucHien(lenhQuayVe(pb, ben), khoaQuayVe(pb.id)).loi ?? null;
    const cauTruoc = cauTruocQuayVe(pb, ben);
    const td = theoDoiCua(mucId);
    if (!td) { const ht = lichSuDung()?.duAn() as DuAn | undefined; if (ht) void luuTruocQuayVe(mucId, ht, cauTruoc).then((l) => { if (l) them({ vai: 'tom-tat', chu: l }); }); }
    const loi = td ? td.quayVe(lam, cauTruoc) : lam();
    if (loi) return loi;
    const cau = pb.cau.length > 60 ? `${pb.cau.slice(0, 59)}…` : pb.cau;
    them({ vai: 'tom-tat', chu: `Đã quay về bản ${ben === 'truoc' ? 'TRƯỚC' : 'SAU'} của phiên bản ${gioPhienBan(pb.luc)}${cau ? ` (“${cau}”)` : ''} — ${moTaTrangThai(ben === 'truoc' ? pb.truoc : pb.sau)}. ⌘Z để trở lại bản trước đó.` });
    datLamMoiPb((x) => x + 1);
    return null;
  };
  /** Dừng THẬT: lượt AI ⇒ huỷ claude -p / CuongMini của phiên; công thức chạy thẳng ⇒ bỏ các bước còn lại. */
  const dung = () => {
    if (!dang) return;
    daBamDungRef.current = true;
    datDaBamDung(true);
    if (loaiChayRef.current === 'cong-thuc') dungChuoi();
    else void window.ctlt.troLyHuy(chatRef.current.phien);
  };
  const hoanTacLuot = (id: string) => {
    const l = chatRef.current.luot?.[id];
    const ls = lichSuDung();
    if (!l || !ls) return;
    const k = kiemHoanTacLuot(ls.lichSu?.() ?? null, l);
    if (!k.ok) { if (k.ly !== 'da-hoan') them({ vai: 'loi', chu: k.chu }); return; }
    ls.hoanTac();
    capLuot(id, (x) => ({ ...x, daHoan: true }));
  };
  const xemLuot = (id: string) => {
    const l = chatRef.current.luot?.[id];
    const v = l ? vungThayDoi(l.truoc, l.sau) : null;
    if (!v) return;
    // "Xem" = tua tới ngay trước chỗ vừa sửa RỒI PHÁT (trước chỉ tua, người dùng phải bấm Space mới thấy thay đổi).
    // Đợi 2 khung để trình phát đổi nguồn clip xong rồi mới phát.
    const ld = lichSuDung();
    ld?.tua?.(v.toanBai ? 0 : Math.max(0, v.a - 0.3));
    requestAnimationFrame(() => requestAnimationFrame(() => ld?.phat?.()));
  };
  const chonChip = (c: ChipGoiY) => {
    datO(c.cau);
    requestAnimationFrame(() => { const t = oNhap.current; if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } });
  };
  // Chip theo ngữ cảnh: đọc dự án đang mở (không có sự kiện đổi dự án ở đây ⇒ dò nhẹ mỗi giây khi đang hiện chip).
  useEffect(() => {
    if (!ui04 || dang) return undefined;
    let con = true;
    let duAnCu: unknown;
    const doc = async () => {
      const d = lichSuDung()?.duAn() as DuAn | undefined;
      if (d === duAnCu) return;
      duAnCu = d;
      const r = d ? await goiCongCu('doc_phu_de', { tu: 0, den: 1e6 }).catch(() => ({ ketQua: undefined })) : { ketQua: undefined };
      if (!con) return;
      const m = nguCanhChip(d, Array.isArray(r.ketQua) && r.ketQua.length > 0);
      datNcChip((cu) => (JSON.stringify(m) === JSON.stringify(cu) ? cu : m));
    };
    void doc();
    const h = setInterval(() => void doc(), 1000);
    return () => { con = false; clearInterval(h); };
  }, [ui04, dang]);

  useEffect(() => window.ctlt.onTroLySuKien((x) => {
    const su = x as { type?: string; subtype?: string; session_id?: string; mcp_servers?: Array<{ name: string; status: string }>; message?: { content?: Array<{ type: string; text?: string; name?: string; input?: unknown; is_error?: boolean; content?: unknown }> } };
    if (su.session_id && su.session_id !== chatRef.current.phien) return;
    if (su.type === 'system' && su.subtype === 'init') {
      const mcp = su.mcp_servers?.find((m) => m.name === 'ctlt');
      if (mcp && mcp.status !== 'connected') them({ vai: 'loi', chu: `Công cụ trình dựng không nối được (${mcp.status}).` });
      return;
    }
    const id = luotRef.current;
    for (const k of su.message?.content ?? []) {
      if (su.type === 'assistant' && k.type === 'text' && k.text?.trim()) { them({ vai: 'ai', chu: k.text.trim() }); if (id) capLuot(id, xongBuocLuot); }
      else if (su.type === 'assistant' && k.type === 'tool_use' && k.name) {
        const ten = k.name;
        const vao = k.input;
        datChat((c) => {
          const l = id ? c.luot?.[id] : undefined;
          const d: Dong = { vai: 'buoc', ...moTaBuoc(ten, vao), luc: Date.now(), ...(id && l ? { luot: id, iBuoc: l.buoc.length } : {}) };
          return { ...c, dong: [...c.dong, d].slice(-400), ...(id && l ? { luot: { ...c.luot, [id]: themBuocLuot(l, ten, vao) } } : {}) };
        });
      } else if (su.type === 'user' && k.type === 'tool_result' && k.is_error) {
        const t = Array.isArray(k.content) ? (k.content as Array<{ text?: string }>).map((c) => c.text ?? '').join(' ') : String(k.content ?? '');
        them({ vai: 'loi', chu: t.slice(0, 300) });
        if (id) capLuot(id, (l) => loiBuocLuot(l, t));
      } else if (su.type === 'user' && k.type === 'tool_result' && id) capLuot(id, xongBuocLuot);
    }
  }), []);

  const gui = (cau: string) => guiCheDo(cau, cheDo);
  /** `ct` = chạy công thức qua AI: `cau` là lời đầy đủ của công thức, khung chat chỉ hiện tên công thức. */
  const guiCheDo = async (cau: string, cheDo: CheDo, ct?: { ten: string; tho?: boolean }) => {
    const c = cau.trim();
    if (!c || dang) return;
    if (!ct) datO('');
    const deXuat = !ct && cheDo === 'dung-nhap' && chiDeXuat;
    const goc = { cau: c, cheDo, n: Date.now() };
    const truoc = lichSuDung()?.duAn();
    // Khoá gộp ⌘Z của lượt = mã lượt (UI04: khối "đang làm", Hoàn tác theo lượt).
    const khoaLuot = `${TIEN_TO_LUOT}ai-${Date.now()}`;
    batDauLuot(khoaLuot, khoaLuot, truoc, 'ai', ct ? `Công thức: ${ct.ten}` : c);
    them(ct ? { vai: 'nguoi', chu: `Công thức: ${ct.ten}` } : { vai: 'nguoi', chu: cheDo === 'sua' ? c : `${CHE_DO[cheDo].ten}${deXuat ? ' (chỉ đề xuất)' : ''}: ${c}`, goc });
    if (!ct) datCauVuaGui(goc);
    datDang(true);
    let { phien, daCo } = chatRef.current;
    // Đổi bộ não giữa cuộc ⇒ phiên mới cho bộ não kia (lịch sử của hai bên không chung), các dòng chat vẫn giữ.
    if (daCo && chatRef.current.nao && chatRef.current.nao !== nao.dung) {
      phien = crypto.randomUUID();
      daCo = false;
      chatRef.current = { ...chatRef.current, phien, daCo };
      datChat((x) => ({ ...x, phien, daCo: false }));
    }
    const naoLuot = nao.dung;
    // Lượt gắn với mục lúc bắt đầu (CHEO): đổi dự án giữa chừng ⇒ trình dựng dừng lượt, lời gọi muộn của nó bị từ chối.
    datLuotGop(khoaLuot);
    ganLuot(khoaLuot, mucId, () => void window.ctlt.troLyHuy(phien));
    const cauDu = ct && !ct.tho ? c : (deXuat ? DAU_CHI_DE_XUAT : CHE_DO[cheDo].dau) + c + (cheDo === 'dung-nhap' && !deXuat && xuat3 ? DUOI_XUAT_3 : '');
    const r: { ok: boolean; loi?: string; chuaCo?: boolean } = await (naoLuot === 'cuongmini'
      ? window.ctlt.troLyMayChuHoi(cauDu, phien, daCo)
      : window.ctlt.troLyHoi(cauDu, phien, daCo, model || undefined)).finally(() => { boLuot(khoaLuot); if (layLuotGop() === khoaLuot) datLuotGop(null); });
    datDang(false);
    if (!r.ok && !r.chuaCo) them({ vai: 'loi', chu: r.loi ?? 'Không xong.' });
    ketThucLuotNay(khoaLuot, r.ok ? 'xong' : 'loi');
    if (r.chuaCo) { datCo({ co: false, viTri: null }); return; }
    datChat((x) => ({ ...x, daCo: true, nao: naoLuot }));
    if (ct) themTomTat(ct.ten, r.ok ? 'Trợ lý đã làm xong (tóm tắt ở trên).' : 'Trợ lý dừng giữa chừng.', truoc);
    datLamMoiCt((x) => x + 1);
  };
  /** Dòng tóm tắt sau một công thức + trạng thái nút hoàn tác. */
  const themTomTat = (ten: string, chu: string, truoc: unknown) => {
    const sau = lichSuDung()?.duAn();
    const doi = sau !== undefined && sau !== truoc;
    them({ vai: 'tom-tat', chu: `Công thức “${ten}”: ${chu}${doi ? ' Cả công thức là MỘT bước ⌘Z.' : ' Bản dựng không đổi.'}`, ...(doi ? { sau } : {}) });
  };
  const hoanTacCongThuc = (i: number) => {
    const d = chatRef.current.dong[i];
    const ls = lichSuDung();
    if (!d?.sau || d.daHoan || !ls) return;
    if (ls.duAn() !== d.sau) { them({ vai: 'loi', chu: 'Đã có thay đổi sau công thức — dùng ⌘Z (Hoàn tác) nhiều lần để lùi tới trước nó.' }); return; }
    ls.hoanTac();
    datChat((x) => ({ ...x, dong: x.dong.map((y, j) => (j === i ? { ...y, daHoan: true } : y)) }));
  };
  /** Bấm chip công thức: chạy thẳng chuỗi công cụ (không cần AI) hoặc gửi prompt của công thức cho Trợ lý. */
  const chayCongThuc = async (ct: ChipCongThuc) => {
    if (dang) return;
    if (ct.cach !== 'truc-tiep') {
      await guiCheDo(ct.cuaToi ? ct.prompt : promptDayDu({ ten: ct.ten, prompt: ct.prompt }), ct.cheDo, { ten: ct.ten, tho: ct.cuaToi });
      return;
    }
    const truoc = lichSuDung()?.duAn();
    const idLuot = `ct-tl-${ct.id}-${Date.now()}`;
    batDauLuot(idLuot, '', truoc, 'cong-thuc', `Công thức: ${ct.ten}`);
    them({ vai: 'nguoi', chu: `Công thức: ${ct.ten}` });
    datDang(true);
    let coLoi = false;
    const nghe = (e: Event) => {
      const b = (e as CustomEvent<BuocDaChay>).detail;
      if (b.congThuc !== ct.id) return;
      if (daBamDungRef.current) dungChuoi(); // Dừng bấm trước khi chuỗi kịp bắt đầu ⇒ nhắc lại
      datChat((c) => {
        const l = c.luot?.[idLuot];
        const d: Dong = { vai: b.ok ? 'buoc' : 'loi', chu: `${b.nhan} (${b.i + 1}/${b.tong}): ${b.chu}`, luc: Date.now(), luot: idLuot, ...(l ? { iBuoc: l.buoc.length } : {}) };
        return { ...c, dong: [...c.dong, d].slice(-400), ...(l ? { luot: { ...c.luot, [idLuot]: buocCongThuc(l, b.nhan, b.ok, b.chu, b.tong) } } : {}) };
      });
    };
    window.addEventListener(SU_KIEN_BUOC, nghe);
    try {
      const r = await goiCongCu('chay_cong_thuc', { ten: ct.id, cach: 'truc-tiep' });
      coLoi = !!r.loi;
      if (r.loi) them({ vai: 'loi', chu: r.loi });
      else themTomTat(ct.ten, (r.ketQua as { tomTat?: string })?.tomTat?.replace(/^[^:]*: /, '').replace(/ — cả công thức.*$/, '.') ?? 'xong.', truoc);
    } finally {
      window.removeEventListener(SU_KIEN_BUOC, nghe);
      // Khoá ⌘Z chuỗi tự đặt (`luot:ct-<id>-…`) đọc lại từ lịch sử ⇒ Hoàn tác lượt chỉ gỡ đúng bước đó.
      const g = lichSuDung()?.lichSu?.()?.gop?.khoa;
      ketThucLuotNay(idLuot, coLoi ? 'loi' : 'xong', g?.startsWith(`${TIEN_TO_LUOT}ct-${ct.id}-`) ? g : `${TIEN_TO_LUOT}ct-${ct.id}-(không rõ)`);
      datDang(false);
      datLamMoiCt((x) => x + 1);
    }
  };
  const moi = () => { if (!dang) datChat({ phien: crypto.randomUUID(), daCo: false, dong: [] }); };
  // "Nhờ AI gợi ý hôm nay" ở màn chào ⇒ mở đúng dự án, gửi ngay ở chế độ Lên ý tưởng.
  useEffect(() => {
    if (co?.co !== true && !(nao.dung === 'cuongmini' && nao.coMayChu)) return;
    try {
      const v = JSON.parse(localStorage.getItem('ct-studio-y-tuong-cho') ?? 'null') as { mucId?: string; cau?: string } | null;
      if (!v || v.mucId !== mucId || typeof v.cau !== 'string') return;
      localStorage.removeItem('ct-studio-y-tuong-cho');
      datCheDo('y-tuong');
      void guiCheDo(v.cau, 'y-tuong');
    } catch { /* bỏ qua */ }
  }, [co, mucId, nao.dung, nao.coMayChu]); // eslint-disable-line react-hooks/exhaustive-deps

  if (co && !co.co && nao.coMayChu === false) {
    return (
      <div className="tro-ly">
        <div className="trong-rong" style={{ padding: '22px 16px 10px' }}>
          {Icon.ai(28)}
          <b>Cần Claude Code trên máy này</b>
          <span className="goi-y">Trợ lý dùng Claude Code bạn cài trên máy, đăng nhập bằng tài khoản Claude của bạn. App không đọc hay lưu token nào và không gọi API trả phí. Hoặc dán mã kết nối máy chủ (Cài đặt) để dùng CuongMini mà không cần cài gì.</span>
        </div>
        <ol className="huong-dan-tro-ly">
          <li>Mở Terminal, cài: <code className="chon-duoc">curl -fsSL https://claude.ai/install.sh | bash</code></li>
          <li>Gõ <code className="chon-duoc">claude</code> một lần và đăng nhập tài khoản Claude (Pro/Max).</li>
          <li>Quay lại đây, bấm <b>Thử lại</b>.</li>
        </ol>
        <div style={{ padding: '0 16px' }}><button className="nut nho" onClick={() => void window.ctlt.troLyCo().then(datCo)}>Thử lại</button></div>
        <LenhTrucTiep thucHien={thucHien} />
      </div>
    );
  }

  const luotDang = luotRef.current ? chat.luot?.[luotRef.current] ?? null : null;
  const cuoiLuot = new Map<string, number>();
  if (ui04) chat.dong.forEach((d, i) => { if (d.luot) cuoiLuot.set(d.luot, i); });
  const anPhu = ui04 && gon; // UI04 thu gọn: chỉ giữ khung chat
  /** Một dòng chat kiểu 0.4 (+ thẻ kết quả sau dòng cuối của lượt đã xong). */
  const dongUi04 = (d: Dong, i: number) => {
    const l = d.luot ? chat.luot?.[d.luot] : undefined;
    let noi: JSX.Element | null;
    if (d.vai === 'nguoi') {
      noi = (
        <div className="tin nguoi" aria-label="Bạn">
          <span className="chon-duoc">{d.chu}</span>
          <div className="chan-tin">
            {d.goc && !dang && <button className="nut-chu" onClick={() => datYeuCauLuu({ ...d.goc!, n: Date.now() })} data-goi-y="Lưu câu này làm chip">Lưu thành công thức</button>}
            <GioTin luc={d.luc} />
          </div>
        </div>
      );
    } else if (d.vai === 'ai') {
      noi = <div className="tin ai" aria-label="Trợ lý"><span className="chon-duoc">{d.chu}</span><div className="chan-tin"><GioTin luc={d.luc} /></div></div>;
    } else if (d.vai === 'buoc') {
      const b = l && d.iBuoc !== undefined ? l.buoc[d.iBuoc] : undefined;
      const tt = b?.tt ?? 'xong';
      const chu = d.luot?.startsWith('ct-tl-') || !b ? d.chu : tt === 'dang' ? b.chu : cauDaXong(b.chu);
      noi = (
        <div className={`tin buoc ${tt}`}>
          <DauBuoc tt={tt} />
          {d.chiTiet ? <details><summary>{chu}</summary><pre className="chon-duoc">{d.chiTiet}</pre></details> : <span>{chu}</span>}
        </div>
      );
    } else if (d.vai === 'loi') {
      // Người dùng bấm Dừng ⇒ thẻ kết quả đã nói "Đã dừng ở bước …", bỏ dòng lỗi "Đã dừng." trùng ý.
      noi = l?.ketQua === 'dung' && /^Đã dừng/.test(d.chu) ? null : <div className="tin loi" role="alert"><DauBuoc tt="loi" /><span className="chon-duoc">{d.chu}</span></div>;
    } else {
      noi = <div className="tin tom-tat"><span className="chon-duoc">{d.chu}</span></div>;
    }
    const ketQua = l?.ketQua && d.luot && cuoiLuot.get(d.luot) === i ? (
      <TheKetQua
        luot={l} vung={vungCua(l)} coDoi={l.truoc !== undefined && l.sau !== undefined && l.truoc !== l.sau} ban={dang}
        thayDoi={bangThayDoi(l.truoc, l.sau)} canhBao={canhBaoChuChong(l.truoc, l.sau)}
        hoanTac={() => hoanTacLuot(l.id)} xem={() => xemLuot(l.id)}
        phu={l.phienBan ? <NutSoSanh mucId={mucId} id={l.phienBan} quayVe={quayVePb} /> : null}
      />
    ) : null;
    return <Fragment key={i}>{noi}{ketQua}</Fragment>;
  };

  // UI04: ô nhập + Gửi/Dừng luôn thấy được — vùng trên cuộn riêng, vùng đáy cố định. Tắt ⇒ Fragment, cây DOM y 0.3.1.
  const Cuon: ElementType = ui04 ? 'div' : Fragment;
  const Day: ElementType = ui04 ? 'div' : Fragment;
  return (
    <div
      className={`tro-ly${anPhu ? ' gon' : ''}${ui04 ? ' ui04-tl-khung' : ''}`} role="region" aria-label="Trợ lý AI"
      onKeyDown={ui04 ? (e) => { if (e.key === 'Escape' && dang) { e.preventDefault(); dung(); } } : undefined}
    >
      {ui04 && (
        <div className="tieu-de-tro-ly">
          {Icon.ai(15)}
          <b>Trợ lý AI</b>
          <span className="meta">{nao.dung === 'cuongmini' ? 'CuongMini' : 'Claude Code'}</span>
          <span className="gian" />
          <button
            className="nut trong nho vuong" aria-pressed={moPb} aria-label="Phiên bản" data-goi-y="Phiên bản đã lưu"
            onClick={() => datMoPb(!moPb)}
          >{IconPb.phienBan(14)}</button>
          <button
            className="nut trong nho vuong" aria-pressed={gon} aria-label={gon ? 'Mở rộng trợ lý' : 'Thu gọn trợ lý'}
            data-goi-y={gon ? 'Hiện công thức và chế độ' : 'Chỉ giữ khung chat'}
            onClick={() => { datGon(!gon); localStorage.setItem('ctlt-tro-ly-gon', gon ? '0' : '1'); }}
          >{gon ? IconTl.moRong(14) : IconTl.thuGon(14)}</button>
        </div>
      )}
      {ui04 && moPb && (
        <DanhSachPhienBan
          mucId={mucId} lamMoi={lamMoiPb} quayVe={quayVePb} dong={() => datMoPb(false)}
          daXoa={(ids, con) => datChat((c) => { const l = boPhienBanDaXoa(c.luot, ids, con); return l === c.luot ? c : { ...c, luot: l }; })}
        />
      )}
      <Cuon {...(ui04 ? { className: 'ui04-tl-cuon', ref: cuonUi04 } : {})}>
      <div className="dau-tro-ly">
        <ChonNaoTroLy nao={nao} khoa={dang} />
        {nao.dung === 'claude' && <select className="o-nhap" value={model} aria-label="Mô hình" onChange={(e) => { datModel(e.target.value); localStorage.setItem('ctlt-tro-ly-model', e.target.value); }}>
          <option value="">Mô hình mặc định</option><option value="sonnet">Sonnet (nhanh)</option><option value="opus">Opus (kỹ)</option><option value="haiku">Haiku (rất nhanh)</option>
        </select>}
        <span className="gian" />
        <button className="nut trong nho" disabled={dang || !chat.dong.length} onClick={moi} {...(ui04 ? { 'data-goi-y': 'Bắt đầu cuộc trò chuyện mới' } : {})}>Cuộc mới</button>
      </div>
      {!anPhu && <div className="phan-doan che-do-tro-ly" role="group" aria-label="Chế độ trợ lý">
        {(Object.keys(CHE_DO) as CheDo[]).map((k) => <button key={k} aria-pressed={cheDo === k} onClick={() => { datCheDo(k); localStorage.setItem('ctlt-tro-ly-che-do', k); }}>{CHE_DO[k].ten}</button>)}
      </div>}
      {cheDo === 'dung-nhap' && !anPhu && (
        <div className="goi-y" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '0 12px 6px' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }} title="AI chỉ lập bản đề xuất (kịch bản + đoạn + nhạc + chữ) để bạn duyệt; chưa sửa timeline">
            <input type="checkbox" checked={chiDeXuat} onChange={(e) => { datChiDeXuat(e.target.checked); localStorage.setItem('ctlt-tro-ly-chi-de-xuat', e.target.checked ? '1' : '0'); }} /> Chỉ đề xuất
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, opacity: chiDeXuat ? 0.5 : 1 }} title="Dựng xong xuất luôn 16:9 + 9:16 + 1:1">
            <input type="checkbox" checked={xuat3 && !chiDeXuat} disabled={chiDeXuat} onChange={(e) => { datXuat3(e.target.checked); localStorage.setItem('ctlt-tro-ly-xuat-3', e.target.checked ? '1' : '0'); }} /> Xuất luôn 3 tỉ lệ
          </label>
        </div>
      )}
      {!anPhu && <>
        <CongThucChat ban={dang} coNao={nao.dung === 'claude' ? co?.co === true : nao.coMayChu === true} lamMoi={lamMoiCt} cauVuaGui={cauVuaGui} yeuCauLuu={yeuCauLuu} onChay={(c) => void chayCongThuc(c)} />
        <DeXuatDung mucId={mucId} ban={dang} />
        <BangViral mucId={mucId} ban={dang} />
      </>}
      <div className="dong-chat" ref={cuon}>
        {!chat.dong.length && ui04 && (
          <div className="trong-ui04">
            <p className="huong-dan">Gõ việc cần làm bằng lời, hoặc chọn một câu mẫu để sửa rồi gửi.</p>
            <ChipGoiYUi04 ds={chipTheoNguCanh(ncChip)} chon={chonChip} />
          </div>
        )}
        {!chat.dong.length && !ui04 && (
          <div className="trong-rong" style={{ padding: '18px 8px' }}>
            {Icon.ai(24)}
            <span className="goi-y">Nói việc cần làm bằng lời. Trợ lý chỉ dùng lệnh của trình dựng — mọi thứ nó làm đều ⌘Z được.</span>
            <div className="goi-y-chat">{GOI_Y.map((g) => <button key={g} className="nut trong nho" onClick={() => void gui(g)}>{g}</button>)}</div>
          </div>
        )}
        {ui04 && chat.dong.map(dongUi04)}
        {!ui04 && chat.dong.map((d, i) => (
          <div key={i} className={`tin ${d.vai}`}>
            {d.vai === 'buoc' ? (
              d.chiTiet ? <details><summary>⚙ {d.chu}</summary><pre className="chon-duoc">{d.chiTiet}</pre></details> : <span>⚙ {d.chu}</span>
            ) : <span className="chon-duoc">{d.chu}</span>}
            {d.vai === 'nguoi' && d.goc && !dang && <div><button className="nut trong nho" style={{ height: 'auto', padding: '2px 4px', marginTop: 2 }} onClick={() => datYeuCauLuu({ ...d.goc!, n: Date.now() })}>Lưu thành công thức</button></div>}
            {d.vai === 'tom-tat' && d.sau !== undefined && <div><button className="nut nho" style={{ marginTop: 4 }} disabled={d.daHoan || dang} onClick={() => hoanTacCongThuc(i)}>{Icon.hoanTac(12)} {d.daHoan ? 'Đã hoàn tác' : 'Hoàn tác công thức'}</button></div>}
          </div>
        ))}
        {dang && !ui04 && <div className="tin buoc"><span className="dang-nghi">Đang làm…</span></div>}
        {dang && ui04 && <KhoiDangLam luot={luotDang} dung={dung} dangDung={daBamDung} />}
      </div>
      {ui04 && !anPhu && <LenhTrucTiep thucHien={thucHien} />}
      </Cuon>
      <Day {...(ui04 ? { className: 'ui04-tl-day' } : {})}>
      {ui04 && !dang && chat.dong.length > 0 && !o.trim() && <ChipGoiYUi04 ngang ds={chipTheoNguCanh(ncChip)} chon={chonChip} />}
      <div className="o-chat">
        <textarea
          ref={oNhap} className="o-nhap" rows={2} value={o} placeholder={CHE_DO[cheDo].goiY} aria-label="Lời nhắn cho trợ lý"
          onChange={(e) => datO(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (ui04 && e.key === 'Escape' && dang) { e.preventDefault(); dung(); return; }
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void gui(o); }
          }}
        />
        {dang
          ? <button className="nut nho" onClick={dung} {...(ui04 ? { 'data-goi-y': 'Dừng trợ lý (Esc)', 'aria-label': 'Dừng trợ lý (Esc)' } : {})}>Dừng</button>
          : <button className="nut xuat nho" disabled={!o.trim()} onClick={() => void gui(o)} {...(ui04 ? { 'data-goi-y': 'Gửi (Enter)', 'aria-label': 'Gửi cho trợ lý (Enter)' } : {})}>Gửi</button>}
      </div>
      {ui04 && <div className="phim-tro-ly" aria-hidden="true">Enter gửi · Shift+Enter xuống dòng{dang ? ' · Esc dừng' : ''}</div>}
      </Day>
      {!ui04 && !anPhu && <LenhTrucTiep thucHien={thucHien} />}
    </div>
  );
}

function LenhTrucTiep({ thucHien }: { thucHien: ThucHien }) {
  const [json, datJson] = useState('{ "loai": "themChu", "noiDung": "Xin chào", "batDau": 0, "ketThuc": 4 }');
  const [kq, datKq] = useState<string | null>(null);
  const chay = () => {
    try {
      const x = JSON.parse(json) as Lenh | Lenh[];
      const ds = Array.isArray(x) ? x : [x];
      const ra = ds.map((l) => (l.loai in MO_TA_LENH ? thucHien(l) : { loi: `Không có lệnh ${String(l.loai)}`, idMoi: undefined }));
      datKq(ra.map((r, i) => (r.loi ? `#${i + 1} lỗi: ${r.loi}` : `#${i + 1} xong${r.idMoi ? ` (lớp ${r.idMoi})` : ''}`)).join('\n'));
    } catch (e) {
      datKq(`JSON sai: ${(e as Error).message}`);
    }
  };
  return (
    <details className="nhom-tt lenh-truc-tiep">
      <summary>Chạy lệnh trực tiếp (JSON)</summary>
      <div className="thuoc-tinh">
        <textarea className="o-nhap rong" rows={4} spellCheck={false} value={json} onChange={(e) => datJson(e.target.value)} onKeyDown={(e) => e.stopPropagation()} aria-label="Lệnh JSON" style={{ fontSize: 11.5 }} />
        <div className="rong hang"><button className="nut nho" onClick={chay}>Chạy lệnh</button><span className="goi-y">Một lệnh hoặc một mảng lệnh.</span></div>
        {kq && <pre className="rong goi-y chon-duoc" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{kq}</pre>}
      </div>
    </details>
  );
}
