"use client";

import { packSrc } from "./art";

/** Front photo of a product from the range. */
export default function PackImg({ k, alt = "", className = "", ...rest }) {
  return <img src={packSrc(k)} alt={alt} className={className} draggable="false" loading="lazy" {...rest} />;
}
