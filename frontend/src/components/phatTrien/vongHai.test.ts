import test from 'node:test'
import assert from 'node:assert/strict'
import { dich, hienNgay, hienThang, loiNhan } from './tinh'
import { boNgon } from '../cuongmini/loiNhan/trangCam'

test('Ngày lịch và giờ viết thư qua nửa đêm',()=>{
  const vi=dich(false),en=dich(true)
  assert.equal(hienNgay(null,vi),'')
  assert.equal(hienNgay('2027-02-10',vi),'10/02')
  assert.equal(hienNgay('2027-02-10',vi,true),'10/02/2027')
  assert.equal(hienNgay('2027-02-10',en),'Feb 10')
  assert.equal(hienNgay('2027-02-10T18:00:00Z',vi,true,'Asia/Ho_Chi_Minh'),'11/02/2027')
  assert.equal(hienThang('2027-01',vi),'Tháng 1/2027')
  assert.equal(hienThang('2027-01',en),'January 2027')
})
test('Lời tự nhủ ổn định theo ngày và đổi theo số việc, giữ nguyên tên việc',()=>{
  for(const t of [dich(false),dich(true)]){
    for(const ma of ['CHAO_LAI','BAT_DAU','NGHI_NGOI','TAP_TRUNG','XONG','LEN_MUC'] as const){
      const say=(n:number,d='2027-01-01')=>loiNhan(ma,t,d,n,'Làm 10% $&')
      const ds=Array.from({length:5},(_,i)=>say(i))
      assert.equal(new Set(ds).size,5)
      assert.equal(ds[0],say(0))
      assert.notEqual(ds[0],say(0,'2027-01-02'))
      for(const text of ds){
        assert.match(text,/mình|\bI\b/i)
        assert.doesNotMatch(text,/bạn|\byour?\b/i)
        if(ma==='XONG'||ma==='LEN_MUC')assert.ok(text.includes('Làm 10% $&'))
      }
    }
  }
})
test('Đường Dashboard của web sau khi bỏ tiền tố',()=>{
  assert.equal(boNgon('/vi/dashboard'),'/dashboard')
  assert.equal(boNgon('/dashboard'),'/dashboard')
  assert.notEqual(boNgon('/vi/dashboard/lich'),'/dashboard')
})
