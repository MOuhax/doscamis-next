import Image from "next/image";
import Link from "next/link";

const stats = [
  { value: "5+ anni", label: "Di esperienza nel settore" },
  { value: "+5000", label: "Clienti soddisfatti" },
  { value: "Eccellente", label: "Su Trustpilot · recensioni positive" },
  { value: "3×2", label: "Promo attiva + personalizzazione gratuita" },
];

const reasons = [
  {
    title: "Esperienza",
    text: "Con oltre 5 anni di esperienza nel settore, conosciamo a fondo le esigenze degli appassionati di calcio come te.",
  },
  {
    title: "Qualità",
    text: "Tutte le nostre maglie sono realizzate con materiali di alta qualità, per offrirti un prodotto resistente e confortevole nel tempo.",
  },
  {
    title: "Recensioni positive",
    text: "Migliaia di clienti soddisfatti hanno lasciato recensioni positive sui nostri prodotti e servizi.",
  },
];

const qualityPoints = [
  {
    title: "Stessi design, prezzo più accessibile",
    text: "Stampiamo le maglie curando ogni dettaglio delle grafiche, usando materiali di ottima qualità.",
  },
  {
    title: "Controllo rigoroso",
    text: "Ogni maglia è verificata per garantire stampa precisa, cuciture resistenti e comfort elevato.",
  },
  {
    title: "Per la vita da tifoso",
    text: "Ideali per chi vuole sostenere la propria squadra ogni giorno senza rinunciare allo stile.",
  },
];

export default function ChiSiamoPage() {
  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            Chi siamo
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            Chi siamo?
          </h1>
          <p className="mt-4 font-display text-xl font-bold uppercase tracking-[-0.02em] text-black">
            Da oltre 5 anni, vestiamo la passione per il calcio.
          </p>
          <p className="mt-4 text-base leading-7 text-[#555]">
            Siamo il tuo negozio di fiducia per le maglie da calcio, dove la
            qualità incontra lo stile. Offriamo un&apos;ampia selezione di
            maglie delle tue squadre del cuore, selezionate con cura per
            garantire la massima soddisfazione dei nostri clienti.
          </p>
        </header>

        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-[#dedede] bg-[#dedede] lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white px-6 py-7">
              <dd className="font-display text-2xl font-extrabold tracking-[-0.02em] text-black sm:text-3xl">
                {stat.value}
              </dd>
              <dt className="mt-1 text-sm leading-6 text-[#555]">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>

        <section
          aria-labelledby="storia-title"
          className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16"
        >
          <div>
            <h2
              id="storia-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              La nostra storia
            </h2>
            <div className="mt-5 space-y-4 text-base leading-7 text-[#333]">
              <p>
                2TSKits nasce da una passione semplice: il calcio. Da oltre 5
                anni selezioniamo maglie delle tue squadre del cuore con un
                solo obiettivo: la massima soddisfazione dei nostri clienti.
              </p>
              <p>
                Siamo cresciuti grazie al passaparola di migliaia di clienti
                soddisfatti e alle loro recensioni positive sui nostri prodotti
                e servizi.
              </p>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/shop"
                className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
              >
                Scopri lo shop
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
              >
                Contattaci
              </Link>
            </div>
          </div>
          <div className="relative min-h-[320px] overflow-hidden bg-[#f5f5f5] lg:min-h-[440px]">
            <Image
              src="/2tskits delivery.webp"
              alt="Pacco 2TSKits pronto per la spedizione"
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover"
              priority={false}
            />
          </div>
        </section>

        <section aria-labelledby="perche-title" className="mt-16 sm:mt-20">
          <h2
            id="perche-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            Perché scegliere noi?
          </h2>
          <ul className="mt-7 grid gap-5 lg:grid-cols-3">
            {reasons.map((reason, index) => (
              <li
                key={reason.title}
                className="border border-[#dedede] p-6 sm:p-7"
              >
                <p className="text-xs font-bold tracking-[0.2em] text-[#888]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-base font-bold uppercase tracking-[0.08em]">
                  {reason.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#555]">
                  {reason.text}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="qualita-title" className="mt-16 sm:mt-20">
          <h2
            id="qualita-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            Maglie di alta qualità
          </h2>
          <ol className="mt-7 grid gap-5 lg:grid-cols-3">
            {qualityPoints.map((point) => (
              <li key={point.title} className="border-t-2 border-black pt-5">
                <h3 className="text-lg font-bold">{point.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#555]">
                  {point.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="recensioni-title"
          className="mt-16 border border-[#dedede] bg-[#fafafa] p-6 sm:mt-20 sm:p-10"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            Dicono di noi
          </p>
          <h2
            id="recensioni-title"
            className="mt-2 font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl"
          >
            Eccellente su Trustpilot
          </h2>
          <div
            className="mt-3 flex items-center gap-1"
            aria-label="Valutazione 5 stelle su Trustpilot"
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className="flex h-7 w-7 items-center justify-center bg-[#00b67a] text-base text-white"
              >
                ★
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            Basata su 547 recensioni: qualità eccellente, consegna puntuale e
            assistenza rapida. E su Instagram centinaia di clienti condividono
            foto e video delle loro maglie.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/shop"
              className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
            >
              Prendi 3 paghi 2
            </Link>
            <Link
              href="https://www.instagram.com/2tskits.official"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
            >
              Seguici su Instagram
            </Link>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "2TSKits",
              url: "https://2tskitsofficial.store/chi-siamo",
              sameAs: [
                "https://www.instagram.com/2tskits.official",
                "https://www.tiktok.com/@2tskits_official",
              ],
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  email: "contact@2tskitsofficial.store",
                  availableLanguage: ["Italian"],
                },
              ],
            }),
          }}
        />
      </div>
    </main>
  );
}
