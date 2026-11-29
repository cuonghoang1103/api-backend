'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'next/navigation';
import { ChuaCoNgonNgu, KetThuc, KhungTrang, SanhVan, datNnTroChoi, type MoTaGame } from './Chung';
import {
  boTrungChu, laNnGame, taiKhoCau, taiKhoTu, useSoNho,
  type BoDe, type KetQuaVan, type LuaChon, type MucCoKhoa, type MucTroChoi, type NnGame,
} from './khung';

export type ManProps = { nn: NnGame; luaChon: LuaChon; de: MucCoKhoa[]; kho: MucCoKhoa[]; onXong: (kq: KetQuaVan) => void; onThoat: () => void };

/** Vỏ chung của một trò: sảnh → màn chơi → màn kết (bản web của `SanhGameCTL` + `KetThucVanCTL`). */
export default function TrangGame({ game, canh, Man }: { game: MoTaGame; canh: ReactNode; Man: (p: ManProps) => ReactNode }) {
  const code = String(useParams().code);
  const nn = laNnGame(code) ? code : null;
  const [kho, setKho] = useState<{ bo: BoDe[]; muc: MucCoKhoa[]; loi: string | null } | null>(null);
  const [van, setVan] = useState<{ so: number; luaChon: LuaChon; de: MucCoKhoa[] } | null>(null);
  const [kq, setKq] = useState<KetQuaVan | null>(null);
  const { phien } = useSoNho(nn);

  useEffect(() => {
    if (!nn) return;
    datNnTroChoi(nn);
    let con = true;
    setKho(null);
    if (game.loaiDe === 'cau') void taiKhoCau(nn).then((k) => { if (con) setKho({ bo: k.bo, muc: k.cau, loi: k.loi }); });
    else void taiKhoTu(nn).then((k) => { if (con) setKho({ bo: k.bo, muc: k.tu, loi: k.loi }); });
    return () => { con = false; };
  }, [nn, game.loaiDe]);
  // Sảnh dài hơn màn chơi — vào ván / ra màn kết phải kéo về đầu trang, không thì cảnh chơi nằm dưới thanh điều hướng.
  useEffect(() => { window.scrollTo({ top: 0 }); }, [van?.so, kq?.maVan]);

  if (!nn) return <ChuaCoNgonNgu code={code} />;
  const batDau = (l: LuaChon, d: MucCoKhoa[]) => {
    setKq(null);
    // Dekiru + chủ đề cùng có một từ ⇒ giữ một (khoá sổ nhớ theo chữ đã chung).
    setVan({ so: 1, luaChon: l, de: game.loaiDe === 'tu' ? boTrungChu(d as MucTroChoi[]) : d });
  };
  return (
    <KhungTrang code={code} tieuDe={game.ten} rong={!!van && !kq}>
      {!van && <SanhVan game={game} nn={nn} bo={kho?.bo ?? null} muc={kho?.muc ?? null} loi={kho?.loi} canh={canh} phien={phien} onBatDau={batDau} />}
      {van && !kq && (
        <Man key={van.so} nn={nn} luaChon={van.luaChon} de={van.de} kho={game.locDe(kho?.muc ?? [], nn, van.luaChon)}
          onXong={setKq} onThoat={() => setVan(null)} />
      )}
      {van && kq && (
        <KetThuc game={game} kq={kq} code={code}
          onChoiLai={() => { setKq(null); setVan((v) => (v ? { ...v, so: v.so + 1 } : v)); }}
          onVeSanh={() => { setKq(null); setVan(null); }} />
      )}
    </KhungTrang>
  );
}
