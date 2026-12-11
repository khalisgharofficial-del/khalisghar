"use client";

import { range } from "@/lib/data";

/*
 * Real product photos (public/products, transparent background).
 * front / back are shown on the 3D stage; the front is also used on cards and in the cart.
 */

const byKey = Object.fromEntries(range.map((r) => [r.key, r]));

function load(src) {
  return new Promise((res, rej) => {
    const i = new Image();
    i.decoding = "async";
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}

const cache = {};
/** { front, back } loaded <img> elements for one product */
export function packImages(key) {
  if (!cache[key]) {
    const r = byKey[key];
    cache[key] = Promise.all([load(r.front), load(r.back)]).then(([front, back]) => ({ front, back }));
  }
  return cache[key];
}

/** URL of the front photo */
export const packSrc = (key) => byKey[key]?.front;
