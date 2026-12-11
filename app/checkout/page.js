import Checkout from "@/components/Checkout";
import PageHero from "@/components/PageHero";
import "@/components/pages/pages.css";

export const metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <>
      <PageHero script="Almost done" title="Checkout" accent="Order" crumb="Checkout" />
      <section className="pg pg-sec">
        <div className="pg-in">
          <Checkout />
        </div>
      </section>
    </>
  );
}
