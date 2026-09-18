"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type FaqItem = {
  question: string;
  answer: React.ReactNode;
};

type FaqCategory = {
  id: string;
  title: string;
  items: FaqItem[];
};

const categories: FaqCategory[] = [
  {
    id: "spedizione",
    title: "Spedizione",
    items: [
      {
        question: "Quali sono le opzioni di spedizione di 2TSKITS?",
        answer: (
          <>
            <p>
              Per un periodo limitato, puoi usufruire della{" "}
              <strong>spedizione express GRATUITA</strong>! Riceverai il tuo
              ordine in tempi record, senza pagare un centesimo in più.
            </p>
            <p className="mt-3">
              <strong>Spedizione Express</strong>: gratuita.
            </p>
          </>
        ),
      },
      {
        question: "Quanto tempo ci vorrà per ricevere il mio ordine?",
        answer: (
          <>
            <p>
              I tuoi articoli saranno consegnati al tuo indirizzo di residenza
              abituale o all&apos;indirizzo fornito durante l&apos;ordine
              online. Gli articoli verranno spediti una volta elaborato il
              pagamento. I tempi di consegna sono i seguenti:
            </p>
            <p className="mt-3">
              <strong>
                <em>Spedizione Express</em>
              </strong>
              : da 6 a 10 giorni lavorativi.
            </p>
            <p className="mt-3">
              Le maglie personalizzate con stampa richiedono un tempo di
              consegna aggiuntivo di 4-6 giorni.
            </p>
          </>
        ),
      },
      {
        question: "Offrite spedizioni in tutto il mondo?",
        answer: (
          <p>
            Sì, spediamo in tutto il mondo! E offriamo la spedizione gratuita
            ovunque (si prega di verificare le condizioni).
          </p>
        ),
      },
      {
        question: "Dov'è il mio ordine?",
        answer: (
          <>
            <p>
              Non appena effettui l&apos;acquisto, riceverai un&apos;e-mail di
              conferma e il nostro team si metterà al lavoro per farti ricevere
              l&apos;ordine il prima possibile. Riceverai un&apos;e-mail con il
              tracciamento del tuo ordine, così potrai conoscere lo stato della
              spedizione in qualsiasi momento sulla nostra{" "}
              <Link
                href="/order-tracking"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                pagina di tracciamento
              </Link>
              .
            </p>
            <p className="mt-3">
              In caso di problemi,{" "}
              <Link
                href="/contact"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                contattaci qui
              </Link>{" "}
              e saremo felici di aiutarti.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "resi-e-cambi",
    title: "Resi e cambi",
    items: [
      {
        question: "Come posso restituire il mio ordine?",
        answer: (
          <p>
            Vogliamo che i nostri clienti siano sempre contenti dei nostri
            prodotti, ma se hai bisogno di restituire un ordine, siamo qui per
            aiutarti. Per richiedere un reso, scrivici su Instagram{" "}
            <Link
              href="https://www.instagram.com/2tskits.official"
              target="_blank"
              rel="noreferrer"
              className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
            >
              @2tskits.official
            </Link>{" "}
            oppure tramite il nostro{" "}
            <Link
              href="/contact"
              className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
            >
              modulo di contatto
            </Link>
            .
          </p>
        ),
      },
      {
        question: "Quanto tempo ho per effettuare un reso?",
        answer: (
          <>
            <p>
              Puoi restituire il tuo ordine entro 14 giorni dalla data in cui
              lo hai ricevuto.
            </p>
            <p className="mt-3">
              Ci riserviamo il diritto di rispedirti l&apos;ordine se lo
              riceviamo dopo il 15° giorno dalla data di ricezione.
            </p>
          </>
        ),
      },
      {
        question: "Devo pagare la spedizione per il reso?",
        answer: (
          <p>
            Sì, devi pagare il costo della spedizione per il reso.
          </p>
        ),
      },
    ],
  },
  {
    id: "pagamenti",
    title: "Pagamenti",
    items: [
      {
        question: "Quali metodi di pagamento accettate?",
        answer: (
          <>
            <p>
              <strong>Metodi di pagamento accettati:</strong>
            </p>
            <ul className="mt-2 list-disc pl-5">
              <li>Apple Pay</li>
              <li>MasterCard</li>
              <li>PayPal</li>
              <li>VISA</li>
            </ul>
          </>
        ),
      },
      {
        question: "Quale valuta accettate?",
        answer: (
          <p>
            Accettiamo tutte le valute. Al momento del pagamento, la tua banca
            convertirà automaticamente l&apos;importo nella tua valuta. Gli
            importi dei prodotti sono sempre visualizzati in euro.
          </p>
        ),
      },
    ],
  },
  {
    id: "ordine",
    title: "Ordine",
    items: [
      {
        question: "Come posso annullare il mio ordine?",
        answer: (
          <>
            <p>
              Per annullare il tuo ordine, utilizza il nostro{" "}
              <Link
                href="/contact"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                modulo di contatto
              </Link>
              .
            </p>
            <p className="mt-3">
              <em>
                Questa funzione è possibile solo se il tuo ordine non è stato
                ancora elaborato e completato.
              </em>
            </p>
          </>
        ),
      },
      {
        question:
          "Ho pagato il mio ordine ma non ho ricevuto una conferma d'ordine?",
        answer: (
          <>
            <p>
              Se hai ordinato qualcosa da noi ed è stato addebitato con
              successo dal tuo conto bancario o PayPal, questo ordine è anche
              nel nostro sistema. Può succedere di non ricevere un&apos;e-mail
              di conferma dell&apos;ordine, a causa dell&apos;elevato volume di
              ordini.
            </p>
            <p className="mt-3">
              Per questo motivo, utilizza il nostro{" "}
              <Link
                href="/contact"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                modulo di contatto
              </Link>{" "}
              per metterti in contatto con noi con il tuo nome completo e
              indirizzo, in modo che possiamo inviarti l&apos;e-mail di
              conferma dell&apos;ordine.
            </p>
            <p className="mt-3">
              Controlla anche la tua cartella spam per un&apos;e-mail di
              conferma dell&apos;ordine o verifica se l&apos;importo del
              pagamento è stato detratto dal fornitore di servizi di pagamento
              che hai scelto.
            </p>
            <p className="mt-3">
              Se ancora non hai ricevuto un&apos;e-mail di conferma
              dell&apos;ordine, ciò potrebbe essere dovuto ai seguenti motivi:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                Hai annullato l&apos;ordine o il pagamento è stato rifiutato
                (ma anche in questo caso riceverai un&apos;e-mail informativa).
              </li>
              <li>
                Hai inserito il tuo indirizzo e-mail in modo errato e quindi
                non riceverai una conferma d&apos;ordine. Per modificare il tuo
                indirizzo e-mail, contattaci con il tuo nome completo,
                indirizzo ed e-mail corretta, così possiamo modificarlo per te.
              </li>
              <li>
                Sei su un sito falso (controlla sempre il dominio del sito web
                o visita, ad esempio, i nostri account sui social media per
                accedere al sito web corretto).
              </li>
            </ul>
          </>
        ),
      },
      {
        question: "Posso modificare il mio ordine dopo che è stato completato?",
        answer: (
          <>
            <p>
              Sfortunatamente, non possiamo apportare modifiche al tuo ordine
              dopo che è stato completato.
            </p>
            <p className="mt-3">
              Una volta che un ordine è stato completato, l&apos;opzione di
              consegna, l&apos;indirizzo di consegna, il metodo di pagamento e
              le taglie dei prodotti non possono essere modificati.
            </p>
            <p className="mt-3">
              *Se il tuo ordine non è stato ancora completato, puoi
              contattarci e modificare l&apos;opzione di consegna,
              l&apos;indirizzo di consegna e le taglie dei prodotti o annullare
              l&apos;ordine.
            </p>
          </>
        ),
      },
    ],
  },
];

function FaqItemRow({
  item,
  open,
  onToggle,
  itemId,
}: {
  item: FaqItem;
  open: boolean;
  onToggle: () => void;
  itemId: string;
}) {
  return (
    <div className="border border-[#dedede]">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${itemId}-panel`}
          id={`${itemId}-button`}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold uppercase tracking-[0.08em] text-black transition hover:bg-[#fafafa] sm:px-6"
        >
          <span>{item.question}</span>
          <span
            aria-hidden="true"
            className={`flex size-8 shrink-0 items-center justify-center border border-black text-lg leading-none transition-transform duration-300 ${
              open ? "rotate-90 bg-black text-white" : "bg-white text-black"
            }`}
          >
            ›
          </span>
        </button>
      </h3>
      <div
        id={`${itemId}-panel`}
        role="region"
        aria-labelledby={`${itemId}-button`}
        hidden={!open}
        className="border-t border-[#dedede] px-5 py-5 text-sm leading-6 text-[#333] sm:px-6"
      >
        {item.answer}
      </div>
    </div>
  );
}

export default function FaqPage() {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    for (const category of categories) {
      if (category.id === hash) {
        const firstKey = `${category.id}-0`;
        setOpenItems((prev) => ({ ...prev, [firstKey]: true }));
        document
          .getElementById(hash)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const match = category.items.findIndex(
        (_, i) => `${category.id}-${i}` === hash
      );
      if (match >= 0) {
        setOpenItems((prev) => ({ ...prev, [hash]: true }));
        document
          .getElementById(hash)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
  }, []);

  function toggle(key: string) {
    setOpenItems((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            Aiuto
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            FAQ
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555]">
            Domande frequenti su spedizioni, resi, pagamenti e ordini. Non
            trovi risposta?{" "}
            <Link
              href="/contact"
              className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
            >
              Contattaci qui
            </Link>
            .
          </p>
        </header>

        <nav
          aria-label="Categorie FAQ"
          className="mt-8 flex flex-wrap gap-2"
        >
          {categories.map((category) => (
            <a
              key={category.id}
              href={`#${category.id}`}
              className="border border-black px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-black transition hover:bg-black hover:text-white"
            >
              {category.title}
            </a>
          ))}
        </nav>

        <div className="mt-10 space-y-12">
          {categories.map((category) => (
            <section
              key={category.id}
              id={category.id}
              aria-labelledby={`${category.id}-title`}
              className="scroll-mt-28"
            >
              <h2
                id={`${category.id}-title`}
                className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
              >
                {category.title}
              </h2>
              <div className="mt-5 space-y-3">
                {category.items.map((item, index) => {
                  const key = `${category.id}-${index}`;
                  return (
                    <FaqItemRow
                      key={key}
                      item={item}
                      itemId={key}
                      open={!!openItems[key]}
                      onToggle={() => toggle(key)}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <section
          aria-labelledby="faq-help-title"
          className="mt-16 border border-[#dedede] bg-[#fafafa] p-6 sm:p-10"
        >
          <h2
            id="faq-help-title"
            className="font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl"
          >
            Hai ancora domande?
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            Scrivici: ti aiutiamo con taglie, ordini, spedizioni e resi.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
            >
              Modulo di contatto
            </Link>
            <Link
              href="/order-tracking"
              className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
            >
              Traccia il tuo ordine
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
