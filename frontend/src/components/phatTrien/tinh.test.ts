import test from 'node:test'
import assert from 'node:assert/strict'
import { anh, chang, conLai, dich, gop, loiNhan, lyDo, ngaySau, thangSau, trongKy } from './tinh'
import type { LyDo, SuKien, Viec } from './types'

test('Tính lại từ focusStartedAt sau tải lại, tab ngủ, lệch đồng hồ',()=>{
  const start='2027-01-01T08:00:00+07:00'
  const at=Date.parse('2027-01-01T01:00:00Z')
  assert.equal(conLai(start,at-1000),300)
  assert.equal(conLai(start,at+82000),218)
  assert.equal(conLai(start,at+299999),1)
  assert.equal(conLai(start,at+300000),0)
  assert.equal(conLai(start,at+86400000),0)
})
test('Gộp gợi ý từ việc cũ đúng một lần, giữ việc đã xong ở cuối',()=>{
  const ds=[{id:1,done:true},{id:2,done:false},{id:3,done:false}] as Viec[]
  const reason:LyDo={ma:'HAN_GAN',bien:{con:1}}
  const ids=(id:number)=>gop(ds,{viec:{id,done:false} as Viec,lyDo:reason}).map(v=>v.id)
  assert.deepEqual(ids(3),[3,2,1])
  assert.deepEqual(ids(7),[7,2,3,1])
  assert.deepEqual(gop([],null),[])
  assert.equal(ds[0].id,1)
})
test('Đủ mã lý do, lời nhắn và năm chặng tiếng Việt và tiếng Anh',()=>{
  const vi=dich(false), en=dich(true)
  for(const ma of ['QUA_HAN','HAN_HOM_NAY','HAN_GAN','DOI_NHIEU','UU_TIEN','MUC_TIEU','NHE_TRUOC','TIEP_TUC'] as const){
    const code={ma,bien:{con:1,phut:5}}
    assert.ok(lyDo(code,vi))
    assert.notEqual(lyDo(code,en),lyDo(code,vi))
  }
  assert.equal(lyDo({ma:'HAN_GAN',bien:{con:1}},en),'Due tomorrow.')
  for(const ma of ['CHAO_LAI','BAT_DAU','NGHI_NGOI'] as const)assert.notEqual(loiNhan(ma,en),loiNhan(ma,vi))
  for(const n of [1,2,3,4,5] as const)assert.notEqual(chang(n,en),chang(n,vi))
})
test('So sánh hai kỳ chỉ tính bốn loại sự kiện và đúng biên ngày',()=>{
  const ky={tu:'2026-12-03',den:'2027-01-01'}
  const task={ngay:ky.den,loai:'TASK',category:'WORK'} as SuKien
  assert.equal(trongKy(task,ky,'WORK'),true)
  assert.equal(trongKy(task,ky,'SCHOOL'),false)
  assert.equal(trongKy({...task,loai:'FOCUS'},ky,'DISCIPLINE'),false)
  assert.equal(trongKy({...task,loai:'MILESTONE'},ky,'DISCIPLINE'),false)
  assert.equal(trongKy({...task,ngay:ky.tu},ky,'DISCIPLINE'),true)
  assert.equal(trongKy({...task,ngay:ngaySau(ky.tu,-1)},ky,'DISCIPLINE'),false)
  assert.equal(thangSau('2027-01',-1),'2026-12')
  assert.equal(ngaySau('2028-02-28',1),'2028-02-29')
})
test('Dự phòng khi vừa về và khi tập trung',()=>{
  assert.equal(anh({than:'kodo',trangThai:'VUA_VE'}),'/mascots/3d/kodo-THUONG.webp')
  assert.equal(anh({than:'lysi',trangThai:'TAP_TRUNG'}),'/mascots/3d/lysi-TAP_TRUNG.webp')
})
