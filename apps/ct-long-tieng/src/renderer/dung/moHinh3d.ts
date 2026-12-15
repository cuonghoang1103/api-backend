/**
 * Lớp MÔ HÌNH 3D glTF (`.glb` một tệp, texture nhúng) — three.js `GLTFLoader`, vẽ ĐỒNG BỘ vào canvas 2D của lớp phủ.
 *
 * Dùng chung máy vẽ + cảnh của chữ / logo 3D (`layMay` ở `./baChieu`): cùng môi trường phản chiếu và ba nguồn sáng ⇒
 * mô hình đứng cạnh chữ 3D trông cùng một ánh sáng. Tư thế theo thời gian lấy từ `tuThe3d(baChieu, r)` (xoay / lắc /
 * bay vào…), hoạt hoạ glTF đặt theo GIÂY bằng `AnimationMixer.setTime(giayMoHinh(…))` — không đồng hồ thật ⇒ khung xem
 * và bản xuất khớp nhau.
 *
 * Mô hình được chuẩn về hộp đơn vị (cạnh dài nhất = 1, tâm ở gốc) lúc nạp; lúc vẽ nhân với cạnh ngắn của hộp lớp.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { LopAnh } from '../../shared/duAn';
import { tuThe3d } from '../../shared/baChieu';
import { chonClipMoHinh, giayMoHinh, TOI_DA_CLIP, type ClipMoHinh } from '../../shared/lopDong';
import { coVe, datMoiTruong, layMay } from './baChieu';

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

interface MoHinh {
  vat: THREE.Group;
  tron: THREE.AnimationMixer | null;
  /** Mọi clip của tệp (thứ tự trong tệp) + action tạo lười; `dangChay` = chỉ số clip đang gắn vào mixer. */
  clips: THREE.AnimationClip[];
  actions: Array<THREE.AnimationAction | null>;
  dangChay: number;
  ds: ClipMoHinh[];
}
const kho = new Map<string, MoHinh>();

/** Đọc `.glb` từ bộ nhớ (texture nhúng giải mã qua blob: của chính trang). Trả thông tin hoạt hoạ, null nếu hỏng. */
export interface ThongTinMoHinh { dai: number; coHoatHinh: boolean; dsClip: ClipMoHinh[] }

const thongTin = (x: MoHinh): ThongTinMoHinh => {
  const i = chonClipMoHinh(undefined, x.ds);
  return { dai: i >= 0 ? x.ds[i].dai : 0, coHoatHinh: i >= 0, dsClip: x.ds };
};

export async function napMoHinh(tep: string, buf: ArrayBuffer): Promise<ThongTinMoHinh | null> {
  const co = kho.get(tep);
  if (co) return thongTin(co);
  if (!layMay()) return null;
  const g = await new GLTFLoader().parseAsync(buf, '');
  const canh = g.scene;
  canh.updateMatrixWorld(true);
  const hop = new THREE.Box3().setFromObject(canh);
  if (hop.isEmpty()) return null;
  const co3 = hop.getSize(new THREE.Vector3());
  const tam = hop.getCenter(new THREE.Vector3());
  const k = 1 / Math.max(1e-6, co3.x, co3.y, co3.z);
  canh.scale.multiplyScalar(k);
  canh.position.sub(tam).multiplyScalar(k);
  // Lưới có xương vẽ theo xương, hộp bao tính sẵn có thể lệch khi hoạt hoạ ⇒ không cắt theo khung nhìn.
  canh.traverse((o) => { o.frustumCulled = false; });
  const vat = new THREE.Group();
  vat.add(canh);
  const clips = g.animations.slice(0, TOI_DA_CLIP);
  const ds = clips.map((a, i) => ({ ten: a.name || `Clip ${i + 1}`, dai: a.duration > 0 ? a.duration : 0 }));
  const x: MoHinh = { vat, tron: ds.some((c) => c.dai > 0) ? new THREE.AnimationMixer(canh) : null, clips, actions: clips.map(() => null), dangChay: -1, ds };
  kho.set(tep, x);
  return thongTin(x);
}

/**
 * Gắn clip `i` vào mixer (chỉ MỘT clip chạy): dừng clip cũ ⇒ three.js trả các xương clip cũ đụng về tư thế gốc,
 * nên đổi clip không để lại tư thế lai. Hai lớp cùng tệp khác clip vẫn đúng vì mỗi lần vẽ gắn lại clip của lớp đó.
 */
function ganClip(x: MoHinh, i: number): THREE.AnimationAction | null {
  if (!x.tron || i < 0 || i >= x.clips.length) return null;
  if (x.dangChay !== i) {
    const cu = x.dangChay >= 0 ? x.actions[x.dangChay] : null;
    cu?.stop();
    let a = x.actions[i];
    if (!a) { a = x.tron.clipAction(x.clips[i]); a.setLoop(THREE.LoopRepeat, Infinity); x.actions[i] = a; }
    a.play();
    x.dangChay = i;
  }
  return x.actions[i];
}

/** Vẽ mô hình quanh gốc (0, 0), hộp lớp w×h, ở giây r của lớp. Trả false nếu chưa nạp / WebGL hỏng. */
export function veMoHinh(c: Ctx, l: LopAnh, w: number, h: number, r: number): boolean {
  const x = kho.get(l.tep);
  const m = layMay();
  const bc = l.baChieu;
  if (!x || !m || !bc || !l.moHinh) return false;
  const tt = tuThe3d(bc, r);
  if (tt.doMo <= 0.001) return true;
  // Clip theo lớp (tên / chỉ số; trống = clip đầu có độ dài) — độ dài lấy từ TỆP, không tin trường dai đã ghi.
  const ci = chonClipMoHinh(l.moHinh.clip, x.ds);
  const dong = ci >= 0 && x.ds[ci].dai > 0 ? ganClip(x, ci) : null;
  if (!dong && x.dangChay >= 0) { x.actions[x.dangChay]?.stop(); x.dangChay = -1; }
  if (x.tron && dong) {
    // Đặt tư thế theo giây (tất định): bật lại action rồi setTime — không cộng dồn delta như khi phát thật.
    dong.enabled = true;
    dong.paused = false;
    x.tron.setTime(giayMoHinh({ ...l.moHinh, dai: x.ds[ci].dai }, r));
  }
  const canh = Math.min(w, h);
  // Vùng vẽ rộng hơn hộp: mô hình xoay quét một khối cầu đường kính √3 × cạnh, đầu gần máy quay to ra.
  const RW = Math.max(w, canh * 2.1);
  const RH = Math.max(h, canh * 2.1);
  const { pw, ph } = coVe(c, RW, RH);
  const D = 2.6 * canh * 1.2;
  if (m.cv.width !== pw || m.cv.height !== ph) m.r.setSize(pw, ph, false);
  m.mq.fov = (2 * Math.atan(RH / 2 / D) * 180) / Math.PI;
  m.mq.aspect = RW / RH;
  m.mq.near = D / 40;
  m.mq.far = D * 12;
  m.mq.position.set(0, 0, D);
  m.mq.updateProjectionMatrix();
  // 0,8: khối đang xoay (đường chéo lớn hơn cạnh) vẫn nằm gần trọn trong ô của lớp.
  x.vat.scale.setScalar(canh * 0.8);
  x.vat.rotation.set((tt.rx * Math.PI) / 180, (tt.ry * Math.PI) / 180, 0);
  x.vat.position.set(0, -tt.dy * h, -tt.xa * canh);
  datMoiTruong(bc); // HDRI của lớp (nếu có) — cùng hàm với chữ 3D ⇒ xem trước = bản xuất
  m.canh.add(x.vat);
  m.r.render(m.canh, m.mq);
  m.canh.remove(x.vat);
  c.save();
  c.globalAlpha *= tt.doMo;
  c.drawImage(m.cv, 0, 0, pw, ph, -RW / 2, -RH / 2, RW, RH);
  c.restore();
  return true;
}
