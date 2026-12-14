import { lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter, Routes, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource-variable/manrope/index.css";
import "./style.css";
import "./mobile.css";
import { useApp } from "./store";
import Home from "./Home";
const Admin = lazy(() => import("./Admin"));
const Visits = lazy(() => import("./Visits"));
const Router =
  location.hostname.endsWith("github.io") ||
  location.pathname.includes("/lume/")
    ? HashRouter
    : BrowserRouter;
function App() {
  useEffect(() => {
    const vp = window.visualViewport;
    if (!vp) return;
    const fit = () => {
      if (vp.scale !== 1) return;
      const keyboard = window.innerHeight - vp.height > 110;
      document.documentElement.style.setProperty(
        "--view-height",
        keyboard ? vp.height + "px" : "100dvh",
      );
      document.documentElement.style.setProperty(
        "--view-top",
        keyboard ? vp.offsetTop + "px" : "0px",
      );
      document.documentElement.classList.toggle("keyboard", keyboard);
    };
    fit();
    vp.addEventListener("resize", fit);
    vp.addEventListener("scroll", fit);
    return () => {
      vp.removeEventListener("resize", fit);
      vp.removeEventListener("scroll", fit);
    };
  }, []);
  const {
    d: { cfg },
    book,
    account,
    msg,
  } = useApp();
  useEffect(() => {
    document.documentElement.dataset.theme = String(cfg.theme);
    document.documentElement.style.setProperty("--gold", cfg.accent);
    document.documentElement.style.setProperty(
      "--display",
      '"' + cfg.font + '",serif',
    );
    document.title = cfg.name + " | Hair Studio";
  }, [cfg]);
  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <Suspense fallback={<div className="loading">Carregando…</div>}>
          <Routes>
            <Route path="/admin/*" element={<Admin />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
        {(book || account) && (
          <Suspense fallback={<div className="loading">Abrindo agenda…</div>}>
            <Visits key={book ? "book" : "me"} />
          </Suspense>
        )}
        {msg && (
          <div className="toast" role="status">
            {msg}
          </div>
        )}
      </Router>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
