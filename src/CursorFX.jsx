import { useEffect, useRef } from "react";

// Soft light that follows the cursor, a trailing ring, and a glow inside the hovered card.
// Does nothing on touch screens or when the user prefers reduced motion.
export default function CursorFX() {
  const ringRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const ring = ringRef.current;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 3;
    let x = tx;
    let y = ty;
    let frameId;

    function onMove(e) {
      tx = e.clientX;
      ty = e.clientY;
      const cards = document.querySelectorAll(".card");
      for (let i = 0; i < cards.length; i++) {
        const r = cards[i].getBoundingClientRect();
        cards[i].style.setProperty("--cx", e.clientX - r.left + "px");
        cards[i].style.setProperty("--cy", e.clientY - r.top + "px");
      }
    }

    function onOver(e) {
      const hot = e.target.closest && e.target.closest("button, .palette, .slot, input, label");
      if (ring) ring.classList.toggle("big", !!hot);
    }

    function tick() {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      root.style.setProperty("--mx", x + "px");
      root.style.setProperty("--my", y + "px");
      if (ring) {
        ring.style.setProperty("--rx", x + "px");
        ring.style.setProperty("--ry", y + "px");
      }
      frameId = requestAnimationFrame(tick);
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    tick();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
    };
  }, []);

  return (
    <div>
      <div className="cursor-glow" />
      <div className="cursor-ring" ref={ringRef} />
    </div>
  );
}
