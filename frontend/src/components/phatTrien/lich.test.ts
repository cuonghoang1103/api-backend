import test from 'node:test'
import assert from 'node:assert/strict'
import { dich, ngaySau } from './tinh'
import { demNguoc, duocNhac, gioHoSo, sapToi } from './gioLich'
import { thuHai, tuanNhinLai, xepCot } from './tinhTuan'
import type { MucLich } from './types'

const ngay='2027-01-01'
const muc=(batDau:string|null,ketThuc:string|null):MucLich=>({
  khoa:ngay+batDau,id:1,loai:'LOP',tieuDe:'SWP391',ngay,batDau,ketThuc,
  trangThai:'CHUA',phong:'DE-421',mau:null,href:null,chongGio:false,phu:null,
})
const vi=dich(false),en=dich(true)
test('Nhóm chồng giờ dùng số cột lớn nhất, tái sử dụng cột ngay phút kết thúc',()=>{
  const ds=[muc('09:40','10:30'),muc('08:00','09:00'),muc('08:15','09:40'),
    muc('08:45','09:15'),muc('09:00','09:30'),muc('10:30','11:30'),muc(null,null)]
  assert.deepEqual(xepCot(ds).map(x=>[x.cot,x.tong]),[[0,3],[1,3],[2,3],[0,3],[0,1],[0,1]])
  assert.equal(ds[0].batDau,'09:40')
})
test('Xung đột nối tiếp và hai việc ngắn có vùng bấm riêng',()=>{
  const ds=[muc('07:00','08:00'),muc('07:30','09:00'),muc('08:00','10:00')]
  assert.deepEqual(xepCot(ds).map(x=>x.cot),[0,1,0])
  const ngan=[muc('12:50','13:00'),muc('13:00','13:05')]
  assert.deepEqual(xepCot(ngan).map(x=>x.tong),[1,1])
  assert.deepEqual(xepCot(ngan,40).map(x=>x.tong),[2,2])
})
test('Đếm ngược theo giờ hồ sơ, đúng phút bắt đầu và kết thúc',()=>{
  const lop=muc('12:50','14:00')
  const now=gioHoSo('Asia/Ho_Chi_Minh',new Date('2027-01-01T03:40:56Z'))
  assert.deepEqual(now,{ngay,gio:'10:40'})
  assert.equal(demNguoc(lop,now,vi).chu,'Còn 2 giờ 10 phút')
  assert.equal(demNguoc(lop,now,en).chu,'In 2 hr 10 min')
  assert.equal(demNguoc(lop,{ngay,gio:'11:50'},vi).truoc,'1 giờ nữa')
  assert.equal(demNguoc(lop,{ngay,gio:'12:49'},vi).chu,'Còn 1 phút')
  assert.equal(demNguoc(lop,{ngay,gio:'12:50'},vi).dang,true)
  assert.equal(demNguoc(lop,{ngay,gio:'13:59'},vi).dang,true)
  assert.equal(demNguoc(lop,{ngay,gio:'14:00'},vi).dang,false)
  assert.equal(demNguoc(muc(null,null),now,vi).chu,'')
})
test('Qua năm mới và thứ Hai vẫn nhìn lại tuần trước',()=>{
  assert.equal(thuHai(ngay),'2026-12-28')
  assert.equal(ngaySau(thuHai(ngay),7),'2027-01-04')
  assert.equal(tuanNhinLai('2027-01-03'),'2026-12-28')
  assert.equal(tuanNhinLai('2027-01-04'),'2026-12-28')
  assert.equal(tuanNhinLai('2027-01-05'),'2027-01-04')
  const now=gioHoSo('America/New_York',new Date('2027-01-01T04:55:00Z'))
  assert.equal(demNguoc(muc('00:10','01:00'),now,vi).chu,'Còn 15 phút')
})
test('Khung nhắc qua đêm và giờ hoãn',()=>{
  const p={remindFrom:'21:00',remindTo:'07:00',snoozedUntil:null}
  assert.equal(duocNhac(p,'21:00',0),true)
  assert.equal(duocNhac(p,'06:59',0),true)
  assert.equal(duocNhac(p,'07:00',0),false)
  assert.equal(duocNhac({...p,snoozedUntil:'2027-01-01T00:01Z'},'22:00',Date.parse(ngay)),false)
})

test('Sắp tới giữ đúng hai mốc và dành chỗ cho việc cũ, khoản đến hạn và thư',()=>{
  const ds=[-90,-4,-3,-1,0,1,2,7,8].map((con,id)=>({
    id,con,ngay:ngaySau(ngay,con),loai:'VIEC' as const,title:String(id),href:null,
  }))
  assert.deepEqual(sapToi(ds,0,false,0).map(m=>m.con),[-3,-1,0,1,2,7])
  assert.equal(sapToi(ds,32,true,2).length,3)
})
