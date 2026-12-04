import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Star, MapPin, GraduationCap, Search, Check } from 'lucide-react'
import { useCategories } from '../context/CategoriesContext'
import { useAuth, userId } from '../context/AuthContext'
import useFetch from '../hooks/useFetch'
import SessionModal from '../components/SessionModal'
import { inputCls } from '../lib/ui'

export default function Skills({ lang }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const CATEGORIES = useCategories()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  const q = params.get('q') || ''
  const [search, setSearch] = useState(q)
  const [requestFor, setRequestFor] = useState(null)
  const [requested, setRequested] = useState([])

  const qs = new URLSearchParams({ limit: '12' })
  if (q) qs.set('q', q)
  const { data, loading, error } = useFetch(`/skills?${qs.toString()}`)
  const skills = data?.skills || []

  const onRequest = (offer) => {
    if (!user) {
      navigate('/login?next=/skills')
      return
    }
    setRequestFor(offer)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="section-title">{t('Skill Exchange', 'স্কিল এক্সচেঞ্জ')}</h1>
        <p className="section-sub">
          {t('Find teachers or offer your skills. Use Time Credits to learn.', 'শিক্ষক খুঁজুন বা আপনার দক্ষতা অফার করুন। শিখতে টাইম ক্রেডিট ব্যবহার করুন।')}
        </p>
      </div>

      <form
        className="relative max-w-md mb-6"
        onSubmit={(e) => {
          e.preventDefault()
          const next = new URLSearchParams()
          if (search.trim()) next.set('q', search.trim())
          setParams(next)
        }}
      >
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-400" />
        <input className={`${inputCls} pl-10`} placeholder={t('Search skills...', 'স্কিল খুঁজুন...')} value={search} onChange={(e) => setSearch(e.target.value)} />
      </form>

      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            to={`/category/${c.id}`}
            className="px-4 py-2 rounded-full text-sm bg-white border border-cream-300 text-forest-700 hover:border-forest-400 hover:bg-forest-50 transition"
          >
            {lang === 'bn' ? c.nameBn : c.nameEn}
          </Link>
        ))}
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
      {loading && <p className="text-forest-500 text-sm">{t('Loading...', 'লোড হচ্ছে...')}</p>}
      {!loading && !error && skills.length === 0 && (
        <p className="text-forest-500">{t('No skills found.', 'কোনো স্কিল পাওয়া যায়নি।')}</p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {skills.map((p) => {
          const mine = user && p.teacher?.id === userId(user)
          const done = requested.includes(p.id)
          return (
            <div key={p.id} className="card p-6 hover:shadow-card transition">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-full bg-forest-100 flex items-center justify-center text-forest-700 font-bold text-xl">
                  {p.name?.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-forest-800">{p.name}</h3>
                  <p className="text-sm text-forest-600">{lang === 'bn' ? p.skillBn : p.skill}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-forest-500 mb-4">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{p.location}</span>
                <span className="flex items-center gap-1 text-gold-600"><Star className="w-3.5 h-3.5 fill-current" />{p.rating}</span>
                <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" />{p.sessions} {t('sessions', 'সেশন')}</span>
              </div>
              <p className="text-xs text-forest-500 mb-3">{p.creditsPerHour} {t('credit / hour', 'ক্রেডিট / ঘণ্টা')}</p>
              {mine ? (
                <p className="text-sm text-forest-500 text-center">{t('Your skill', 'আপনার স্কিল')}</p>
              ) : done ? (
                <p className="inline-flex items-center justify-center gap-1.5 w-full text-sm font-medium text-forest-600"><Check className="w-4 h-4" />{t('Request sent', 'রিকোয়েস্ট পাঠানো হয়েছে')}</p>
              ) : (
                <button onClick={() => onRequest(p)} className="btn-primary w-full text-sm">
                  {t('Request Session', 'সেশন রিকোয়েস্ট')}
                </button>
              )}
            </div>
          )
        })}
      </div>

      {requestFor && (
        <SessionModal
          offer={requestFor}
          user={user}
          lang={lang}
          onClose={() => setRequestFor(null)}
          onDone={(id) => { setRequested((r) => [...r, id]); setRequestFor(null) }}
        />
      )}
    </div>
  )
}