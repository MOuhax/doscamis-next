import { SUPPORT_EMAIL, INSTAGRAM_URL, TIKTOK_URL, SOCIAL_HANDLE, WHATSAPP_URL } from "@/lib/constants";
import { messages, type Locale } from "@/i18n/messages";
import { Link } from "@/i18n/client";

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mt-12 scroll-mt-28 border-t border-[#dedede] pt-10 first:mt-0 first:border-t-0 first:pt-0 sm:mt-14 sm:pt-12"
    >
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
          {eyebrow}
        </p>
      )}
      <h2
        id={`${id}-title`}
        className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
      >
        {title}
      </h2>
      <div className="mt-5 space-y-4 text-base leading-7 text-[#333]">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPolicyPage({ locale = "es" }: { locale?: Locale }) {
  const copy = messages[locale];
  const toc = [
    { id: "modifiche", label: copy.policyChanges },
    { id: "raccolta", label: copy.howWeCollectAndUseData },
    { id: "quali-dati", label: copy.dataWeCollect },
    { id: "direttamente", label: copy.dataYouProvide },
    { id: "utilizzo", label: copy.usageData },
    { id: "terze-parti", label: copy.thirdPartyData },
    { id: "finalita", label: copy.howWeUseData },
    { id: "cookie", label: copy.cookies },
    { id: "divulgazione", label: copy.howWeDiscloseData },
    { id: "link-terzi", label: copy.thirdPartySitesAndLinks },
    { id: "bambini", label: copy.childrenSData },
    { id: "sicurezza", label: copy.securityAndRetention },
    { id: "diritti", label: copy.yourRights },
    { id: "reclami", label: copy.complaints },
    { id: "internazionali", label: copy.internationalUsers },
    { id: "contatto", label: copy.contactAlt },
  ];

  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            {locale === "en" ? "Privacy" : "Privacidad"}
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            {locale === "en" ? "Privacy policy" : "Política de privacidad"}
          </h1>
          <p className="mt-4 inline-flex items-center border border-[#dedede] bg-[#fafafa] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#555]">
            {copy.lastUpdated7January2025}
          </p>
          <p className="mt-4 text-base leading-7 text-[#555]">
            {copy.thisPrivacyPolicyDescribesHow}{" "}
            <strong>DosCamis</strong> {copy.theSiteWeUsOrOurCollectsUsesAndDiscloses}{" "}
            <strong>doscamis.com</strong> {copy.theSiteOrOtherwiseContactUsAboutTheSiteC}
          </p>
          <p className="mt-3 text-base leading-7 text-[#555]">
            {copy.pleaseReadThisPrivacyPolicyCarefully}
          </p>
        </header>

        <nav
          aria-label={copy.privacyPolicyContents}
          className="mt-8 flex flex-wrap gap-2"
        >
          {toc.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="border border-black px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-black transition hover:bg-black hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-12">
          <Section
            id="modifiche"
            eyebrow={copy.updates}
            title={copy.changesToThisPrivacyPolicy}
          >
            <p>
              {copy.weMayUpdateThisPolicyFromTimeToTimeToRef}
            </p>
          </Section>

          <Section
            id="raccolta"
            eyebrow={copy.processing}
            title={copy.howWeCollectAndUseYourPersonalInformatio}
          >
            <p>
              {copy.toProvideTheServicesWeCollectPersonalInf}
            </p>
            <p>
              {copy.besidesTheUsesBelowWeMayUseYourInformati}
            </p>
          </Section>

          <Section
            id="quali-dati"
            eyebrow={copy.data}
            title={copy.whatPersonalInformationWeCollect}
          >
            <p>
              {copy.theInformationWeObtainDependsOnHowYouInt}
            </p>
          </Section>

          <Section
            id="direttamente"
            eyebrow={copy.data}
            title={copy.informationWeCollectDirectlyFromYou}
          >
            <p>
              {copy.informationYouSubmitThroughOurServicesMa}
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>{copy.contactDetailsAlt}</strong> {copy.suchAsYourNameAddressPhoneNumberAndEmail}
              </li>
              <li>
                <strong>{copy.orderInformation}</strong> {copy.includingYourNameBillingAndDeliveryAddre}
              </li>
              <li>
                <strong>{copy.accountInformation}</strong> {copy.includingYourUsernamePasswordSecurityQue}
              </li>
              <li>
                <strong>{copy.customerSupportInformation}</strong>{" "}
                {copy.includingDetailsYouChooseToShareWhenCont}
              </li>
            </ul>
            <p>
              {copy.someFeaturesRequireYouToProvideInformati}
            </p>
          </Section>

          <Section
            id="utilizzo"
            eyebrow={copy.data}
            title={copy.informationAboutYourUse}
          >
            <p>
              {copy.weMayAutomaticallyCollectInformationAbou}
            </p>
          </Section>

          <Section
            id="terze-parti"
            eyebrow={copy.data}
            title={copy.informationFromThirdParties}
          >
            <p>
              {copy.weMayAlsoObtainInformationFromThirdParti}
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                {copy.companiesSupportingOurSiteAndServicesSuc}
              </li>
              <li>
                {copy.paymentProcessorsCollectingBankAccountCa}
              </li>
              <li>
                {copy.whenYouVisitOurSiteOpenOrClickEmailsOrIn}
              </li>
            </ul>
            <p>
              {copy.weTreatInformationFromThirdPartiesInAcco}
            </p>
          </Section>

          <Section
            id="finalita"
            eyebrow={copy.purposes}
            title={copy.howWeUseYourPersonalInformation}
          >
            <ul className="space-y-5">
              <li>
                <strong>{copy.providingProductsAndServices}</strong> {copy.weUseYourInformationToPerformOurContract}
              </li>
              <li>
                <strong>{copy.marketingAndAdvertising}</strong> {copy.weMayUseYourInformationToSendMarketingBy}
              </li>
              <li>
                <strong>{copy.securityAndFraudPrevention}</strong> {copy.weUseYourInformationToDetectInvestigateA}
              </li>
              <li>
                <strong>{copy.communicationAndServiceImprovements}</strong>{" "}
                {copy.weUseYourInformationToProvideSupportAndI}
              </li>
            </ul>
          </Section>

          <Section id="cookie" eyebrow={copy.tracking} title={copy.cookies}>
            <p>
              {copy.likeManyWebsitesWeUseCookiesForDetailsAb}{" "}
              <a
                href="https://www.shopify.com/legal/cookies"
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                https://www.shopify.com/legal/cookies
              </a>
              {copy.cookiesHelpUsOperateAndImproveOurSiteAnd}
            </p>
            <p>
              {copy.mostBrowsersAcceptCookiesByDefaultYouCan}
            </p>
          </Section>

          <Section
            id="divulgazione"
            eyebrow={copy.sharing}
            title={copy.howWeDiscloseYourPersonalInformation}
          >
            <p>
              {copy.weMayDiscloseInformationToThirdPartiesTo}
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                {copy.vendorsAndProvidersPerformingITPaymentPr}
              </li>
              <li>
                {copy.businessAndMarketingPartnersProvidingSer}
              </li>
              <li>
                {copy.thirdPartiesWhenYouDirectRequestOrConsen}
              </li>
              <li>
                {copy.affiliatesOrOtherCompaniesInOurGroupInOu}
              </li>
              <li>
                {copy.partiesInvolvedInTransactionsSuchAsMerge}
              </li>
            </ul>
            <p>
              {copy.theFollowingCategoriesOfPersonalAndSensi}
            </p>
            <div className="overflow-x-auto border border-[#dedede]">
              <table className="w-full min-w-[560px] text-left text-sm leading-6">
                <thead>
                  <tr className="bg-[#fafafa] text-xs font-bold uppercase tracking-[0.14em]">
                    <th className="border-b border-[#dedede] px-5 py-3">
                      {copy.category}
                    </th>
                    <th className="border-b border-[#dedede] px-5 py-3">
                      {copy.recipientCategories}
                    </th>
                  </tr>
                </thead>
                <tbody className="text-[#333]">
                  <tr>
                    <td className="border-b border-[#dedede] px-5 py-3">
                      {copy.identifiersSuchAsBasicContactDetailsAndC}
                    </td>
                    <td
                      rowSpan={4}
                      className="border-b border-[#dedede] px-5 py-3 align-top"
                    >
                      {copy.vendorsAndServiceProvidersIncludingInter}
                    </td>
                  </tr>
                  <tr>
                    <td className="border-b border-[#dedede] px-5 py-3">
                      {copy.commercialInformationSuchAsOrderPurchase}
                    </td>
                  </tr>
                  <tr>
                    <td className="border-b border-[#dedede] px-5 py-3">
                      {copy.internetOrSimilarNetworkActivitySuchAsUs}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3">
                      {copy.geolocationDataSuchAsLocationsInferredFr}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              {copy.weDoNotUseOrDiscloseSensitivePersonalInf}
            </p>
            <p>
              {copy.withYourConsentWeSharePersonalInformatio}
            </p>
          </Section>

          <Section
            id="link-terzi"
            eyebrow={copy.thirdParties}
            title={copy.thirdPartySitesAndLinks}
          >
            <p>
              {copy.ourSiteMayLinkToThirdPartyWebsitesOrPlat}
            </p>
          </Section>

          <Section id="bambini" eyebrow={copy.children} title={copy.childrenSData}>
            <p>
              {copy.theServicesAreNotIntendedForChildrenWeDo}
            </p>
            <p>
              {copy.asOfTheEffectiveDateOfThisPolicyWeAreUna}
            </p>
          </Section>

          <Section
            id="sicurezza"
            eyebrow={copy.protection}
            title={copy.securityAndRetentionOfYourInformation}
          >
            <p>
              {copy.noSecurityMeasureIsPerfectInformationYou}
            </p>
            <p>
              {copy.howLongWeRetainInformationDependsOnFacto}
            </p>
          </Section>

          <Section id="diritti" eyebrow={copy.users} title={copy.yourRights}>
            <p>
              {copy.dependingOnWhereYouLiveYouMayHaveSomeOrA}
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>{copy.access}</strong> {copy.youMayRequestAccessToTheInformationWeHol}
              </li>
              <li>
                <strong>{copy.deletion}</strong> {copy.youMayRequestDeletionOfYourPersonalInfor}
              </li>
              <li>
                <strong>{copy.correction}</strong> {copy.youMayAskUsToCorrectInaccuratePersonalIn}
              </li>
              <li>
                <strong>{copy.portability}</strong> {copy.inSomeCircumstancesAndSubjectToException}
              </li>
              <li>
                <strong>
                  {copy.optingOutOfSaleSharingOrTargetedAdvertis}
                </strong>{" "}
                {copy.youMayAskUsNotToSellOrShareYourInformati}
              </li>
              <li>
                <strong>{copy.restrictionOfProcessing}</strong> {copy.youMayAskUsToStopOrRestrictProcessingYou}
              </li>
              <li>
                <strong>{copy.withdrawalOfConsent}</strong> {copy.whereProcessingReliesOnYourConsentYouMay}
              </li>
              <li>
                <strong>{copy.appeals}</strong> {copy.ifWeDeclineYourRequestYouMayAppealByRepl}
              </li>
              <li>
                <strong>{copy.communicationPreferences}</strong>{" "}
                {copy.youCanUnsubscribeFromPromotionalEmailAtA}
              </li>
            </ul>
            <p>
              {copy.exerciseTheseRightsWhereIndicatedOnTheSi}
            </p>
            <p>
              {copy.weWillNotDiscriminateAgainstYouForExerci}
            </p>
          </Section>

          <Section id="reclami" eyebrow={copy.remedies} title={copy.complaints}>
            <p>
              {copy.ifYouHaveAComplaintAboutOurHandlingOfYou}{" "}
              <a
                href="https://www.edpb.europa.eu/about-edpb/about-edpb/members_en"
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                {copy.here}
              </a>
              .
            </p>
          </Section>

          <Section
            id="internazionali"
            eyebrow={copy.transfers}
            title={copy.internationalUsers}
          >
            <p>
              {copy.weMayTransferStoreAndProcessYourInformat}
            </p>
            <p>
              {copy.forTransfersOutsideEuropeWeRelyOnRecogni}
            </p>
          </Section>

          <Section id="contatto" eyebrow={copy.support} title={copy.contactAlt}>
            <p>
              {copy.forQuestionsAboutOurPrivacyPracticesOrTh}{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                {SUPPORT_EMAIL}
              </a>{" "}
              {copy.orContactUsOnWhatsAppAt}{" "}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                +44 7594 633540
              </a>
              {copy.onInstagram}{" "}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                {SOCIAL_HANDLE}
              </a>{" "}
              {copy.orOnTikTok}{" "}
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline decoration-1 underline-offset-4 hover:text-coral"
              >
                {SOCIAL_HANDLE}
              </a>
              .
            </p>
            <p>
              {copy.unlessOtherwiseStatedWeAreTheControllerO}
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
              >
                {copy.contactFormAlt}
              </Link>
              <Link
                href="/faq"
                className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
              >
                {copy.goToFAQs}
              </Link>
            </div>
          </Section>
        </div>
      </div>
    </main>
  );
}
