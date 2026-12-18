import { faqMessages } from "@/i18n/messages";
import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import FaqPage from "@/components/Faq/FaqPage";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "FAQ | Domande Frequenti | 2TSKits",
  description:
    "Domande frequenti 2TSKits: spedizione express gratuita, tempi di consegna, resi entro 14 giorni, metodi di pagamento e gestione ordini.",
  alternates: {
    canonical: `${SITE_URL}/faq`,
    languages: languages(`${SITE_URL}/faq`),
  },
  openGraph: {
    title: "FAQ | Domande Frequenti | 2TSKits",
    description:
      "Spedizioni, resi e cambi, pagamenti e ordini: tutte le risposte.",
    url: `${SITE_URL}/faq`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Quali sono le opzioni di spedizione di 2TSKITS?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Per un periodo limitato, spedizione express GRATUITA.",
      },
    },
    {
      "@type": "Question",
      name: "Quanto tempo ci vorrà per ricevere il mio ordine?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Spedizione Express: da 6 a 10 giorni lavorativi. Le maglie personalizzate richiedono 4-6 giorni aggiuntivi.",
      },
    },
    {
      "@type": "Question",
      name: "Offrite spedizioni in tutto il mondo?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sì, spediamo in tutto il mondo con spedizione gratuita (verificare le condizioni).",
      },
    },
    {
      "@type": "Question",
      name: "Come posso restituire il mio ordine?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Per richiedere un reso, scrivici su Instagram @2tskits.official oppure tramite il modulo di contatto, entro 14 giorni dalla ricezione.",
      },
    },
    {
      "@type": "Question",
      name: "Quali metodi di pagamento accettate?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Apple Pay, MasterCard, PayPal, VISA. Gli importi sono visualizzati in euro.",
      },
    },
    {
      "@type": "Question",
      name: "Come posso annullare il mio ordine?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Tramite il modulo di contatto, solo se l'ordine non è stato ancora elaborato e completato.",
      },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FaqPage messages={faqMessages.it} />
    </>
  );
}
