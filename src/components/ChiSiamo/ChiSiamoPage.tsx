import Image from "next/image";
import Link from "next/link";

const stats = [
  { value: "+5000", label: "Clienti soddisfatti" },
  { value: "Eccellente", label: "Su Trustpilot · 547 recensioni" },
  { value: "7/7", label: "Supporto via WhatsApp e Instagram" },
  { value: "3×2", label: "Promo attiva + personalizzazione gratuita" },
];

const values = [
  {
    title: "Qualità curata",
    text: "Selezioniamo maglie con tessuti, cuciture e dettagli che si vedono e si sentono. Se non ci convince, non la mettiamo in vendita.",
  },
  {
    title: "Prezzi onesti",
    text: "La passione per il calcio non dovrebbe costare una fortuna. Offerte chiare come il 3×2, senza costi nascosti alla cassa.",
  },
  {
    title: "Supporto vero",
    text: "Rispondiamo noi, non un bot: taglie, ordini, spedizioni. Scrivici su WhatsApp o Instagram e ti aiutiamo prima e dopo l'acquisto.",
  },
  {
    title: "Esperienza semplice",
    text: "Sito chiaro, pagamenti sicuri, tracciamento ordine e personalizzazione gratuita con nome e numero dove disponibile.",
  },
];

const steps = [
  {
    n: "01",
    title: "Scegli la tua maglia",
    text: "Club, nazionali e edizioni speciali: trova la maglia della tua squadra o del tuo giocatore preferito.",
  },
  {
    n: "02",
    title: "Personalizzala gratis",
    text: "Nome e numero senza costi extra dove disponibile. Controlla taglie e dettagli nella scheda prodotto.",
  },
  {
    n: "03",
    title: "Ricevila e indossala",
    text: "Spedizione con tracciamento e assistenza dedicata fino alla consegna. E se qualcosa non va, ci siamo.",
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
            La casa delle maglie, fatta da tifosi
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555]">
            2TSKits nasce da una passione semplice: il calcio. Vogliamo portare
            ai tifosi italiani maglie di qualità, prezzi onesti e un servizio
            che risponde davvero.
          </p>
        </header>

        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-[#dedede] bg-[#dedede] lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white px-6 py-7">
              <dt className="order-2 mt-1 text-sm leading-6 text-[#555]">
                {stat.label}
              </dt>
              <dd className="order-1 font-display text-2xl font-extrabold tracking-[-0.02em] text-black sm:text-3xl">
                {stat.value}
              </dd>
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
                2TSKits è nato sui social, tra TikTok e Instagram, condividendo
                la stessa emozione che provi tu quando arriva una maglia nuova:
                aprirla, indossarla, sentirti parte della squadra.
              </p>
              <p>
                Da lì siamo cresciuti grazie al passaparola di oltre 5.000
                clienti e a centinaia di recensioni con foto, video e
                valutazioni &ldquo;Eccellente&rdquo; su Trustpilot.
              </p>
              <p>
                Oggi facciamo una cosa sola, ma la facciamo bene: maglie da
                calcio con qualità controllata, personalizzazione gratuita dove
                disponibile e assistenza umana prima, durante e dopo
                l&apos;ordine.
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

        <section aria-labelledby="valori-title" className="mt-16 sm:mt-20">
          <h2
            id="valori-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            Cosa ci rende diversi
          </h2>
          <ul className="mt-7 grid gap-5 sm:grid-cols-2">
            {values.map((value) => (
              <li
                key={value.title}
                className="border border-[#dedede] p-6 sm:p-7"
              >
                <h3 className="text-base font-bold uppercase tracking-[0.08em]">
                  {value.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#555]">
                  {value.text}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="come-funziona-title" className="mt-16 sm:mt-20">
          <h2
            id="come-funziona-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            Come funziona
          </h2>
          <ol className="mt-7 grid gap-5 lg:grid-cols-3">
            {steps.map((step) => (
              <li
                key={step.n}
                className="border-t-2 border-black pt-5"
              >
                <p className="text-xs font-bold tracking-[0.2em] text-[#888]">
                  {step.n}
                </p>
                <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#555]">
                  {step.text}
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
