/**
 * Bảng điểm đường đua lưu NGAY TRÊN MÁY NGƯỜI CHƠI (localStorage).
 *
 * Trang này không có máy chủ điểm (`VITE_SERVER_URL` rỗng). Trước đây game cứ báo
 * "Server currently offline. Scores can't be saved." như thể đang trục trặc, và
 * chạy xong vòng đua thì chẳng có gì xảy ra. Nay mười thời gian tốt nhất được giữ
 * lại trên máy, giao diện nói rõ là chỉ trên máy này.
 *
 * Mỗi dòng giữ đúng dạng máy chủ gốc dùng: `[ tên 3 chữ, mã nước, mili giây ]`.
 */
export class LocalScores
{
    static KEY = 'circuitScores'
    static MAX = 10

    constructor()
    {
        this.items = this.read()
    }

    read()
    {
        try
        {
            const items = JSON.parse(localStorage.getItem(LocalScores.KEY))
            if(!Array.isArray(items))
                return []

            return items
                .filter((item) => Array.isArray(item) && /^[A-Z]{3}$/.test(item[0]) && typeof item[1] === 'string' && Number.isFinite(item[2]) && item[2] > 0)
                .sort((a, b) => a[2] - b[2])
                .slice(0, LocalScores.MAX)
        }
        catch(error)
        {
            return []
        }
    }

    insert(tag, countryCode, duration)
    {
        this.items = [ ...this.items, [ tag, countryCode, duration ] ]
            .sort((a, b) => a[2] - b[2])
            .slice(0, LocalScores.MAX)

        // Trình duyệt chặn lưu trữ thì điểm vẫn còn tới khi đóng trang
        try { localStorage.setItem(LocalScores.KEY, JSON.stringify(this.items)) }
        catch(error) {}

        return this.items
    }
}
