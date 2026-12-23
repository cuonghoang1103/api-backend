'use client';

/**
 * CUONGMINI: linh vật của cả web. Một con, một bản vẽ (hinhRobot.tsx), mọi trang dùng component này.
 *
 * Từ 24/12/2026 (chủ web: "mắt nó lồi ra rất xấu và có … trên đầu rất xấu"): bỏ mắt tròn và mọi thứ treo trên đầu. Đang nghĩ thì chống cằm,
 * mắt liếc lên, đèn chạy trên màn hình ngực; đang trả lời thì mắt cười và viết vào vở.
 *
 * NHẸ MÁY: lúc rảnh con robot ĐỨNG YÊN hoàn toàn (không vòng lặp nào), chỉ chớp mắt và thỉnh thoảng làm một việc nhỏ (dieuKhienRobot.ts).
 * Hoạt hình chỉ dùng transform và opacity, đặt trên thẻ span xếp lớp (không bao giờ trên phần tử trong svg), dừng khi khuất màn hình hoặc đổi tab, tắt hẳn khi máy đặt giảm chuyển động.
 * SVG nội tuyến, không ảnh, không Lottie: không có khoảnh khắc nào trống (so-loi.md 17/11).
 */
import { memo, useId } from 'react';
import './cuongMiniRobot.css';
import { useRobot } from './dieuKhienRobot';
import { DoCo, DoDau, TuyetVai, doCam, doNgu, nguThayTay, useDo, type DoRobot } from './doDoi';
import { Bao, Chan, Hinh, Kem, LapLanh, Lop, Mat, Mieng, Nguc, Phang, TaiNghe, TayVaDo, type DangRobot, type ViecRobot } from './hinhRobot';

/**
 * thuong: bình thường · nghi: chờ chữ đầu, chống cằm · noi: chữ đang chảy về, viết vào vở · vui: vừa xong, gật đầu rồi vẫy · vay: chào · mung: ăn mừng ·
 * nghe: chú ý · ngu: lâu không ai hỏi · boiRoi: hỏi lỗi · lo: lỗi nặng · matMang: mất mạng · buon: hết lượt hỏi trong ngày, pin cạn trên ngực.
 */
export type CamXucCuongMini = 'thuong' | 'nghi' | 'noi' | 'vui' | 'vay' | 'mung' | 'nghe' | 'ngu' | 'boiRoi' | 'lo' | 'matMang' | 'buon';

const CHOC = new Set<ViecRobot>(['nhot', 'nhay', 'doi', 'chong']);

export const CuongMiniRobot = memo(function CuongMiniRobot({ mood: mood0 = 'thuong', size = 64, hover = false, chopMat = true, className = '', title, tinh = false, choi, viecEp, dang, khung = 0, mu = false, do: doEp }: {
  mood?: CamXucCuongMini;
  /** Bề ngang (px). Cao ≈ 0,98 × ngang. */
  size?: number;
  /** Con trỏ đang ở trên nút chứa robot: vẫy tay. */
  hover?: boolean;
  chopMat?: boolean;
  className?: string;
  /** Có thì ảnh có nghĩa (role=img); không thì trang trí (aria-hidden). */
  title?: string;
  /** Đứng yên hẳn: avatar của các lượt cũ. */
  tinh?: boolean;
  /** Tự làm việc nhỏ lúc rảnh, nhìn theo chuột, bấm vào thì nhột. Mặc định: con từ 40px. */
  choi?: boolean;
  /** Ép một việc (trang giới thiệu, ảnh mẫu). */
  viecEp?: ViecRobot;
  /** Dáng tĩnh theo số khung: nơi gọi tự lo chuyển động, robot không tự làm gì. */
  dang?: DangRobot;
  khung?: number;
  /** Đội mũ Noel khi trang không ở mùa nào có đồ riêng. */
  mu?: boolean;
  /** Ép một món đồ, hoặc `null` để không đội gì. Bỏ trống = theo `<html data-do>`. */
  do?: DoRobot | null;
}) {
  const theoTrang = useDo(doEp); const doDang = theoTrang ?? (mu && doEp === undefined ? 'noel' : null);
  const u = `cmr${useId().replace(/:/g, '')}`; const yen = tinh || !!dang;
  const { ref, viec, nhay, liec, bam, su, phanXa } = useRobot({ bat: !yen, choi: !yen && !viecEp && (choi ?? size >= 40), chopMat, ranh: mood0 === 'thuong' && !hover });
  const bamVao = viec && CHOC.has(viec) ? viec : null;
  const v = dang ? null : viecEp ?? su ?? (mood0 === 'thuong' ? bamVao ?? phanXa ?? (hover ? 'vay' : viec) : null);
  /** Đang diễn chuyện vừa xảy ra thì mặt mũi theo chuyện đó, không theo trạng thái trả lời. */
  const mood: CamXucCuongMini = su && !dang ? 'thuong' : mood0;
  const h = { mood, viec: v, dang, khung }; const lung = dang === 'truot' && khung === 2; const M8 = 'var(--cmr-outline)';
  /** Không có lớp nào cử động ⇒ gộp mọi lớp vào một svg. Dáng theo khung cũng vậy: mỗi bước của một trò là vẽ lại cả con, một svg nhẹ hơn mười lớp nhiều lần. */
  const phang = !!dang || (tinh && !v && (mood === 'thuong' || mood === 'vui' || mood === 'vay'));
  /** Đứng rảnh thì cầm đồ của mùa; ngủ thì có kiểu ngủ của mùa. */
  const rongTay = !v && !dang && (mood === 'thuong' || mood === 'nghe'); const camGi = rongTay ? doCam(doDang) : null; const nguGi = !dang && (v === 'ngu' || (!v && mood === 'ngu')) ? doNgu(doDang) : null;
  const than = (
    <>
      {!dang && <Lop c="cmr-bong-chan"><ellipse cx="84" cy="158.5" rx="33" ry="4.6" fill={M8} opacity=".24" /></Lop>}
      <Bao c="cmr-lop cmr-ca">
        <Hinh>
          <defs>
            <linearGradient id={`${u}may`} x1="60" y1="8" x2="104" y2="112" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#b6c2ff" /><stop offset=".5" stopColor="#8f9ff7" /><stop offset="1" stopColor="#7384ef" /></linearGradient>
            <linearGradient id={`${u}man`} x1="60" y1="47" x2="100" y2="104" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#262f5e" /><stop offset="1" stopColor="#141937" /></linearGradient>
            <linearGradient id={`${u}than`} x1="70" y1="100" x2="98" y2="142" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#7c8cf6" /><stop offset="1" stopColor="#5a6ae4" /></linearGradient>
          </defs>
          <Chan dang={dang} khung={khung} /><rect x="50" y="101" width="68" height="42" rx="19" fill={`url(#${u}than)`} />{!lung && <rect x="61.5" y="110.5" width="45" height="21.5" rx="8.6" fill="#161b3a" />}
        </Hinh>
        <Nguc {...h} />
        <Bao c="cmr-lop cmr-dau" style={dang === 'hungTuyet' && khung < 2 ? { transform: `rotate(${khung ? -10 : -7}deg)` } : undefined}>
          <Hinh>
            <g fill={`url(#${u}may)`}><circle cx="50" cy="55" r="25" /><circle cx="84" cy="39" r="31" /><circle cx="118" cy="55" r="25" /><rect x="25" y="46" width="118" height="65" rx="31" /></g>
            <path d="M34 50 Q38 37 51 35.4 Q55 24 66 18.6" stroke="#dfe5ff" strokeWidth="5.4" strokeLinecap="round" fill="none" opacity=".75" />
            {!lung && <><rect x="35.5" y="46.5" width="97" height="58" rx="25" fill={`url(#${u}man)`} stroke={M8} strokeWidth="3" /><ellipse cx="48.5" cy="90.5" rx="6.4" ry="3.8" fill="#ff9db5" opacity=".3" /><ellipse cx="119.5" cy="90.5" rx="6.4" ry="3.8" fill="#ff9db5" opacity=".3" /></>}
          </Hinh>
          <Mat {...h} nhay={nhay} /><Mieng {...h} /><DoDau d={doDang} u={u} lung={lung} />{(v === 'taiNghe' || v === 'nhunNhay') && <TaiNghe />}
        </Bao>
        <DoCo d={doDang} lung={lung} tayCo={!!camGi} />
        {rongTay && camGi ? camGi : nguGi && nguThayTay(doDang) ? null : <TayVaDo {...h} />}
        {nguGi}
        <Kem mood={mood} viec={v} />
        {!v && !dang && doDang === 'noel' && (mood === 'thuong' || mood === 'ngu' || mood === 'buon') && <TuyetVai />}
      </Bao>
      {!dang && (mood === 'vui' || mood === 'mung' || v === 'nhay' || v === 'tuyet' || v === 'coVu' || v === 'nhayMat') && !tinh && <LapLanh />}
    </>
  );
  return (
    <span ref={ref} className={`cmr ${className}`} data-mood={dang ? undefined : mood} data-viec={v ?? undefined} data-liec={liec ?? undefined} data-tinh={yen || undefined} data-mac={doDang ?? undefined} style={{ width: size, height: Math.round(size * 0.98), ['--cmr-u' as string]: `${size / 168}px` }}
      onPointerDown={bam} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {phang ? <Phang.Provider value><svg viewBox="0 0 168 165" focusable="false" aria-hidden>{than}</svg></Phang.Provider> : than}
    </span>
  );
});

export default CuongMiniRobot;
