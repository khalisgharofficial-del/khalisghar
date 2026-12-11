"use client";

// Size buttons (1 KG | 500 g). Shown only when a product comes in more than one size.
export default function SizePills({ options, value, onChange, className = "" }) {
  if (!options || options.length < 2) return null;
  return (
    <div className={`sz ${className}`} role="radiogroup" aria-label="Size">
      {options.map((o, i) => (
        <button
          type="button"
          key={o.key}
          role="radio"
          aria-checked={i === value}
          className={i === value ? "on" : ""}
          onClick={(e) => { e.stopPropagation(); onChange(i); }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
