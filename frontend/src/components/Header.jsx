import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Search, User, ShoppingBag, Menu, X } from "lucide-react";
import { CATEGORIES } from "../data/mock";
import { t } from "../data/i18n";

export default function Header({ lang, setLang }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-cream-50/95 backdrop-blur border-b border-cream-200">
      {/* Top bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-xs">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder={t(lang, "searchPlaceholder")}
                className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-cream-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
              />
            </div>
          </div>

          {/* Logo */}
          <Link to="/" className="flex flex-col items-center shrink-0">
            <span className="text-2xl font-display font-bold text-brand-800 tracking-wide">
              SkillFit
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-brand-500 -mt-0.5">
              Skills & Work
            </span>
          </Link>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 justify-end">
            {/* Language */}
            <div className="hidden sm:flex items-center bg-white rounded-full border border-cream-200 p-0.5 text-xs font-medium">
              <button
                onClick={() => setLang("en")}
                className={`px-3 py-1.5 rounded-full transition ${
                  lang === "en"
                    ? "bg-brand-800 text-white"
                    : "text-gray-600 hover:text-brand-700"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("bn")}
                className={`px-3 py-1.5 rounded-full transition ${
                  lang === "bn"
                    ? "bg-brand-800 text-white"
                    : "text-gray-600 hover:text-brand-700"
                }`}
              >
                বাংলা
              </button>
            </div>

            <Link
              to="/login"
              className="w-9 h-9 rounded-full bg-white border border-cream-200 flex items-center justify-center hover:bg-brand-50 transition"
            >
              <User className="w-4 h-4 text-brand-800" />
            </Link>

            <Link
              to="/jobs"
              className="relative w-9 h-9 rounded-full bg-white border border-cream-200 flex items-center justify-center hover:bg-brand-50 transition"
            >
              <ShoppingBag className="w-4 h-4 text-brand-800" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-700 text-white text-[10px] rounded-full flex items-center justify-center">
                0
              </span>
            </Link>

            <button
              className="md:hidden p-2"
              onClick={() => setOpen(!open)}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Category nav */}
      <div className="border-t border-cream-200 bg-cream-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <nav className="hidden md:flex items-center justify-center gap-1 py-2 overflow-x-auto">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3 py-1.5 text-sm rounded-full transition ${
                  isActive
                    ? "text-brand-800 font-semibold border-b-2 border-brand-700"
                    : "text-gray-600 hover:text-brand-700"
                }`
              }
            >
              {t(lang, "home")}
            </NavLink>
            <NavLink
              to="/jobs"
              className={({ isActive }) =>
                `px-3 py-1.5 text-sm rounded-full transition ${
                  isActive
                    ? "text-brand-800 font-semibold border-b-2 border-brand-700"
                    : "text-gray-600 hover:text-brand-700"
                }`
              }
            >
              {t(lang, "browse")}
            </NavLink>
            {CATEGORIES.map((c) => (
              <Link
                key={c.id}
                to={`/category/${c.id}`}
                className="px-3 py-1.5 text-sm text-gray-600 hover:text-brand-700 flex items-center gap-1.5 whitespace-nowrap"
              >
                <span className="text-base">{c.emoji}</span>
                {lang === "bn" ? c.nameBn : c.nameEn}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-cream-200 bg-white px-4 py-4 space-y-2">
          <Link to="/" onClick={() => setOpen(false)} className="block py-2 text-sm">
            {t(lang, "home")}
          </Link>
          <Link to="/jobs" onClick={() => setOpen(false)} className="block py-2 text-sm">
            {t(lang, "browse")}
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/category/${c.id}`}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm"
            >
              {c.emoji} {lang === "bn" ? c.nameBn : c.nameEn}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
            <button
              onClick={() => setLang("en")}
              className={`flex-1 py-2 rounded-full text-sm ${
                lang === "en" ? "bg-brand-800 text-white" : "bg-cream-100"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("bn")}
              className={`flex-1 py-2 rounded-full text-sm ${
                lang === "bn" ? "bg-brand-800 text-white" : "bg-cream-100"
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
