/**
 * Gói Python GHIM (phiên bản + sha256) cho venv riêng của app — dữ liệu ở `resources/python-khoa/<gói>.txt`
 * (+ `<gói>.nguon.txt` cho gói chỉ có mã nguồn), sinh bằng `scripts/khoa-pip.py`.
 *
 * Cài: pip.txt (nâng pip đã ghim) → `<gói>.txt` chỉ wheel → `<gói>.nguon.txt` dựng không cô lập bằng setuptools / torch
 * vừa cài. Mọi bước `--require-hashes --no-deps`: pip không tự giải thêm gói nào, tệp tải về lệch sha256 ⇒ dừng TRƯỚC
 * khi cài (không để lại nửa vời).
 */

export const TEP_PIP = 'pip.txt';

/** Danh sách lệnh pip (không kèm `-m pip`) để cài một gói từ các tệp khoá đã chép ra đĩa thật. */
export function lenhCaiKhoa(tep: { pip: string; banDung: string; nguon?: string | null }): string[][] {
  const chung = ['install', '--require-hashes', '--no-deps'];
  return [
    [...chung, '-r', tep.pip],
    [...chung, '--only-binary', ':all:', '-r', tep.banDung],
    ...(tep.nguon ? [[...chung, '--no-build-isolation', '-r', tep.nguon]] : []),
  ];
}

/** Tên gói (chuẩn hoá) có trong một tệp khoá. */
export function tenTrongKhoa(van: string): string[] {
  return van.split('\n')
    .filter((d) => d.trim() && !d.startsWith('#') && !/^\s/.test(d))
    .map((d) => d.split('==')[0].trim().toLowerCase().replace(/_/g, '-'));
}

/**
 * Chỗ chạy pip: thư mục làm việc, bộ nhớ đệm (và pycache — nằm cạnh gói trong venv) đều NẰM TRONG userData — không bao giờ trong bundle app,
 * /Applications hay ~/Library/Caches dùng chung (pip không có lý do gì chạm vào tệp ngoài userData).
 */
export function moiTruongPip(userData: string, venv: string, env: Record<string, string | undefined>): { cwd: string; env: Record<string, string | undefined> } {
  const ngoai = Object.fromEntries(Object.entries(env).filter(([k]) => !/^(PIP_|PYTHONPATH$|PYTHONHOME$|PYTHONUSERBASE$|VIRTUAL_ENV$)/.test(k)));
  return {
    cwd: venv,
    env: {
      ...ngoai,
      PIP_CACHE_DIR: `${userData}/pip-cache`,
      PYTHONNOUSERSITE: '1',
      PIP_NO_INPUT: '1',
      SAM2_BUILD_CUDA: '0',
    },
  };
}

/** Đuôi log pip ⇒ câu tiếng Việt dễ hiểu (null = không nhận ra, để nguyên). */
export function loiPipDeHieu(duoi: string): string | null {
  if (/DO NOT MATCH THE HASHES|hashes? (?:do not|don't) match/i.test(duoi)) {
    const goi = /^\s*(\S+?)(?:==\S+)? from https?:\/\/\S+/m.exec(duoi)?.[1];
    return `Gói Python${goi ? ` ${goi}` : ''} tải về KHÔNG khớp mã sha256 đã ghim trong app nên app không cài gì. Có thể mạng / proxy làm hỏng tệp, hoặc máy chủ gói đã đổi tệp. Thử cài lại sau; vẫn lỗi thì báo người làm app.`;
  }
  if (/Hashes are required in --require-hashes mode|have a --hash option/i.test(duoi)) {
    return 'Danh sách gói ghim của app thiếu mã sha256 cho một phụ thuộc nên app không cài gói chưa ghim. Đây là lỗi của bản app; báo người làm app.';
  }
  if (/NewConnectionError|Failed to establish a new connection|nodename nor servname|Name or service not known|Temporary failure in name resolution|Could not fetch URL|Max retries exceeded|ConnectTimeout|ReadTimeout|Network is unreachable/i.test(duoi)) {
    return 'Không có mạng hoặc không tới được máy chủ gói Python (pypi.org). Kiểm tra Internet rồi bấm cài lại; gói đã tải xong được giữ trong bộ nhớ đệm của pip.';
  }
  if (/No space left on device|ENOSPC/i.test(duoi)) return 'Ổ đĩa đầy, giải phóng dung lượng rồi cài lại.';
  if (/No matching distribution|Could not find a version that satisfies/i.test(duoi)) {
    return 'Không có bản dựng sẵn của gói cho máy / Python này (cần Mac chip Apple và Python 3.10–3.13).';
  }
  return null;
}
