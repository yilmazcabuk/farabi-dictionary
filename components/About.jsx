import { CloseIcon } from "@solar-icons/react/linear/close";
export default function About() {
  return (
    <>
      <footer>
        <span>Farabi · Büyük Türkçe Sözlük</span>
        <button
          id="about"
          onClick={() => document.querySelector("#source").showModal()}
        >
          Kaynak
        </button>
      </footer>
      <dialog id="source">
        <div className="row">
          <h3>Kaynak</h3>
          <button
            aria-label="Kapat"
            onClick={(e) => e.target.closest("dialog").close()}
          >
            <CloseIcon />
          </button>
        </div>
        <br />
        <p>
          Farabi, Büyük Türkçe Sözlük, sürüm 1.0. Türk Dil Kurumunun Büyük
          Türkçe Sözlüğü temel alınarak hazırlanmıştır.
        </p>
        <p>
          Metin 4.041 sayfalık PDF’den aktarılmıştır. Aynı başlıklar
          birleştirilmiştir. Sayfa numarası ilk geçtiği yeri gösterir. Aktarımda
          boşluk ve yazım hataları olabilir.
        </p>
        <small>
          Eş ve yakın anlamlılar ile bazı karşıtlıklar bu sürüm için
          eklenmiştir. Diğer karşıtlıklar, tanım bağlantıları ve göndermeler
          metinden otomatik çıkarılmıştır. Her ilişki kelimenin yalnızca belirli
          bir anlamı için geçerli olabilir. Liste eksik olabilir.
          <br />
          <br />
          Örnek cümlelerde sözcüğün kendisi veya çekimli biçimi vurgulanır. Her
          madde için örnek bulunmayabilir.
          <br />
          <br />
          Ücretsizdir. Kaydedilenler ve son açtığınız maddeler bu tarayıcıda
          saklanır.
          <br />
          <a href="https://solar-icons.dev/">Solar Icons</a> · 480 Design ·{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
        </small>
      </dialog>
    </>
  );
}
