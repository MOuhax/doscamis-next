import Link from "next/link";

export default function GdprPage() {
  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            Conformità GDPR
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            Conformità GDPR
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555]">
            Come proteggiamo i tuoi dati personali, in conformità con il
            Regolamento Generale sulla Protezione dei Dati (GDPR – Reg. UE
            2016/679).
          </p>
        </header>

        <div className="mt-10 max-w-3xl space-y-12">
          <section id="introduzione" aria-labelledby="introduzione-title" className="scroll-mt-28">
            <h2
              id="introduzione-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              1. Introduzione
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              Noi di 2TSKITS prendiamo molto sul serio la protezione dei tuoi
              dati personali. Ci impegniamo a garantire che tutte le
              informazioni fornite siano trattate in modo sicuro e trasparente,
              nel rispetto delle normative vigenti, inclusi il Regolamento
              Generale sulla Protezione dei Dati (GDPR – Reg. UE 2016/679) e
              altre leggi sulla privacy applicabili.
            </p>
          </section>

          <section id="dati-raccolti" aria-labelledby="dati-raccolti-title" className="scroll-mt-28">
            <h2
              id="dati-raccolti-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              2. Quali dati raccogliamo?
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              Durante l&apos;uso del nostro sito, possiamo raccogliere e
              trattare i seguenti dati personali:
            </p>
            <ul className="mt-4 space-y-3 text-base leading-7 text-[#333]">
              <li className="border-l-2 border-black pl-4">
                <strong>Dati di identificazione:</strong> nome, cognome,
                indirizzo email, numero di telefono.
              </li>
              <li className="border-l-2 border-black pl-4">
                <strong>Dati di pagamento:</strong> dettagli della carta di
                credito/debito (elaborati da fornitori di pagamento sicuri).
              </li>
              <li className="border-l-2 border-black pl-4">
                <strong>Dati di spedizione:</strong> indirizzo di consegna e
                fatturazione.
              </li>
              <li className="border-l-2 border-black pl-4">
                <strong>Dati di navigazione:</strong> indirizzo IP,
                informazioni sul dispositivo, cookie e preferenze.
              </li>
            </ul>
          </section>

          <section id="finalita" aria-labelledby="finalita-title" className="scroll-mt-28">
            <h2
              id="finalita-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              3. Perché raccogliamo i tuoi dati?
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              Utilizziamo i tuoi dati personali per:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-[#333]">
              <li>Elaborare e spedire i tuoi ordini.</li>
              <li>Fornire assistenza clienti.</li>
              <li>Inviarti offerte e aggiornamenti (solo con il tuo consenso).</li>
              <li>Migliorare la tua esperienza di navigazione sul nostro sito.</li>
              <li>Assicurare la sicurezza del sito e prevenire frodi.</li>
            </ul>
          </section>

          <section id="sicurezza" aria-labelledby="sicurezza-title" className="scroll-mt-28">
            <h2
              id="sicurezza-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              4. Come proteggiamo i tuoi dati?
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              Abbiamo implementato misure di sicurezza avanzate per proteggere
              i tuoi dati, tra cui:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-[#333]">
              <li>Crittografia SSL per proteggere le transazioni online.</li>
              <li>Accesso limitato ai dati solo a personale autorizzato.</li>
              <li>
                Collaborazione con fornitori di pagamento certificati PCI-DSS.
              </li>
            </ul>
          </section>

          <section id="condivisione" aria-labelledby="condivisione-title" className="scroll-mt-28">
            <h2
              id="condivisione-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              5. Con chi condividiamo i tuoi dati?
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              I tuoi dati personali possono essere condivisi esclusivamente
              con:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-[#333]">
              <li>Corrieri per la consegna degli ordini.</li>
              <li>Fornitori di pagamento per processare le transazioni.</li>
              <li>
                Piattaforme di marketing e analisi (se hai dato il consenso).
              </li>
            </ul>
            <p className="mt-4 text-base leading-7 text-[#333]">
              Non vendiamo né cediamo i tuoi dati a terzi per scopi di
              marketing non autorizzati.
            </p>
          </section>

          <section id="diritti" aria-labelledby="diritti-title" className="scroll-mt-28">
            <h2
              id="diritti-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              6. I tuoi diritti
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              Hai il diritto di:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-[#333]">
              <li>
                Accedere ai tuoi dati personali e richiederne la modifica o
                cancellazione.
              </li>
              <li>Ritirare il consenso per il marketing in qualsiasi momento.</li>
              <li>Richiedere la portabilità dei tuoi dati.</li>
              <li>
                Presentare un reclamo all&apos;autorità competente in materia
                di protezione dei dati.
              </li>
            </ul>
          </section>

          <section
            id="contatti"
            aria-labelledby="contatti-title"
            className="scroll-mt-28 border border-[#dedede] bg-[#fafafa] p-6 sm:p-8"
          >
            <h2
              id="contatti-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              7. Contatti
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              Per qualsiasi domanda sulla protezione dei tuoi dati, puoi
              contattarci:
            </p>
            <ul className="mt-4 space-y-2 text-base leading-7 text-[#333]">
              <li>
                <strong>Email:</strong>{" "}
                <a
                  href="mailto:contact@2tskitsofficial.store"
                  className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
                >
                  contact@2tskitsofficial.store
                </a>
              </li>
              <li>
                <strong>Indirizzo:</strong> FLAT 1 19 THE GARDENS, LONDON,
                ENGLAND SE22 9QE
              </li>
            </ul>
            <p className="mt-4 text-base leading-7 text-[#333]">
              Per maggiori dettagli, consulta la nostra{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
