import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useCategories } from '../context/CategoriesContext'
import { api } from '../lib/api'
import { inputCls } from '../lib/ui'

export default function PostJob({ lang }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const CATEGORIES = useCategories()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '', titleBn: '', description: '', category: 'education', type: 'Quick Job',
    location: '', city: '', budgetMin: '', budgetMax: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const body = { ...form }
      for (const k of ['titleBn', 'city', 'budgetMin', 'budgetMax']) {
        if (body[k] === '') delete body[k]
      }
      if (body.budgetMin !== undefined) body.budgetMin = Number(body.budgetMin)
      if (body.budgetMax !== undefined) body.budgetMax = Number(body.budgetMax)
      await api('/jobs', { method: 'POST', body })
      navigate('/dashboard')
    } catch (err) {
      const first = err.details ? Object.values(err.details)[0] : ''
      setError(first ? `${err.message}: ${first}` : err.message)
      setBusy(false)
    }
  }

  const label = 'block text-sm font-medium text-forest-700 mb-1.5'

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm text-forest-600 hover:text-forest-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> {t('Back to jobs', 'কাজের তালিকায় ফিরুন')}
      </Link>
      <h1 className="section-title mb-6">{t('Post a Job', 'জব পোস্ট করুন')}</h1>

      <form onSubmit={submit} className="card p-6 sm:p-8 space-y-4">
        <div>
          <label className={label}>{t('Job title', 'কাজের শিরোনাম')} *</label>
          <input required maxLength={140} className={inputCls} value={form.title} onChange={set('title')} />
        </div>
        <div>
          <label className={label}>{t('Title in Bangla (optional)', 'বাংলা শিরোনাম (ঐচ্ছিক)')}</label>
          <input maxLength={200} className={inputCls} value={form.titleBn} onChange={set('titleBn')} />
        </div>
        <div>
          <label className={label}>{t('Description', 'বিবরণ')} *</label>
          <textarea required rows={4} maxLength={3000} className={inputCls} value={form.description} onChange={set('description')} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>{t('Category', 'ক্যাটাগরি')} *</label>
            <select className={inputCls} value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{lang === 'bn' ? c.nameBn : c.nameEn}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>{t('Type', 'ধরন')}</label>
            <select className={inputCls} value={form.type} onChange={set('type')}>
              <option value="Quick Job">Quick Job</option>
              <option value="Part-time">Part-time</option>
            </select>
          </div>
          <div>
            <label className={label}>{t('Area', 'এলাকা')} *</label>
            <input required className={inputCls} placeholder="Agrabad" value={form.location} onChange={set('location')} />
          </div>
          <div>
            <label className={label}>{t('City', 'শহর')}</label>
            <input className={inputCls} placeholder="Chittagong" value={form.city} onChange={set('city')} />
          </div>
          <div>
            <label className={label}>{t('Budget from (৳)', 'বাজেট থেকে (৳)')}</label>
            <input type="number" min="0" className={inputCls} value={form.budgetMin} onChange={set('budgetMin')} />
          </div>
          <div>
            <label className={label}>{t('Budget to (৳)', 'বাজেট পর্যন্ত (৳)')}</label>
            <input type="number" min="0" className={inputCls} value={form.budgetMax} onChange={set('budgetMax')} />
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
          {busy ? t('Posting...', 'পোস্ট হচ্ছে...') : t('Post job', 'জব পোস্ট করুন')}
        </button>
      </form>
    </div>
  )
}