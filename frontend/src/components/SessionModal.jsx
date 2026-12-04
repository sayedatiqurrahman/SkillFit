import { useState } from 'react'
import Modal from './Modal'
import { api } from '../lib/api'
import { inputCls } from '../lib/ui'

export default function SessionModal({ offer, user, lang, onClose, onDone }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const [hours, setHours] = useState(1)
  const [message, setMessage] = useState('')
  const [when, setWhen] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const cost = Math.round(offer.creditsPerHour * Number(hours || 0) * 100) / 100

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = { hours: Number(hours), message }
      if (when) body.scheduledAt = new Date(when).toISOString()
      await api(`/skills/${offer.id}/request`, { method: 'POST', body })
      onDone(offer.id)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal title={t('Request a session', 'সেশন রিকোয়েস্ট')} onClose={onClose}>
      <p className="text-sm text-forest-600 mb-4">
        {offer.name} · {lang === 'bn' ? offer.skillBn : offer.skill}
      </p>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-forest-700 mb-1.5">{t('Hours', 'ঘণ্টা')}</label>
          <input type="number" min="0.5" max="24" step="0.5" className={inputCls} value={hours} onChange={(e) => setHours(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-forest-700 mb-1.5">{t('Preferred time (optional)', 'পছন্দের সময় (ঐচ্ছিক)')}</label>
          <input type="datetime-local" className={inputCls} value={when} onChange={(e) => setWhen(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-forest-700 mb-1.5">{t('Message', 'বার্তা')}</label>
          <textarea rows={3} className={inputCls} value={message} maxLength={1000} onChange={(e) => setMessage(e.target.value)} />
        </div>
        <div className="rounded-xl bg-forest-50 px-4 py-3 text-sm text-forest-700">
          {t('Cost', 'খরচ')}: <b>{cost}</b> {t('Time Credits', 'টাইম ক্রেডিট')} · {t('You have', 'আপনার আছে')} <b>{user.timeCredits}</b>
          <p className="text-xs text-forest-500 mt-1">
            {t('Credits move only after you confirm the session is completed.', 'সেশন সম্পন্ন নিশ্চিত করলেই ক্রেডিট স্থানান্তর হবে।')}
          </p>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
          {busy ? t('Sending...', 'পাঠানো হচ্ছে...') : t('Send request', 'রিকোয়েস্ট পাঠান')}
        </button>
      </form>
    </Modal>
  )
}