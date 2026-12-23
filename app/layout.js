import { Fraunces, Manrope, Noto_Nastaliq_Urdu } from "next/font/google";
import "@tabler/icons-webfont/dist/tabler-icons.min.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ScrollProgress from "@/components/ScrollProgress";
import SmoothScroll from "@/components/SmoothScroll";
import { ProductsProvider } from "@/components/ProductsContext";
import SiteAnalytics from "@/components/SiteAnalytics";
import SiteChrome from "@/components/SiteChrome";
import { site } from "@/lib/data";
import { getProducts } from "@/lib/server/products";
import { connection } from "next/server";

// Fraunces (soft serif, premium food look) for headings, Manrope for text
const head = Fraunces({ subsets: ["latin"], axes: ["SOFT", "opsz"], variable: "--font-head" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans" });
const urdu = Noto_Nastaliq_Urdu({ weight: ["500", "700"], subsets: ["arabic"], variable: "--font-urdu" });

export const metadata = {
  title: { default: "Khalis Ghar | Pure Honey, Pink Salt, Mustard Oil & Desi Ghee", template: "%s | Khalis Ghar" },
  description: "Khalis Ghar: pure honey, Himalayan pink salt, kachi ghani mustard oil and desi ghee from Pakistan. Cash on delivery all over Pakistan.",
  icons: { icon: "/logo-mark.png" },
};

// Hides the home intro before first paint when it was already shown in this session.
const introCheck = `try{if(sessionStorage.getItem('kg-intro'))document.documentElement.classList.add('kg-seen')}catch(e){}`;

export default async function RootLayout({ children }) {
  await connection(); // render per request so admin price changes show at once
  const products = await getProducts();
  return (
    <html lang="en" className={`${head.variable} ${sans.variable} ${urdu.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introCheck }} />
      </head>
      <body>
        <ProductsProvider products={products}>
          <CartProvider>
            <SiteChrome
              before={<><SmoothScroll /><ScrollProgress /><Header /></>}
              after={
                <>
                  <Footer />
                  <CartDrawer />
                  <a href={`https://wa.me/${site.whatsapp}`} className="wa" aria-label="Chat on WhatsApp" target="_blank" rel="noreferrer">
                    <i className="ti ti-brand-whatsapp" />
                  </a>
                </>
              }
            >
              {children}
            </SiteChrome>
          </CartProvider>
        </ProductsProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
