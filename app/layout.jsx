import "./global.css";
import { isPublic } from "../infrastructure/site.mjs";
export const metadata = {
  title: "Farabi — Büyük Türkçe Sözlük",
  description: "Türkçe kelimeler, deyimler, eş ve zıt anlamlar.",
  icons: { icon: "/favicon.svg" },
  robots: { index: isPublic, follow: isPublic },
};
export default function Layout({ children }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
