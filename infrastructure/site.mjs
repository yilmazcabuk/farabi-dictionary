export const origin = "https://farabi-dictionary.vercel.app";
export const isPublic = process.env.VERCEL_ENV === "production";
export const dictionaryName = "Farabi — Büyük Türkçe Sözlük";
export function metadata(title, description, path) {
  const url = origin + path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      locale: "tr_TR",
      siteName: dictionaryName,
      type: "website",
    },
    twitter: { card: "summary", title, description },
  };
}
