import test from 'node:test'
import assert from 'node:assert/strict'
import { hoatDongLuc } from './sinhHoat'
import type { MucLich,Viec } from './types'
const ngay='2027-01-04',p={timezone:'Asia/Ho_Chi_Minh'}
const muc=(tieuDe:string,batDau:string,ketThuc:string,loai:MucLich['loai']='VIEC')=>({tieuDe,ngay,batDau,ketThuc,loai,trangThai:'CHUA'} as MucLich)
const lich=[muc('Học tiếng Nhật','08:00','09:00'),muc('FER202','12:50','15:10','LOP'),muc('Code','13:00','14:00'),muc('English','19:30','20:30')]
test('Bảy giờ mẫu, lớp ưu tiên khi chồng giờ, đúng biên tan lớp',()=>{
 for(const [gio,ma] of [['08:30','TIENG_NHAT'],['12:20','SOAN_CAP'],['13:30','DI_HOC'],['15:10','NGHI'],['15:15','NGHI'],['20:00','TIENG_ANH'],['23:20','CHUAN_BI_NGU'],['01:00','NGU']])
   assert.equal(hoatDongLuc({ngay,gio},lich,p).ma,ma)
 assert.equal(hoatDongLuc({ngay,gio:'13:30'},lich,p).denLuc,'15:10')
})
test('Tập trung trước lớp, học trước ngủ',()=>{
 const tap={focusStartedAt:ngay+'T06:29Z',title:'Code'} as Viec
 assert.equal(hoatDongLuc({ngay,gio:'13:30'},lich,{...p,tap}).ma,'GO_CODE')
 assert.equal(hoatDongLuc({ngay,gio:'23:50'},[muc('kana','23:40','00:15')],p).ma,'TIENG_NHAT')
})
test('Ngày trống, qua đêm và đổi múi giờ',()=>{
 const d=new Date(ngay+'T17:00Z')
 assert.deepEqual(hoatDongLuc(d,[],p),{ma:'NGU',tuLuc:'23:30',denLuc:'06:30'})
 assert.equal(hoatDongLuc(d,[],{timezone:'UTC'}).ma,'CHOI')
 assert.equal(hoatDongLuc({ngay,gio:'06:30'},[],p).ma,'CHOI')
 assert.equal(hoatDongLuc({ngay,gio:'07:00'},[],{...p,remindFrom:'08:00',remindTo:'22:00'}).ma,'NGU')
})

test('Giờ kết thúc không trôi theo từng phút và rút ngắn khi có lớp',()=>{
 for(const gio of ['09:01','09:02'])assert.deepEqual(hoatDongLuc({ngay,gio},lich,p),{ma:'CHOI',tuLuc:'09:00',denLuc:'11:30'})
 const ds=[...lich,muc('Học','12:30','13:00')]
 assert.equal(hoatDongLuc({ngay,gio:'12:31'},ds,p).denLuc,'12:50')
 const tap={focusStartedAt:ngay+'T06:29Z',title:'Code'} as Viec
 assert.equal(hoatDongLuc({ngay,gio:'13:30'},lich,{...p,tap}).denLuc,'13:34')
})

test('Khối học vắt qua nửa đêm nếu lịch còn trả buổi hôm trước',()=>{
 const ds=[muc('kana','23:45','00:30')]
 assert.equal(hoatDongLuc({ngay:'2027-01-05',gio:'00:10'},ds,p).ma,'TIENG_NHAT')
 assert.equal(hoatDongLuc({ngay:'2027-01-05',gio:'00:30'},ds,p).ma,'NGU')
})

test('Ra cửa, trở về và chỉ ngồi khi đã dừng bước',async()=>{
  const {hanhTrinh}=await import('./goc3d/goc-cua-minh/sinh-hoat.mjs')
  const di=hanhTrinh()
  assert.equal(di('SOAN_CAP',0,false).toi,1)
  assert.equal(di('DI_HOC',1,false).vang,false)
  let buoc=0
  for(let i=1;i<=150;i++){
    const o=di('DI_HOC',1+i/30,false)
    if(o.di!==null){
      assert.ok(o.di>buoc)
      assert.equal(o.toi,0)
      assert.equal(o.vang,false)
      buoc=o.di
    }
  }
  assert.ok(buoc>0)
  assert.equal(di('DI_HOC',7,false).vang,true)
  assert.equal(di('NGHI',8,false).vang,false)
  di('NGHI',14,false)
  di('TIENG_ANH',15,false)
  assert.equal(di('TIENG_ANH',16,false).toi,0)
  assert.equal(di('TIENG_ANH',19,false).toi,1)
  assert.equal(di('DI_HOC',20,true).vang,true)
  assert.equal(di('NGU',21,true).toi,1)
})
