/**
 * Máy chấm Java — HỘP CÁT: hồ container ẤM (07/12/2026).
 *
 * Vì sao container ấm, không phải container dùng một lần: đo trên máy nhà (Fedora 44, docker 29, tải 30+ do hàng render)
 * `docker run --rm … true` mất 21–30 s MỖI LẦN; `docker exec` vào container đang chạy 0,06–0,09 s; javac + java một bài
 * nhỏ trong container ấm 0,7–0,8 s. ⇒ giữ N container (mặc định 2 = tối đa 2 bài song song), mỗi container chấm MỘT bài
 * một lúc, dọn sạch giữa hai bài:
 *   - container: --network none · --read-only (chỉ /tmp là tmpfs 64 MB) · --memory/--memory-swap 768m · --cpus 1 ·
 *     --pids-limit 128 · --cap-drop ALL · no-new-privileges · ulimit nofile/fsize ·
 *     --init (tini là PID 1). PID 1 + `sleep infinity` chạy bằng root KHÔNG quyền (cap-drop ALL); MỌI lệnh của bài chạy
 *     bằng `docker exec -u 65534:65534` (nobody) ⇒ `kill -9 -1` lúc dọn (cũng là nobody) không giết được container · /in = thư mục RIÊNG của khe này, gắn CHỈ ĐỌC (code + đầu vào của đúng bài đang chấm).
 *   - mỗi bài: thư mục /tmp/r mới; javac/java chạy dưới `timeout -s KILL`; xong ⇒ `kill -9 -1` (giết mọi tiến trình trừ
 *     tini và chính lệnh dọn) + xoá sạch /tmp ⇒ bài sau không thấy gì của bài trước (kể cả tiến trình nền bài trước để lại).
 *   - container chết / exec hỏng / bài làm OOM ⇒ khe "hỏng" ⇒ dựng lại container (≈ 20–30 s, chạy nền).
 * Kết quả mong đợi KHÔNG BAO GIỜ vào /in: chỉ code + tham số. So kết quả làm ở ngoài (server.mjs).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const ANH = process.env.CT_CHAM_ANH || 'eclipse-temurin:21-jdk-alpine';
const GOC = process.env.CT_CHAM_GOC || path.join(process.env.HOME || '/tmp', 'ct-cham');
const NHAN = 'ct-cham=java';

/** Chạy một lệnh, gom stdout/stderr (có trần), giết khi quá giờ. ⇒ { ma, out, err, quaGio, ms } */
export function chay(lenh, args, { timeoutMs = 60000, tranOut = 4 * 1024 * 1024, stdin = null } = {}) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const p = spawn(lenh, args, { stdio: [stdin == null ? 'ignore' : 'pipe', 'pipe', 'pipe'] });
    let out = ''; let err = ''; let quaGio = false; let tran = false;
    const hen = setTimeout(() => { quaGio = true; p.kill('SIGKILL'); }, timeoutMs);
    p.stdout.on('data', (d) => { if (out.length < tranOut) out += d; else if (!tran) { tran = true; p.kill('SIGKILL'); } });
    p.stderr.on('data', (d) => { if (err.length < 64 * 1024) err += d; });
    if (stdin != null) { p.stdin.on('error', () => {}); p.stdin.end(stdin); }
    p.on('error', (e) => { err += String(e.message || e); });
    p.on('close', (ma) => { clearTimeout(hen); resolve({ ma, out, err, quaGio, tranOut: tran, ms: Date.now() - t0 }); });
  });
}

class Khe {
  constructor(so) {
    this.so = so;
    this.ten = `ct-cham-java-${so}`;
    this.thuMuc = path.join(GOC, 'o', String(so));
    this.trangThai = 'tat'; // tat | khoi-dong | san | ban | hong
    this.daChay = 0;
  }

  async dung() {
    this.trangThai = 'khoi-dong';
    fs.mkdirSync(this.thuMuc, { recursive: true, mode: 0o755 });
    fs.chmodSync(this.thuMuc, 0o755);
    await chay('docker', ['rm', '-f', this.ten], { timeoutMs: 60000 });
    const r = await chay('docker', [
      'run', '-d', '--name', this.ten, '--label', NHAN, '--init',
      '--network', 'none', '--read-only', '--tmpfs', '/tmp:rw,exec,nosuid,size=64m,mode=1777',
      '--memory', '768m', '--memory-swap', '768m', '--cpus', '1', '--pids-limit', '128',
      '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
      '--ulimit', 'nofile=256:256', '--ulimit', 'fsize=33554432:33554432',
      '-e', 'HOME=/tmp', '-w', '/tmp',
      '-v', `${this.thuMuc}:/in:ro`,
      ANH, 'sleep', 'infinity',
    ], { timeoutMs: 180000 });
    if (r.ma !== 0) { this.trangThai = 'hong'; throw new Error(`không dựng được ${this.ten}: ${r.err.slice(0, 300)}`); }
    // khởi động JVM một lần cho ấm đĩa đệm (class data sharing đọc từ ảnh)
    await chay('docker', ['exec', '-u', '65534:65534', this.ten, 'java', '-XX:-UsePerfData', '-version'], { timeoutMs: 60000 });
    this.trangThai = 'san';
    this.daChay = 0;
  }

  /** Ghi tệp vào /in (thư mục riêng của khe — xoá sạch trước). */
  ghi(tep) {
    for (const f of fs.readdirSync(this.thuMuc)) fs.rmSync(path.join(this.thuMuc, f), { force: true, recursive: true });
    for (const [ten, noiDung] of Object.entries(tep)) fs.writeFileSync(path.join(this.thuMuc, ten), noiDung, { mode: 0o644 });
  }

  exec(args, opts) { return chay('docker', ['exec', '-u', '65534:65534', this.ten, ...args], opts); }

  /** Dọn sau mỗi bài: giết mọi tiến trình (trừ tini + chính lệnh này), xoá /tmp; kiểm container còn sống. */
  async don() {
    const r = await this.exec(['sh', '-c', 'kill -9 -1 2>/dev/null; rm -rf /tmp/* /tmp/.[!.]* 2>/dev/null; ls -A /tmp | wc -l'], { timeoutMs: 20000 });
    for (const f of fs.readdirSync(this.thuMuc)) fs.rmSync(path.join(this.thuMuc, f), { force: true, recursive: true });
    this.daChay++;
    if (r.ma !== 0 || r.out.trim() !== '0') return false;
    return true;
  }
}

export class Ho {
  constructor(soKhe = 2) {
    this.khe = Array.from({ length: soKhe }, (_, i) => new Khe(i));
    this.cho = []; // hàng đợi: [{ resolve, reject, han }]
  }

  async batDau(log = console.log) {
    await chay('docker', ['pull', '-q', ANH], { timeoutMs: 600000 });
    // dọn container mồ côi của lần chạy trước
    const ds = await chay('docker', ['ps', '-aq', '--filter', `label=${NHAN}`]);
    const ids = ds.out.split(/\s+/).filter(Boolean);
    if (ids.length) await chay('docker', ['rm', '-f', ...ids], { timeoutMs: 120000 });
    await Promise.all(this.khe.map((k) => k.dung().then(() => log(`[ho] ${k.ten} sẵn sàng`), (e) => log(`[ho] ${e.message}`))));
  }

  tinhTrang() {
    return { khe: this.khe.map((k) => ({ ten: k.ten, trangThai: k.trangThai, daChay: k.daChay })), cho: this.cho.length };
  }

  /** Mượn một khe sẵn sàng (chờ trong hàng tối đa `choMs`). */
  muon(choMs, tranHang) {
    const ranh = this.khe.find((k) => k.trangThai === 'san');
    if (ranh) { ranh.trangThai = 'ban'; return Promise.resolve(ranh); }
    if (this.cho.length >= tranHang) return Promise.reject(Object.assign(new Error('Máy chấm Java đang bận (hàng đợi đầy)'), { ma: 'BAN' }));
    if (!this.khe.some((k) => ['san', 'ban', 'khoi-dong'].includes(k.trangThai))) {
      return Promise.reject(Object.assign(new Error('Máy chấm Java đang khởi động lại'), { ma: 'TAT' }));
    }
    return new Promise((resolve, reject) => {
      const muc = { resolve, reject };
      muc.hen = setTimeout(() => {
        this.cho = this.cho.filter((x) => x !== muc);
        reject(Object.assign(new Error('Máy chấm Java đang bận — chờ quá lâu'), { ma: 'BAN' }));
      }, choMs);
      this.cho.push(muc);
    });
  }

  /** Trả khe: dọn; hỏng ⇒ dựng lại nền. Có người chờ ⇒ giao luôn. */
  async tra(khe, hong = false) {
    let sach = false;
    if (!hong) { try { sach = await khe.don(); } catch { sach = false; } }
    if (!sach || khe.daChay >= 500) {
      khe.trangThai = 'khoi-dong';
      khe.dung().then(() => this.giao(khe), () => { khe.trangThai = 'hong'; setTimeout(() => this.tra(khe, true), 30000); });
      return;
    }
    khe.trangThai = 'san';
    this.giao(khe);
  }

  giao(khe) {
    if (khe.trangThai !== 'san') return;
    const muc = this.cho.shift();
    if (!muc) return;
    clearTimeout(muc.hen);
    khe.trangThai = 'ban';
    muc.resolve(khe);
  }
}
