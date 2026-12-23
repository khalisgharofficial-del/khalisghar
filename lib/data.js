export const site = {
  name: "Khalis Ghar",
  tagline: "100% pure honey · Made in Pakistan",
  whatsapp: "923104399012",
  phone: "+92 310 4399012",
  email: "khalisgharofficial@gmail.com",
  address: "Main GT Road, Sherawala Bagh, Gujranwala, Pakistan",
  // social links in the footer; an empty one is hidden
  social: {
    facebook: "https://www.facebook.com/KhalisGharOfficial/",
    instagram: "https://www.instagram.com/khalisgharofficial/",
    tiktok: "https://www.tiktok.com/@khalisghar",
  },
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

// look: visual tweak of the jar photo until real product photos arrive
export const products = [
  { id: "pure-1kg", name: "Khalis Ghar Pure Natural Honey 1 KG, Glass Jar", short: "Pure Honey", weight: "1 KG", category: "pure", price: 1750, oldPrice: 1850, rating: 5, reviews: 214, badge: "Best seller", look: "normal", img: "/products/honey-front.webp" },
  { id: "pink-salt-500g", name: "Khalis Ghar Himalayan Pink Salt 500g Jar", short: "Pink Salt", weight: "500 g", category: "salt", price: 450, badge: "New", img: "/products/salt-front.webp" },
  { id: "mustard-oil-1l", name: "Khalis Ghar Pure Mustard Oil 1 Litre", short: "Mustard Oil", weight: "1 L", category: "oil", price: 950, badge: "New", img: "/products/oil-front.webp" },
  { id: "desi-ghee-1kg", name: "Khalis Ghar Pure Desi Ghee 1 KG", short: "Desi Ghee", weight: "1 KG", category: "ghee", price: 2800, badge: "New", img: "/products/ghee-front.webp" },
];

export const categories = [
  { id: "all", label: "All" },
  { id: "pure", label: "Pure honey" },
  { id: "salt", label: "Pink salt" },
  { id: "oil", label: "Mustard oil" },
  { id: "ghee", label: "Desi ghee" },
];

export const posts = [
  { slug: "check-pure-honey", cat: "Featured", title: "How to check if your honey is really pure", excerpt: "Water test, thumb test, flame test: simple tricks you can try at home to know whether your honey is pure or mixed with sugar syrup.", img: "/img/photo-scene.jpg", pos: "82% 40%", date: "2 Dec 2026", read: "5 min read" },
  { slug: "health-benefits", cat: "Health", title: "7 health benefits of raw honey", excerpt: "From immunity to better sleep, why a spoon of honey a day matters.", img: "/img/photo-dipper-bowl.jpg", pos: "50% 50%", date: "28 Nov 2026", read: "4 min read" },
  { slug: "breakfast-recipes", cat: "Recipes", title: "Easy breakfast recipes with honey", excerpt: "Pancakes, parathay, oats and more. Five recipes we make at home every week.", img: "/img/photo-pancakes.jpg", pos: "50% 50%", date: "20 Nov 2026", read: "3 min read" },
  { slug: "sidr-vs-phulai", cat: "Guide", title: "Sidr vs Phulai: which honey is for you?", excerpt: "Understand the taste, colour and benefits of Pakistan's famous honeys.", img: "/img/photo-jar.jpg", pos: "50% 35%", date: "12 Nov 2026", read: "6 min read" },
];

// Real product photos (public/products). bg: hero background, glow: light behind the product,
// ink: text colour on that background. Colours follow each product's own label.
// The four packs of the home page range (3D carousel, "inside" steps, shop, builder).
// product: id in `products` used for price and cart.
// steps: texts for the pinned "inside" section. Source and process lines are
// PLACEHOLDERS written from general knowledge: check them against your real sourcing.
export const range = [
  {
    key: "honey", product: "pure-1kg", name: "Pure Honey", lines: ["Pure", "Honey"], urdu: "خالص شہد", weight: "1 KG", note: "Raw · Unheated",
    points: [
      { icon: "ti-flame-off", t: "Never heated", s: "Raw, exactly as it comes from the hive" },
      { icon: "ti-flower", t: "Multi-flower honey", s: "From the hives of Pakistani beekeepers" },
      { icon: "ti-shield-check", t: "Nothing added", s: "No sugar syrup, no blending" },
    ],
    front: "/products/honey-front.webp", back: "/products/honey-back.webp",
    bg: "#1F4A2E", glow: "rgba(242,150,20,.55)", ink: "#FFFFFF",
    accent: "#F2AE16", btn: "#F2AE16", btnInk: "#1B3320", tile: "rgba(255,255,255,.10)",
    deep: "#1F4A2E", deepInk: "#FFD24A",
    text: "Raw honey from the hives of Pakistan. Never heated, never blended. Thick, golden and exactly as the bees made it.",
    steps: [
      "Bought straight from beekeepers we know, not from the market.",
      "Strained through cloth only. No heating, no sugar syrup, nothing mixed.",
      "Filled and sealed in small batches so it reaches you fresh.",
    ],
  },
  {
    key: "salt", product: "pink-salt-500g", name: "Pink Salt", lines: ["Himalayan", "Pink Salt"], urdu: "گلابی نمک", weight: "500 G", note: "Unrefined rock salt",
    points: [
      { icon: "ti-mountain", t: "From the Salt Range", s: "Hand-mined in Punjab, Pakistan" },
      { icon: "ti-diamond", t: "Unrefined crystals", s: "Naturally pink, never bleached" },
      { icon: "ti-shield-check", t: "No additives", s: "No anti-caking agents, nothing mixed" },
    ],
    front: "/products/salt-front.webp", back: "/products/salt-back.webp",
    bg: "#F3DCDA", glow: "rgba(255,255,255,.7)", ink: "#4A1D24",
    accent: "#A33A4D", btn: "#4A1D24", btnInk: "#FFFFFF", tile: "rgba(255,255,255,.55)",
    deep: "#8E2F43", deepInk: "#FFFFFF",
    text: "Hand-mined from the Salt Range of Punjab. Unrefined, free of additives and naturally pink.",
    steps: [
      "Rock salt from the Salt Range of Punjab, picked by hand.",
      "Washed, sun dried and ground. No anti-caking agents, no bleach.",
      "Packed dry and sealed tight so it stays free flowing.",
    ],
  },
  {
    key: "oil", product: "mustard-oil-1l", name: "Mustard Oil", lines: ["Mustard", "Oil"], urdu: "سرسوں کا تیل", weight: "1 LITRE", note: "Kachi ghani · Cold pressed",
    points: [
      { icon: "ti-plant-2", t: "Kachi ghani", s: "Pressed slowly, without heat" },
      { icon: "ti-seeding", t: "Punjab mustard seeds", s: "Cleaned before every pressing" },
      { icon: "ti-shield-check", t: "Never blended", s: "No palm oil, no other oils" },
    ],
    front: "/products/oil-front.webp", back: "/products/oil-back.webp",
    bg: "#4E7D23", glow: "rgba(255,214,74,.45)", ink: "#FFFFFF",
    accent: "#FFD24A", btn: "#FFD24A", btnInk: "#1E3A1E", tile: "rgba(255,255,255,.14)",
    deep: "#3F6A1B", deepInk: "#FFD24A",
    text: "Slow pressed from Punjab mustard seeds in the kachi ghani way. Sharp, pure and full of flavour.",
    steps: [
      "Mustard seeds from farms in Punjab, cleaned before pressing.",
      "Kachi ghani, pressed slowly without heat. No blending with other oils.",
      "Settled, filtered and sealed the same week it is pressed.",
    ],
  },
  {
    key: "ghee", product: "desi-ghee-1kg", name: "Desi Ghee", lines: ["Desi", "Ghee"], urdu: "دیسی گھی", weight: "1 KG", note: "Slow cooked · Danedar",
    points: [
      { icon: "ti-flame", t: "Slow cooked", s: "From pure makhan, on a low flame" },
      { icon: "ti-grain", t: "Danedar texture", s: "Grainy, just like ghar ka ghee" },
      { icon: "ti-shield-check", t: "100% pure", s: "No vanaspati, no added colour" },
    ],
    front: "/products/ghee-front.webp", back: "/products/ghee-back.webp",
    bg: "#F7C934", glow: "rgba(255,255,255,.35)", ink: "#4A2A0A",
    accent: "#5A3006", btn: "#4A2A0A", btnInk: "#FFE08A", tile: "rgba(255,248,225,.6)",
    deep: "#6B3D06", deepInk: "#FFD24A",
    text: "Slow cooked from pure makhan until it turns danedar. The taste of home, in every spoon.",
    steps: [
      "Made from the milk of desi cows and buffaloes on small farms.",
      "Makhan churned and cooked slowly on low flame. No vanaspati, no colour.",
      "Poured warm, cooled and sealed so the danedar texture stays.",
    ],
  },
];

export const formatPrice = (n) => "Rs." + n.toLocaleString("en-PK");

// Home: "Why choose us". Only claims already made on the site and on the pack labels.
export const whyUs = [
  { icon: "ti-leaf", t: "Pure. Nothing mixed in.", s: "Honey is never heated. Pink salt is never bleached. Mustard oil is never blended. Ghee is made only from pure makhan.",
    nos: ["Sugar syrup", "Vanaspati", "Palm oil", "Added colour"] },
  { icon: "ti-certificate", t: "Certified", s: "Halal · Pakistan Standards · ISO 9001", chips: ["Halal", "Pak Standards", "ISO 9001"],
    note: "Printed on every pack." },
  { icon: "ti-box-seam", t: "Small batch", s: "Packed fresh, sealed tight.",
    list: ["Honey strained through cloth only", "Oil pressed slowly, kachi ghani", "Ghee slow cooked from makhan"] },
  { icon: "ti-truck-delivery", t: "Pay at your door", s: "Cash on delivery, anywhere in Pakistan.",
    list: ["Order on the site or WhatsApp", "Pay cash when it arrives", "Gujranwala: order any quantity", "Any city outside Gujranwala: minimum order 5 kg"] },
];

// Home: testimonials.
// PLACEHOLDER: sample names and texts for the design only. These are NOT real customer reviews.
// Replace every entry with a real review (with the customer's permission) before the site goes live.
export const testimonials = [
  { name: "Ayesha K.", city: "Lahore", product: "Pure Honey", text: "Thick, slow, golden. Tastes like childhood." },
  { name: "Bilal A.", city: "Karachi", product: "Desi Ghee", text: "Proper danedar ghee. Parathas just like Ammi's." },
  { name: "Sana M.", city: "Islamabad", product: "Pink Salt", text: "Clean crystals, nothing bleached. Looks great on the shelf." },
  { name: "Usman R.", city: "Faisalabad", product: "Mustard Oil", text: "That sharp kachi ghani smell. Perfect for achaar." },
  { name: "Hina S.", city: "Multan", product: "Gift box", text: "Sent it for Eid. Neatly packed, on time, paid on delivery." },
  { name: "Fahad J.", city: "Rawalpindi", product: "Pure Honey", text: "My kids take a spoon every morning now." },
  { name: "Mehwish T.", city: "Peshawar", product: "Desi Ghee", text: "The smell when it melts. Nothing like shop ghee." },
  { name: "Zain H.", city: "Sialkot", product: "Pink Salt", text: "Switched our whole kitchen to it." },
];
