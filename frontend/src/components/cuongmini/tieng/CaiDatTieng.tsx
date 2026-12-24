'use client';
/** Cài đặt giọng CuongMini: bật tắt, to nhỏ, chọn giọng và nghe thử. "Không tiếng" chính là công tắc tắt, để không có hai trạng thái nói ngược nhau. */
import { useState } from 'react';
import { AudioLines, Check, Play, VolumeX } from 'lucide-react';
import { SettingsCard, SettingsRow, Toggle } from '@/components/settings/primitives';
import { useDich } from '@/lib/useDich';
import { usePreferencesStore } from '@/store/preferencesStore';
import { AM_MAC_DINH, CAC_GIONG, docGiong, NGUON_NANA, NGUON_MOCHI, NGUON_TRUNG, NGUON_VIET, TEN_GIONG, type GiongRobot, type TenTieng } from './boTieng';
import { ngheThu } from './phatTieng';
import { useTiengRobot } from './useTiengRobot';
import './tieng.css';

const THU: readonly TenTieng[] = ['chao', 'phanKhich', 'cuoiTit', 'xongBai'];
export default function CaiDatTieng() {
  const tr = useDich(); const { bat, doi } = useTiengRobot(); const giong = docGiong(usePreferencesStore((s) => s.giongRobot)); const am = usePreferencesStore((s) => s.amRobot) ?? AM_MAC_DINH; const datGiong = usePreferencesStore((s) => s.setGiongRobot); const datAm = usePreferencesStore((s) => s.setAmRobot); const [dang, datDang] = useState<GiongRobot | null>(null); const [lan, datLan] = useState(0);
  const thu = (g: GiongRobot) => { datDang(g); void ngheThu(g, THU[lan % THU.length]); datLan((n) => n + 1); window.setTimeout(() => datDang((x) => (x === g ? null : x)), 900); };
  const chon = (g: GiongRobot | null) => { if (!g) { if (bat) doi(); return; } if (!bat) doi(); datGiong(g); thu(g); };
  const ten = tr('Giọng của CuongMini', "CuongMini's voice");
  return (
    <SettingsCard title={ten} description={tr('CuongMini kêu một tiếng ngắn khi bạn bấm vào nó, trả lời đúng, xong bài hay cảm ơn nó. Lúc nó tự chơi một mình thì im.', 'CuongMini makes a short sound when you tap it, get an answer right, finish a lesson or thank it. It stays quiet while it plays on its own.')} icon={<AudioLines className="h-4 w-4" />}>
      <SettingsRow label={tr('Cho CuongMini lên tiếng', 'Let CuongMini make sounds')} description={tr('Tự im khi bạn xem video, nghe nhạc, thu âm, làm bài thi. Từ 22 giờ đêm tới 6 giờ sáng thì nhỏ còn một nửa.', 'Silent while you watch a video, play music, record or take an exam. Half as loud from 10 pm to 6 am.')} control={<Toggle checked={bat} onChange={doi} label={tr('Cho CuongMini lên tiếng', 'Let CuongMini make sounds')} />} />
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
      <p className="cm-nguon">{tr('Ở khoá tiếng Anh, Nhật, Trung thì CuongMini kêu bằng đúng tiếng đó.', 'In the English, Japanese and Chinese courses CuongMini uses that language.')}</p>
      <p className="cm-nguon">{tr('Giọng Nhật', 'Japanese voice')}: <span lang="ja">{NGUON_NANA}</span>. {tr('Giọng Trung', 'Chinese voice')}: {NGUON_TRUNG}. {tr('Giọng Anh', 'English voice')}: {NGUON_MOCHI}. {tr('Giọng Việt', 'Vietnamese voice')}: {NGUON_VIET}.</p>
    </SettingsCard>
  );
}
