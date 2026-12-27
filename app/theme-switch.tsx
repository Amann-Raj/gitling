"use client";
import { useEffect, useState } from "react";

export function ThemeSwitch() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      let pref;
      try {
        pref = localStorage.getItem("gitling-theme");
      } catch {}
      const night = pref === "dark" || (pref !== "light" && system.matches);
      document.documentElement.dataset.theme = night ? "dark" : "light";
      setDark(night);
    };
    sync();
    system.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      system.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  function change() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setDark(!dark);
    try {
      localStorage.setItem("gitling-theme", next);
    } catch {}
  }
  return (
    <button
      type="button"
      className="theme-switch"
      aria-label="Dark mode"
      role="switch"
      aria-checked={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={change}
    >
      <svg
        className="theme-moon"
        aria-hidden="true"
        viewBox="0 0 20 20"
        shapeRendering="crispEdges"
      >
        <path
          fill="#4a4379"
          d="M7 1h4v2H9v2H8v4h2v2h2v1h4v-2h2V9h1v5h-2v2h-2v2H6v-1H4v-2H2v-2H1V7h1V5h2V3h3z"
        />
        <path
          fill="#9688db"
          d="M6 4h2v1H7v5h2v2h2v1h5v2h-2v1H6v-1H5v-2H3V7h1V5h2z"
        />
        <path
          fill="#e68a25"
          d="M14 1h1v2h2v1h-2v2h-1V4h-2V3h2zM18 6h1v1h1v1h-1v1h-1V8h-1V7h1z"
        />
      </svg>
      <svg
        className="theme-sun"
        aria-hidden="true"
        viewBox="0 0 20 20"
        shapeRendering="crispEdges"
      >
        <path
          fill="#ffb52f"
          d="M9 0h2v3H9zm0 17h2v3H9zM0 9h3v2H0zm17 0h3v2h-3zM3 3h2v2H3zm12 0h2v2h-2zM3 15h2v2H3zm12 0h2v2h-2zM7 5h6v2h2v6h-2v2H7v-2H5V7h2z"
        />
        <path fill="#ffed8e" d="M7 6h5v1h1v5h-2v1H7v-2H6V8h1z" />
      </svg>
    </button>
  );
}
