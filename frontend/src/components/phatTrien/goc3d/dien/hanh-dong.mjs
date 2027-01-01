// Tên hành động chung cho phim và trường. Ghép nét mặt khi chưa có clip riêng.
export const dongTac={
  Idle:['dung_tho','nghi'],Greeting:['vay_chao','vui'],Speaking:['dung_tho','cuoi'],
  Thinking:['suy_nghi','suy_nghi'],Explaining:['chi_tay','vui'],Watching:['dung_tho','tap_trung'],
  Curious:['liec_buom','to_mo'],Correct:['vui_mung','tu_hao'],Incorrect:['suy_nghi','boi_roi'],
  Surprised:['dung_tho','ngac_nhien'],Waiting:['chinh_quai_cap','nghi'],Celebrating:['vui_mung','cuoi_tit'],
  Sleepy:['ngap','ngap'],Walking:['di','vui'],Running:['chay','quyet_tam'],Helping:['chi_tay','thuong']
}
const macDinh={
  ChaoHoi:'Greeting',GioiThieu:'Speaking',ChoHocSinh:'Idle',QuanSat:'Watching',
  SuyNghi:'Thinking',HuongDan:'Helping',AnMung:'Celebrating',NhiemVuTiepTheo:'Correct'
}
export function taoDien(){
  let luc=0,ten,hanhDong
  return (t,trangThai,doi=macDinh[trangThai])=>{
    if(ten!==trangThai||doi!==hanhDong){luc=t;ten=trangThai;hanhDong=doi}
    const [clip,mat]=dongTac[hanhDong]
    return {clip,mat:'Mat_'+mat,giay:t-luc}
  }
}
