import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { t } from "../data/i18n";

export default function Hero({ lang }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Main banner */}
        <div className="lg:col-span-3 relative rounded-3xl overflow-hidden min-h-[320px] md:min-h-[380px] bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-brand-400 blur-3xl" />
            <div className="absolute bottom-0 left-20 w-48 h-48 rounded-full bg-gold-400 blur-3xl" />
          </div>
          <div className="relative h-full flex flex-col justify-center p-8 md:p-12 text-white">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold leading-tight mb-4 max-w-lg">
              {t(lang, "heroTitle")}
            </h1>
            <p className="text-brand-100 text-sm md:text-base max-w-md mb-8 leading-relaxed">
              {t(lang, "heroSubtitle")}
            </p>
            <div>
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur border border-white/30 text-white px-6 py-3 rounded-full font-medium transition"
              >
                {t(lang, "orderNow")}
                <span className="w-8 h-8 rounded-full bg-gold-400 text-brand-900 flex items-center justify-center">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Side cards */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          <div className="flex-1 relative rounded-3xl overflow-hidden min-h-[160px] bg-gradient-to-r from-amber-800 to-amber-600 p-6 flex flex-col justify-end">
            <p className="text-amber-100 text-xs uppercase tracking-wider mb-1">
              {lang === "bn" ? "স্কিল এক্সচেঞ্জ" : "Skill Exchange"}
            </p>
            <h3 className="text-white text-xl font-display font-semibold mb-3">
              {lang === "bn" ? "শেখুন ও শেখান" : "Learn & Teach"}
            </h3>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 self-start bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-2 rounded-full transition"
            >
              {t(lang, "explore")}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 relative rounded-3xl overflow-hidden min-h-[160px] bg-gradient-to-r from-rose-800 to-rose-600 p-6 flex flex-col justify-end">
            <p className="text-rose-100 text-xs uppercase tracking-wider mb-1">
              {lang === "bn" ? "কুইক জবস" : "Quick Jobs"}
            </p>
            <h3 className="text-white text-xl font-display font-semibold mb-3">
              {lang === "bn" ? "দ্রুত আয়ের সুযোগ" : "Earn Fast"}
            </h3>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 self-start bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-2 rounded-full transition"
            >
              {t(lang, "explore")}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
