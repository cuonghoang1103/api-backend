import {xuong} from './khoi.mjs'

const kem=0xfff6db,vang=0xffbf4d,doCam=0xf96965,dam=0x35305c,ngoc=0x4fd8bc,tim=0x8560e8
export const viec={'sach':'Đọc sách',code:'Lập trình','tieng-anh':'Tiếng Anh',tien:'Tiền bạc','the-duc':'Thể dục'}

// Mặt sau z = 0. Hai tay đỡ hai bên, trang có chữ và màn hình quay về phía người đọc.
export function dungMon(cha,ma){
  const {hop,cau,que,day,vong,sao,gop}=xuong()
  switch(ma){
    case 'sach':
      for(const i of [-1,1]){
        hop(.237*i,0,.071,.477,.34,.103,kem)
        hop(.237*i,0,.139,.484,.37,.039,doCam)
        hop(.45*i,0,.163,.019,.36,.01,vang)
        for(let j=0;j<4;j++)hop(.241*i,.105-j*.059,.017,.311,.012,.01,dam)
      }
      hop(0,0,.114,.082,.377,.124,0xb23950)
      hop(-.096,-.169,.041,.046,.132,.014,vang)
      sao(.225,0,.168,.102,vang)
      break
    case 'code':
      hop(0,-.12,.126,.942,.043,.243,dam)
      hop(0,.068,.233,.94,.408,.055,tim)
      hop(0,.068,.201,.884,.356,.022,dam)
      for(let j=0;j<4;j++)hop(-.11,.165-j*.064,j%2?.184:.185,.45-j*.06,.022,.014,j%2?kem:ngoc)
      for(const i of [-1,1])for(const d of [-1,1])que([i*.114,.075,.27],[i*.061,.075+d*.05,.27],.013,kem)
      que([-.024,.004,.27],[.024,.146,.27],.013,ngoc)
      break
    case 'tien':
      cau(0,0,.16,.377,.214,.155,0xff8fa2)
      for(const i of [-1,1]){
        cau(.206*i,.165,.144,.069,.105,.058,doCam,-i*.49)
        cau(.182*i,-.159,.16,.063,.072,.063,doCam)
        cau(.152*i,.04,.307,.024,.028,.016,dam)
      }
      cau(0,-.039,.309,.109,.067,.028,doCam)
      for(const i of [-1,1])cau(i*.039,-.039,.337,.015,.02,.009,dam)
      hop(0,.21,.16,.183,.021,.056,dam)
      cau(0,.258,.16,.081,.081,.016,vang)
      break
    case 'the-duc':
      hop(0,-.124,.112,.858,.097,.218,kem)
      hop(-.187,.034,.115,.466,.264,.209,doCam,.056)
      cau(.156,-.007,.109,.268,.108,.105,doCam)
      hop(-.25,.166,.113,.281,.063,.214,dam)
      for(let i=0;i<3;i++)hop(.013+i*.067,.121-i*.029,.115,.038,.036,.213,kem)
      que([-.24,.05,.23],[-.158,-.022,.23],.022,vang)
      que([-.158,-.022,.23],[.084,.052,.23],.022,vang)
      break
    case 'tieng-anh':
      day([[-.34,-.019,.083],[-.239,.174,.083],[0,.239,.083],[.239,.174,.083],[.34,-.019,.083]],.045,dam)
      for(const i of [-1,1]){
        hop(.316*i,-.059,.106,.17,.248,.184,ngoc,.06)
        hop(.23*i,-.059,.107,.082,.246,.166,dam,.04)
        hop(.33*i,-.059,.206,.044,.135,.028,kem)
      }
      day([[.312,-.095,.211],[.22,-.159,.251],[.06,-.146,.253]],.015,dam)
      hop(.059,-.146,.256,.102,.049,.054,vang)
      break
    case 'thu':
      hop(0,0,.042,.79,.424,.08,kem,.033)
      for(const i of [-1,1])que([.358*i,.164,.09],[0,-.051,.09],.013,go)
      cau(0,-.036,.103,.082,.082,.016,doCam)
      sao(0,-.036,.124,.047,vang)
      break
    default:throw Error('Chưa có đạo cụ '+ma)
  }
  return gop(cha,ma)
}
const go=0xe39e6d

// Hai quai ngắn ở cạnh sau. Điểm đầu trên bề mặt găng, đầu kia nằm trên
// bìa, đế máy, vành tai nghe, tai heo, thân giày hoặc mép phong thư.
export const mocQuai={
  sach:[.451,0,.062,doCam],code:[.46,.027,.223,tim],
  'tieng-anh':[.38,-.044,.098,ngoc],tien:[.321,.06,.154,0xff8fa2],
  'the-duc':[.38,-.054,.112,doCam],thu:[.373,0,.042,vang]
}
