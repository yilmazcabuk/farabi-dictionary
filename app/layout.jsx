import "./global.css";
export const metadata = {
  title: "Farabi — Büyük Türkçe Sözlük",
  description: "Türkçe kelimeler, deyimler, eş ve zıt anlamlar.",
  icons: { icon: "/favicon.svg" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
