import it from "./messages/it.json";
import en from "./messages/en.json";
import itServer from "./messages/server.it.json";
import enServer from "./messages/server.en.json";
import itFaq from "./messages/faq.it.json";
import enFaq from "./messages/faq.en.json";
import type { Locale } from "./routes";

export type { Locale };
export type Copy = typeof it;
export type FaqCopy = typeof itFaq;

// Only shared client copy crosses the root server/client boundary. Long policy
// text stays on the server, and the interactive FAQ gets its answers on demand.
export const clientMessages: Record<Locale, Copy> = { it, en };
export const faqMessages: Record<Locale, FaqCopy> = { it: itFaq, en: enFaq };
export const messages: Record<Locale, Copy & FaqCopy & typeof itServer> = {
  it: { ...it, ...itFaq, ...itServer },
  en: { ...en, ...enFaq, ...enServer },
};
