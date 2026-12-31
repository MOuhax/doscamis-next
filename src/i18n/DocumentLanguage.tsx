"use client";

import { IntlProvider } from "use-intl";
import type { Copy, Locale } from "./messages";

type Props = {
  locale: Locale;
  messages: Copy;
  font: string;
  children: React.ReactNode;
};

export default function DocumentLanguage({ locale, messages, font, children }: Props) {
  return (
    <html lang={locale} suppressHydrationWarning={process.env.NODE_ENV === "development"}>
      <body suppressHydrationWarning className={font}>
        <IntlProvider
          locale={locale}
          messages={messages}
          timeZone={locale === "es" ? "Europe/Madrid" : "Europe/Rome"}
        >
          {children}
        </IntlProvider>
      </body>
    </html>
  );
}
