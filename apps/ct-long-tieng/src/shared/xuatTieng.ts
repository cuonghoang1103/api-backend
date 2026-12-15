/**
 * XUẤT CHỈ TIẾNG (I6b — podcast / âm thanh): cùng chuỗi trộn tiếng + chuẩn LUFS + chặn đỉnh như bản xuất video
 * (`dungLenhXuat` với `chiTieng`), chỉ khác đầu ra: m4a (AAC), mp3 (khi ffmpeg có libmp3lame — kiểm lúc chạy), wav.
 */

export type DinhDangTieng = 'm4a' | 'mp3' | 'wav';

export const DINH_DANG_TIENG: Record<DinhDangTieng, { ten: string; duoi: string; boMaHoa: string; doiSo: string[]; goiY: string }> = {
  m4a: { ten: 'M4A (AAC)', duoi: 'm4a', boMaHoa: 'aac', doiSo: ['-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-f', 'ipod'], goiY: 'Gọn, nghe được mọi nơi (Apple Podcasts, Spotify, YouTube Music).' },
  mp3: { ten: 'MP3', duoi: 'mp3', boMaHoa: 'libmp3lame', doiSo: ['-c:a', 'libmp3lame', '-b:a', '192k', '-f', 'mp3'], goiY: 'Phổ biến nhất cho podcast RSS.' },
  wav: { ten: 'WAV', duoi: 'wav', boMaHoa: 'pcm_s16le', doiSo: ['-c:a', 'pcm_s16le', '-f', 'wav'], goiY: 'Không nén (16-bit 48 kHz) — để dựng tiếp ở app khác.' },
};

export const laDinhDangTieng = (v: unknown): v is DinhDangTieng => typeof v === 'string' && v in DINH_DANG_TIENG;

/** Định dạng ffmpeg này xuất được, đọc từ `ffmpeg -encoders`. */
export function dinhDangTuBoMaHoa(stdout: string): DinhDangTieng[] {
  return (Object.keys(DINH_DANG_TIENG) as DinhDangTieng[]).filter((k) => new RegExp(`\\b${DINH_DANG_TIENG[k].boMaHoa}\\b`).test(stdout));
}

/** Tệp bản xuất chỉ tiếng (không mở được bằng trình xem video / soát bản xuất). */
export const laTepTieng = (ten: string | null | undefined): boolean => /\.(m4a|mp3|wav)$/i.test(ten ?? '');

/** Preset `mo_xuat` cho bản chỉ tiếng. */
export const PRESET_TIENG = 'am_thanh';
