import test from 'node:test'
import assert from 'node:assert/strict'
import {banNhap,chonOn,giuNhap,moiViet} from './hocDuoc'
import type {HieuBai,Viec} from './types'

test('Ôn mục máy chủ chọn kể cả lượt hỏi lại và qua năm',()=>{
  const bai={ngay:'2026-12-31',hocDuoc:'Mảng'} as HieuBai
  for(const n of [1,2,3,7,21])assert.equal(chonOn(bai,'2027-01-'+String(n).padStart(2,'0'))?.cach,n)
  assert.equal(chonOn(null,'2027-01-01'),null)
  assert.equal(chonOn(bai,bai.ngay),null)
  assert.equal(chonOn({...bai,hocDuoc:null},'2027-01-01'),null)
})
test('Giữ cả hai ô khi đóng nhầm, không ghi đè bản mới trên máy chủ',()=>{
  const v={hocDuoc:null,conMo:'x'},chu={hocDuoc:'<b>あ</b>\nhi',conMo:''}
  const nhap=giuNhap(v,chu)
  assert.deepEqual(banNhap(v,nhap),chu)
  assert.equal(banNhap({...v,hocDuoc:'mới'},nhap).hocDuoc,'mới')
  assert.equal(giuNhap(v,banNhap(v,null)),null)
  assert.equal(banNhap(v,'{').conMo,'x')
})
test('Chỉ mở tấm sau việc học đủ 10 phút',()=>{
  const v={category:'SCHOOL',estimateMinutes:10} as Viec
  assert.ok(moiViet(v))
  assert.ok(!moiViet({...v,estimateMinutes:9}))
  assert.ok(!moiViet({...v,category:'WORK'}))
  assert.ok(!moiViet({...v,hocDuoc:'đã viết'}))
})
