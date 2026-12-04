// [api-patched]
import { Link } from 'react-router-dom'
import {
  GraduationCap, Palette, Scissors, PartyPopper, Wrench, Car, ChefHat,
  Sparkles, Briefcase, Clock, ShieldCheck, ArrowRight, Star, MapPin,
} from 'lucide-react'
import { FEATURES, HOW_STEPS } from '../data/content'
import { useCategories } from '../context/CategoriesContext'
import HomeTeachers from '../components/HomeTeachers'
import HomeJobs from '../components/HomeJobs'

const iconMap = {
  GraduationCap, Palette, Scissors, PartyPopper, Wrench, Car, ChefHat,
  Sparkles, Briefcase, Clock, ShieldCheck,
}

export default function Home({ lang }) {
  const CATEGORIES = useCategories()
  const t = (en, bn) => (lang === 'bn' ? bn : en)

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-forest-800 via-forest-700 to-forest-900 text-white">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, #52A585 0%, transparent 50%), radial-gradient(circle at 80% 20%, #D4A84B 0%, transparent 40%)'
        }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-forest-100 text-xs font-medium mb-5 border border-white/20">
                {t('Learn · Teach · Earn', 'শিখুন · শেখান · উপার্জন করুন')}
              </span>
              <h1 className="text-4xl md:text-5xl font-display font-bold leading-tight mb-5">
                {lang === 'bn' ? (
                  <>নিজের দক্ষতা শেখান,<br />নতুন কিছু শিখুন,<br />কাজের সুযোগ খুঁজুন।</>
                ) : (
                  <>Learn Something New.<br />Find Work.<br />Make Opportunities.</>
                )}
              </h1>
              <p className="text-forest-100/90 text-lg mb-8 max-w-lg">
                {t(
                  'Connect with skilled people near you. Exchange skills with Time Credits or find short-term work.',
                  'আপনার কাছাকাছি দক্ষ মানুষদের সাথে যুক্ত হন। টাইম ক্রেডিট দিয়ে স্কিল এক্সচেঞ্জ করুন বা স্বল্পমেয়াদী কাজ খুঁজুন।'
                )}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/skills" className="btn-gold">
                  {t('Explore Skills', 'স্কিল দেখুন')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/jobs" className="btn-secondary bg-white/10 border-white/30 text-white hover:bg-white/20">
                  {t('Browse Jobs', 'কাজ দেখুন')}
                </Link>
              </div>
            </div>

            {/* Side cards */}
            <div className="space-y-4">
              <Link to="/skills" className="block card p-5 hover:shadow-card transition group bg-white/95">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-forest-100 flex items-center justify-center shrink-0">
                    <Sparkles className="w-6 h-6 text-forest-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-forest-800 group-hover:text-forest-600 transition">
                      {t('Skill Exchange', 'স্কিল এক্সচেঞ্জ')}
                    </h3>
                    <p className="text-sm text-forest-600 mt-1">
                      {t('Teach what you know. Learn what you need.', 'যা জানেন শেখান। যা চাই শিখুন।')}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-forest-400 ml-auto group-hover:translate-x-1 transition" />
                </div>
              </Link>
              <Link to="/jobs" className="block card p-5 hover:shadow-card transition group bg-white/95">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gold-500/15 flex items-center justify-center shrink-0">
                    <Briefcase className="w-6 h-6 text-gold-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-forest-800 group-hover:text-forest-600 transition">
                      {t('Quick Jobs', 'কুইক জব')}
                    </h3>
                    <p className="text-sm text-forest-600 mt-1">
                      {t('Post or apply for short-term local work.', 'স্বল্পমেয়াদী স্থানীয় কাজ দিন বা নিন।')}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-forest-400 ml-auto group-hover:translate-x-1 transition" />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {FEATURES.map((f) => {
            const Icon = iconMap[f.icon]
            return (
              <div key={f.titleEn} className="card p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-forest-50 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-forest-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-forest-800">{lang === 'bn' ? f.titleBn : f.titleEn}</p>
                  <p className="text-xs text-forest-500 hidden sm:block">{lang === 'bn' ? f.descBn : f.descEn}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="section-title">{t('Browse by Category', 'ক্যাটাগরি অনুযায়ী দেখুন')}</h2>
          <p className="section-sub mx-auto">
            {t('Seven service areas to learn, teach or find work.', 'শিখতে, শেখাতে বা কাজ খুঁজতে সাতটি সেবা ক্ষেত্র।')}
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
          {CATEGORIES.map((c) => {
            const Icon = iconMap[c.icon]
            return (
              <Link
                key={c.id}
                to={`/category/${c.id}`}
                className="card p-5 text-center hover:shadow-card transition group"
              >
                <div className={`w-14 h-14 ${c.color} rounded-full flex items-center justify-center mx-auto mb-3 shadow-soft group-hover:scale-105 transition`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-sm font-semibold text-forest-800">
                  {lang === 'bn' ? c.nameBn : c.nameEn}
                </h3>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Teachers */}
      <HomeTeachers lang={lang} />

      {/* Latest jobs */}
      <HomeJobs lang={lang} />

      {/* How it works */}
      <section className="bg-forest-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display">{t('How SkillFit Works', 'SkillFit কীভাবে কাজ করে')}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {HOW_STEPS.map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 rounded-full bg-forest-600 text-gold-400 font-display text-xl font-bold flex items-center justify-center mx-auto mb-4 border border-forest-500">
                  {s.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{lang === 'bn' ? s.titleBn : s.titleEn}</h3>
                <p className="text-sm text-forest-200">{lang === 'bn' ? s.descBn : s.descEn}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="card bg-gradient-to-r from-forest-700 to-forest-800 text-white p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-3xl font-display mb-3">
            {t('Ready to start?', 'শুরু করতে প্রস্তুত?')}
          </h2>
          <p className="text-forest-100 mb-6 max-w-lg mx-auto">
            {t(
              'Create a free account and join a community of learners, teachers and local workers.',
              'বিনামূল্যে অ্যাকাউন্ট তৈরি করুন এবং শিক্ষার্থী, শিক্ষক ও স্থানীয় কর্মীদের কমিউনিটিতে যোগ দিন।'
            )}
          </p>
          <Link to="/login" className="btn-gold inline-flex">
            {t('Get Started Free', 'বিনামূল্যে শুরু করুন')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
