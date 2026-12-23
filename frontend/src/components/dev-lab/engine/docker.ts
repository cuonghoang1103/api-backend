/**
 * Lõi mô phỏng vòng đời container. Thuần hàm: `chayLenh(anh, lenh[])` ⇒ dãy ảnh chụp; mỗi lệnh sinh một hoặc nhiều bước.
 *
 * Bốn trạng thái mô phỏng dùng: created, running, paused, exited (Docker còn restarting, removing và dead). "Đã xoá" KHÔNG phải trạng
 * thái: sau `docker rm` container không còn nữa, nên ở đây `c` = null. Mã thoát và thời gian theo số đo thật trong bài 1.3 khoá Docker
 * (API Node có bắt SIGTERM ⇒ 0; `sleep` làm PID 1 ⇒ chờ khoảng 10 giây rồi 137). KHÔNG dùng nginx làm ví dụ SIGTERM: ảnh chính thức
 * của nó đặt STOPSIGNAL SIGQUIT.
 */
export type Hai = readonly [en: string, vi: string];
export type TrangThai = 'created' | 'running' | 'paused' | 'exited';
export type MaAnh = 'api' | 'sleep' | 'job';
export const ANH: Record<MaAnh, { anh: string; pid1: string; doi: string; ten: Hai; batTerm: boolean; tuXong?: string }> = {
  api: { anh: 'my-api', pid1: 'node server.js', doi: '', ten: ['API that handles SIGTERM', 'API có bắt SIGTERM'], batTerm: true },
  sleep: { anh: 'alpine', pid1: 'sleep 600', doi: ' sleep 600', ten: ['Ignores SIGTERM', 'Phớt lờ SIGTERM'], batTerm: false },
  job: { anh: 'alpine', pid1: 'echo done', doi: ' echo done', ten: ['A job that ends by itself', 'Việc tự kết thúc'], batTerm: true, tuXong: 'done' },
};
export interface Container { tt: TrangThai; ma: number | null; pid1: boolean; ghi: string[]; log: string[] }
export type Lenh = 'create' | 'run' | 'start' | 'stop' | 'kill' | 'restart' | 'pause' | 'unpause' | 'write' | 'rm' | 'rmf';
/** `vol` null = chưa có volume nào. */
export interface AnhDk { c: Container | null; vol: string[] | null; giay: number; lenh: Lenh | null; iLenh: number; term: Array<{ loai: 'lenh' | 'ra' | 'loi'; chu: string }>; ev: Hai; loi: boolean }
export const CHU_LENH = (l: Lenh, a: MaAnh): string => {
  const d = `--name app -v data:/data ${ANH[a].anh}${ANH[a].doi}`;
  return { create: `docker create ${d}`, run: `docker run -d ${d}`, start: 'docker start app', stop: 'docker stop app', kill: 'docker kill app', restart: 'docker restart app', pause: 'docker pause app', unpause: 'docker unpause app', write: 'docker exec app touch /tmp/a.txt /data/b.txt', rm: 'docker rm app', rmf: 'docker rm -f app' }[l];
};
/** Lệnh dùng được ở trạng thái này. `rm` khi đang chạy vẫn cho bấm, vì thông báo lỗi của nó là một phần của bài. */
export function lenhDuoc(c: Container | null): Lenh[] {
  if (!c) return ['create', 'run'];
  return ({ created: ['start', 'rm'], running: ['stop', 'kill', 'restart', 'pause', 'write', 'rm', 'rmf'], paused: ['unpause', 'rmf'], exited: ['start', 'restart', 'rm'] } as Record<TrangThai, Lenh[]>)[c.tt];
}
const ID = '3f9c1a7be2d4…';

export function chayLenh(anh: MaAnh, ds: readonly Lenh[]): AnhDk[] {
  const A = ANH[anh]; const ra: AnhDk[] = []; let c: Container | null = null; let vol: string[] | null = null; let giay = 0; const term: AnhDk['term'] = []; let dang: Lenh | null = null; let iL = -1; let loi = false;
  const chup = (en: string, vi: string) => { ra.push({ c: c && { ...c, ghi: [...c.ghi], log: [...c.log] }, vol: vol && [...vol], giay, lenh: dang, iLenh: iL, term: [...term], ev: [en, vi], loi }); };
  const in_ = (chu: string, loai: 'ra' | 'loi' = 'ra') => { term.push({ loai, chu }); };
  const batDau = () => {
    c = { ...c!, tt: 'running', ma: null, pid1: true };
    chup(`PID 1 (${A.pid1}) starts. The container runs exactly as long as this process lives.`, `PID 1 (${A.pid1}) khởi chạy. Container chạy đúng bằng thời gian tiến trình này sống.`);
    if (A.tuXong) { giay += 1; c = { ...c, tt: 'exited', ma: 0, pid1: false, log: [...c.log, A.tuXong] }; chup('The main process finished its work and exited with code 0, so the container stopped too. Nobody ran docker stop.', 'Tiến trình chính làm xong việc và thoát với mã 0 nên container cũng dừng theo. Không ai gõ docker stop cả.'); }
  };
  const dungLai = () => {
    chup('Docker sends SIGTERM to PID 1: please finish and exit.', 'Docker gửi SIGTERM tới PID 1: hãy làm nốt rồi thoát.');
    if (A.batTerm) { giay += 1; c = { ...c!, tt: 'exited', ma: 0, pid1: false }; chup('PID 1 handles SIGTERM, closes cleanly and exits with code 0.', 'PID 1 có bắt SIGTERM, đóng gọn gàng và thoát với mã 0.'); } else {
      giay += 10; chup('PID 1 has no SIGTERM handler, so nothing happens. Docker waits out the grace period (10 s by default on Linux).', 'PID 1 không bắt SIGTERM nên không có gì xảy ra. Docker chờ hết thời gian ân hạn (mặc định 10 giây trên Linux).');
      c = { ...c!, tt: 'exited', ma: 137, pid1: false }; chup('Time is up: SIGKILL. Exit code 137 = 128 + 9.', 'Hết giờ: SIGKILL. Mã thoát 137 = 128 + 9.');
    }
  };
  const tao = () => {
    const cu = !!vol?.length; vol = vol ?? []; c = { tt: 'created', ma: null, pid1: false, ghi: [], log: [] };
    chup(cu ? 'A new container with an EMPTY writable layer. The volume "data" is attached again, with the old file still inside.' : 'The container exists: it has a name, settings and an empty writable layer. No process is running yet.', cu ? 'Một container mới với lớp ghi TRỐNG. Volume "data" được gắn lại, tệp cũ vẫn còn bên trong.' : 'Container đã tồn tại: có tên, cấu hình và một lớp ghi trống. Chưa có tiến trình nào chạy.');
  };
  chup('Nothing exists yet: docker ps -a is empty.', 'Chưa có gì: docker ps -a trống.');
  ds.forEach((l, i) => {
    if (!lenhDuoc(c).includes(l)) return;
    dang = l; iL = i; loi = false; term.push({ loai: 'lenh', chu: CHU_LENH(l, anh) });
    if (l === 'create') { in_(ID); tao(); } else if (l === 'run') { in_(ID); tao(); batDau(); } else if (l === 'start') { in_('app'); batDau(); } else if (l === 'stop') {
      dungLai(); in_('app'); chup('The container has stopped but still exists: name, logs and writable layer are kept. docker start would run it again.', 'Container đã dừng nhưng vẫn còn: tên, log và lớp ghi giữ nguyên. docker start sẽ chạy lại nó.');
    } else if (l === 'kill') {
      in_('app'); c = { ...c!, tt: 'exited', ma: 137, pid1: false }; chup('SIGKILL straight away: no time to clean up. Exit code 137.', 'SIGKILL ngay lập tức: không có thời gian dọn dẹp. Mã thoát 137.');
    } else if (l === 'restart') {
      if (c!.tt === 'running') dungLai(); in_('app'); batDau();
      chup(c!.ghi.length ? 'restart = stop, then start the SAME container. The writable layer is still there: /tmp/a.txt was not lost.' : 'restart = stop, then start the SAME container. Nothing was recreated.', c!.ghi.length ? 'restart = dừng rồi khởi chạy lại CHÍNH container đó. Lớp ghi vẫn còn: /tmp/a.txt không mất.' : 'restart = dừng rồi khởi chạy lại CHÍNH container đó. Không có gì bị tạo lại.');
    } else if (l === 'pause') { in_('app'); c = { ...c!, tt: 'paused' }; chup('Every process is frozen where it stands. Memory is kept; the port stays open but nobody answers.', 'Mọi tiến trình bị đóng băng tại chỗ. Bộ nhớ giữ nguyên; cổng vẫn mở nhưng không ai trả lời.'); } else if (l === 'unpause') {
      in_('app'); c = { ...c!, tt: 'running' }; chup('The processes continue from exactly where they were.', 'Các tiến trình chạy tiếp từ đúng chỗ cũ.');
    } else if (l === 'write') {
      c = { ...c!, ghi: ['/tmp/a.txt'] }; vol = ['/data/b.txt']; chup('Two files: /tmp/a.txt goes to the writable layer of this container, /data/b.txt goes to the volume.', 'Hai tệp: /tmp/a.txt nằm ở lớp ghi của container này, /data/b.txt nằm trong volume.');
    } else if (l === 'rm' && c!.tt === 'running') {
      loi = true; in_('Error response from daemon: cannot remove container "app": container is running: stop the container before removing or force remove', 'loi'); chup('docker rm refuses to delete a running container. Stop it first, or use rm -f.', 'docker rm không chịu xoá container đang chạy. Hãy dừng nó trước, hoặc dùng rm -f.');
    } else {
      const mat = c!.ghi.length > 0; in_('app'); c = null;
      chup(`${l === 'rmf' ? 'rm -f kills PID 1 and deletes the container.' : 'The container is deleted.'} "Removed" is not a state: it is simply gone from docker ps -a.${mat ? ' /tmp/a.txt is lost with the writable layer; /data/b.txt is safe in the volume.' : ''}`, `${l === 'rmf' ? 'rm -f giết PID 1 rồi xoá container.' : 'Container đã bị xoá.'} "Đã xoá" không phải một trạng thái: nó không còn trong docker ps -a nữa.${mat ? ' /tmp/a.txt mất theo lớp ghi; /data/b.txt vẫn còn trong volume.' : ''}`);
    }
    giay += 1;
  });
  return ra;
}
/** Cột STATUS của `docker ps -a`. */
export const cotStatus = (c: Container): string => ({ created: 'Created', running: 'Up', paused: 'Up (Paused)', exited: `Exited (${c.ma})` })[c.tt];
export const KICH_BAN: Record<string, { anh: MaAnh; lenh: Lenh[] }> = {
  lifecycle: { anh: 'api', lenh: ['create', 'start', 'pause', 'unpause', 'stop', 'start', 'rm', 'rmf'] },
  exit: { anh: 'job', lenh: ['run', 'start', 'rm'] },
  stop: { anh: 'sleep', lenh: ['run', 'stop', 'start', 'kill', 'rm'] },
  volume: { anh: 'api', lenh: ['run', 'write', 'restart', 'rmf', 'run'] },
};
