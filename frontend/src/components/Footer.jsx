import { Link } from 'react-router-dom'
import { Briefcase } from 'lucide-react'

export default function Footer({ lang }) {
  const t = (en, bn) => (lang === 'bn' ? bn : en)

  return (
    <footer className="bg-forest-900 text-forest-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-full bg-forest-500 flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-display font-bold text-white">SkillFit</span>
            </div>
            <p className="text-sm text-forest-300 max-w-md leading-relaxed">
              {t(
                'A platform to learn new skills, teach what you know, and find part-time work opportunities near you.',
                'নতুন দক্ষতা শিখুন, যা জানেন শেখান, এবং আপনার কাছাকাছি পার্ট-টাইম কাজের সুযোগ খুঁজুন।'
              )}
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
              {t('Explore', 'এক্সপ্লোর')}
            </h4>
            <ul className="space-y-2 text-sm text-forest-300">
              <li><Link to="/skills" className="hover:text-white transition">{t('Skill Exchange', 'স্কিল এক্সচেঞ্জ')}</Link></li>
              <li><Link to="/jobs" className="hover:text-white transition">{t('Quick Jobs', 'কুইক জব')}</Link></li>
              <li><Link to="/login" className="hover:text-white transition">{t('Login', 'লগইন')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
              {t('Categories', 'ক্যাটাগরি')}
            </h4>
            <ul className="space-y-2 text-sm text-forest-300">
              <li><Link to="/category/education" className="hover:text-white transition">{t('Education', 'শিক্ষা')}</Link></li>
              <li><Link to="/category/home-repair" className="hover:text-white transition">{t('Home Services', 'গৃহসেবা')}</Link></li>
              <li><Link to="/category/food" className="hover:text-white transition">{t('Homemade Food', 'হোমমেড খাবার')}</Link></li>
              <li><Link to="/category/tailoring" className="hover:text-white transition">{t('Tailoring', 'টেইলারিং')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-forest-700 mt-10 pt-6 text-center text-xs text-forest-400">
          © {new Date().getFullYear()} SkillFit. {t('All rights reserved.', 'সর্বস্বত্ব সংরক্ষিত।')}
        </div>
      </div>
    </footer>
  )
}
