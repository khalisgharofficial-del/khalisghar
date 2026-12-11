"use client";

/*
 * Product photo lifts off and flies into the header cart icon, then the item is added.
 * Used by every "Add to cart" button so they all behave like the gift box.
 *
 *   flyToCart({ img, onDone })             fly a copy of an <img> on the page
 *   flyToCart({ src, rect, onDone })       fly a photo from a given screen rectangle
 *                                          (for places where the product is drawn in 3D)
 *
 * onDone runs exactly once: when the photo lands, or straight away if there is nothing to animate
 * (no cart icon, reduced motion, image not on screen).
 */
export function flyToCart({ img, src, rect, onDone, delay = 0 }) {
  const done = typeof onDone === "function" ? onDone : () => {};
  if (typeof window === "undefined") return done();

  const cart = document.querySelector('.header .icon-btn[aria-label^="Open cart"]');
  const to = cart?.getBoundingClientRect();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const from = rect || img?.getBoundingClientRect();
  const url = src || img?.currentSrc || img?.src;
  if (!cart || !to || !to.width || reduce || !from || !from.width || !from.height || !url) return done();

  // fit the photo inside the starting box, keeping its shape
  const nw = img?.naturalWidth || 0, nh = img?.naturalHeight || 0;
  let w = from.width, h = from.height;
  if (nw && nh) {
    const s = Math.min(from.width / nw, from.height / nh);
    w = nw * s;
    h = nh * s;
  }
  const left = from.left + (from.width - w) / 2;
  const top = from.top + (from.height - h) / 2;

  const c = document.createElement("img");
  c.src = url;
  c.alt = "";
  c.setAttribute("aria-hidden", "true");
  Object.assign(c.style, {
    position: "fixed", left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px`,
    objectFit: "contain", zIndex: 200, pointerEvents: "none", margin: 0,
    filter: "drop-shadow(0 18px 16px rgba(0,0,0,.3))",
  });
  document.body.appendChild(c);

  const dx = to.left + to.width / 2 - (left + w / 2);
  const dy = to.top + to.height / 2 - (top + h / 2);
  const a = c.animate(
    [
      { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px,${dy * 0.45 - 140}px) scale(.6) rotate(-14deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px,${dy}px) scale(.1) rotate(-24deg)`, opacity: 0.3 },
    ],
    { duration: 950, delay, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" }
  );
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    c.remove();
    done();
    cart.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 320 });
  };
  a.onfinish = finish;
  a.oncancel = finish;
}
