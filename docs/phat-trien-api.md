# API Phiên bản của mình

Mọi đường dưới đây có tiền tố `/api/v1/phat-trien` và yêu cầu đăng nhập. Bảng kiểu `DuLieu` ánh xạ từng phương thức và đường dẫn sang trường `data` của JSON. Dùng `TraVe<"GET /hom-nay">` cho cả phản hồi. Thay tham số đường dẫn trước khi gửi. Các kiểu mô tả dữ liệu sau khi tuần tự hoá JSON.

```ts
export type DuLieu = {
  "GET /hom-nay": HomNay
  "GET /so-hieu-bai": HieuBai[]
  "POST /so-hieu-bai/:viecId/on": { nho: boolean, onLaiNgay: Ngay | null }
  "GET /tin": Tin[]
  "POST /tin/da-doc": { daDoc: number }
  "DELETE /tin/:id": Id
  "GET /lich": TuanLich
  "GET /tuan": DanhGiaTuan
  "PUT /tuan/:thuHai": DanhGiaTuan
  "GET /nhac-lich": MucLich[]
  "POST /nhac-lich/nhan": { nhan: boolean }
  "PUT /ho-so": HoSo
  "PUT /ngay/:ngay": NgayNay
  "POST /viec": Viec
  "PATCH /viec/:id": Viec
  "POST /viec/:id/xong": KetQuaXong
  "POST /viec/:id/tap-trung": Viec
  "POST /viec/:id/chia-nho": Viec
  "DELETE /viec/:id": Id
  "POST /viec-cu": Viec | KetQuaCat
  "POST /viec-cu/cat-het": KetQuaCat
  "POST /viec-cu/hoan-tac": { daLayLai: number }
  "GET /sap-toi": SapHan[]
  "GET /muc-tieu": MucTieuDayDu[]
  "POST /muc-tieu": MucTieu
  "PATCH /muc-tieu/:id": MucTieu
  "DELETE /muc-tieu/:id": Id
  "POST /muc-tieu/:id/cot-moc": CotMoc
  "PATCH /cot-moc/:id": CotMoc
  "DELETE /cot-moc/:id": Id
  "GET /ghi-chu": GhiChuDayDu[]
  "POST /ghi-chu": GhiChu
  "PATCH /ghi-chu/:id": GhiChu
  "DELETE /ghi-chu/:id": Id
  "GET /phien-ban": NgayTrongThang[]
  "GET /phien-ban/:ngay": PhienBan
  "GET /so-sanh": SoSanh
  "GET /so-sanh/:ma": ChiTietSoSanh
  "GET /goc": Goc
  "GET /nhan-vat/:ngay": NhanVat
  "GET /thu": PhongBi[]
  "POST /thu": PhongBi
  "POST /thu/:id/mo": ThuDaMo
  "DELETE /thu/:id": Id
  "GET /ngoai-ngu": NgoaiNgu[]
  "POST /ngoai-ngu/buoi": SuKien
  "GET /tien": Tien
  "GET /goi-y-lien-ket": LienKet[]
  "GET /nhac": Viec[]
  "POST /nhac/nhan": { nhan: boolean }
  "POST /nhac/hoan": { snoozedUntil: Luc }
}
export type TraVe<K extends keyof DuLieu> =
  | { success: true, data: DuLieu[K] }
  | { success: false, message: string, code?: string }

type Id = { id: number }
type Ngay = string // YYYY-MM-DD theo múi giờ hồ sơ
type Luc = string // ISO 8601 UTC
type TienTe = string // Decimal dạng chuỗi
type Tieng = 'en' | 'ja' | 'zh'
type KyNang = 'VOCAB' | 'LISTEN' | 'SPEAK' | 'READ' | 'WRITE'
type Loai = 'WORK' | 'SCHOOL' | 'LANGUAGE' | 'HEALTH' | 'MONEY' | 'CUSTOM'
type Than = 'cuongmini' | 'kodo' | 'hunto' | 'lysi' | 'akili'
type Phong = Record<string, { x: number, y: number }>
type Muc = { xp: number, level: number, trongMuc: number, canMuc: number }
type Vong = { xong: number, tong: number }
type MaBien = { ma: string, bien: Record<string, string | number> }
type TroLy = 'claude' | 'claude-duet' | 'gpt' | 'cuongmini'
type Tin = Id & {
  tu: TroLy, chu: string, viecId: number | null, docLuc: Luc | null, createdAt: Luc, chuaDoc: boolean
}
type HoSo = {
  gioNgu: string, gioDay: string // HH:mm theo múi giờ hồ sơ
  companion: Than, avatarName: string | null, dreamText: string | null,
  dreamOutfit: string | null, outfit: string | null, timezone: string,
  remindersOn: boolean, remindFrom: string, remindTo: string, snoozedUntil: Luc | null,
  pushOn: boolean, financeVisible: boolean, pushCoThe: boolean
}
type Chang = { chang: 1 | 2 | 3 | 4 | 5, tuMuc: number, ten: string, cao: number }
type NhanVat = {
  than: Than, ten: string, chang: Chang['chang'], cao: number, doMac: string | null,
  dangLam: string | null,
  trangThai: 'THUONG' | 'MET' | 'KHOE' | 'NGU' | 'VUA_VE' | 'TAP_TRUNG',
  mo: { cau: string | null, doMac: string | null, phanTram: number },
  thuToiHan: number
}
type Goc = {
  muc: Muc, room: Phong, doVat: string[], soNgay: number, soBai: number, soCotMoc: number
}
type PhongBi = Id & {
  openOn: Ngay | null, openLevel: number | null,
  createdAt: Luc, openedAt: Luc | null, toiHan: boolean
}
type ThuDaMo = PhongBi & { body: string, openedAt: Luc, toiHan: true }
type Viec = Id & {
  hocDuoc: string | null, conMo: string | null
  themBoi: TroLy | null
  batDau: string | null // HH:mm theo múi giờ hồ sơ
  title: string, done: boolean, date: Ngay, dueAt: Luc | null, priority: 0 | 1 | 2 | 3,
  repeat: 'none' | 'daily' | 'weekly' | 'monthly',
  category: Loai | null, categoryName: string | null, language: Tieng | null, skill: KyNang | null,
  goalId: number | null, goalTitle: string | null, milestoneId: number | null, noteId: number | null,
  linkUrl: string | null, linkLabel: string | null, estimateMinutes: number | null,
  postponedCount: number, focusStartedAt: Luc | null, focusMinutes: number, remindAt: Luc | null,
  note: string | null, con: { id: number, title: string, done: boolean }[], completedAt: Luc | null
}
type SuKien = Id & {
  loai: 'TASK' | 'LESSON' | 'LANGUAGE' | 'STUDY' | 'MILESTONE' | 'NOTE' | 'FOCUS',
  title: string, xp: number, ngay: Ngay, category: string | null, language: string | null,
  skill: string | null, minutes: number | null, link: string | null
}
type KetQuaXong = { viec: Viec, muc: Muc, vong: Vong, suKien: SuKien | null, lenMuc: boolean }
type KetQuaCat = { daCat: number, maHoanTac: string }
type SapHan = Id & {
  loai: 'VIEC' | 'COT_MOC' | 'THI' | 'HOC_TAP', title: string, ngay: Ngay, con: number, href: string | null
}
type LyDo = MaBien & {
  ma: 'QUA_HAN' | 'HAN_HOM_NAY' | 'HAN_GAN' | 'DOI_NHIEU' | 'UU_TIEN' | 'MUC_TIEU' | 'NHE_TRUOC' | 'TIEP_TUC'
}
type GoiY = { viec: Viec, lyDo: LyDo }
type NgayNay = {
  energy: 1 | 2 | 3 | null, cauHoi: { id: number, vi: string, en: string },
  answer: string | null, learned: string | null, closedAt: Luc | null
}
type MucLich = Id & {
  khoa: string, loai: 'LOP' | 'THI' | 'VIEC' | 'HOC_TAP', tieuDe: string, phu: string | null,
  ngay: Ngay, batDau: string | null, ketThuc: string | null, phong: string | null, mau: string | null,
  trangThai: 'CHUA' | 'XONG' | 'CO' | 'VANG' | 'PHEP', href: string | null, chongGio: boolean
}
type TuanLich = {
  tu: Ngay, den: Ngay, ngay: { ngay: Ngay, muc: MucLich[] }[],
  nghi: { mon: string, daVang: number, conDuoc: number }[]
}
type DanhGiaTuan = {
  tuan: Ngay, den: Ngay, dangChay: boolean,
  viec: { xong: number, dat: number, truoc: number },
  lop: { co: number, vang: number, phep: number, chuaCham: number },
  phutTapTrung: number, ngoaiNguPhut: number, ngayCoLam: number,
  theoNgay: { ngay: Ngay, xong: number, dat: number }[],
  lamTot: string[], hayHoan: { id: number, title: string, soLan: number }[], goiY: MaBien[],
  traLoi: { tuHao: string | null, vuong: string | null, tuanSau: string | null },
  nhanXetClaude: string | null, dongLuc: Luc | null
}
type HieuBai = {
  viecId: number, title: string, ngay: Ngay, linkUrl: string | null, linkLabel: string | null,
  goalId: number | null, hocDuoc: string | null, conMo: string | null, loiNhan: Tin[]
}
type HomNay = {
  onLai: HieuBai | null
  tinMoi: Tin | null
  lich: { homNay: MucLich[], ngayMai: MucLich[] }, viecCuKyTruoc: number, denLucNhinTuan: boolean,
  ngay: Ngay, phienBan: string, hoSo: HoSo, muc: Muc, vong: Vong,
  nhanVat: NhanVat, cacChang: Chang[], viecTiep: GoiY | null, goiY: GoiY[],
  viec: Viec[], viecCu: { tong: number, ds: Viec[] }, daLam: SuKien[],
  sapHan: SapHan[], ngayNay: NgayNay,
  loiNhan: MaBien & { ma: 'CHAO_LAI' | 'BAT_DAU' | 'NGHI_NGOI' },
  tien: { soKhoan: number, ganNhat: Ngay } | null, lanDau: boolean, vangMat: number
}
type MucTieu = Id & {
  userId: number, title: string, why: string | null, category: Loai, categoryName: string | null,
  horizon: 'DREAM' | 'LONG' | 'SHORT', language: Tieng | null, skill: KyNang | null,
  status: 'ACTIVE' | 'PAUSED' | 'DONE' | 'DROPPED', targetDate: Ngay | null,
  sortOrder: number, doneAt: Luc | null, createdAt: Luc, updatedAt: Luc
}
type MucTieuDayDu = MucTieu & {
  cotMoc: CotMoc[], viec: Viec[], tienDo: Vong & { phanTram: number, theo: 'COT_MOC' | 'VIEC' }
}
type CotMoc = Id & {
  userId: number, goalId: number, title: string, dueDate: Ngay | null, doneAt: Luc | null, sortOrder: number
}
type GhiChu = Id & {
  userId: number, kind: 'STRENGTH' | 'IMPROVE', text: string, smallAction: string | null,
  status: 'ACTIVE' | 'RESOLVED', resolvedAt: Luc | null, createdAt: Luc
}
type GhiChuDayDu = GhiChu & { soLan: number, hoiLai: boolean }
type NgayTrongThang = { ngay: Ngay, soLuong: number, xp: number }
type PhienBan = {
  ngay: Ngay, phienBan: string, moi: SuKien[], totHon: SuKien[], daSua: SuKien[],
  ghiLai: NgayNay & { tapTrung: SuKien[] }
}
type Ky = { tu: Ngay, den: Ngay }
type ChiTietSoSanh = { nay: SuKien[], truoc: SuKien[] }
type SoSanh = {
  nay: Ky, truoc: Ky, cachTinh: string,
  chiSo: { ma: 'DISCIPLINE' | Exclude<Loai, 'CUSTOM'>, nay: number, truoc: number }[],
  cacBan: { ngay: Ngay, nhanVat: NhanVat, goc: Goc }[]
}
type ThongKe = { soBuoi: number, phut: number }
type NgoaiNgu = ThongKe & {
  language: Tieng, kyNang: (ThongKe & { skill: KyNang })[], mucTieu: MucTieu[], ganDay: SuKien[]
}
type LienKet = {
  linkLabel: string, linkUrl: string, activityKey: string | null, khoa?: string, language?: Tieng, skill?: 'VOCAB'
}
type Vi = Id & {
  userId: number, name: string, type: string, icon: string | null, color: string | null,
  balance: TienTe, currency: string, isArchived: boolean, order: number, createdAt: Luc, updatedAt: Luc
}
type NhomChi = Id & { name: string, icon: string | null, color: string | null }
type Tien = {
  month: string, fx: { rate: TienTe, updatedAt: Luc } | null, hasUnconvertedUsd: boolean,
  totalBalance: TienTe, netWorth: TienTe, totalRemainingDebt: TienTe, totalSavings: TienTe,
  totalAssetValue: TienTe, incomeThisMonth: TienTe, expenseThisMonth: TienTe,
  debtPaidThisMonth: TienTe, savingsThisMonth: TienTe, spendingVsIncomePct: number | null,
  wallets: Vi[],
  budgets: { category: NhomChi, budget: TienTe, used: TienTe, ratio: number, status: 'over' | 'warn' | 'ok' }[],
  cashflow: { date: Ngay, income: TienTe, expense: TienTe, debtPaid: TienTe }[],
  expenseByCategory: { category: NhomChi | null, total: TienTe }[],
  upcomingPayments: (Id & {
    debtId: number, lenderName: string, lenderType: string, currency: string,
    dueDate: Luc, amountDue: TienTe, isOverdue: boolean
  })[]
}
```

## Dùng trên giao diện

- `POST /viec/:id/xong` và `PATCH /viec/:id` nhận thêm `hocDuoc` tối đa 4000 ký tự và `conMo` tối đa 1000 ký tự. Bỏ qua trường để giữ nguyên, gửi null hoặc chuỗi trống để xoá. Ngày ghi chú tính theo lần thay đổi nội dung gần nhất. Gửi lại cùng nội dung giữ lịch ôn.
- `GET /so-hieu-bai?q=&mon=&truoc=` trả tối đa 30 ghi chú của người đăng nhập, mới nhất trước. Tìm bỏ dấu, không phân biệt hoa thường. `q` tìm cả nội dung, `mon` lọc theo tên việc, nhãn liên kết, mục tiêu hoặc loại việc. Gửi `truoc` bằng `viecId` cuối trang để đọc tiếp, hoặc ngày YYYY-MM-DD để lấy ghi chú trước ngày đó. `loiNhan` chứa các tin gắn với việc.
- `onLai` trong `GET /hom-nay` là một ghi chú đến lượt ôn sau 1, 3, 7 hoặc 21 ngày. Gửi `{ nho: boolean }` đến `POST /so-hieu-bai/:viecId/on`. Mỗi ghi chú nhận một kết quả mỗi ngày. Chưa nhớ thì ưu tiên hỏi lại từ hôm sau. Đã nhớ thì chờ mốc tiếp theo.
- `GET /tin` trả 20 tin mới nhất trước, `tinMoi` là tin mới nhất kể cả khi đã đọc. Mỗi người giữ tối đa 200 tin. `POST /tin/da-doc` nhận `{ id }` để đánh dấu một tin hoặc `{}` để đánh dấu tất cả, trả số tin vừa đổi. `DELETE /tin/:id` trả id vừa xoá. Tin của người khác trả 404.
- `PUT /ho-so` nhận `gioNgu` và `gioDay` dạng HH:mm. Gửi null để dùng lại giờ yên tĩnh CT Work. Khi chưa có giá trị, mặc định 23:30–06:30. Hai mốc này độc lập với khung nhận nhắc `remindFrom` và `remindTo`.
- `themBoi` ghi trợ lý đã tạo việc, null khi chủ trang tạo. Việc lặp giữ tên người thêm. Hiển thị `title`, `note` và `chu` dưới dạng văn bản thuần, kể cả khi chứa thẻ HTML hoặc địa chỉ web. Chỉ mở liên kết khi người dùng bấm.
- `GET /lich?tu=YYYY-MM-DD` và `GET /tuan?ngay=YYYY-MM-DD` lấy tuần chứa ngày gửi lên, mặc định tuần hiện tại theo hồ sơ. Tuần bắt đầu thứ Hai, đủ 7 ngày kể cả ngày trống. Dùng `khoa` để phân biệt từng lần lặp và các nguồn có cùng id. Lịch chỉ dự kiến các lần lặp từ hôm nay trở đi, theo ranh giới ngày, tuần hoặc tháng của việc. Lớp dùng tên môn làm `tieuDe`, mã lớp làm `phu`. `nghi` cộng số buổi vắng theo môn đến hết tuần, bỏ buổi có phép. `conDuoc` là số buổi còn lại trong mức 4.
- `POST /viec` và `PATCH /viec/:id` nhận `batDau` dạng HH:mm, hoặc null để bỏ giờ. Đổi ngày mà bỏ qua trường này sẽ giữ giờ địa phương. Giờ bị bỏ qua khi chuyển mùa trả 400, giờ lặp lấy lần đầu. Lịch dùng `phutLam` rồi đến `estimateMinutes` để tính giờ kết thúc. `chongGio` đánh dấu cả hai mục có khoảng giờ giao nhau trong cùng ngày. Hai mục nối tiếp đúng giờ kết thúc hoặc thiếu một đầu giờ không bị đánh dấu.
- `GET /hom-nay` trả lịch hôm nay và ngày mai. `sapHan` có tối đa 6 mục từ 3 ngày trước đến 7 ngày sau, tính cả hai đầu. Khi `viecCuKyTruoc` lớn hơn 0, hiện một dòng “Còn N việc cũ từ kỳ trước” dẫn tới nơi xử lý việc cũ. Số này đếm việc chưa xong, chưa cất, có hạn trước khoảng trên. `denLucNhinTuan` bật từ 18:00 Chủ nhật đến hết thứ Hai nếu tuần vừa qua chưa đóng.
- `GET /nhac-lich` áp dụng giờ nhận nhắc và hoãn chung trong hồ sơ. Lớp nhắc trước `remindMinutes` phút, 0 tắt nhắc. Việc có giờ nhắc theo `remindAt` nếu có, mặc định lúc bắt đầu. Gửi `{ khoa }` đến `POST /nhac-lich/nhan` và chỉ hiện khi `nhan` là true. Mỗi mục mỗi ngày chỉ nhận một lần. Khoá của người khác trả 404.
- `PUT /tuan/:thuHai` nhận một phần của `{ tuHao, vuong, tuanSau, nhanXetClaude, dong }`. Gửi null để xoá từng câu trả lời. Lần đầu gửi `dong: true` chốt thời điểm đóng, tạo một việc ưu tiên 3 cho thứ Hai sau nếu đã có `tuanSau`. Gửi lại vẫn giữ thời điểm đóng và số việc. `dangChay` đúng với tuần hiện tại chưa đóng.
- Đánh giá đếm việc cha chưa cất theo ngày đặt, `truoc` là số việc xong của tuần trước. `lamTot` lấy tối đa 3 tên việc đã xong, `hayHoan` lấy tối đa 3 việc có số lần dời cao nhất. Phút tập trung và ngoại ngữ lấy từ sự kiện FOCUS và LANGUAGE chưa thu hồi. Ngày có việc xong, đi học hoặc có hoạt động học tập được tính một lần vào `ngayCoLam`.
- `goiY` trả tối đa 2 mã theo thứ tự ưu tiên. `DEU_TAY` từ 3 ngày có làm, `SAP_TRAN_NGHI` khi còn tối đa 1 buổi, `HOAN_NHIEU` từ 3 lần dời một việc, `DAT_QUA_NHIEU` khi có việc đặt và số đặt ít nhất gấp đôi số xong. Dưới 3 ngày có làm dùng `HOC_IT_NGAY`, tuần trống dùng `TUAN_TRONG`. Các biến tương ứng là `ngayCoLam`, `mon, daVang, conDuoc`, `soLan`, `dat, xong`, `ngayCoLam` và tập rỗng.
- `GET /goi-y-lien-ket?q=` trả tối đa 12 bài đã xuất bản, ưu tiên khoá đang học. Từng từ phải xuất hiện trong tên bài hoặc tên khoá, bỏ qua “bài”, “học”, “khoá”, “khóa”. Với bài học, `linkLabel` là tên bài và `khoa` là tên khoá. Khi tạo hoặc sửa việc, gửi lại `linkLabel` nguyên vẹn (tối đa 600 ký tự).
- API giữ chuỗi thô `English|||Tiếng Việt` trong tên bài, tên khoá và tiêu đề sự kiện. Giao diện chọn nửa theo ngôn ngữ khi hiển thị. Sự kiện tự đặt tên dùng cùng định dạng. Với tiêu đề dài quá 300 ký tự, máy chủ rút gọn từng nửa để vẫn còn cả hai. Chữ do người dùng nhập có thể chỉ có một ngôn ngữ.
- `GET /so-sanh/:ma` nhận `ma` từ `SoSanh.chiSo` gồm `DISCIPLINE`, `SCHOOL`, `LANGUAGE`, `WORK`, `HEALTH` hoặc `MONEY`. Hai mảng `nay` và `truoc` cùng kỳ 30 ngày với `GET /so-sanh`. Mỗi mảng trả tối đa 100 sự kiện mới nhất trước, nên dùng số tổng từ `chiSo` để hiển thị bộ đếm.
- `GET /hom-nay?tz=Asia/Ho_Chi_Minh` dùng múi giờ khi khởi tạo. Sau đó chỉ đổi qua `PUT /ho-so` khi người dùng xác nhận. Gửi một phần `HoSo` trừ `pushCoThe`, có thể kèm `room: Phong`. Đọc bố trí qua `GET /goc`. Năm thân đều chọn được. Dùng trực tiếp `nhanVat.cao` và `nhanVat.chang` để dựng 3D. `cacChang` là mốc đầu từng chặng. `dangLam` là mã loại việc để chọn đồ cầm tay, ưu tiên việc đang tập trung rồi đến việc vừa hoàn thành trong hai giờ.
- `mo.phanTram` tính trên tất cả cột mốc thuộc mục tiêu DREAM chưa bỏ. `GET /so-sanh` sắp phiên bản từ cũ tới mới, bỏ các mốc trùng và mốc trước ngày đầu. Ngày vắng giữ diện mạo và phòng từ lần gần nhất, bỏ trạng thái làm việc. Trước bản đầu hoặc sau hôm nay, `GET /nhan-vat/:ngay` trả 404.
- `POST /thu` gửi `body` dài 1–10000 ký tự và đúng một trong ba trường `afterDays` (30, 90, 365), `openOn` (ngày tương ứng) hoặc `openLevel` (mức cao hơn mức cao nhất từng đạt). Chỉ `POST /thu/:id/mo` có nội dung. Gọi lại để đọc thư đã mở. Chưa đến hạn trả 409, sai chủ trả 404. `thuToiHan` chỉ đếm thư đến hạn chưa mở.
- `viecCu.ds` tối đa ba việc. `viecTiep` có thể thuộc việc cũ có hạn gần. `POST /viec-cu` nhận `{ id, chon, ngay? }`. HOM_NAY và DE_SAU trả `Viec`, tăng số lần dời một lần. DE_SAU mặc định ngày mai. CAT trả `KetQuaCat`. `POST /viec-cu/cat-het` nhận `{ truocNgay }`, chỉ cất việc cũ trước ngày đó. Số đếm tính theo việc cha. Có thể gửi `{ maHoanTac }` đến `POST /viec-cu/hoan-tac` một lần trong 24 giờ nếu đã cất ít nhất một việc.
- `/viec/:id/xong` nhận `{ xong: boolean }`. `/tap-trung` nhận `{ hanhDong: 'bat-dau' | 'dung', phut?: number }`, `/chia-nho` nhận `{ title }`. Khi gắn liên kết từ `/goi-y-lien-ket?q=`, gửi cả `activityKey` để tránh cộng điểm trùng. Cột mốc dùng `done` khi ghi, trả `doneAt` khi đọc.
- `PUT /ngay/:ngay` nhận một phần của `{ energy, answer, learned, closed: boolean }`. `GET /sap-toi?ngay=14` nhận số ngày từ 1 đến 365. `GET /phien-ban` và `GET /tien` nhận `?thang=YYYY-MM`, mặc định tháng địa phương hiện tại. Chỉ gọi `/tien` khi cần hiển thị tiền.
- `POST /ngoai-ngu/buoi` gửi `{ language, skill, title, minutes, clientId }`. Giữ nguyên `clientId` khi thử lại. `POST /nhac/nhan` nhận `{ id }`, chỉ hiện khi `nhan` là true.
- `POST /nhac/hoan` nhận `{ phut: number, id?: number }` với 1–1440 phút. Bỏ `id` để hoãn toàn bộ. Có `id` thì chỉ đặt `remindAt` của việc đó bằng `snoozedUntil` trong phản hồi và xoá dấu đã nhắc. Giữ nguyên thời gian hoãn chung. Việc đã xong, đã cất hoặc không thuộc người dùng trả 404.

## Nhóm bạn qua MCP

Dùng công cụ `hoc_tap` với token người. Các action ghi cần quyền `write` và `who` thuộc kiểu `TroLy`. Máy chủ lấy chủ dữ liệu từ token. Ngày và giờ của các action `dash_*` theo múi giờ hồ sơ. Mã việc dạng `D12`, mã mục tiêu dạng `G5`.

- `dash_week` trả văn bản gồm 7 ngày từ `date` hoặc hôm nay, các mục lịch, việc và mục tiêu đang hoạt động. Mục dự kiến dùng mã việc gốc. Việc có ghi chú hiện tối đa 80 ký tự đầu của `hocDuoc`.
- `dash_learned` đọc tối đa 30 ghi chú có `hocDuoc` hoặc `conMo`, lọc ngày viết bằng `date` hoặc khoảng `from` đến `to` gồm cả hai đầu. Dùng `viecId` dạng D12 làm `id` của `dash_note` để trả lời.
- `dash_add` và `dash_edit` nhận `link` là đường dẫn nội bộ hoặc URL HTTPS như `linkUrl` của việc. Gửi chuỗi trống để bỏ liên kết. `remind` nhận HH:mm theo ngày của việc và múi giờ hồ sơ. Để trống thì dùng giờ bắt đầu. Khi sửa trường khác mà bỏ qua cả `time` và `remind`, giữ giờ nhắc cũ.
- `progress` gộp môn đã hết kỳ thành một dòng và trả số môn đó trong `monKyTruoc` khi dùng `format: "json"`. Ngày cuối kỳ vẫn được tính theo giờ Việt Nam. Từ ngày tiếp theo, các môn này ra khỏi thống kê quá hạn, nguy cơ trượt và đề xuất.
- `dash_add` cần `title`, có thể gửi `date, time, minutes, note, repeat, goal`. `repeat` nhận `none`, `daily`, `weekly`. `goal` nhận mã hoặc id số. Cùng ngày và tên sau khi bỏ khoảng trắng, bỏ phân biệt hoa thường thì trả việc cũ.
- `dash_edit` cần `id` và các trường muốn sửa. Gửi `time: ""` để bỏ giờ, `goal: null` để bỏ mục tiêu. `dash_done` và `dash_undone` nhận `id` để tích hoặc bỏ tích việc.
- `dash_note` gửi `chu` tối đa 400 ký tự, có thể kèm `id` việc. `dash_review` gửi `nhanXetClaude` cho tuần chứa `date`, mặc định tuần này. Cả hai nhận `note` thay cho nội dung tương ứng.
