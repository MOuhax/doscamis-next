"use client";
import { useCopy } from "@/i18n/client";
import Image from "next/image";
import { captureEvent } from "@/lib/posthog";

const WHATSAPP_URL = "https://api.whatsapp.com/send/?phone=447594633540";

export default function FloatingWhatsApp() {
  const copy = useCopy();
  return (
    <a
      data-floating-shortcut
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy.messageUsOnWhatsApp}
      onClick={() => captureEvent("whatsapp_click", { path: window.location.pathname })}
      className="fixed bottom-5 right-5 z-999 flex size-14 items-center justify-center drop-shadow-md duration-200 ease-out hover:-translate-y-0.5 sm:bottom-7 sm:right-7"
    >
      <Image src="/WhatsApp.svg.webp" alt="" width={56} height={56} className="size-14" />
    </a>
  );
}
