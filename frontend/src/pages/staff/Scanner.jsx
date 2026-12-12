import { useEffect, useId, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { btnGhost, btnPill, inputCls } from '../../ui.jsx'

/** Scanner kamera (html5-qrcode) + input ketik manual sebagai cadangan. */
export default function Scanner({ onResult, label, placeholder = 'Ketik kode manual…' }) {
  const rid = 'qr' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const [on, setOn] = useState(false)
  const [err, setErr] = useState('')
  const [manual, setManual] = useState('')
  const cb = useRef(onResult)
  cb.current = onResult

  useEffect(() => {
    if (!on) return undefined
    const scanner = new Html5Qrcode(rid)
    let done = false
    const started = scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (text) => {
          if (done) return
          done = true
          setOn(false)
          cb.current(text.trim())
        },
        () => {},
      )
      .catch((e) => {
        setErr('Kamera tidak dapat dibuka (' + (e?.message || e) + '). Gunakan input manual.')
        setOn(false)
      })
    return () => {
      done = true
      started.then(() => scanner.stop().then(() => scanner.clear()).catch(() => {}))
    }
  }, [on, rid])

  const submit = (e) => {
    e.preventDefault()
    if (manual.trim()) {
      cb.current(manual.trim())
      setManual('')
    }
  }

  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold">{label}</div>
      <div id={rid} className={`overflow-hidden rounded-xl bg-charcoal/5 ${on ? 'min-h-[260px]' : 'hidden'}`} />
      <button type="button" className={btnGhost} onClick={() => { setErr(''); setOn(!on) }}>
        {on ? 'Matikan kamera' : '📷 Aktifkan kamera scanner'}
      </button>
      {err && <p className="text-xs text-terakota">{err}</p>}
      <form onSubmit={submit} className="flex gap-2">
        <input className={inputCls} value={manual} onChange={(e) => setManual(e.target.value)} placeholder={placeholder} />
        <button className={btnPill}>OK</button>
      </form>
    </div>
  )
}
