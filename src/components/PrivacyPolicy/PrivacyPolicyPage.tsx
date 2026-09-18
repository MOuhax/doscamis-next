import Link from "next/link";

const toc = [
  { id: "modifiche", label: "Modifiche all'informativa" },
  { id: "raccolta", label: "Come raccogliamo e utilizziamo i dati" },
  { id: "quali-dati", label: "Quali dati raccogliamo" },
  { id: "direttamente", label: "Dati forniti direttamente" },
  { id: "utilizzo", label: "Dati di utilizzo" },
  { id: "terze-parti", label: "Dati da terze parti" },
  { id: "finalita", label: "Come utilizziamo i dati" },
  { id: "cookie", label: "Cookie" },
  { id: "divulgazione", label: "Come divulghiamo i dati" },
  { id: "link-terzi", label: "Siti web e link di terze parti" },
  { id: "bambini", label: "Dati dei bambini" },
  { id: "sicurezza", label: "Sicurezza e conservazione" },
  { id: "diritti", label: "I tuoi diritti" },
  { id: "reclami", label: "Reclami" },
  { id: "internazionali", label: "Utenti internazionali" },
  { id: "contatto", label: "Contatto" },
];

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mt-12 scroll-mt-28 border-t border-[#dedede] pt-10 first:mt-0 first:border-t-0 first:pt-0 sm:mt-14 sm:pt-12"
    >
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
          {eyebrow}
        </p>
      )}
      <h2
        id={`${id}-title`}
        className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
      >
        {title}
      </h2>
      <div className="mt-5 space-y-4 text-base leading-7 text-[#333]">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            Privacy
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-4 inline-flex items-center border border-[#dedede] bg-[#fafafa] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#555]">
            Ultimo aggiornamento: 7 gennaio 2025
          </p>
          <p className="mt-4 text-base leading-7 text-[#555]">
            La presente Informativa sulla privacy descrive come{" "}
            <strong>2tskits</strong> (il &ldquo;Sito&rdquo;, &ldquo;noi&rdquo;,
            &ldquo;ci&rdquo; o &ldquo;nostro&rdquo;) raccoglie, utilizza e
            divulga le tue informazioni personali quando visiti, utilizzi i
            nostri servizi o effettui un acquisto da{" "}
            <strong>2tskits.store</strong> (il &ldquo;Sito&rdquo;) o comunichi
            in altro modo con noi in merito al Sito (collettivamente, i
            &ldquo;Servizi&rdquo;). Ai fini della presente Informativa sulla
            privacy, &ldquo;tu&rdquo; e &ldquo;tuo&rdquo; indicano te come
            utente dei Servizi, che tu sia un cliente, un visitatore del sito
            web o un altro individuo di cui abbiamo raccolto le informazioni ai
            sensi della presente Informativa sulla privacy.
          </p>
          <p className="mt-3 text-base leading-7 text-[#555]">
            Si prega di leggere attentamente la presente Informativa sulla
            privacy.
          </p>
        </header>

        <nav
          aria-label="Indice informativa privacy"
          className="mt-8 flex flex-wrap gap-2"
        >
          {toc.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="border border-black px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-black transition hover:bg-black hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-12">
          <Section
            id="modifiche"
            eyebrow="Aggiornamenti"
            title="Modifiche alla presente Informativa sulla privacy"
          >
            <p>
              Potremmo aggiornare la presente Informativa sulla privacy di
              tanto in tanto, anche per riflettere modifiche alle nostre
              pratiche o per altri motivi operativi, legali o normativi.
              Pubblicheremo l&apos;Informativa sulla privacy rivista sul Sito,
              aggiorneremo la data &ldquo;Ultimo aggiornamento&rdquo; e
              adotteremo qualsiasi altra misura richiesta dalla legge
              applicabile.
            </p>
          </Section>

          <Section
            id="raccolta"
            eyebrow="Trattamento"
            title="Come raccogliamo e utilizziamo le tue informazioni personali"
          >
            <p>
              Per fornire i Servizi, raccogliamo informazioni personali su di te
              provenienti da una varietà di fonti, come indicato di seguito. Le
              informazioni che raccogliamo e utilizziamo variano a seconda di
              come interagisci con noi.
            </p>
            <p>
              Oltre agli usi specifici indicati di seguito, potremmo usare le
              informazioni che raccogliamo su di te per comunicare con te,
              fornire o migliorare i Servizi, rispettare eventuali obblighi
              legali applicabili, far rispettare eventuali termini di servizio
              applicabili e proteggere o difendere i Servizi, i nostri diritti
              e i diritti dei nostri utenti o di altri.
            </p>
          </Section>

          <Section
            id="quali-dati"
            eyebrow="Dati"
            title="Quali informazioni personali raccogliamo"
          >
            <p>
              I tipi di informazioni personali che otteniamo su di te dipendono
              da come interagisci con il nostro Sito e usi i nostri Servizi.
              Quando usiamo il termine &ldquo;informazioni personali&rdquo;, ci
              riferiamo alle informazioni che identificano, si riferiscono,
              descrivono o possono essere associate a te. Le sezioni seguenti
              descrivono le categorie e i tipi specifici di informazioni
              personali che raccogliamo.
            </p>
          </Section>

          <Section
            id="direttamente"
            eyebrow="Dati"
            title="Informazioni che raccogliamo direttamente da te"
          >
            <p>
              Le informazioni che ci invii direttamente tramite i nostri Servizi
              possono includere:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Recapiti</strong> tra cui nome, indirizzo, numero di
                telefono ed email.
              </li>
              <li>
                <strong>Informazioni sull&apos;ordine</strong> inclusi nome,
                indirizzo di fatturazione, indirizzo di spedizione, conferma di
                pagamento, indirizzo email e numero di telefono.
              </li>
              <li>
                <strong>Informazioni sull&apos;account</strong> inclusi nome
                utente, password, domande di sicurezza e altre informazioni
                utilizzate per scopi di sicurezza dell&apos;account.
              </li>
              <li>
                <strong>Informazioni sull&apos;assistenza clienti</strong>{" "}
                incluse le informazioni che scegli di includere nelle
                comunicazioni con noi, ad esempio, quando invii un messaggio
                attraverso i Servizi.
              </li>
            </ul>
            <p>
              Alcune funzionalità dei Servizi potrebbero richiedere che tu ci
              fornisca direttamente determinate informazioni su di te. Puoi
              scegliere di non fornire queste informazioni, ma ciò potrebbe
              impedirti di utilizzare o accedere a queste funzionalità.
            </p>
          </Section>

          <Section
            id="utilizzo"
            eyebrow="Dati"
            title="Informazioni che raccogliamo sul tuo utilizzo"
          >
            <p>
              Potremmo anche raccogliere automaticamente determinate informazioni
              sulla tua interazione con i Servizi (&ldquo;Dati di
              utilizzo&rdquo;). A tale scopo, potremmo utilizzare cookie, pixel
              e tecnologie simili (&ldquo;Cookie&rdquo;). I dati di utilizzo
              possono includere informazioni su come accedi e utilizzi il nostro
              Sito e il tuo account, comprese informazioni sul dispositivo,
              informazioni sul browser, informazioni sulla tua connessione di
              rete, il tuo indirizzo IP e altre informazioni relative alla tua
              interazione con i Servizi.
            </p>
          </Section>

          <Section
            id="terze-parti"
            eyebrow="Dati"
            title="Informazioni che otteniamo da terze parti"
          >
            <p>
              Infine, potremmo ottenere informazioni su di te da terze parti,
              inclusi venditori e fornitori di servizi che potrebbero raccogliere
              informazioni per nostro conto, come ad esempio:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Aziende che supportano il nostro Sito e i nostri Servizi, ad
                esempio Shopify.
              </li>
              <li>
                I nostri gestori dei pagamenti che raccolgono informazioni di
                pagamento (ad esempio, conto bancario, informazioni sulla carta
                di credito o debito, indirizzo di fatturazione) per elaborare il
                pagamento al fine di evadere i tuoi ordini e fornirti i prodotti
                o i servizi che hai richiesto al fine di eseguire il nostro
                contratto con te.
              </li>
              <li>
                Quando visiti il nostro Sito, apri o fai clic sulle email che ti
                inviamo o interagisci con i nostri Servizi o pubblicità, noi o
                terze parti con cui collaboriamo potremmo raccogliere
                automaticamente determinate informazioni utilizzando tecnologie
                di tracciamento online come pixel, web beacon, kit di sviluppo
                software, librerie di terze parti e cookie.
              </li>
            </ul>
            <p>
              Qualsiasi informazione che otteniamo da terze parti sarà trattata
              in conformità con la presente Informativa sulla privacy. Vedi
              anche la sezione seguente, Siti web e collegamenti di terze parti.
            </p>
          </Section>

          <Section
            id="finalita"
            eyebrow="Finalità"
            title="Come utilizziamo le tue informazioni personali"
          >
            <ul className="space-y-5">
              <li>
                <strong>Fornitura di prodotti e servizi.</strong> Utilizziamo le
                tue informazioni personali per fornirti i Servizi al fine di
                eseguire il nostro contratto con te, incluso elaborare i tuoi
                pagamenti, evadere i tuoi ordini, inviarti notifiche relative al
                tuo account, acquisti, resi, cambi o altre transazioni, per
                creare, mantenere e gestire in altro modo il tuo account,
                organizzare la spedizione, facilitare eventuali resi e cambi e
                altre caratteristiche e funzionalità relative al tuo account.
                Potremmo anche migliorare la tua esperienza di acquisto
                consentendo a Shopify di abbinare il tuo account ad altri
                servizi Shopify che potresti scegliere di utilizzare. In questo
                caso, Shopify tratterà le tue informazioni come stabilito nella
                sua Informativa sulla privacy e nell&apos;Informativa sulla
                privacy dei consumatori.
              </li>
              <li>
                <strong>Marketing e pubblicità.</strong> Potremmo utilizzare le
                tue informazioni personali per scopi di marketing e promozionali,
                ad esempio per inviare comunicazioni di marketing, pubblicitarie
                e promozionali tramite email, messaggi di testo o posta
                ordinaria e per mostrarti annunci pubblicitari per prodotti o
                servizi. Ciò può includere l&apos;utilizzo delle tue informazioni
                personali per personalizzare meglio i Servizi e la pubblicità
                sul nostro Sito e su altri siti web. Se risiedi nel SEE, la base
                giuridica per queste attività di trattamento dei dati è il
                nostro legittimo interesse a vendere i nostri prodotti, ai sensi
                dell&apos;art. 6 (1) (f) GDPR.
              </li>
              <li>
                <strong>Sicurezza e prevenzione delle frodi.</strong> Utilizziamo
                le tue informazioni personali per rilevare, indagare o
                intraprendere azioni riguardanti possibili attività fraudolente,
                illegali o dannose. Se scegli di utilizzare i Servizi e
                registrare un account, sei responsabile di mantenere al sicuro
                le credenziali del tuo account. Ti consigliamo vivamente di non
                condividere il tuo nome utente, password o altri dettagli di
                accesso con nessun altro. Se ritieni che il tuo account sia
                stato compromesso, contattaci immediatamente. Se risiedi nel
                SEE, la base giuridica per queste attività di trattamento dei
                dati è il nostro legittimo interesse a mantenere il nostro sito
                web sicuro per te e per gli altri clienti, ai sensi
                dell&apos;art. 6 (1) (f) GDPR.
              </li>
              <li>
                <strong>Comunicazione con te e miglioramento del servizio.</strong>{" "}
                Utilizziamo le tue informazioni personali per fornirti
                assistenza clienti e migliorare i nostri Servizi. Ciò è nel
                nostro legittimo interesse per essere reattivi nei tuoi
                confronti, fornirti servizi efficaci e mantenere il nostro
                rapporto commerciale con te secondo l&apos;art. 6 (1) (f) GDPR.
              </li>
            </ul>
          </Section>

          <Section id="cookie" eyebrow="Tracciamento" title="Cookie">
            <p>
              Come molti siti web, utilizziamo i cookie sul nostro sito. Per
              informazioni specifiche sui cookie che utilizziamo in relazione
              alla gestione del nostro negozio con Shopify, vedere{" "}
              <a
                href="https://www.shopify.com/legal/cookies"
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                https://www.shopify.com/legal/cookies
              </a>
              . Utilizziamo i cookie per gestire e migliorare il nostro Sito e i
              nostri Servizi (anche per ricordare le tue azioni e preferenze),
              per eseguire analisi e comprendere meglio l&apos;interazione
              dell&apos;utente con i Servizi (nel nostro legittimo interesse ad
              amministrare, migliorare e ottimizzare i Servizi). Potremmo anche
              consentire a terze parti e fornitori di servizi di utilizzare i
              cookie sul nostro Sito per personalizzare meglio i servizi, i
              prodotti e la pubblicità sul nostro Sito e su altri siti web.
            </p>
            <p>
              La maggior parte dei browser accetta automaticamente i cookie per
              impostazione predefinita, ma puoi scegliere di impostare il tuo
              browser per rimuovere o rifiutare i cookie tramite i comandi del
              browser. Tieni presente che la rimozione o il blocco dei cookie
              può avere un impatto negativo sulla tua esperienza utente e
              potrebbe comportare il funzionamento errato e la mancata
              disponibilità di alcuni Servizi, comprese alcune caratteristiche e
              funzionalità generali. Inoltre, il blocco dei cookie potrebbe non
              impedire completamente il modo in cui condividiamo le informazioni
              con terze parti, ad esempio i nostri partner pubblicitari.
            </p>
          </Section>

          <Section
            id="divulgazione"
            eyebrow="Condivisione"
            title="Come divulghiamo le tue informazioni personali"
          >
            <p>
              In determinate circostanze, potremmo divulgare le tue informazioni
              personali a terze parti per scopi di adempimento contrattuale,
              scopi legittimi e altri motivi soggetti alla presente Informativa
              sulla privacy. Tali circostanze possono includere:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                con venditori o altre terze parti che eseguono servizi per
                nostro conto (ad esempio gestione IT, elaborazione dei
                pagamenti, analisi dei dati, assistenza clienti, archiviazione
                nel cloud, evasione ordini e spedizione);
              </li>
              <li>
                con partner commerciali e di marketing per fornire servizi e
                pubblicizzarti. I nostri partner commerciali e di marketing
                utilizzeranno le tue informazioni in conformità con le loro
                informative sulla privacy;
              </li>
              <li>
                quando ci indichi, ci richiedi o altrimenti acconsenti alla
                nostra divulgazione di determinate informazioni a terze parti,
                ad esempio per spedirti prodotti o attraverso l&apos;uso di
                widget di social media o integrazioni di credenziali di accesso,
                con il tuo consenso;
              </li>
              <li>
                con le nostre affiliate o altrimenti all&apos;interno del nostro
                gruppo aziendale, nel nostro legittimo interesse a gestire
                un&apos;attività riuscita;
              </li>
              <li>
                in relazione a una transazione commerciale, ad esempio una
                fusione o un fallimento, per rispettare eventuali obblighi
                legali applicabili (inclusa la risposta a mandati di
                comparizione, mandati di perquisizione e richieste simili), per
                far rispettare eventuali termini di servizio applicabili e per
                proteggere o difendere i Servizi, i nostri diritti e i diritti
                dei nostri utenti o di altri.
              </li>
            </ul>
            <p>
              Le seguenti categorie di dati personali e dati personali sensibili
              sugli utenti per gli scopi sopra indicati in &ldquo;Come
              raccogliamo e utilizziamo le tue informazioni personali&rdquo; e
              &ldquo;Come divulghiamo le informazioni personali&rdquo;:
            </p>
            <div className="overflow-x-auto border border-[#dedede]">
              <table className="w-full min-w-[560px] text-left text-sm leading-6">
                <thead>
                  <tr className="bg-[#fafafa] text-xs font-bold uppercase tracking-[0.14em]">
                    <th className="border-b border-[#dedede] px-5 py-3">
                      Categoria
                    </th>
                    <th className="border-b border-[#dedede] px-5 py-3">
                      Categorie di destinatari
                    </th>
                  </tr>
                </thead>
                <tbody className="text-[#333]">
                  <tr>
                    <td className="border-b border-[#dedede] px-5 py-3">
                      Identificatori come recapiti di base e determinate
                      informazioni su ordini e account
                    </td>
                    <td
                      rowSpan={4}
                      className="border-b border-[#dedede] px-5 py-3 align-top"
                    >
                      Venditori e terze parti che eseguono servizi per nostro
                      conto (ad esempio fornitori di servizi Internet,
                      elaboratori di pagamento, partner di evasione ordini,
                      partner di assistenza clienti e fornitori di analisi dei
                      dati), partner commerciali e di marketing, affiliati
                    </td>
                  </tr>
                  <tr>
                    <td className="border-b border-[#dedede] px-5 py-3">
                      Informazioni commerciali, ad esempio informazioni sugli
                      ordini, informazioni sugli acquisti e informazioni
                      sull&apos;assistenza clienti
                    </td>
                  </tr>
                  <tr>
                    <td className="border-b border-[#dedede] px-5 py-3">
                      Internet o altre attività di rete simili, ad esempio i dati
                      di utilizzo
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3">
                      Dati di geolocalizzazione, ad esempio posizioni determinate
                      da un indirizzo IP o altre misure tecniche
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Non utilizziamo né divulghiamo informazioni personali sensibili
              senza il tuo consenso o allo scopo di dedurre caratteristiche su
              di te.
            </p>
            <p>
              Con il tuo consenso condividiamo le informazioni personali allo
              scopo di impegnarci in attività pubblicitarie e di marketing.
            </p>
          </Section>

          <Section
            id="link-terzi"
            eyebrow="Terze parti"
            title="Siti web e link di terze parti"
          >
            <p>
              Il nostro Sito può fornire collegamenti a siti web o altre
              piattaforme online gestite da terze parti. Se segui link a siti
              non affiliati o controllati da noi, dovresti rivedere le loro
              politiche sulla privacy e sulla sicurezza e altri termini e
              condizioni. Non garantiamo e non siamo responsabili per la privacy
              o la sicurezza di tali siti, inclusa la precisione, la
              completezza o l&apos;affidabilità delle informazioni trovate su
              questi siti. Le informazioni fornite in luoghi pubblici o
              semi-pubblici, comprese le informazioni condivise su piattaforme
              di social network di terze parti, potrebbero essere visibili anche
              da altri utenti dei Servizi e/o utenti di tali piattaforme di
              terze parti senza limitazioni relative al loro utilizzo da parte
              nostra o da una terza parte. L&apos;inclusione di tali link da
              parte nostra non implica, di per sé, alcuna approvazione del
              contenuto di tali piattaforme o dei loro proprietari o operatori,
              ad eccezione di quanto divulgato sui Servizi.
            </p>
          </Section>

          <Section id="bambini" eyebrow="Minori" title="Dati dei bambini">
            <p>
              I Servizi non sono destinati a essere utilizzati dai bambini e non
              raccogliamo consapevolmente alcuna informazione personale sui
              bambini. Se sei il genitore o il tutore di un bambino che ci ha
              fornito le sue informazioni personali, puoi contattarci utilizzando
              i recapiti indicati di seguito per richiederne la cancellazione.
            </p>
            <p>
              Alla data di entrata in vigore della presente Informativa sulla
              privacy, non siamo a conoscenza del fatto che
              &ldquo;condividiamo&rdquo; o &ldquo;vendiamo&rdquo; (secondo la
              definizione di tali termini nella legge applicabile) informazioni
              personali di individui di età inferiore a 16 anni.
            </p>
          </Section>

          <Section
            id="sicurezza"
            eyebrow="Protezione"
            title="Sicurezza e conservazione delle tue informazioni"
          >
            <p>
              Tieni presente che nessuna misura di sicurezza è perfetta o
              impenetrabile e non possiamo garantire la &ldquo;sicurezza
              perfetta&rdquo;. Inoltre, tutte le informazioni che ci invii
              potrebbero non essere sicure durante il trasferimento. Ti
              consigliamo di non utilizzare canali non sicuri per comunicarci
              informazioni sensibili o riservate.
            </p>
            <p>
              Per quanto tempo conserviamo le tue informazioni personali dipende
              da diversi fattori, ad esempio se abbiamo bisogno delle
              informazioni per mantenere il tuo account, fornire i Servizi,
              rispettare gli obblighi legali, risolvere controversie o applicare
              altri contratti e politiche applicabili.
            </p>
          </Section>

          <Section id="diritti" eyebrow="Utente" title="I tuoi diritti">
            <p>
              A seconda di dove vivi, potresti avere alcuni o tutti i diritti
              elencati di seguito in relazione alle tue informazioni personali.
              Tuttavia, questi diritti non sono assoluti, possono applicarsi
              solo in determinate circostanze e, in alcuni casi, potremmo
              rifiutare la tua richiesta come consentito dalla legge.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Diritto di accesso/conoscenza:</strong> potresti avere
                il diritto di richiedere l&apos;accesso alle informazioni
                personali che conserviamo su di te, inclusi i dettagli relativi
                alle modalità in cui utilizziamo e condividiamo le tue
                informazioni.
              </li>
              <li>
                <strong>Diritto di cancellazione:</strong> potresti avere il
                diritto di richiedere la cancellazione delle informazioni
                personali che conserviamo su di te.
              </li>
              <li>
                <strong>Diritto di rettifica:</strong> potresti avere il diritto
                di richiederci di correggere le informazioni personali imprecise
                che conserviamo su di te.
              </li>
              <li>
                <strong>Diritto di portabilità:</strong> potresti avere il
                diritto di ricevere una copia delle informazioni personali che
                conserviamo su di te e di richiederne il trasferimento a terze
                parti, in determinate circostanze e con determinate eccezioni.
              </li>
              <li>
                <strong>
                  Diritto di rifiutare esplicitamente la vendita, la condivisione
                  o la pubblicità mirata:
                </strong>{" "}
                potresti avere il diritto di chiederci di non
                &ldquo;vendere&rdquo; o &ldquo;condividere&rdquo; le tue
                informazioni personali o di rinunciare al trattamento delle tue
                informazioni personali per scopi considerati
                &ldquo;pubblicità mirata&rdquo;, come definito nelle leggi sulla
                privacy applicabili. Tieni presente che se visiti il nostro Sito
                con il segnale di preferenza di rifiuto esplicito del Global
                Privacy Control abilitato, a seconda di dove ti trovi, lo
                tratteremo automaticamente come una richiesta di rifiuto esplicito
                alla &ldquo;vendita&rdquo; o alla &ldquo;condivisione&rdquo; di
                informazioni per il dispositivo e il browser che utilizzi per
                visitare il Sito.
              </li>
              <li>
                <strong>Limitazione del trattamento:</strong> potresti avere il
                diritto di chiederci di interrompere o limitare il nostro
                trattamento dei dati personali.
              </li>
              <li>
                <strong>Revoca del consenso:</strong> laddove facciamo
                affidamento sul consenso per elaborare le tue informazioni
                personali, potresti avere il diritto di revocare tale consenso.
              </li>
              <li>
                <strong>Ricorso:</strong> potresti avere il diritto di presentare
                ricorso contro la nostra decisione se rifiutiamo di elaborare la
                tua richiesta. Puoi farlo rispondendo direttamente alla nostra
                smentita.
              </li>
              <li>
                <strong>Gestione delle preferenze di comunicazione:</strong>{" "}
                potremmo inviarti email promozionali e puoi scegliere di non
                riceverle in qualsiasi momento utilizzando l&apos;opzione di
                annullamento dell&apos;iscrizione visualizzata nelle nostre
                email. Se disattivi l&apos;iscrizione, potremmo comunque inviarti
                email non promozionali, come quelle relative al tuo account o
                agli ordini che hai effettuato.
              </li>
            </ul>
            <p>
              Puoi esercitare uno qualsiasi di questi diritti laddove indicato
              sul nostro Sito o contattandoci utilizzando i recapiti forniti di
              seguito.
            </p>
            <p>
              Non ti discrimineremo per aver esercitato uno qualsiasi di questi
              diritti. Potremmo aver bisogno di raccogliere informazioni da te
              per verificare la tua identità, come il tuo indirizzo email o le
              informazioni dell&apos;account, prima di fornire una risposta
              sostanziale alla richiesta. In conformità con le leggi applicabili,
              puoi designare un agente autorizzato a presentare richieste per
              tuo conto per esercitare i tuoi diritti. Prima di accettare tale
              richiesta da un agente, richiederemo all&apos;agente di fornire la
              prova che lo hai autorizzato ad agire per tuo conto e potremmo
              aver bisogno che tu verifichi la tua identità direttamente con
              noi. Risponderemo alla tua richiesta in modo tempestivo come
              richiesto dalla legge applicabile.
            </p>
          </Section>

          <Section id="reclami" eyebrow="Tutela" title="Reclami">
            <p>
              In caso di reclami su come trattiamo i tuoi dati personali, ti
              preghiamo di contattarci utilizzando i recapiti forniti di seguito.
              Se non sei soddisfatto della nostra risposta al tuo reclamo, a
              seconda di dove vivi, potresti avere il diritto di impugnare la
              nostra decisione contattandoci utilizzando i recapiti indicati di
              seguito o presentare il tuo reclamo all&apos;autorità locale per
              la protezione dei dati. Per lo SEE, puoi trovare un elenco delle
              autorità di controllo della protezione dei dati responsabili{" "}
              <a
                href="https://www.edpb.europa.eu/about-edpb/about-edpb/members_en"
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                qui
              </a>
              .
            </p>
          </Section>

          <Section
            id="internazionali"
            eyebrow="Trasferimenti"
            title="Utenti internazionali"
          >
            <p>
              Tieni presente che potremmo trasferire, archiviare ed elaborare le
              tue informazioni personali al di fuori del Paese in cui vivi. I
              tuoi dati personali vengono trattati anche dal personale e da
              fornitori di servizi e partner di terze parti in questi Paesi.
            </p>
            <p>
              Se trasferiamo le tue informazioni personali fuori
              dall&apos;Europa, faremo affidamento su meccanismi di trasferimento
              riconosciuti come le clausole contrattuali standard della
              Commissione Europea o qualsiasi contratto equivalente emesso
              dall&apos;autorità competente del Regno Unito, a seconda dei casi,
              a meno che il trasferimento dei dati non avvenga verso un Paese
              che è stato determinato per fornire un livello di protezione
              adeguato.
            </p>
          </Section>

          <Section id="contatto" eyebrow="Assistenza" title="Contatto">
            <p>
              In caso di domande sulle nostre pratiche sulla privacy o sulla
              presente Informativa sulla privacy, o se desideri esercitare uno
              qualsiasi dei diritti a tua disposizione, inviaci un&apos;email a{" "}
              <a
                href="mailto:contact@2tskitsofficial.store"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                contact@2tskitsofficial.store
              </a>{" "}
              oppure contattaci su WhatsApp al{" "}
              <a
                href="https://wa.me/447594633540"
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                +44 7594 633540
              </a>
              , su Instagram{" "}
              <a
                href="https://www.instagram.com/2tskits.official"
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                @2tskits.official
              </a>{" "}
              o su TikTok{" "}
              <a
                href="https://www.tiktok.com/@2tskits_official"
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                @2tskits_official
              </a>
              .
            </p>
            <p>
              Ai fini delle leggi applicabili sulla protezione dei dati e se non
              esplicitamente indicato diversamente, siamo i titolari del
              trattamento dei dati personali.
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
              >
                Modulo di contatto
              </Link>
              <Link
                href="/faq"
                className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
              >
                Vai alle FAQ
              </Link>
            </div>
          </Section>
        </div>
      </div>
    </main>
  );
}
