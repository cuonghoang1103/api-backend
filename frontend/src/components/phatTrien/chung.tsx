import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { X, RefreshCw } from 'lucide-react'
import { phatTrienApi as api } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { useTranslation } from '@/context/LocaleContext'
import { pickLang } from '@/lib/pickLang'
import { dich } from './tinh'
import type { DuLieu, HomNay, KetQuaXong } from './types'
import s from './trang.module.css'

export { api, s }
export function useChu() {
  const {locale}=useTranslation()
  return (text?:string|null)=>pickLang(text,locale)
}
export const useT = () => dich(useTranslation().locale === 'en')
export const Trang = createContext<{
  h: HomNay
  suaVai: () => void
  viet: (v: KetQuaXong['viec']) => void
  mung: (k: KetQuaXong) => void
} | null>(null)
export const useTrang = () => useContext(Trang)!

export function useKey() {
  return ['phat-trien', useAuthStore(st => st.user?.id)]
}
export function useDoc<K extends keyof DuLieu & `GET ${string}`>(
  route: K, options: Parameters<typeof api>[1] = {}, enabled = true,
) {
  const key = useKey()
  return useQuery<DuLieu[K]>({
    queryKey: [...key, route, options], enabled, retry: false, staleTime: route==='GET /so-sanh/:ma'?60000:0,
    refetchInterval: route==='GET /hom-nay'?60000:false,
    gcTime: route === 'GET /tien' ? 0 : 60000,
    queryFn: ({signal}) => api(route, {...options,signal}),
    networkMode:'always',
  })
}

export function Loi({retry, error}: {retry: () => void; error?: unknown}) {
  const t = useT()
  const response = (error as {response?: {data?: {message?: string}}})?.response
  return <div className={s.error} role="alert">
    {response ? t(response.data?.message || 'Chưa lưu được. Kiểm tra lại thông tin nhé.', 'Could not complete this request. Check the details.')
      : t('Không kết nối được. Kiểm tra mạng rồi thử lại nhé.', 'Connection failed. Check the connection and try again.')}
    <button type="button" onClick={retry}><RefreshCw/>{t('Thử lại','Retry')}</button>
  </div>
}
export function Tai({q}: {q: {isError:boolean; isPending:boolean; error:unknown; refetch:()=>unknown}}) {
  const t = useT()
  return q.isError ? <Loi retry={q.refetch} error={q.error}/> : q.isPending ? <p role="status">{t('Đang tải…','Loading…')}</p> : null
}

// Lỗi đọc lại không được gửi lặp thao tác ghi vừa thành công.
export function useGhi() {
  const key = useKey()
  const client = useQueryClient()
  const busy = useRef(false)
  const [pending,setPending] = useState(false)
  const [failure,setFailure] = useState<{error:unknown; retry:()=>void}>()
  async function run(action:()=>Promise<unknown>, refresh=true) {
    if (busy.current) return
    busy.current = true
    setPending(true)
    setFailure(undefined)
    try {
      await action()
      if (refresh) await client.invalidateQueries({queryKey:key})
    } catch (error) {
      setFailure({error, retry:()=>run(action,refresh)})
    } finally {
      busy.current = false
      setPending(false)
    }
  }
  return {run,pending,loi:failure && <Loi {...failure}/>}
}

export function Hop({title,close,children,wide=false}: {title:string; close:()=>void; children:ReactNode; wide?:boolean}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const t = useT()
  useEffect(()=>{
    const el=ref.current!
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog ref={ref} className={s.modal} aria-labelledby={id} data-wide={wide}
    onCancel={e=>{e.preventDefault();close()}}>
    <div className={s.between}><h2 id={id}>{title}</h2>
      <button type="button" className={s.square} aria-label={t('Đóng','Close')} onClick={close}><X/></button>
    </div>{children}
  </dialog>
}
export function LuaChon({ds}:{ds:Record<string,string>}) {
  return <>{Object.entries(ds).map(([key,value])=><option key={key} value={key}>{value}</option>)}</>
}
export function TienDo({value,max=100}:{value:number;max?:number}) {
  return <span className={s.bar}><span style={{width:Math.min(100,100*value/(max||1))+'%'}}/></span>
}
