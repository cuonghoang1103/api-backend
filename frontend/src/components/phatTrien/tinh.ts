import type { HomNay, LyDo, Viec, NhanVat, SoSanh, SuKien } from './types'

export type Dich = (vi: string, en: string) => string
export const dich = (en: boolean): Dich => (v, e) => en ? e : v

export function conLai(start: string, now: number) {
  const seconds = Math.ceil((Date.parse(start) + 300000 - now) / 1000)
  return Number.isFinite(seconds) ? Math.min(300, Math.max(0, seconds)) : 0
}

export function daXongNgay(h: Pick<HomNay,'vong'|'viecTiep'>) {
  return h.vong.tong>0 && h.vong.xong===h.vong.tong && !h.viecTiep?.viec.focusStartedAt
}

export function gop(ds: Viec[], tiep: HomNay['viecTiep']) {
  const map = new Map(ds.map(v => [v.id, v]))
  // Việc được gợi ý có thể đến từ việc cũ. Số trên vòng luôn lấy từ vong.
  if (tiep && !map.has(tiep.viec.id)) map.set(tiep.viec.id, tiep.viec)
  return [...map.values()].sort((a,b) => Number(a.done)-Number(b.done)
    || (a.done && b.done ? (b.completedAt||'').localeCompare(a.completedAt||'') : 0)
    || Number(b.id === tiep?.viec.id)-Number(a.id === tiep?.viec.id))
}

export function lyDo({ma, bien}: LyDo, t: Dich) {
  return ({
    QUA_HAN: t('Đã qua hạn. Mình bắt đầu từ một bước nhỏ nhé.', 'Past due. I’ll start with one small step.'),
    HAN_HOM_NAY: t('Hôm nay là hạn cuối.', 'Due today.'),
    HAN_GAN: Number(bien.con) === 1 ? t('Mai là hạn cuối.', 'Due tomorrow.') : t(`Còn ${bien.con} ngày nữa đến hạn.`, `Due in ${bien.con} days.`),
    DOI_NHIEU: t('Mình thử chia nhỏ việc này nhé.', 'I’ll break this into smaller steps.'),
    UU_TIEN: t('Mình đã đánh dấu ưu tiên việc này.', 'I marked this as a priority.'),
    MUC_TIEU: t('Thêm một bước tới mục tiêu của mình.', 'One step closer to my goal.'),
    NHE_TRUOC: t(`Việc nhẹ trước, chỉ ${bien.phut} phút.`, `An easy start, just ${bien.phut} min.`),
    TIEP_TUC: t('Cứ làm một chút rồi mình tính tiếp.', 'I’ll start small and see how it goes.'),
  })[ma]
}
type TinhHuong = HomNay['loiNhan']['ma'] | 'TAP_TRUNG' | 'XONG' | 'LEN_MUC'
const loi: Record<TinhHuong, [string,string][]> = {
  CHAO_LAI: [
    ['Mình trở lại rồi!', 'I’m back!'],
    ['Mình bắt nhịp lại từ đây.', 'I’ll pick up from here.'],
    ['Mình cứ từ từ thôi.', 'I can take my time.'],
    ['Mình lại có một khởi đầu mới.', 'I get a fresh start.'],
    ['Mình làm lại từng chút một.', 'I’ll ease back in.'],
  ],
  BAT_DAU: [
    ['Mình thử 5 phút nhé!', 'I’ll give it five minutes!'],
    ['Mình làm bước đầu thôi.', 'I’ll take the first step.'],
    ['Mình thử một chút xem sao.', 'I’ll give it a try.'],
    ['Mình dành 5 phút cho việc này.', 'I’ve got five minutes for this.'],
    ['Mình bắt đầu từ phần dễ nhất.', 'I’ll start with the easiest part.'],
  ],
  NGHI_NGOI: [
    ['Mình nghỉ một chút nhé.', 'I’ll take a little break.'],
    ['Mình thả lỏng vai nào.', 'I’ll relax my shoulders.'],
    ['Mình đi uống chút nước.', 'I’ll get some water.'],
    ['Mình cho mắt nghỉ một lát.', 'I’ll rest my eyes for a bit.'],
    ['Mình hít một hơi thật sâu.', 'I’ll take a deep breath.'],
  ],
  TAP_TRUNG: [
    ['Mình đang làm rồi, 5 phút thôi.', 'I’m doing it. Just five minutes.'],
    ['Mình cứ làm từng bước.', 'I’ll take it step by step.'],
    ['Giờ mình chỉ làm việc này.', 'I’ll focus on just this.'],
    ['Mình vào nhịp rồi.', 'I’m in the flow now.'],
    ['Mình cứ giữ nhịp này thôi.', 'I can keep this pace.'],
  ],
  XONG: [
    ['Mình làm xong “%” rồi!', 'I finished “%”!'],
    ['Mình vừa hoàn thành “%”.', 'I just completed “%”.'],
    ['Mình đã làm được “%”!', 'I did it! I finished “%”.'],
    ['Mình đã xong “%”. Nhẹ cả người!', 'I’m done with “%”. What a relief!'],
    ['Mình tự hào vì đã xong “%”.', 'I’m proud I finished “%”.'],
  ],
  LEN_MUC: [
    ['Mình làm được rồi! Xong “%”.', 'I did it! I finished “%”.'],
    ['Mình vừa chinh phục “%”!', 'I just conquered “%”!'],
    ['Mình đã tiến xa nhờ “%”.', 'I’ve grown by finishing “%”.'],
    ['Mình xong “%” rồi. Vui quá!', 'I’m so glad I finished “%”!'],
    ['Mình mừng vì đã làm xong “%”.', 'I’m proud I completed “%”.'],
  ],
}
export function loiNhan(ma: TinhHuong, t: Dich, ngay='1970-01-01', xong=0, ten='') {
  const ds=loi[ma]
  const i=Math.abs(Math.floor(Date.parse(ngay)/86400000)+xong)%ds.length
  return t(...ds[i]).replace('%',()=>ten)
}

// Ngày lịch giữ nguyên theo API. Chỉ đổi múi giờ cho thời điểm như lúc viết thư.
export function hienNgay(value: string | null, t: Dich, nam=false, zone?:string) {
  if (!value) return ''
  const date=new Date(zone?value:value.slice(0,10))
  if (!Number.isFinite(+date)) return ''
  const timeZone=zone || 'UTC'
  const year=nam?'numeric':undefined
  return t(date.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year,timeZone}).replaceAll('-','/'),
    date.toLocaleDateString('en-US',{day:'numeric',month:'short',year,timeZone}))
}
export function hienThang(month:string,t:Dich) {
  return t('Tháng '+Number(month.slice(5))+'/'+month.slice(0,4),
    new Date(month+'-01').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'}))
}
export function chang(n: NhanVat['chang'], t: Dich) {
  return [t('Mới nở','Hatched'),t('Tập bước','First steps'),t('Vững chân','Steady steps'),
    t('Tự tin','Confident'),t('Toả sáng','Shining')][n-1]
}
export function ngaySau(ngay: string, n: number) {
  return new Date(Date.parse(ngay)+n*86400000).toISOString().slice(0,10)
}
export function thangSau(thang: string, n: number) {
  const d = new Date(thang+'-01')
  d.setUTCMonth(d.getUTCMonth()+n)
  return d.toISOString().slice(0,7)
}
export function trongKy(e: SuKien, ky: SoSanh['nay'], ma: string) {
  return e.ngay >= ky.tu && e.ngay <= ky.den && ['TASK','LESSON','LANGUAGE','STUDY'].includes(e.loai)
    && (ma === 'DISCIPLINE' || ma === e.category)
}
export const tenThan = {cuongmini:'CuongMini',lysi:'Lysi',hunto:'Hunto',akili:'Akili',kodo:'Kodo'}
export const anh = (n: Pick<NhanVat,'than'|'trangThai'>) =>
  `/mascots/3d/${n.than}-${n.trangThai === 'VUA_VE' ? 'THUONG' : n.trangThai}.webp`
export const ngonNgu = (t: Dich) => ({en:t('Tiếng Anh','English'),ja:t('Tiếng Nhật','Japanese'),zh:t('Tiếng Trung','Chinese')})
export const kyNang = (t: Dich) => ({VOCAB:t('Từ vựng','Vocabulary'),LISTEN:t('Nghe','Listening'),SPEAK:t('Nói','Speaking'),READ:t('Đọc','Reading'),WRITE:t('Viết','Writing')})
export const loai = (t: Dich) => ({SCHOOL:t('Học ở trường','School'),LANGUAGE:t('Ngoại ngữ','Languages'),WORK:t('Công việc','Work'),HEALTH:t('Sức khoẻ','Health'),MONEY:t('Tiền bạc','Money'),CUSTOM:t('Khác','Other')})
