import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import FloatingNav from "./FloatingNav";

export default function Layout({ lang, setLang }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header lang={lang} setLang={setLang} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer lang={lang} />
      <FloatingNav />
    </div>
  );
}
