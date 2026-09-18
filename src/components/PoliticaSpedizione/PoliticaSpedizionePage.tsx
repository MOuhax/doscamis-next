import Link from "next/link";

const highlights = [
  { value: "Gratuita", label: "Consegna standard sempre gratuita" },
  { value: "6–10 giorni", label: "Consegna express in giorni lavorativi" },
  { value: "+4–6 giorni", label: "Extra per maglie personalizzate" },
  { value: "Worldwide", label: "Spediamo in tutto il mondo" },
];

const steps = [
  {
    title: "Elaborazione ordine",
    text: "Gli articoli vengono spediti una volta elaborato il pagamento. Ricevi subito un'e-mail di conferma e il nostro team si mette al lavoro per farti ricevere l'ordine il prima possibile.",
  },
  {
    title: "Tracciamento",
    text: "Ricevi un'e-mail con il tracciamento del tuo ordine, così puoi conoscere lo stato della spedizione in qualsiasi momento dalla pagina di tracciamento.",
  },
  {
    title: "Consegna",
    text: "Gli articoli vengono consegnati all'indirizzo fornito durante l'ordine online, in 6–10 giorni lavorativi con spedizione express.",
  },
];

export default function PoliticaSpedizionePage() {
  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            Spedizioni
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            Politica di spedizione
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555]">
            Siamo felici di annunciare che il nostro servizio di consegna
            standard è completamente <strong>gratuita</strong>! Approfitta di
            questa occasione per fare shopping in totale tranquillità, sapendo
            che ci occupiamo noi delle spese di spedizione!
          </p>
        </header>

        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-[#dedede] bg-[#dedede] lg:grid-cols-4">
          {highlights.map((item) => (
            <div key={item.label} className="bg-white px-6 py-7">
              <dd className="font-display text-2xl font-extrabold tracking-[-0.02em] text-black sm:text-3xl">
                {item.value}
              </dd>
              <dt className="mt-1 text-sm leading-6 text-[#555]">
                {item.label}
              </dt>
            </div>
          ))}
        </dl>

        <section aria-labelledby="costi-title" className="mt-14 sm:mt-16">
          <h2
            id="costi-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            Costi e opzioni di spedizione
          </h2>
          <div className="mt-5 space-y-4 text-base leading-7 text-[#333]">
            <p>
              Per un periodo limitato, puoi usufruire della{" "}
              <strong>spedizione express gratuita</strong>! Riceverai il tuo
              ordine in tempi record, senza pagare un centesimo in più.
            </p>
            <p>
              <strong>Spedizione Express</strong>: gratuita.
            </p>
            <p>
              Sì, spediamo in tutto il mondo! E offriamo la spedizione gratuita
              ovunque (si prega di verificare le condizioni).
            </p>
          </div>
        </section>

        <section aria-labelledby="tempi-title" className="mt-14 sm:mt-16">
          <h2
            id="tempi-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            Tempi di consegna
          </h2>
          <div className="mt-5 space-y-4 text-base leading-7 text-[#333]">
            <p>
              I tuoi articoli saranno consegnati al tuo indirizzo di residenza
              abituale o all&apos;indirizzo fornito durante l&apos;ordine
              online. I tempi di consegna sono i seguenti:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Spedizione Express</strong>: da 6 a 10 giorni
                lavorativi.
              </li>
              <li>
                Le maglie personalizzate con stampa richiedono un tempo di
                consegna aggiuntivo di 4-6 giorni.
              </li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="tracking-title" className="mt-14 sm:mt-16">
          <h2
            id="tracking-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            Come seguo il mio ordine?
          </h2>
          <ol className="mt-7 grid gap-5 lg:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="border border-[#dedede] p-6 sm:p-7">
                <p className="text-xs font-bold tracking-[0.2em] text-[#888]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-base font-bold uppercase tracking-[0.08em]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#555]">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="aiuto-title"
          className="mt-16 border border-[#dedede] bg-[#fafafa] p-6 sm:mt-20 sm:p-10"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            Hai bisogno di aiuto?
          </p>
          <h2
            id="aiuto-title"
            className="mt-2 font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl"
          >
            Dov&apos;è il mio ordine?
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            In caso di problemi con la spedizione, contattaci e saremo felici
            di aiutarti. Puoi anche verificare lo stato in qualsiasi momento
            dalla pagina di tracciamento.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/order-tracking"
              className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
            >
              Traccia il tuo ordine
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
            >
              Contattaci qui
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
