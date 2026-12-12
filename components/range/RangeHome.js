"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { formatPrice, range } from "@/lib/data";
import { useProducts } from "../ProductsContext";
import SizePills from "../SizePills";
import { sizeOptions } from "@/lib/cart.mjs";
import { useCart } from "../CartContext";
import { flyToCart } from "../flyToCart";
import { packSrc } from "./art";
import { createStage } from "./engine";
import Intro from "./Intro";
import PackImg from "./PackImg";
import "./range.css";

/*
 * Home page: one 3D pack travels through three places while you scroll.
 *   A  hero carousel (slot 0 of the arc)
 *   B  the pinned "inside" section (#inBar), flipping 180° per step
 *   C  its own card in the shop grid, where it lands and stays
 * The canvas is fixed behind everything at z-index 2 and reads the DOM
 * rectangles of those three places on every frame.
 */

const N = range.length;
const byKey = Object.fromEntries(range.map((r) => [r.key, r]));
const usePriceOf = () => {
  const products = useProducts();
  return (r) => products.find((p) => p.id === r.product)?.price ?? 0;
};

const mod = (a, n) => ((a % n) + n) % n;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const KEYS = ["x", "y", "h", "rz", "ry", "rx", "op", "shadow"];
const mix = (a, b, t) => {
  const o = {};
  KEYS.forEach((k) => (o[k] = lerp(a[k] ?? 0, b[k] ?? 0, t)));
  return o;
};

const STEPS = [
  { label: "Source", title: "Where it comes from", icon: "ti-map-pin" },
  { label: "Craft", title: "How it is made", icon: "ti-chef-hat" },
  { label: "Delivery", title: "How it reaches you", icon: "ti-truck-delivery" },
];
// scroll progress where the next step starts (the third value is never reached: no extra pop)
const BOUNDS = [0.33, 0.66, 9];

// where slot 0 sits, as a fraction of the viewport
const anchorA = (vw, vh) => ({ x: 0.5 * vw, y: (vw < 820 ? 0.42 : 0.5) * vh });

export default function RangeHome() {
  const products = useProducts();
  // chosen size per pack (index into its size list); 0 = main size
  const [sizeSel, setSizeSel] = useState({});
  const optsOf = (x) => { const p = products.find((q) => q.id === x.product); return p ? sizeOptions(p) : []; };
  const optOf = (x) => { const o = optsOf(x); return o[sizeSel[x.key] || 0] || o[0]; };
  const keyOf = (x) => optOf(x)?.key || x.product;
  const pills = (x) => <SizePills options={optsOf(x)} value={sizeSel[x.key] || 0} onChange={(i) => setSizeSel((s) => ({ ...s, [x.key]: i }))} />;
  const priceTag = (x) => <span className="rh-price">{formatPrice(optOf(x)?.price ?? 0)}<small>{optsOf(x).length > 1 ? optOf(x).label.toUpperCase() : x.weight}</small></span>;
  const { add } = useCart();
  const [active, setActive] = useState(0);
  const [gl, setGl] = useState(true);

  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const heroRef = useRef(null);
  const bgRef = useRef(null);
  const insideRef = useRef(null);
  const barRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const thumbRefs = useRef([]);
  const boxRef = useRef(null);
  const heroImgRef = useRef(null);
  const tilts = useRef(range.map(() => ({ rx: 0, ry: 0 })));
  // w[i]: how far product i is out of its thumbnail and into the centre (0..1)
  const live = useRef({ front: 0, w: Object.fromEntries(range.map((_, i) => [i, i === 0 ? 1 : 0])), mx: 0, my: 0, tmx: 0, tmy: 0, step: -1, reduce: false });

  const r = range[active];

  /* ---------- 3D stage and the per-frame loop ---------- */
  useEffect(() => {
    const L = live.current;
    L.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stage, dead = false, stop;

    const frame = () => {
      // keep the canvas in step with the window, even if a resize happened before the stage was ready
      let sz = stage.size();
      if (sz.vw !== window.innerWidth || sz.vh !== window.innerHeight) {
        stage.resize();
        sz = stage.size();
      }
      const { vw, vh } = sz;
      const t = performance.now() / 1000;
      L.mx += (L.tmx - L.mx) * 0.06;
      L.my += (L.tmy - L.my) * 0.06;

      const hr = heroRef.current.getBoundingClientRect();
      const ir = insideRef.current.getBoundingClientRect();
      const br = barRef.current.getBoundingClientRect();
      const ai = L.front;
      const cr = cardRefs.current[ai]?.getBoundingClientRect();

      const p1 = clamp(1 - ir.top / vh);
      const s = clamp(-ir.top / Math.max(1, ir.height - vh));
      const p3 = cr ? clamp((vh - cr.top) / (vh * 0.72)) : 0;
      const e1 = ease(p1), e3 = ease(p3);

      // hero: the active product stands in the centre box, the others rest in their thumbnails
      const bx = boxRef.current.getBoundingClientRect();
      stage.packs.forEach((p) => (p.state.op = 0));
      // in the hero the photo is a plain <img>; the 3D pack takes over as soon as you scroll
      const take = ss(0.01, 0.12, p1);
      if (heroImgRef.current) heroImgRef.current.style.opacity = String(1 - take);
      {
        const pi = ai;
        const pack = stage.packs[pi];
        const aspect = pack.aspect || 0.6;
        const st = { x: bx.left + bx.width / 2, y: bx.top + bx.height / 2, h: Math.min(bx.height * 0.99, (bx.width * 0.9) / aspect), rz: 0, ry: 0, rx: 0, op: 1, shadow: 0.55 };

        // the front pack travels: hero -> inside -> its shop card
        st.ry += L.mx * 6;
        st.rx = -L.my * 3;
        let f = ss(BOUNDS[0] - 0.035, BOUNDS[0] + 0.035, s) + ss(BOUNDS[1] - 0.035, BOUNDS[1] + 0.035, s);
        const pop = ss(BOUNDS[2] - 0.02, BOUNDS[2] + 0.06, s);
        const B = {
          x: br.left + br.width / 2,
          y: br.top + br.height / 2 + Math.sin(t * 1.1) * 5,
          h: br.height * (1 + 0.06 * pop),
          rz: -5 * pop,
          ry: 180 * f + Math.sin(t * 0.7) * 6,
          rx: 0,
          op: 1,
          shadow: 0.45,
        };
        const tilt = tilts.current[ai];
        // land exactly where the card photo sits (photo box is 76% x 82% of .pk, contained)
        const im = cardRefs.current[ai]?.querySelector("img");
        const ar = im?.naturalWidth ? im.naturalWidth / im.naturalHeight : 0.6;
        const C = cr
          ? { x: cr.left + cr.width / 2, y: cr.top + cr.height / 2, h: Math.min(cr.height * 0.82, (cr.width * 0.76) / ar), rz: 0, ry: 360 + tilt.ry, rx: tilt.rx, op: 1, shadow: 0.5 }
          : B;
        let out = mix(st, B, e1);
        out = mix(out, C, e3);
        out.rz += -10 * Math.sin(Math.PI * e1) + 8 * Math.sin(Math.PI * e3);
        out.op *= take;
        out.shadow *= take;
        pack.state = out;

        // which step text is showing
        const step = s < BOUNDS[0] ? 0 : s < BOUNDS[1] ? 1 : s < BOUNDS[2] ? 2 : 3;
        if (step !== L.step) {
          L.step = step;
          stageRef.current?.querySelectorAll("[data-step]").forEach((el) => {
            el.classList.toggle("on", Number(el.dataset.step) === step);
          });
        }
      }

      stage.render();
    };

    createStage(canvasRef.current, range.map((x) => x.key), 1)
      .then((s) => {
        if (dead) return s.dispose();
        stage = s;
        const onResize = () => stage.resize();
        window.addEventListener("resize", onResize);
        gsap.ticker.add(frame);
        stop = () => {
          gsap.ticker.remove(frame);
          window.removeEventListener("resize", onResize);
        };
      })
      .catch((e) => {
        console.warn("3D stage unavailable, showing flat packs", e);
        setGl(false);
      });

    return () => {
      dead = true;
      stop?.();
      stage?.dispose();
    };
  }, []);

  /* ---------- background tint reveal when the product changes ---------- */
  useEffect(() => {
    const root = rootRef.current;
    const setVars = () => {
      root.style.setProperty("--c", r.bg);
      root.style.setProperty("--ink", r.ink);
      root.style.setProperty("--glow", r.glow);
      root.style.setProperty("--accent", r.accent);
      root.style.setProperty("--btn", r.btn);
      root.style.setProperty("--btn-ink", r.btnInk);
      root.style.setProperty("--tile", r.tile);
      root.style.setProperty("--deep", r.deep);
      root.style.setProperty("--deep-ink", r.deepInk);
    };

    // background and text colours change together (CSS transitions), so text is readable at every moment
    setVars();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  /* ---------- add to cart: the product flies into the cart icon first ---------- */
  const addFromHero = () => flyToCart({ img: heroImgRef.current?.querySelector("img"), onDone: () => add(keyOf(r)) });
  // in the pinned section the pack is drawn in 3D, so the photo starts from the pack's box
  const addFromInside = () =>
    flyToCart({ src: packSrc(r.key), rect: barRef.current?.getBoundingClientRect(), onDone: () => add(keyOf(r)) });
  const addFromCard = (i) => () =>
    flyToCart({ img: cardRefs.current[i]?.querySelector("img"), onDone: () => add(keyOf(range[i])) });

  /* ---------- carousel controls ---------- */
  const select = (i) => {
    const L = live.current;
    if (i === L.front) return;
    L.front = i;
    setActive(i);
  };

  const onHeroMove = (e) => {
    const b = e.currentTarget.getBoundingClientRect();
    live.current.tmx = ((e.clientX - b.left) / b.width) * 2 - 1;
    live.current.tmy = ((e.clientY - b.top) / b.height) * 2 - 1;
  };
  const onHeroLeave = () => {
    live.current.tmx = 0;
    live.current.tmy = 0;
  };

  const onCardMove = (i) => (e) => {
    if (live.current.reduce) return;
    const b = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width - 0.5;
    const py = (e.clientY - b.top) / b.height - 0.5;
    // only the product moves (the 3D pack turns towards the pointer); the column itself stays still
    tilts.current[i] = { rx: -py * 14, ry: px * 22 };
  };
  const onCardLeave = (i) => () => {
    tilts.current[i] = { rx: 0, ry: 0 };
  };

  return (
    <div className={`rh ${gl ? "gl" : "no-gl"}`} ref={rootRef}>
      <Intro />
      <canvas className="rh-canvas" ref={canvasRef} aria-hidden="true" />

      {/* HERO: pack carousel */}
      <section className="rh-hero" ref={heroRef} onPointerMove={onHeroMove} onPointerLeave={onHeroLeave} aria-label="Khalis Ghar range">
        <div className="rh-bg" ref={bgRef} />
        <div className="rh-hero-in">
          <div className="rh-title" key={`t-${r.key}`}>
            <h1>{r.name === "Pink Salt" ? "Himalayan Pink Salt" : r.name}</h1>
            <span className="rh-ur" lang="ur" dir="rtl">{r.urdu}</span>
          </div>
          <div className="rh-desc" key={`d-${r.key}`}>
            <span className="rh-desc-k">The Khalis promise</span>
            <ul>
              {r.points.map((pt) => (
                <li key={pt.t}>
                  <i className={`ti ${pt.icon}`} aria-hidden="true" />
                  <span><b>{pt.t}</b><small>{pt.s}</small></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rh-box" ref={boxRef}>
            <div className="rh-hero-img" ref={heroImgRef}>
              <img key={r.key} src={r.front} alt={`Khalis Ghar ${r.name}`} draggable="false" />
            </div>
          </div>
          <div className="rh-right">
          <div className="rh-buy rh-buy-hero" key={`b-${r.key}`}>
            <div>{priceTag(r)}{pills(r)}</div>
            <button className="rh-btn" onClick={addFromHero}>Add to cart</button>
          </div>
          <div className="rh-thumbs" role="tablist" aria-label="Products">
            {range.map((x, i) => (
              <button key={x.key} role="tab" aria-selected={i === active} className={`rh-th${i === active ? " on" : ""}`} onClick={() => select(i)}>
                <span className="rh-th-img" ref={(el) => (thumbRefs.current[i] = el)}>
                  <PackImg k={x.key} alt="" />
                </span>
                <span className="rh-th-t">{x.name}</span>
              </button>
            ))}
          </div>
          </div>
        </div>
      </section>

      {/* INSIDE: pinned, the pack flips with every step */}
      <section className="rh-inside" ref={insideRef} aria-label={`Inside ${r.name}`}>
        <div className="rh-stage" ref={stageRef}>
          <div className="rh-panel">
            <div className="rh-bar" id="inBar" ref={barRef}>
              <PackImg k={r.key} className="rh-fb" />
            </div>
          </div>
          <div className="rh-story">
            <span className="rh-kicker">Inside every pack</span>
            <h2>{r.name}, from {r.key === "honey" ? "hive" : r.key === "salt" ? "mine" : r.key === "oil" ? "field" : "farm"} to kitchen</h2>
            <ol className="rh-rows">
              {STEPS.map((st, i) => (
                <li key={st.label} className={`rh-row${i === 0 ? " on" : ""}`} data-step={i}>
                  <span className="rh-row-ic"><i className={`ti ${st.icon}`} aria-hidden="true" /></span>
                  <div>
                    <span className="rh-row-k">{st.label}</span>
                    <h3>{st.title}</h3>
                    <p>{r.steps[i]}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="rh-story-buy">
              <div>{priceTag(r)}{pills(r)}</div>
              <button className="rh-btn" onClick={addFromInside}>Add to cart</button>
            </div>
          </div>
        </div>
      </section>

      {/* SHOP: the pack lands on its own card */}
      <section className="rh-shop" id="range">
        <div className="rh-head">
          <div>
            <span className="rh-kicker">Khalis Ghar</span>
            <h2>The collection</h2>
          </div>
          <a className="rh-head-link" href="/shop">View the shop <i className="ti ti-arrow-right" aria-hidden="true" /></a>
        </div>
        <div className="rh-grid">
          {range.map((x, i) => (
            <article
              key={x.key}
              className={`rh-card${i === active ? " is-active" : ""}`}
              style={{ "--cc": x.bg, "--ci": x.ink, "--ca": x.accent, "--cb": x.btn, "--cbi": x.btnInk }}
              onPointerMove={onCardMove(i)}
              onPointerLeave={onCardLeave(i)}
            >
              <span className="rh-card-note">{x.note}</span>
              <div className="pk" ref={(el) => (cardRefs.current[i] = el)}>
                <PackImg k={x.key} alt={`Khalis Ghar ${x.name} pack`} />
              </div>
              <div className="rh-card-body">
                <div className="rh-card-name">
                  <h3><Link href={`/shop/${x.product}`} className="rh-card-link">{x.name}</Link></h3>
                  <span className="ur" lang="ur" dir="rtl">{x.urdu}</span>
                </div>
                {pills(x)}
                <div className="rh-card-row">
                  {priceTag(x)}
                  <button className="rh-card-add" onClick={addFromCard(i)} aria-label={`Add ${x.name} to cart`}>
                    <i className="ti ti-plus" aria-hidden="true" /> Add
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Builder />
    </div>
  );
}

/* ---------- BUILD YOUR 3 PACK ---------- */
function Builder() {
  const priceOf = usePriceOf();
  const { add } = useCart();
  const [slots, setSlots] = useState([null, null, null]);
  const slotRefs = useRef([]);

  const pick = (key) =>
    setSlots((s) => {
      const i = s.indexOf(null);
      if (i < 0) return s;
      const n = [...s];
      n[i] = key;
      return n;
    });
  const remove = (i) => setSlots((s) => s.map((k, j) => (j === i ? null : k)));
  const total = slots.reduce((t, k) => t + (k ? priceOf(byKey[k]) : 0), 0);
  const full = slots.every(Boolean);

  const addAll = () => {
    slots.forEach((k, i) => {
      const id = byKey[k].product;
      flyToCart({ img: slotRefs.current[i]?.querySelector("img"), delay: i * 150, onDone: () => add(id) });
    });
    setSlots([null, null, null]);
  };

  return (
    <section className="rh-build" aria-label="Build your 3 pack">
      <div className="rh-build-in">
        <div>
          <span className="rh-kicker">For gifting</span>
          <h2>The gift box</h2>
          <p className="rh-build-p">Choose any three. We pack them together in a Khalis Ghar box, ready to give.</p>
          <div className="rh-picks">
            {range.map((x) => (
              <button key={x.key} className="rh-pick" style={{ "--cc": x.bg }} onClick={() => pick(x.key)} disabled={full}>
                <span className="rh-pick-img"><PackImg k={x.key} /></span>
                <span className="rh-pick-t"><b>{x.name}</b><small>{formatPrice(priceOf(x))} · {x.weight}</small></span>
                <i className="ti ti-plus" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <div className="rh-giftbox">
          <div className="rh-giftbox-head">
            <span>Khalis Ghar · Gift box</span>
            <span>{slots.filter(Boolean).length} / 3 chosen</span>
          </div>
          <div className="rh-slots">
            {slots.map((k, i) => (
              <button
                key={i}
                ref={(el) => (slotRefs.current[i] = el)}
                className={`rh-slot${k ? "" : " empty"}`}
                style={k ? { "--cc": byKey[k].bg } : undefined}
                onClick={() => k && remove(i)}
                aria-label={k ? `Remove ${byKey[k].name}` : `Empty slot ${i + 1}`}
              >
                {k ? (
                  <>
                    <PackImg k={k} key={`${k}-${i}`} />
                    <span className="rh-slot-name">{byKey[k].name}</span>
                    <span className="x"><i className="ti ti-x" /></span>
                  </>
                ) : (
                  <span className="rh-slot-empty"><em>{String(i + 1).padStart(2, "0")}</em>Choose a product</span>
                )}
              </button>
            ))}
          </div>
          <div className="rh-total">
            <div>
              <small>Box total</small>
              <b>{formatPrice(total)}</b>
            </div>
            <button className="rh-btn" onClick={addAll} disabled={!full}>
              Add box to cart
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
