import hashlib, http.client, json, os, urllib.error, urllib.request
from datetime import date

MODEL = os.environ.get('LLM_MODEL', 'claude-haiku-5-5')
DONG_MOI_LAN = float(os.environ.get('LLM_DONG_MOI_LAN', '12'))      # xin trước cho mỗi lần hỏi; mô hình lớn thì đặt 130 (bài 5.5)

class ChuaCo(Exception):
    """Chế độ tập không có câu trả lời ghi sẵn cho đúng lời hỏi này."""

class TamThoi(Exception):
    """Nhà cung cấp bận, sập, trả lời quá lâu, hoặc trả lời thiếu phần cần đọc."""

class TuChoi(Exception):
    """Riêng câu này bị từ chối, ví dụ dài quá. Hỏi lại cũng vậy."""

class SaiKhoa(Exception):
    """Không câu nào hỏi được cả: phải có người sửa."""

def khoa(he_thong, loi):
    return hashlib.sha256((he_thong + '\n---\n' + loi).encode()).hexdigest()[:16]

def ghi_san(he_thong, loi, model):
    with open('cau-ghi-san.json', encoding='utf-8') as f:
        kho = json.load(f)['tra_loi'].get(model, {})
    k = khoa(he_thong, loi)
    if k not in kho:
        raise ChuaCo(f'Chưa có câu ghi sẵn ({k}). Bạn đã đổi lời hỏi? Dán lời hỏi vào CuongMini, hoặc dùng FDE_MO_HINH=that.')
    return kho[k]

def that(he_thong, loi, model):
    """Kiểu lời gọi mà nhiều nhà cung cấp và cả mô hình chạy trong nhà đều hiểu: POST …/chat/completions"""
    than = {'model': model, 'messages': [{'role': 'system', 'content': he_thong}, {'role': 'user', 'content': loi}],
            'max_completion_tokens': 3000}                          # trần cho một câu; phần "nghĩ" cũng tính vào đây
    yc = urllib.request.Request(os.environ['LLM_URL'], data=json.dumps(than).encode(),
                                headers={'Authorization': 'Bearer ' + os.environ['LLM_KHOA'].strip(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(yc, timeout=20) as r:
            o = json.loads(r.read())
    except urllib.error.HTTPError as loi_http:
        loai = TamThoi if loi_http.code == 429 or loi_http.code >= 500 else SaiKhoa if loi_http.code in (401, 403) else TuChoi
        raise loai(f'HTTP {loi_http.code}') from None
    except (OSError, http.client.HTTPException, ValueError) as loi_mang:   # mất mạng, hết giờ, trang báo lỗi không phải JSON
        raise TamThoi(type(loi_mang).__name__) from None            # from None: lỗi gốc có khi in cả khoá ra màn hình
    try:
        return {'chu': o['choices'][0]['message']['content'] or '', 'vao': o['usage']['prompt_tokens'], 'ra': o['usage']['completion_tokens']}
    except (KeyError, IndexError, TypeError):
        raise TamThoi('câu trả lời thiếu phần cần đọc') from None

hong_lien, thoi_hoi = 0, None

def hoi(he_thong, loi, model=MODEL):
    """Một cửa duy nhất tới mô hình. Trả về {'chu', 'vao', 'ra'}: câu trả lời, số token vào, số token ra."""
    global hong_lien, thoi_hoi
    if os.environ.get('FDE_MO_HINH') != 'that':
        return ghi_san(he_thong, loi, model)
    if thoi_hoi:
        raise thoi_hoi                                             # đã biết là không được: khỏi gọi, khỏi chờ
    import han_muc                                                 # tệp của bài 5.5; chưa có nó thì chưa được tiêu tiền
    han_muc.xin(DONG_MOI_LAN, date.today().isoformat())
    try:
        ra = that(he_thong, loi, model)
    except SaiKhoa as loi_khoa:
        thoi_hoi = loi_khoa
        raise
    except TamThoi:
        hong_lien += 1
        if hong_lien >= 3:
            thoi_hoi = TamThoi('thôi hỏi sau ba lần hỏng liền')
        raise
    hong_lien = 0
    return ra
