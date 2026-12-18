import { messages, type Locale } from "@/i18n/messages";
import Image from "next/image";
import { Link } from "@/i18n/client";

export default function ChiSiamoPage({ locale = "it" }: { locale?: Locale }) {
  const copy = messages[locale];
  const stats = [
    { value: copy.label5Years, label: copy.ofExperience },
    { value: "+5000", label: copy.happyCustomersAlt },
    { value: copy.excellent, label: copy.positiveReviewsOnTrustpilot },
    { value: "3×2", label: copy.currentOfferAndFreePersonalisation },
  ];

  const reasons = [
    {
      title: copy.experience,
      text: copy.withOverFiveYearsInTheBusinessWeKnowWhat,
    },
    {
      title: copy.quality,
      text: copy.weChooseHighQualityMaterialsForLastingCo,
    },
    {
      title: copy.positiveReviews,
      text: copy.thousandsOfHappyCustomersHaveLeftPositiv,
    },
  ];

  const qualityPoints = [
    {
      title: copy.theSameDesignsAtALowerPrice,
      text: copy.weUseQualityMaterialsAndPayCloseAttentio,
    },
    {
      title: copy.qualityChecks,
      text: copy.weCheckEveryShirtForAccuratePrintingStro,
    },
    {
      title: copy.forEverydayFans,
      text: copy.showYourSupportForYourTeamInStyleEveryDa,
    },
  ];

  return (
    <main className="bg-white pb-16 pt-14 text-black sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <header className="max-w-2xl border-b border-black pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            {copy.aboutUsAlt}
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[-0.04em] text-black sm:text-5xl">
            {copy.whoAreWe}
          </h1>
          <p className="mt-4 font-display text-xl font-bold uppercase tracking-[-0.02em] text-black">
            {copy.weVeBeenDressingFootballFansForOverFiveY}
          </p>
          <p className="mt-4 text-base leading-7 text-[#555]">
            {copy.at2TSKitsWeCarefullySelectAWideRangeOfSh}
          </p>
        </header>

        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-[#dedede] bg-[#dedede] lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white px-6 py-7">
              <dd className="font-display text-2xl font-extrabold tracking-[-0.02em] text-black sm:text-3xl">
                {stat.value}
              </dd>
              <dt className="mt-1 text-sm leading-6 text-[#555]">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>

        <section
          aria-labelledby="storia-title"
          className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16"
        >
          <div>
            <h2
              id="storia-title"
              className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
            >
              {copy.ourStory}
            </h2>
            <div className="mt-5 space-y-4 text-base leading-7 text-[#333]">
              <p>
                {copy.label2TSKitsStartedWithALoveOfFootballForOver}
              </p>
              <p>
                {copy.ourCustomersHaveHelpedUsGrowByRecommendi}
              </p>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/shop"
                className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
              >
                {copy.exploreTheShop}
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
              >
                {copy.contactUs}
              </Link>
            </div>
          </div>
          <div className="relative min-h-[320px] overflow-hidden bg-[#f5f5f5] lg:min-h-[440px]">
            <Image
              src={locale === "en" ? "/instagram/footer1.webp" : "/2tskits delivery.webp"}
              alt={locale === "en" ? copy.photoReviewFromA2TSKitsCustomer : copy.label2TSKitsParcelReadyForShipping}
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover"
              priority={false}
            />
          </div>
        </section>

        <section aria-labelledby="perche-title" className="mt-16 sm:mt-20">
          <h2
            id="perche-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            {copy.whyChooseUs}
          </h2>
          <ul className="mt-7 grid gap-5 lg:grid-cols-3">
            {reasons.map((reason, index) => (
              <li
                key={reason.title}
                className="border border-[#dedede] p-6 sm:p-7"
              >
                <p className="text-xs font-bold tracking-[0.2em] text-[#888]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-base font-bold uppercase tracking-[0.08em]">
                  {reason.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#555]">
                  {reason.text}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="qualita-title" className="mt-16 sm:mt-20">
          <h2
            id="qualita-title"
            className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] sm:text-3xl"
          >
            {copy.highQualityShirts}
          </h2>
          <ol className="mt-7 grid gap-5 lg:grid-cols-3">
            {qualityPoints.map((point) => (
              <li key={point.title} className="border-t-2 border-black pt-5">
                <h3 className="text-lg font-bold">{point.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#555]">
                  {point.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="recensioni-title"
          className="mt-16 border border-[#dedede] bg-[#fafafa] p-6 sm:mt-20 sm:p-10"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#666]">
            {copy.whatCustomersSay}
          </p>
          <h2
            id="recensioni-title"
            className="mt-2 font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl"
          >
            {copy.excellentOnTrustpilot}
          </h2>
          <div
            className="mt-3 flex items-center gap-1"
            aria-label={copy.label5StarsOnTrustpilotAlt}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className="flex h-7 w-7 items-center justify-center bg-[#00b67a] text-base text-white"
              >
                ★
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm leading-6 text-[#555]">
            {copy.basedOn547ReviewsCustomersPraiseOurQuali}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/shop"
              className="inline-flex min-h-12 items-center justify-center bg-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-white transition hover:bg-coral"
            >
              {copy.get3PayFor2}
            </Link>
            <Link
              href="https://www.instagram.com/2tskits.official"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center border border-black px-7 text-sm font-bold uppercase tracking-[0.16em] text-black transition hover:bg-black hover:text-white"
            >
              {copy.followUsOnInstagram}
            </Link>
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "2TSKits",
              url: "https://2tskitsofficial.store/chi-siamo",
              sameAs: [
                "https://www.instagram.com/2tskits.official",
                "https://www.tiktok.com/@2tskits_official",
              ],
              contactPoint: [
                {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  email: "contact@2tskitsofficial.store",
                  availableLanguage: ["Italian"],
                },
              ],
            }),
          }}
        />
      </div>
    </main>
  );
}
