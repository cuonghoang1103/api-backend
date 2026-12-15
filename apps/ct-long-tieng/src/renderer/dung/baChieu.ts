/**
 * Chữ / logo 3D THẬT và parallax 2.5D bằng three.js — vẽ ĐỒNG BỘ vào canvas 2D của lớp phủ ở giây r.
 *
 * Một `WebGLRenderer` dùng chung (canvas rời): mỗi lần `veMotLop` gặp lớp có `baChieu` / `thiSai` thì dựng cảnh ở
 * đúng tư thế của giây đó, render, rồi `drawImage` vào canvas 2D. Khung xem và bản xuất gọi cùng hàm ⇒ khớp nhau.
 *
 *  - Chữ: đường viền chữ lấy từ tệp TTF (opentype.js đóng gói cục bộ — xem `fontTtf.ts`) ⇒ ExtrudeGeometry có vát cạnh. Font kho CT
 *    Studio (đủ dấu tiếng Việt) theo họ font của lớp; font máy (Arial, Georgia…) không đọc được tệp ⇒ dùng Be Vietnam
 *    Pro Bold đóng kèm app. Chuỗi được chuẩn NFC để mỗi chữ có dấu là MỘT glyph dựng sẵn.
 *  - Logo SVG: SVGLoader ⇒ đùn từng hình theo màu của nó. Logo PNG/WebP: dò đường viền vùng không trong suốt ⇒ đùn
 *    khối, mặt trước dán chính ảnh đó. Ảnh đặc (JPG) ⇒ tấm chữ nhật dày.
 *  - Parallax: mặt phẳng + shader dời điểm ảnh theo bản đồ chiều sâu (trắng = gần).
 *
 * Tài nguyên cần nạp trước (font) đi qua `chuanBi3d` (async) — chưa xong thì `ve3d` trả false, lớp vẽ 2D như thường.
 */
import * as THREE from 'three';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import type { DuAn, LopAnh, LopChu } from '../../shared/duAn';
import { mayQuayThiSai, tuThe3d, type BaChieu, type ChatLieu3d } from '../../shared/baChieu';
import type { MucKho } from '../../shared/kho';
import fontMacDinh from '../fonts/BeVietnamPro-Bold.ttf?url';
import { doVien, gonVong } from './doVien';
import { ttfSangTypeface } from './fontTtf';
import { urlKho } from '../cauNoi';

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Anh = CanvasImageSource & { width: number; height: number };

// ── Máy vẽ dùng chung ───────────────────────────────────────────────────────

interface May { r: THREE.WebGLRenderer; cv: HTMLCanvasElement; canh: THREE.Scene; mq: THREE.PerspectiveCamera; canhPhang: THREE.Scene; mqPhang: THREE.OrthographicCamera; tam: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; phong: THREE.Texture; den: Array<[THREE.Light, number]> }
let may: May | null | undefined;

export function layMay(): May | null {
  if (may !== undefined) return may;
  try {
    const cv = document.createElement('canvas');
    const r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NoToneMapping;
    const canh = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    const phong = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    canh.environment = phong;
    pm.dispose();
    const troi = new THREE.HemisphereLight(0xffffff, 0x3a4658, 0.7);
    canh.add(troi);
    const chinh = new THREE.DirectionalLight(0xffffff, 2.4);
    chinh.position.set(-0.55, 0.8, 1);
    const phu = new THREE.DirectionalLight(0xffffff, 0.7);
    phu.position.set(0.9, -0.3, 0.6);
    canh.add(chinh, phu);
    const tam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: { anh: { value: null }, sau: { value: null }, doi: { value: new THREE.Vector2() }, phong: { value: 1 }, tien: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        uniform sampler2D anh; uniform sampler2D sau; uniform vec2 doi; uniform float phong; uniform float tien; varying vec2 vUv;
        void main() {
          vec2 uv = (vUv - 0.5) / phong + 0.5;
          vec2 p = uv;
          // Lặp vài bước: điểm đang nhìn thấy là điểm mà SAU KHI dời theo độ sâu của chính nó thì rơi vào đây.
          for (int i = 0; i < 4; i++) { float d = texture2D(sau, p).r - 0.5; p = uv - doi * d - (uv - 0.5) * tien * d; }
          vec4 m = texture2D(anh, clamp(p, 0.0, 1.0));
          gl_FragColor = vec4(m.rgb * m.a, m.a);
        }`,
      depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    }));
    const canhPhang = new THREE.Scene();
    canhPhang.add(tam);
    may = { r, cv, canh, mq: new THREE.PerspectiveCamera(30, 1, 1, 100), canhPhang, mqPhang: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tam, phong, den: [[troi, 0.7], [chinh, 2.4], [phu, 0.7]] };
  } catch { may = null; }
  return may;
}

/** Cỡ điểm ảnh vẽ: theo độ phóng của canvas đích, trần 4096 mỗi chiều. */
export function coVe(c: Ctx, rw: number, rh: number): { pw: number; ph: number; k: number } {
  const m = c.getTransform();
  const k = Math.max(0.05, Math.hypot(m.a, m.b));
  const giam = Math.min(1, 4096 / (rw * k), 4096 / (rh * k));
  return { pw: Math.max(2, Math.ceil(rw * k * giam)), ph: Math.max(2, Math.ceil(rh * k * giam)), k };
}

// ── Môi trường HDRI ─────────────────────────────────────────────────────────

/** Môi trường đã lọc PMREM theo đường dẫn kho (null = tệp hỏng / không có ⇒ dùng phòng dựng sẵn). Giữ tối đa 6. */
const hdri = new Map<string, THREE.Texture | null>();
const dangNapHdri = new Map<string, Promise<void>>();

async function docHdri(rel: string): Promise<THREE.Texture | null> {
  const m = layMay();
  if (!m) return null;
  // Tệp qua giao thức nội bộ ctlt-media://kho/ (CSP chặn mọi nguồn ngoài) — main tra kho ngoài → bản tải về → kho lõi.
  const nguon = await new HDRLoader().setDataType(THREE.HalfFloatType).loadAsync(urlKho(rel));
  nguon.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(m.r);
  const t = pm.fromEquirectangular(nguon).texture;
  pm.dispose();
  nguon.dispose();
  return t;
}

/**
 * Nạp HDRI (tệp `.hdr` của kho) thành môi trường PMREM. Máy chưa có tệp mà kho có đường tải miễn phí ⇒ tải về rồi
 * thử lại một lần (dự án mở ở máy khác vẫn sáng đúng). Hỏng ⇒ ghi null, lớp dùng môi trường mặc định.
 */
export function napHdri(rel: string): Promise<void> {
  if (hdri.has(rel)) return Promise.resolve();
  let p = dangNapHdri.get(rel);
  if (!p) {
    p = (async () => {
      let t = await docHdri(rel).catch(() => null);
      if (!t) {
        const muc = await (dsKho ??= window.ctlt.kho().then((k) => k.muc).catch(() => [] as MucKho[]));
        const m = muc.find((x) => x.loai === 'hdri' && x.duongDan === rel);
        if (m && m.coTep === false && m.taiVe && (await window.ctlt.khoTai(m.id).catch(() => ({ ok: false }))).ok) t = await docHdri(rel).catch(() => null);
      }
      if (hdri.size >= 6) {
        const [cu, v] = hdri.entries().next().value as [string, THREE.Texture | null];
        hdri.delete(cu);
        v?.dispose();
      }
      hdri.set(rel, t);
    })().finally(() => dangNapHdri.delete(rel));
    dangNapHdri.set(rel, p);
  }
  return p;
}

/** HDRI của lớp đã nạp xong chưa (true cả khi lớp không dùng HDRI). */
export const hdriSan = (bc: BaChieu | undefined): boolean => !bc?.hdri || hdri.has(bc.hdri);

/**
 * Đặt môi trường + đèn của cảnh dùng chung cho MỘT lớp trước khi render: HDRI của lớp (độ sáng, góc xoay) hoặc phòng
 * dựng sẵn. Dưới HDRI, ảnh 360° là nguồn sáng chính ⇒ ba đèn dựng sẵn giảm còn 30 % (giữ chút viền sáng cho chữ).
 */
export function datMoiTruong(bc: BaChieu | undefined): void {
  const m = layMay();
  if (!m) return;
  const t = bc?.hdri ? hdri.get(bc.hdri) ?? null : null;
  m.canh.environment = t ?? m.phong;
  m.canh.environmentIntensity = t ? bc?.hdriSang ?? 1 : 1;
  m.canh.environmentRotation.set(0, t ? ((bc?.hdriXoay ?? 0) * Math.PI) / 180 : 0, 0);
  const k = t ? 0.3 : 1;
  for (const [d, goc] of m.den) d.intensity = goc * k;
}

// ── Font ────────────────────────────────────────────────────────────────────

const font = new Map<string, Font>();
const dangNap = new Map<string, Promise<void>>();
let dsKho: Promise<MucKho[]> | null = null;
const khoaFont = (l: Pick<LopChu, 'font' | 'dam'>) => `${l.font}|${l.dam ? 'b' : 'r'}`;

/** Tệp TTF trong kho hợp nhất với họ font + độ đậm của lớp (null ⇒ font đóng kèm). */
export function chonTepFont(muc: MucKho[], ho: string, dam: boolean): string | null {
  const ds = muc.filter((m) => m.loai === 'font' && m.hoFont === ho && m.duongDan && /\.(ttf|otf)$/i.test(m.duongDan) && !/italic/i.test(m.duongDan));
  if (!ds.length) return null;
  const diem = (p: string) => {
    const ten = p.split('/').pop()!;
    if (dam) return /(^|-)Bold\./.test(ten) ? 0 : /ExtraBold|Black/.test(ten) ? 1 : /SemiBold/.test(ten) ? 2 : /\[.*wght/.test(ten) ? 3 : /Regular/.test(ten) ? 4 : 5;
    return /Regular\./.test(ten) ? 0 : /\[.*wght/.test(ten) ? 1 : /Medium/.test(ten) ? 2 : 3;
  };
  return ds.map((m) => m.duongDan!).sort((a, b) => diem(a) - diem(b))[0];
}

async function docFont(url: string): Promise<Font> {
  const buf = await (await fetch(url)).arrayBuffer();
  return new Font(ttfSangTypeface(buf) as unknown as ConstructorParameters<typeof Font>[0]);
}

function napFont(khoa: string, tep: string | null): Promise<void> {
  if (font.has(khoa)) return Promise.resolve();
  let p = dangNap.get(khoa);
  if (!p) {
    p = (async () => {
      let f: Font | null = null;
      if (tep) f = await docFont(urlKho(tep)).catch(() => null);
      f ??= await docFont(fontMacDinh).catch(() => null);
      if (f) font.set(khoa, f);
    })().finally(() => dangNap.delete(khoa));
    dangNap.set(khoa, p);
  }
  return p;
}

/** Nạp mọi thứ lớp 3D của dự án cần (font, HDRI) — gọi trước khi vẽ / xuất; xong thì `ve3d` vẽ được ngay. */
export async function chuanBi3d(d: Pick<DuAn, 'lop'>): Promise<void> {
  const hd = [...new Set(d.lop.flatMap((l) => (l.loai === 'chu' || l.loai === 'anh') && l.baChieu?.hdri && !hdri.has(l.baChieu.hdri) ? [l.baChieu.hdri] : []))];
  const can = d.lop.filter((l): l is LopChu => l.loai === 'chu' && !!l.baChieu && !font.has(khoaFont(l)));
  if (!can.length && !hd.length) return;
  const muc = can.length ? await (dsKho ??= window.ctlt.kho().then((k) => k.muc).catch(() => [] as MucKho[])) : [];
  await Promise.all([...can.map((l) => napFont(khoaFont(l), chonTepFont(muc, l.font, l.dam))), ...hd.map(napHdri)]);
}

// ── Chất liệu ───────────────────────────────────────────────────────────────

const chatLieu = new Map<string, THREE.Material>();

function taoChatLieu(kieu: ChatLieu3d, mau: string, vai: 'mat' | 'canh', map?: THREE.Texture): THREE.Material {
  const khoa = `${kieu}|${mau}|${vai}|${map?.uuid ?? ''}`;
  let m = chatLieu.get(khoa);
  if (m) return m;
  const co = { color: new THREE.Color(map ? '#ffffff' : mau), ...(map ? { map, alphaTest: 0.5 } : {}) };
  if (kieu === 'kim-loai') m = new THREE.MeshStandardMaterial({ ...co, metalness: map ? 0.55 : 1, roughness: map ? 0.35 : 0.26, envMapIntensity: 1.35 });
  else if (kieu === 'bong') m = new THREE.MeshPhysicalMaterial({ ...co, metalness: 0, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1 });
  else if (kieu === 'neon') {
    const sang = new THREE.Color(mau).multiplyScalar(vai === 'canh' ? 0.38 : 1);
    m = map ? new THREE.MeshBasicMaterial({ map, alphaTest: 0.5 }) : new THREE.MeshStandardMaterial({ color: 0x050505, emissive: sang, emissiveIntensity: 1, roughness: 0.6, metalness: 0, envMapIntensity: 0.15 });
  } else if (kieu === 'dat-set') {
    // Đất sét (K4): rất nhám, không kim loại, lớp "sheen" mịn như bề mặt nặn tay; mặt bên tối hơn để khối rõ.
    const mauDs = new THREE.Color(map ? '#ffffff' : mau).multiplyScalar(vai === 'canh' ? 0.72 : 1);
    m = new THREE.MeshPhysicalMaterial({ ...co, color: mauDs, metalness: 0, roughness: 0.92, sheen: 0.6, sheenRoughness: 0.8, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: 0.9 });
  } else m = new THREE.MeshStandardMaterial({ ...co, metalness: 0, roughness: 0.82, envMapIntensity: 0.35 });
  if (chatLieu.size > 200) { for (const x of chatLieu.values()) x.dispose(); chatLieu.clear(); }
  chatLieu.set(khoa, m);
  return m;
}

// ── Khối (bộ đệm theo nội dung) ─────────────────────────────────────────────

/** Khối đã chuẩn: chữ = đơn vị "em/100" (nhân px/100), logo = bề rộng 1 (nhân bề rộng px). */
interface Khoi { vat: THREE.Object3D; day: number }
const khoi = new Map<string, Khoi | null>();

function giuKhoi(khoa: string, tao: () => Khoi | null): Khoi | null {
  if (khoi.has(khoa)) { const k = khoi.get(khoa)!; khoi.delete(khoa); khoi.set(khoa, k); return k; }
  let k: Khoi | null = null;
  try { k = tao(); } catch { k = null; }
  khoi.set(khoa, k);
  if (khoi.size > 40) {
    const [cu, v] = khoi.entries().next().value as [string, Khoi | null];
    khoi.delete(cu);
    v?.vat.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose(); });
  }
  return k;
}

function khoiChu(l: LopChu, f: Font, bc: BaChieu): Khoi | null {
  const EM = 100;
  const sau = Math.max(2, bc.day * EM * 0.6);
  const vat = Math.min(3, sau * 0.3);
  const nhom = new THREE.Group();
  const vl = [taoChatLieu(bc.chatLieu, l.mau, 'mat'), taoChatLieu(bc.chatLieu, bc.mauCanh ?? l.mau, 'canh')];
  const hop = new THREE.Box3();
  l.noiDung.normalize('NFC').split('\n').forEach((dong, i) => {
    if (!dong.trim()) return;
    // generateShapes(size): em = size × 1000/720 ⇒ size 72 cho em = 100.
    const g = new THREE.ExtrudeGeometry(f.generateShapes(dong, EM * 0.72), { depth: sau, curveSegments: 6, bevelEnabled: true, bevelThickness: vat, bevelSize: vat * 0.6, bevelOffset: -vat * 0.6, bevelSegments: 3 });
    if (l.nghieng) g.applyMatrix4(new THREE.Matrix4().set(1, 0.2, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
    g.computeBoundingBox();
    const b = g.boundingBox!;
    const dx = l.canh === 'trai' ? -b.min.x : l.canh === 'phai' ? -b.max.x : -(b.min.x + b.max.x) / 2;
    g.translate(dx, -i * EM * 1.22, -sau / 2);
    g.computeBoundingBox();
    hop.union(g.boundingBox!);
    nhom.add(new THREE.Mesh(g, vl));
  });
  if (!nhom.children.length) return null;
  const tam = hop.getCenter(new THREE.Vector3());
  nhom.position.set(-tam.x, -tam.y, 0);
  const ngoai = new THREE.Group();
  ngoai.add(nhom);
  return { vat: ngoai, day: sau };
}

// Kết cấu của ảnh (theo chính đối tượng ảnh): `mau` cho mặt logo (sRGB), `tho` cho shader parallax (không đổi màu).
const ketCau = new WeakMap<object, { mau?: THREE.Texture; tho?: THREE.Texture }>();
function layKetCau(img: Anh, kieu: 'mau' | 'tho'): THREE.Texture {
  let k = ketCau.get(img);
  if (!k) { k = {}; ketCau.set(img, k); }
  if (!k[kieu]) {
    const t = new THREE.Texture(img as unknown as HTMLImageElement);
    t.colorSpace = kieu === 'mau' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    k[kieu] = t;
  }
  return k[kieu]!;
}

function dienTich(v: Array<[number, number]>): number {
  let s = 0;
  for (let i = 0; i < v.length; i += 1) { const [x0, y0] = v[i]; const [x1, y1] = v[(i + 1) % v.length]; s += x0 * y1 - x1 * y0; }
  return s / 2;
}

function khoiAnh(l: LopAnh, img: Anh, bc: BaChieu): Khoi | null {
  const sau = Math.max(0.01, bc.day * 0.25);
  const src = (img as HTMLImageElement).src ?? '';
  if (/^data:image\/svg\+xml/i.test(src)) {
    const tho = atob(src.slice(src.indexOf(',') + 1));
    const svg = new TextDecoder().decode(Uint8Array.from(tho, (ch) => ch.charCodeAt(0)));
    const du = new SVGLoader().parse(svg);
    const nhom = new THREE.Group();
    const hop = new THREE.Box3();
    const ds: Array<{ g: THREE.ExtrudeGeometry; mau: string }> = [];
    for (const p of du.paths) {
      const kieu = (p.userData as { style?: { fill?: string; fillOpacity?: number } } | undefined)?.style;
      if (!kieu || kieu.fill === 'none' || kieu.fill === undefined || kieu.fillOpacity === 0) continue;
      const hinh = SVGLoader.createShapes(p);
      if (!hinh.length) continue;
      const g = new THREE.ExtrudeGeometry(hinh, { depth: 1, curveSegments: 28, bevelEnabled: false });
      g.computeBoundingBox();
      hop.union(g.boundingBox!);
      ds.push({ g, mau: `#${p.color.getHexString()}` });
    }
    if (!ds.length) return null;
    const rong = Math.max(1e-6, hop.max.x - hop.min.x);
    const tam = hop.getCenter(new THREE.Vector3());
    ds.forEach(({ g, mau }, i) => {
      // Dày theo đơn vị SVG; mỗi hình nhô thêm một chút để các hình chồng nhau không tranh mặt (z-fighting).
      g.scale(1, 1, sau * rong * (1 + i * 0.004));
      g.translate(-tam.x, -tam.y, -(sau * rong) / 2);
      nhom.add(new THREE.Mesh(g, [taoChatLieu(bc.chatLieu, mau, 'mat'), taoChatLieu(bc.chatLieu, bc.mauCanh ?? mau, 'canh')]));
    });
    // SVG có trục y hướng xuống ⇒ lật bằng tỉ lệ âm (three tự đổi chiều mặt khi định thức âm).
    nhom.scale.set(1 / rong, -1 / rong, 1 / rong);
    const ngoai = new THREE.Group();
    ngoai.add(nhom);
    return { vat: ngoai, day: sau };
  }
  // Ảnh điểm: dò viền vùng không trong suốt trên lưới ≤ 220 ô.
  const tl = img.width / Math.max(1, img.height);
  const M = Math.max(4, Math.round(tl >= 1 ? 220 : 220 * tl));
  const N = Math.max(4, Math.round(tl >= 1 ? 220 / tl : 220));
  const cv = new OffscreenCanvas(M, N);
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(img, 0, 0, M, N);
  const px = c.getImageData(0, 0, M, N).data;
  const dac = new Uint8Array(M * N);
  let n = 0; let r = 0; let g2 = 0; let b = 0;
  for (let i = 0; i < M * N; i += 1) if (px[i * 4 + 3] >= 128) { dac[i] = 1; n += 1; r += px[i * 4]; g2 += px[i * 4 + 1]; b += px[i * 4 + 2]; }
  if (!n) return null;
  const hex = (v: number) => Math.round(Math.min(255, (v / n) * 0.72)).toString(16).padStart(2, '0');
  const mauCanh = bc.mauCanh ?? `#${hex(r)}${hex(g2)}${hex(b)}`;
  const duong = new THREE.ShapePath();
  if (n === M * N) {
    // Ảnh đặc: tấm chữ nhật bo góc theo `bo` của lớp (px ở cạnh ngắn 1080 ⇒ ước theo bề rộng lớp).
    const bo = Math.min(0.5, (l.bo / 1080) / Math.max(0.02, l.rong)) * Math.min(1, tl);
    const s = new THREE.Shape();
    const H = 1;
    const rx = bo; const ry = bo * tl;
    s.moveTo(rx, 0); s.lineTo(1 - rx, 0); s.quadraticCurveTo(1, 0, 1, ry); s.lineTo(1, H - ry); s.quadraticCurveTo(1, H, 1 - rx, H);
    s.lineTo(rx, H); s.quadraticCurveTo(0, H, 0, H - ry); s.lineTo(0, ry); s.quadraticCurveTo(0, 0, rx, 0);
    duong.subPaths.push(s);
  } else {
    for (const v0 of doVien(dac, M, N)) {
      if (Math.abs(dienTich(v0)) < 6) continue;
      const v = gonVong(v0, 0.7);
      if (v.length < 3) continue;
      const p = new THREE.Path();
      v.forEach(([x, y], i) => { if (i === 0) p.moveTo(x / M, 1 - y / N); else p.lineTo(x / M, 1 - y / N); });
      p.closePath();
      duong.subPaths.push(p);
    }
  }
  if (!duong.subPaths.length) return null;
  // three tự phân vòng ngoài / lỗ theo quan hệ chứa nhau (không phụ thuộc chiều quay).
  const hinh = duong.subPaths.length === 1 && n === M * N ? [duong.subPaths[0] as THREE.Shape] : duong.toShapes();
  // Toạ độ hình nằm trong ô vuông đơn vị ⇒ UV mặt trước = toạ độ ⇒ ảnh dán khớp đường viền.
  const geo = new THREE.ExtrudeGeometry(hinh, { depth: 1, bevelEnabled: false, curveSegments: 6 });
  geo.translate(-0.5, -0.5, -0.5);
  geo.scale(1, 1 / tl, sau);
  const vat = new THREE.Mesh(geo, [taoChatLieu(bc.chatLieu, '#ffffff', 'mat', layKetCau(img, 'mau')), taoChatLieu(bc.chatLieu === 'neon' ? 'nhua' : bc.chatLieu, mauCanh, 'canh')]);
  const ngoai = new THREE.Group();
  ngoai.add(vat);
  return { vat: ngoai, day: sau };
}

// ── Vẽ ──────────────────────────────────────────────────────────────────────

/**
 * Vẽ lớp 3D quanh gốc (0, 0) của canvas (đã dời/xoay/phóng theo lớp), hộp 2D của lớp là w×h; `px` = cỡ chữ (px).
 * Trả false nếu chưa vẽ được (font chưa nạp, WebGL hỏng) — nơi gọi vẽ 2D thay.
 */
export function ve3d(c: Ctx, l: LopChu | LopAnh, w: number, h: number, px: number, r: number, anh: Map<string, Anh>): boolean {
  const bc = l.baChieu;
  const m = layMay();
  if (!bc || !m) return false;
  let k: Khoi | null;
  let tiLe: number;
  if (l.loai === 'chu') {
    const f = font.get(khoaFont(l));
    if (!f) return false;
    k = giuKhoi(JSON.stringify(['c', l.noiDung, khoaFont(l), l.canh, l.nghieng, l.mau, bc.day, bc.chatLieu, bc.mauCanh]), () => khoiChu(l, f, bc));
    tiLe = px / 100;
  } else {
    const img = anh.get(l.tep);
    if (!img || !img.width) return false;
    k = giuKhoi(JSON.stringify(['a', l.tep, img.width, img.height, l.bo, l.rong, bc.day, bc.chatLieu, bc.mauCanh]), () => khoiAnh(l, img, bc));
    tiLe = w;
  }
  if (!k) return false;
  const tt = tuThe3d(bc, r);
  if (tt.doMo <= 0.001) return true;
  const dayPx = k.day * tiLe;
  const lon = Math.max(w, h);
  // Vùng vẽ rộng hơn hộp: khối xoay thì đầu gần máy quay to ra, mặt bên thò ra ngoài hộp.
  const RW = w * 1.4 + h * 1.2 + dayPx * 2;
  const RH = h * 2.2 + w * 0.35 + dayPx * 2;
  const { pw, ph, k: phong } = coVe(c, RW, RH);
  const D = 2.6 * lon + dayPx;
  if (m.cv.width !== pw || m.cv.height !== ph) m.r.setSize(pw, ph, false);
  m.mq.fov = (2 * Math.atan(RH / 2 / D) * 180) / Math.PI;
  m.mq.aspect = RW / RH;
  m.mq.near = D / 40;
  m.mq.far = D * 12;
  m.mq.position.set(0, 0, D);
  m.mq.updateProjectionMatrix();
  const vat = k.vat;
  vat.scale.setScalar(tiLe);
  vat.rotation.set((tt.rx * Math.PI) / 180, (tt.ry * Math.PI) / 180, 0);
  vat.position.set(0, -tt.dy * h, -tt.xa * lon);
  datMoiTruong(bc);
  m.canh.add(vat);
  m.r.render(m.canh, m.mq);
  m.canh.remove(vat);
  c.save();
  c.globalAlpha *= tt.doMo;
  if (bc.chatLieu === 'neon' && l.loai === 'chu') {
    // Quầng neon: bóng đổ cùng màu, không lệch (bán kính tính theo px của canvas đích).
    c.shadowColor = l.mau;
    c.shadowBlur = Math.max(4, px * 0.45 * phong);
  }
  c.drawImage(m.cv, 0, 0, pw, ph, -RW / 2, -RH / 2, RW, RH);
  c.restore();
  return true;
}

/** Vẽ ảnh parallax vào hộp w×h quanh gốc. Trả false nếu chưa có ảnh / bản đồ sâu. */
export function veThiSai(c: Ctx, l: LopAnh, w: number, h: number, r: number, anh: Map<string, Anh>): boolean {
  const ts = l.thiSai;
  const m = layMay();
  if (!ts || !m) return false;
  const img = anh.get(l.tep);
  const sau = anh.get(ts.tep);
  if (!img || !sau || !img.width || !sau.width) return false;
  const { pw, ph } = coVe(c, w, h);
  if (m.cv.width !== pw || m.cv.height !== ph) m.r.setSize(pw, ph, false);
  const mq = mayQuayThiSai(ts, r, l.ketThuc - l.batDau);
  const u = m.tam.material.uniforms;
  u.anh.value = layKetCau(img, 'tho');
  u.sau.value = layKetCau(sau, 'tho');
  (u.doi.value as THREE.Vector2).set(mq.dx, -mq.dy);
  u.phong.value = mq.phong;
  u.tien.value = mq.tien;
  m.r.render(m.canhPhang, m.mqPhang);
  c.drawImage(m.cv, 0, 0, pw, ph, -w / 2, -h / 2, w, h);
  return true;
}
