"use client";
import { useEffect, useState, useRef } from "react";
import { ArrowUp, ArrowUpRight, ChevronRight, Menu, X } from "lucide-react";
import { ThemeSwitch } from "./theme-switch";
import { Pet, Heart } from "./pet";

const destinations = [
  ["demo", "Demo"],
  ["features", "Features"],
  ["companions", "Companions"],
  ["faq", "FAQ"],
] as const;

function Logo() {
  return (
    <a className="logo" href="#top" aria-label="Gitling home">
      <img src="/icon.svg" alt="" width="38" height="31" />
      Gitling
    </a>
  );
}

function Gamepad() {
  return (
    <svg
      width="20"
      height="16"
      aria-hidden="true"
      viewBox="0 0 20 16"
      shapeRendering="crispEdges"
    >
      <path
        fill="#47322c"
        d="M3 2h5v1h4V2h5v1h1v2h1v4h1v5h-1v1h-4v-1h-1v-2H6v2H5v1H1v-1H0V9h1V5h1V3h1z"
      />
      <path
        fill="#ff9558"
        d="M3 4h1V3h3v1h6V3h3v1h1v2h1v4h1v4h-3v-1h-1v-2H5v2H4v1H1v-4h1V6h1z"
      />
      <path
        fill="#5c301a"
        d="M5 5h1v2h2v1H6v2H5V8H3V7h2zM12 8h2v2h-2zm3-2h2v2h-2z"
      />
      <path fill="#fff2d8" d="M8 5h4v1H8z" />
    </svg>
  );
}

export function SiteHeader({ openCards }: { openCards?: () => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const sections = [...destinations.map(([key]) => key), "join"].map((key) =>
      document.getElementById(key),
    );
    const update = () => {
      const threshold = Math.min(window.innerHeight * 0.36, 260);
      let next = "";
      for (const section of sections) {
        if (section && section.getBoundingClientRect().top <= threshold)
          next = section.id;
      }
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 3
      )
        next = "join";
      setActive(next);
    };
    const resize = () => {
      if (window.innerWidth > 760) setOpen(false);
      update();
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <>
      <div id="top" aria-hidden="true" />
      <header
        ref={header}
        className="site-bar"
        onClick={(e) => {
          if ((e.target as Element).closest("a")) setOpen(false);
        }}
      >
        <Logo />
        <div className="bar-actions">
          <ThemeSwitch />
          {openCards ? (
            <button
              className="black join-link"
              onClick={() => {
                setOpen(false);
                openCards();
              }}
            >
              My cards <ArrowUpRight size={16} />
            </button>
          ) : (
            <a
              className="black join-link"
              href="#join"
              aria-current={active === "join" ? "location" : undefined}
            >
              Join waitlist <ArrowUpRight size={16} />
            </a>
          )}
        </div>
        <button
          className="menu"
          ref={trigger}
          aria-expanded={open}
          aria-controls="primary-links"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav
          id="primary-links"
          className={open ? "expanded" : ""}
          aria-label="Main"
        >
          {destinations.map(([key, title]) => (
            <a
              key={key}
              href={"#" + key}
              aria-current={active === key ? "location" : undefined}
            >
              {key === "demo" && <Gamepad />}
              {title}
              <ChevronRight className="menu-arrow" size={16} />
            </a>
          ))}
        </nav>
      </header>
    </>
  );
}

function LittleTrail() {
  return (
    <div className="little-trail" aria-hidden="true">
      <svg
        className="trail-grass"
        viewBox="0 0 120 17"
        shapeRendering="crispEdges"
      >
        <path
          fill="#99bc53"
          d="M0 15h120v2H0zM2 13h2v2H2zm4-2h1v4H6zm4 2h5v2h-5zm9-2h1v5h-1zm75 2h4v2h-4zm7-3h2v5h-2zm8 2h2v4h-2zm5 1h4v2h-4z"
        />
        <path
          fill="#699143"
          d="M10 8h1v7h-1zm-2 3h2v2H8zm3 1h2v1h-2zm92-3h1v6h-1zm1 2h2v2h-2z"
        />
        <path
          fill="#ffad32"
          d="M7 5h2V3h3v2h2v3h-2v2H9V8H7zm94 2h2V5h2v2h1v2h-1v1h-3V9h-1z"
        />
        <path fill="#fff4ca" d="M9 5h3v3H9zm94 2h1v1h-1z" />
        <path fill="#b57339" d="M109 10h3v5h-3z" />
        <path fill="#fc6938" d="M106 10V8h1V6h2V5h4v1h1v2h1v2z" />
        <path fill="white" d="M108 7h2v2h-2zm4-1h1v1h-1z" />
      </svg>
      <Pet id={1} />
      <Pet />
      <Pet id={2} />
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-end wrap">
      <div className="end-row">
        <div className="end-brand">
          <Logo />
          <p>A little friend for your GitHub adventures.</p>
        </div>
        <nav aria-label="Footer">
          {destinations.map(([key, title]) => (
            <a key={key} href={"#" + key}>
              {title}
            </a>
          ))}
        </nav>
      </div>
      <div className="end-border">
        <LittleTrail />
      </div>
      <div className="end-row end-note">
        <span>© {new Date().getFullYear()} Gitling</span>
        <span className="made-with">
          Made with{" "}
          <span role="img" aria-label="love">
            <Heart />
          </span>{" "}
          for developers
        </span>
        <a className="back-top" href="#top">
          Back to top <ArrowUp size={15} />
        </a>
      </div>
    </footer>
  );
}
