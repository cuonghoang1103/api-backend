import hashlib, http.client, json, os, urllib.error, urllib.request

MODEL = os.environ.get('LLM_MODEL', 'claude-haiku-5-5')

class ChuaCo(Exception):
    """Chế độ tập không có câu trả lời ghi sẵn cho đúng lời hỏi này."""

class TamThoi(Exception):
    """Nhà cung cấp bận, sập, hoặc trả lời quá lâu."""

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
    than = {'model': model, 'messages': [{'role': 'system', 'content': he_thong}, {'role': 'user', 'content': loi}]}
    yc = urllib.request.Request(os.environ['LLM_URL'], data=json.dumps(than).encode(),
                                headers={'Authorization': 'Bearer ' + os.environ['LLM_KHOA'], 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(yc, timeout=20) as r:
            o = json.loads(r.read())
    except urllib.error.HTTPError as loi_http:
        if loi_http.code == 429 or loi_http.code >= 500:
            raise TamThoi(f'HTTP {loi_http.code}')
        raise                                                      # sai khoá, sai yêu cầu: phải có người sửa
    except (OSError, http.client.HTTPException, ValueError) as loi_mang:   # mất mạng, hết giờ, trang báo lỗi không phải JSON
        raise TamThoi(type(loi_mang).__name__)
    return {'chu': o['choices'][0]['message']['content'], 'vao': o['usage']['prompt_tokens'], 'ra': o['usage']['completion_tokens']}

def hoi(he_thong, loi, model=MODEL):
    """Một cửa duy nhất tới mô hình. Trả về {'chu', 'vao', 'ra'}: câu trả lời, số token vào, số token ra."""
    return (that if os.environ.get('FDE_MO_HINH') == 'that' else ghi_san)(he_thong, loi, model)
