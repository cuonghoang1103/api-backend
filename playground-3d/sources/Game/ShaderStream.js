import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

/**
 * RÓT SHADER THEO KHUNG HÌNH — thay cho `PreRenderer` (29/12/2026).
 *
 * CHUYỆN CŨ: `PreRenderer` vẽ cả thế giới vào một cube camera 32px "để dựng sẵn
 * shader". Nhưng khoá đệm pipeline của WebGPU gồm cả ĐỊNH DẠNG MÀU và SỐ MẪU
 * khử răng cưa: cube camera là rgba8 / 1 mẫu, còn lượt vẽ thật (`pass()` của hậu
 * kỳ) là rgba16float / 4 mẫu. Mọi pipeline màu dựng sẵn vì thế KHÔNG BAO GIỜ
 * được dùng tới; tới khung thật đầu tiên three dựng lại y chừng đó bằng
 * `createRenderPipeline` (bản đồng bộ), và tiến trình GPU của trình duyệt đứng
 * hình cho tới khi biên dịch xong hết. JS thì rảnh, nên nhìn từ trong trang
 * không thấy tác vụ dài nào — chỉ thấy màn hình 1 khung/giây suốt cả phút.
 *
 * CÁCH LÀM Ở ĐÂY: chen vào đúng chỗ three vẽ từng vật thể trong LƯỢT VẼ THẬT.
 *  · vật nào chưa có shader thì dựng dần, mỗi khung một ít (ngân sách ms);
 *  · pipeline tạo bằng bản BẤT ĐỒNG BỘ, chưa xong thì khung này bỏ qua vật đó;
 *  · thứ đang trong khung hình làm trước, phần còn lại của thế giới làm nền
 *    trong lúc chơi (`queueScene`).
 *
 * ⚠️ Chạm vào nội bộ three r183 (`_renderObjectDirect`, `_renderObjects`,
 *    `_objects`, `_nodes`, `_pipelines`…). Nâng three thì đối chiếu lại hai hàm
 *    đó trong `three/src/renderers/common/Renderer.js` trước.
 */
export class ShaderStream
{
    static PENDING = 1
    static READY = 2

    constructor()
    {
        this.game = Game.getInstance()
        this.renderer = this.game.rendering.renderer
        this.scene = this.game.scene

        const cores = navigator.hardwareConcurrency || 4

        // `boot`: màn chào còn che kín cảnh ⇒ làm hết sức. `play`: nhường khung hình.
        this.modes = {
            boot: { budget: 40, inFlight: Math.max(8, cores * 2) },
            // Vòng sáng mở màn đang lan ra, còn che phần xa: vẫn được làm nhiều hơn lúc chơi
            reveal: { budget: 12, inFlight: Math.max(6, cores) },
            play: { budget: 5, inFlight: Math.max(2, Math.min(6, cores >> 1)) }
        }
        this.mode = this.modes.boot

        this.budget = this.mode.budget
        this.spent = 0
        this.inFlight = 0
        this.pending = 0            // vật trong khung hình còn thiếu shader, khung này
        this.pendingNear = 0        // phần nằm quanh `focus`
        this.deferred = 0           // vật trong khung hình chưa tới lượt, khung này
        this.nearLast = Infinity
        this.focus = null           // { position, radius } — làm vùng này trước
        this.inFrame = false        // đang ở giữa `postProcessing.render()`
        this.entered = false        // đã vào chơi: từ đây không bao giờ bỏ khung hậu kỳ
        this.prepareOnly = false
        this.warming = false        // có được làm nền phần ngoài khung hình không
        this.known = new WeakSet()
        this.frozen = new WeakSet()
        this.sphere = new THREE.Sphere()
        this.queues = { main: [], shadow: [] }
        this.waiters = []
        this.promises = []

        this.setHooks()
    }

    setHooks()
    {
        const renderer = this.renderer
        const drawDirect = renderer._renderObjectDirect
        const renderObjects = renderer._renderObjects

        renderer._renderObjectDirect = (object, material, scene, camera, lightsNode, group, clippingContext, passId) =>
        {
            // Nhiễu, bản đồ… chỉ vẽ MỘT lần nên không được bỏ khung nào: để nguyên như
            // cũ. Hậu kỳ thì vẽ lại mỗi khung, trong lúc màn chào còn che được phép
            // bỏ vài khung: dựng bất đồng bộ, không thì GPU đứng gần hai giây.
            if(scene !== this.scene && !(this.inFrame && this.mode === this.modes.boot && !this.entered))
                return drawDirect.call(renderer, object, material, scene, camera, lightsNode, group, clippingContext, passId)

            this.draw(object, material, scene, camera, lightsNode, group, clippingContext, passId)
        }

        /**
         * Ma trận của `InstancedMesh` nhỏ được three nhét vào uniform buffer TÊN
         * RIÊNG (`NodeBuffer_<số thứ tự>`) kèm số lượng ghi cứng trong WGSL ⇒ mỗi
         * cụm vật giống nhau lại ra một chương trình shader khác nhau. Khai trần
         * uniform buffer bằng 0 thì mọi cụm đi đường thuộc tính đỉnh (đường three
         * vẫn dùng cho cụm trên 1.000 vật) ⇒ WGSL trùng nhau, dùng chung pipeline.
         */
        const backend = renderer.backend
        if(backend.isWebGPUBackend)
        {
            const createNodeBuilder = backend.createNodeBuilder
            backend.createNodeBuilder = (...parameters) =>
            {
                const builder = createNodeBuilder.apply(backend, parameters)
                builder.getUniformBufferLimit = () => 0
                return builder
            }
        }

        renderer._renderObjects = (renderList, camera, scene, lightsNode, passId = null) =>
        {
            // Lượt lồng bên trong (bóng đổ) luôn là lượt vẽ thật, kể cả khi nó
            // được gọi trong lúc đang làm nền
            const prepareOnly = this.prepareOnly
            this.prepareOnly = false

            this.freezeShadowMaterial(scene.overrideMaterial)
            renderObjects.call(renderer, renderList, camera, scene, lightsNode, passId)
            this.prepareOnly = prepareOnly

            if(this.warming && scene === this.scene && renderList.length > 0 && passId === null)
                this.warm(camera, lightsNode, renderList[0].clippingContext)
        }
    }

    /**
     * Lượt bóng đổ dùng MỘT vật liệu chung cho mọi vật. three gán lại `alphaTest`
     * của nó trước từng vật; lá cây (> 0) xen với vật thường (0) là `version` tăng
     * liên tục ⇒ khung nào cũng tính lại khoá đệm cho TỪNG vật đổ bóng (đo được
     * 2,4 ms trên 10 ms JS mỗi khung). Khoá ấy vốn không đổi theo vật, nên giữ
     * `version` đứng yên.
     */
    freezeShadowMaterial(material)
    {
        if(!material?.isShadowPassMaterial || this.frozen.has(material))
            return

        this.frozen.add(material)
        const version = material.version
        Object.defineProperty(material, 'version', { get: () => version, set: () => {} })
    }

    /**
     * Bản chép của `Renderer._renderObjectDirect` + ba cánh cổng: ngân sách, số
     * pipeline đang chờ, và "chưa có pipeline thì chưa vẽ".
     */
    draw(object, material, scene, camera, lightsNode, group, clippingContext, passId)
    {
        const renderer = this.renderer
        const renderObject = renderer._objects.get(object, material, scene, camera, lightsNode, renderer._currentRenderContext, clippingContext, passId)

        renderObject.drawRange = object.geometry.drawRange
        renderObject.group = group

        const wasReady = renderObject.streamState === ShaderStream.READY

        if(wasReady)
        {
            if(this.prepareOnly)
                return
        }
        else
        {
            // Đang biên dịch ở luồng nền
            if(renderObject.streamState === ShaderStream.PENDING && !this.isUsable(renderObject.pipeline))
            {
                // Hình hậu kỳ chưa có shader vẫn phải kéo lượt vẽ cảnh đứng sau nó
                if(scene !== this.scene)
                    renderer._nodes.updateBefore(renderObject)

                this.countPending(object)
                return
            }

            // Chưa dựng gì: hết phần của khung này, hoặc còn vật gần xe đang chờ, thì để khung sau
            if(renderObject.streamState === undefined && scene === this.scene && (
                this.spent >= this.budget ||
                this.inFlight >= this.mode.inFlight ||
                (this.focus && this.nearLast > 0 && !this.isNear(object))
            ))
            {
                this.countPending(object)
                this.deferred += this.prepareOnly ? 0 : 1
                return
            }
        }

        const spentBefore = this.spent
        const start = wasReady ? 0 : performance.now()

        const needsRefresh = renderer._nodes.needsRefresh(renderObject) || !wasReady

        if(needsRefresh)
        {
            renderer._nodes.updateBefore(renderObject)
            renderer._geometries.updateForRender(renderObject)
            renderer._nodes.updateForRender(renderObject)
            renderer._bindings.updateForRender(renderObject)
        }

        const promises = this.promises
        promises.length = 0
        const pipeline = renderer._pipelines.getForRender(renderObject, promises)

        for(const promise of promises)
        {
            this.inFlight++
            pipeline.streaming = true
            promise.finally(() =>
            {
                this.inFlight--
                pipeline.streaming = false

                // Trình duyệt từ chối pipeline mà không báo qua error scope
                const data = renderer.backend.get(pipeline)
                if(renderer.backend.isWebGPUBackend && !data.pipeline)
                    data.error = true
            })
        }

        // Phần dựng lồng bên trong (bóng đổ) đã nằm trong khoảng đo này
        if(!wasReady)
            this.spent = spentBefore + performance.now() - start

        if(!this.isUsable(pipeline))
        {
            renderObject.streamState = ShaderStream.PENDING
            this.countPending(object)
            return
        }

        if(this.prepareOnly)
            return

        renderObject.streamState = ShaderStream.READY
        renderer.backend.draw(renderObject, renderer.info)

        if(needsRefresh)
            renderer._nodes.updateAfter(renderObject)
    }

    countPending(object)
    {
        if(this.prepareOnly)
            return

        this.pending++

        if(this.isNear(object))
            this.pendingNear++
    }

    /**
     * Vật có chạm vòng tròn quanh `focus` không. Cụm nhiều bản sao (cây, cỏ, đèn…)
     * và vật không cắt theo khung nhìn thì luôn tính là gần: gốc toạ độ của chúng
     * không nói lên chỗ đứng thật.
     */
    isNear(object)
    {
        if(!this.focus || object.isQuadMesh || object.isInstancedMesh || object.count > 1 || object.frustumCulled === false)
            return true

        const geometry = object.geometry
        if(geometry.boundingSphere === null)
            geometry.computeBoundingSphere()

        this.sphere.copy(geometry.boundingSphere).applyMatrix4(object.matrixWorld)
        const { position, radius } = this.focus

        return Math.hypot(this.sphere.center.x - position.x, this.sphere.center.z - position.z) - this.sphere.radius < radius
    }

    isUsable(pipeline)
    {
        return pipeline !== undefined && pipeline !== null && pipeline.streaming !== true
    }

    /**
     * Làm nền: đẩy vài vật NGOÀI khung hình qua đúng lượt vẽ đang chạy (cùng ngữ
     * cảnh, cùng đèn) nhưng không vẽ. Lượt bóng đổ có hàng đợi riêng.
     */
    warm(camera, lightsNode, clippingContext)
    {
        const renderer = this.renderer
        const queue = camera === this.game.view.camera ? this.queues.main : this.queues.shadow

        // Vật trong khung hình còn chờ tới lượt thì chưa làm phần ngoài khung
        if(queue.length === 0 || this.prepareOnly || this.deferred > 0)
            return

        this.prepareOnly = true

        while(queue.length > 0 && this.spent < this.budget && this.inFlight < this.mode.inFlight)
        {
            const object = queue.shift()

            // Bị gỡ khỏi cảnh trong lúc chờ (đổi xe, quái chết…)
            if(object.parent === null || !object.geometry || !object.material)
                continue

            if(Array.isArray(object.material))
            {
                for(const group of object.geometry.groups)
                {
                    const material = object.material[group.materialIndex]
                    if(material)
                        renderer._currentRenderObjectFunction(object, this.scene, camera, object.geometry, material, group, lightsNode, clippingContext, null)
                }
            }
            else
            {
                renderer._currentRenderObjectFunction(object, this.scene, camera, object.geometry, object.material, null, lightsNode, clippingContext, null)
            }
        }

        this.prepareOnly = false
    }

    /**
     * Xếp mọi vật chưa biết trong cảnh vào hàng làm nền. Gọi lại sau mỗi lần dựng
     * thêm một khu. Giữ luật cũ: vật ẩn mang `preventPreRender` (đồ gỡ lỗi) thì bỏ
     * qua cả cây con.
     */
    queueScene()
    {
        const walk = (object) =>
        {
            if(object.visible === false && typeof object.userData.preventPreRender !== 'undefined')
                return

            if((object.isMesh || object.isPoints || object.isLine || object.isSprite) && !this.known.has(object))
            {
                this.known.add(object)
                this.queues.main.push(object)

                if(object.castShadow)
                    this.queues.shadow.push(object)
            }

            for(const child of object.children)
                walk(child)
        }

        walk(this.scene)
        this.warming = true
    }

    setMode(name)
    {
        // Rời `boot` lần đầu là đã vào chơi; lần hồi sinh sau quay lại `boot` vẫn vẽ đủ hậu kỳ
        if(name !== 'boot')
            this.entered = true

        this.mode = this.modes[name]
    }

    beginFrame()
    {
        this.inFrame = true

        // Máy đang chậm (dưới ~40 khung/giây) thì phần làm nền nhường thêm
        const slow = this.mode === this.modes.play && this.game.ticker.delta > 1 / 40
        this.budget = slow ? 2 : this.mode.budget
        this.spent = 0
        this.pending = 0
        this.pendingNear = 0
        this.deferred = 0
    }

    endFrame()
    {
        this.inFrame = false
        this.nearLast = this.pendingNear

        if(this.waiters.length === 0)
            return

        this.waiters = this.waiters.filter((waiter) =>
        {
            waiter.calm = (waiter.nearOnly ? this.pendingNear : this.pending) === 0 ? waiter.calm + 1 : 0

            if(waiter.calm < 2)
                return true

            waiter.done(true)
            return false
        })
    }

    /** Làm vùng quanh `position` trước; bỏ trống để thôi ưu tiên. */
    setFocus(position = null, radius = 0)
    {
        this.focus = position ? { position, radius } : null
        this.nearLast = Infinity
    }

    /**
     * Chờ tới khi mọi thứ TRONG KHUNG HÌNH (hoặc chỉ phần quanh `focus`) đã có
     * shader, tối đa `timeout` ms. Hết giờ vẫn cho đi tiếp: phần thiếu sẽ hiện ra
     * dần, không giữ người chơi lại.
     */
    whenSettled(timeout, { nearOnly = false } = {})
    {
        return new Promise((resolve) =>
        {
            const done = (settled) =>
            {
                clearTimeout(timer)
                resolve(settled)
            }
            const timer = setTimeout(() => done(false), timeout)
            this.waiters.push({ done, nearOnly, calm: 0 })
        })
    }
}
