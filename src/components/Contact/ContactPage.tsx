"use client";
import { SUPPORT_EMAIL, INSTAGRAM_URL, TIKTOK_URL, SOCIAL_HANDLE, WHATSAPP_URL } from "@/lib/constants";
import { useLocale } from "use-intl";
import { Link, useCopy } from "@/i18n/client";

import { FormEvent, useState } from "react";

type FormStatus = "idle" | "sending" | "success" | "error";

type ContactMethod = {
  label: string;
  value: string;
  href?: string;
};

const contactMethods: ContactMethod[] = [
  { label: "Instagram", value: SOCIAL_HANDLE, href: INSTAGRAM_URL },
  { label: "TikTok", value: SOCIAL_HANDLE, href: TIKTOK_URL },
  {
    label: "WhatsApp",
    value: "+44 7594 633540",
    href: WHATSAPP_URL,
  },
  { label: "Email", value: SUPPORT_EMAIL, href: `mailto:${SUPPORT_EMAIL}` },
];

const fieldClass =
  "mt-2 h-12 w-full border border-[#cfcfcf] bg-white px-4 text-sm text-black outline-none transition placeholder:text-[#8a8a8a] focus:border-black focus:ring-1 focus:ring-black";

export default function ContactPage({ formEnabled }: { formEnabled: boolean }) {
  const english = useLocale() === "en";
  const copy = useCopy();
  const whatsappText = english
    ? "Hi DosCamis! I have a question about my order."
    : "¡Hola, DosCamis! Tengo una pregunta sobre mi pedido.";
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");

  async function submitContactForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setFeedback("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const nameParts = name.split(/\s+/);
    const payload = {
      firstName: nameParts[0] || "Customer",
      lastName: nameParts.slice(1).join(" ") || "—",
      email: formData.get("email"),
      orderNumber: formData.get("orderNumber"),
      topic: "Contact form",
      message: formData.get("message"),
      website: formData.get("website"),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Contact request failed");

      form.reset();
      setStatus("success");
      setFeedback(copy.messageSentWeLlGetBackToYouAsSoonAsPossi);
    } catch {
      setStatus("error");
      setFeedback(copy.weCouldnTSendYourMessagePleaseTryAgain);
    }
  }

  return (
    <main className="bg-white py-14 text-black sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">{copy.contactUs}</h1>
          <p className="mt-4 text-base leading-7 text-[#555]">{copy.questionsAboutAShirtOrYourOrderGetInTouc}</p>
        </header>

        <div className="mt-10 grid gap-14 lg:grid-cols-[280px_1fr] lg:gap-20">
          <aside aria-label={copy.contactDetails}>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">{copy.contactDetails}</h2>
            <ul className="mt-5 divide-y divide-[#dedede] border-y border-[#dedede]">
              {contactMethods.map((method) => (
                <li key={method.label} className="py-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#777]">{method.label === "Email" && !english ? "Correo electrónico" : method.label}</p>
                  {method.href ? (
                    method.href.startsWith("mailto:") ? (
                      <a
                        href={method.href}
                        className="mt-1 inline-block break-all text-base font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
                      >
                        {method.value}
                      </a>
                    ) : (
                      <Link
                        href={method.label === "WhatsApp" ? `${method.href}?text=${encodeURIComponent(whatsappText)}` : method.href}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-block text-base font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
                      >
                        {method.value}
                      </Link>
                    )
                  ) : (
                    <p className="mt-1 text-base font-semibold text-black">{method.value}</p>
                  )}
                </li>
              ))}
            </ul>
          </aside>

          <section aria-labelledby="contact-form-title" className="max-w-2xl">
            <h2 id="contact-form-title" className="text-2xl font-bold tracking-[-0.02em] text-black">{copy.sendAMessage}</h2>
            {!formEnabled ? (
              <a className="mt-7 inline-block bg-black px-6 py-3 font-bold text-white" href={`mailto:${SUPPORT_EMAIL}`}>
                {english ? "Email us" : "Escríbenos por correo"}
              </a>
            ) : (
              <form onSubmit={submitContactForm} className="mt-7 space-y-5">
                <label className="block text-sm font-semibold">
                  {copy.requiredName}
                  <input name="name" required autoComplete="name" placeholder={copy.yourName} className={fieldClass} />
                </label>

                <label className="block text-sm font-semibold">
                  {copy.email}
                  <input name="email" required type="email" autoComplete="email" placeholder={copy.exampleEmail} className={fieldClass} />
                </label>

                <label className="block text-sm font-semibold">
                  {copy.orderNumber} <span className="font-normal text-[#777]">{copy.optional}</span>
                  <input name="orderNumber" autoComplete="off" placeholder={copy.yourOrderNumber} className={`${fieldClass} uppercase`} />
                </label>

                <label className="block text-sm font-semibold">
                  {copy.message}
                  <textarea
                    name="message"
                    required
                    minLength={10}
                    rows={6}
                    placeholder={copy.howCanWeHelp}
                    className="mt-2 w-full resize-y border border-[#cfcfcf] bg-white px-4 py-3 text-sm leading-6 text-black outline-none transition placeholder:text-[#8a8a8a] focus:border-black focus:ring-1 focus:ring-black"
                  />
                </label>

                <div className="hidden" aria-hidden="true">
                  <label>{english ? "Website" : "Sitio web"}<input name="website" tabIndex={-1} autoComplete="off" /></label>
                </div>

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="min-h-12 w-full bg-black px-7 py-3 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {status === "sending" ? copy.sending : copy.sendMessage}
                </button>

                {feedback && (
                  <p
                    role={status === "error" ? "alert" : "status"}
                    className={`border-l-4 px-4 py-3 text-sm leading-6 ${
                      status === "success"
                        ? "border-success-500 bg-success-50 text-success-500"
                        : "border-red-500 bg-red-50 text-red-500"
                    }`}
                  >
                    {feedback}
                  </p>
                )}
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
