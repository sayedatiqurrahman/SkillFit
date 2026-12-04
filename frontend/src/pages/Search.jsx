import { Link, useSearchParams } from 'react-router-dom'
import { MapPin, Star } from 'lucide-react'
import useFetch from '../hooks/useFetch'

export default function Search({ lang }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const enc = encodeURIComponent(q)

  const jobsRes = useFetch(`/jobs?q=${enc}&limit=6`, { skip: !q })
  const skillsRes = useFetch(`/skills?q=${enc}&limit=6`, { skip: !q })
  const jobs = jobsRes.data?.jobs || []
  const skills = skillsRes.data?.skills || []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="section-title mb-1">{t('Search results', 'সার্চ রেজাল্ট')}</h1>
      <p className="text-forest-600 mb-8">"{q}"</p>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-forest-800">{t('Jobs', 'কাজ')}</h2>
        <Link to={`/jobs?q=${enc}`} className="text-sm text-forest-700 underline">{t('See all', 'সব দেখুন')}</Link>
      </div>
      {jobsRes.loading ? (
        <p className="text-sm text-forest-500 mb-10">{t('Loading...', 'লোড হচ্ছে...')}</p>
      ) : jobs.length === 0 ? (
        <p className="text-forest-500 mb-10">{t('No matching jobs.', 'কোনো মিল পাওয়া যায়নি।')}</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4 mb-12">
          {jobs.map((job) => (
            <Link key={job.id} to={`/jobs/${job.id}`} className="card p-5 hover:shadow-card transition">
              <h3 className="font-semibold text-forest-800">{lang === 'bn' ? job.titleBn : job.title}</h3>
              <p className="text-sm text-forest-500 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {job.location} · {job.budget}
              </p>
            </Link>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-forest-800">{t('Skills', 'স্কিল')}</h2>
        <Link to={`/skills?q=${enc}`} className="text-sm text-forest-700 underline">{t('See all', 'সব দেখুন')}</Link>
      </div>
      {skillsRes.loading ? (
        <p className="text-sm text-forest-500">{t('Loading...', 'লোড হচ্ছে...')}</p>
      ) : skills.length === 0 ? (
        <p className="text-forest-500">{t('No matching skills.', 'কোনো মিল পাওয়া যায়নি।')}</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map((p) => (
            <Link key={p.id} to={`/skills?q=${enc}`} className="card p-5 hover:shadow-card transition">
              <h3 className="font-semibold text-forest-800">{p.name}</h3>
              <p className="text-sm text-forest-600">{lang === 'bn' ? p.skillBn : p.skill}</p>
              <p className="text-xs text-gold-600 mt-2 flex items-center gap-1"><Star className="w-3 h-3 fill-current" />{p.rating}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}