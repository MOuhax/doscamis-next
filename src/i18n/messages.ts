import es from "./messages/es.json";
import esServer from "./messages/server.es.json";
import esFaq from "./messages/faq.es.json";
import it from "./messages/it.json";
import en from "./messages/en.json";
import itServer from "./messages/server.it.json";
import enServer from "./messages/server.en.json";
import itFaq from "./messages/faq.it.json";
import enFaq from "./messages/faq.en.json";
import type { Locale } from "./routes";

export type { Locale };
export type Copy = typeof es;
export type FaqCopy = typeof esFaq;

// Only shared client copy crosses the root server/client boundary. Long policy
// text stays on the server, and the interactive FAQ gets its answers on demand.
export const clientMessages: Record<Locale, Copy> = { es, en, it };
export const faqMessages: Record<Locale, FaqCopy> = { es: esFaq, en: enFaq, it: itFaq };
export const messages: Record<Locale, Copy & FaqCopy & typeof esServer> = {
  es: { ...es, ...esFaq, ...esServer },
  it: { ...it, ...itFaq, ...itServer },
  en: { ...en, ...enFaq, ...enServer },
};
