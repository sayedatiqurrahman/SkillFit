import { useParams, Link } from 'react-router-dom'
import { MapPin, ArrowLeft } from 'lucide-react'
import { useCategories } from '../context/CategoriesContext'
import useFetch from '../hooks/useFetch'

export default function Category({ lang }) {
  const { id } = useParams()
  const CATEGORIES = useCategories()
  const cat = CATEGORIES.find((c) => c.id === id)
  const t = (en, bn) => (lang === 'bn' ? bn : en)

  const jobsRes = useFetch(`/jobs?category=${encodeURIComponent(id)}&limit=6`)
  const skillsRes = useFetch(`/skills?category=${encodeURIComponent(id)}&limit=6`)

  if (!cat) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-forest-600">{t('Category not found', 'ক্যাটাগরি পাওয়া যায়নি')}</p>
        <Link to="/" className="text-forest-700 underline mt-4 inline-block">{t('Go home', 'হোমে যান')}</Link>
      </div>
    )
  }

  const jobs = jobsRes.data?.jobs || []
  const teachers = skillsRes.data?.skills || []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-forest-600 hover:text-forest-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> {t('Back', 'ফিরে যান')}
      </Link>

      <div className="mb-10">
        <h1 className="section-title">{lang === 'bn' ? cat.nameBn : cat.nameEn}</h1>
        <p className="section-sub">{lang === 'bn' ? cat.descBn : cat.descEn}</p>
      </div>

      <h2 className="text-xl font-semibold text-forest-800 mb-4">{t('Open Jobs', 'খোলা কাজ')}</h2>
      {jobsRes.loading ? (
        <p className="text-forest-500 mb-10 text-sm">{t('Loading...', 'লোড হচ্ছে...')}</p>
      ) : jobs.length === 0 ? (
        <p className="text-forest-500 mb-10">{t('No jobs in this category yet.', 'এই ক্যাটাগরিতে এখনো কোনো কাজ নেই।')}</p>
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

      <h2 className="text-xl font-semibold text-forest-800 mb-4">{t('Skilled People', 'দক্ষ মানুষ')}</h2>
      {skillsRes.loading ? (
        <p className="text-forest-500 text-sm">{t('Loading...', 'লোড হচ্ছে...')}</p>
      ) : teachers.length === 0 ? (
        <p className="text-forest-500">{t('No skilled people listed yet.', 'এখনো কোনো দক্ষ মানুষ নেই।')}</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {teachers.map((p) => (
            <Link key={p.id} to="/skills" className="card p-5 hover:shadow-card transition">
              <h3 className="font-semibold text-forest-800">{p.name}</h3>
              <p className="text-sm text-forest-600">{lang === 'bn' ? p.skillBn : p.skill}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}