'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'next/navigation';
import { setDefaultVoice } from '@/components/sach-hoc/audio';
import { ChiCoNhat, KetThuc, KhungTrang, SanhVan, type MoTaGame } from './Chung';
import { taiDeDekiru, type KetQuaVan, type LuaChon, type MucTroChoi } from './khung';

type ManProps = { luaChon: LuaChon; de: MucTroChoi[]; onXong: (kq: KetQuaVan) => void; onThoat: () => void };

/** Vỏ chung của một trò: sảnh → màn chơi → màn kết (bản web của `SanhGameCTL` + `KetThucVanCTL`). */
export default function TrangGame({ game, canh, Man }: { game: MoTaGame; canh: ReactNode; Man: (p: ManProps) => ReactNode }) {
  const code = String(useParams().code);
  const [de, setDe] = useState<MucTroChoi[] | null>(null);
  const [van, setVan] = useState<{ so: number; luaChon: LuaChon; de: MucTroChoi[] } | null>(null);
  const [kq, setKq] = useState<KetQuaVan | null>(null);

  useEffect(() => { setDefaultVoice('ja-nu'); void taiDeDekiru().then(setDe); }, []);
  // Sảnh dài hơn màn chơi — vào ván / ra màn kết phải kéo về đầu trang, không thì cảnh chơi nằm dưới thanh điều hướng.
  useEffect(() => { window.scrollTo({ top: 0 }); }, [van?.so, kq?.maVan]);

  if (code !== 'ja') return <ChiCoNhat code={code} />;
  return (
    <KhungTrang code={code} tieuDe={game.ten} rong={!!van && !kq}>
      {!van && <SanhVan game={game} de={de} canh={canh} onBatDau={(l, d) => { setKq(null); setVan({ so: 1, luaChon: l, de: d }); }} />}
      {van && !kq && <Man key={van.so} luaChon={van.luaChon} de={van.de} onXong={setKq} onThoat={() => setVan(null)} />}
      {van && kq && (
        <KetThuc game={game} kq={kq} code={code}
          onChoiLai={() => { setKq(null); setVan((v) => (v ? { ...v, so: v.so + 1 } : v)); }}
          onVeSanh={() => { setKq(null); setVan(null); }} />
      )}
    </KhungTrang>
  );
}
