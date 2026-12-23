import os, stat, tempfile

def doc(ten, thu_muc='bi-mat'):
    """Đọc lại từ tệp mỗi lần cần, nên anh Khoa đổi khoá mà không phải khởi động lại gì."""
    duong = os.path.join(thu_muc, ten)
    if os.name == 'posix' and os.stat(duong).st_mode & (stat.S_IRWXG | stat.S_IRWXO):
        raise SystemExit(f'{ten}: người khác trên máy này cũng đọc được. Gõ: chmod 600 {duong}')
    with open(duong, encoding='utf-8') as f:
        return f.read().strip()

if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tam:
        with open(f'{tam}/llm.txt', 'w') as f:
            f.write('khoa-gia-de-tap-123\n')
        for quyen in (0o644, 0o600):
            os.chmod(f'{tam}/llm.txt', quyen)
            try:
                print(f'{quyen:o}: đọc được, {len(doc("llm.txt", tam))} ký tự (không bao giờ in chính nó ra)')
            except SystemExit as loi:
                print(f'{quyen:o}:', str(loi).replace(tam, 'bi-mat'))
