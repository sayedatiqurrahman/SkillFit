import { Leaf, Globe, Banknote, Phone } from "lucide-react";
import { FEATURES } from "../data/mock";
import { t } from "../data/i18n";

const icons = {
  leaf: Leaf,
  globe: Globe,
  cash: Banknote,
  phone: Phone,
};

export default function Features({ lang }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-2 mb-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {FEATURES.map((f) => {
          const Icon = icons[f.icon];
          return (
            <div
              key={f.icon}
              className="bg-white rounded-2xl border border-cream-200 shadow-soft p-4 md:p-5 flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-brand-700" />
              </div>
              <div>
                <p className="font-semibold text-sm text-brand-900">
                  {lang === "bn" ? f.titleBn : f.titleEn}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {lang === "bn" ? f.descBn : f.descEn}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
