'use client';

/**
 * Khung KIỂM THỬ dưới editor (đợt Academy 28/10/2026) — như tab "Testcase / Test Result" của LeetCode.
 *
 *  - "Kiểm mẫu": danh sách kiểm mẫu của đề (thấy trước khi chạy) — với bài JS hiện lời gọi + mong đợi.
 *  - "Kết quả": từng kiểm ✓/✗ + thời gian; kiểm mẫu trượt mở sẵn "mong đợi vs nhận"; kiểm ẩn (chỉ khi
 *    Nộp) CHỈ báo đạt/trượt + gợi ý chung, không lộ đáp án. Đề có thang điểm ⇒ bảng điểm theo chức
 *    năng như bảng điểm PE ("2. Search 1.5/1.5").
 */
import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Loader2, Lock, MinusCircle, ChevronRight, Trophy, Timer, FlaskConical, ListChecks } from 'lucide-react';
import { loiGoiDep } from './cham/loiGoi';
import type { Diem, Kiem, KetQuaKiem, TestsJson } from './cham/kieu';
import { chapNhan, demDotBien } from './cham/diem';
import { nhanLoiNap } from './cham/loiNap';
import { BangSqlNho, BangSqlSo } from './BangSqlSo';
import { pickLang } from '@/lib/utils';

export type CheDoCham = 'chay' | 'nop';

export interface TrangThaiCham {
  dang: CheDoCham | null;
  cheDo: CheDoCham | null;
  ketQua: KetQuaKiem[] | null;
  diem: Diem | null;
  dat: number;
  tong: number;
  ms: number;
  /** Lỗi chung (không lấy được bộ kiểm, máy chủ từ chối lượt nộp…). */
  loi: string | null;
  /** Lượt nộp đã lưu (đăng nhập) — số thứ tự để hiện "Lượt #12 đã lưu". */
  daLuu: boolean | null;
  /** Java (máy chấm máy chủ, 07/12/2026): thông báo LỖI BIÊN DỊCH của javac (null = biên dịch được). */
  bienDich?: string | null;
  /**
   * Máy chấm trong trình duyệt (21/12/2026, mục 70): mọi kiểm trượt vì CÙNG một lỗi cú pháp/nạp (sucrase, JS, Python).
   * Khác `bienDich`: kết quả từng kiểm vẫn hiện (kiểm mã nguồn có thể đạt) nhưng thông báo chỉ in MỘT lần ở trên.
   */
  loiNap?: string | null;
  /** Đang chấm: số kiểm đã xong / tổng (21/12/2026, mục 67 — bộ PE 37 kiểm mất ~15 s, trước đây chỉ có vòng quay). */
  tienDo?: { xong: number; tong: number } | null;
}

export const CHAM_RONG: TrangThaiCham = { dang: null, cheDo: null, ketQua: null, diem: null, dat: 0, tong: 0, ms: 0, loi: null, daLuu: null };

/**
 * `moTa` của một kiểm có thể là chuỗi thường, chuỗi song ngữ "EN|||VI", hoặc object `{ en, vi }`
 * (nhiều track viết dạng này: api-design, authentication, networking, mad101, osg202…). Render thẳng
 * object ⇒ React #31 "Objects are not valid as a React child" làm sập cả trang đề (01/11/2026).
 * Panel này nói tiếng Việt nên ưu tiên `vi`.
 */
export function chuMoTa(m: unknown): string {
  if (typeof m === 'string') return pickLang(m, 'vi');
  if (m && typeof m === 'object') {
    const o = m as { vi?: unknown; en?: unknown };
    const v = typeof o.vi === 'string' && o.vi ? o.vi : typeof o.en === 'string' ? o.en : '';
    return v;
  }
  return m == null ? '' : String(m);
}

/** Đề đa ngôn ngữ (07/12/2026) — Java/Python: hiện tham số dạng dữ liệu thay cho lời gọi JS. */
function moTaDuLieu(k: Kiem, tenThamSo: string[]): string | null {
  const du = k.du as { args?: unknown[]; sinh?: unknown } | undefined;
  if (!du) return null;
  if (du.sinh) return '(đầu vào lớn sinh bằng mã — kiểm hiệu năng)';
  if (!Array.isArray(du.args)) return null;
  return du.args.map((a, j) => `${tenThamSo[j] ?? `p${j}`} = ${ngan(a)}`).join(', ');
}

const laBangSql = (v: unknown): v is { cot: string[]; hang: unknown[][] } => !!v && typeof v === 'object' && Array.isArray((v as { cot?: unknown }).cot) && Array.isArray((v as { hang?: unknown }).hang);

const ngan = (v: unknown) => { const s = JSON.stringify(v); return s && s.length > 200 ? `${s.slice(0, 197)}...` : (s ?? String(v)); };

export function TestPanel({ tj, st, onDong, videoHref, chiKetQua, ngon, tenThamSo = [] }: {
  tj: TestsJson | null | undefined; st: TrangThaiCham; onDong?: () => void; videoHref?: string | null;
  /** đề trắc nghiệm/bảng: không có tab Kiểm mẫu */ chiKetQua?: boolean;
  /** đề đa ngôn ngữ: ngôn ngữ đang làm ('java' | 'python' ⇒ hiện tham số dạng dữ liệu) + tên tham số theo kieu */ ngon?: string; tenThamSo?: string[];
}) {
  const laDuLieu = ngon === 'java' || ngon === 'python';
  const [tab, setTab] = useState<'mau' | 'kq'>(chiKetQua ? 'kq' : 'mau');
  const [mo, setMo] = useState<Record<number, boolean>>({});
  const mau = (tj?.kiem ?? []).filter((k) => !k.an);
  const soAn = tj?.soAn ?? 0;
  const coKq = !!st.ketQua || !!st.dang || !!st.loi;
  const tabNow = tab;
  // Vừa bấm Chạy/Nộp ⇒ sang tab Kết quả
  useEffect(() => { if (st.dang || st.loi) setTab('kq'); }, [st.dang, st.loi]);

  // mutation (01/11/2026): "đạt" = bộ test xanh với code đúng + diệt ≥ ngưỡng đột biến; loại khác: mọi kiểm đạt
  const laPy = tj?.loai === 'py';
  const laMut = tj?.loai === 'mutation';
  const mut = laMut && st.ketQua ? demDotBien(tj, st.ketQua) : null;
  const tatCaDat = !!st.ketQua && st.tong > 0 && (laMut ? chapNhan(tj, st.ketQua) : st.dat === st.tong);
  const rubric = st.diem && st.diem.nhom.length > 0 ? st.diem : null;

  return (
    <section className="cl-tp" aria-label="Kiểm thử">
      <div className="cl-tp-head" role="tablist">
        {!chiKetQua && (
          <button type="button" role="tab" aria-selected={tabNow === 'mau'} onClick={() => setTab('mau')}>
            <ListChecks size={14} /> Kiểm mẫu <span className="cl-tp-count">{mau.length}</span>
          </button>
        )}
        <button type="button" role="tab" aria-selected={tabNow === 'kq'} onClick={() => setTab('kq')} disabled={!coKq}>
          <FlaskConical size={14} /> Kết quả
          {st.ketQua && !st.dang && (
            <span className="cl-tp-count" data-ok={tatCaDat ? 'true' : 'false'}>{st.dat}/{st.tong}</span>
          )}
        </button>
        {onDong && <button type="button" className="cl-tp-close" onClick={onDong} aria-label="Thu gọn">×</button>}
      </div>

      {tabNow === 'mau' && (
        <div className="cl-tp-body">
          {mau.length === 0 && <p className="cl-tp-empty">Đề này không có kiểm mẫu — mọi kiểm chạy khi Nộp.</p>}
          <ol className="cl-tp-list">
            {mau.map((k, idx) => {
              const loiGoi = laDuLieu ? null : laPy ? (typeof k.goi === 'string' ? [k.truoc, k.goi].filter(Boolean).join('\n') : null) : loiGoiDep(k, (tj?.daNgon as { ham?: string } | undefined)?.ham);
              const duLieu = laDuLieu ? moTaDuLieu(k, tenThamSo) : null;
              const du = k.du as { mong?: unknown; sinh?: unknown } | undefined;
              return (
                <li key={idx} className="cl-tp-case">
                  <div className="cl-tp-row"><span className="cl-tp-n">{idx + 1}</span><span className="min-w-0 flex-1">{chuMoTa(k.moTa)}</span></div>
                  {loiGoi && (
                    <dl className="cl-tp-io">
                      <div><dt>Gọi</dt><dd><code>{loiGoi}</code></dd></div>
                      {k.mongDoi !== undefined && <div><dt>Mong đợi</dt><dd><code>{laPy ? String(k.mongDoi) : ngan(k.mongDoi)}</code></dd></div>}
                      {laPy && typeof k.nem === 'string' && <div><dt>Mong đợi</dt><dd><code>báo lỗi {k.nem}</code></dd></div>}
                    </dl>
                  )}
                  {/* py: kiểm chạy cả chương trình ⇒ chữ gõ vào + đối số + chữ phải in ra */}
                  {laPy && k.kiem === 'chay' && (
                    <dl className="cl-tp-io">
                      {typeof k.nhap === 'string' && k.nhap !== '' && <div><dt>Gõ vào</dt><dd><code>{k.nhap}</code></dd></div>}
                      {Array.isArray(k.doiSo) && k.doiSo.length > 0 && <div><dt>Đối số</dt><dd><code>{k.doiSo.map(String).join(' ')}</code></dd></div>}
                      {typeof k.mongDoi === 'string' && <div><dt>In ra</dt><dd><code>{k.mongDoi}</code></dd></div>}
                    </dl>
                  )}
                  {duLieu && (
                    <dl className="cl-tp-io">
                      <div><dt>Đầu vào</dt><dd><code>{duLieu}</code></dd></div>
                      {du && !du.sinh && du.mong !== undefined && <div><dt>Mong đợi</dt><dd><code>{ngan(du.mong)}</code></dd></div>}
                    </dl>
                  )}
                  {/* SQL (29/10/2026): bảng mong đợi của kiểm mẫu */}
                  {(tj?.loai === 'sql' || tj?.loai === 'sql-pg' || tj?.loai === 'sql-pgvector') && laBangSql(k.mongDoi) && <BangSqlNho b={k.mongDoi} />}
                </li>
              );
            })}
          </ol>
          {laMut && (
            <p className="cl-tp-note">🧬 Máy chấm chạy bộ test của bạn với <b>code đúng</b> (phải xanh hết{typeof tj?.toiThieuTest === 'number' ? `, ≥ ${tj.toiThieuTest} test` : ''}) rồi với <b>từng đột biến</b> — mỗi bản cài sẵn một lỗi. Test đỏ ⇒ đột biến bị diệt.{typeof tj?.nguong === 'number' ? ` Đạt khi diệt ≥ ${tj.nguong}.` : ' Đạt khi diệt hết.'}</p>
          )}
          {soAn > 0 && (
            <p className="cl-tp-note"><Lock size={12} /> Thêm {soAn} kiểm ẩn chỉ chạy khi <b>Nộp</b> — để chắc bạn giải đúng ý đề, không chỉ khớp ví dụ.</p>
          )}
        </div>
      )}

      {tabNow === 'kq' && (
        <div className="cl-tp-body" aria-live="polite">
          {st.dang && (
            <p className="cl-tp-run">
              <Loader2 size={15} className="animate-spin" /> {st.dang === 'nop' ? 'Đang chấm toàn bộ kiểm…' : 'Đang chạy kiểm mẫu…'}
              {st.tienDo && st.tienDo.tong > 0 && <span className="tabular-nums"> {Math.min(st.tienDo.xong, st.tienDo.tong)}/{st.tienDo.tong}</span>}
            </p>
          )}
          {st.loi && <p className="cl-tp-loi">{st.loi}</p>}
          {st.bienDich && !st.dang && (
            <>
              <p className="cl-tp-loi"><b>Compile Error</b> — javac từ chối code, chưa chạy kiểm nào.</p>
              <pre className="cl-tp-biendich">{st.bienDich}</pre>
            </>
          )}
          {st.loiNap && !st.dang && !st.bienDich && (
            <>
              <p className="cl-tp-loi">
                <b>{nhanLoiNap(st.loiNap) === 'cu-phap' ? 'Lỗi cú pháp (Compile Error)' : 'Lỗi khi nạp code'}</b> — code chưa chạy được nên các kiểm dưới đây đều trượt vì cùng một lỗi. Sửa chỗ này trước:
              </p>
              <pre className="cl-tp-biendich">{st.loiNap}</pre>
            </>
          )}
          {st.ketQua && !st.dang && !st.bienDich && (
            <div className={`cl-tp-verdict ${tatCaDat ? 'is-ok' : 'is-bad'}`}>
              {tatCaDat ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <div className="min-w-0">
                <div className="cl-tp-verdict-t">
                  {mut ? (
                    !mut.xanh ? 'Bộ test chưa xanh với code đúng — chưa chấm đột biến'
                      : `Diệt ${mut.diet}/${mut.tong} đột biến${st.cheDo === 'nop' ? (tatCaDat ? ' — Accepted' : ` — cần ≥ ${mut.nguong}`) : ''}`
                  ) : tatCaDat
                    ? (st.cheDo === 'nop' ? 'Accepted — đạt mọi kiểm' : 'Đạt mọi kiểm mẫu')
                    : st.loiNap
                      ? (nhanLoiNap(st.loiNap) === 'cu-phap' ? 'Compile Error — sửa lỗi cú pháp ở trên' : 'Lỗi khi nạp code — xem ở trên')
                      : (st.cheDo === 'nop' ? 'Chưa đạt — Wrong Answer' : 'Còn kiểm mẫu trượt')}
                </div>
                <div className="cl-tp-verdict-s">
                  {st.dat}/{st.tong} kiểm · <Timer size={11} className="inline" /> {st.ms < 1000 ? `${st.ms} ms` : `${(st.ms / 1000).toFixed(1)} s`}
                  {st.cheDo === 'chay' && tatCaDat && (tj?.soAn ?? 0) > 0 && ' · bấm Nộp để chạy cả kiểm ẩn'}
                  {st.cheDo === 'nop' && st.daLuu === true && ' · đã lưu vào Lượt nộp'}
                  {st.cheDo === 'nop' && st.daLuu === false && ' · đăng nhập để lưu kết quả & tiến độ'}
                </div>
                {!tatCaDat && videoHref && (
                  <a href={videoHref} className="cl-tp-video">📺 Xem lại đoạn bài giảng của phần này</a>
                )}
              </div>
              {st.diem && st.cheDo === 'nop' && (
                <div className="cl-tp-score"><Trophy size={14} /> {rubric ? `${st.diem.score}/${st.diem.maxScore}` : `${st.diem.score}%`}</div>
              )}
            </div>
          )}

          {rubric && !st.dang && (
            <table className="cl-tp-rubric">
              <thead><tr><th>Chức năng</th><th>Kiểm đạt</th><th>Điểm</th></tr></thead>
              <tbody>
                {rubric.nhom.map((n) => (
                  <tr key={n.ma} data-ok={n.tong > 0 && n.dat === n.tong ? 'true' : 'false'}>
                    <td>{n.ten}</td>
                    <td className="tabular-nums">{n.tong ? `${n.dat}/${n.tong}` : '—'}</td>
                    <td className="tabular-nums font-semibold">{n.diemDat}/{n.diem}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td>Tổng</td><td /><td className="tabular-nums font-bold">{rubric.score}/{rubric.maxScore}</td></tr></tfoot>
            </table>
          )}

          {st.ketQua && !st.bienDich && (
            <ol className="cl-tp-list">
              {st.ketQua.map((r, idx) => {
                const an = !!r.an;
                // lỗi biên dịch/nạp chung đã in ở trên ⇒ không lặp lại ở từng kiểm
                const loiChung = !!st.loiNap && !r.dat && r.thay === st.loiNap;
                const coChiTiet = !an && !r.dat && !loiChung && !!(r.thay || r.mong);
                const mo1 = mo[idx] ?? coChiTiet;
                return (
                  <li key={idx} className="cl-tp-case" data-ok={r.boQua ? 'skip' : r.dat ? 'true' : 'false'}>
                    <button type="button" className="cl-tp-row" onClick={() => setMo((m) => ({ ...m, [idx]: !mo1 }))} disabled={an || loiChung || (!r.thay && !r.mong)}>
                      {r.boQua ? <MinusCircle size={15} className="cl-tp-ic skip" /> : r.dat ? <CheckCircle2 size={15} className="cl-tp-ic ok" /> : <XCircle size={15} className="cl-tp-ic bad" />}
                      <span className="min-w-0 flex-1 text-left">
                        {an ? <><Lock size={11} className="mr-1 inline" />{laMut ? 'Đột biến ẩn' : 'Kiểm ẩn'} #{r.i + 1}</> : chuMoTa(r.moTa)}
                        {laMut && r.nhom === 'dot-bien' && !r.boQua && <b className="ml-2 text-xs">{r.dat ? '· đã diệt' : mut && !mut.xanh ? '· chưa chấm' : '· CÒN SỐNG'}</b>}
                      </span>
                      {loiChung && <span className="cl-tp-ms">chưa chạy — lỗi ở trên</span>}
                      {typeof r.ms === 'number' && !loiChung && <span className="cl-tp-ms">{r.ms} ms</span>}
                      {!an && !loiChung && (r.thay || r.mong) && <ChevronRight size={14} className={`cl-tp-car ${mo1 ? 'is-open' : ''}`} />}
                    </button>
                    {an && !r.dat && laMut && mut?.xanh && (
                      <p className="cl-tp-hint">Đột biến ẩn còn sống — xem lại biên (=, ±1), nhánh chưa test (vai trò, giá trị không hợp lệ) và loại lỗi được ném.</p>
                    )}
                    {an && !r.dat && !laMut && !loiChung && (
                      <p className="cl-tp-hint">Kiểm ẩn trượt — xem lại các trường hợp chưa có trong kiểm mẫu: giá trị rỗng/biên, thứ tự, yêu cầu “lưu/nhớ” và các mục trong Requirements.</p>
                    )}
                    {r.boQua && <p className="cl-tp-hint">{r.boQua}</p>}
                    {!an && mo1 && !loiChung && (r.thay || r.mong) && (
                      <dl className="cl-tp-io">
                        {r.mong && <div><dt>Mong đợi</dt><dd><code>{r.mong}</code></dd></div>}
                        {r.thay && <div><dt>{r.dat ? 'Nhận' : 'Nhận được'}</dt><dd><code>{r.thay}</code></dd></div>}
                      </dl>
                    )}
                    {!an && mo1 && r.bangSql && <BangSqlSo d={r.bangSql} />}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </section>
  );
}
