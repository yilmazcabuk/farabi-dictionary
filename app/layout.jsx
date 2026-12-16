import "./global.css";
import "./dropdowns.css";
import { isPublic } from "../infrastructure/site.mjs";
export const metadata = {
  title: "Farabi — Büyük Türkçe Sözlük",
  description: "Türkçe kelimeler, deyimler, eş ve zıt anlamlar.",
  icons: { icon: "/favicon.svg" },
  robots: { index: isPublic, follow: isPublic },
};
export default function Layout({ children }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `if(location.pathname==="/"&&/^#w[/][0-9]+$/.test(location.hash)){document.documentElement.classList.add('inside','opening-word')}try{if(localStorage.getItem('night')==='true')document.documentElement.classList.add('dark')}catch{}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
