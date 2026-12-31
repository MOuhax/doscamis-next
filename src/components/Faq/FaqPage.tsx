"use client";
import { INSTAGRAM_URL, SOCIAL_HANDLE } from "@/lib/constants";
import type { FaqCopy } from "@/i18n/messages";
import { Link, useCopy } from "@/i18n/client";

import { useEffect, useState } from "react";
import { useLocale } from "use-intl";

type FaqItem = {
  question: string;
  answer: React.ReactNode;
};

type FaqCategory = {
  id: string;
  title: string;
  items: FaqItem[];
};

function FaqItemRow({
  item,
  open,
  onToggle,
  itemId,
}: {
  item: FaqItem;
  open: boolean;
  onToggle: () => void;
  itemId: string;
}) {
  return (
    <div className="border border-[#dedede]">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${itemId}-panel`}
          id={`${itemId}-button`}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold uppercase tracking-[0.08em] text-black transition hover:bg-[#fafafa] sm:px-6"
        >
          <span>{item.question}</span>
          <span
            aria-hidden="true"
            className={`flex size-8 shrink-0 items-center justify-center border border-black text-lg leading-none transition-transform duration-300 ${
              open ? "rotate-90 bg-black text-white" : "bg-white text-black"
            }`}
          >
            ›
          </span>
        </button>
      </h3>
      <div
        id={`${itemId}-panel`}
        role="region"
        aria-labelledby={`${itemId}-button`}
        hidden={!open}
        className="border-t border-[#dedede] px-5 py-5 text-sm leading-6 text-[#333] sm:px-6"
      >
        {item.answer}
      </div>
    </div>
  );
}

export default function FaqPage({ messages }: { messages: FaqCopy }) {
  const copy = { ...useCopy(), ...messages };
  const locale = useLocale();
  const categories: FaqCategory[] = [
    {
      id: "spedizione",
      title: copy.shipping,
      items: [
        {
          question: copy.whatShippingOptionsDoes2TSKITSOffer,
          answer: (
            <>
              <p>
                {copy.forALimitedTimeEnjoy} <strong>{copy.fREEExpressShipping}</strong>
                {copy.getYourOrderFasterAtNoExtraCost}
              </p>
              <p className="mt-3">
                <strong>{copy.expressShipping}</strong>
                {copy.isFree}
              </p>
            </>
          ),
        },
        {
          question: copy.howLongWillMyOrderTakeToArrive,
          answer: (
            <>
              <p>{copy.weDeliverToYourHomeOrTheAddressYouProvidAlt}</p>
              <p className="mt-3">
                <strong>
                  <em>{copy.expressShipping}</em>
                </strong>
                {copy.takes6To10WorkingDays}
              </p>
              <p className="mt-3">{copy.allowAnExtra46DaysForShirtsWithPersonali}</p>
            </>
          ),
        },
        {
          question: copy.doYouShipWorldwide,
          answer: <p>{copy.yesWeShipWorldwideAndOfferFreeShippingEv}</p>,
        },
        {
          question: copy.whereIsMyOrder,
          answer: (
            <>
              <p>
                {copy.onceYouPlaceYourOrderWeLlEmailAConfirmat}{" "}
                <Link
                  href="/order-tracking"
                  className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
                >
                  {copy.trackingPage}
                </Link>
                .
              </p>
              <p className="mt-3">
                {copy.ifThereSAProblem}{" "}
                <Link
                  href="/contact"
                  className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
                >
                  {copy.contactUsHereAlt}
                </Link>{" "}
                {copy.andWeLlBeHappyToHelp}
              </p>
            </>
          ),
        },
      ],
    },
    {
      id: "resi-e-cambi",
      title: copy.returnsAndExchanges,
      items: [
        {
          question: copy.howDoIReturnMyOrder,
          answer: (
            <p>
              {copy.weWantYouToBeHappyWithYourPurchaseIfYouNAlt}{" "}
              <Link
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                {SOCIAL_HANDLE}
              </Link>{" "}
              {copy.orUseOur}{" "}
              <Link
                href="/contact"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                {copy.contactForm}
              </Link>
              .
            </p>
          ),
        },
        {
          question: copy.howLongDoIHaveToReturnMyOrder,
          answer: (
            <>
              <p>{copy.youCanReturnYourOrderWithin14DaysOfRecei}</p>
              <p className="mt-3">{copy.personalisedReturns}</p>
              <p className="mt-3">{copy.weReserveTheRightToSendTheOrderBackToYou}</p>
            </>
          ),
        },
        {
          question: copy.doIHaveToPayReturnPostage,
          answer: <p>{copy.yesYouCoverTheCostOfReturnShipping}</p>,
        },
      ],
    },
    {
      id: "pagamenti",
      title: copy.payments,
      items: [
        {
          question: copy.whichPaymentMethodsDoYouAccept,
          answer: (
            <>
              <p>
                <strong>{copy.weAccept}</strong>
              </p>
              <ul className="mt-2 list-disc pl-5">
                <li>Apple Pay</li>
                <li>MasterCard</li>
                <li>PayPal</li>
                <li>VISA</li>
              </ul>
            </>
          ),
        },
        {
          question: copy.whatCurrenciesDoYouAccept,
          answer: <p>{copy.weAcceptAllCurrenciesYourBankConvertsThe}</p>,
        },
      ],
    },
    {
      id: "ordine",
      title: copy.orders,
      items: [
        {
          question: copy.howDoICancelMyOrder,
          answer: (
            <>
              <p>
                {copy.toCancelYourOrderUseOur}{" "}
                <Link
                  href="/contact"
                  className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
                >
                  {copy.contactForm}
                </Link>
                .
              </p>
              <p className="mt-3">
                <em>{copy.youCanOnlyCancelBeforeWeProcessAndComple}</em>
              </p>
            </>
          ),
        },
        {
          question: copy.iVePaidButHavenTReceivedAConfirmationWha,
          answer: (
            <>
              <p>{copy.sometimesTheConfirmationEmailDoesnTArriv}</p>
              <p className="mt-3">
                {copy.pleaseUseOur}{" "}
                <Link
                  href="/contact"
                  className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
                >
                  {copy.contactForm}
                </Link>{" "}
                {copy.toSendUsYourFullNameAndAddressSoWeCanSen}
              </p>
              <p className="mt-3">{copy.checkYourSpamFolderAndSeeIfYourPaymentPr}</p>
              <p className="mt-3">{copy.ifYouStillHavenTReceivedAConfirmationHer}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>{copy.youCancelledYourOrderOrThePaymentWasDecl}</li>
                <li>{copy.youEnteredTheWrongEmailAddressSendUsYour}</li>
                <li>{copy.youMayBeOnAFakeSiteAlwaysCheckTheDomainO}</li>
              </ul>
            </>
          ),
        },
        {
          question: copy.canIChangeACompletedOrder,
          answer: (
            <>
              <p>{copy.unfortunatelyWeCannotChangeACompletedOrd}</p>
              <p className="mt-3">{copy.afterCompletionYouCannotChangeTheDeliver}</p>
              <p className="mt-3">{copy.ifYourOrderIsStillOpenContactUsToChangeT}</p>
            </>
          ),
        },
      ],
    },
  ];

  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    for (const category of categories) {
      if (category.id === hash) {
        const firstKey = `${category.id}-0`;
        setOpenItems((prev) => ({ ...prev, [firstKey]: true }));
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      const match = category.items.findIndex((_, i) => `${category.id}-${i}` === hash);
      if (match >= 0) {
        setOpenItems((prev) => ({ ...prev, [hash]: true }));
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
  }, []);

  function toggle(key: string) {
    setOpenItems((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">{copy.help}</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            {locale === "es" ? "Preguntas frecuentes" : "FAQ"}
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555]">
            {copy.commonQuestionsAboutShippingReturnsPayme}{" "}
            <Link
              href="/contact"
              className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
            >
              {copy.contactUsHere}
            </Link>
            .
          </p>
        </header>

        <nav aria-label={copy.fAQCategories} className="mt-8 flex flex-wrap gap-2">
          {categories.map((category) => (
            <a
              key={category.id}
              href={`#${category.id}`}
              className="border border-black px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-black transition hover:bg-black hover:text-white"
            >
              {category.title}
            </a>
          ))}
        </nav>

        <div className="mt-10 space-y-12">
          {categories.map((category) => (
            <section
              key={category.id}
              id={category.id}
              aria-labelledby={`${category.id}-title`}
              className="scroll-mt-28"
            >
              <h2
                id={`${category.id}-title`}
                className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
              >
                {category.title}
              </h2>
              <div className="mt-5 space-y-3">
                {category.items.map((item, index) => {
                  const key = `${category.id}-${index}`;
                  return (
                    <FaqItemRow
                      key={key}
                      item={item}
                      itemId={key}
                      open={!!openItems[key]}
                      onToggle={() => toggle(key)}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <section
          aria-labelledby="faq-help-title"
          className="mt-16 border border-[#dedede] bg-[#fafafa] p-6 sm:p-10"
        >
          <h2
            id="faq-help-title"
            className="font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl"
          >
            {copy.stillHaveQuestions}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            {copy.getInTouchForHelpWithSizingOrdersDeliver}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
            >
              {copy.contactFormAlt}
            </Link>
            <Link
              href="/order-tracking"
              className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
            >
              {copy.trackYourOrder}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
