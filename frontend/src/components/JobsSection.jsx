import { Link } from "react-router-dom";
import { JOBS } from "../data/mock";
import JobCard from "./JobCard";
import { t } from "../data/i18n";

export default function JobsSection({ lang }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-end justify-between mb-8">
        <h2 className="section-title text-left">
          {t(lang, "ourJobs")}
        </h2>
        <Link
          to="/jobs"
          className="text-sm font-medium text-brand-700 hover:text-brand-900 hidden sm:block"
        >
          {t(lang, "viewAll")} →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {JOBS.map((job) => (
          <JobCard key={job.id} job={job} lang={lang} />
        ))}
      </div>

      <div className="text-center mt-8 sm:hidden">
        <Link to="/jobs" className="btn-primary inline-block">
          {t(lang, "viewAll")}
        </Link>
      </div>
    </section>
  );
}
