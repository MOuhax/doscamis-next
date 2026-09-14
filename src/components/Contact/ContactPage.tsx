"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type FormStatus = "idle" | "sending" | "success" | "error";

const contactMethods = [
  { label: "Instagram", value: "@2tskits.official", href: "https://www.instagram.com/2tskits.official" },
  { label: "WhatsApp", value: "Number coming soon" },
  { label: "Email", value: "Address coming soon" },
] as const;

const fieldClass =
  "mt-2 h-12 w-full border border-[#cfcfcf] bg-white px-4 text-sm text-black outline-none transition placeholder:text-[#8a8a8a] focus:border-black focus:ring-1 focus:ring-black";

export default function ContactPage() {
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
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message || "We couldn’t send your message. Please try again.");
      }

      form.reset();
      setStatus("success");
      setFeedback("Message sent. We’ll get back to you as soon as possible.");
    } catch (error) {
      setStatus("error");
      setFeedback(error instanceof Error ? error.message : "We couldn’t send your message. Please try again.");
    }
  }

  return (
    <main className="bg-white py-14 text-black sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-[-0.04em] sm:text-5xl">Contact us</h1>
          <p className="mt-4 text-base leading-7 text-[#555]">Questions about a jersey or your order? Contact us below.</p>
        </header>

        <div className="mt-10 grid gap-14 lg:grid-cols-[280px_1fr] lg:gap-20">
          <aside aria-label="Contact details">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">Contact details</h2>
            <ul className="mt-5 divide-y divide-[#dedede] border-y border-[#dedede]">
              {contactMethods.map((method) => (
                <li key={method.label} className="py-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#777]">{method.label}</p>
                  {"href" in method ? (
                    <Link
                      href={method.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-base font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
                    >
                      {method.value}
                    </Link>
                  ) : (
                    <p className="mt-1 text-base font-semibold">{method.value}</p>
                  )}
                </li>
              ))}
            </ul>
          </aside>

          <section aria-labelledby="contact-form-title" className="max-w-2xl">
            <h2 id="contact-form-title" className="text-2xl font-bold tracking-[-0.02em]">Send a message</h2>
            <form onSubmit={submitContactForm} className="mt-7 space-y-5">
              <label className="block text-sm font-semibold">
                Name *
                <input name="name" required autoComplete="name" placeholder="Your name" className={fieldClass} />
              </label>

              <label className="block text-sm font-semibold">
                Email *
                <input name="email" required type="email" autoComplete="email" placeholder="you@example.com" className={fieldClass} />
              </label>

              <label className="block text-sm font-semibold">
                Order number <span className="font-normal text-[#777]">(optional)</span>
                <input name="orderNumber" autoComplete="off" placeholder="Your order number" className={`${fieldClass} uppercase`} />
              </label>

              <label className="block text-sm font-semibold">
                Message *
                <textarea
                  name="message"
                  required
                  minLength={10}
                  rows={6}
                  placeholder="Tell us how we can help"
                  className="mt-2 w-full resize-y border border-[#cfcfcf] bg-white px-4 py-3 text-sm leading-6 text-black outline-none transition placeholder:text-[#8a8a8a] focus:border-black focus:ring-1 focus:ring-black"
                />
              </label>

              <div className="hidden" aria-hidden="true">
                <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="min-h-12 w-full bg-black px-7 py-3 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {status === "sending" ? "Sending…" : "Send message"}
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
          </section>
        </div>
      </div>
    </main>
  );
}
