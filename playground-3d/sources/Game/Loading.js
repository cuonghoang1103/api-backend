/**
 * Cầu nối giữa game và màn chào viết thẳng trong `index.html`.
 *
 * Hai bên nói chuyện bằng sự kiện trên `window`, không bên nào giữ biến của bên
 * kia: game báo `playground:loading`, màn chào báo `playground:enter`.
 *
 * Phần trăm là số THẬT: 0–80 theo số tệp đã về, 80–92 theo số bước dựng thế giới,
 * 92–100 là chờ shader của khung hình đầu.
 */
export class Loading
{
    constructor()
    {
        this.progress = 0
        this.playable = false
        this.ready = false

        this.entered = new Promise((resolve) =>
        {
            if(/skip/i.test(location.hash))
                return resolve()

            window.addEventListener('playground:enter', () => resolve(), { once: true })
        })
    }

    update(progress)
    {
        // Chỉ tiến, không lùi
        this.progress = Math.max(this.progress, Math.min(progress, 1))
        this.send({})
    }

    /** Thế giới đã dựng xong — hiện nút Play dù shader còn đang hoàn tất. */
    setPlayable()
    {
        this.playable = true
        this.send({})
    }

    /** Bấm Play là vào ngay. */
    setReady()
    {
        this.ready = true
        this.update(1)
    }

    /** Màn chào tan đi, trả bàn phím cho game. */
    open()
    {
        this.send({ open: true })
    }

    fail(error)
    {
        console.error('Loading >', error)
        this.send({ failed: true })
    }

    send(extra)
    {
        window.dispatchEvent(new CustomEvent('playground:loading', {
            detail: { progress: this.progress, playable: this.playable, ready: this.ready, ...extra }
        }))
    }
}
