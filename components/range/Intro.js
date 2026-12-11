"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "kg-intro";

/**
 * Logo stamp shown once per browser session before the home page.
 * The server renders it visible; a tiny inline script in app/page.js adds
 * `kg-seen` to <html> before paint when it was already shown, which hides it.
 */
export default function Intro() {
  const [state, setState] = useState("in"); // in | out | gone
  const timer = useRef();

  const close = () => {
    clearTimeout(timer.current);
    setState("out");
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    window.__lenis?.start();
    setTimeout(() => setState("gone"), 850);
  };

  useEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(KEY);
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) {
      document.documentElement.classList.add("kg-seen");
      setState("gone");
      return;
    }
    window.scrollTo(0, 0);
    window.__lenis?.stop();
    timer.current = setTimeout(close, 1900);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "gone") return null;
  return (
    <div className={`rh-intro${state === "out" ? " out" : ""}`} role="presentation">
      <div className="rh-intro-mark">
        <img src="/logo-full.png" alt="Khalis Ghar" />
        <span className="rh-intro-ur">خالص گھر</span>
      </div>
      <button className="rh-skip" onClick={close}>Skip</button>
    </div>
  );
}
