import { SUPPORT_EMAIL } from "@/lib/constants";
import { messages, type Locale } from "@/i18n/messages";
import { Link } from "@/i18n/client";

export default function GdprPage({ locale = "es" }: { locale?: Locale }) {
  const copy = messages[locale];
  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            {copy.gdprCompliance}
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            {copy.gdprCompliance}
          </h1>
          <p className="mt-4 text-base leading-7 text-[#555]">
            {copy.howWeProtectYourPersonalDataUnderTheGene}
          </p>
        </header>

        <div className="mt-10 max-w-3xl space-y-12">
          <section id="introduzione" aria-labelledby="introduzione-title" className="scroll-mt-28">
            <h2
              id="introduzione-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.label1Introduction}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              {copy.at2TSKITSWeTakeYourPrivacySeriouslyWeAim}
            </p>
          </section>

          <section id="dati-raccolti" aria-labelledby="dati-raccolti-title" className="scroll-mt-28">
            <h2
              id="dati-raccolti-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.label2WhatDataDoWeCollect}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              {copy.whenYouUseOurSiteWeMayCollectAndProcessT}
            </p>
            <ul className="mt-4 space-y-3 text-base leading-7 text-[#333]">
              <li className="border-l-2 border-black pl-4">
                <strong>{copy.identityAndContactDetails}</strong> {copy.firstNameSurnameEmailAddressAndPhoneNumb}
              </li>
              <li className="border-l-2 border-black pl-4">
                <strong>{copy.paymentDetails}</strong> {copy.creditOrDebitCardDetailsProcessedBySecur}
              </li>
              <li className="border-l-2 border-black pl-4">
                <strong>{copy.shippingDetailsAlt}</strong> {copy.deliveryAndBillingAddresses}
              </li>
              <li className="border-l-2 border-black pl-4">
                <strong>{copy.browsingData}</strong> {copy.iPAddressDeviceInformationCookiesAndPref}
              </li>
            </ul>
          </section>

          <section id="finalita" aria-labelledby="finalita-title" className="scroll-mt-28">
            <h2
              id="finalita-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.label3WhyDoWeCollectYourData}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              {copy.weUseYourPersonalDataForTheFollowingPurp}
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-[#333]">
              <li>{copy.processAndShipYourOrders}</li>
              <li>{copy.provideCustomerSupport}</li>
              <li>{copy.sendYouOffersAndUpdatesWithYourConsent}</li>
              <li>{copy.improveYourBrowsingExperience}</li>
              <li>{copy.keepTheSiteSecureAndPreventFraud}</li>
            </ul>
          </section>

          <section id="sicurezza" aria-labelledby="sicurezza-title" className="scroll-mt-28">
            <h2
              id="sicurezza-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.label4HowDoWeProtectYourData}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              {copy.weUseSeveralSecurityMeasuresToProtectYou}
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-[#333]">
              <li>{copy.sSLEncryptionForOnlineTransactions}</li>
              <li>{copy.accessRestrictedToAuthorisedStaff}</li>
              <li>
                {copy.partnershipsWithPCIDSSCertifiedPaymentPr}
              </li>
            </ul>
          </section>

          <section id="condivisione" aria-labelledby="condivisione-title" className="scroll-mt-28">
            <h2
              id="condivisione-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.label5WhoDoWeShareYourDataWith}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              {copy.weMayShareYourPersonalDataOnlyWithTheFol}
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-[#333]">
              <li>{copy.carriersDeliveringYourOrders}</li>
              <li>{copy.paymentProvidersProcessingTransactions}</li>
              <li>
                {copy.marketingAndAnalyticsPlatformsWithYourCo}
              </li>
            </ul>
            <p className="mt-4 text-base leading-7 text-[#333]">
              {copy.weDoNotSellOrTransferYourDataToThirdPart}
            </p>
          </section>

          <section id="diritti" aria-labelledby="diritti-title" className="scroll-mt-28">
            <h2
              id="diritti-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.label6YourRights}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              {copy.youHaveTheFollowingRights}
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-[#333]">
              <li>
                {copy.accessYourPersonalDataAndRequestChangesO}
              </li>
              <li>{copy.withdrawMarketingConsentAtAnyTime}</li>
              <li>{copy.requestDataPortability}</li>
              <li>
                {copy.lodgeAComplaintWithTheRelevantDataProtec}
              </li>
            </ul>
          </section>

          <section
            id="contatti"
            aria-labelledby="contatti-title"
            className="scroll-mt-28 border border-[#dedede] bg-[#fafafa] p-6 sm:p-8"
          >
            <h2
              id="contatti-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.label7Contact}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#333]">
              {copy.ifYouHaveQuestionsAboutDataProtectionPle}
            </p>
            <ul className="mt-4 space-y-2 text-base leading-7 text-[#333]">
              <li>
                <strong>{locale === "en" ? "Email" : "Correo electrónico"}</strong>{" "}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
                >
                  {SUPPORT_EMAIL}
                </a>
              </li>
              <li>
                <strong>{copy.address}</strong> FLAT 1 19 THE GARDENS, LONDON,
                ENGLAND SE22 9QE
              </li>
            </ul>
            <p className="mt-4 text-base leading-7 text-[#333]">
              {copy.forMoreDetailsSeeOur}{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-black underline decoration-1 underline-offset-4 hover:text-coral"
              >
                {locale === "en" ? "Privacy policy" : "Política de privacidad"}
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
