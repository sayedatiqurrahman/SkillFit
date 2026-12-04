import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import useFetch from '../hooks/useFetch'

export default function HomeJobs({ lang }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const { data, loading, error } = useFetch('/jobs?limit=4')
  const jobs = data?.jobs || []

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="section-title">{t('Latest Quick Jobs', 'সর্বশেষ কুইক জব')}</h2>
          <p className="section-sub">{t('Short-term work posted by people near you.', 'আপনার কাছাকাছি মানুষের পোস্ট করা স্বল্পমেয়াদী কাজ।')}</p>
        </div>
        <Link to="/jobs" className="hidden sm:inline-flex btn-secondary text-sm">
          {t('Browse all', 'সব দেখুন')}
        </Link>
      </div>
      {loading && <p className="text-sm text-forest-500">{t('Loading...', 'লোড হচ্ছে...')}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="grid md:grid-cols-2 gap-5">
        {jobs.map((job) => (
          <Link key={job.id} to={`/jobs/${job.id}`} className="card p-5 hover:shadow-card transition group">
            <div className="flex items-start justify-between gap-3 mb-2">
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-forest-50 text-forest-700">{job.type}</span>
              <span className="text-sm font-semibold text-forest-700">{job.budget}</span>
            </div>
            <h3 className="font-semibold text-forest-800 group-hover:text-forest-600 transition">
              {lang === 'bn' ? job.titleBn : job.title}
            </h3>
            <p className="text-sm text-forest-500 mt-2 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {job.location}
            </p>
          </Link>
        ))}
      </div>
    </section>
  )
}