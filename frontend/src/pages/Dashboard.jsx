import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  BookOpen,
  CalendarDays,
  Coins,
  Send,
  Phone,
  MessageCircle,
  User,
  MapPin,
  CheckCircle2,
  XCircle,
  Trash2,
  Plus,
  RefreshCw,
} from 'lucide-react'
import { api } from '../lib/api'
import { inputCls } from '../lib/ui'
import { useAuth } from '../context/AuthContext'
import { useCategories } from '../context/CategoriesContext'

export default function Dashboard({ lang }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)
  const { user, refreshUser } = useAuth()
  const categories = useCategories()

  const [tab, setTab] = useState('posts')
  const [jobs, setJobs] = useState([])
  const [appsByJob, setAppsByJob] = useState({}) // jobId -> applications[]
  const [myApps, setMyApps] = useState([])
  const [mySkills, setMySkills] = useState([])
  const [sessions, setSessions] = useState([])
  const [creditData, setCreditData] = useState({ balance: 0, transactions: [] })
  const [skillForm, setSkillForm] = useState({
    title: '',
    category: 'education',
    creditsPerHour: '1',
    description: '',
  })
  const [skillError, setSkillError] = useState('')
  const [skillSaving, setSkillSaving] = useState(false)
  const [reviewRatings, setReviewRatings] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [expanded, setExpanded] = useState({}) // jobId -> bool

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [jobsRes, appsRes, sessionsRes, skillsRes, creditsRes] = await Promise.all([
        api('/jobs/mine'),
        api('/applications/mine'),
        api('/sessions/mine'),
        api('/skills/mine'),
        api('/credits'),
      ])
      const list = jobsRes.jobs || []
      setJobs(list)
      setMyApps(appsRes.applications || [])
      setSessions(sessionsRes.sessions || [])
      setMySkills(skillsRes.skills || [])
      setCreditData(creditsRes)

      // Load applicants for each posted job
      const map = {}
      await Promise.all(
        list.map(async (job) => {
          try {
            const r = await api(`/jobs/${job.id}/applications`)
            map[job.id] = r.applications || []
          } catch {
            map[job.id] = []
          }
        })
      )
      setAppsByJob(map)
    } catch (err) {
      setError(err.message || 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const toggleExpand = (jobId) => {
    setExpanded((e) => ({ ...e, [jobId]: !e[jobId] }))
  }

  const handleAccept = async (appId, jobId) => {
    if (!confirm(t('Accept this applicant and assign the job?', 'এই আবেদনকারীকে অ্যাসাইন করবেন?'))) return
    setBusyId(appId)
    try {
      await api(`/applications/${appId}/status`, { method: 'PATCH', body: { status: 'accepted' } })
      await load()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleReject = async (appId) => {
    if (!confirm(t('Reject this application?', 'এই আবেদন বাতিল করবেন?'))) return
    setBusyId(appId)
    try {
      await api(`/applications/${appId}/status`, { method: 'PATCH', body: { status: 'rejected' } })
      await load()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleCreateSkill = async (event) => {
    event.preventDefault()
    setSkillSaving(true)
    setSkillError('')
    try {
      await api('/skills', {
        method: 'POST',
        body: {
          ...skillForm,
          creditsPerHour: Number(skillForm.creditsPerHour),
        },
      })
      setSkillForm({ title: '', category: 'education', creditsPerHour: '1', description: '' })
      await load()
    } catch (err) {
      setSkillError(err.message || 'Failed to create skill')
    } finally {
      setSkillSaving(false)
    }
  }

  const handleSessionStatus = async (sessionId, status) => {
    setBusyId(sessionId)
    try {
      await api(`/sessions/${sessionId}/status`, { method: 'PATCH', body: { status } })
      if (status === 'completed') await refreshUser()
      await load()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleReviewSession = async (sessionId) => {
    setBusyId(sessionId)
    try {
      await api(`/sessions/${sessionId}/review`, {
        method: 'POST',
        body: { rating: Number(reviewRatings[sessionId] || 5) },
      })
      await load()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleCompleteDelete = async (jobId) => {
    if (
      !confirm(
        t(
          'Mark job complete and delete this post? This cannot be undone.',
          'কাজ সম্পন্ন করে পোস্ট মুছে ফেলবেন? এটা ফেরত আনা যাবে না।'
        )
      )
    )
      return
    setBusyId(jobId)
    try {
      await api(`/jobs/${jobId}`, { method: 'DELETE' })
      await load()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleDeleteOpen = async (jobId) => {
    if (!confirm(t('Delete this job post?', 'এই জব পোস্ট মুছবেন?'))) return
    setBusyId(jobId)
    try {
      await api(`/jobs/${jobId}`, { method: 'DELETE' })
      await load()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const contactHref = (phone) => {
    if (!phone) return null
    const clean = String(phone).replace(/\s+/g, '')
    return `tel:${clean}`
  }

  const whatsappHref = (phone) => {
    if (!phone) return null
    const digits = String(phone).replace(/\D/g, '')
    const withCountry = digits.startsWith('880') ? digits : digits.startsWith('0') ? `88${digits}` : `880${digits}`
    return `https://wa.me/${withCountry}`
  }

  const statusBadge = (status) => {
    const map = {
      open: 'bg-green-100 text-green-800',
      in_progress: 'bg-blue-100 text-blue-800',
      completed: 'bg-gray-100 text-gray-700',
      closed: 'bg-gray-100 text-gray-600',
      pending: 'bg-amber-100 text-amber-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-700',
      withdrawn: 'bg-gray-100 text-gray-600',
    }
    return map[status] || 'bg-gray-100 text-gray-700'
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-forest-500">
        {t('Loading dashboard...', 'ড্যাশবোর্ড লোড হচ্ছে...')}
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-forest-800">
            {t('Dashboard', 'ড্যাশবোর্ড')}
          </h1>
          <p className="text-forest-600 text-sm mt-1">
            {t('Welcome', 'স্বাগতম')}, {user?.name}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={load} className="btn-secondary text-sm">
            <RefreshCw className="w-4 h-4" />
            {t('Refresh', 'রিফ্রেশ')}
          </button>
          <Link to="/jobs/new" className="btn-primary text-sm">
            <Plus className="w-4 h-4" />
            {t('Post a Job', 'জব পোস্ট করুন')}
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-700 text-sm border border-red-100">{error}</div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="card p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-forest-50 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-forest-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-forest-800">{jobs.length}</p>
            <p className="text-sm text-forest-500">{t('My Posts', 'আমার পোস্ট')}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-forest-800">
              {Object.values(appsByJob).reduce((n, arr) => n + (arr?.length || 0), 0)}
            </p>
            <p className="text-sm text-forest-500">{t('Total Applicants', 'মোট আবেদনকারী')}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gold-500/15 flex items-center justify-center">
            <Send className="w-5 h-5 text-gold-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-forest-800">{myApps.length}</p>
            <p className="text-sm text-forest-500">{t('My Applications', 'আমার আবেদন')}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-forest-800">{mySkills.length}</p>
            <p className="text-sm text-forest-500">{t('My Skills', 'আমার দক্ষতা')}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-cyan-50 flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-cyan-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-forest-800">{sessions.length}</p>
            <p className="text-sm text-forest-500">{t('Skill Sessions', 'দক্ষতা সেশন')}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center">
            <Coins className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-forest-800">{creditData.balance}</p>
            <p className="text-sm text-forest-500">{t('Time Credits', 'টাইম ক্রেডিট')}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-cream-300 mb-6">
        {[
          ['posts', t('My Posts', 'আমার পোস্ট')],
          ['applications', t('My Applications', 'আমার আবেদন')],
          ['skills', t('My Skills', 'আমার দক্ষতা')],
          ['sessions', t('Sessions', 'সেশন')],
          ['credits', t('Credits', 'ক্রেডিট')],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition ${
              tab === value
                ? 'border-forest-600 text-forest-800'
                : 'border-transparent text-forest-500 hover:text-forest-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* My Posts */}
      {tab === 'posts' && (
        <div className="space-y-4">
          {jobs.length === 0 && (
            <div className="card p-10 text-center text-forest-500">
              <p className="mb-4">{t('You have not posted any jobs yet.', 'আপনি এখনো কোনো জব পোস্ট করেননি।')}</p>
              <Link to="/jobs/new" className="btn-primary text-sm inline-flex">
                <Plus className="w-4 h-4" />
                {t('Post a Job', 'জব পোস্ট করুন')}
              </Link>
            </div>
          )}

          {jobs.map((job) => {
            const applicants = appsByJob[job.id] || []
            const isOpen = expanded[job.id] !== false // default open
            const isAssigned = job.status === 'in_progress' || job.hiredUser

            return (
              <div key={job.id} className="card overflow-hidden">
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusBadge(job.status)}`}>
                          {job.status}
                        </span>
                        <span className="text-xs text-forest-500">{job.category}</span>
                      </div>
                      <h3 className="font-semibold text-lg text-forest-800">
                        {lang === 'bn' && job.titleBn ? job.titleBn : job.title}
                      </h3>
                      <p className="text-sm text-forest-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {job.location}
                        {job.budget ? ` · ${job.budget}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {isAssigned && (
                        <button
                          type="button"
                          disabled={busyId === job.id}
                          onClick={() => handleCompleteDelete(job.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium bg-forest-600 text-white hover:bg-forest-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {t('Complete & Delete Post', 'সম্পন্ন করে পোস্ট মুছুন')}
                        </button>
                      )}
                      {job.status === 'open' && (
                        <button
                          type="button"
                          disabled={busyId === job.id}
                          onClick={() => handleDeleteOpen(job.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          {t('Delete', 'মুছুন')}
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpand(job.id)}
                    className="text-sm font-medium text-forest-700 hover:text-forest-900"
                  >
                    {applicants.length} {t('applicants', 'আবেদনকারী')}{' '}
                    {isOpen ? '▲' : '▼'}
                  </button>
                </div>

                {isOpen && (
                  <div className="border-t border-cream-200 bg-cream-50/50 px-5 sm:px-6 py-4">
                    {applicants.length === 0 ? (
                      <p className="text-sm text-forest-500 py-2">
                        {t('No applicants yet.', 'এখনো কোনো আবেদনকারী নেই।')}
                      </p>
                    ) : (
                      <ul className="space-y-3">
                        {applicants.map((app) => {
                          const phone = app.applicant?.phone
                          return (
                            <li
                              key={app.id}
                              className="bg-white rounded-xl border border-cream-300 p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-forest-800">
                                    {app.applicant?.name || t('Applicant', 'আবেদনকারী')}
                                  </span>
                                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusBadge(app.status)}`}>
                                    {app.status}
                                  </span>
                                </div>
                                {app.applicant?.location && (
                                  <p className="text-xs text-forest-500 mt-0.5 flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {app.applicant.location}
                                  </p>
                                )}
                                {app.message && (
                                  <p className="text-sm text-forest-600 mt-2 line-clamp-2">{app.message}</p>
                                )}
                                {app.proposedPrice != null && (
                                  <p className="text-sm font-medium text-forest-700 mt-1">
                                    {t('Proposed', 'প্রস্তাবিত')}: ৳{app.proposedPrice}
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap gap-2 shrink-0">
                                {phone && (
                                  <>
                                    <a
                                      href={contactHref(phone)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-forest-50 text-forest-700 border border-forest-200 hover:bg-forest-100"
                                    >
                                      <Phone className="w-3.5 h-3.5" />
                                      {t('Call', 'কল')}
                                    </a>
                                    <a
                                      href={whatsappHref(phone)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" />
                                      WhatsApp
                                    </a>
                                  </>
                                )}
                                {!phone && (
                                  <span className="text-xs text-forest-400 self-center">
                                    {t('No phone on profile', 'প্রোফাইলে ফোন নেই')}
                                  </span>
                                )}

                                {app.status === 'pending' && job.status === 'open' && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={busyId === app.id}
                                      onClick={() => handleAccept(app.id, job.id)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-forest-600 text-white hover:bg-forest-700 disabled:opacity-50"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      {t('Accept / Assign', 'এক্সেপ্ট / অ্যাসাইন')}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyId === app.id}
                                      onClick={() => handleReject(app.id)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
                                    >
                                      <XCircle className="w-3.5 h-3.5" />
                                      {t('Reject', 'রিজেক্ট')}
                                    </button>
                                  </>
                                )}
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* My Applications */}
      {tab === 'applications' && (
        <div className="space-y-3">
          {myApps.length === 0 && (
            <div className="card p-10 text-center text-forest-500">
              <p className="mb-4">{t('You have not applied to any jobs yet.', 'আপনি এখনো কোনো জবে আবেদন করেননি।')}</p>
              <Link to="/jobs" className="btn-primary text-sm inline-flex">
                {t('Browse Jobs', 'জব দেখুন')}
              </Link>
            </div>
          )}
          {myApps.map((app) => (
            <div key={app.id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className={`text-xs px-2.5 py-1 rounded-full ${statusBadge(app.status)}`}>
                    {app.status}
                  </span>
                </div>
                <h3 className="font-semibold text-forest-800">
                  {lang === 'bn' && app.job?.titleBn ? app.job.titleBn : app.job?.title || t('Job', 'জব')}
                </h3>
                <p className="text-sm text-forest-500 mt-0.5">
                  {app.job?.location}
                  {app.job?.budget ? ` · ${app.job.budget}` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'skills' && (
        <div className="space-y-5">
          <form onSubmit={handleCreateSkill} className="card grid gap-3 p-5 sm:grid-cols-2">
            <h2 className="font-semibold text-forest-800 sm:col-span-2">
              {t('Offer a skill', 'দক্ষতা অফার করুন')}
            </h2>
            <input
              required
              maxLength={120}
              value={skillForm.title}
              onChange={(event) => setSkillForm((form) => ({ ...form, title: event.target.value }))}
              placeholder={t('Skill title', 'দক্ষতার নাম')}
              className={inputCls}
            />
            <select
              value={skillForm.category}
              onChange={(event) => setSkillForm((form) => ({ ...form, category: event.target.value }))}
              className={inputCls}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {lang === 'bn' ? category.nameBn : category.nameEn}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              required
              value={skillForm.creditsPerHour}
              onChange={(event) => setSkillForm((form) => ({ ...form, creditsPerHour: event.target.value }))}
              aria-label={t('Credits per hour', 'প্রতি ঘণ্টার ক্রেডিট')}
              className={inputCls}
            />
            <input
              maxLength={191}
              value={skillForm.description}
              onChange={(event) => setSkillForm((form) => ({ ...form, description: event.target.value }))}
              placeholder={t('Description (optional)', 'বিবরণ (ঐচ্ছিক)')}
              className={inputCls}
            />
            {skillError && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{skillError}</p>}
            <button type="submit" disabled={skillSaving} className="btn-primary text-sm sm:col-span-2 sm:w-fit">
              {skillSaving ? t('Saving...', 'সংরক্ষণ হচ্ছে...') : t('Add skill', 'দক্ষতা যোগ করুন')}
            </button>
          </form>

          {mySkills.length === 0 && (
            <div className="card p-8 text-center text-forest-500">
              <p className="mb-4">{t('You have not listed any skills yet.', 'আপনি এখনো কোনো দক্ষতা যোগ করেননি।')}</p>
              <Link to="/skills" className="btn-secondary text-sm inline-flex">
                {t('Explore Skills', 'দক্ষতা দেখুন')}
              </Link>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {mySkills.map((skill) => (
              <div key={skill.id} className="card p-5">
                <p className="text-xs uppercase tracking-wide text-forest-500">{skill.category}</p>
                <h3 className="mt-1 font-semibold text-forest-800">
                  {lang === 'bn' && skill.titleBn ? skill.titleBn : skill.title}
                </h3>
                <p className="mt-2 text-sm text-forest-600">
                  {skill.creditsPerHour} {t('credits per hour', 'ক্রেডিট প্রতি ঘণ্টা')}
                  {skill.location ? ` · ${skill.location}` : ''}
                </p>
                <p className="mt-1 text-sm text-forest-500">
                  {skill.rating} ★ ({skill.ratingCount}) · {skill.sessions} {t('sessions', 'সেশন')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'sessions' && (
        <div className="space-y-3">
          {sessions.length === 0 && (
            <div className="card p-10 text-center text-forest-500">
              {t('No skill sessions yet.', 'এখনো কোনো দক্ষতা সেশন নেই।')}
            </div>
          )}
          {sessions.map((session) => {
            const isLearner = session.learner.id === user?.id
            const isTeacher = session.teacher.id === user?.id
            const otherPerson = isLearner ? session.teacher : session.learner
            return (
              <div key={session.id} className="card p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className={`text-xs px-2.5 py-1 rounded-full ${statusBadge(session.status)}`}>
                    {session.status}
                  </span>
                  <h3 className="mt-2 font-semibold text-forest-800">{session.offer.title}</h3>
                  <p className="text-sm text-forest-500">
                    {isLearner ? t('Teacher', 'শিক্ষক') : t('Learner', 'শিক্ষার্থী')}: {otherPerson.name}
                  </p>
                </div>
                <p className="text-sm font-medium text-forest-700">
                  {session.hours} {t('hours', 'ঘণ্টা')} · {session.credits} {t('credits', 'ক্রেডিট')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {session.status === 'pending' && isTeacher && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === session.id}
                        onClick={() => handleSessionStatus(session.id, 'accepted')}
                        className="btn-primary text-xs"
                      >
                        {t('Accept', 'গ্রহণ করুন')}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === session.id}
                        onClick={() => handleSessionStatus(session.id, 'declined')}
                        className="btn-secondary text-xs"
                      >
                        {t('Decline', 'প্রত্যাখ্যান')}
                      </button>
                    </>
                  )}
                  {['pending', 'accepted'].includes(session.status) && isLearner && (
                    <button
                      type="button"
                      disabled={busyId === session.id}
                      onClick={() => handleSessionStatus(session.id, 'cancelled')}
                      className="btn-secondary text-xs"
                    >
                      {t('Cancel request', 'অনুরোধ বাতিল')}
                    </button>
                  )}
                  {session.status === 'accepted' && isLearner && (
                    <button
                      type="button"
                      disabled={busyId === session.id}
                      onClick={() => handleSessionStatus(session.id, 'completed')}
                      className="btn-primary text-xs"
                    >
                      {t('Confirm completion', 'সম্পন্ন নিশ্চিত করুন')}
                    </button>
                  )}
                  {session.status === 'completed' && isLearner && !session.reviewedByMe && (
                    <>
                      <select
                        value={reviewRatings[session.id] || 5}
                        onChange={(event) => setReviewRatings((ratings) => ({
                          ...ratings,
                          [session.id]: event.target.value,
                        }))}
                        aria-label={t('Review rating', 'রিভিউ রেটিং')}
                        className="rounded-full border border-cream-300 bg-white px-3 py-1 text-xs"
                      >
                        {[5, 4, 3, 2, 1].map((rating) => (
                          <option key={rating} value={rating}>{rating} ★</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={busyId === session.id}
                        onClick={() => handleReviewSession(session.id)}
                        className="btn-secondary text-xs"
                      >
                        {t('Leave review', 'রিভিউ দিন')}
                      </button>
                    </>
                  )}
                  {session.reviewedByMe && (
                    <span className="text-xs text-forest-500">{t('Reviewed', 'রিভিউ করা হয়েছে')}</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'credits' && (
        <div className="space-y-3">
          <div className="card p-5">
            <p className="text-sm text-forest-500">{t('Available balance', 'বর্তমান ব্যালেন্স')}</p>
            <p className="text-3xl font-bold text-forest-800">
              {creditData.balance} {t('credits', 'ক্রেডিট')}
            </p>
          </div>
          {creditData.transactions.length === 0 && (
            <div className="card p-8 text-center text-forest-500">
              {t('No credit transactions yet.', 'এখনো কোনো ক্রেডিট লেনদেন নেই।')}
            </div>
          )}
          {creditData.transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="card p-4 flex flex-wrap items-center justify-between gap-2 text-sm"
            >
              <div>
                <p className="font-medium text-forest-800">
                  {transaction.reason || transaction.type}
                </p>
                <p className="text-forest-500">{transaction.type}</p>
              </div>
              <div className="text-right">
                <p className={transaction.amount < 0 ? 'font-semibold text-red-600' : 'font-semibold text-green-700'}>
                  {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                </p>
                <p className="text-forest-500">
                  {t('Balance', 'ব্যালেন্স')}: {transaction.balanceAfter}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
