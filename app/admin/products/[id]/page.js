"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { api, rs } from "@/components/admin/api";
import { categories } from "@/lib/data";

// Product photos already in public/products. New photos are uploaded to Cloudinary ("Upload photo"),
// or a full link can be pasted in the box.
const PHOTOS = [
  "/products/honey-front.webp", "/products/honey-500g.webp", "/products/salt-front.webp",
  "/products/oil-front.webp", "/products/ghee-front.webp", "/products/honey-back.webp",
  "/products/salt-back.webp", "/products/oil-back.webp", "/products/ghee-back.webp",
];

const EMPTY = {
  name: "", short: "", weight: "", category: "pure", price: "", oldPrice: "",
  badge: "", rating: "", reviews: "", img: "", description: "", sizes: [], inStock: true, active: true,
};

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const toForm = (p) => ({
  ...EMPTY,
  ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v ?? ""])),
  sizes: (p.sizes || []).map((x) => ({ label: x.label || "", price: x.price ?? "", oldPrice: x.oldPrice ?? "" })),
});

function Field({ label, hint, children, full }) {
  return (
    <div className={`ad-field${full ? " ad-full" : ""}`}>
      <span className="ad-label">{label}</span>
      {children}
      {hint && <small className="ad-hint">{hint}</small>}
    </div>
  );
}

export default function ProductEdit({ params }) {
  const { id } = use(params);
  const isNew = id === "new";
  const [f, setF] = useState(isNew ? EMPTY : null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api(`/products/${id}`).then((p) => setF(toForm(p))).catch((e) => setError(e.message));
  }, [id, isNew]);

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setF((s) => ({ ...s, [k]: v }));
    setMsg("");
    setError("");
  };

  const setSize = (i, k) => (e) => {
    const v = e.target.value;
    setF((s) => ({ ...s, sizes: s.sizes.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));
    setMsg("");
  };
  const addSize = () => setF((s) => ({ ...s, sizes: [...s.sizes, { label: "", price: "", oldPrice: "" }] }));
  const removeSize = (i) => setF((s) => ({ ...s, sizes: s.sizes.filter((_, j) => j !== i) }));

  const [uploading, setUploading] = useState(false);
  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Sirf tasveer (JPG, PNG, WEBP) upload karein.");
    if (file.size > 10 * 1024 * 1024) return setError("Tasveer 10 MB se choti honi chahiye.");
    setUploading(true);
    setError("");
    setMsg("");
    try {
      const sig = await api("/upload-signature", { method: "POST" });
      const fd = new FormData();
      fd.append("file", file);
      fd.append("api_key", sig.apiKey);
      fd.append("timestamp", sig.timestamp);
      fd.append("folder", sig.folder);
      fd.append("signature", sig.signature);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Upload fail ho gaya.");
      // Auto format + quality keeps product photos light for the shop.
      const url = data.secure_url.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
      setF((s) => ({ ...s, img: url }));
      setMsg("Tasveer upload ho gayi. Ab Save dabayein.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = { ...f };
      for (const k of ["_id", "__v", "createdAt", "updatedAt", "slug", "look"]) delete body[k];
      const bad = f.sizes.find((x) => !String(x.label).trim() || x.price === "");
      if (bad) throw new Error("Har size ka naam aur price likhein, ya khali size hata dein.");
      if (isNew) {
        body.slug = slugify(`${f.short} ${f.weight}`) || `product-${Date.now()}`;
        const p = await api("/products", { method: "POST", body });
        window.location.href = `/admin/products/${p._id}`;
        return;
      }
      setF(toForm(await api(`/products/${id}`, { method: "PATCH", body })));
      setMsg("Saved. Website par nayi details nazar aa rahi hain.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm(`"${f.short}" ko hamesha ke liye delete karein?\n\nSirf chhupana ho to "Show on website" ka tick hata dein.`)) return;
    try {
      await api(`/products/${id}`, { method: "DELETE" });
      window.location.href = "/admin/products";
    } catch (err) {
      setError(err.message);
    }
  };

  if (!f) return error ? <p className="ad-err">{error}</p> : <div className="ad-card ad-loading">Loading…</div>;

  const off = f.oldPrice && f.price && Number(f.oldPrice) > Number(f.price)
    ? Math.round((1 - f.price / f.oldPrice) * 100) : 0;

  return (
    <>
      <div className="ad-head">
        <div>
          <Link href="/admin/products" className="ad-back"><i className="ti ti-arrow-left" /> All products</Link>
          <h1>{isNew ? "Add a new product" : f.short || "Edit product"}</h1>
        </div>
      </div>

      <form className="ad-edit" onSubmit={save}>
        <div className="ad-edit-main">
          <section className="ad-card">
            <h2>Product details</h2>
            <div className="ad-fgrid">
              <Field label="Full name" hint="Poora naam, jaise: Khalis Ghar Pure Natural Honey 1 KG" full>
                <input value={f.name} onChange={set("name")} required />
              </Field>
              <Field label="Short name" hint="Shop card par bara likha hota hai, jaise: Pure Honey">
                <input value={f.short} onChange={set("short")} required />
              </Field>
              <Field label="Category" hint="Shop ke filter mein is group mein dikhega">
                <select value={f.category} onChange={set("category")}>
                  {categories.filter((c) => c.id !== "all").map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </Field>
              <Field label="Description" hint="Product page par dikhegi. Khali chhorein to pehle se likhi hui tafseel aayegi." full>
                <textarea rows={5} value={f.description} onChange={set("description")} maxLength={2000} />
              </Field>
            </div>
          </section>

          <section className="ad-card">
            <h2>Sizes &amp; prices</h2>
            <p className="ad-muted ad-small">Pehla size website par pehle se chuna hota hai. Aur size (jaise 500 g) ke liye <b>Add size</b> dabayein. Customer card par size chun kar uski price dekhega.</p>
            <div className="ad-sizes">
              <div className="ad-size-row ad-size-head"><span>Size</span><span>Price (Rs.)</span><span>Old price (optional)</span><span /></div>
              <div className="ad-size-row">
                <input value={f.weight} onChange={set("weight")} placeholder="1 KG" aria-label="Main size" required />
                <input type="number" min="0" value={f.price} onChange={set("price")} aria-label="Main price" required />
                <input type="number" min="0" value={f.oldPrice} onChange={set("oldPrice")} aria-label="Main old price" />
                <span className="ad-size-main">Main</span>
              </div>
              {f.sizes.map((x, i) => (
                <div className="ad-size-row" key={i}>
                  <input value={x.label} onChange={setSize(i, "label")} placeholder="500 g" aria-label="Size" />
                  <input type="number" min="0" value={x.price} onChange={setSize(i, "price")} aria-label="Price" />
                  <input type="number" min="0" value={x.oldPrice} onChange={setSize(i, "oldPrice")} aria-label="Old price" />
                  <button type="button" className="ad-icon" onClick={() => removeSize(i)} aria-label="Remove size"><i className="ti ti-trash" /></button>
                </div>
              ))}
            </div>
            <button type="button" className="ad-btn ad-btn-ghost" onClick={addSize} style={{ marginTop: 12 }}><i className="ti ti-plus" /> Add size</button>
            {off > 0 && <small className="ad-hint">Main size par {off}% discount dikhega.</small>}
          </section>

          <section className="ad-card">
            <h2>Photo</h2>
            <p className="ad-muted ad-small">Apne computer ya mobile se nayi tasveer upload karein, ya neeche se chunein.</p>
            <label className="ad-btn ad-btn-ghost" style={{ marginBottom: 14, cursor: uploading ? "wait" : "pointer" }}>
              <i className={`ti ${uploading ? "ti-loader-2" : "ti-upload"}`} /> {uploading ? "Uploading…" : "Upload photo"}
              <input type="file" accept="image/*" onChange={upload} disabled={uploading} hidden />
            </label>
            {f.img?.startsWith("http") && (
              <div className="ad-photos" style={{ marginBottom: 14 }}>
                <button type="button" className="on"><img src={f.img} alt="" /><i className="ti ti-check" aria-hidden="true" /></button>
              </div>
            )}
            <div className="ad-photos">
              {PHOTOS.map((src) => (
                <button type="button" key={src} className={f.img === src ? "on" : ""} onClick={() => setF((s) => ({ ...s, img: src }))}>
                  <img src={src} alt="" />
                  {f.img === src && <i className="ti ti-check" aria-hidden="true" />}
                </button>
              ))}
            </div>
            <Field label="Or paste a photo link" hint="Kisi aur tasveer ka link (https://…)" full>
              <input value={f.img} onChange={set("img")} placeholder="/products/honey-front.webp" />
            </Field>
          </section>

          <section className="ad-card">
            <h2>Extra (optional)</h2>
            <div className="ad-fgrid ad-fgrid-3">
              <Field label="Label on card" hint="Jaise: New, Best seller">
                <input value={f.badge} onChange={set("badge")} />
              </Field>
              <Field label="Stars (0–5)" hint="Card par sitare">
                <input type="number" min="0" max="5" value={f.rating} onChange={set("rating")} />
              </Field>
              <Field label="Number of reviews" hint="Sitaron ke saath likha number">
                <input type="number" min="0" value={f.reviews} onChange={set("reviews")} />
              </Field>
            </div>
          </section>
        </div>

        <aside className="ad-edit-side">
          <section className="ad-card ad-preview-card">
            <div className="ad-preview-img"><img src={f.img || "/img/jar-sm.png"} alt="" /></div>
            <b>{f.short || "Product name"} <small>{[f.weight, ...f.sizes.map((x) => x.label)].filter(Boolean).join(" · ")}</small></b>
            <span className="ad-pprice">{f.price ? rs(f.price) : "Rs.–"} {off ? <s>{rs(f.oldPrice)}</s> : null}</span>
          </section>

          <section className="ad-card">
            <label className="ad-switch">
              <input type="checkbox" checked={!!f.inStock} onChange={set("inStock")} />
              <span /> In stock
            </label>
            <small className="ad-hint">Band karein to card par &quot;Sold out&quot; aayega</small>
            <label className="ad-switch" style={{ marginTop: 14 }}>
              <input type="checkbox" checked={!!f.active} onChange={set("active")} />
              <span /> Show on website
            </label>
            <small className="ad-hint">Band karein to product website se chhup jayega</small>
          </section>

          <div className="ad-save">
            <button className="ad-btn ad-btn-lg" disabled={busy || uploading}>
              <i className="ti ti-device-floppy" /> {busy ? "Saving…" : isNew ? "Create product" : "Save changes"}
            </button>
            {msg && <p className="ad-ok"><i className="ti ti-circle-check" /> {msg}</p>}
            {error && <p className="ad-err">{error}</p>}
            {!isNew && <button type="button" className="ad-link-danger" onClick={remove}><i className="ti ti-trash" /> Delete product</button>}
          </div>
        </aside>
      </form>
    </>
  );
}
