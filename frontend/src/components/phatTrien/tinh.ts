import type { HomNay, LyDo, Viec, NhanVat, SoSanh, SuKien } from './types'

export type Dich = (vi: string, en: string) => string
export const dich = (en: boolean): Dich => (v, e) => en ? e : v

export function conLai(start: string, now: number) {
  const seconds = Math.ceil((Date.parse(start) + 300000 - now) / 1000)
  return Number.isFinite(seconds) ? Math.min(300, Math.max(0, seconds)) : 0
}

export function gop(ds: Viec[], tiep: HomNay['viecTiep']) {
  const map = new Map(ds.map(v => [v.id, v]))
  // Việc được gợi ý có thể đến từ việc cũ. Số trên vòng luôn lấy từ vong.
  if (tiep && !map.has(tiep.viec.id)) map.set(tiep.viec.id, tiep.viec)
  return [...map.values()].sort((a,b) => Number(a.done)-Number(b.done)
    || Number(b.id === tiep?.viec.id)-Number(a.id === tiep?.viec.id))
}

export function lyDo({ma, bien}: LyDo, t: Dich) {
  return ({
    QUA_HAN: t('Đã qua hạn. Mình bắt đầu từ một bước nhỏ nhé.', 'Past due. Let’s start with one small step.'),
    HAN_HOM_NAY: t('Hôm nay là hạn cuối.', 'Due today.'),
    HAN_GAN: Number(bien.con) === 1 ? t('Mai là hạn cuối.', 'Due tomorrow.') : t(`Còn ${bien.con} ngày nữa đến hạn.`, `Due in ${bien.con} days.`),
    DOI_NHIEU: t('Mình thử chia nhỏ việc này nhé.', 'Let’s break this into smaller steps.'),
    UU_TIEN: t('Mình đã đánh dấu ưu tiên việc này.', 'You marked this as a priority.'),
    MUC_TIEU: t('Thêm một bước tới mục tiêu của mình.', 'One step closer to your goal.'),
    NHE_TRUOC: t(`Việc nhẹ trước, chỉ ${bien.phut} phút.`, `An easy start, just ${bien.phut} min.`),
    TIEP_TUC: t('Cứ làm một chút rồi mình tính tiếp.', 'Start small and see how it goes.'),
  })[ma]
}
export function loiNhan(ma: HomNay['loiNhan']['ma'], t: Dich) {
  return ({
    CHAO_LAI: t('Mừng mình trở lại!', 'Welcome back!'),
    BAT_DAU: t('Mình thử 5 phút nhé!', 'Let’s try five minutes!'),
    NGHI_NGOI: t('Mình nghỉ một chút nhé!', 'Time for a little break!'),
  })[ma]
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
