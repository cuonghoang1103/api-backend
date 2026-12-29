/**
 * Nhường trình duyệt giữa các lát việc.
 *  · `nextTask`  — nhường nhanh, dùng lúc màn chào còn che cảnh.
 *  · `nextFrame` — nhường trọn một khung hình, dùng khi người chơi đang lái.
 *    Tab ẩn thì `requestAnimationFrame` đứng yên, nên có thêm hẹn giờ dự phòng.
 */
const channel = new MessageChannel()
const waiting = []
channel.port1.onmessage = () => waiting.shift()?.()

export const nextTask = () => new Promise((resolve) =>
{
    waiting.push(resolve)
    channel.port2.postMessage(null)
})

export const nextFrame = () => new Promise((resolve) =>
{
    let called = false
    const done = () =>
    {
        if(called)
            return
        called = true
        clearTimeout(timer)
        resolve()
    }
    const timer = setTimeout(done, 250)
    requestAnimationFrame(done)
})

/**
 * Chạy một generator theo lát: hết `getBudget()` ms thì `rest()` rồi chạy tiếp.
 */
export const runSlices = async (generator, getBudget, rest) =>
{
    let start = performance.now()
    let step = generator.next()

    while(!step.done)
    {
        if(performance.now() - start >= getBudget())
        {
            await rest()
            start = performance.now()
        }

        step = generator.next()
    }

    return step.value
}
