import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Khalis Ghar home">
      <img src="/logo-mark.png" alt="" />
      <span>Khal<b>i</b>sGhar</span>
    </Link>
  );
}
