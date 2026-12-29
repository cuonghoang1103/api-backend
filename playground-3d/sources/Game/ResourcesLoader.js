import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'
import * as THREE from 'three/webgpu'
import { Game } from './Game.js'

export class ResourcesLoader
{
    constructor()
    {
        this.game = Game.getInstance()
        this.loaders = new Map()
        this.cache = new Map()
    }

    getLoader(_type)
    {
        if(this.loaders.has(_type))
            return this.loaders.get(_type)

        let loader = null
        
        if(_type === 'texture')
        {
            loader = new THREE.TextureLoader()
        }
        else if(_type === 'textureKtx')
        {
            loader = new KTX2Loader()
            loader.setTranscoderPath('./basis/')
            loader.detectSupport(this.game.rendering.renderer)
        }
        else if(_type === 'draco')
        {
            loader = new DRACOLoader()
            loader.setDecoderPath('./draco/')
            loader.preload()
        }
        else if(_type === 'gltf')
        {
            const dracoLoader = this.getLoader('draco')

            const ktx2Loader = this.getLoader('textureKtx')
            
            loader = new GLTFLoader()
            loader.setDRACOLoader(dracoLoader)
            loader.setKTX2Loader(ktx2Loader)
        }

        this.loaders.set(_type, loader)

        return loader
    }

    /**
     * Tải một nhóm tệp, trả về `{ tên: tài nguyên }`.
     *
     * MỘT TỆP HỎNG KHÔNG ĐƯỢC GIAM NGƯỜI CHƠI Ở MÀN HÌNH TẢI (29/12/2026). Bản cũ
     * gặp lỗi đầu tiên là `reject` cả nhóm, không thử lại — mạng chập một nhịp là
     * vòng tròn đứng mãi. Nay mỗi tệp được thử lại vài lần; vẫn hỏng thì:
     *  · tệp nằm trong `required` ⇒ ném lỗi (không có xe, không có mặt đất thì chịu);
     *  · ảnh ⇒ thay bằng một điểm ảnh trắng;
     *  · model ⇒ bỏ trống, `World` bỏ qua riêng khu cần nó.
     */
    async load(_files, _progressCallback = null, { required = null } = {})
    {
        let toLoad = _files.length
        const loadedResources = {}

        await Promise.all(_files.map(async (_file) =>
        {
            const [ name, path, type, modifier ] = _file
            let resource = this.cache.get(path)

            if(!resource)
            {
                try
                {
                    resource = await this.loadWithRetry(path, type)
                    modifier?.(resource)
                    this.cache.set(path, resource)
                }
                catch(error)
                {
                    console.warn(`Resources > Couldn't load file ${path}`)

                    if(required === null || required.includes(name))
                        throw new Error(`Couldn't load ${path}`)

                    if(type !== 'gltf')
                    {
                        resource = new THREE.DataTexture(new Uint8Array([ 255, 255, 255, 255 ]), 1, 1)
                        modifier?.(resource)
                        resource.needsUpdate = true
                    }
                }
            }

            loadedResources[name] = resource

            toLoad--
            _progressCallback?.(toLoad, _files.length)
        }))

        return loadedResources
    }

    async loadWithRetry(path, type, delays = [ 500, 1500, 3500 ])
    {
        for(let attempt = 0; ; attempt++)
        {
            try
            {
                // Lần thử lại đổi địa chỉ để không ăn phải bản lỗi còn trong bộ đệm
                const url = attempt === 0 ? path : `${path}${path.includes('?') ? '&' : '?'}retry=${attempt}`

                return await new Promise((resolve, reject) =>
                {
                    this.getLoader(type).load(url, resolve, undefined, reject)
                })
            }
            catch(error)
            {
                if(attempt >= delays.length)
                    throw error

                await new Promise((resolve) => setTimeout(resolve, delays[attempt]))
            }
        }
    }
}
