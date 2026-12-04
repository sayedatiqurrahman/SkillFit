import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { CATEGORIES } from "../data/mock";
import { t } from "../data/i18n";

export default function JobCard({ job, lang }) {
  const cat = CATEGORIES.find((c) => c.id === job.category);

  return (
    <Link
      to={`/jobs/${job.id}`}
      className="card group hover:shadow-card transition-shadow duration-300"
    >
      <div className="relative h-44 bg-gradient-to-br from-brand-50 to-cream-100 flex items-center justify-center">
        <span className="text-5xl">{cat?.emoji || "💼"}</span>
        {job.tag && (
          <span className="absolute top-3 right-3 bg-brand-700 text-white text-[11px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1">
            🔥 {job.tag}
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs text-brand-600 font-medium mb-1">
          {lang === "bn" ? cat?.nameBn : cat?.nameEn}
        </p>
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-brand-700 transition">
          {lang === "bn" ? job.titleBn : job.titleEn}
        </h3>
        <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
          <MapPin className="w-3.5 h-3.5" />
          {job.location}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-brand-800">
            {job.budget}
          </span>
          <span className="text-xs text-brand-600 font-medium">
            {t(lang, "apply")} →
          </span>
        </div>
      </div>
    </Link>
  );
}
