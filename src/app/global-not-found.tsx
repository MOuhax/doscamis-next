import "./css/style.css";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pagina non trovata | 2TSKits",
  description:
    "La pagina che stavi cercando non esiste o è stata spostata. Torna alla home di 2TSKits o esplora lo shop.",
  robots: {
    index: false,
    follow: false,
  },
};

const helpfulLinks = [
  { label: "Shop", href: "/shop" },
  { label: "Traccia ordine", href: "/order-tracking" },
  { label: "Contatti", href: "/contact" },
  { label: "FAQ", href: "/faq" },
];

export default function NotFound() {
  return (
    <html lang="it">
      <body>
        <main className="flex min-h-screen flex-col bg-mist font-body">
          <header className="border-b border-gray-3 bg-white">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-center px-4 py-5 sm:px-8">
              <Link
                href="/"
                aria-label="2TSKits - Torna alla home"
                className="inline-flex shrink-0 items-center"
              >
                <Image
                  src="/LOGO2TSKITS.webp"
                  alt="2TSKits"
                  width={150}
                  height={40}
                  priority
                  className="h-9 w-auto sm:h-10"
                />
              </Link>
            </div>
          </header>

          <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 sm:py-14">
            <div className="w-full max-w-2xl border border-gray-3 bg-white px-6 py-14 text-center shadow-2 sm:px-12 sm:py-16">
              <p
                aria-hidden="true"
                className="font-display text-7xl font-extrabold tracking-[-0.04em] text-charcoal sm:text-8xl"
              >
                4<span className="text-coral">0</span>4
              </p>

              <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-coral">Errore 404</p>
              <h1 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-charcoal sm:text-4xl">
                Pagina non trovata
              </h1>
              <p className="mx-auto mt-4 max-w-md text-base text-slate">
                La pagina che stavi cercando potrebbe essere stata spostata, eliminata o non esiste. Nessun
                problema: le migliori maglie ti aspettano.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/"
                  className="inline-flex w-full items-center justify-center bg-coral px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-coral-dark sm:w-auto"
                >
                  Torna alla home
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex w-full items-center justify-center border border-charcoal px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-charcoal transition-colors hover:bg-charcoal hover:text-white sm:w-auto"
                >
                  Vai allo shop
                </Link>
              </div>

              <nav aria-label="Link utili" className="mt-10 border-t border-gray-3 pt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-6">
                  Oppure prova una di queste pagine
                </p>
                <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                  {helpfulLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm font-semibold text-charcoal underline decoration-coral decoration-2 underline-offset-4 transition-colors hover:text-coral-dark"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </section>

          <footer className="border-t border-gray-3 bg-white">
            <p className="mx-auto w-full max-w-7xl px-4 py-5 text-center text-xs text-gray-6 sm:px-8">
              © {new Date().getFullYear()} 2TSKits Official | Tutti i diritti riservati.
            </p>
          </footer>
        </main>
      </body>
    </html>
  );
}
