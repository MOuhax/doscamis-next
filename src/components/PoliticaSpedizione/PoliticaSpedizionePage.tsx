import { messages, type Locale } from "@/i18n/messages";
import { Link } from "@/i18n/client";

export default function PoliticaSpedizionePage({ locale = "es" }: { locale?: Locale }) {
  const copy = messages[locale];
  const highlights = [
    { value: copy.free, label: copy.standardDeliveryIsAlwaysFree },
    { value: copy.label610Days, label: copy.expressDeliveryInWorkingDays },
    { value: copy.label46Days, label: copy.extraTimeForPersonalisedShirts },
    { value: "Worldwide", label: copy.weShipWorldwide },
  ];

  const steps = [
    {
      title: copy.orderProcessing,
      text: copy.weShipItemsOncePaymentClearsWeSendAConfi,
    },
    {
      title: copy.tracking,
      text: copy.weEmailYouTrackingDetailsSoYouCanCheckYo,
    },
    {
      title: copy.delivery,
      text: copy.expressDeliveryToTheAddressYouEnteredWhe,
    },
  ];

  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            {copy.shippingAlt}
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            {copy.shippingPolicyAlt}
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555]">
            {copy.ourStandardDeliveryServiceIsCompletely} <strong>{copy.freeAlt}</strong>{copy.enjoyShoppingWhileWeCoverThePostage}
          </p>
        </header>

        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-[#dedede] bg-[#dedede] lg:grid-cols-4">
          {highlights.map((item) => (
            <div key={item.label} className="bg-white px-6 py-7">
              <dd className="font-display text-2xl font-extrabold tracking-[-0.02em] text-black sm:text-3xl">
                {item.value}
              </dd>
              <dt className="mt-1 text-sm leading-6 text-[#555]">
                {item.label}
              </dt>
            </div>
          ))}
        </dl>

        <section aria-labelledby="costi-title" className="mt-14 sm:mt-16">
          <h2
            id="costi-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            {copy.shippingCostsAndOptions}
          </h2>
          <div className="mt-5 space-y-4 text-base leading-7 text-[#333]">
            <p>
              {copy.forALimitedTimeEnjoy}{" "}
              <strong>{copy.freeExpressShipping}</strong>{copy.getYourOrderFasterAtNoExtraCost}
            </p>
            <p>
              <strong>{copy.expressShipping}</strong>{copy.isFree}
            </p>
            <p>
              {copy.yesWeShipWorldwideAndOfferFreeShippingEv}
            </p>
          </div>
        </section>

        <section aria-labelledby="tempi-title" className="mt-14 sm:mt-16">
          <h2
            id="tempi-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            {copy.deliveryTimes}
          </h2>
          <div className="mt-5 space-y-4 text-base leading-7 text-[#333]">
            <p>
              {copy.weDeliverToYourHomeOrTheAddressYouProvid}
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>{copy.expressShipping}</strong>{copy.takes6To10WorkingDays}
              </li>
              <li>
                {copy.allowAnExtra46DaysForShirtsWithPersonali}
              </li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="tracking-title" className="mt-14 sm:mt-16">
          <h2
            id="tracking-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            {copy.howDoITrackMyOrder}
          </h2>
          <ol className="mt-7 grid gap-5 lg:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="border border-[#dedede] p-6 sm:p-7">
                <p className="text-xs font-bold tracking-[0.2em] text-[#888]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-base font-bold uppercase tracking-[0.08em]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#555]">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="aiuto-title"
          className="mt-16 border border-[#dedede] bg-[#fafafa] p-6 sm:mt-20 sm:p-10"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            {copy.needHelp}
          </p>
          <h2
            id="aiuto-title"
            className="mt-2 font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl"
          >
            {copy.whereIsMyOrder}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            {copy.ifThereSAProblemWithYourDeliveryPleaseGe}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/order-tracking"
              className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
            >
              {copy.trackYourOrder}
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
            >
              {copy.contactUsHere}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
