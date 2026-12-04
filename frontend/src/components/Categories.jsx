import { Link } from "react-router-dom";
import { CATEGORIES } from "../data/mock";
import { t } from "../data/i18n";

export default function Categories({ lang }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h2 className="section-title mb-10">
        {t(lang, "categories")}
      </h2>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-4 md:gap-6">
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            to={`/category/${c.id}`}
            className="group flex flex-col items-center text-center"
          >
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white border-2 border-gold-400/40 shadow-soft flex items-center justify-center text-3xl md:text-4xl mb-3 group-hover:border-brand-600 group-hover:scale-105 transition-all duration-300">
              {c.emoji}
            </div>
            <span className="text-sm font-medium text-gray-800 group-hover:text-brand-700 transition">
              {lang === "bn" ? c.nameBn : c.nameEn}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
