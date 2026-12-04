import { Link } from "react-router-dom";
import { ShoppingBag, MessageCircle, Store, ArrowUp } from "lucide-react";

export default function FloatingNav() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <div className="fixed right-3 bottom-6 z-40 flex flex-col gap-2">
      <Link
        to="/jobs"
        className="w-12 h-12 rounded-2xl bg-brand-800 text-white shadow-lg flex flex-col items-center justify-center hover:bg-brand-700 transition text-[10px]"
      >
        <ShoppingBag className="w-4 h-4 mb-0.5" />
        Bag
      </Link>
      <a
        href="https://wa.me/8801700000000"
        target="_blank"
        rel="noreferrer"
        className="w-12 h-12 rounded-2xl bg-white text-brand-800 border border-cream-200 shadow-lg flex flex-col items-center justify-center hover:bg-brand-50 transition text-[10px]"
      >
        <MessageCircle className="w-4 h-4 mb-0.5" />
        Chat
      </a>
      <Link
        to="/jobs"
        className="w-12 h-12 rounded-2xl bg-white text-brand-800 border border-cream-200 shadow-lg flex flex-col items-center justify-center hover:bg-brand-50 transition text-[10px]"
      >
        <Store className="w-4 h-4 mb-0.5" />
        Jobs
      </Link>
      <button
        onClick={scrollTop}
        className="w-12 h-12 rounded-2xl bg-white text-brand-800 border border-cream-200 shadow-lg flex flex-col items-center justify-center hover:bg-brand-50 transition text-[10px]"
      >
        <ArrowUp className="w-4 h-4 mb-0.5" />
        Top
      </button>
    </div>
  );
}
