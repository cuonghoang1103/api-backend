import * as THREE from 'three/webgpu'
import { Game } from '../Game.js'
import { Fn, color, float, frontFacing, If, materialReference, max, mix, normalWorld, positionWorld, vec2, vec3, vec4 } from 'three/tsl'

export class MeshDefaultMaterial extends THREE.MeshLambertNodeMaterial
{
    /**
     * ĐỒ THỊ SHADER DÙNG CHUNG cho mọi vật liệu MỘT MÀU PHẲNG.
     *
     * Các đảo dựng bằng mã có mỗi mã màu một vật liệu. Trước đây `color(hex)` là
     * HẰNG SỐ nên bị in thẳng vào WGSL ⇒ mỗi màu ra một chương trình shader khác
     * nhau, một pipeline khác nhau, dù phần còn lại giống hệt. Nay màu là uniform
     * đọc từ chính vật liệu (`flatColor`) và cả đồ thị nút được dùng chung ⇒ hàng
     * trăm màu chỉ tốn một lần dựng và một pipeline.
     */
    static flatGraphs = new Map()
    static flatColorNode = null

    static revealDiscardNodeBuilder = (game, outputColor) =>
    {
        return Fn(([ outputColor ]) =>
        {
            const distanceToCenter = positionWorld.xz.sub(game.reveal.position2Uniform).length()
            distanceToCenter.greaterThan(game.reveal.distance).discard()

            const revealMix = distanceToCenter.step(game.reveal.distance.sub(game.reveal.thickness))
            // const revealMix = game.reveal.distance.sub(distanceToCenter).oneMinus().max(0).pow(4)
            const revealColor = game.reveal.color.mul(game.reveal.intensity)
            return mix(outputColor.rgb, revealColor, revealMix)
        })(outputColor)
    }
    
    constructor(parameters = {})
    {
        super()

        this.game = Game.getInstance()

        this.depthWrite = parameters.depthWrite ?? true
        this.depthTest = parameters.depthTest ?? true
        this.side = parameters.side ?? THREE.FrontSide
        this.wireframe = parameters.wireframe ?? false
        this.transparent = parameters.transparent ?? false
        this.shadowSide = parameters.shadowSide ?? THREE.FrontSide

        this.hasCoreShadows = parameters.hasCoreShadows ?? true
        this.hasDropShadows = parameters.hasDropShadows ?? true
        this.hasLightBounce = parameters.hasLightBounce ?? true
        this.hasFog = parameters.hasFog ?? true
        // Đèn pha chỉ có nghĩa với những gì ĐỨNG TRONG thế giới. Hạt mưa, bông
        // tuyết, giấy hoa giấy… tự phát sáng và bay lung tung, cộng thêm ánh
        // đèn vào chỉ làm chúng loé lên vô lý ⇒ chỗ nào không cần thì tắt cờ này.
        this.hasHeadlights = parameters.hasHeadlights ?? true
        this.hasWater = parameters.hasWater ?? true
        this.hasReveal = parameters.hasReveal ?? true

        // Chỉ khi màu là hằng số được khai rõ và không có nút tuỳ biến nào khác
        const isFlat = parameters.colorNode?.isConstNode === true
            && parameters.colorNode.value?.isColor === true
            && !parameters.normalNode && !parameters.alphaNode && !parameters.shadowNode

        if(isFlat)
        {
            MeshDefaultMaterial.flatColorNode ??= materialReference('flatColor', 'color')
            this.flatColor = parameters.colorNode.value
        }

        this._colorNode = isFlat ? MeshDefaultMaterial.flatColorNode : (parameters.colorNode ?? color(0xffffff))
        this._normalNode = parameters.normalNode ?? normalWorld
        this._alphaNode = parameters.alphaNode ?? float(1)
        this._shadowNode = parameters.shadowNode ?? float(0)
        this.alphaTest = parameters.alphaTest ?? 0.1

        this.normalNode = this._normalNode // Get rid of warning

        const flatKey = isFlat ? [
            this.side, this.alphaTest, this.hasCoreShadows, this.hasDropShadows, this.hasLightBounce,
            this.hasFog, this.hasHeadlights, this.hasWater, this.hasReveal
        ].join() : null
        const flatGraph = MeshDefaultMaterial.flatGraphs.get(flatKey)

        if(flatGraph)
        {
            if(this.hasDropShadows)
                this.receivedShadowNode = flatGraph.receivedShadowNode
            this.outputNode = flatGraph.outputNode
            return
        }

        /**
         * Shadow catcher
         * Catch shadow as a float and remove it from initial pipeline
         */
        const catchedShadow = float(1).toVar()

        if(this.hasDropShadows)
        {
            this.receivedShadowNode = Fn(([ shadow ]) => 
            {
                catchedShadow.mulAssign(shadow.r)
                return float(1)
            })
        }

        /**
         * Output node
         */
        this.outputNode = Fn(() =>
        {
            // `.rgb`: nút `texture()` trả về vec4, ghép thêm alpha ở cuối là thành
            // năm thành phần — three in lỗi "Length of parameters exceeds…" mỗi lần dựng
            const baseColor = this._colorNode.rgb.toVar()
            const outputColor = this._colorNode.rgb.toVar()
            // outputColor.assign(vec3(0))
            // outputColor.assign(vec3(0.8))

            // Normal orientation
            const reorientedNormal = this._normalNode.toVar()
            if(this.side === THREE.DoubleSide || this.side === THREE.BackSide)
            {
                If(frontFacing.not(), () => { reorientedNormal.mulAssign(-1) })
            }

            // Light bounce
            if(this.hasLightBounce)
            {
                const bounceOrientation = reorientedNormal.dot(vec3(0, - 1, 0)).smoothstep(this.game.lighting.lightBounceEdgeLow, this.game.lighting.lightBounceEdgeHigh)
                const bounceDistance = this.game.lighting.lightBounceDistance.sub(max(0, positionWorld.y)).div(this.game.lighting.lightBounceDistance).max(0).pow(2)
                const terrainData = this.game.terrain.terrainNode(positionWorld.xz)
                const bounceColor = this.game.terrain.colorNode(terrainData)
                outputColor.assign(mix(outputColor, bounceColor, bounceOrientation.mul(bounceDistance).mul(this.game.lighting.lightBounceMultiplier)))
            }

            // Water
            if(this.hasWater)
            {
                const nearWaterSurface = positionWorld.y.sub(this.game.water.surfaceElevationUniform).abs().greaterThan(this.game.water.surfaceThicknessUniform)
                outputColor.assign(nearWaterSurface.select(outputColor, color('#ffffff')))
                baseColor.assign(nearWaterSurface.select(baseColor, color('#ffffff')))
            }

            // Light
            outputColor.mulAssign(this.game.lighting.colorUniform.mul(this.game.lighting.intensityUniform))

            // Core shadow
            let coreShadowMix = float(0)
            if(this.hasCoreShadows)
                coreShadowMix = reorientedNormal.dot(this.game.lighting.directionUniform).smoothstep(this.game.lighting.coreShadowEdgeHigh, this.game.lighting.coreShadowEdgeLow)
            
            // Cast shadow
            let dropShadowMix = float(0)
            if(this.hasDropShadows)
                dropShadowMix = catchedShadow.oneMinus()

            // Combined shadows
            if(this.hasCoreShadows || this.hasDropShadows)
            {
                const combinedShadowMix = max(coreShadowMix, dropShadowMix, this._shadowNode).clamp(0, 1)
                
                const shadowColor = baseColor.rgb.mul(this.game.lighting.shadowColor).rgb
                outputColor.assign(mix(outputColor, shadowColor, combinedShadowMix))
            }
            
            /**
             * Đèn pha xe.
             *
             * Đặt ở ĐÚNG chỗ này là có chủ ý:
             *  · SAU bóng đổ — đèn pha phải rọi sáng được cả vùng đang trong
             *    bóng tối, chứ bóng đổ mà đè lên đèn thì đèn thành vô nghĩa;
             *  · TRƯỚC sương mù — chỗ đất được rọi sáng ở xa vẫn phải mờ đi
             *    theo sương như mọi thứ khác, nếu không nó nổi bật một cách phi lý.
             *
             * `intensity = 0` (ban ngày) thì số hạng này bằng 0 tuyệt đối ⇒ ảnh
             * ra y hệt như trước khi có tính năng.
             */
            if(this.hasHeadlights)
                outputColor.addAssign(this.game.lighting.headlights.getContribution(reorientedNormal))

            // Fog
            if(this.hasFog)
                outputColor.assign(this.game.fog.strength.mix(outputColor, this.game.fog.color))

            // Alpha test discard
            this._alphaNode.lessThan(this.alphaTest).discard()

            // Reveal
            if(this.hasReveal)
                outputColor.assign(MeshDefaultMaterial.revealDiscardNodeBuilder(this.game, outputColor))

            // Output
            return vec4(outputColor, this._alphaNode)
        })()

        if(isFlat)
            MeshDefaultMaterial.flatGraphs.set(flatKey, { receivedShadowNode: this.receivedShadowNode, outputNode: this.outputNode })
    }
}