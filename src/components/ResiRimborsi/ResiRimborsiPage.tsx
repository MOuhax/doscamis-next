import { INSTAGRAM_URL, SOCIAL_HANDLE } from "@/lib/constants";
import { messages, type Locale } from "@/i18n/messages";
import { Link } from "@/i18n/client";

export default function ResiRimborsiPage({ locale = "es" }: { locale?: Locale }) {
  const copy = messages[locale];
  const steps = [
    {
      n: "01",
      title: copy.requestAReturnAlt,
      text: copy.message2tskitsOfficialOnInstagramOrUseOu.replace("{handle}", SOCIAL_HANDLE),
    },
    {
      n: "02",
      title: copy.sendItBackWithin14Days,
      text: copy.returnYourItemsWithin14DaysOfDeliveryYou,
    },
    {
      n: "03",
      title: copy.getARefundOrReplacement,
      text: copy.onceWeReceiveAndCheckYourReturnWeLlIssue,
    },
  ];

  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            {copy.label14DayReturns}
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            {copy.returnsAndRefundsAlt}
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555]">
            {copy.returnWindow}
          </p>
        </header>

        <section aria-labelledby="come-richiedere-title" className="mt-10">
          <h2
            id="come-richiedere-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            {copy.howToRequestAReturn}
          </h2>
          <ol className="mt-7 grid gap-5 lg:grid-cols-3">
            {steps.map((step) => (
              <li key={step.n} className="border-t-2 border-black pt-5">
                <p className="text-xs font-bold tracking-[0.2em] text-[#888]">
                  {step.n}
                </p>
                <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#555]">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-14 space-y-10">
          <section
            id="come-restituire"
            aria-labelledby="come-restituire-title"
            className="scroll-mt-28"
          >
            <h2
              id="come-restituire-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.howDoIReturnMyOrder}
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-[#333]">
              {copy.toRequestAReturnMessageUsOnInstagram}{" "}
              <Link
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
              >
                {SOCIAL_HANDLE}
              </Link>{" "}
              {copy.orUseOur}{" "}
              <Link
                href="/contact"
                className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
              >
                {copy.contactForm}
              </Link>
              .
            </p>
          </section>

          <section
            id="tempi"
            aria-labelledby="tempi-title"
            className="scroll-mt-28"
          >
            <h2
              id="tempi-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.howLongDoIHaveToReturnMyOrder}
            </h2>
            <div className="mt-4 max-w-3xl space-y-4 text-base leading-7 text-[#333]">
              <p>
                {copy.youCanReturnYourOrderWithin14DaysOfRecei}
              </p>
              <p>
                {copy.weReserveTheRightToSendTheOrderBackToYou}
              </p>
            </div>
          </section>

          <section
            id="costi"
            aria-labelledby="costi-title"
            className="scroll-mt-28"
          >
            <h2
              id="costi-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.doIHaveToPayReturnPostage}
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-[#333]">
              {copy.yesYouCoverTheCostOfReturnShipping}
            </p>
          </section>

          <section
            id="prodotti-personalizzati"
            aria-labelledby="personalizzati-title"
            className="scroll-mt-28 border border-black p-6 sm:p-8"
          >
            <h2
              id="personalizzati-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.personalisedProducts}
            </h2>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
              {copy.canIReturnAPersonalisedProductForARefund}
            </p>
            <div className="mt-4 max-w-3xl space-y-4 text-base leading-7 text-[#333]">
              <p>
                {copy.weCannotOfferMonetaryRefundsOnPersonalis}
              </p>
              <p>
                {copy.ifWeSentTheWrongSizeWeWillOnlyExchangeIt}
              </p>
            </div>
          </section>

          <section
            id="contestazioni"
            aria-labelledby="contestazioni-title"
            className="scroll-mt-28"
          >
            <h2
              id="contestazioni-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.paymentDisputesAndChargebacks}
            </h2>
            <div className="mt-4 max-w-3xl space-y-4 text-base leading-7 text-[#333]">
              <p>
                {copy.ifThereSAProblemWithYourOrderContactUsBe}
              </p>
              <p>
                {copy.pleaseReportMissingDeliveriesWithin7Days}
              </p>
              <p>
                {copy.forEachOrderWeKeepTheConfirmationPayment}
              </p>
              <p>
                {copy.ifWeConsiderAChargebackUnfoundedWeReserv}
              </p>
            </div>
          </section>
        </div>

        <section
          aria-labelledby="resi-help-title"
          className="mt-16 border border-[#dedede] bg-[#fafafa] p-6 sm:p-10"
        >
          <h2
            id="resi-help-title"
            className="font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl"
          >
            {copy.needHelpWithAReturn}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            {copy.sendUsYourOrderNumberAndWeLlGuideYouThro}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
            >
              {copy.requestAReturn}
            </Link>
            <Link
              href="/faq#resi-e-cambi"
              className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
            >
              {copy.readTheFAQs}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
