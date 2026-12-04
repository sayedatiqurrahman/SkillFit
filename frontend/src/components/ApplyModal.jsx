import { useState } from 'react'
import Modal from './Modal'
import { api } from '../lib/api'
import { inputCls } from '../lib/ui'

export default function ApplyModal({ job, lang, onClose, onDone }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const [message, setMessage] = useState('')
  const [price, setPrice] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = { message }
      if (price !== '') body.proposedPrice = Number(price)
      await api(`/jobs/${job.id}/apply`, { method: 'POST', body })
      onDone(job.id)
    } catch (err) {
      setError(err.message)
      if (err.status === 409) onDone(job.id)
      setBusy(false)
    }
  }

  return (
    <Modal title={t('Apply for this job', 'এই কাজে আবেদন করুন')} onClose={onClose}>
      <p className="text-sm text-forest-600 mb-4">{lang === 'bn' ? job.titleBn : job.title} · {job.budget}</p>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-forest-700 mb-1.5">{t('Message', 'বার্তা')}</label>
          <textarea
            rows={3}
            className={inputCls}
            value={message}
            maxLength={1000}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('Tell them why you are a good fit', 'কেন আপনি উপযুক্ত তা লিখুন')}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-forest-700 mb-1.5">{t('Your price (৳, optional)', 'আপনার দাম (৳, ঐচ্ছিক)')}</label>
          <input type="number" min="0" className={inputCls} value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
          {busy ? t('Sending...', 'পাঠানো হচ্ছে...') : t('Send application', 'আবেদন পাঠান')}
        </button>
      </form>
    </Modal>
  )
}