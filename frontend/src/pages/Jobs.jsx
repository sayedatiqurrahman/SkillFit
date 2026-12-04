import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { MapPin, Plus, Search, Check } from 'lucide-react'
import { useCategories } from '../context/CategoriesContext'
import { useAuth, userId } from '../context/AuthContext'
import useFetch from '../hooks/useFetch'
import ApplyModal from '../components/ApplyModal'
import { inputCls } from '../lib/ui'

export default function Jobs({ lang }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const CATEGORIES = useCategories()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const type = params.get('type') || ''
  const page = Number(params.get('page')) || 1

  const [search, setSearch] = useState(q)
  const [applyTo, setApplyTo] = useState(null)
  const [applied, setApplied] = useState([])

  const qs = new URLSearchParams({ limit: '8', page: String(page) })
  if (q) qs.set('q', q)
  if (category) qs.set('category', category)
  if (type) qs.set('type', type)
  const { data, loading, error } = useFetch(`/jobs?${qs.toString()}`)

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const catName = (id) => {
    const c = CATEGORIES.find((x) => x.id === id)
    return c ? (lang === 'bn' ? c.nameBn : c.nameEn) : id
  }

  const onApply = (job) => {
    if (!user) {
      navigate('/login?next=/jobs')
      return
    }
    setApplyTo(job)
  }

  const jobs = data?.jobs || []
  const pagination = data?.pagination

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">{t('Quick Jobs', 'কুইক জব')}</h1>
          <p className="section-sub">
            {t('Browse short-term work or post a job for someone nearby.', 'স্বল্পমেয়াদী কাজ ব্রাউজ করুন বা কাছের কারো জন্য পোস্ট করুন।')}
          </p>
        </div>
        <Link to="/jobs/new" className="btn-primary text-sm w-fit">
          <Plus className="w-4 h-4" />
          {t('Post a Job', 'জব পোস্ট করুন')}
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-8">
        <form
          className="relative flex-1"
          onSubmit={(e) => { e.preventDefault(); setParam('q', search.trim()) }}
        >
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-400" />
          <input
            className={`${inputCls} pl-10`}
            placeholder={t('Search jobs...', 'কাজ খুঁজুন...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
        <select className={`${inputCls} md:w-52`} value={category} onChange={(e) => setParam('category', e.target.value)}>
          <option value="">{t('All categories', 'সব ক্যাটাগরি')}</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{lang === 'bn' ? c.nameBn : c.nameEn}</option>
          ))}
        </select>
        <select className={`${inputCls} md:w-40`} value={type} onChange={(e) => setParam('type', e.target.value)}>
          <option value="">{t('All types', 'সব ধরন')}</option>
          <option value="Quick Job">Quick Job</option>
          <option value="Part-time">Part-time</option>
        </select>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
      {loading && <p className="text-forest-500 text-sm">{t('Loading jobs...', 'কাজ লোড হচ্ছে...')}</p>}
      {!loading && !error && jobs.length === 0 && (
        <p className="text-forest-500">{t('No jobs found.', 'কোনো কাজ পাওয়া যায়নি।')}</p>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {jobs.map((job) => {
          const mine = user && job.postedBy?.id === userId(user)
          const done = applied.includes(job.id)
          return (
            <div key={job.id} className="card p-6 hover:shadow-card transition">
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-forest-50 text-forest-700">
                  {catName(job.category)}
                </span>
                <span className="flex items-center gap-2">
                  {job.tag && <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-medium">{job.tag}</span>}
                  <span className="text-xs px-2.5 py-1 rounded-full bg-gold-500/15 text-gold-600 font-medium">{job.type}</span>
                </span>
              </div>
              <h3 className="mb-2 text-lg font-semibold text-forest-800">
                <Link to={`/jobs/${job.id}`} className="hover:text-forest-600">
                  {lang === 'bn' ? job.titleBn : job.title}
                </Link>
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-sm text-forest-500 mb-4">
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{job.location}{job.city ? `, ${job.city}` : ''}</span>
                <span className="font-semibold text-forest-700">{job.budget}</span>
              </div>
              {mine ? (
                <span className="text-sm text-forest-500">{t('Your job', 'আপনার কাজ')} · {job.applicationsCount} {t('applicants', 'আবেদন')}</span>
              ) : done ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-600"><Check className="w-4 h-4" />{t('Applied', 'আবেদন করা হয়েছে')}</span>
              ) : (
                <button onClick={() => onApply(job)} className="btn-primary text-sm w-full sm:w-auto">
                  {t('Apply Now', 'আবেদন করুন')}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-10">
          <button className="btn-secondary text-sm disabled:opacity-50" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}>
            {t('Previous', 'আগের')}
          </button>
          <span className="text-sm text-forest-600">{page} / {pagination.totalPages}</span>
          <button className="btn-secondary text-sm disabled:opacity-50" disabled={page >= pagination.totalPages} onClick={() => setParam('page', String(page + 1))}>
            {t('Next', 'পরের')}
          </button>
        </div>
      )}

      {applyTo && (
        <ApplyModal
          job={applyTo}
          lang={lang}
          onClose={() => setApplyTo(null)}
          onDone={(id) => { setApplied((a) => [...a, id]); setApplyTo(null) }}
        />
      )}
    </div>
  )
}