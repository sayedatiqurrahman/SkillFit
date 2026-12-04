import { Link } from 'react-router-dom'
import { Star, MapPin } from 'lucide-react'
import useFetch from '../hooks/useFetch'

export default function HomeTeachers({ lang }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const { data, loading, error } = useFetch('/skills?limit=4')
  const teachers = data?.skills || []

  return (
    <section className="bg-cream-200/50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">{t('People You Can Learn From', 'যাদের কাছ থেকে শিখতে পারেন')}</h2>
            <p className="section-sub">{t('Skilled neighbours ready to share knowledge.', 'জ্ঞান ভাগ করে নিতে প্রস্তুত দক্ষ প্রতিবেশী।')}</p>
          </div>
          <Link to="/skills" className="hidden sm:inline-flex btn-secondary text-sm">
            {t('View all', 'সব দেখুন')}
          </Link>
        </div>
        {loading && <p className="text-sm text-forest-500">{t('Loading...', 'লোড হচ্ছে...')}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {teachers.map((p) => (
            <Link key={p.id} to="/skills" className="card p-5 hover:shadow-card transition">
              <div className="w-12 h-12 rounded-full bg-forest-100 flex items-center justify-center text-forest-700 font-bold text-lg mb-3">
                {p.name?.charAt(0)}
              </div>
              <h3 className="font-semibold text-forest-800">{p.name}</h3>
              <p className="text-sm text-forest-600 mt-0.5">{lang === 'bn' ? p.skillBn : p.skill}</p>
              <div className="flex items-center gap-3 mt-3 text-xs text-forest-500">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{p.location}</span>
                <span className="flex items-center gap-1 text-gold-600"><Star className="w-3 h-3 fill-current" />{p.rating}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}