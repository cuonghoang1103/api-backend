// docs/phat-trien-api.md

export type TroLy='claude'|'claude-duet'|'gpt'|'cuongmini'
export type Tin=Id & {tu:TroLy;chu:string;viecId:number|null;docLuc:Luc|null;createdAt:Luc;chuaDoc:boolean}
export type HieuBai = {
  viecId:number; title:string; ngay:Ngay; linkUrl:string|null; linkLabel:string|null
  goalId:number|null; hocDuoc:string|null; conMo:string|null; loiNhan:Tin[]
}
export type DuLieu = {
  "GET /so-hieu-bai": HieuBai[]
  "POST /so-hieu-bai/:viecId/on": {nho:boolean; onLaiNgay:Ngay|null}
  "GET /tin": Tin[]
  "POST /tin/da-doc": {daDoc:number}
  "DELETE /tin/:id": Id
  "GET /hom-nay": HomNay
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

export type Id = { id: number }
export type Ngay = string // YYYY-MM-DD theo múi giờ hồ sơ
export type Luc = string // ISO 8601 UTC
export type TienTe = string // Decimal dạng chuỗi
export type Tieng = 'en' | 'ja' | 'zh'
export type KyNang = 'VOCAB' | 'LISTEN' | 'SPEAK' | 'READ' | 'WRITE'
export type Loai = 'WORK' | 'SCHOOL' | 'LANGUAGE' | 'HEALTH' | 'MONEY' | 'CUSTOM'
export type Than = 'cuongmini' | 'kodo' | 'hunto' | 'lysi' | 'akili'
export type Phong = Record<string, { x: number, y: number }>
export type Muc = { xp: number, level: number, trongMuc: number, canMuc: number }
export type Vong = { xong: number, tong: number }
export type MaBien = { ma: string, bien: Record<string, string | number> }
export type HoSo = {
  gioNgu:string, gioDay:string,
  companion: Than, avatarName: string | null, dreamText: string | null,
  dreamOutfit: string | null, outfit: string | null, timezone: string,
  remindersOn: boolean, remindFrom: string, remindTo: string, snoozedUntil: Luc | null,
  pushOn: boolean, financeVisible: boolean, pushCoThe: boolean
}
export type Chang = { chang: 1 | 2 | 3 | 4 | 5, tuMuc: number, ten: string, cao: number }
export type NhanVat = {
  than: Than, ten: string, chang: Chang['chang'], cao: number, doMac: string | null,
  dangLam: string | null,
  trangThai: 'THUONG' | 'MET' | 'KHOE' | 'NGU' | 'VUA_VE' | 'TAP_TRUNG',
  mo: { cau: string | null, doMac: string | null, phanTram: number },
  thuToiHan: number
}
export type Goc = {
  muc: Muc, room: Phong, doVat: string[], soNgay: number, soBai: number, soCotMoc: number
}
export type PhongBi = Id & {
  openOn: Ngay | null, openLevel: number | null,
  createdAt: Luc, openedAt: Luc | null, toiHan: boolean
}
export type ThuDaMo = PhongBi & { body: string, openedAt: Luc, toiHan: true }
export type Viec = Id & {
  hocDuoc:string|null; conMo:string|null
  themBoi: TroLy|null,
  title: string, done: boolean, date: Ngay, batDau: string | null, dueAt: Luc | null, priority: 0 | 1 | 2 | 3,
  repeat: 'none' | 'daily' | 'weekly' | 'monthly',
  category: Loai | null, categoryName: string | null, language: Tieng | null, skill: KyNang | null,
  goalId: number | null, goalTitle: string | null, milestoneId: number | null, noteId: number | null,
  linkUrl: string | null, linkLabel: string | null, estimateMinutes: number | null,
  postponedCount: number, focusStartedAt: Luc | null, focusMinutes: number, remindAt: Luc | null,
  note: string | null, con: { id: number, title: string, done: boolean }[], completedAt: Luc | null
}
export type SuKien = Id & {
  loai: 'TASK' | 'LESSON' | 'LANGUAGE' | 'STUDY' | 'MILESTONE' | 'NOTE' | 'FOCUS',
  title: string, xp: number, ngay: Ngay, category: string | null, language: string | null,
  skill: string | null, minutes: number | null, link: string | null
}
export type KetQuaXong = { viec: Viec, muc: Muc, vong: Vong, suKien: SuKien | null, lenMuc: boolean }
export type KetQuaCat = { daCat: number, maHoanTac: string }
export type SapHan = Id & {
  loai: 'VIEC' | 'COT_MOC' | 'THI' | 'HOC_TAP', title: string, ngay: Ngay, con: number, href: string | null
}
export type LyDo = MaBien & {
  ma: 'QUA_HAN' | 'HAN_HOM_NAY' | 'HAN_GAN' | 'DOI_NHIEU' | 'UU_TIEN' | 'MUC_TIEU' | 'NHE_TRUOC' | 'TIEP_TUC'
}
export type GoiY = { viec: Viec, lyDo: LyDo }
export type NgayNay = {
  energy: 1 | 2 | 3 | null, cauHoi: { id: number, vi: string, en: string },
  answer: string | null, learned: string | null, closedAt: Luc | null
}
export type MucLich = Id & {
  khoa: string, loai: 'LOP'|'THI'|'VIEC'|'HOC_TAP', tieuDe: string, phu: string|null,
  ngay: Ngay, batDau: string|null, ketThuc: string|null, phong: string|null, mau: string|null,
  trangThai: 'CHUA'|'XONG'|'CO'|'VANG'|'PHEP', href: string|null, chongGio: boolean
}
export type TuanLich = Ky & {
  ngay: { ngay: Ngay, muc: MucLich[] }[],
  nghi: { mon: string, daVang: number, conDuoc: number }[]
}
export type DanhGiaTuan = {
  tuan: Ngay, den: Ngay, dangChay: boolean,
  viec: { xong: number, dat: number, truoc: number },
  lop: { co: number, vang: number, phep: number, chuaCham: number },
  phutTapTrung: number, ngoaiNguPhut: number, ngayCoLam: number,
  theoNgay: { ngay: Ngay, xong: number, dat: number }[],
  lamTot: string[], hayHoan: { id: number, title: string, soLan: number }[], goiY: MaBien[],
  traLoi: { tuHao: string|null, vuong: string|null, tuanSau: string|null },
  nhanXetClaude: string|null, dongLuc: Luc|null
}
export type HomNay = {
  onLai:HieuBai|null, tinMoi: Tin|null,
  lich: { homNay: MucLich[], ngayMai: MucLich[] }, viecCuKyTruoc: number, denLucNhinTuan: boolean,
  ngay: Ngay, phienBan: string, hoSo: HoSo, muc: Muc, vong: Vong,
  nhanVat: NhanVat, cacChang: Chang[], viecTiep: GoiY | null, goiY: GoiY[],
  viec: Viec[], viecCu: { tong: number, ds: Viec[] }, daLam: SuKien[],
  sapHan: SapHan[], ngayNay: NgayNay,
  loiNhan: MaBien & { ma: 'CHAO_LAI' | 'BAT_DAU' | 'NGHI_NGOI' },
  tien: { soKhoan: number, ganNhat: Ngay } | null, lanDau: boolean, vangMat: number
}
export type MucTieu = Id & {
  userId: number, title: string, why: string | null, category: Loai, categoryName: string | null,
  horizon: 'DREAM' | 'LONG' | 'SHORT', language: Tieng | null, skill: KyNang | null,
  status: 'ACTIVE' | 'PAUSED' | 'DONE' | 'DROPPED', targetDate: Ngay | null,
  sortOrder: number, doneAt: Luc | null, createdAt: Luc, updatedAt: Luc
}
export type MucTieuDayDu = MucTieu & {
  cotMoc: CotMoc[], viec: Viec[], tienDo: Vong & { phanTram: number, theo: 'COT_MOC' | 'VIEC' }
}
export type CotMoc = Id & {
  userId: number, goalId: number, title: string, dueDate: Ngay | null, doneAt: Luc | null, sortOrder: number
}
export type GhiChu = Id & {
  userId: number, kind: 'STRENGTH' | 'IMPROVE', text: string, smallAction: string | null,
  status: 'ACTIVE' | 'RESOLVED', resolvedAt: Luc | null, createdAt: Luc
}
export type GhiChuDayDu = GhiChu & { soLan: number, hoiLai: boolean }
export type NgayTrongThang = { ngay: Ngay, soLuong: number, xp: number }
export type PhienBan = {
  ngay: Ngay, phienBan: string, moi: SuKien[], totHon: SuKien[], daSua: SuKien[],
  ghiLai: NgayNay & { tapTrung: SuKien[] }
}
export type Ky = { tu: Ngay, den: Ngay }
export type ChiTietSoSanh = { nay: SuKien[], truoc: SuKien[] }
export type SoSanh = {
  nay: Ky, truoc: Ky, cachTinh: string,
  chiSo: { ma: 'DISCIPLINE' | Exclude<Loai, 'CUSTOM'>, nay: number, truoc: number }[],
  cacBan: { ngay: Ngay, nhanVat: NhanVat, goc: Goc }[]
}
export type ThongKe = { soBuoi: number, phut: number }
export type NgoaiNgu = ThongKe & {
  language: Tieng, kyNang: (ThongKe & { skill: KyNang })[], mucTieu: MucTieu[], ganDay: SuKien[]
}
export type LienKet = {
  linkLabel: string, linkUrl: string, activityKey: string | null, khoa?: string, language?: Tieng, skill?: 'VOCAB'
}
export type Vi = Id & {
  userId: number, name: string, type: string, icon: string | null, color: string | null,
  balance: TienTe, currency: string, isArchived: boolean, order: number, createdAt: Luc, updatedAt: Luc
}
export type NhomChi = Id & { name: string, icon: string | null, color: string | null }
export type Tien = {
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
