"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, Pet } from "./pet";
import "./scroll-pet.css";

type Props = {
  id: number;
  name: string;
  size: number;
  energy: number;
};

export function ScrollPet({ id, name, size, energy }: Props) {
  const dock = useRef<HTMLButtonElement>(null);
  const [sleep, setSleep] = useState(false);
  const [love, setLove] = useState(0);
  const idle = useRef<number>(0);
  const clearReaction = useRef<number>(0);
  function wake() {
    setSleep(false);
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setSleep(true), 18000);
  }
  function pet() {
    wake();
    setLove((n) => n + 1);
    window.clearTimeout(clearReaction.current);
    clearReaction.current = window.setTimeout(() => setLove(0), 1500);
  }
  useEffect(() => {
    const el = dock.current;
    const field = document.querySelector("#demo .field");
    const cabin = document.querySelector("#join .sleep");
    if (!el || !field || !cabin) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      stop = 0,
      lastY = window.scrollY,
      shown = false;
    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      const delta = window.scrollY - lastY;
      lastY = window.scrollY;
      // The companion hands off to the larger pets in the meadow and by the cabin.
      const present =
        field.getBoundingClientRect().bottom < 85 &&
        cabin.getBoundingClientRect().top > height - 5;
      if (!present) {
        if (shown) {
          el.hidden = true;
          shown = false;
          window.clearTimeout(idle.current);
        }
        return;
      }
      if (!shown) {
        el.hidden = false;
        shown = true;
        wake();
      }
      const box = el.getBoundingClientRect();
      const target = height - box.height - 32;
      let y = target;
      // Find a spot along the edge clear of controls and copy, including on phones.
      const blocked: Array<[number, number]> = [];
      for (const item of document.querySelectorAll(
        "main :is(button:not(.scroll-pet),a,input,h2,summary,article p,article h3,details[open] p,.settings,.choices,.pet-info,.pet-facts,.signup,.success,.hint,.invitation,.curious-pet)",
      )) {
        const r = item.getBoundingClientRect();
        if (
          r.right > box.left - 4 &&
          r.left < box.right &&
          r.bottom > 80 &&
          r.top < height &&
          r.height > 0
        )
          blocked.push([r.top - 9, r.bottom + 9]);
      }
      blocked.sort((a, b) => b[0] - a[0]);
      for (const [top, bottom] of blocked) {
        if (y + box.height > top && y < bottom) y = top - box.height;
      }
      const room = y >= 84;
      el.style.visibility = room ? "visible" : "hidden";
      if (room) el.style.top = y + "px";
      if (delta) {
        wake();
        if (!reduce.matches) {
          el.dataset.walking = "true";
          el.style.setProperty(
            "--lag",
            Math.sign(delta) * Math.min(7, Math.abs(delta) * 0.65) + "px",
          );
          window.clearTimeout(stop);
          stop = window.setTimeout(() => {
            el.dataset.walking = "false";
            el.style.setProperty("--lag", "0px");
          }, 180);
        }
      }
    };
    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const resize = new ResizeObserver(queue);
    resize.observe(document.body);
    resize.observe(el);
    document.addEventListener("toggle", queue, true);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      document.removeEventListener("toggle", queue, true);
      window.clearTimeout(stop);
      window.clearTimeout(idle.current);
      window.clearTimeout(clearReaction.current);
    };
  }, []);
  return (
    <button
      ref={dock}
      type="button"
      hidden
      className="scroll-pet"
      aria-label={"Pet " + name}
      title={"Pet " + name}
      onClick={pet}
      style={
        {
          "--buddy-size": 0.67 + size * 0.0033,
          "--stride": [".46s", ".32s", ".22s"][energy],
        } as React.CSSProperties
      }
    >
      <span className="pet-float">
        <svg
          className="pet-grass"
          viewBox="0 0 44 9"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <path fill="#704330" d="M2 3h40v3h-4v1h-7v2H12V7H6V6H2z" />
          <path fill="#b36b43" d="M6 4h32v2h-8v1H13V6H6z" />
          <path fill="#579351" d="M0 2h44v2h-4v1h-4v1h-2V5H10v1H8V5H4V4H0z" />
          <path
            fill="#a4d34f"
            d="M0 2h3V0h1v2h3V1h31v1h2V0h1v2h3v1h-5v1H5V3H0z"
          />
        </svg>
        <span className="pet-sprite" key={id + ":" + love} data-love={!!love}>
          <Pet id={id} act={love ? 3 : sleep ? 5 : -1} />
        </span>
        {love > 0 ? (
          <Heart />
        ) : sleep ? (
          <span className="nap">
            Z<sup>z</sup>
          </span>
        ) : null}
      </span>
    </button>
  );
}
