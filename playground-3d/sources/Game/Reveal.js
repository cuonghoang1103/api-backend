import { color, uniform, vec2 } from 'three/tsl'
import { Game } from './Game.js'
import gsap from 'gsap'

export class Reveal
{
    constructor()
    {
        this.game = Game.getInstance()
        
        this.step = -1
        const respawn = this.game.respawns.getDefault()
        this.position = respawn.position.clone()
        this.position2Uniform = uniform(vec2(this.position.x, this.position.z))
        this.distance = uniform(0)
        this.thickness = uniform(0.05)
        this.color = uniform(color('#e88eff'))
        this.intensity = uniform(5.5)
        this.sound = this.game.audio.register({
            path: 'sounds/reveal/reveal-1.mp3',
            autoplay: false,
            loop: false,
            volume: 0.5,
            preload: true
        })

        if(this.game.debug.active)
        {
            this.debugPanel = this.game.debug.panel.addFolder({
                title: '📜 Reveal',
                expanded: false,
            })

            this.debugPanel.addBinding(this.distance, 'value', { label: 'distance', min: 0, max: 20, step: 0.01 })
            this.debugPanel.addBinding(this.thickness, 'value', { label: 'thickness', min: 0, max: 1, step: 0.001 })
            // this.game.debug.addThreeColorBinding(this.debugPanel, this.color.value, 'color')
            this.debugPanel.addBinding(this.intensity, 'value', { label: 'intensity', min: 1, max: 20, step: 0.001 })
        }

        this.update = this.update.bind(this)
        this.game.ticker.events.on('tick', this.update, 10)
    }

    /**
     * Sau lưng màn chào: đặt cảnh đúng như lúc đang lái (máy quay lùi hết cỡ, thế
     * giới mở trọn) để shader của khung hình thật được dựng TRƯỚC khi bấm Play.
     */
    prepare()
    {
        this.distance.value = 99999
        this.game.view.zoom.baseRatio = 0
        this.game.view.zoom.smoothedRatio = 0
    }

    /**
     * Bấm Play là LÁI ĐƯỢC NGAY (29/12/2026). Trước đây sau nút Play còn một vòng
     * tròn "Click to Start" thứ hai trong cảnh 3D, và phần lớn người chơi không
     * biết phải bấm — họ chỉ thấy vòng sáng trên nền lưới rồi bỏ đi. Hiệu ứng mở
     * màn (vòng sáng lan ra, máy quay lùi lại) giữ nguyên, chỉ bỏ cú bấm thừa.
     */
    start()
    {
        // Vòng tròn nhỏ quanh xe rồi mới lan ra
        this.game.world.grid.show()
        this.distance.value = 3.5
        this.game.view.zoom.baseRatio = 0.3
        this.game.view.zoom.smoothedRatio = 0.3

        if(this.game.world.cherryTrees)
            this.game.world.cherryTrees.leaves.seeThroughMultiplier = 0.5

        this.game.player.spawnTime = this.game.ticker.elapsed
        this.updateStep(1)
    }

    updateStep(step)
    {
        const speedMultiplier = location.hash.match(/skip/i) ? 4 : 1

        if(step === 1)
        {
            // Audio
            this.game.audio.init()
            this.sound.play()

            // Nhạc nền vào SAU, chứ không nổ ngay lúc bấm: màn chào còn đang
            // mờ đi, máy quay còn lùi ra, và tiếng "whoosh" mở màn ngay dòng
            // trên vừa kêu. Chi tiết ở `Audio.playlist.startWorld`.
            this.game.audio.playlist?.startWorld(2)

            // Reveal
            gsap.to(
                this.distance,
                {
                    value: 30,
                    ease: 'back.in(1.3)',
                    duration: 2 / speedMultiplier,
                    overwrite: true,
                    onComplete: () =>
                    {
                        this.distance.value = 99999
                    }
                }
            )

            // Inputs
            this.game.inputs.filters.clear()
            this.game.inputs.filters.add('wandering')

            // View
            this.game.view.focusPoint.isTracking = true
            this.game.view.focusPoint.magnet.active = false

            // View
            gsap.to(
                this.game.view.zoom,
                {
                    baseRatio: 0,
                    // smoothedRatio: 0,
                    ease: 'back.in(1.5)',
                    duration: 1.75 / speedMultiplier,
                    overwrite: true,
                    onComplete: () =>
                    {
                        this.updateStep(2)
                    }
                }
            )

            // Cherry trees
            if(this.game.world.cherryTrees)
            {
                gsap.to(
                    this.game.world.cherryTrees.leaves,
                    {
                        seeThroughMultiplier: 1,
                        ease: 'power1.inOut',
                        duration: 2 / speedMultiplier,
                        overwrite: true
                    }
                )
            }
        }
        else if(step === 2)
        {
            this.game.interactivePoints.recover()
            
            this.game.world.step(2)
            this.game.world.grid.destroy()

            this.game.overlay.moveOnTop()

            this.game.server.start()

            this.game.menu.preopen()

            this.game.ticker.events.off('tick', this.update)
        }

        this.step = step
    }

    update()
    {
        this.color.value.copy(this.game.dayCycles.properties.revealColor.value)
        this.intensity.value = this.game.dayCycles.properties.revealIntensity.value
    }
}