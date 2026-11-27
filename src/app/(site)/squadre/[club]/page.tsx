import { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryContent from "@/components/Category/CategoryContent";
import TeamLinks from "@/components/Category/TeamLinks";
import ProductLinks from "@/components/Category/ProductLinks";
import CategorySchema from "@/components/SEO/CategorySchema";
import { prisma } from "@/lib/prismaDB";
import { SITE_URL } from "@/lib/constants";
import { getTeams } from "@/lib/teams";
import { isListed } from "@/lib/listingVisibility";
import { getTeamSeo } from "@/lib/teamSeo";
import { getClubBySlug } from "@/utils/clubs";
import { sortBySeason } from "@/utils/season";

// ISR: Revalidate every 5 minutes, like the category pages
export const revalidate = 300;

// An empty list opts the route into ISR: each page renders on its first visit and is then
// served from cache. Nothing is prebuilt, so deploys don't hammer the database.
export async function generateStaticParams() {
  return [];
}

type Props = {
  params: Promise<{ club: string }>;
};

const RELATED_TEAMS = 12;

async function getTeam(slug: string) {
  const club = getClubBySlug(slug);
  if (!club) return null;
  const teams = await getTeams();
  return teams.find((team) => team.club === club) ?? null;
}

async function getTeamProducts(ids: string[]) {
  return prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    // Note: Products were migrated with inverted timestamps, so use "asc" to show new season products first
    orderBy: { updatedAt: "asc" },
    select: {
      id: true,
      title: true,
      shortDescription: true,
      price: true,
      discountedPrice: true,
      slug: true,
      quantity: true,
      updatedAt: true,
      tags: true,
      category: {
        select: {
          title: true,
          slug: true,
        },
      },
      productVariants: {
        select: {
          image: true,
          color: true,
          size: true,
          isDefault: true,
        },
      },
      productImages: {
        select: {
          url: true,
          alt: true,
          order: true,
        },
        orderBy: {
          order: "asc",
        },
      },
      _count: {
        select: {
          reviews: {
            where: { isApproved: true },
          },
        },
      },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { club: slug } = await params;
  const team = await getTeam(slug);

  if (!team) return { title: "Squadra non trovata | 2TSKits" };

  const seo = getTeamSeo(team.club);
  const canonicalUrl = `${SITE_URL}/squadre/${team.slug}`;

  return {
    title: `${seo.title} | 2TSKits`,
    description: seo.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${seo.title} | 2TSKits`,
      description: seo.description,
      url: canonicalUrl,
      siteName: "2TSKits",
      type: "website",
      locale: "it_IT",
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.title} | 2TSKits`,
      description: seo.description,
    },
  };
}

export default async function TeamPage({ params }: Props) {
  const { club: slug } = await params;
  const team = await getTeam(slug);

  if (!team) notFound();

  const rows = await getTeamProducts(team.productIds);

  // Newest season first, for both the grid and the ItemList schema Google reads
  const products = sortBySeason(rows).map(({ _count, ...product }) => ({
    ...product,
    price: Number(product.price),
    discountedPrice: product.discountedPrice
      ? Number(product.discountedPrice)
      : null,
    reviews: _count.reviews,
  }));
  // Hidden products drop out of the grid and schema but keep their plain link below
  const listedProducts = products.filter(isListed);
  const seo = getTeamSeo(team.club);

  const otherTeams = (await getTeams())
    .filter((other) => other.club !== team.club)
    .slice(0, RELATED_TEAMS)
    .map((other) => ({ ...other, count: other.productIds.length }));

  return (
    <>
      <CategorySchema
        category={{ title: seo.title, slug: team.slug, description: seo.description }}
        products={listedProducts}
        siteUrl={SITE_URL}
        section={{ name: "Squadre", path: "/squadre" }}
      />
      <main className="py-6 lg:py-10">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
          <header className="mb-10 max-w-3xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {seo.title}
            </h1>
            <p className="mt-4 text-base leading-7 text-slate sm:text-lg">{seo.intro}</p>
          </header>

          <CategoryContent products={listedProducts} />

          <ProductLinks products={products} />

          <TeamLinks title="Altre squadre" teams={otherTeams} />
        </div>
      </main>
    </>
  );
}
