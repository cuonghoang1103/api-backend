'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from '@/context/LocaleContext'
import { financeApi, type Debt, type ScheduleItem, type Wallet } from '@/lib/finance-api'
import { Sheet, inputCls } from './primitives'

export function EditPayment({debt, item, close, saved}: {
  debt: Debt; item: ScheduleItem; close: () => void; saved: (debt: Debt) => void
}) {
  const en = useTranslation().locale === 'en'
  const payment = debt.payments?.find(p => p.id === item.paymentId)
  const [wallets, setWallets] = useState<Wallet[]>()
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    financeApi.listWallets().then(list => {
      if (active) setWallets(list)
    }).catch(() => { if (active) setError(true) })
    return () => { active = false }
  }, [attempt])

  return <Sheet open onClose={close} title={(en ? 'Edit payment ' : 'Sửa khoản trả kỳ ') + item.installmentNo}>
    {!payment ? <p role="alert">{en ? 'Payment details unavailable.' : 'Không tìm thấy thông tin khoản trả.'}</p> :
      <form className="grid gap-4 text-sm" onSubmit={async e => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        setSaving(true)
        setError(false)
        try {
          const updated = await financeApi.editSchedulePayment(debt.id, item.id, {
            date: String(f.get('date')), actualAmount: Number(f.get('amount')), walletId: Number(f.get('wallet')) || null,
          })
          saved(updated)
          close()
        } catch { setError(true) }
        finally { setSaving(false) }
      }}>
        <label>{en ? 'Payment date' : 'Ngày trả'}
          <input className={inputCls} type="date" name="date" required defaultValue={payment.date.slice(0,10)}/>
        </label>
        <label>{en ? 'Amount paid' : 'Số tiền thực trả'} ({debt.currency || 'VND'})
          <input className={inputCls} type="number" inputMode="decimal" name="amount" required
            min={debt.currency==='USD'?0.01:1} step={debt.currency==='USD'?0.01:1} defaultValue={payment.amount}/>
        </label>
        {wallets && <label>{en ? 'Wallet' : 'Trừ từ ví'}
          <select className={inputCls} name="wallet" defaultValue={payment.walletId ?? ''}>
            <option value="">{en ? 'No wallet' : 'Không trừ ví'}</option>
            {payment.walletId && !wallets.some(w=>w.id===payment.walletId) &&
              <option value={payment.walletId}>{en ? 'Original wallet' : 'Ví đã dùng'}</option>}
            {wallets.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </label>}
        {error && <p role="alert">{en ? 'Check your connection and payment details, then retry.' : 'Kiểm tra kết nối và thông tin thanh toán rồi thử lại nhé.'}</p>}
        {!wallets && error ? <button type="button" className="min-h-11" onClick={()=>{setError(false);setAttempt(n=>n+1)}}>{en ? 'Retry' : 'Thử lại'}</button> :
          <button disabled={!wallets || saving} className="min-h-11 rounded-xl bg-[var(--c-accent)] text-[var(--c-on-accent)] disabled:opacity-50">
            {en ? 'Save payment' : 'Lưu khoản trả'}
          </button>}
      </form>}
  </Sheet>
}
