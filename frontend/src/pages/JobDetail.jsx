import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin } from 'lucide-react'
import ApplyModal from '../components/ApplyModal'
import { useAuth, userId } from '../context/AuthContext'
import { useCategories } from '../context/CategoriesContext'
import useFetch from '../hooks/useFetch'

export default function JobDetail({ lang }) {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const categories = useCategories()
  const [applyOpen, setApplyOpen] = useState(false)
  const [applied, setApplied] = useState(false)
  const { data, loading, error } = useFetch(`/jobs/${id}`)
  const { data: applicationsData } = useFetch('/applications/mine', { skip: !user })
  const job = data?.job
  const category = categories.find((item) => item.id === job?.category)
  const alreadyApplied =
    applied || applicationsData?.applications?.some((application) => application.job?.id === id)
  const isOwner = user && job?.postedBy?.id === userId(user)
  const t = (en, bn) => (lang === 'bn' ? bn : en)

  if (loading) {
    return <div className="py-20 text-center text-forest-500">{t('Loading job...', 'কাজ লোড হচ্ছে...')}</div>
  }

  if (error || !job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-forest-600">{error || t('Job not found', 'কাজ পাওয়া যায়নি')}</p>
        <Link to="/jobs" className="mt-4 inline-flex text-forest-700 underline">
          {t('Back to jobs', 'কাজের তালিকায় ফিরুন')}
        </Link>
      </div>
    )
  }

  const onApply = () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/jobs/${job.id}`)}`)
      return
    }
    setApplyOpen(true)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/jobs" className="mb-6 inline-flex items-center gap-1.5 text-sm text-forest-600 hover:text-forest-800">
        <ArrowLeft className="h-4 w-4" />
        {t('Back to jobs', 'কাজের তালিকায় ফিরুন')}
      </Link>

      <article className="card p-6 md:p-8">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-forest-600">
              {category ? (lang === 'bn' ? category.nameBn : category.nameEn) : job.category}
            </p>
            <h1 className="mt-1 text-2xl font-display font-bold text-forest-800">
              {lang === 'bn' ? job.titleBn : job.title}
            </h1>
          </div>
          <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-medium text-forest-700">
            {job.status}
          </span>
        </div>

        <div className="mb-6 flex flex-wrap gap-4 text-sm text-forest-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {job.location}{job.city ? `, ${job.city}` : ''}
          </span>
          <span>{job.type}</span>
          <span className="font-semibold text-forest-800">{job.budget}</span>
        </div>

        <p className="whitespace-pre-line leading-relaxed text-forest-700">
          {lang === 'bn' && job.descriptionBn ? job.descriptionBn : job.description}
        </p>

        <div className="mt-8 border-t border-cream-200 pt-5">
          <p className="text-sm text-forest-500">
            {t('Posted by', 'পোস্ট করেছেন')} {job.postedBy?.name || t('SkillFit member', 'SkillFit সদস্য')}
            {' · '}{job.applicationsCount} {t('applications', 'টি আবেদন')}
          </p>
          <div className="mt-4">
            {isOwner ? (
              <Link to="/dashboard" className="btn-secondary text-sm">
                {t('Manage this post', 'এই পোস্ট পরিচালনা করুন')}
              </Link>
            ) : alreadyApplied ? (
              <span className="inline-flex rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
                {t('You have applied', 'আপনি আবেদন করেছেন')}
              </span>
            ) : job.status !== 'open' ? (
              <span className="text-sm text-forest-500">{t('This job is no longer open.', 'এই কাজের আবেদন বন্ধ।')}</span>
            ) : (
              <button type="button" onClick={onApply} className="btn-primary text-sm">
                {t('Apply Now', 'আবেদন করুন')}
              </button>
            )}
          </div>
        </div>
      </article>

      {applyOpen && (
        <ApplyModal
          job={job}
          lang={lang}
          onClose={() => setApplyOpen(false)}
          onDone={() => {
            setApplied(true)
            setApplyOpen(false)
          }}
        />
      )}
    </div>
  )
}
