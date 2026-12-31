'use client';

/**
 * Góp ý bài học NGAY TRONG chat CuongMini (31/12/2026).
 *
 * Người dùng: "mình học từng khoá, thấy không hiểu ở đâu, ấn nút góp ý ở phần chat CuongMini để bạn sửa hay bổ sung".
 * Ghi vào đúng bảng của ô góp ý dưới bài (`course_suggestions`, `nhanh: true`) nên admin và danh sách dưới bài thấy
 * chung một chỗ. Khác ô dưới bài ở chỗ tự đem theo ngữ cảnh: câu vừa hỏi CuongMini, đoạn đang bôi đen, mốc video —
 * hiện rõ thành từng dòng bỏ được, vì góp ý là CÔNG KHAI.
 *
 * Hai vỏ gia sư (robot nổi, mục cuối bài) cùng dựng component này; `noi` quyết định vỏ nào mở form.
 */
import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, MessageSquareText, X } from 'lucide-react';
import { courseSuggestionsApi } from '@/lib/api';
import {
  CHU_GOP_Y_CHAT, GOP_Y_NOI_TOI_DA, LOAI_CHAT, SU_KIEN_GOP_Y_MOI, dinhDangMoc, ghepNoiDungGopY, type LoaiGopY,
} from '@/lib/gopYKhoa';
import { useGiaSuBaiStore, type NoiGiaSu } from '@/store/giaSuBaiStore';
import { useNgonNguGiaSu } from '@/components/academy/giaSu/chuGiaSu';
import '@/components/academy/giaSu/giaSu.css';

type KemTheo = { cauHoi?: string; trich?: string; moc?: { giay: number; track: 'VI' | 'EN' | 'YT' } };

export default function GopYTrongChat({ courseSlug, lessonId, noi }: { courseSlug: string; lessonId: number; noi: NoiGiaSu }) {
  const t = CHU_GOP_Y_CHAT[useNgonNguGiaSu()];
  const yeuCau = useGiaSuBaiStore((s) => s.gopY);
  const datGopY = useGiaSuBaiStore((s) => s.datGopY);
  const mo = yeuCau?.lessonId === lessonId && yeuCau.noi === noi ? yeuCau : null;

  const [loai, datLoai] = useState<LoaiGopY>('KHONG_HIEU');
  const [chu, datChu] = useState('');
  const [kem, datKem] = useState<KemTheo>({});
  const [dang, datDang] = useState(false);
  const [loi, datLoi] = useState('');
  const [xong, datXong] = useState(false);
  const oNhap = useRef<HTMLTextAreaElement>(null);

  // Mỗi lần mở: lấy ngữ cảnh một lần (mốc video là lúc bấm, không chạy theo video).
  useEffect(() => {
    if (!mo) return undefined;
    const v = useGiaSuBaiStore.getState().video;
    const giay = v?.lessonId === lessonId ? v.layGiay() : null;
    datKem({
      ...(mo.cauHoi ? { cauHoi: mo.cauHoi } : {}),
      ...(mo.trich ? { trich: mo.trich } : {}),
      ...(v && giay != null && giay >= 1 ? { moc: { giay: Math.floor(giay), track: v.track } } : {}),
    });
    datLoi(''); datXong(false);
    const h = window.setTimeout(() => oNhap.current?.focus({ preventScroll: true }), 30);
    return () => window.clearTimeout(h);
  }, [mo, lessonId]);

  /* Điện thoại: robot ở góc đứng trúng nút Gửi ⇒ nhường chỗ khi form đang mở (luật `cm-nhuong` trong cuongMiniRobot.css). */
  const dangMo = !!mo;
  useEffect(() => {
    if (!dangMo) return undefined;
    document.documentElement.classList.add('cm-nhuong');
    return () => document.documentElement.classList.remove('cm-nhuong');
  }, [dangMo]);

  useEffect(() => {
    if (!xong) return undefined;
    const h = window.setTimeout(() => datXong(false), 7000);
    return () => window.clearTimeout(h);
  }, [xong]);

  const guiDuoc = chu.trim().length >= 3 || !!kem.cauHoi || !!kem.trich || !!kem.moc;

  const gui = async () => {
    if (dang || !guiDuoc) return;
    datDang(true); datLoi('');
    try {
      const r = await courseSuggestionsApi.create(courseSlug, {
        vaiTro: 'HOC_VIEN', nhanh: true, lessonId, loai,
        noiDung: ghepNoiDungGopY(chu, kem),
        thoiDiemGiay: kem.moc?.giay ?? null,
        nguonVideo: kem.moc?.track ?? null,
      });
      window.dispatchEvent(new CustomEvent(SU_KIEN_GOP_Y_MOI, { detail: { lessonId, gopY: r.data.data } }));
      datChu(''); datXong(true); datGopY(null);
    } catch (e) {
      datLoi((e as { response?: { data?: { message?: string } } })?.response?.data?.message || t.loi);
    } finally { datDang(false); }
  };

  if (!mo) {
    return (
      <div className="gsb-gop-y-nut">
        {xong && <span role="status"><Check size={12} aria-hidden /> {t.xong}</span>}
        <button type="button" onClick={() => datGopY({ lessonId, noi })} title={t.nutTitle}>
          <MessageSquareText size={13} aria-hidden /> {t.nut}
        </button>
      </div>
    );
  }

  const dongKem: { khoa: keyof KemTheo; chu: string }[] = [
    ...(kem.trich ? [{ khoa: 'trich' as const, chu: `${t.trich}: “${kem.trich}”` }] : []),
    ...(kem.cauHoi ? [{ khoa: 'cauHoi' as const, chu: `${t.cauHoi}: “${kem.cauHoi}”` }] : []),
    ...(kem.moc ? [{ khoa: 'moc' as const, chu: `${t.moc} ${dinhDangMoc(kem.moc.giay)}` }] : []),
  ];

  return (
    <section className="gsb-gop-y" aria-label={t.tieuDe}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); datGopY(null); } }}>
      <div className="gsb-gop-y-dau">
        <b>{t.tieuDe}</b>
        <button type="button" className="gsb-nut-tron" onClick={() => datGopY(null)} aria-label={t.dong}><X size={14} /></button>
      </div>
      <div className="gsb-goi-y" role="group" aria-label={t.loaiNhan}>
        {LOAI_CHAT.map((l) => (
          <button key={l} type="button" aria-pressed={loai === l} onClick={() => datLoai(l)}>{t.loai[l]}</button>
        ))}
      </div>
      <textarea
        ref={oNhap} value={chu} rows={3} maxLength={GOP_Y_NOI_TOI_DA}
        onChange={(e) => datChu(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void gui(); }
        }}
        placeholder={t.goiY[loai]} aria-label={t.noiDung}
      />
      {dongKem.length > 0 && (
        <ul className="gsb-gop-y-kem">
          {dongKem.map((d) => (
            <li key={d.khoa}>
              <span>{d.chu}</span>
              <button type="button" onClick={() => datKem((c) => ({ ...c, [d.khoa]: undefined }))} aria-label={`${t.bo}: ${d.chu}`}><X size={12} /></button>
            </li>
          ))}
        </ul>
      )}
      {loi && <p className="gsb-gop-y-loi" role="alert">{loi}</p>}
      <div className="gsb-gop-y-cuoi">
        <span>{t.congKhai}</span>
        <button type="button" onClick={() => void gui()} disabled={dang || !guiDuoc}>
          {dang && <Loader2 size={13} className="animate-spin" />} {dang ? t.dangGui : t.gui}
        </button>
      </div>
    </section>
  );
}
