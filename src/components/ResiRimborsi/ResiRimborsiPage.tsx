import Link from "next/link";

const steps = [
  {
    n: "01",
    title: "Richiedi il reso",
    text: "Scrivici su Instagram @2tskits.official oppure tramite il modulo di contatto, indicando numero ordine e motivo del reso.",
  },
  {
    n: "02",
    title: "Spedisci entro 14 giorni",
    text: "Invia i prodotti entro 14 giorni dalla ricezione. Il costo della spedizione di reso è a tuo carico.",
  },
  {
    n: "03",
    title: "Ricevi rimborso o sostituzione",
    text: "Appena riceviamo e verifichiamo il reso, procediamo con il rimborso o la sostituzione secondo le condizioni qui sotto.",
  },
];

export default function ResiRimborsiPage() {
  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            Resi e rimborsi
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            Resi e rimborsi
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555]">
            Vogliamo che i nostri clienti siano sempre contenti dei nostri
            prodotti, ma se hai bisogno di restituire un ordine, siamo qui per
            aiutarti.
          </p>
        </header>

        <section aria-labelledby="come-richiedere-title" className="mt-10">
          <h2
            id="come-richiedere-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            Come richiedere un reso
          </h2>
          <ol className="mt-7 grid gap-5 lg:grid-cols-3">
            {steps.map((step) => (
              <li key={step.n} className="border-t-2 border-black pt-5">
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

        <div className="mt-14 space-y-10">
          <section
            id="come-restituire"
            aria-labelledby="come-restituire-title"
            className="scroll-mt-28"
          >
            <h2
              id="come-restituire-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              Come posso restituire il mio ordine?
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-[#333]">
              Per richiedere un reso, scrivici su Instagram{" "}
              <Link
                href="https://www.instagram.com/2tskits.official"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
              >
                @2tskits.official
              </Link>{" "}
              oppure tramite il nostro{" "}
              <Link
                href="/contact"
                className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
              >
                modulo di contatto
              </Link>
              .
            </p>
          </section>

          <section
            id="tempi"
            aria-labelledby="tempi-title"
            className="scroll-mt-28"
          >
            <h2
              id="tempi-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              Quanto tempo ho per effettuare un reso?
            </h2>
            <div className="mt-4 max-w-3xl space-y-4 text-base leading-7 text-[#333]">
              <p>
                Puoi restituire il tuo ordine entro 14 giorni dalla data in cui
                lo hai ricevuto.
              </p>
              <p>
                Ci riserviamo il diritto di rispedirti l&apos;ordine se lo
                riceviamo dopo il 15° giorno dalla data di ricezione.
              </p>
            </div>
          </section>

          <section
            id="costi"
            aria-labelledby="costi-title"
            className="scroll-mt-28"
          >
            <h2
              id="costi-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              Devo pagare la spedizione per il reso?
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-[#333]">
              Sì, devi pagare il costo della spedizione per il reso.
            </p>
          </section>

          <section
            id="prodotti-personalizzati"
            aria-labelledby="personalizzati-title"
            className="scroll-mt-28 border border-black p-6 sm:p-8"
          >
            <h2
              id="personalizzati-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              Prodotti personalizzati
            </h2>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
              Posso fare il reso di un prodotto personalizzato per avere un
              rimborso?
            </p>
            <div className="mt-4 max-w-3xl space-y-4 text-base leading-7 text-[#333]">
              <p>
                Per i prodotti personalizzati non è possibile ricevere un
                rimborso in denaro.
              </p>
              <p>
                In caso di errore nella taglia da parte nostra, effettuiamo
                esclusivamente la sostituzione con la taglia corretta.
              </p>
            </div>
          </section>

          <section
            id="contestazioni"
            aria-labelledby="contestazioni-title"
            className="scroll-mt-28"
          >
            <h2
              id="contestazioni-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              Contestazioni di pagamento e chargeback
            </h2>
            <div className="mt-4 max-w-3xl space-y-4 text-base leading-7 text-[#333]">
              <p>
                Se c&apos;è un problema con il tuo ordine, contattaci prima di
                aprire una contestazione con la tua banca, PayPal o Klarna:
                risolviamo ogni richiesta valida con un reso, una sostituzione
                o un rimborso, senza bisogno di passare dalla banca.
              </p>
              <p>
                Eventuali segnalazioni di mancata consegna devono esserci
                inviate entro 7 giorni dalla data in cui il tracking risulta
                consegnato.
              </p>
              <p>
                Per ogni ordine conserviamo la conferma d&apos;ordine, i dati
                di pagamento, il numero di tracking con la prova di consegna
                del corriere e tutte le comunicazioni con il cliente. In caso
                di contestazione o chargeback su un ordine regolarmente
                consegnato, forniamo questa documentazione alla banca o al
                circuito di pagamento per contestare la richiesta.
              </p>
              <p>
                In caso di chargeback ritenuto infondato, ci riserviamo il
                diritto di richiedere il rimborso dell&apos;importo contestato
                e delle commissioni bancarie sostenute, anche tramite le vie
                legali, e di non accettare ordini futuri dallo stesso cliente.
              </p>
            </div>
          </section>
        </div>

        <section
          aria-labelledby="resi-help-title"
          className="mt-16 border border-[#dedede] bg-[#fafafa] p-6 sm:p-10"
        >
          <h2
            id="resi-help-title"
            className="font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl"
          >
            Serve aiuto con un reso?
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            Scrivici con il tuo numero d&apos;ordine e ti guidiamo passo passo.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
            >
              Richiedi un reso
            </Link>
            <Link
              href="/faq#resi-e-cambi"
              className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
            >
              Leggi le FAQ
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
