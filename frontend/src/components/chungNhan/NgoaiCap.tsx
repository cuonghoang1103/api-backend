'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ngay, phan, type NN } from './chu';
import { cauLoi, cnApi, tepNgoai, type ChungChiNgoai, type TongQuan } from './goi';
import NutCv from './NutCv';

const CHU = {
  vi: {
    h: 'Chứng chỉ nơi khác cấp', p: 'Cất một chỗ, tự nhắc trước khi hết hạn, đưa thẳng vào CV. Chỉ bạn xem được; web không xác nhận các tờ này là thật.', trong: 'Bạn chưa cất tờ nào. Chứng chỉ Coursera của các môn có đuôi "c", AWS, IELTS, JLPT đều để ở đây được.',
    ten: 'Tên chứng chỉ', tenMau: 'CKA, IELTS 6.5…', noi: 'Nơi cấp', noiMau: 'Linux Foundation', het: 'Ngày hết hạn, nếu có', cap: 'Ngày cấp', link: 'Đường dẫn kiểm tra', linkMau: 'https://', tep: 'Tệp PDF hoặc ảnh, tối đa 10 MB', chonTep: 'Chọn tệp', doiTep: 'Đổi tệp', boTep: 'Bỏ tệp', cat: 'Cất vào đây', luu: 'Lưu', dangLuu: 'Đang lưu…', huy: 'Huỷ', sua: 'Sửa', xoa: 'Xoá tờ này', chacXoa: 'Bấm lần nữa để xoá hẳn',
    khongNoi: 'Chưa ghi nơi cấp', khongHan: 'Không có hạn', daHet: (n: string) => `Đã hết hạn ${n}`, con: (n: string, c: string) => `Hết hạn ${n}, còn ${c}`, han: (n: string) => `Hết hạn ${n}`, homNay: (n: string) => `Hết hạn hôm nay, ${n}`, ngay: (d: number) => `${d} ngày`, thang: (t: number) => `${t} tháng`,
    moTep: 'Mở tệp', moLink: 'Trang kiểm tra', thieuTen: 'Hãy ghi tên chứng chỉ.', toTep: 'Tệp lớn hơn 10 MB.', loi: 'Chưa lưu được, thử lại.', daCat: 'Đã cất.', on: 'Ôn để thi lấy chứng chỉ', onPhu: 'Khoá và phòng luyện có sẵn trên web',
    aws: (n: number) => `Ôn bằng khoá này, ${n} bài. Chứng chỉ có hạn 3 năm.`, cka: (n: number) => `Ôn bằng khoá quản trị cụm, ${n} bài. Chứng chỉ có hạn 2 năm.`, ielts: 'Năm tập từ số 0, có phòng thi thử trên máy.', jlpt: 'Giáo trình Dekiru, mỗi chặng có đề thi thử.', jlptTen: 'JLPT N5 tới N2',
  },
  en: {
    h: 'Certificates from elsewhere', p: 'Keep them in one place, get reminded before they expire and add them to your CV. Only you can see them; this site does not vouch for them.', trong: 'Nothing here yet. Keep your Coursera, AWS, IELTS or JLPT certificates here.',
    ten: 'Certificate name', tenMau: 'CKA, IELTS 6.5…', noi: 'Issued by', noiMau: 'Linux Foundation', het: 'Expiry date, if any', cap: 'Issue date', link: 'Verification link', linkMau: 'https://', tep: 'PDF or image, up to 10 MB', chonTep: 'Choose a file', doiTep: 'Replace file', boTep: 'Remove file', cat: 'Save it here', luu: 'Save', dangLuu: 'Saving…', huy: 'Cancel', sua: 'Edit', xoa: 'Delete this one', chacXoa: 'Press again to delete for good',
    khongNoi: 'No issuer given', khongHan: 'No expiry date', daHet: (n: string) => `Expired on ${n}`, con: (n: string, c: string) => `Expires on ${n}, ${c} left`, han: (n: string) => `Expires on ${n}`, homNay: (n: string) => `Expires today, ${n}`, ngay: (d: number) => (d === 1 ? '1 day' : `${d} days`), thang: (t: number) => (t === 1 ? '1 month' : `${t} months`),
    moTep: 'Open file', moLink: 'Verification page', thieuTen: 'Enter the certificate name.', toTep: 'The file is larger than 10 MB.', loi: 'Not saved. Try again.', daCat: 'Saved.', on: 'Prepare for an outside certificate', onPhu: 'Courses and practice rooms on this site',
    aws: (n: number) => `Prepare with this course, ${n} lessons. The certification lasts 3 years.`, cka: (n: number) => `Prepare with the cluster administration course, ${n} lessons. The certification lasts 2 years.`, ielts: 'Five volumes from zero, with a computer-based mock test room.', jlpt: 'The Dekiru textbook, with a mock test at each stage.', jlptTen: 'JLPT N5 to N2',
  },
};
type G = (typeof CHU)[NN];
const MB10 = 10 * 1024 * 1024;

function han(c: ChungChiNgoai, nn: NN, g: G): { t: string; gap: boolean } {
  if (!c.ngayHetHan || c.conNgay == null) return { t: g.khongHan, gap: false };
  const n = ngay(`${c.ngayHetHan}T00:00:00Z`, nn);
  if (c.conNgay < 0) return { t: g.daHet(n), gap: true }; if (c.conNgay === 0) return { t: g.homNay(n), gap: true };
  return c.conNgay <= 183 ? { t: g.con(n, c.conNgay < 60 ? g.ngay(c.conNgay) : g.thang(Math.floor(c.conNgay / 30.4))), gap: true } : { t: g.han(n), gap: false };
}

export default function NgoaiCap({ dau, onThi, nn }: { dau: ChungChiNgoai[]; onThi: TongQuan['onThi']; nn: NN }) {
  const g = CHU[nn]; const [ds, setDs] = useState(dau); const [sua, setSua] = useState<number | null>(null); const [tin, setTin] = useState('');
  useEffect(() => { if (window.location.hash === '#ngoai') document.getElementById('ngoai')?.scrollIntoView(); }, []);
  const taiLai = async () => { try { setDs(await cnApi.ngoai()); } catch { /* giữ danh sách đang có */ } };
  const xong = async () => { setSua(null); setTin(g.daCat); await taiLai(); };
  const khoa = (s: string) => onThi.find((k) => k.slug === s); const aws = khoa('aws-devops-pro'); const cka = khoa('kubernetes-admin-cka');
  return (
    <>
      <section className="muc" id="ngoai"><header><h2>{g.h}</h2><p className="phu rong">{g.p}</p></header>
        <div className="vi2">
          {!ds.length && <p className="trong">{g.trong}</p>}
          {ds.map((c) => {
            const h = han(c, nn, g);
            return <div key={c.id} className="hangcc">
              <div className="dong"><div><h3>{c.ten}</h3>{(c.tep || c.duongDan) && <p className="lks">{c.tep && <a className="lk cham" href={tepNgoai(c.id)} target="_blank" rel="noopener">{g.moTep}</a>}{c.duongDan && <a className="lk cham" href={c.duongDan} target="_blank" rel="noopener noreferrer nofollow">{g.moLink}</a>}</p>}</div>
                <span className="phu">{c.noiCap ?? g.khongNoi}</span><span className={h.gap ? 'gap' : 'phu'}>{h.t}</span>
                <span className="nuts"><button type="button" className="nut" aria-expanded={sua === c.id} aria-label={`${g.sua}: ${c.ten}`} onClick={() => setSua(sua === c.id ? null : c.id)}>{g.sua}</button><NutCv co={c.trongCv} nn={nn} ten={c.ten} doi={async (co) => { const r = await cnApi.cvNgoai(c.id, co); setDs((x) => x.map((y) => (y.id === c.id ? { ...y, trongCv: r.trongCv } : y))); return r.trongCv; }} /></span></div>
              {sua === c.id && <Don c={c} nn={nn} g={g} xong={xong} huy={() => setSua(null)} />}
            </div>;
          })}
        </div>
        <Don key={`moi-${ds.length}`} nn={nn} g={g} xong={xong} />
        <p className="phu" role="status" style={{ minHeight: 24, marginTop: 8 }}>{tin}</p>
      </section>
      <section className="muc"><header><h2>{g.on}</h2><p className="phu">{g.onPhu}</p></header><div className="on">
        {aws && <Link href={`/courses/${aws.slug}`}><h3>{phan(aws.title, nn)}</h3><p className="phu">{g.aws(aws.soBai)}</p></Link>}
        {cka && <Link href={`/courses/${cka.slug}`}><h3>{phan(cka.title, nn)}</h3><p className="phu">{g.cka(cka.soBai)}</p></Link>}
        <Link href="/language/en/ielts"><h3>IELTS</h3><p className="phu">{g.ielts}</p></Link>
        <Link href="/language/ja/dekiru"><h3>{g.jlptTen}</h3><p className="phu">{g.jlpt}</p></Link>
      </div></section>
    </>
  );
}

function Don({ c, nn, g, xong, huy }: { c?: ChungChiNgoai; nn: NN; g: G; xong: () => Promise<void>; huy?: () => void }) {
  const [v, setV] = useState({ ten: c?.ten ?? '', noiCap: c?.noiCap ?? '', ngayCap: c?.ngayCap ?? '', ngayHetHan: c?.ngayHetHan ?? '', duongDan: c?.duongDan ?? '' });
  const [tep, setTep] = useState<File | null>(null); const [bo, setBo] = useState(false); const [loi, setLoi] = useState(''); const [ban, setBan] = useState(false); const [chac, setChac] = useState(false); const o = useRef<HTMLInputElement>(null);
  const go = (k: keyof typeof v) => ({ value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => { setV({ ...v, [k]: e.target.value }); setLoi(''); } });
  const chon = (f: File | null) => { if (o.current) o.current.value = ''; if (f && f.size > MB10) { setLoi(g.toTep); return; } setTep(f); setLoi(''); if (f) setBo(false); };
  const gui = async (e: FormEvent) => {
    e.preventDefault(); if (ban) return; if (!v.ten.trim()) { setLoi(g.thieuTen); return; }
    const f = new FormData(); for (const [k, x] of Object.entries(v)) f.append(k, x); if (bo) f.append('boTep', 'true'); if (tep) f.append('tep', tep);
    setBan(true); setLoi(''); try { await cnApi.luuNgoai(c?.id ?? null, f); if (!c) { setV({ ten: '', noiCap: '', ngayCap: '', ngayHetHan: '', duongDan: '' }); setTep(null); } await xong(); } catch (x) { setLoi(cauLoi(x, nn, g.loi)); } finally { setBan(false); }
  };
  const xoa = async () => { if (!chac) { setChac(true); return; } if (ban || !c) return; setBan(true); try { await cnApi.xoaNgoai(c.id); await xong(); } catch (x) { setLoi(cauLoi(x, nn, g.loi)); setBan(false); } };
  const tenTep = tep?.name ?? (!bo ? c?.tep?.ten : null); const id = `cc-${c?.id ?? 'moi'}`;
  return (
    <form className="them" onSubmit={gui} noValidate aria-label={c ? `${g.sua}: ${c.ten}` : g.cat}>
      <label>{g.ten}<input type="text" maxLength={200} placeholder={g.tenMau} {...go('ten')} aria-invalid={loi === g.thieuTen} aria-describedby={loi ? `${id}-loi` : undefined} /></label>
      <label>{g.noi}<input type="text" maxLength={200} placeholder={g.noiMau} {...go('noiCap')} /></label>
      <label>{g.het}<input type="date" min="1950-01-01" max="2150-12-31" {...go('ngayHetHan')} /></label>
      <label>{g.cap}<input type="date" min="1950-01-01" max="2150-12-31" {...go('ngayCap')} /></label>
      <label>{g.link}<input type="url" maxLength={500} placeholder={g.linkMau} {...go('duongDan')} /></label>
      <div className="otep"><span id={`${id}-tep`}>{g.tep}</span><input ref={o} type="file" hidden accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp" onChange={(e) => chon(e.target.files?.[0] ?? null)} />
        <div><button type="button" className="nut" aria-describedby={`${id}-tep`} onClick={() => o.current?.click()}>{tenTep ? g.doiTep : g.chonTep}</button>{tenTep && <><span className="tenTep">{tenTep}</span><button type="button" className="nut" onClick={() => { setTep(null); setBo(!!c?.tep); }}>{g.boTep}</button></>}</div></div>
      <div className="hangnut het"><button type="submit" className="nut chinh" disabled={ban}>{ban ? g.dangLuu : c ? g.luu : g.cat}</button>{huy && <button type="button" className="nut" onClick={huy}>{g.huy}</button>}{c && <button type="button" className="nut xoa" onClick={xoa}><span aria-live="polite">{chac ? g.chacXoa : g.xoa}</span></button>}</div>
      {loi && <p id={`${id}-loi`} role="alert" className="loi het">{loi}</p>}
    </form>
  );
}
