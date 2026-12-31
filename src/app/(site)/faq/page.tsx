import { faqMessages, messages } from "@/i18n/messages";
import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import FaqPage from "@/components/Faq/FaqPage";
import { SITE_URL, SOCIAL_HANDLE } from "@/lib/constants";

const title = "Preguntas frecuentes | DosCamis";
const description =
  "Resuelve tus dudas sobre envíos, devoluciones en 14 días, camisetas personalizadas y formas de pago en DosCamis.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/faq`,
    languages: languages(`${SITE_URL}/faq`),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/faq`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

const faq = faqMessages.es;
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: faq.whatShippingOptionsDoes2TSKITSOffer,
      acceptedAnswer: {
        "@type": "Answer",
        text: "Envío exprés gratuito por tiempo limitado.",
      },
    },
    {
      "@type": "Question",
      name: faq.howLongWillMyOrderTakeToArrive,
      acceptedAnswer: {
        "@type": "Answer",
        text: "El envío exprés tarda entre 6 y 10 días laborables. Para las camisetas personalizadas, añade entre 4 y 6 días.",
      },
    },
    {
      "@type": "Question",
      name: faq.doYouShipWorldwide,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.yesWeShipWorldwideAndOfferFreeShippingEv,
      },
    },
    {
      "@type": "Question",
      name: faq.howDoIReturnMyOrder,
      acceptedAnswer: {
        "@type": "Answer",
        text: `Escríbenos a ${SOCIAL_HANDLE} en Instagram o usa el formulario de contacto en un plazo de 14 días desde que recibas el pedido.`,
      },
    },
    {
      "@type": "Question",
      name: faq.howLongDoIHaveToReturnMyOrder,
      acceptedAnswer: {
        "@type": "Answer",
        text: [faq.youCanReturnYourOrderWithin14DaysOfRecei, messages.es.personalisedReturns, faq.weReserveTheRightToSendTheOrderBackToYou].join(" "),
      },
    },
    {
      "@type": "Question",
      name: faq.doIHaveToPayReturnPostage,
      acceptedAnswer: { "@type": "Answer", text: faq.yesYouCoverTheCostOfReturnShipping },
    },
    {
      "@type": "Question",
      name: faq.whichPaymentMethodsDoYouAccept,
      acceptedAnswer: {
        "@type": "Answer",
        text: "Aceptamos Apple Pay, Mastercard, PayPal y Visa. Los precios se muestran en euros.",
      },
    },
    {
      "@type": "Question",
      name: faq.howDoICancelMyOrder,
      acceptedAnswer: {
        "@type": "Answer",
        text: "Solicita la cancelación a través del formulario de contacto antes de que terminemos de tramitar tu pedido.",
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
      <FaqPage messages={faq} />
    </>
  );
}
