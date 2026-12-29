'use client';
/** Khối "CuongMini" trong Cài đặt (/settings/appearance#cuongmini): mọi thứ về nó nằm một chỗ. Hiện hay ẩn, tiếng nói, phụ đề, mức hoạt bát, lời nhắn (trang truyền vào), âm lượng, chọn giọng và nghe thử, ghi công giọng. "Không tiếng" chính là công tắc tắt, để không có hai trạng thái nói ngược nhau. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bot, Check, Play, VolumeX } from 'lucide-react';
import { SettingsCard, SettingsRow, Toggle } from '@/components/settings/primitives';
import { useDich } from '@/lib/useDich';
import { usePreferencesStore } from '@/store/preferencesStore';
import { AM_MAC_DINH, CAC_GIONG, CAC_PHU_DE, docGiong, NGUON_NANA, NGUON_MOCHI, NGUON_TRUNG, NGUON_VIET, TEN_GIONG, type GiongRobot, type PhuDe, type TenTieng } from './boTieng';
import { usePhuDe } from '../phanUng/usePhuDe';
import { ngheThu } from './phatTieng';
import { useTiengRobot } from './useTiengRobot';
import './tieng.css';

const THU: readonly TenTieng[] = ['chao', 'phanKhich', 'cuoiTit', 'xongBai'];
export default function CaiDatTieng({ dau, giua, cuoi }: { /** hàng đầu tiên */ dau?: ReactNode; /** ngay sau phụ đề */ giua?: ReactNode; /** cuối phần hàng, trước phần chọn giọng */ cuoi?: ReactNode }) {
  const tr = useDich(); const { bat, doi } = useTiengRobot(); const giong = docGiong(usePreferencesStore((s) => s.giongRobot)); const am = usePreferencesStore((s) => s.amRobot) ?? AM_MAC_DINH; const datGiong = usePreferencesStore((s) => s.setGiongRobot); const datAm = usePreferencesStore((s) => s.setAmRobot); const [dang, datDang] = useState<GiongRobot | null>(null); const [lan, datLan] = useState(0);
  const thu = (g: GiongRobot) => { datDang(g); void ngheThu(g, THU[lan % THU.length]); datLan((n) => n + 1); window.setTimeout(() => datDang((x) => (x === g ? null : x)), 900); };
  const chon = (g: GiongRobot | null) => { if (!g) { if (bat) doi(); return; } if (!bat) doi(); datGiong(g); thu(g); };
  const phuDe = usePhuDe(); const datPhuDe = usePreferencesStore((s) => s.setPhuDe); const TEN_PHU_DE: Record<PhuDe, string> = { vi: 'Tiếng Việt', en: 'English', tat: tr('Tắt', 'Off') }; const nhanPhuDe = tr('Phụ đề trên đầu CuongMini', "Subtitles above CuongMini's head"); const nhanTieng = tr('Tiếng nói', 'Voice');
  /* Tới từ khung chat (#cuongmini): trang này hiện sau khi nạp tài khoản nên trình duyệt không tự cuộn kịp. */ const khoi = useRef<HTMLDivElement>(null); useEffect(() => { if (window.location.hash !== '#cuongmini') return; const h = window.setTimeout(() => khoi.current?.scrollIntoView({ block: 'start' }), 60); return () => window.clearTimeout(h); }, []);
  return (
    <div id="cuongmini" ref={khoi} className="cm-khoi">
    <SettingsCard title="CuongMini" description={tr('Bạn nhỏ ở góc màn hình: nó có mặt không, có nói không, chữ hiện tiếng gì, nghịch tới đâu.', 'The little friend in the corner: whether it shows up, talks, which language its words appear in, and how playful it is.')} icon={<Bot className="h-4 w-4" />}>
      {dau}
      <SettingsRow label={nhanTieng} description={tr('Nói khi bạn làm đúng, xong bài hay bấm vào nó. Tự im khi bạn xem video, nghe nhạc, thu âm, làm bài thi. Từ 22 giờ đêm tới 6 giờ sáng thì nhỏ còn một nửa.', 'Speaks when you get something right, finish a lesson or tap it. Silent while you watch a video, play music, record or take an exam. Half as loud from 10 pm to 6 am.')} control={<Toggle checked={bat} onChange={doi} label={nhanTieng} />} />
      <SettingsRow label={nhanPhuDe} description={tr('Nghĩa của câu nó đang nói. Không theo ngôn ngữ của giao diện.', 'What its words mean. Independent of the interface language.')} control={<span className="cm-muc" role="radiogroup" aria-label={nhanPhuDe}>{CAC_PHU_DE.map((x) => <label key={x} lang={x === 'tat' ? undefined : x} data-chon={x === phuDe || undefined}><input type="radio" name="cm-phu-de" checked={x === phuDe} onChange={() => datPhuDe(x)} />{TEN_PHU_DE[x]}</label>)}</span>} />
      {giua}
      {cuoi}
      <SettingsRow label={tr('Âm lượng', 'Volume')} control={<span className="cm-am"><input type="range" min={0} max={100} step={5} value={Math.round(am * 100)} disabled={!bat} data-im aria-label={tr('Âm lượng giọng CuongMini', 'CuongMini volume')} onChange={(e) => datAm(Number(e.target.value) / 100)} onPointerUp={() => { if (bat) void ngheThu(giong, 'cuoiTit'); }} /><output>{Math.round(am * 100)}%</output></span>} />
      <fieldset className="cm-giong">
        <legend>{tr('Chọn giọng', 'Choose a voice')}</legend>
        {CAC_GIONG.map((g) => { const [ngon, mo] = tr(TEN_GIONG[g].vi.join('|'), TEN_GIONG[g].en.join('|')).split('|'); const co = bat && giong === g; return (
          <div key={g} className="cm-giong-dong" data-chon={co || undefined}>
            <label><input type="radio" name="cm-giong" checked={co} onChange={() => chon(g)} data-im /><span className="cm-giong-dau" aria-hidden>{co && <Check size={14} />}</span><span><b>{ngon}</b><small>{mo}</small></span></label>
            <button type="button" data-im onClick={() => thu(g)} data-dang={dang === g || undefined} aria-label={tr(`Nghe thử ${ngon.toLowerCase()}, ${mo.toLowerCase()}`, `Preview ${ngon}, ${mo.toLowerCase()}`)}><Play size={14} aria-hidden />{tr('Nghe thử', 'Preview')}</button>
          </div>); })}
        <div className="cm-giong-dong" data-chon={!bat || undefined}><label><input type="radio" name="cm-giong" checked={!bat} onChange={() => chon(null)} data-im /><span className="cm-giong-dau" aria-hidden>{!bat && <Check size={14} />}</span><span><b>{tr('Không tiếng', 'No sound')}</b><small>{tr('Chỉ diễn, không kêu', 'Moves only, no sound')}</small></span></label><VolumeX size={16} aria-hidden className="cm-giong-im" /></div>
      </fieldset>
      <p className="cm-nguon">{tr('Giọng bạn chọn dùng ở mọi trang. Riêng trong khoá ngoại ngữ, CuongMini nói đúng thứ tiếng bạn đang học. Giọng tiếng Trung chất robot chỉ kêu cảm thán, chưa nói cả câu.', 'The voice you pick is used on every page. Inside a language course, CuongMini speaks the language you are learning. The robotic Chinese voice only does short exclamations for now.')}</p>
      <p className="cm-nguon">{tr('Giọng Nhật', 'Japanese voice')}: <span lang="ja">{NGUON_NANA}</span>. {tr('Giọng Trung', 'Chinese voice')}: {NGUON_TRUNG}. {tr('Giọng Anh', 'English voice')}: {NGUON_MOCHI}. {tr('Giọng Việt', 'Vietnamese voice')}: {NGUON_VIET}.</p>
    </SettingsCard>
    </div>
  );
}
